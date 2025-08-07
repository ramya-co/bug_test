import json
import re
import logging
from django.utils.deprecation import MiddlewareMixin
from django.http import JsonResponse
from core.models import Bug, BugReport

logger = logging.getLogger(__name__)

class BugTrackingMiddleware(MiddlewareMixin):
    def process_request(self, request):
        # Store request info for potential bug detection
        request.bug_detection_data = {
            'ip_address': self.get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            'path': request.path,
            'method': request.method,
        }
        
        # Store POST data for XSS detection
        if request.method == 'POST' and request.content_type == 'application/json':
            try:
                request.post_data = json.loads(request.body.decode('utf-8'))
            except (json.JSONDecodeError, UnicodeDecodeError):
                request.post_data = {}
        else:
            request.post_data = {}

        # Check for SQL injection in search queries
        if request.path.startswith('/api/search/') and request.method == 'GET':
            query = request.GET.get('q', '')
            if self.detect_sql_injection(query):
                self.log_bug_attempt(request, 'sql_injection_vulnerability', query)

        # Check for information disclosure on debug endpoint
        if request.path.startswith('/api/debug/') and request.method == 'GET':
            self.log_bug_attempt(request, 'information_disclosure', 'Debug endpoint access')

        # Check for IDOR in download attempts
        if request.path.startswith('/api/download/') and request.method == 'GET':
            product_id = request.path.split('/')[-2]
            self.log_bug_attempt(request, 'insecure_direct_object_reference', f'Download attempt for product {product_id}')

        return None

    def process_response(self, request, response):
        # Check for XSS in review content
        if request.path.startswith('/api/products/') and request.path.endswith('/reviews/') and request.method == 'POST':
            content = request.post_data.get('content', '')
            if self.detect_xss(content):
                self.log_bug_attempt(request, 'xss_review_vulnerability', content)
        
        # Check for broken access control in review deletion
        if request.path.startswith('/api/reviews/') and request.method == 'DELETE':
            review_id = request.path.split('/')[-2]
            if self.detect_broken_access_control(request, review_id):
                self.log_bug_attempt(request, 'broken_access_control', f'Cross-user review deletion attempt: {review_id}')
        
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

    def detect_sql_injection(self, query):
        """Detect SQL injection patterns in search queries"""
        sql_patterns = [
            r"'.*(?:DROP|DELETE|INSERT|UPDATE|SELECT|UNION|OR|AND)\s",
            r"'.*--",
            r"'.*/\*.*\*/",
            r"'.*;.*",
            r"'.*OR\s+'1'='1",
            r"'.*OR\s+1=1",
        ]
        
        for pattern in sql_patterns:
            if re.search(pattern, query, re.IGNORECASE):
                return True
        return False

    def detect_xss(self, content):
        """Detect XSS patterns in review content"""
        xss_patterns = [
            r'<script[^>]*>.*?</script>',
            r'<img[^>]*onerror\s*=',
            r'<img[^>]*onload\s*=',
            r'<iframe[^>]*>',
            r'javascript:',
            r'onclick\s*=',
            r'onmouseover\s*=',
            r'<svg[^>]*onload\s*=',
        ]
        
        for pattern in xss_patterns:
            if re.search(pattern, content, re.IGNORECASE):
                return True
        return False

    def detect_broken_access_control(self, request, review_id):
        """Detect broken access control in review operations"""
        if not request.user.is_authenticated:
            return True
        
        # This is intentionally vulnerable - in a real app, we'd check ownership
        # For the bug bounty challenge, we'll allow cross-user operations
        return True

    def log_bug_attempt(self, request, bug_type, payload):
        """Log bug attempt and create bug report if user is authenticated"""
        try:
            # Get the bug object
            bug = Bug.objects.filter(category=bug_type).first()
            if not bug:
                return
            
            # Log the attempt
            logger.warning(f"Bug attempt detected: {bug_type} by {request.user.username if request.user.is_authenticated else 'anonymous'} with payload: {payload}")
            
            # Create bug report if user is authenticated
            if request.user.is_authenticated:
                BugReport.objects.get_or_create(
                    user=request.user,
                    bug=bug,
                    defaults={
                        'ip_address': self.get_client_ip(request),
                        'user_agent': request.META.get('HTTP_USER_AGENT', ''),
                        'payload': payload
                    }
                )
                
        except Exception as e:
            logger.error(f"Error logging bug attempt: {e}")

    def process_exception(self, request, exception):
        """Handle exceptions and check for information disclosure"""
        if hasattr(request, 'bug_detection_data'):
            # Check if this is a 500 error that might leak information
            if isinstance(exception, Exception):
                self.log_bug_attempt(request, 'information_disclosure', f'Exception: {str(exception)}')
        
        return None 
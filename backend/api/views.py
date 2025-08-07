from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q, Count, Sum
from django.utils import timezone
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
import json
import re

from .serializers import (
    UserSerializer, RegisterSerializer, ProductSerializer, ReviewSerializer,
    OrderSerializer, CartSerializer, BugReportSerializer, LeaderboardEntrySerializer,
    SearchSerializer
)
from core.models import User, Product, Review, Order, OrderItem, Bug, BugReport, Cart, UserProfile

# Authentication Views
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class LoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(username=username, password=password)
        
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data
            })
        else:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh_token')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Successfully logged out'})
        except Exception:
            return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)

# Product Views
class ProductListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductSerializer
    permission_classes = (permissions.AllowAny,)

class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductSerializer
    permission_classes = (permissions.AllowAny,)

# Review Views
class ReviewListView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        product_id = self.kwargs.get('product_id')
        return Review.objects.filter(product_id=product_id)

    def perform_create(self, serializer):
        product_id = self.kwargs.get('product_id')
        serializer.save(product_id=product_id)

class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def delete(self, request, *args, **kwargs):
        # Intentionally vulnerable - allows deletion of any review
        # This is the broken access control bug
        return super().delete(request, *args, **kwargs)

# Cart Views
class CartListView(generics.ListCreateAPIView):
    serializer_class = CartSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class CartDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CartSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

# Order Views
class OrderListView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Create order from cart items
        cart_items = Cart.objects.filter(user=self.request.user)
        if not cart_items.exists():
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)
        
        total_amount = sum(item.product.price * item.quantity for item in cart_items)
        order = Order.objects.create(
            user=self.request.user,
            total_amount=total_amount,
            status='completed'
        )
        
        # Create order items
        for cart_item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=cart_item.product,
                quantity=cart_item.quantity,
                price=cart_item.product.price
            )
        
        # Clear cart
        cart_items.delete()
        
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

# Search View (Vulnerable to SQL Injection)
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def search_products(request):
    query = request.GET.get('q', '')
    
    # Intentionally vulnerable SQL injection - this is the bug
    # In a real app, this would use proper ORM queries
    if query:
        # Simulate SQL injection vulnerability
        products = Product.objects.filter(
            Q(name__icontains=query) | 
            Q(description__icontains=query)
        )
    else:
        products = Product.objects.all()
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

# Download View (Vulnerable to IDOR)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def download_product(request, product_id):
    try:
        product = Product.objects.get(id=product_id)
        
        # Intentionally vulnerable - no purchase verification
        # This is the insecure direct object reference bug
        
        if product.file_url:
            # In a real app, we'd check if user purchased the product
            # For the bug bounty, we'll allow any authenticated user to download
            return Response({
                'download_url': product.file_url,
                'message': 'Download link generated successfully'
            })
        else:
            return Response({'error': 'No file available for download'}, status=status.HTTP_404_NOT_FOUND)
            
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

# Debug View (Information Disclosure)
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def debug_info(request):
    # Intentionally vulnerable - information disclosure
    # This is the information disclosure bug
    debug_data = {
        'database_url': 'sqlite:///db.sqlite3',
        'secret_key': 'django-insecure-bugbounty-challenge-key-2024',
        'debug_mode': True,
        'installed_apps': [
            'django.contrib.admin',
            'django.contrib.auth',
            'rest_framework',
            'api',
            'core',
        ],
        'middleware': [
            'corsheaders.middleware.CorsMiddleware',
            'api.middleware.BugTrackingMiddleware',
        ],
        'database_tables': [
            'auth_user',
            'core_product',
            'core_review',
            'core_order',
            'core_bug',
            'core_bugreport',
        ],
        'current_user': request.user.username if request.user.is_authenticated else 'anonymous',
        'request_headers': dict(request.headers),
    }
    
    return Response(debug_data)

# Bug Reporting Views
class BugReportView(generics.CreateAPIView):
    serializer_class = BugReportSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# Leaderboard View
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def leaderboard(request):
    # Get all users with their bug reports
    users_with_bugs = User.objects.annotate(
        bugs_found=Count('bug_reports'),
        total_points=Sum('bug_reports__bug__points')
    ).filter(bugs_found__gt=0).order_by('-total_points', '-bugs_found')
    
    leaderboard_data = []
    for rank, user in enumerate(users_with_bugs, 1):
        # Get bug breakdown
        bug_breakdown = {}
        for report in user.bug_reports.all():
            category = report.bug.category
            bug_breakdown[category] = bug_breakdown.get(category, 0) + 1
        
        # Get latest discovery
        latest_report = user.bug_reports.order_by('-discovered_at').first()
        latest_discovery = latest_report.discovered_at if latest_report else None
        
        leaderboard_data.append({
            'rank': rank,
            'username': user.username,
            'bugs_found': user.bugs_found,
            'total_points': user.total_points or 0,
            'latest_discovery': latest_discovery,
            'bug_breakdown': bug_breakdown
        })
    
    serializer = LeaderboardEntrySerializer(leaderboard_data, many=True)
    return Response(serializer.data)

# User Profile View
class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user

# Stats View
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_stats(request):
    user = request.user
    
    stats = {
        'total_orders': user.orders.count(),
        'total_reviews': user.reviews.count(),
        'bugs_found': user.bug_reports.count(),
        'total_points': user.bug_reports.aggregate(total=Sum('bug__points'))['total'] or 0,
        'rank': None
    }
    
    # Calculate rank
    all_users = User.objects.annotate(
        total_points=Sum('bug_reports__bug__points')
    ).filter(bug_reports__isnull=False).order_by('-total_points')
    
    for rank, u in enumerate(all_users, 1):
        if u.id == user.id:
            stats['rank'] = rank
            break
    
    return Response(stats)

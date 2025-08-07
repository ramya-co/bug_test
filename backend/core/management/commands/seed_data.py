from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from core.models import Product, Bug, UserProfile
from decimal import Decimal

class Command(BaseCommand):
    help = 'Seed the database with initial data for the bug bounty challenge'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')
        
        # Create demo users
        demo_users = [
            {'username': 'alice', 'email': 'alice@example.com', 'password': 'password123'},
            {'username': 'bob', 'email': 'bob@example.com', 'password': 'password123'},
            {'username': 'charlie', 'email': 'charlie@example.com', 'password': 'password123'},
            {'username': 'diana', 'email': 'diana@example.com', 'password': 'password123'},
            {'username': 'eve', 'email': 'eve@example.com', 'password': 'password123'},
        ]
        
        for user_data in demo_users:
            user, created = User.objects.get_or_create(
                username=user_data['username'],
                defaults={
                    'email': user_data['email'],
                    'first_name': user_data['username'].title(),
                }
            )
            if created:
                user.set_password(user_data['password'])
                user.save()
                UserProfile.objects.create(user=user)
                self.stdout.write(f'Created user: {user.username}')
        
        # Create products
        products_data = [
            {
                'name': 'Advanced Python Programming',
                'description': 'Master advanced Python concepts including decorators, generators, and async programming. Perfect for experienced developers looking to level up their Python skills.',
                'price': Decimal('29.99'),
                'category': 'book',
                'image_url': 'https://via.placeholder.com/300x200/4A90E2/FFFFFF?text=Python+Book',
                'file_url': 'https://example.com/downloads/python-advanced.pdf'
            },
            {
                'name': 'Web Security Handbook',
                'description': 'Comprehensive guide to web security vulnerabilities, testing methodologies, and best practices for securing web applications.',
                'price': Decimal('39.99'),
                'category': 'book',
                'image_url': 'https://via.placeholder.com/300x200/E74C3C/FFFFFF?text=Security+Book',
                'file_url': 'https://example.com/downloads/web-security.pdf'
            },
            {
                'name': 'Django Masterclass',
                'description': 'Complete Django framework course covering models, views, forms, authentication, and deployment strategies.',
                'price': Decimal('49.99'),
                'category': 'course',
                'image_url': 'https://via.placeholder.com/300x200/27AE60/FFFFFF?text=Django+Course',
                'file_url': 'https://example.com/downloads/django-masterclass.zip'
            },
            {
                'name': 'React Development Kit',
                'description': 'Professional React development toolkit with components, hooks, and state management patterns.',
                'price': Decimal('19.99'),
                'category': 'software',
                'image_url': 'https://via.placeholder.com/300x200/3498DB/FFFFFF?text=React+Kit',
                'file_url': 'https://example.com/downloads/react-dev-kit.zip'
            },
            {
                'name': 'Cybersecurity Tools Suite',
                'description': 'Collection of essential cybersecurity tools for penetration testing and vulnerability assessment.',
                'price': Decimal('59.99'),
                'category': 'tool',
                'image_url': 'https://via.placeholder.com/300x200/9B59B6/FFFFFF?text=Security+Tools',
                'file_url': 'https://example.com/downloads/cyber-tools.zip'
            },
            {
                'name': 'Machine Learning Fundamentals',
                'description': 'Introduction to machine learning algorithms, data preprocessing, and model evaluation techniques.',
                'price': Decimal('34.99'),
                'category': 'course',
                'image_url': 'https://via.placeholder.com/300x200/F39C12/FFFFFF?text=ML+Course',
                'file_url': 'https://example.com/downloads/ml-fundamentals.zip'
            },
            {
                'name': 'DevOps Automation Guide',
                'description': 'Complete guide to DevOps practices, CI/CD pipelines, and infrastructure automation.',
                'price': Decimal('44.99'),
                'category': 'book',
                'image_url': 'https://via.placeholder.com/300x200/1ABC9C/FFFFFF?text=DevOps+Guide',
                'file_url': 'https://example.com/downloads/devops-guide.pdf'
            },
            {
                'name': 'API Testing Framework',
                'description': 'Comprehensive API testing framework with automated test generation and reporting.',
                'price': Decimal('24.99'),
                'category': 'software',
                'image_url': 'https://via.placeholder.com/300x200/E67E22/FFFFFF?text=API+Testing',
                'file_url': 'https://example.com/downloads/api-testing.zip'
            }
        ]
        
        for product_data in products_data:
            product, created = Product.objects.get_or_create(
                name=product_data['name'],
                defaults=product_data
            )
            if created:
                self.stdout.write(f'Created product: {product.name}')
        
        # Create bugs (the intentionally planted vulnerabilities)
        bugs_data = [
            {
                'name': 'XSS in Product Reviews',
                'description': 'Cross-Site Scripting vulnerability in product review comments. Users can inject HTML and JavaScript code that gets executed when other users view the reviews.',
                'category': 'xss',
                'severity': 'high',
                'points': 15,
                'trigger_condition': 'Post a review with HTML/JavaScript content like: <img src=x onerror=alert("XSS-Bug-1")>'
            },
            {
                'name': 'Insecure Direct Object Reference',
                'description': 'Users can download products without purchasing them by directly accessing the download URL with any product ID.',
                'category': 'idor',
                'severity': 'medium',
                'points': 12,
                'trigger_condition': 'Access /api/download/{product_id}/ without purchasing the product'
            },
            {
                'name': 'SQL Injection in Search',
                'description': 'SQL injection vulnerability in the product search functionality. Users can inject SQL commands to manipulate the database query.',
                'category': 'sqli',
                'severity': 'critical',
                'points': 20,
                'trigger_condition': 'Search for: \'; DROP TABLE-- or \' OR \'1\'=\'1'
            },
            {
                'name': 'Broken Access Control',
                'description': 'Users can delete reviews posted by other users, bypassing proper authorization checks.',
                'category': 'access_control',
                'severity': 'medium',
                'points': 10,
                'trigger_condition': 'Delete a review that belongs to another user by modifying the review ID'
            },
            {
                'name': 'Information Disclosure',
                'description': 'Debug endpoint exposes sensitive information including database configuration, secret keys, and system details.',
                'category': 'info_disclosure',
                'severity': 'low',
                'points': 8,
                'trigger_condition': 'Access /api/debug/ to view sensitive system information'
            }
        ]
        
        for bug_data in bugs_data:
            bug, created = Bug.objects.get_or_create(
                name=bug_data['name'],
                defaults=bug_data
            )
            if created:
                self.stdout.write(f'Created bug: {bug.name}')
        
        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
        self.stdout.write('\nDemo users created:')
        for user_data in demo_users:
            self.stdout.write(f'  Username: {user_data["username"]}, Password: {user_data["password"]}')
        
        self.stdout.write('\nBug bounty challenge is ready!')
        self.stdout.write('The following bugs are intentionally planted:')
        for bug in Bug.objects.all():
            self.stdout.write(f'  - {bug.name} ({bug.category}, {bug.points} points)') 
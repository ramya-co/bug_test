from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'products', views.ProductListView, basename='product')
router.register(r'cart', views.CartListView, basename='cart')

urlpatterns = [
    # Authentication
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/logout/', views.LogoutView.as_view(), name='logout'),
    
    # Products
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='product-detail'),
    
    # Reviews
    path('products/<int:product_id>/reviews/', views.ReviewListView.as_view(), name='product-reviews'),
    path('reviews/<int:pk>/', views.ReviewDetailView.as_view(), name='review-detail'),
    
    # Cart
    path('cart/', views.CartListView.as_view(), name='cart-list'),
    path('cart/<int:pk>/', views.CartDetailView.as_view(), name='cart-detail'),
    
    # Orders
    path('orders/', views.OrderListView.as_view(), name='order-list'),
    
    # Search (Vulnerable to SQL Injection)
    path('search/', views.search_products, name='search-products'),
    
    # Download (Vulnerable to IDOR)
    path('download/<int:product_id>/', views.download_product, name='download-product'),
    
    # Debug (Information Disclosure)
    path('debug/', views.debug_info, name='debug-info'),
    
    # Bug Reporting
    path('bugs/report/', views.BugReportView.as_view(), name='bug-report'),
    
    # Leaderboard
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    
    # User Profile
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    
    # User Stats
    path('stats/', views.user_stats, name='user-stats'),
] 
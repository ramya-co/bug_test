import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBugTracking } from '../../contexts/BugTrackingContext';
import apiService from '../../services/api';
import { MagnifyingGlassIcon, StarIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  image_url: string;
  average_rating: number;
  review_count: number;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();
  const { hasDiscoveredBug } = useBugTracking();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getProducts();
      setProducts(data.results || data);
    } catch (error) {
      setError('Failed to load products');
      console.error('Error loading products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadProducts();
      return;
    }

    try {
      setIsLoading(true);
      const data = await apiService.searchProducts(searchQuery);
      setProducts(data.results || data);
    } catch (error) {
      setError('Search failed');
      console.error('Error searching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = async (productId: number) => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      await apiService.addToCart(productId);
      alert('Product added to cart!');
    } catch (error) {
      alert('Failed to add product to cart');
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i}>
          {i <= rating ? (
            <StarIconSolid className="h-4 w-4 text-yellow-400" />
          ) : (
            <StarIcon className="h-4 w-4 text-gray-300" />
          )}
        </span>
      );
    }
    return stars;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Bug Bounty Store</h1>
        <p className="text-gray-600 mb-6">
          Discover security vulnerabilities while shopping! This e-commerce platform has intentionally planted bugs for educational purposes.
        </p>

        {/* Bug Testing Hints */}
        <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 mb-6">
          <h3 className="text-warning-800 font-semibold mb-2">🐛 Bug Testing Hints:</h3>
          <ul className="text-warning-700 text-sm space-y-1">
            <li>• Try posting reviews with HTML/JavaScript content</li>
            <li>• Search for SQL injection patterns like <code className="bg-warning-100 px-1 rounded">'; DROP TABLE--</code></li>
            <li>• Try downloading products without purchasing them</li>
            <li>• Access debug endpoints to find information disclosure</li>
            <li>• Test cross-user review deletion</li>
          </ul>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search products... (try SQL injection patterns)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="input-field pr-10"
            />
            <button
              onClick={handleSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </button>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              loadProducts();
            }}
            className="btn-secondary"
          >
            Clear
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <div key={product.id} className="card hover:shadow-lg transition-shadow duration-200">
            <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200 mb-4">
              <img
                src={product.image_url || 'https://via.placeholder.com/300x200'}
                alt={product.name}
                className="h-48 w-full object-cover"
              />
            </div>
            
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  <Link to={`/product/${product.id}`} className="hover:text-primary-600">
                    {product.name}
                  </Link>
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {product.description}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  {renderStars(product.average_rating)}
                  <span className="text-sm text-gray-500 ml-1">
                    ({product.review_count})
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  ${product.price}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {product.category}
                </span>
                <div className="flex space-x-2">
                  <Link
                    to={`/product/${product.id}`}
                    className="btn-secondary text-sm"
                  >
                    View Details
                  </Link>
                  {isAuthenticated && (
                    <button
                      onClick={() => handleAddToCart(product.id)}
                      className="btn-primary text-sm"
                    >
                      <ShoppingCartIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500">No products found.</p>
        </div>
      )}
    </div>
  );
};

export default ProductList; 
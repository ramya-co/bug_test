import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBugTracking } from '../../contexts/BugTrackingContext';
import apiService from '../../services/api';
import { 
  StarIcon, 
  ShoppingCartIcon, 
  ArrowDownTrayIcon,
  TrashIcon,
  BugAntIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  image_url: string;
  file_url: string;
  average_rating: number;
  review_count: number;
}

interface Review {
  id: number;
  user: {
    username: string;
  };
  content: string;
  rating: number;
  created_at: string;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Review form state
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  // Download state
  const [downloadStatus, setDownloadStatus] = useState('');
  
  // Debug info state
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [showDebugInfo, setShowDebugInfo] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiService.getProduct(parseInt(id));
      setProduct(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const loadReviews = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiService.getProductReviews(parseInt(id));
      setReviews(data.results || data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadProduct();
      loadReviews();
    }
  }, [id, loadProduct, loadReviews]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      await apiService.addToCart(product!.id);
      alert('Product added to cart!');
    } catch (error) {
      alert('Failed to add product to cart');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please login to post reviews');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await apiService.createReview(parseInt(id!), {
        content: reviewContent,
        rating: reviewRating
      });
      
      setReviewContent('');
      setReviewRating(5);
      loadReviews(); // Reload reviews
      alert('Review posted successfully!');
    } catch (error) {
      alert('Failed to post review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await apiService.deleteReview(reviewId);
      loadReviews(); // Reload reviews
      alert('Review deleted successfully!');
    } catch (error) {
      alert('Failed to delete review');
    }
  };

  const handleDownload = async () => {
    if (!isAuthenticated) {
      alert('Please login to download products');
      return;
    }

    try {
      setDownloadStatus('Downloading...');
      const result = await apiService.downloadProduct(parseInt(id!));
      setDownloadStatus('Download successful!');
      alert(`Download link: ${result.download_url}`);
    } catch (error) {
      setDownloadStatus('Download failed');
      alert('Failed to download product');
    }
  };

  const handleAccessDebugInfo = async () => {
    try {
      const debugData = await apiService.getDebugInfo();
      setDebugInfo(debugData);
      setShowDebugInfo(true);
    } catch (error) {
      alert('Failed to access debug information');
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

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Product Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <img
            src={product.image_url || 'https://via.placeholder.com/400x300'}
            alt={product.name}
            className="w-full h-96 object-cover rounded-lg"
          />
        </div>
        
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">{product.description}</p>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex items-center space-x-1">
                {renderStars(product.average_rating)}
                <span className="text-sm text-gray-500 ml-2">
                  ({product.review_count} reviews)
                </span>
              </div>
              <span className="text-2xl font-bold text-gray-900">${product.price}</span>
            </div>
            
            <span className="inline-block bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
              {product.category}
            </span>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleAddToCart}
              className="btn-primary flex items-center space-x-2"
            >
              <ShoppingCartIcon className="h-5 w-5" />
              <span>Add to Cart</span>
            </button>
            
            <button
              onClick={handleDownload}
              className="btn-secondary flex items-center space-x-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              <span>Download</span>
            </button>
          </div>

          {downloadStatus && (
            <div className="text-sm text-gray-600">{downloadStatus}</div>
          )}
        </div>
      </div>

      {/* Bug Testing Section */}
      <div className="bg-warning-50 border border-warning-200 rounded-lg p-6 mb-8">
        <h2 className="text-lg font-semibold text-warning-800 mb-4 flex items-center">
          <BugAntIcon className="h-5 w-5 mr-2" />
          Bug Testing Area
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-medium text-warning-700">🐛 XSS Testing</h3>
            <p className="text-sm text-warning-600">
              Post a review with HTML/JavaScript to test XSS vulnerability
            </p>
            <p className="text-xs text-warning-500">
              Try: &lt;img src=x onerror=alert('XSS-Bug-1')&gt;
            </p>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-warning-700">🔓 IDOR Testing</h3>
            <p className="text-sm text-warning-600">
              Click "Download" to test Insecure Direct Object Reference
            </p>
            <p className="text-xs text-warning-500">
              Downloads without purchase verification
            </p>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-warning-700">🚫 Access Control Testing</h3>
            <p className="text-sm text-warning-600">
              Try deleting reviews posted by other users
            </p>
            <p className="text-xs text-warning-500">
              Cross-user review deletion vulnerability
            </p>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-warning-700">ℹ️ Information Disclosure</h3>
            <p className="text-sm text-warning-600">
              Access debug information below
            </p>
            <button
              onClick={handleAccessDebugInfo}
              className="text-xs bg-warning-100 text-warning-800 px-2 py-1 rounded"
            >
              Access Debug Info
            </button>
          </div>
        </div>
      </div>

      {/* Debug Information Modal */}
      {showDebugInfo && debugInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-red-600">Debug Information</h3>
              <button
                onClick={() => setShowDebugInfo(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <pre className="text-sm bg-gray-100 p-4 rounded overflow-x-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Reviews</h2>
        
        {/* Review Form */}
        {isAuthenticated && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="text-2xl"
                    >
                      {star <= reviewRating ? (
                        <StarIconSolid className="text-yellow-400" />
                      ) : (
                        <StarIcon className="text-gray-300" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review (Try XSS: &lt;img src=x onerror=alert('XSS-Bug-1')&gt;)
                </label>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  className="input-field h-32"
                  placeholder="Write your review here... (Try HTML/JavaScript for XSS testing)"
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmittingReview}
                className="btn-primary"
              >
                {isSubmittingReview ? 'Posting...' : 'Post Review'}
              </button>
            </form>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="card">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-semibold text-gray-900">
                      {review.user.username}
                    </span>
                    <div className="flex items-center space-x-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div 
                    className="text-gray-700"
                    dangerouslySetInnerHTML={{ __html: review.content }}
                  />
                </div>
                
                {/* Delete button - Broken Access Control vulnerability */}
                {isAuthenticated && (
                  <button
                    onClick={() => handleDeleteReview(review.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Delete review (Broken Access Control test)"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          
          {reviews.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No reviews yet. Be the first to review this product!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail; 
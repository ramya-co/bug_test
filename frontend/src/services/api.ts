import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
                refresh: refreshToken,
              });
              localStorage.setItem('access_token', response.data.access);
              this.api.defaults.headers.Authorization = `Bearer ${response.data.access}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async register(userData: {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
  }) {
    const response = await this.api.post('/auth/register/', userData);
    return response.data;
  }

  async login(credentials: { username: string; password: string }) {
    const response = await this.api.post('/auth/login/', credentials);
    return response.data;
  }

  async logout() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await this.api.post('/auth/logout/', { refresh_token: refreshToken });
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  // Products
  async getProducts() {
    const response = await this.api.get('/products/');
    return response.data;
  }

  async getProduct(id: number) {
    const response = await this.api.get(`/products/${id}/`);
    return response.data;
  }

  async searchProducts(query: string) {
    const response = await this.api.get(`/search/?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  // Reviews
  async getProductReviews(productId: number) {
    const response = await this.api.get(`/products/${productId}/reviews/`);
    return response.data;
  }

  async createReview(productId: number, reviewData: { content: string; rating: number }) {
    const response = await this.api.post(`/products/${productId}/reviews/`, {
      ...reviewData,
      product_id: productId,
    });
    return response.data;
  }

  async deleteReview(reviewId: number) {
    const response = await this.api.delete(`/reviews/${reviewId}/`);
    return response.data;
  }

  // Cart
  async getCart() {
    const response = await this.api.get('/cart/');
    return response.data;
  }

  async addToCart(productId: number, quantity: number = 1) {
    const response = await this.api.post('/cart/', {
      product_id: productId,
      quantity,
    });
    return response.data;
  }

  async updateCartItem(cartItemId: number, quantity: number) {
    const response = await this.api.patch(`/cart/${cartItemId}/`, { quantity });
    return response.data;
  }

  async removeFromCart(cartItemId: number) {
    const response = await this.api.delete(`/cart/${cartItemId}/`);
    return response.data;
  }

  // Orders
  async createOrder() {
    const response = await this.api.post('/orders/');
    return response.data;
  }

  async getOrders() {
    const response = await this.api.get('/orders/');
    return response.data;
  }

  // Downloads (Vulnerable endpoint)
  async downloadProduct(productId: number) {
    const response = await this.api.get(`/download/${productId}/`);
    return response.data;
  }

  // Debug (Vulnerable endpoint)
  async getDebugInfo() {
    const response = await this.api.get('/debug/');
    return response.data;
  }

  // Bug Reporting
  async reportBug(bugId: number, payload?: string) {
    const response = await this.api.post('/bugs/report/', {
      bug_id: bugId,
      payload,
    });
    return response.data;
  }

  // Leaderboard
  async getLeaderboard() {
    const response = await this.api.get('/leaderboard/');
    return response.data;
  }

  // User Profile
  async getUserProfile() {
    const response = await this.api.get('/profile/');
    return response.data;
  }

  async updateUserProfile(userData: any) {
    const response = await this.api.patch('/profile/', userData);
    return response.data;
  }

  // User Stats
  async getUserStats() {
    const response = await this.api.get('/stats/');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService; 
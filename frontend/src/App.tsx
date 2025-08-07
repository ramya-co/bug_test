import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { BugTrackingProvider } from './contexts/BugTrackingContext';
import Navbar from './components/Navbar';
import BugFoundPopup from './components/BugFoundPopup';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ProductList from './components/products/ProductList';
import ProductDetail from './components/products/ProductDetail';
import Leaderboard from './components/Leaderboard';
import ProtectedRoute from './components/auth/ProtectedRoute';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <BugTrackingProvider>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <BugFoundPopup />
            <main>
              <Routes>
                <Route path="/" element={<ProductList />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </BugTrackingProvider>
      </AuthProvider>
    </Router>
  );
};

// Placeholder components - these would be implemented similarly to the other components
const Cart: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Shopping Cart</h1>
      <p className="text-gray-600">Cart functionality with checkout process.</p>
    </div>
  );
};

const Profile: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">User Profile</h1>
      <p className="text-gray-600">User profile and settings.</p>
    </div>
  );
};

const Orders: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Order History</h1>
      <p className="text-gray-600">Order history and download functionality.</p>
    </div>
  );
};

export default App;

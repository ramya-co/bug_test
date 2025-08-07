# Bug Bounty E-commerce Challenge

A full-stack Django + React e-commerce application with intentionally planted security bugs for educational purposes and bug bounty challenges.

## 🚨 IMPORTANT DISCLAIMER

**This application contains INTENTIONAL security vulnerabilities for educational purposes only. DO NOT deploy this in production or use it on any real systems. These vulnerabilities are designed to help security researchers learn about common web application security issues.**

## 🏗️ Architecture

- **Backend**: Django 4.2+ with Django REST Framework
- **Frontend**: React 18+ with TypeScript
- **Database**: SQLite (development)
- **Authentication**: JWT with djangorestframework-simplejwt
- **Styling**: Tailwind CSS
- **State Management**: React Context API

## 🐛 Planted Security Vulnerabilities

### 1. XSS in Product Reviews (15 points)
- **Location**: Product review submission
- **Trigger**: Post a review with HTML/JavaScript content
- **Payload**: `<img src=x onerror=alert('XSS-Bug-1')>`
- **Detection**: Frontend monitors for script execution

### 2. Insecure Direct Object Reference (12 points)
- **Location**: Product download endpoint
- **Trigger**: Access `/api/download/{product_id}/` without purchasing
- **Detection**: Backend middleware logs unauthorized access

### 3. SQL Injection in Search (20 points)
- **Location**: Product search functionality
- **Trigger**: Search with SQL injection patterns
- **Payloads**: 
  - `'; DROP TABLE--`
  - `' OR '1'='1`
  - `' UNION SELECT * FROM users--`
- **Detection**: Backend middleware detects SQL patterns

### 4. Broken Access Control (10 points)
- **Location**: Review deletion
- **Trigger**: Delete reviews belonging to other users
- **Detection**: Backend middleware monitors cross-user operations

### 5. Information Disclosure (8 points)
- **Location**: Debug endpoint
- **Trigger**: Access `/api/debug/`
- **Detection**: Backend middleware logs debug access

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install django djangorestframework djangorestframework-simplejwt django-cors-headers pillow
   ```

4. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

5. **Seed the database:**
   ```bash
   python manage.py seed_data
   ```

6. **Start the Django server:**
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the React development server:**
   ```bash
   npm start
   ```

The frontend will be available at `http://localhost:3000`

## 👥 Demo Accounts

The following demo accounts are created automatically:

| Username | Password | Role |
|----------|----------|------|
| alice | password123 | Demo User |
| bob | password123 | Demo User |
| charlie | password123 | Demo User |
| diana | password123 | Demo User |
| eve | password123 | Demo User |
| admin | admin123 | Admin |

## 🎯 Bug Testing Guide

### Testing XSS Vulnerability
1. Login to the application
2. Navigate to any product
3. Post a review with the payload: `<img src=x onerror=alert('XSS-Bug-1')>`
4. The bug should be detected and you'll see a popup notification

### Testing SQL Injection
1. Go to the product search
2. Try these payloads:
   - `'; DROP TABLE--`
   - `' OR '1'='1`
   - `' UNION SELECT * FROM users--`
3. The bug should be detected automatically

### Testing IDOR Vulnerability
1. Login to the application
2. Try to download any product without purchasing it
3. Access the download URL directly: `/api/download/1/`
4. The bug should be detected

### Testing Information Disclosure
1. Access the debug endpoint: `http://localhost:8000/api/debug/`
2. You should see sensitive information exposed
3. The bug should be detected

### Testing Broken Access Control
1. Login as one user
2. Try to delete a review posted by another user
3. The bug should be detected

## 📊 Leaderboard System

- Real-time rankings based on bug discoveries
- Points awarded for each vulnerability found
- Bug category breakdown
- Latest discovery timestamps
- Auto-refresh every 10 seconds

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout

### Products
- `GET /api/products/` - List all products
- `GET /api/products/{id}/` - Get product details
- `GET /api/search/?q=` - Search products (vulnerable to SQL injection)

### Reviews
- `GET /api/products/{id}/reviews/` - Get product reviews
- `POST /api/products/{id}/reviews/` - Create review (vulnerable to XSS)
- `DELETE /api/reviews/{id}/` - Delete review (vulnerable to broken access control)

### Cart & Orders
- `GET /api/cart/` - Get user cart
- `POST /api/cart/` - Add to cart
- `POST /api/orders/` - Create order

### Downloads
- `GET /api/download/{product_id}/` - Download product (vulnerable to IDOR)

### Debug
- `GET /api/debug/` - Debug information (vulnerable to information disclosure)

### Bug Reporting
- `POST /api/bugs/report/` - Report discovered bugs

### Leaderboard
- `GET /api/leaderboard/` - Get leaderboard rankings

## 🛠️ Development

### Backend Development
- Django admin available at `http://localhost:8000/admin/`
- Admin credentials: admin/admin123
- API documentation available at `http://localhost:8000/api/`

### Frontend Development
- Hot reload enabled
- TypeScript compilation
- Tailwind CSS with custom components

## 🐛 Bug Detection System

The application includes an automated bug detection system:

1. **Frontend Detection**: JavaScript monitors for XSS attempts
2. **Backend Middleware**: Django middleware detects various attack patterns
3. **Real-time Notifications**: Popup notifications when bugs are discovered
4. **Leaderboard Updates**: Automatic score updates and rankings

## 🔒 Security Notes

- All vulnerabilities are intentionally planted for educational purposes
- No real user data is at risk
- The application includes proper warnings and disclaimers
- Rate limiting is implemented to prevent abuse
- Session timeouts are configured for demo environments

## 📝 Contributing

This is an educational project. If you find additional security issues or want to improve the bug detection system, please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is for educational purposes only. Use responsibly and only in controlled environments.

## 🆘 Support

For questions or issues:

1. Check the bug testing guide above
2. Review the API documentation
3. Check the console for error messages
4. Ensure both backend and frontend are running

## 🎓 Learning Objectives

This application helps security researchers learn about:

- Common web application vulnerabilities
- Bug detection and reporting systems
- Real-time security monitoring
- Frontend and backend security integration
- Educational bug bounty programs

---

**Remember**: This is for educational purposes only. Never use these techniques on real applications without proper authorization. 
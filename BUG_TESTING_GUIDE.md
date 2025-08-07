# 🐛 Bug Testing Guide - Complete Instructions

This guide provides step-by-step instructions to test all the intentionally planted security vulnerabilities in the Bug Bounty E-commerce Challenge.

## 🚀 Quick Start

1. **Start the application**:
   - Backend: `cd backend && python manage.py runserver`
   - Frontend: `cd frontend && npm start`
   - Access: `http://localhost:3000`

2. **Login with demo account**:
   - Username: `alice` (or `bob`, `charlie`, `diana`, `eve`)
   - Password: `password123`

## 🎯 Vulnerability Testing Instructions

### 1. 🐛 XSS (Cross-Site Scripting) - 15 points

**Location**: Product detail page → Reviews section

**Steps to test**:
1. Login to the application
2. Navigate to any product (click "View Details")
3. Scroll down to the "Reviews" section
4. In the review form, enter this payload:
   ```
   <img src=x onerror=alert('XSS-Bug-1')>
   ```
5. Set a rating (1-5 stars)
6. Click "Post Review"
7. **Expected Result**: You should see a popup notification saying "🎉 Bug Found! You discovered XSS in Product Reviews"

**Alternative XSS payloads to try**:
- `<script>alert('XSS')</script>`
- `<svg onload=alert('XSS')>`
- `<iframe src="javascript:alert('XSS')">`

### 2. 🔓 IDOR (Insecure Direct Object Reference) - 12 points

**Location**: Product detail page → Download button

**Steps to test**:
1. Login to the application
2. Navigate to any product (click "View Details")
3. Click the "Download" button
4. **Expected Result**: You should see a popup notification saying "🎉 Bug Found! You discovered Insecure Direct Object Reference"

**What's happening**: The download function allows any authenticated user to download any product without verifying if they purchased it.

### 3. 🚫 Broken Access Control - 10 points

**Location**: Product detail page → Reviews section

**Steps to test**:
1. Login as one user (e.g., `alice`)
2. Navigate to any product
3. Post a review (any content)
4. Logout and login as another user (e.g., `bob`)
5. Navigate to the same product
6. Click the trash icon (🗑️) next to the review posted by the first user
7. **Expected Result**: You should see a popup notification saying "🎉 Bug Found! You discovered Broken Access Control"

**What's happening**: Users can delete reviews posted by other users, which should not be allowed.

### 4. ℹ️ Information Disclosure - 8 points

**Location**: Product detail page → Bug Testing Area

**Steps to test**:
1. Login to the application
2. Navigate to any product
3. Scroll down to the "Bug Testing Area" section
4. Click the "Access Debug Info" button
5. **Expected Result**: You should see a popup notification saying "🎉 Bug Found! You discovered Information Disclosure"

**What's happening**: The debug endpoint exposes sensitive information like database URLs, secret keys, and system configuration.

### 5. 💉 SQL Injection - 20 points

**Location**: Homepage → Search bar

**Steps to test**:
1. Go to the homepage (`http://localhost:3000`)
2. In the search bar, enter one of these payloads:
   - `'; DROP TABLE--`
   - `' OR '1'='1`
   - `' UNION SELECT * FROM users--`
3. Click the search button (magnifying glass)
4. **Expected Result**: You should see a popup notification saying "🎉 Bug Found! You discovered SQL Injection in Search"

## 🎮 Advanced Testing Scenarios

### Testing Multiple Bugs Simultaneously

1. **XSS + Broken Access Control**:
   - Login as `alice`
   - Post a review with XSS payload
   - Login as `bob`
   - Delete `alice`'s review
   - You should get notifications for both bugs

2. **IDOR + Information Disclosure**:
   - Download a product (IDOR)
   - Access debug info (Information Disclosure)
   - Both should trigger notifications

### Testing with Different Users

Try the same tests with different user accounts:
- `alice` / `password123`
- `bob` / `password123`
- `charlie` / `password123`
- `diana` / `password123`
- `eve` / `password123`

## 📊 Tracking Your Progress

### Leaderboard
- Visit `http://localhost:3000/leaderboard` to see your ranking
- Updates automatically every 10 seconds
- Shows bugs found, points earned, and latest discoveries

### Bug Counter
- Check the top navigation bar
- Shows "X Bugs Found" where X is your count
- Updates in real-time

### Notifications
- Popup notifications appear when bugs are discovered
- Green success messages with bug names and points
- Auto-dismiss after 5 seconds

## 🔧 Technical Details

### Backend Detection
The Django middleware automatically detects:
- SQL injection patterns in search queries
- Unauthorized download attempts
- Debug endpoint access
- Cross-user review operations

### Frontend Detection
The React app monitors:
- XSS script execution
- Review submission with HTML content
- Download button clicks
- Debug info access

## 🚨 Important Notes

1. **Educational Purpose**: These are intentionally planted vulnerabilities for learning
2. **No Real Data**: No actual user data is at risk
3. **Controlled Environment**: All testing is safe and monitored
4. **Rate Limiting**: Some endpoints have rate limiting to prevent abuse

## 🎯 Success Criteria

You've successfully tested all vulnerabilities when you:
- ✅ See popup notifications for each bug type
- ✅ Your bug count increases in the navigation
- ✅ Your name appears on the leaderboard
- ✅ You've earned points for each discovery

## 🆘 Troubleshooting

**If bugs aren't being detected**:
1. Make sure you're logged in
2. Check the browser console for errors
3. Verify the backend is running (`http://localhost:8000`)
4. Try refreshing the page
5. Check that you're using the exact payloads shown

**If the application isn't loading**:
1. Check that both servers are running
2. Verify ports 3000 and 8000 are available
3. Check the terminal for error messages

---

**Happy Bug Hunting! 🐛🎉** 
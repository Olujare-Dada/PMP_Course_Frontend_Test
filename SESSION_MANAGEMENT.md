# Session Management System Implementation

This document describes the implementation of the new session management system that ensures only one person can be logged in at a time using a username and password combination.

## Overview

The new system implements server-side session tracking with the following key features:
- Single session per user (new login invalidates previous sessions)
- Real-time session validation
- Ability to force logout other sessions
- Comprehensive session status monitoring

## Backend API Endpoints

### 1. POST /auth/login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "userpassword123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "user_id": 123,
    "first_name": "John",
    "last_name": "Doe",
    "email": "user@example.com",
    "email_verified": true,
    "profile_picture": "https://...",
    "phone_number": "+1234567890",
    "created_at": "2025-01-20T10:30:00Z"
  }
}
```

### 2. POST /auth/logout
**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Successfully logged out"
}
```

### 3. GET /auth/session-status
**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user_id": 123,
  "email": "user@example.com",
  "active_sessions": 1,
  "session_valid": true
}
```

### 4. POST /auth/force-logout-others
**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Logged out 2 other sessions",
  "sessions_logged_out": 2
}
```

## Frontend Implementation

### Authentication Context (`useAuth` hook)

The main authentication logic is centralized in the `useAuth` hook which provides:

- **User state management**: Stores current user information
- **Session validation**: Checks session status with backend
- **Login/logout functions**: Handles authentication flow
- **Session management**: Provides force logout functionality

### Key Components

#### 1. AuthProvider
Wraps the entire application and provides authentication context to all child components.

#### 2. SessionStatus Component
Displays current session information and provides quick access to session management features.

#### 3. Updated Pages
All protected pages now use the new authentication system:
- Login page uses `authAPI.login()`
- All pages use `useAuth()` hook for authentication state
- Logout functionality properly calls backend and clears local state

### Session Flow

1. **Login**: User credentials → Backend validation → Session creation → JWT token + user data
2. **API Calls**: Frontend sends JWT → Backend validates JWT + checks session validity
3. **Session Check**: Frontend periodically checks session status
4. **Logout**: User logout → Backend marks session inactive → Frontend clears token

## Security Features

### 1. Single Session Enforcement
- Backend creates new session on login
- Previous sessions are automatically invalidated
- Only one active session per user at any time

### 2. Session Validation
- Middleware checks session validity on protected routes
- Frontend validates session status before API calls
- Automatic token cleanup on invalid sessions

### 3. Force Logout
- Users can force logout other sessions
- Useful for security when multiple devices are detected
- Immediate session invalidation

## Usage Examples

### Basic Authentication Check
```javascript
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;
  
  return <div>Welcome, {user.first_name}!</div>;
}
```

### Session Management
```javascript
import { useAuth } from '../hooks/useAuth';

function SessionManager() {
  const { sessionStatus, forceLogoutOthers } = useAuth();
  
  const handleForceLogout = async () => {
    try {
      await forceLogoutOthers();
      // Session status will be updated automatically
    } catch (error) {
      console.error('Failed to logout other sessions:', error);
    }
  };
  
  return (
    <div>
      <p>Active sessions: {sessionStatus?.active_sessions}</p>
      {sessionStatus?.active_sessions > 1 && (
        <button onClick={handleForceLogout}>
          Force Logout Others
        </button>
      )}
    </div>
  );
}
```

### Logout
```javascript
import { useAuth } from '../hooks/useAuth';

function LogoutButton() {
  const { logout } = useAuth();
  
  const handleLogout = async () => {
    await logout(); // This will redirect to login page
  };
  
  return <button onClick={handleLogout}>Logout</button>;
}
```

## Testing

A test page is available at `/test-auth` that displays:
- Current authentication status
- User information
- Session details
- Raw data objects
- Action buttons for testing logout and force logout

## Migration Notes

### From Old System
- Replace `useAuth()` calls with the new hook
- Update logout handlers to use `logout()` function
- Remove manual token management (now handled automatically)

### Backward Compatibility
- Legacy `useAuthLegacy` hook is available for gradual migration
- Old token-based authentication still works during transition

## Error Handling

The system handles various error scenarios:
- Network failures during session validation
- Invalid or expired tokens
- Backend service unavailability
- Multiple session conflicts

All errors are logged and displayed to users with appropriate fallback behavior.

## Performance Considerations

- Session status is cached and only refreshed when needed
- API calls use the same JWT token for efficiency
- Minimal overhead on protected routes
- Automatic cleanup of invalid sessions

## Future Enhancements

Potential improvements for the session management system:
- Session timeout warnings
- Device fingerprinting for better security
- Session history and audit logs
- Push notifications for security events
- Integration with 2FA systems 
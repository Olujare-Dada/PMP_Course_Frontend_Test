"use client";
import { useEffect, useState, createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { authAPI } from "../utils/api";

// Create auth context
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionStatus, setSessionStatus] = useState(null);
  const router = useRouter();

  // Check authentication status
  const checkAuth = async () => {
    try {
      const match = document.cookie.match(/(?:^|; )token=([^;]*)/);
      const token = match ? decodeURIComponent(match[1]) : null;
      
      if (!token) {
        setUser(null);
        setSessionStatus(null);
        setLoading(false);
        return;
      }

      // Check session status
      const status = await authAPI.checkSessionStatus();
      setSessionStatus(status);
      
      if (status.session_valid) {
        // Get user info from token or fetch from backend
        // For now, we'll decode the JWT to get basic user info
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUser({
            user_id: payload.user_id,
            email: payload.email,
            first_name: payload.first_name,
            last_name: payload.last_name,
            email_verified: payload.email_verified,
            profile_picture: payload.profile_picture,
            phone_number: payload.phone_number,
            created_at: payload.created_at,
          });
        } catch (e) {
          console.error('Error decoding token:', e);
          setUser(null);
        }
      } else {
        setUser(null);
        // Clear invalid token
        document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setSessionStatus(null);
      // Clear invalid token
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      const data = await authAPI.login(email, password);
      
      // Store JWT in cookie
      document.cookie = `token=${data.access_token}; path=/;`;
      
      // Set user data
      setUser(data.user);
      setSessionStatus({
        user_id: data.user.user_id,
        email: data.user.email,
        active_sessions: 1,
        session_valid: true,
      });
      
      return data;
    } catch (error) {
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      // Clear token and user data regardless of API call success
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      setUser(null);
      setSessionStatus(null);
      router.push('/login');
    }
  };

  // Force logout other sessions
  const forceLogoutOthers = async () => {
    try {
      const result = await authAPI.forceLogoutOthers();
      // Refresh session status
      await checkAuth();
      return result;
    } catch (error) {
      throw error;
    }
  };

  // Check auth on mount and when token changes
  useEffect(() => {
    checkAuth();
  }, []);

  const value = {
    user,
    sessionStatus,
    loading,
    login,
    logout,
    forceLogoutOthers,
    checkAuth,
    isAuthenticated: !!user && sessionStatus?.session_valid,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Legacy hook for backward compatibility
export function useAuthLegacy() {
  const router = useRouter();
  useEffect(() => {
    // Check for JWT token in cookies (matching the pattern used in login/profile)
    const match = document.cookie.match(/(?:^|; )token=([^;]*)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    
    if (!token) {
      router.replace("/login");
    }
  }, [router]);
} 
import { NextResponse } from 'next/server';

const PROTECTED_PATHS = ['/dashboard', '/profile', '/quiz', '/milestones'];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://pmp-course-backend.onrender.com';

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  
  if (PROTECTED_PATHS.some((path) => pathname.startsWith(path))) {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Check if session is still valid by calling the backend
    try {
      const response = await fetch(`${API_BASE_URL}/auth/session-status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Session is invalid, redirect to login
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('token');
        return response;
      }

      const sessionData = await response.json();
      if (!sessionData.session_valid) {
        // Session is marked as invalid, redirect to login
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('token');
        return response;
      }
    } catch (error) {
      // If we can't reach the backend, we'll allow the request to proceed
      // The frontend will handle session validation
      console.warn('Middleware: Could not validate session with backend:', error);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard', '/profile', '/quiz', '/milestones'],
}; 
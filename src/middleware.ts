import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('mkv-zone-session');
  const { pathname } = request.nextUrl;

  // If user is trying to access a protected admin page without a session, redirect to login
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login') && !sessionCookie) {
    const loginUrl = new URL('/admin/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If user is logged in and tries to access login page, redirect to admin dashboard
  if (pathname.startsWith('/admin/login') && sessionCookie) {
    const adminUrl = new URL('/admin', request.url);
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Apply middleware to all admin routes
  matcher: ['/admin/:path*'],
};

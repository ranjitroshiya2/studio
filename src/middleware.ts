import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    
    // The middleware is now much simpler.
    // Firebase Authentication is handled on the client-side,
    // and secure pages will redirect if the user is not authenticated.
    // This middleware is kept for potential future use (e.g. server-side checks)
    // but does not need to do anything right now.

    if (pathname.startsWith('/api/')) {
        // Example for API routes if needed in the future
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
  // This can be adjusted if specific middleware logic is added later
  matcher: ['/admin/:path*', '/api/:path*'],
};

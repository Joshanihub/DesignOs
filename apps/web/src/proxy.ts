import { NextRequest, NextResponse } from 'next/server'
import { COOKIE_CONFIG, decodeJWTLite } from '@/lib/auth/shared-auth'

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/sign-in',
  '/sign-up', 
  '/api/auth',
  '/api/webhooks',
  '/api/health',
  '/p/',
  '/terms-of-service',
  '/privacy-policy',
  '/3d-demo',
  '/documentation',
  '/tutorials',
  '/blog',
  '/support',
  '/subscriptions',
  '/gallery',
  '/build-spec',
  '/marketing'
]

const isPublicRoute = (path: string): boolean => {
  return publicRoutes.some(route => path.startsWith(route)) || path === '/favicon.ico'
}

// Security headers
const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(),microphone=(),geolocation=(),payment=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-XSS-Protection': '1; mode=block',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.vercel-scripts.com https://*.stripe.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' blob: data: https://*.supabase.co https://*.stripe.com https://*.unsplash.com https://images.unsplash.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co https://*.stripe.com https://api.openai.com https://api.anthropic.com",
    "frame-src 'self' https://*.stripe.com",
    "object-src 'none'",
    "upgrade-insecure-requests"
  ].join('; ')
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // 1. Skip proxy for static files and standard Next.js paths
  if (pathname.startsWith('/_next') || 
      pathname.startsWith('/api/health') ||
      pathname.includes('.') || 
      isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // 2. Authentication Check
  const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // 3. User Identity Injection (Edge-Safe Decode)
  const decoded = decodeJWTLite(token)
  
  const response = NextResponse.next()
  
  if (decoded && decoded.user_id) {
    response.headers.set('x-user-id', decoded.user_id)
    response.headers.set('x-user-email', decoded.email || '')
  }

  // 4. Apply Security Headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}

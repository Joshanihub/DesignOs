import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken, COOKIE_CONFIG } from '@/lib/auth/auth-utils'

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
  '/social-media',
  '/cookie-settings',
  '/enterprise',
  '/docs',
  '/gallery',
  '/build-spec',
  '/marketing',
  '/tools',
  '/templates'
]

// Check if route is public
const isPublicRoute = (path: string): boolean => {
  return publicRoutes.some(route => path.startsWith(route))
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
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ].join('; ')
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Skip proxy for static files and public routes
  if (pathname.startsWith('/_next') || 
      pathname.startsWith('/api/health') ||
      pathname.includes('.') || 
      isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Get token from cookie
  const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

  if (!token) {
    if (pathname.startsWith('/api/')) {
      // In Next.js 16, proxy.ts can't return bodies easily.
      // We rewrite to an internal unauth route or just let the API handle the 401.
      // For now, we'll use a header to signal unauth to downstream handlers.
      const response = NextResponse.next()
      response.headers.set('X-Auth-Required', 'true')
      return response
    }

    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Final response with security headers
  const response = NextResponse.next()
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

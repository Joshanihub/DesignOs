import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken, COOKIE_CONFIG } from './auth-utils'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/sign-in',
  '/sign-up', 
  '/api/auth',
  '/api/webhooks',
  '/p/',
  '/terms-of-service',
  '/privacy-policy',
  '/3d-demo',
  '/documentation',
  '/tutorials',
  '/blog',
  '/support',
  '/subscriptions'
]

// Check if route is public
const isPublicRoute = (path: string): boolean => {
  return publicRoutes.some(route => path.startsWith(route))
}

// Get user from JWT token
export const getUserFromToken = async (token: string) => {
  try {
    const decoded = await validateAccessToken(token)
    
    // Verify user exists in database
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data: user, error } = await supabase
      .from('users')
      .select('uuid, email, name, avatar, plan, emailverified, authprovider')
      .eq('uuid', decoded.user_id)
      .single()

    if (error || !user) {
      return null
    }

    return user
  } catch (error) {
    return null
  }
}

// Authentication middleware
export const authMiddleware = async (req: NextRequest) => {
  const { pathname } = req.nextUrl

  // Skip middleware for static files and public routes
  if (pathname.startsWith('/_next') || 
      pathname.startsWith('/api/health') ||
      pathname.includes('.') || 
      isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Get token from cookie
  const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

  if (!token) {
    // Redirect to sign-in for protected routes
    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Validate token and get user
  const user = await getUserFromToken(token)

  if (!user) {
    // Clear invalid token and redirect
    const response = NextResponse.redirect(new URL('/sign-in', req.url))
    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
    return response
  }

  // Add user info to request headers for API routes
  const response = NextResponse.next()
  response.headers.set('x-user-id', user.uuid)
  response.headers.set('x-user-email', user.email)
  response.headers.set('x-user-plan', user.plan)

  return response
}

// Rate limiting for authentication endpoints
const authRateLimit = new Map<string, { count: number; resetTime: number }>()

export const checkAuthRateLimit = (identifier: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000) => {
  const now = Date.now()
  const record = authRateLimit.get(identifier)

  if (!record || now > record.resetTime) {
    authRateLimit.set(identifier, { count: 1, resetTime: now + windowMs })
    return { allowed: true, remaining: maxAttempts - 1, resetTime: now + windowMs }
  }

  if (record.count >= maxAttempts) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime }
  }

  record.count++
  return { allowed: true, remaining: maxAttempts - record.count, resetTime: record.resetTime }
}

// Get client IP for rate limiting
export const getClientIP = (req: NextRequest): string => {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown'
}

// Security headers
export const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(),microphone=(),geolocation=(),payment=()',
}

// Apply security headers to response
export const applySecurityHeaders = (response: NextResponse): NextResponse => {
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}

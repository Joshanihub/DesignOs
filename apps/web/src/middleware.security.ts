import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { Redis } from '@upstash/redis'
import crypto from 'crypto-js'
import { UAParser } from 'ua-parser-js'

// Initialize Redis for rate limiting and session tracking
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Security configuration
const SECURITY_CONFIG = {
  // HSTS configuration
  hsts: {
    maxAge: 63072000, // 2 years in seconds
    includeSubDomains: true,
    preload: true,
  },
  // CSP configuration
  csp: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-eval'", "'unsafe-inline'", "https://clerk.accounts.dev", "https://js.stripe.com"],
    'style-src': ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    'font-src': ["'self'", "https://fonts.gstatic.com"],
    'img-src': ["'self'", "data:", "https:", "blob:"],
    'connect-src': ["'self'", "https://api.clerk.dev", "https://api.stripe.com", "https://*.supabase.co"],
    'frame-src': ["'self'", "https://js.stripe.com"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  },
  // Rate limiting configuration
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // requests per window
    aiMaxRequests: 20, // AI endpoints stricter limit
    authMaxRequests: 10, // Auth endpoints very strict
  },
  // Session security
  session: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: true,
    httpOnly: true,
    sameSite: 'lax' as const,
  },
}

// Device fingerprinting
function generateDeviceFingerprint(request: NextRequest): string {
  const parser = new UAParser(request.headers.get('user-agent') || undefined)
  const result = parser.getResult()
  
  const fingerprint = {
    userAgent: result.ua,
    browser: (result.browser.name || '') + (result.browser.version || ''),
    os: (result.os.name || '') + (result.os.version || ''),
    device: result.device.model || 'unknown',
    ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
    acceptLanguage: request.headers.get('accept-language') || 'unknown',
    acceptEncoding: request.headers.get('accept-encoding') || 'unknown',
  }
  
  return crypto.SHA256(JSON.stringify(fingerprint)).toString()
}

// Rate limiting with sliding window
async function checkRateLimit(
  key: string, 
  maxRequests: number, 
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const now = Date.now()
  const window = Math.floor(now / windowMs)
  const windowKey = `rate_limit:${key}:${window}`
  
  const current = await redis.incr(windowKey)
  await redis.expire(windowKey, Math.ceil(windowMs / 1000))
  
  const remaining = Math.max(0, maxRequests - current)
  const resetTime = now + windowMs
  
  return {
    allowed: current <= maxRequests,
    remaining,
    resetTime,
  }
}

// Anomaly detection
async function detectAnomalies(
  userId: string,
  fingerprint: string,
  request: NextRequest
): Promise<{ suspicious: boolean; reasons: string[] }> {
  const reasons: string[] = []
  let suspicious = false
  
  // Check for new device
  const knownDevices = await redis.smembers(`user_devices:${userId}`)
  if (!knownDevices.includes(fingerprint)) {
    reasons.push('New device detected')
    await redis.sadd(`user_devices:${userId}`, fingerprint)
    await redis.expire(`user_devices:${userId}`, 30 * 24 * 60 * 60) // 30 days
  }
  
  // Check for rapid requests
  const recentRequests = await redis.incr(`user_requests:${userId}:${Date.now()}`)
  if (recentRequests > 50) {
    reasons.push('Unusual request frequency')
    suspicious = true
  }
  
  // Check for IP changes
  const currentIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  const lastIP = await redis.get(`user_ip:${userId}`)
  if (lastIP && lastIP !== currentIP) {
    reasons.push('IP address changed')
    await redis.set(`user_ip:${userId}`, currentIP, { ex: 24 * 60 * 60 }) // 24 hours
  }
  
  // Check for geographic anomalies (if geo data available)
  const geoData = request.headers.get('x-vercel-ip-country')
  if (geoData) {
    const lastCountry = await redis.get(`user_country:${userId}`)
    if (lastCountry && lastCountry !== geoData) {
      reasons.push('Geographic location changed')
      await redis.set(`user_country:${userId}`, geoData, { ex: 24 * 60 * 60 })
    }
  }
  
  return { suspicious, reasons }
}

// Request signing verification
function verifyRequestSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto.HmacSHA256(payload, secret).toString()
  return signature === expectedSignature
}

// Generate CSP header
function generateCSPHeader(): string {
  const directives = Object.entries(SECURITY_CONFIG.csp)
    .map(([key, values]) => `${key} ${values.join(' ')}`)
    .join('; ')
  return directives
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const pathname = request.nextUrl.pathname
  
  // Add security headers
  response.headers.set('X-DNS-Prefetch-Control', 'on')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
  
  // HSTS header
  const hstsValue = `max-age=${SECURITY_CONFIG.hsts.maxAge}; includeSubDomains; preload`
  response.headers.set('Strict-Transport-Security', hstsValue)
  
  // CSP header
  response.headers.set('Content-Security-Policy', generateCSPHeader())
  
  // Get user token for authenticated routes
  const { userId } = await auth()
  const fingerprint = generateDeviceFingerprint(request)
  
  // Rate limiting for all requests
  const clientIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  const rateLimitKey = `${clientIP}:${pathname}`
  
  let maxRequests = SECURITY_CONFIG.rateLimit.maxRequests
  
  // Stricter limits for sensitive endpoints
  if (pathname.startsWith('/api/auth') || pathname.startsWith('/api/user')) {
    maxRequests = SECURITY_CONFIG.rateLimit.authMaxRequests
  } else if (pathname.startsWith('/api/ai')) {
    maxRequests = SECURITY_CONFIG.rateLimit.aiMaxRequests
  }
  
  const rateLimitResult = await checkRateLimit(
    rateLimitKey,
    maxRequests,
    SECURITY_CONFIG.rateLimit.windowMs
  )
  
  if (!rateLimitResult.allowed) {
    return new Response('Too Many Requests', {
      status: 429,
      headers: {
        'X-RateLimit-Limit': maxRequests.toString(),
        'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
        'X-RateLimit-Reset': rateLimitResult.resetTime.toString(),
        'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
      },
    })
  }
  
  // Add rate limit headers
  response.headers.set('X-RateLimit-Limit', maxRequests.toString())
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
  response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString())
  
  // Anomaly detection for authenticated users
  if (userId && !pathname.startsWith('/api/webhooks')) {
    const anomalyResult = await detectAnomalies(userId, fingerprint, request)
    
    if (anomalyResult.suspicious) {
      // Log suspicious activity
      await redis.lpush(
        'suspicious_activity',
        JSON.stringify({
          userId,
          fingerprint,
          reasons: anomalyResult.reasons,
          timestamp: new Date().toISOString(),
          pathname,
          ip: clientIP,
        })
      )
      
      // For highly suspicious activity, require re-authentication
      if (anomalyResult.reasons.length > 2) {
        const redirectUrl = new URL('/sign-in', request.url)
        redirectUrl.searchParams.set('redirect_url', pathname)
        redirectUrl.searchParams.set('reason', 'suspicious_activity')
        return NextResponse.redirect(redirectUrl)
      }
    }
  }
  
  // Request signature verification for webhooks
  if (pathname.startsWith('/api/webhooks')) {
    const signature = request.headers.get('x-designos-signature')
    const timestamp = request.headers.get('x-designos-timestamp')
    
    if (!signature || !timestamp) {
      return new Response('Missing signature headers', { status: 401 })
    }
    
    const body = await request.text()
    const payload = `${timestamp}.${body}`
    
    if (!verifyRequestSignature(payload, signature, process.env.WEBHOOK_SECRET!)) {
      return new Response('Invalid signature', { status: 401 })
    }
    
    // Check for replay attacks
    const timestampNum = parseInt(timestamp)
    const now = Date.now()
    if (now - timestampNum > 300000) { // 5 minutes
      return new Response('Request too old', { status: 401 })
    }
    
    const replayKey = `webhook_replay:${signature}`
    const exists = await redis.exists(replayKey)
    if (exists) {
      return new Response('Replay attack detected', { status: 401 })
    }
    await redis.setex(replayKey, 300, '1') // 5 minutes
  }
  
  // Session security headers
  if (userId) {
    response.headers.set('X-User-ID', userId)
    response.headers.set('X-Device-Fingerprint', fingerprint)
    
    // Update session activity
    await redis.setex(
      `session:${userId}:${fingerprint}`,
      SECURITY_CONFIG.session.maxAge / 1000,
      JSON.stringify({
        lastActivity: new Date().toISOString(),
        pathname,
        ip: clientIP,
      })
    )
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}

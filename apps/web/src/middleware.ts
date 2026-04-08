import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient as createSupabaseClient } from '@/utils/supabase/middleware'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Security headers for all responses
const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(),microphone=(),geolocation=(),payment=()',
}

// Rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 60000
const RATE_LIMIT_MAX = 100

function getClientIP(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown'
}

function checkRateLimit(ip: string, path: string): { allowed: boolean; remaining: number } {
  const key = `${ip}:${path}`
  const now = Date.now()
  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 }
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 }
  }

  record.count++
  return { allowed: true, remaining: RATE_LIMIT_MAX - record.count }
}

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
  '/p/(.*)',
  '/terms-of-service',
  '/privacy-policy',
  '/3d-demo',
  '/documentation',
  '/tutorials',
  '/blog',
  '/support',
  '/subscriptions',
])

/**
 * Ensures user profile exists in Supabase after Clerk authentication
 */
async function ensureUserProfileInSupabase(userId: string, userEmail: string, userName?: string, userAvatar?: string) {
  // Skip Supabase operations if credentials are not configured
  if (!supabaseUrl || !supabaseServiceKey || 
      supabaseUrl === 'https://your-project.supabase.co' || 
      supabaseServiceKey === 'your-service-role-key') {
    console.log('Supabase not configured, skipping profile creation')
    return
  }

  // Use service role client for admin operations
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })

  try {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    // If profile doesn't exist, create it
    if (!existingProfile) {
      const profileData = {
        clerk_id: userId,
        email: userEmail,
        name: userName || 'User',
        avatar_url: userAvatar || null,
        plan: 'FREE',
        ai_generations_used: 0,
        ai_generations_limit: 10,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      await supabase.from('profiles').insert(profileData)
    }
  } catch (error) {
    console.error('Error managing user profile in Supabase:', error)
    // Continue with request even if profile operations fail
  }
}

export default clerkMiddleware(async (auth, req) => {
  const { pathname } = req.nextUrl
  
  // Create Supabase client for session management
  const supabase = createSupabaseClient(req)
  
  // Check if route is public
  if (!isPublicRoute(req)) {
    try {
      auth.protect()
      
      // After authentication, ensure user profile exists in Supabase
      const { userId } = await auth()
      if (userId) {
        try {
          // Get user information from Clerk headers
          const userEmail = req.headers.get('x-clerk-email') || ''
          const userName = req.headers.get('x-clerk-name') || undefined
          const userAvatar = req.headers.get('x-clerk-avatar') || undefined

          // Ensure profile exists in Supabase
          await ensureUserProfileInSupabase(userId, userEmail, userName, userAvatar)
        } catch (error) {
          console.error('Error ensuring user profile in Supabase:', error)
          // Continue with request even if profile creation fails
        }
      }
    } catch (error) {
      // If auth.protect() fails, redirect to sign-in
      const signInUrl = new URL('/sign-in', req.url)
      signInUrl.searchParams.set('redirect_url', pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  // Create response and apply security headers
  const response = NextResponse.next()
  
  // Apply security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const ip = getClientIP(req)
    const { allowed, remaining } = checkRateLimit(ip, pathname)
    
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('Cache-Control', 'no-store')
    
    if (!allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Too Many Requests' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    response.headers.set('API-Version', '1.0')
  }

  return response
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}

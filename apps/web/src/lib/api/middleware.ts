import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

type RateLimitResult = {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

const rateLimitWindows = {
  api: { limit: 100, windowMs: 60_000 },
  aiGeneration: { limit: 1000, windowMs: 60_000 }, // Increased from 10 to 1000 per minute
  auth: { limit: 5, windowMs: 60_000 },
  export: { limit: 20, windowMs: 60_000 },
} as const

const rateLimitStore = new Map<string, { count: number; reset: number }>()

export const rateLimiters = Object.fromEntries(
  Object.entries(rateLimitWindows).map(([key, config]) => [
    key,
    {
      async limit(identifier: string): Promise<RateLimitResult> {
        const now = Date.now()
        const rateKey = `${key}:${identifier}`
        const existing = rateLimitStore.get(rateKey)

        if (!existing || now >= existing.reset) {
          const reset = now + config.windowMs
          rateLimitStore.set(rateKey, { count: 1, reset })
          return {
            success: true,
            limit: config.limit,
            remaining: config.limit - 1,
            reset,
          }
        }

        if (existing.count >= config.limit) {
          return {
            success: false,
            limit: config.limit,
            remaining: 0,
            reset: existing.reset,
          }
        }

        existing.count += 1
        return {
          success: true,
          limit: config.limit,
          remaining: config.limit - existing.count,
          reset: existing.reset,
        }
      },
    },
  ])
) as Record<keyof typeof rateLimitWindows, { limit: (identifier: string) => Promise<RateLimitResult> }>

// Standard API response shape
export interface ApiResponse<T = any> {
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    requestId: string
    timestamp: string
    version: string
    rateLimit?: {
      limit: number
      remaining: number
      reset: number
    }
  }
}

// Error codes
export const ErrorCodes = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  RATE_LIMITED: 'RATE_LIMITED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  PLAN_LIMITED: 'PLAN_LIMITED',
} as const

// Main middleware wrapper
export async function withAuth(
  req: NextRequest,
  handler: (user: any, req: NextRequest, context: any) => Promise<NextResponse>,
  options: {
    requireAuth?: boolean
    rateLimitType?: keyof typeof rateLimiters
    validationSchema?: z.ZodSchema
    requiredPlan?: ('FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE')[]
    adminOnly?: boolean
  } = {}
) {
  const {
    requireAuth = true,
    rateLimitType = 'api',
    validationSchema,
    requiredPlan,
    adminOnly = false,
  } = options

  const requestId = crypto.randomUUID()
  const startTime = Date.now()

  try {
    // Authentication check
    let user = null
    let userId= null

    if (requireAuth) {
      // Get token from Authorization header or cookie
      const authHeader = req.headers.get('authorization')
      const token = authHeader?.replace('Bearer ', '') || 
                    req.cookies.get('auth-token')?.value

      if (!token) {
        return createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Authentication required', 401, { requestId })
      }

      // Validate token
      const decoded = await validateAccessToken(token)
      userId= decoded.user_id
      
      // Create Supabase client
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )
      
      // Get user from database
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('uuid', userId)
        .single()
      
      user = userData
      
      if (!user) {
        return createErrorResponse(ErrorCodes.NOT_FOUND, 'User not found', 404, { requestId })
      }

      // Admin check
      if (adminOnly) {
        const userRole = user.public_metadata?.role as string
        if (!userRole || !['admin', 'owner'].includes(userRole.toLowerCase())) {
          return createErrorResponse(ErrorCodes.FORBIDDEN, 'Admin access required', 403, { requestId })
        }
      }

      // Plan check
      if (requiredPlan && !requiredPlan.includes(user.plan as any)) {
        return createErrorResponse(
          ErrorCodes.PLAN_LIMITED,
          `This feature requires ${requiredPlan.join(' or ')} plan`,
          403,
          { requestId, currentPlan: user.plan }
        )
      }
    }

    // Rate limiting
    const identifier =
      userId ||
      req.headers.get('x-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'anonymous'
    const rateLimitResult = await rateLimiters[rateLimitType].limit(identifier)
    
    if (!rateLimitResult.success) {
      return createErrorResponse(
        ErrorCodes.RATE_LIMITED,
        'Rate limit exceeded',
        429,
        { requestId },
        {
          limit: rateLimitResult.limit,
          remaining: rateLimitResult.remaining,
          reset: rateLimitResult.reset,
        }
      )
    }

    // Request validation
    let validatedData = undefined
    if (validationSchema) {
      try {
        const body = await req.json().catch(() => ({}))
        validatedData = validationSchema.parse(body)
      } catch (error) {
        if (error instanceof z.ZodError) {
          return createErrorResponse(
            ErrorCodes.VALIDATION_ERROR,
            'Invalid request data',
            400,
            { requestId, errors: error.errors }
          )
        }
        throw error
      }
    }

    // Execute handler
    const context = {
      requestId,
      validatedData,
      rateLimit: {
        limit: rateLimitResult.limit,
        remaining: rateLimitResult.remaining,
        reset: rateLimitResult.reset,
      },
      user,
    }

    const response = await handler(user, req, context)

    // Add security headers
    response.headers.set('X-Request-ID', requestId)
    response.headers.set('X-Response-Time', `${Date.now() - startTime}ms`)
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString())
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
    response.headers.set('X-RateLimit-Reset', rateLimitResult.reset.toString())

    return response

  } catch (error) {
    console.error('Middleware error:', error)
    return createErrorResponse(
      ErrorCodes.INTERNAL_ERROR,
      'Internal server error',
      500,
      { requestId, error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }
    )
  }
}

// Helper function to create error responses
function createErrorResponse(
  code: string,
  message: string,
  status: number,
  context: { requestId: string; [key: string]: any },
  rateLimit?: { limit: number; remaining: number; reset: number }
): NextResponse {
  const response: ApiResponse = {
    error: {
      code,
      message,
      details: context,
    },
    meta: {
      requestId: context.requestId,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      ...(rateLimit && { rateLimit }),
    },
  }

  return NextResponse.json(response, { status })
}

// Helper function to create success responses
export function createSuccessResponse<T>(
  data: T,
  context: { requestId: string; [key: string]: any },
  rateLimit?: { limit: number; remaining: number; reset: number }
): NextResponse {
  const response: ApiResponse<T> = {
    data,
    meta: {
      requestId: context.requestId,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      ...(rateLimit && { rateLimit }),
    },
  }

  return NextResponse.json(response)
}

// Common validation schemas
export const ValidationSchemas = {
  // AI generation request
  aiGeneration: z.object({
    prompt: z.string().min(1).max(4000),
    mode: z.string().optional(),
    style: z.string().optional(),
    industry: z.string().optional(),
    framework: z.enum(['HTML', 'REACT', 'NEXTJS', 'VUE', 'ANGULAR']).optional(),
  }),

  // Project creation/update
  project: z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(1000).optional(),
    framework: z.enum(['HTML', 'REACT', 'NEXTJS', 'VUE', 'ANGULAR']).optional(),
    metadata: z.object({}).optional(),
  }),

  // Comment creation
  comment: z.object({
    content: z.string().min(1).max(2000),
    elementId: z.string().optional(),
    parentId: z.string().optional(),
  }),

  // Export request
  export: z.object({
    format: z.enum(['html', 'react', 'vue', 'css', 'json']),
    options: z.object({}).optional(),
  }),
}

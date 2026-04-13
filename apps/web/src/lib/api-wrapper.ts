/**
 * API Wrapper for DesignOS
 * Provides consistent error handling, response formatting, and authentication
 */

import { NextRequest, NextResponse } from 'next/server'
import { ZodSchema } from 'zod'
import { withRouteProtection } from './route-protection'
import { FlowType } from './flow-config'

interface APIOptions {
  requireAuth?: boolean
  requireOnboarding?: boolean
  minRole?: 'free' | 'pro' | 'enterprise'
  rateLimit?: {
    max: number
    windowMs: number
  }
  validationSchema?: ZodSchema
  flowType?: FlowType
}

interface APIContext {
  user?: {
    id: string
    email: string
    role?: string
  }
  requestId: string
}

/**
 * API wrapper for consistent route handling
 */
export function withAPI(
  handler: (req: NextRequest, context: APIContext) => Promise<NextResponse>,
  options: APIOptions = {}
) {
  // Apply route protection if flow type is specified
  if (options.flowType) {
    return withRouteProtection(handler, {
      flowType: options.flowType,
      requireAuth: options.requireAuth,
      requireOnboarding: options.requireOnboarding,
      minRole: options.minRole
    })
  }

  return async (req: NextRequest, context?: any) => {
    const requestId = generateRequestId()
    const startTime = Date.now()

    try {
      // Extract user information from headers (set by route protection)
      const user = options.requireAuth ? {
        id: req.headers.get('x-user-id') || '',
        email: req.headers.get('x-user-email') || '',
        role: req.headers.get('x-user-role') || 'free'
      } : undefined

      // Validate request body if schema is provided
      let validatedBody = undefined
      if (options.validationSchema && req.method !== 'GET') {
        try {
          const body = await req.json()
          validatedBody = options.validationSchema.parse(body)
        } catch (validationError) {
          return NextResponse.json({
            error: 'Validation failed',
            details: validationError instanceof Error ? validationError.message : 'Unknown validation error',
            requestId
          }, { 
            status: 400,
            headers: {
              'X-Request-ID': requestId,
              'X-Response-Time': `${Date.now() - startTime}ms`
            }
          })
        }
      }

      // Create API context
      const apiContext: APIContext = {
        user,
        requestId
      }

      // Execute handler
      const response = await handler(req, apiContext)

      // Add response headers
      response.headers.set('X-Request-ID', requestId)
      response.headers.set('X-Response-Time', `${Date.now() - startTime}ms`)

      return response

    } catch (error) {
      console.error(`API Error [${requestId}]:`, error)

      // Handle different error types
      if (error instanceof Error) {
        return NextResponse.json({
          error: error.message,
          requestId,
          timestamp: new Date().toISOString()
        }, {
          status: error.name === 'ValidationError' ? 400 : 500,
          headers: {
            'X-Request-ID': requestId,
            'X-Response-Time': `${Date.now() - startTime}ms`
          }
        })
      }

      return NextResponse.json({
        error: 'Internal server error',
        requestId,
        timestamp: new Date().toISOString()
      }, {
        status: 500,
        headers: {
          'X-Request-ID': requestId,
          'X-Response-Time': `${Date.now() - startTime}ms`
        }
      })
    }
  }
}

/**
 * Generate unique request ID
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Standard success response
 */
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  meta?: Record<string, any>
): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    message,
    meta,
    timestamp: new Date().toISOString()
  })
}

/**
 * Standard error response
 */
export function createErrorResponse(
  error: string,
  status: number = 500,
  details?: any,
  code?: string
): NextResponse {
  return NextResponse.json({
    success: false,
    error,
    details,
    code,
    timestamp: new Date().toISOString()
  }, { status })
}

/**
 * Rate limiting store (in-memory for simplicity)
 */
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

/**
 * Check rate limit
 */
export function checkRateLimit(
  identifier: string,
  max: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const record = rateLimitStore.get(identifier)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + windowMs
    })
    return { allowed: true, remaining: max - 1, resetTime: now + windowMs }
  }

  if (record.count >= max) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime }
  }

  record.count++
  return { allowed: true, remaining: max - record.count, resetTime: record.resetTime }
}

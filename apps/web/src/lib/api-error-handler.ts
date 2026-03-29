import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { 
  AppError, 
  ErrorType, 
  createErrorResponse, 
  logError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  RateLimitError,
  NotFoundError,
  InternalError
} from './error-handler'

// Global error handler wrapper for API routes
export function withApiHandler(
  handler: (req: NextRequest, context?: any) => Promise<NextResponse>,
  options: {
    requireAuth?: boolean
    allowedMethods?: string[]
    rateLimitKey?: string
    validateContentType?: boolean
  } = {}
) {
  return async (req: NextRequest, context?: any): Promise<NextResponse> => {
    const requestId = generateRequestId()
    
    try {
      // Add request ID to context for logging
      if (context) {
        context.requestId = requestId
      }

      // Method validation
      const { allowedMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'] } = options
      if (!allowedMethods.includes(req.method)) {
        return createErrorResponse(
          new ValidationError(`Method ${req.method} not allowed`),
          requestId
        )
      }

      // Content type validation for POST/PUT requests
      if (options.validateContentType && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const contentType = req.headers.get('content-type')
        if (!contentType || !contentType.includes('application/json')) {
          return createErrorResponse(
            new ValidationError('Content-Type must be application/json'),
            requestId
          )
        }
      }

      // Authentication check
      if (options.requireAuth) {
        const authHeader = req.headers.get('authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return createErrorResponse(
            new AuthenticationError('Valid authorization token required'),
            requestId
          )
        }
      }

      // Execute the handler
      const response = await handler(req, context)
      
      // Add security headers to response
      addSecurityHeaders(response)
      
      return response

    } catch (error) {
      // Log the error
      logError(error instanceof Error ? error : new Error(String(error)), {
        requestId,
        method: req.method,
        url: req.url,
        userAgent: req.headers.get('user-agent'),
        ip: getClientIp(req)
      })

      // Return standardized error response
      return createErrorResponse(
        error instanceof Error ? error : new Error(String(error)),
        requestId
      )
    }
  }
}

// Database error handler
export function withDatabaseHandler<T>(
  operation: () => Promise<T>,
  errorMessage: string = 'Database operation failed'
): Promise<T> {
  return new Promise((resolve, reject) => {
    operation()
      .then(resolve)
      .catch((error) => {
        // Handle Prisma errors
        if (error.code === 'P2002') {
          reject(new ValidationError('Record already exists', error.meta))
        } else if (error.code === 'P2025') {
          reject(new NotFoundError('Record not found'))
        } else if (error.code === 'P2003') {
          reject(new ValidationError('Foreign key constraint violation', error.meta))
        } else if (error.code === 'P2014') {
          reject(new ValidationError('Invalid relation', error.meta))
        } else {
          reject(new InternalError(errorMessage, error))
        }
      })
  })
}

// Validation wrapper
export function withValidation<T>(
  schema: any,
  data: unknown,
  errorMessage: string = 'Invalid input data'
): { data: T; error?: ValidationError } {
  try {
    const validatedData = schema.parse(data)
    return { data: validatedData }
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        data: {} as T,
        error: new ValidationError(errorMessage, error.errors)
      }
    }
    return {
      data: {} as T,
      error: new ValidationError(errorMessage)
    }
  }
}

// Rate limiting wrapper
export function withRateLimit(
  req: NextRequest,
  key: string,
  limit: number,
  windowMs: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Simple in-memory rate limiting (in production, use Redis)
    const clientIp = getClientIp(req)
    const rateLimitKey = `${key}:${clientIp}`
    const now = Date.now()
    const windowStart = now - windowMs

    // Get existing rate limit data
    const existingData = global.rateLimitStore?.get(rateLimitKey) || {
      requests: [],
      count: 0
    }

    // Clean old requests
    existingData.requests = existingData.requests.filter((timestamp: number) => timestamp > windowStart)
    existingData.count = existingData.requests.length

    // Check if limit exceeded
    if (existingData.count >= limit) {
      reject(new RateLimitError(`Rate limit exceeded: ${limit} requests per ${windowMs}ms`))
      return
    }

    // Add current request
    existingData.requests.push(now)
    existingData.count++

    // Store updated data
    if (!global.rateLimitStore) {
      global.rateLimitStore = new Map()
    }
    global.rateLimitStore.set(rateLimitKey, existingData)

    resolve()
  })
}

// Add security headers to response
function addSecurityHeaders(response: NextResponse): NextResponse {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https:",
      "font-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
  }

  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

// Get client IP address
function getClientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0] ||
         req.headers.get('x-real-ip') ||
         req.ip ||
         'unknown'
}

// Generate unique request ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// CSRF token validation
export function validateCSRFToken(req: NextRequest, sessionToken: string): boolean {
  const csrfToken = req.headers.get('x-csrf-token')
  const referer = req.headers.get('referer')
  const origin = req.headers.get('origin')

  // Validate CSRF token
  if (!csrfToken || csrfToken !== sessionToken) {
    return false
  }

  // Validate referer/origin
  const allowedOrigins = [process.env.NEXT_PUBLIC_APP_URL].filter(Boolean)
  
  if (origin && !allowedOrigins.includes(origin)) {
    return false
  }

  if (referer && !allowedOrigins.some(allowed => allowed && referer.startsWith(allowed))) {
    return false
  }

  return true
}

// Request size validation
export function validateRequestSize(req: NextRequest, maxSize: number = 10 * 1024 * 1024): boolean {
  const contentLength = req.headers.get('content-length')
  
  if (!contentLength) {
    return true // No content length header, allow but validate actual content
  }

  const size = parseInt(contentLength)
  return size <= maxSize
}

// Sanitize user input
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
}

// Validate file upload
export function validateFileUpload(file: File, options: {
  maxSize?: number
  allowedTypes?: string[]
  allowedExtensions?: string[]
} = {}): { valid: boolean; error?: string } {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'],
    allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf']
  } = options

  // Check file size
  if (file.size > maxSize) {
    return { valid: false, error: `File size exceeds limit of ${maxSize / 1024 / 1024}MB` }
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: `File type ${file.type} is not allowed` }
  }

  // Check file extension
  const extension = '.' + file.name.split('.').pop()?.toLowerCase()
  if (!allowedExtensions.includes(extension)) {
    return { valid: false, error: `File extension ${extension} is not allowed` }
  }

  // Check file name for suspicious patterns
  if (file.name.includes('../') || file.name.includes('..\\')) {
    return { valid: false, error: 'Invalid file name' }
  }

  return { valid: true }
}

// Initialize global rate limit store
if (!global.rateLimitStore) {
  global.rateLimitStore = new Map()
}

// Type declarations for global store
declare global {
  var rateLimitStore: Map<string, { requests: number[]; count: number }> | undefined
}

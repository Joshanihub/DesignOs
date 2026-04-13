import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Error types for better categorization
export enum ErrorType {
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  DATABASE = 'DATABASE',
  EXTERNAL_API = 'EXTERNAL_API',
  INTERNAL_SERVER = 'INTERNAL_SERVER',
  NETWORK = 'NETWORK',
  TIMEOUT = 'TIMEOUT',
  BUSINESS_LOGIC = 'BUSINESS_LOGIC',
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// Standard error response structure
export interface ErrorResponse {
  error: {
    type: ErrorType
    message: string
    code?: string
    details?: any
    timestamp: string
    requestId: string
    path: string
    severity: ErrorSeverity
  }
  metadata?: {
    version: string
    environment: string
    userId?: string
    sessionId?: string
  }
}

// Custom error class
export class APIError extends Error {
  public readonly type: ErrorType
  public readonly severity: ErrorSeverity
  public readonly statusCode: number
  public readonly requestId: string
  public readonly path?: string
  public readonly timestamp: string
  public readonly details?: any
  public readonly code?: string

  constructor({
    type,
    message,
    severity,
    statusCode,
    requestId,
    path,
    details,
    code,
  }: {
    type: ErrorType
    message: string
    severity: ErrorSeverity
    statusCode: number
    requestId: string
    path?: string
    details?: any
    code?: string
  }) {
    super(message)
    this.type = type
    this.severity = severity
    this.statusCode = statusCode
    this.requestId = requestId
    this.path = path
    this.details = details
    this.code = code
    this.timestamp = new Date().toISOString()
  }
}

// Error factory functions
export const createValidationError = (
  message: string,
  requestId: string,
  details?: any,
  path?: string
): APIError => {
  return new APIError({
    type: ErrorType.VALIDATION,
    message,
    details,
    severity: ErrorSeverity.LOW,
    statusCode: 400,
    requestId,
    path,
  })
}

export const createAuthenticationError = (
  message: string = 'Authentication required',
  requestId: string,
  path: string
): APIError => {
  return new APIError({
    type: ErrorType.AUTHENTICATION,
    message,
    severity: ErrorSeverity.MEDIUM,
    statusCode: 401,
    requestId,
    path,
  })
}

export const createAuthorizationError = (
  message: string = 'Insufficient permissions',
  requestId: string,
  path: string
): APIError => {
  return new APIError({
    type: ErrorType.AUTHORIZATION,
    message,
    severity: ErrorSeverity.MEDIUM,
    statusCode: 403,
    requestId,
    path,
  })
}

export const createNotFoundError = (
  resource: string,
  requestId: string,
  path: string
): APIError => {
  return new APIError({
    type: ErrorType.NOT_FOUND,
    message: `${resource} not found`,
    severity: ErrorSeverity.LOW,
    statusCode: 404,
    requestId,
    path,
  })
}

export const createRateLimitError = (
  message: string = 'Rate limit exceeded',
  requestId: string,
  details?: any,
  path?: string
): APIError => {
  return new APIError({
    type: ErrorType.RATE_LIMIT,
    message,
    details,
    severity: ErrorSeverity.MEDIUM,
    statusCode: 429,
    requestId,
    path,
  })
}

export const createDatabaseError = (
  message: string,
  requestId: string,
  path: string,
  details?: any
): APIError => {
  return new APIError({
    type: ErrorType.DATABASE,
    message,
    details,
    severity: ErrorSeverity.HIGH,
    statusCode: 500,
    requestId,
    path,
  })
}

export const createExternalAPIError = (
  service: string,
  message: string,
  requestId: string,
  path: string,
  details?: any,
  code?: string
): APIError => {
  return new APIError({
    type: ErrorType.EXTERNAL_API,
    message: `${service} API error: ${message}`,
    details: { service, ...details },
    severity: ErrorSeverity.MEDIUM,
    statusCode: 502,
    requestId,
    path,
    code,
  })
}

export const createInternalServerError = (
  message: string = 'Internal server error',
  requestId: string,
  path: string,
  details?: any
): APIError => {
  return new APIError({
    type: ErrorType.INTERNAL_SERVER,
    message,
    details,
    severity: ErrorSeverity.CRITICAL,
    statusCode: 500,
    requestId,
    path,
  })
}

export const createTimeoutError = (
  operation: string,
  timeout: number,
  requestId: string,
  path: string
): APIError => {
  return new APIError({
    type: ErrorType.TIMEOUT,
    message: `${operation} timed out after ${timeout}ms`,
    details: { operation, timeout },
    severity: ErrorSeverity.MEDIUM,
    statusCode: 408,
    requestId,
    path,
  })
}

// Error logging utility
export class ErrorLogger {
  private static instance: ErrorLogger
  private logs: Array<{
    error: APIError
    timestamp: string
    user_id?: string
    sessionId?: string
    user_agent?: string
    ip?: string
  }> = []

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger()
    }
    return ErrorLogger.instance
  }

  log(error: APIError, context?: {
    user_id?: string
    sessionId?: string
    user_agent?: string
    ip?: string
  }): void {
    const logEntry = {
      error,
      timestamp: new Date().toISOString(),
      ...context,
    }

    this.logs.push(logEntry)

    // Log to console (in production, this would go to a logging service)
    const logLevel = this.getLogLevel(error.severity)
    console[logLevel](
      `[${error.severity}] ${error.type}: ${error.message}`,
      {
        requestId: error.requestId,
        path: error.path,
        code: error.code,
        details: error.details,
        user_id: context?.user_id,
        ip: context?.ip,
      }
    )

    // In production, you might want to:
    // - Send to Sentry/LogRocket
    // - Write to a file
    // - Send to a logging API
    // - Store in a database
  }

  private getLogLevel(severity: ErrorSeverity): 'log' | 'warn' | 'error' {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 'log'
      case ErrorSeverity.MEDIUM:
        return 'warn'
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        return 'error'
      default:
        return 'log'
    }
  }

  getRecentLogs(count: number = 100): typeof this.logs {
    return this.logs.slice(-count)
  }

  getLogsByType(type: ErrorType): typeof this.logs {
    return this.logs.filter(log => log.error.type === type)
  }

  getLogsBySeverity(severity: ErrorSeverity): typeof this.logs {
    return this.logs.filter(log => log.error.severity === severity)
  }

  clearLogs(): void {
    this.logs = []
  }
}

// Error handler middleware
export function handleAPIError(
  error: unknown,
  request: NextRequest,
  context?: {
    userId?: string
    sessionId?: string
  }
): NextResponse {
  const requestId = generateRequestId()
  const path = new URL(request.url).pathname
  const logger = ErrorLogger.getInstance()

  // Extract user context from request
  const user_agent= request.headers.get('user-agent') || undefined
  const ip = request.headers.get('x-forwarded-for') || 
            request.headers.get('x-real-ip') || 
            'unknown'

  // Convert unknown error to APIError
  let apiError: APIError

  if (error instanceof APIError) {
    apiError = error
  } else if (error instanceof z.ZodError) {
    // Handle Zod validation errors
    apiError = createValidationError(
      'Validation failed',
      requestId,
      {
        fieldErrors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      },
      path
    )
  } else if (error instanceof Error) {
    // Handle generic errors
    apiError = createInternalServerError(
      process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message,
      requestId,
      path,
      process.env.NODE_ENV === 'development' ? { stack: error.stack } : undefined
    )
  } else {
    // Handle unknown errors
    apiError = createInternalServerError(
      'An unexpected error occurred',
      requestId,
      path,
      { originalError: error }
    )
  }

  // Log the error
  logger.log(apiError, {
    user_id: context?.userId,
    sessionId: context?.sessionId,
    user_agent,
    ip,
  })

  // Create error response
  const errorResponse: ErrorResponse = {
    error: {
      type: apiError.type,
      message: apiError.message,
      code: apiError.code,
      details: apiError.details,
      timestamp: apiError.timestamp,
      requestId: apiError.requestId,
      path: apiError.path || '',
      severity: apiError.severity,
    },
    metadata: {
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      userId: context?.userId,
      sessionId: context?.sessionId,
    },
  }

  const response = NextResponse.json(errorResponse, { status: apiError.statusCode })

  // Add error headers
  response.headers.set('X-Error-Type', apiError.type)
  response.headers.set('X-Error-Code', apiError.code || 'UNKNOWN')
  response.headers.set('X-Error-Severity', apiError.severity)
  response.headers.set('X-Request-ID', requestId)

  return response
}

// Utility function to generate request IDs
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Wrapper function for API routes
export function withErrorHandling(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse>,
  options?: {
    requireAuth?: boolean
    rateLimit?: {
      window: number
      max: number
    }
    validation?: z.ZodSchema
  }
) {
  return async (request: NextRequest, context?: any) => {
    const requestId = generateRequestId()
    
    try {
      // Add request ID to headers for tracing
      const response = await handler(request, { ...context, requestId })
      response.headers.set('X-Request-ID', requestId)
      return response
    } catch (error) {
      return handleAPIError(error, request, context)
    }
  }
}

// Validation helper
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  requestId: string,
  path: string
): T {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createValidationError(
        'Request validation failed',
        requestId,
        {
          fieldErrors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
          })),
        },
        path
      )
    }
    throw createValidationError(
      'Invalid request data',
      requestId,
      { originalError: error },
      path
    )
  }
}

// Async error wrapper
export function asyncErrorHandler<T>(
  fn: () => Promise<T>,
  requestId: string,
  path: string,
  errorType: ErrorType = ErrorType.INTERNAL_SERVER
): Promise<T> {
  return fn().catch((error) => {
    if (error instanceof APIError) {
      throw error
    }
    
    throw new APIError({
      type: errorType,
      message: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? { stack: error.stack } : { originalError: error },
      severity: ErrorSeverity.MEDIUM,
      statusCode: 500,
      requestId,
      path,
    })
  })
}

// Rate limiting helper
export function checkRateLimit(
  key: string,
  window: number,
  max: number,
  requestId: string,
  path: string
): void {
  // This is a simple in-memory rate limiter
  // In production, use Redis or another distributed cache
  const rateLimits = new Map<string, { count: number; resetTime: number }>()
  
  const now = Date.now()
  const limit = rateLimits.get(key)
  
  if (!limit || now > limit.resetTime) {
    rateLimits.set(key, { count: 1, resetTime: now + window })
    return
  }
  
  if (limit.count >= max) {
    throw createRateLimitError(
      `Rate limit exceeded. Max ${max} requests per ${window}ms`,
      requestId,
      {
        currentCount: limit.count,
        max,
        window,
        resetTime: limit.resetTime,
      },
      path
    )
  }
  
  limit.count++
}

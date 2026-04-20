import { NextResponse, NextRequest } from 'next/server'
import { ZodError } from 'zod'
import * as Sentry from '@sentry/nextjs'

// Error types for better error handling
export enum ErrorType {
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  INTERNAL = 'INTERNAL',
  DATABASE = 'DATABASE',
  NETWORK = 'NETWORK',
  AI_SERVICE = 'AI_SERVICE'
}

// Standardized error response structure
export interface ErrorResponse {
  success: false
  error: {
    type: ErrorType
    message: string
    code?: string
    details?: any
    timestamp: string
    requestId?: string
  }
}

// Error class for better error handling
export class AppError extends Error {
  public readonly type: ErrorType
  public readonly code?: string
  public readonly details?: any
  public readonly statusCode: number

  constructor(
    type: ErrorType,
    message: string,
    statusCode: number = 500,
    code?: string,
    details?: any
  ) {
    super(message)
    this.type = type
    this.code = code
    this.details = details
    this.statusCode = statusCode
    this.name = this.constructor.name

    // Maintains proper stack trace for where our error was thrown (only available in dev)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor)
    }
  }
}

// Validation error
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(ErrorType.VALIDATION, message, 400, 'VALIDATION_ERROR', details)
  }
}

// Authentication error
export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(ErrorType.AUTHENTICATION, message, 401, 'AUTHENTICATION_ERROR')
  }
}

// Authorization error
export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(ErrorType.AUTHORIZATION, message, 403, 'AUTHORIZATION_ERROR')
  }
}

// Not found error
export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(ErrorType.NOT_FOUND, `${resource} not found`, 404, 'NOT_FOUND_ERROR')
  }
}

// Rate limit error
export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(ErrorType.RATE_LIMIT, message, 429, 'RATE_LIMIT_ERROR')
  }
}

// Database error
export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed', details?: any) {
    super(ErrorType.DATABASE, message, 500, 'DATABASE_ERROR', details)
  }
}

// AI service error
export class AIServiceError extends AppError {
  constructor(message: string = 'AI service error', details?: any) {
    super(ErrorType.AI_SERVICE, message, 500, 'AI_SERVICE_ERROR', details)
  }
}

// Internal server error
export class InternalError extends AppError {
  constructor(message: string = 'Internal server error', details?: any) {
    super(ErrorType.INTERNAL, message, 500, 'INTERNAL_ERROR', details)
  }
}

// Create standardized error response
export function createErrorResponse(
  error: AppError | Error,
  requestId?: string
): NextResponse<ErrorResponse> {
  // Log error for debugging (in production, send to logging service)
  if (process.env.NODE_ENV === 'development') {
    console.error('Error details:', {
      type: error instanceof AppError ? error.type : 'UNKNOWN',
      message: error.message,
      stack: error.stack,
      requestId
    })
  }

  // Determine if it's an AppError or generic error
  let errorType: ErrorType
  let statusCode: number
  let code: string | undefined
  let details: any

  if (error instanceof AppError) {
    errorType = error.type
    statusCode = error.statusCode
    code = error.code
    details = error.details
  } else if (error instanceof ZodError) {
    errorType = ErrorType.VALIDATION
    statusCode = 400
    code = 'ZOD_VALIDATION_ERROR'
    details = error.issues
  } else {
    errorType = ErrorType.INTERNAL
    statusCode = 500
    code = 'UNKNOWN_ERROR'
    // Don't expose internal error details in production
    details = process.env.NODE_ENV === 'development' ? error.message : undefined
  }

  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      type: errorType,
      message: getSanitizedErrorMessage(errorType, error.message),
      code,
      details,
      timestamp: new Date().toISOString(),
      requestId
    }
  }

  return NextResponse.json(errorResponse, { status: statusCode })
}

// Get sanitized error message (don't expose internal details in production)
function getSanitizedErrorMessage(type: ErrorType, originalMessage: string): string {
  if (process.env.NODE_ENV === 'development') {
    return originalMessage
  }

  // In production, return generic messages for internal errors
  switch (type) {
    case ErrorType.INTERNAL:
    case ErrorType.DATABASE:
    case ErrorType.AI_SERVICE:
    case ErrorType.NETWORK:
      return 'An unexpected error occurred. Please try again later.'
    default:
      return originalMessage
  }
}

// Handle async errors in API routes
export function withErrorHandler(
  handler: (req: NextRequest, context?: any) => Promise<Response>
) {
  return async (req: NextRequest, context?: any): Promise<Response> => {
    const requestId = context?.requestId || generateRequestId()
    
    try {
      return await handler(req, context)
    } catch (error) {
      return createErrorResponse(
        error instanceof Error ? error : new Error(String(error)),
        requestId
      )
    }
  }
}

// Generate unique request ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Validate request body with Zod
export function validateRequestBody<T>(
  schema: any,
  body: unknown
): { data: T; error?: ValidationError } {
  try {
    const data = schema.parse(body)
    return { data }
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        data: {} as T,
        error: new ValidationError('Invalid request data', error.issues)
      }
    }
    return {
      data: {} as T,
      error: new ValidationError('Invalid request format')
    }
  }
}

// Common error responses
export const ErrorResponses = {
  invalidRequest: (details?: any, requestId?: string) => createErrorResponse(
    new ValidationError('Invalid request', details),
    requestId
  ),
  
  unauthorized: (message?: string, requestId?: string) => createErrorResponse(
    new AuthenticationError(message),
    requestId
  ),
  
  forbidden: (message?: string, requestId?: string) => createErrorResponse(
    new AuthorizationError(message),
    requestId
  ),
  
  notFound: (resource?: string, requestId?: string) => createErrorResponse(
    new NotFoundError(resource),
    requestId
  ),
  
  rateLimited: (message?: string, requestId?: string) => createErrorResponse(
    new RateLimitError(message),
    requestId
  ),
  
  internalError: (details?: any, requestId?: string) => createErrorResponse(
    new InternalError('Internal server error', details),
    requestId
  ),
  
  aiServiceError: (message?: string, details?: any, requestId?: string) => createErrorResponse(
    new AIServiceError(message, details),
    requestId
  ),
  
  databaseError: (message?: string, details?: any, requestId?: string) => createErrorResponse(
    new DatabaseError(message, details),
    requestId
  )
}

// Create standardized success response
export function createSuccessResponse<T>(
  data: T,
  context?: any,
  metadata?: any
): NextResponse<{ data: T; success: true; metadata?: any; requestId?: string }> {
  const response: any = {
    data,
    success: true
  }

  if (metadata) {
    response.metadata = metadata
  }

  if (context?.requestId) {
    response.requestId = context.requestId
  }

  return NextResponse.json(response, {
    headers: {
      // Add security headers
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    }
  })
}

// Error logging utility
export function logError(error: Error, context?: any): void {
  const logData = {
    timestamp: new Date().toISOString(),
    type: error instanceof AppError ? error.type : 'UNKNOWN',
    message: error.message,
    stack: error.stack,
    context,
    environment: process.env.NODE_ENV
  }

  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.error('Application Error:', JSON.stringify(logData, null, 2))
  } else {
    // In production, send to logging service
    Sentry.withScope((scope) => {
      if (context?.userId) {
        scope.setUser({ id: context.userId })
      }
      scope.setExtra('context', context)
      scope.setExtra('errorType', logData.type)
      scope.setLevel('error')
      Sentry.captureException(error)
    })
    
    console.error('Production Error:', {
      type: logData.type,
      message: logData.message,
      context: logData.context,
      timestamp: logData.timestamp
    })
  }
}

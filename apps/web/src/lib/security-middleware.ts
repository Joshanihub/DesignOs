import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, getClientIp, securityHeaders, RATE_LIMITS } from './security';
import { 
  RateLimitError, 
  ValidationError, 
  AuthenticationError,
  createErrorResponse,
  withErrorHandler,
  ErrorType 
} from './error-handler';

// Security middleware for API routes
export async function securityMiddleware(
  req: NextRequest,
  options: {
    rateLimitKey?: string;
    rateLimitType?: keyof typeof RATE_LIMITS;
    requireAuth?: boolean;
    allowedMethods?: string[];
  } = {}
) {
  const {
    rateLimitKey,
    rateLimitType = 'API',
    requireAuth = true,
    allowedMethods = ['GET', 'POST', 'PUT', 'DELETE']
  } = options;

  // Check allowed methods
  const method = req.method;
  if (!allowedMethods.includes(method)) {
    return createErrorResponse(
      new ValidationError(`Method ${method} not allowed`)
    );
  }

  // Rate limiting
  if (rateLimitKey) {
    try {
      const clientIp = getClientIp(req);
      await rateLimit(`${rateLimitKey}:${clientIp}`, rateLimitType);
    } catch (error) {
      if (error instanceof RateLimitError) {
        return createErrorResponse(error);
      }
      throw error;
    }
  }

  // Add security headers to response
  const addSecurityHeaders = (response: NextResponse) => {
    Object.entries(securityHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
    return response;
  };

  return { addSecurityHeaders };
}

// CSRF protection middleware
export function validateCSRF(req: NextRequest, sessionToken: string) {
  const csrfToken = req.headers.get('x-csrf-token');
  const referer = req.headers.get('referer');
  const origin = req.headers.get('origin');

  // Validate CSRF token
  if (!csrfToken || csrfToken !== sessionToken) {
    return false;
  }

  // Validate referer/origin for additional security
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL
  ].filter(Boolean);

  if (origin && !allowedOrigins.includes(origin)) {
    return false;
  }

  return true;
}

// Content type validation
export function validateContentType(req: NextRequest, allowedTypes: string[] = ['application/json']) {
  const contentType = req.headers.get('content-type');
  
  if (!contentType) {
    return false;
  }

  return allowedTypes.some(type => contentType.includes(type));
}

// Request size validation
export function validateRequestSize(req: NextRequest, maxSize: number = 10 * 1024 * 1024) { // 10MB default
  const contentLength = req.headers.get('content-length');
  
  if (!contentLength) {
    return true; // No content length header, allow but validate actual content
  }

  const size = parseInt(contentLength);
  return size <= maxSize;
}

// IP whitelist/blacklist
export function validateIP(req: NextRequest, options: {
  whitelist?: string[];
  blacklist?: string[];
} = {}) {
  const { whitelist = [], blacklist = [] } = options;
  const clientIp = getClientIp(req);

  // Check blacklist first
  if (blacklist.length > 0 && blacklist.includes(clientIp)) {
    return false;
  }

  // Check whitelist (if specified)
  if (whitelist.length > 0 && !whitelist.includes(clientIp)) {
    return false;
  }

  return true;
}

// User agent validation
export function validateUserAgent(req: NextRequest, blockedPatterns: string[] = []) {
  const user_agent= req.headers.get('user-agent') || '';
  
  return !blockedPatterns.some(pattern => 
    user_agent.toLowerCase().includes(pattern.toLowerCase())
  );
}

// Request logging for security monitoring
export function logSecurityEvent(req: NextRequest, event: string, details?: any) {
  const logData = {
    timestamp: new Date().toISOString(),
    ip: getClientIp(req),
    user_agent: req.headers.get('user-agent'),
    method: req.method,
    url: req.url,
    event,
    details,
  };

  console.log('SECURITY_EVENT:', JSON.stringify(logData));
  
  // In production, send to security monitoring service
  if (process.env.NODE_ENV === 'production') {
    // TODO: Implement security monitoring service integration
  }
}

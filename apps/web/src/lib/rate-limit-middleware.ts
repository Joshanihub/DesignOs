import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { RateLimiter, getRateLimitConfig, RATE_LIMITS, RateLimitConfig } from './rate-limiter';

interface RateLimitMiddlewareOptions {
  keyGenerator?: (req: NextRequest) => string;
  onLimitReached?: (req: NextRequest, res: NextResponse, options: any) => NextResponse | void;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

function getClientIP(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0] || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

export function createRateLimitMiddleware(
  config: RateLimitConfig,
  options: RateLimitMiddlewareOptions = {}
) {
  const rateLimiter = RateLimiter.getInstance();

  return async function rateLimitMiddleware(req: NextRequest, res: NextResponse) {
    // Generate unique key for rate limiting
    const identifier = options.keyGenerator 
      ? options.keyGenerator(req)
      : getClientIP(req);

    try {
      // Check rate limit
      const result = await rateLimiter.check(identifier, config);

      // Set rate limit headers
      res.headers.set('X-RateLimit-Limit', result.limit.toString());
      res.headers.set('X-RateLimit-Remaining', result.remaining.toString());
      res.headers.set('X-RateLimit-Reset', result.resetTime.toString());
      res.headers.set('X-RateLimit-Reset-Time', new Date(result.resetTime).toUTCString());

      // If rate limit exceeded, return 429
      if (!result.success) {
        if (options.onLimitReached) {
          return options.onLimitReached(req, res, { result, config });
        }

        const response = NextResponse.json(
          {
            error: 'Rate limit exceeded',
            message: result.message,
            retryAfter: result.retryAfter,
            limit: result.limit,
            remaining: result.remaining,
            resetTime: result.resetTime,
          },
          {
            status: 429,
          },
        );
        
        if (result.retryAfter) {
          response.headers.set('Retry-After', result.retryAfter.toString());
        }
        return response;
      }

      // Continue to next middleware
      return NextResponse.next();
    } catch (error) {
      console.error('Rate limit middleware error:', error);
      // Fail open - allow request if rate limiting fails
      return NextResponse.next();
    }
  };
}

// Predefined middleware functions
export const rateLimitMiddleware = {
  // AI generation rate limiting
  aiGeneration: createRateLimitMiddleware(RATE_LIMITS.AI_GENERATION, {
    keyGenerator: (req) => `ai-gen:${getClientIP(req)}`,
    onLimitReached: (req, res, { result }) => {
      return NextResponse.json(
        {
          error: 'AI generation limit exceeded',
          message: result.message,
          retryAfter: result.retryAfter,
          limit: result.limit,
          remaining: result.remaining,
          resetTime: result.resetTime,
        },
        { status: 429 }
      );
    },
  }),

  // API rate limiting
  api: createRateLimitMiddleware(RATE_LIMITS.API_GENERAL, {
    keyGenerator: (req) => `api:${getClientIP(req)}`,
  }),

  // Authenticated API rate limiting
  apiAuthenticated: createRateLimitMiddleware(RATE_LIMITS.API_AUTHENTICATED, {
    keyGenerator: (req) => `api-auth:${getClientIP(req)}`,
  }),

  // Export rate limiting
  export: createRateLimitMiddleware(RATE_LIMITS.EXPORT_REQUESTS, {
    keyGenerator: (req) => `export:${getClientIP(req)}`,
  }),

  // Search rate limiting
  search: createRateLimitMiddleware(RATE_LIMITS.SEARCH_REQUESTS, {
    keyGenerator: (req) => `search:${getClientIP(req)}`,
  }),

  // Authentication rate limiting
  auth: createRateLimitMiddleware(RATE_LIMITS.AUTH_ATTEMPTS, {
    keyGenerator: (req) => `auth:${getClientIP(req)}`,
  }),

  // File upload rate limiting
  fileUpload: createRateLimitMiddleware(RATE_LIMITS.FILE_UPLOADS, {
    keyGenerator: (req) => `upload:${getClientIP(req)}`,
  }),
};

// Helper function to create user-specific rate limiting
export function createUserRateLimitMiddleware(
  baseConfig: keyof typeof RATE_LIMITS,
  userPlan?: 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'
) {
  const config = getRateLimitConfig(baseConfig, userPlan);
  
  return createRateLimitMiddleware(config, {
    keyGenerator: (req) => {
      // Try to get user ID from auth headers or session
      const userId = req.headers.get('x-user-id') || 
                     req.headers.get('authorization')?.split(' ')[1] ||
                     'anonymous';
      return `${baseConfig}:${userId}:${getClientIP(req)}`;
    },
  });
}

// Higher-order function to apply rate limiting to specific routes
export function withRateLimit(
  middleware: any,
  config?: RateLimitConfig,
  options?: RateLimitMiddlewareOptions
) {
  return async function rateLimitWrapper(req: NextRequest, res: NextResponse) {
    if (config) {
      const rateLimitResult = await RateLimiter.getInstance().check(
        options?.keyGenerator?.(req) || getClientIP(req),
        config
      );

      if (!rateLimitResult.success) {
        if (options?.onLimitReached) {
          return options.onLimitReached(req, res, { result: rateLimitResult, config });
        }

        const response = NextResponse.json(
          {
            error: 'Rate limit exceeded',
            message: rateLimitResult.message,
            retryAfter: rateLimitResult.retryAfter,
            limit: rateLimitResult.limit,
            remaining: rateLimitResult.remaining,
            resetTime: rateLimitResult.resetTime,
          },
          {
            status: 429,
          },
        );
        
        if (rateLimitResult.retryAfter) {
          response.headers.set('Retry-After', rateLimitResult.retryAfter.toString());
        }
        return response;
      }

      res.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
      res.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
      res.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
    }

    return middleware(req, res);
  };
}

// Rate limiting utilities
export const rateLimitUtils = {
  /**
   * Check if a user has exceeded their rate limit without consuming a request
   */
  async checkRateLimit(
    identifier: string,
    config: RateLimitConfig
  ): Promise<{
    allowed: boolean;
    remaining: number;
    resetTime: number;
    retryAfter?: number;
  }> {
      const rateLimiter = RateLimiter.getInstance();
      const result = await rateLimiter.getStatus(identifier, config);
      
      return {
        allowed: result.success,
        remaining: result.remaining,
        resetTime: result.resetTime,
        retryAfter: result.retryAfter,
      };
  },

  /**
   * Get rate limit statistics for debugging
   */
  async getRateLimitStats(identifier: string): Promise<{
    totalRequests: number;
    requestsInWindow: number;
    oldestRequest: number | null;
    newestRequest: number | null;
  }> {
      const rateLimiter = RateLimiter.getInstance();
      return rateLimiter.getStats(identifier);
    },

  /**
   * Reset rate limit for a specific identifier
   */
  async resetRateLimit(identifier: string): Promise<void> {
      const rateLimiter = RateLimiter.getInstance();
      await rateLimiter.reset(identifier);
  },
};

export default rateLimitMiddleware;

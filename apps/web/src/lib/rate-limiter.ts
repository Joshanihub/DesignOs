import { CacheService } from './cache';

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum number of requests
  message?: string; // Custom error message
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
  resetTimeMs: number;
  retryAfter?: number;
  message?: string;
}

export class RateLimiter {
  private static instance: RateLimiter;
  
  static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }

  /**
   * Check rate limit for a specific identifier
   */
  async check(
    identifier: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const key = `rate_limit:${identifier}`;

    try {
      // Clean up old entries
      await this.cleanupOldEntries(key, windowStart);

      // Get current count
      const current = await this.getCurrentCount(key);
      
      if (current >= config.max) {
        // Get the oldest request time for retry calculation
        const oldest = await this.getOldestRequestTime(key);
        const resetTime = oldest ? oldest + config.windowMs : now + config.windowMs;
        const retryAfter = Math.ceil((resetTime - now) / 1000);

        return {
          success: false,
          limit: config.max,
          remaining: 0,
          resetTime,
          resetTimeMs: resetTime,
          retryAfter,
          message: config.message || `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
        };
      }

      // Add current request
      await this.addRequest(key, now);

      const remaining = config.max - current - 1;
      const resetTime = now + config.windowMs;

      return {
        success: true,
        limit: config.max,
        remaining: Math.max(0, remaining),
        resetTime,
        resetTimeMs: resetTime,
        message: 'Rate limit OK',
      };
    } catch (error) {
      console.error('Rate limiter error:', error);
      // Fail open - allow request if rate limiting fails
      return {
        success: true,
        limit: config.max,
        remaining: config.max - 1,
        resetTime: now + config.windowMs,
        resetTimeMs: now + config.windowMs,
        message: 'Rate limiter error - allowing request',
      };
    }
  }

  /**
   * Check rate limit with sliding window algorithm
   */
  async checkSlidingWindow(
    identifier: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const key = `rate_limit_sliding:${identifier}`;

    try {
      // Get all requests in the current window
      const requests = await this.getRequestsInWindow(key, windowStart);
      
      // Filter out requests outside the window
      const validRequests = requests.filter(timestamp => timestamp >= windowStart);
      
      if (validRequests.length >= config.max) {
        const oldest = validRequests[0];
        const resetTime = oldest + config.windowMs;
        const retryAfter = Math.ceil((resetTime - now) / 1000);

        return {
          success: false,
          limit: config.max,
          remaining: 0,
          resetTime,
          resetTimeMs: resetTime,
          retryAfter,
          message: config.message || `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
        };
      }

      // Add current request
      await this.addRequest(key, now);

      const remaining = config.max - validRequests.length;
      const resetTime = now + config.windowMs;

      return {
        success: true,
        limit: config.max,
        remaining: Math.max(0, remaining),
        resetTime,
        resetTimeMs: resetTime,
        message: 'Rate limit OK',
      };
    } catch (error) {
      console.error('Sliding window rate limiter error:', error);
      // Fail open
      return {
        success: true,
        limit: config.max,
        remaining: config.max - 1,
        resetTime: now + config.windowMs,
        resetTimeMs: now + config.windowMs,
        message: 'Rate limiter error - allowing request',
      };
    }
  }

  /**
   * Check rate limit with token bucket algorithm
   */
  async checkTokenBucket(
    identifier: string,
    config: RateLimitConfig & { refillRate?: number; bucketSize?: number }
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const key = `rate_limit_bucket:${identifier}`;
    const bucketSize = config.bucketSize || config.max;
    const refillRate = config.refillRate || 1; // tokens per second

    try {
      const bucket = await this.getBucket(key);
      
      // Calculate tokens to add based on time elapsed
      const timePassed = now - bucket.lastRefill;
      const tokensToAdd = Math.min(
        Math.floor(timePassed / 1000) * refillRate,
        bucketSize - bucket.tokens
      );
      
      bucket.tokens = Math.min(bucket.tokens + tokensToAdd, bucketSize);
      bucket.lastRefill = now;

      if (bucket.tokens >= 1) {
        // Consume one token
        bucket.tokens -= 1;
        await this.saveBucket(key, bucket);

        return {
          success: true,
          limit: bucketSize,
          remaining: bucket.tokens,
          resetTime: now + Math.ceil((bucketSize - bucket.tokens) / refillRate) * 1000,
          resetTimeMs: now + Math.ceil((bucketSize - bucket.tokens) / refillRate) * 1000,
          message: 'Rate limit OK',
        };
      } else {
        // Calculate when bucket will have tokens
        const timeToNextToken = Math.ceil((1 - bucket.tokens) / refillRate) * 1000;
        const resetTime = now + timeToNextToken;

        await this.saveBucket(key, bucket);

        return {
          success: false,
          limit: bucketSize,
          remaining: 0,
          resetTime,
          resetTimeMs: resetTime,
          retryAfter: Math.ceil(timeToNextToken / 1000),
          message: config.message || `Rate limit exceeded. Try again in ${Math.ceil(timeToNextToken / 1000)} seconds.`,
        };
      }
    } catch (error) {
      console.error('Token bucket rate limiter error:', error);
      // Fail open
      return {
        success: true,
        limit: bucketSize,
        remaining: bucketSize - 1,
        resetTime: now + 1000,
        resetTimeMs: now + 1000,
        message: 'Rate limiter error - allowing request',
      };
    }
  }

  /**
   * Get rate limit status without consuming a request
   */
  async getStatus(
    identifier: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const key = `rate_limit:${identifier}`;

    try {
      const current = await this.getCurrentCount(key);
      const oldest = await this.getOldestRequestTime(key);
      const resetTime = oldest ? oldest + config.windowMs : now + config.windowMs;
      const remaining = Math.max(0, config.max - current);

      return {
        success: current < config.max,
        limit: config.max,
        remaining,
        resetTime,
        resetTimeMs: resetTime,
        message: current >= config.max ? 'Rate limit exceeded' : 'Rate limit OK',
      };
    } catch (error) {
      console.error('Rate limiter status error:', error);
      return {
        success: true,
        limit: config.max,
        remaining: config.max - 1,
        resetTime: now + config.windowMs,
        resetTimeMs: now + config.windowMs,
        message: 'Rate limiter error - assuming OK',
      };
    }
  }

  /**
   * Reset rate limit for a specific identifier
   */
  async reset(identifier: string): Promise<void> {
    const key = `rate_limit:${identifier}`;
    await CacheService.del(key);
  }

  /**
   * Get rate limit statistics
   */
  async getStats(identifier: string): Promise<{
    totalRequests: number;
    requestsInWindow: number;
    oldestRequest: number | null;
    newestRequest: number | null;
  }> {
    const key = `rate_limit:${identifier}`;
    const now = Date.now();
    const windowStart = now - 60000; // 1 minute window

    try {
      const requests = await this.getRequestsInWindow(key, windowStart);
      const allRequests = (await CacheService.get(key)) || [];
      if (!Array.isArray(allRequests)) {
        // If it's not an array, treat it as empty
        const emptyArray: any[] = [];
        return {
          totalRequests: 0,
          requestsInWindow: requests.length,
          oldestRequest: requests.length > 0 ? requests[0] : null,
          newestRequest: requests.length > 0 ? requests[requests.length - 1] : null,
        };
      }
      
      return {
        totalRequests: allRequests.length,
        requestsInWindow: requests.length,
        oldestRequest: requests.length > 0 ? requests[0] : null,
        newestRequest: requests.length > 0 ? requests[requests.length - 1] : null,
      };
    } catch (error) {
      console.error('Rate limiter stats error:', error);
      return {
        totalRequests: 0,
        requestsInWindow: 0,
        oldestRequest: null,
        newestRequest: null,
      };
    }
  }

  // Private helper methods

  private async cleanupOldEntries(key: string, windowStart: number): Promise<void> {
    try {
      const requests = (await CacheService.get(key) as number[]) || [];
      const validRequests = requests.filter((timestamp: number) => timestamp >= windowStart);
      await CacheService.set(key, validRequests, { ttl: 3600 }); // 1 hour
    } catch (error) {
      console.error('Rate limiter cleanup error:', error);
    }
  }

  private async getCurrentCount(key: string): Promise<number> {
    try {
      const requests = (await CacheService.get(key) as number[]) || [];
      return requests.length;
    } catch (error) {
      console.error('Rate limiter count error:', error);
      return 0;
    }
  }

  private async getOldestRequestTime(key: string): Promise<number | null> {
    try {
      const requests = (await CacheService.get(key) as number[]) || [];
      return requests.length > 0 ? requests[0] : null;
    } catch (error) {
      console.error('Rate limiter oldest request error:', error);
      return null;
    }
  }

  private async addRequest(key: string, timestamp: number): Promise<void> {
    try {
      const requests = (await CacheService.get(key) as number[]) || [];
      requests.push(timestamp);
      await CacheService.set(key, requests, { ttl: 3600 }); // 1 hour
    } catch (error) {
      console.error('Rate limiter add request error:', error);
    }
  }

  private async getRequestsInWindow(key: string, windowStart: number): Promise<number[]> {
    try {
      const requests = (await CacheService.get(key) as number[]) || [];
      return requests.filter((timestamp: number) => timestamp >= windowStart);
    } catch (error) {
      console.error('Rate limiter window requests error:', error);
      return [];
    }
  }

  private async getBucket(key: string): Promise<{
    tokens: number;
    lastRefill: number;
  }> {
    try {
      const bucket = await CacheService.get(key) as {
        tokens: number;
        lastRefill: number;
      } | null;
      
      if (bucket) {
        return bucket;
      }
      
      // Initialize new bucket
      const newBucket = {
        tokens: 10, // Default bucket size
        lastRefill: Date.now(),
      };
      await CacheService.set(key, newBucket, { ttl: 3600 });
      return newBucket;
    } catch (error) {
      console.error('Rate limiter bucket error:', error);
      return {
        tokens: 10,
        lastRefill: Date.now(),
      };
    }
  }

  private async saveBucket(key: string, bucket: {
    tokens: number;
    lastRefill: number;
  }): Promise<void> {
    try {
      await CacheService.set(key, bucket, { ttl: 3600 });
    } catch (error) {
      console.error('Rate limiter save bucket error:', error);
    }
  }
}

// Predefined rate limit configurations
export const RATE_LIMITS = {
  // AI generation limits
  AI_GENERATION: {
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per minute
    message: 'Too many AI generation requests. Please wait before trying again.',
  },
  AI_GENERATION_PRO: {
    windowMs: 60 * 1000, // 1 minute
    max: 50, // 50 requests per minute
    message: 'Too many AI generation requests. Please wait before trying again.',
  },
  AI_GENERATION_TEAM: {
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: 'Too many AI generation requests. Please wait before trying again.',
  },
  AI_GENERATION_ENTERPRISE: {
    windowMs: 60 * 1000, // 1 minute
    max: 200, // 200 requests per minute
    message: 'Too many AI generation requests. Please wait before trying again.',
  },

  // API limits
  API_GENERAL: {
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: 'Too many API requests. Please slow down.',
  },
  API_AUTHENTICATED: {
    windowMs: 60 * 1000, // 1 minute
    max: 1000, // 1000 requests per minute
    message: 'Too many API requests. Please slow down.',
  },

  // Export limits
  EXPORT_REQUESTS: {
    windowMs: 60 * 1000, // 1 minute
    max: 5, // 5 exports per minute
    message: 'Too many export requests. Please wait before trying again.',
  },
  EXPORT_REQUESTS_PRO: {
    windowMs: 60 * 1000, // 1 minute
    max: 20, // 20 exports per minute
    message: 'Too many export requests. Please wait before trying again.',
  },

  // Search limits
  SEARCH_REQUESTS: {
    windowMs: 60 * 1000, // 1 minute
    max: 60, // 60 searches per minute
    message: 'Too many search requests. Please wait before trying again.',
  },

  // Authentication limits
  AUTH_ATTEMPTS: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per 15 minutes
    message: 'Too many authentication attempts. Please wait before trying again.',
  },

  // File upload limits
  FILE_UPLOADS: {
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 uploads per minute
    message: 'Too many file uploads. Please wait before trying again.',
  },
  FILE_UPLOADS_PRO: {
    windowMs: 60 * 1000, // 1 minute
    max: 50, // 50 uploads per minute
    message: 'Too many file uploads. Please wait before trying again.',
  },
};

// Helper function to get rate limit config based on user plan
export function getRateLimitConfig(
  type: keyof typeof RATE_LIMITS,
  userPlan?: 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'
): RateLimitConfig {
  const baseConfig = RATE_LIMITS[type];
  
  // Adjust limits based on user plan
  switch (type) {
    case 'AI_GENERATION':
      switch (userPlan) {
        case 'PRO':
          return RATE_LIMITS.AI_GENERATION_PRO;
        case 'TEAM':
          return RATE_LIMITS.AI_GENERATION_TEAM;
        case 'ENTERPRISE':
          return RATE_LIMITS.AI_GENERATION_ENTERPRISE;
        default:
          return baseConfig;
      }
    case 'EXPORT_REQUESTS':
      switch (userPlan) {
        case 'PRO':
        case 'TEAM':
        case 'ENTERPRISE':
          return RATE_LIMITS.EXPORT_REQUESTS_PRO;
        default:
          return baseConfig;
      }
    case 'FILE_UPLOADS':
      switch (userPlan) {
        case 'PRO':
        case 'TEAM':
        case 'ENTERPRISE':
          return RATE_LIMITS.FILE_UPLOADS_PRO;
        default:
          return baseConfig;
      }
    default:
      return baseConfig;
  }
}

// Express middleware wrapper (if needed)
export function createRateLimitMiddleware(config: RateLimitConfig) {
  return async (req: any, res: any, next: any) => {
    const identifier = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
    const result = await RateLimiter.getInstance().check(identifier, config);
    
    if (!result.success) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: result.message,
        retryAfter: result.retryAfter,
        limit: result.limit,
        remaining: result.remaining,
        resetTime: result.resetTime,
      });
    }
    
    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': result.limit.toString(),
      'X-RateLimit-Remaining': result.remaining.toString(),
      'X-RateLimit-Reset': result.resetTime.toString(),
    });
    
    next();
  };
}

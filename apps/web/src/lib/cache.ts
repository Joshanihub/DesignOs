import { Redis } from '@upstash/redis';

// Initialize Redis client for caching and rate limiting
// Only initialize if environment variables are provided
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
}

export class CacheService {
  // Basic cache operations
  static async get<T>(key: string): Promise<T | null> {
    if (!redis) return null;
    try {
      const data = await redis.get(key);
      return data && typeof data === 'string' ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  static async set(key: string, value: any, options: CacheOptions = {}): Promise<boolean> {
    if (!redis) return false;
    try {
      const serialized = JSON.stringify(value);
      if (options.ttl) {
        await redis.setex(key, options.ttl, serialized);
      } else {
        await redis.set(key, serialized);
      }
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  static async del(key: string): Promise<boolean> {
    if (!redis) return false;
    try {
      await redis.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  static async exists(key: string): Promise<boolean> {
    if (!redis) return false;
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  // Rate limiting
  static async checkRateLimit(
    identifier: string,
    limit: number,
    window: number // in seconds
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    if (!redis) {
      // Fail open - allow request if Redis is not available
      const now = Math.floor(Date.now() / 1000);
      return {
        allowed: true,
        remaining: limit - 1,
        resetTime: now + window,
      };
    }

    const key = `rate_limit:${identifier}`;
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - window;

    try {
      // Clean up old entries
      await redis.zremrangebyscore(key, 0, windowStart);

      // Get current count
      const current = await redis.zcard(key);

      if (current >= limit) {
        const oldest = await redis.zrange(key, 0, 1, { withScores: true });
        const resetTime = oldest.length > 0 ? parseInt(String(oldest[1])) + window : now + window;
        
        return {
          allowed: false,
          remaining: 0,
          resetTime,
        };
      }

      // Add current request
      await redis.zadd(key, { score: now, member: identifier });
      await redis.expire(key, window);

      return {
        allowed: true,
        remaining: limit - current - 1,
        resetTime: now + window,
      };
    } catch (error) {
      console.error('Rate limit check error:', error);
      // Fail open - allow request if rate limiting fails
      return {
        allowed: true,
        remaining: limit - 1,
        resetTime: now + window,
      };
    }
  }

  // Session management
  static async setSession(sessionId: string, data: any, ttl: number = 3600): Promise<boolean> {
    return this.set(`session:${sessionId}`, data, { ttl });
  }

  static async getSession(sessionId: string): Promise<any | null> {
    return this.get(`session:${sessionId}`);
  }

  static async deleteSession(sessionId: string): Promise<boolean> {
    return this.del(`session:${sessionId}`);
  }

  // Design generation cache
  static async cacheDesignGeneration(
    promptHash: string,
    design: any,
    ttl: number = 86400 // 24 hours
  ): Promise<boolean> {
    return this.set(`design_gen:${promptHash}`, design, { ttl });
  }

  static async getCachedDesignGeneration(promptHash: string): Promise<any | null> {
    return this.get(`design_gen:${promptHash}`);
  }

  // API response caching
  static async cacheApiResponse(
    endpoint: string,
    params: string,
    response: any,
    ttl: number = 300 // 5 minutes
  ): Promise<boolean> {
    const key = `api:${endpoint}:${params}`;
    return this.set(key, response, { ttl });
  }

  static async getCachedApiResponse(
    endpoint: string,
    params: string
  ): Promise<any | null> {
    const key = `api:${endpoint}:${params}`;
    return this.get(key);
  }

  // User preferences cache
  static async setUserPreferences(user_id: string, preferences: any): Promise<boolean> {
    return this.set(`user_prefs:${user_id}`, preferences, { ttl: 86400 });
  }

  static async getUserPreferences(user_id: string): Promise<any | null> {
    return this.get(`user_prefs:${user_id}`);
  }

  // Analytics events buffer
  static async bufferAnalyticsEvent(event: any): Promise<boolean> {
    if (!redis) return false;
    const key = 'analytics_buffer';
    try {
      await redis.lpush(key, JSON.stringify(event));
      // Keep only last 1000 events
      await redis.ltrim(key, 0, 999);
      return true;
    } catch (error) {
      console.error('Analytics buffer error:', error);
      return false;
    }
  }

  static async getAnalyticsEvents(count: number = 100): Promise<any[]> {
    if (!redis) return [];
    try {
      const events = await redis.lrange('analytics_buffer', 0, count - 1);
      return events.map(event => JSON.parse(event));
    } catch (error) {
      console.error('Get analytics events error:', error);
      return [];
    }
  }

  static async removeAnalyticsEvents(count: number = 100): Promise<boolean> {
    if (!redis) return false;
    try {
      await redis.ltrim('analytics_buffer', count, -1);
      return true;
    } catch (error) {
      console.error('Remove analytics events error:', error);
      return false;
    }
  }

  // Search results cache
  static async cacheSearchResults(
    query: string,
    results: any,
    ttl: number = 1800 // 30 minutes
  ): Promise<boolean> {
    const key = `search:${Buffer.from(query).toString('base64')}`;
    return this.set(key, results, { ttl });
  }

  static async getCachedSearchResults(query: string): Promise<any | null> {
    const key = `search:${Buffer.from(query).toString('base64')}`;
    return this.get(key);
  }

  // Feature flags
  static async setFeatureFlag(flag: string, enabled: boolean): Promise<boolean> {
    return this.set(`feature_flag:${flag}`, enabled);
  }

  static async getFeatureFlag(flag: string): Promise<boolean | null> {
    return this.get(`feature_flag:${flag}`);
  }

  // Cleanup expired entries
  static async cleanup(): Promise<void> {
    try {
      // This is handled automatically by Redis TTLs
      // But we can add manual cleanup for specific patterns if needed
      console.log('Cache cleanup completed');
    } catch (error) {
      console.error('Cache cleanup error:', error);
    }
  }

  // Health check
  static async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
    const start = Date.now();
    if (!redis) {
      return { status: 'unhealthy', latency: Date.now() - start };
    }
    try {
      await redis.ping();
      const latency = Date.now() - start;
      return { status: 'healthy', latency };
    } catch (error) {
      return { status: 'unhealthy', latency: Date.now() - start };
    }
  }
}

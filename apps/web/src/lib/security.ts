import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { z } from 'zod';
import { NextRequest } from 'next/server';
import { Redis } from '@upstash/redis';
import { RateLimitError } from '@/lib/errors';

// Rate limiting storage (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
let redisClient: Redis | null = null;

// Rate limiting configurations
export const RATE_LIMITS = {
  API: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
  AUTH: { windowMs: 15 * 60 * 1000, max: 5 },  // 5 auth attempts per 15 minutes
  AI_GENERATE: { windowMs: 60 * 1000, max: 10 }, // 10 AI generations per minute
  AI_VISION: { windowMs: 60 * 1000, max: 5 }, // 5 vision analyses per minute
  AI_CRITIQUE: { windowMs: 60 * 1000, max: 10 }, // 10 critiques per minute
  AI_COPY: { windowMs: 60 * 1000, max: 15 }, // 15 copy generations per minute
  AI_CLONE: { windowMs: 60 * 1000, max: 3 }, // 3 clones per minute
  AI_BRIEF: { windowMs: 60 * 1000, max: 8 }, // 8 briefs per minute
  AI_TEST_KEY: { windowMs: 60 * 1000, max: 10 }, // 10 key validation requests per minute
  AI_MOOD_BOARD: { windowMs: 60 * 1000, max: 5 }, // 5 mood boards per minute
  AI_SOCIAL_MEDIA: { windowMs: 60 * 1000, max: 8 }, // 8 social media designs per minute
  AI_EMAIL_TEMPLATE: { windowMs: 60 * 1000, max: 6 }, // 6 email templates per minute
  PROJECT_CREATE: { windowMs: 60 * 1000, max: 5 }, // 5 projects per minute
  PROJECT_REORDER: { windowMs: 60 * 1000, max: 30 }, // 30 reorders per minute
  DESIGNS_READ: { windowMs: 15 * 60 * 1000, max: 200 }, // 200 design reads per 15 minutes
  DESIGNS_WRITE: { windowMs: 60 * 1000, max: 20 }, // 20 design writes per minute
  API_DEFAULT: { windowMs: 15 * 60 * 1000, max: 100 },
  AI_APPLY_DESIGN_MD: { windowMs: 60 * 1000, max: 15 },
  AI_EXTRACT_DESIGN_MD: { windowMs: 60 * 1000, max: 15 },
} as const;

// Input validation schemas
export const schemas = {
  user_id: z.string().min(1).max(255),
  projectId: z.string().uuid().min(1).max(255),
  projectName: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-_]+$/),
  projectDescription: z.string().max(1000).optional(),
  email: z.string().email().max(255),
  password: z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  searchQuery: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-_]+$/),
  htmlcontent: z.string().max(1000000), // 1MB limit
  csscontent: z.string().max(500000),  // 500KB limit
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS', 'ANGULAR']),
  plan: z.enum(['FREE', 'PRO']),
};

function getRedisClient(): Redis | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }

  if (!redisClient) {
    redisClient = Redis.fromEnv();
  }

  return redisClient;
}

function getEncryptionKey(): Buffer {
  const configuredSecret = process.env.ENCRYPTION_KEY;

  if (!configuredSecret || configuredSecret.trim().length < 32) {
    throw new Error('ENCRYPTION_KEY is not configured');
  }

  return createHash('sha256').update(configuredSecret).digest();
}

// SQL injection prevention
export const sanitizeQuery = (query: string): string => {
  // Remove potential SQL injection patterns
  return query
    .replace(/['"\\;]/g, '')
    .replace(/\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b/gi, '')
    .trim();
};

// XSS prevention
export const sanitizeHtml = (html: string): string => {
  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

// URL sanitization
export const sanitizeUrl = (url: string): string => {
  // Basic URL sanitization
  try {
    // Remove potentially dangerous characters and protocols
    const sanitized = url
      .replace(/[<>"'\s]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/data:/gi, '')
      .replace(/vbscript:/gi, '');
    
    // Ensure the URL has a protocol
    if (!sanitized.match(/^https?:\/\//)) {
      return `https://${sanitized}`;
    }
    
    return sanitized;
  } catch (error) {
    throw new Error('Invalid URL format');
  }
};

// Rate limiting middleware
export const rateLimit = async (
  identifier: string,
  limit: keyof typeof RATE_LIMITS
): Promise<void> => {
  const config = RATE_LIMITS[limit];
  const now = Date.now();
  const key = `${limit}:${identifier}`;
  const redis = getRedisClient();

  if (redis) {
    const redisWindowSeconds = Math.ceil(config.windowMs / 1000);

    try {
      const currentCount = await redis.incr(key);

      if (currentCount === 1) {
        await redis.expire(key, redisWindowSeconds);
      }

      if (currentCount > config.max) {
        throw new RateLimitError(`Rate limit exceeded for ${limit}`);
      }

      return;
    } catch (error) {
      if (error instanceof RateLimitError) {
        throw error;
      }
    }
  }
  
  const record = rateLimitStore.get(key);
  
  if (!record || now > record.resetTime) {
    // New window or expired window
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + config.windowMs,
    });
    return;
  }
  
  if (record.count >= config.max) {
    throw new RateLimitError(`Rate limit exceeded for ${limit}`);
  }
  
  record.count++;
};

// Get client IP for rate limiting
export const getClientIp = (req: NextRequest): string => {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  
  return forwarded?.split(',')[0] || realIp || 'unknown';
};

// Input validation middleware
export const validateInput = <T>(schema: z.ZodSchema<T>, data: unknown): T => {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new Error(`Validation failed: ${errors}`);
    }
    throw error;
  }
};

// Security headers
export const securityHeaders = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://api.stripe.com https://*.supabase.co https://api.anthropic.com https://api.openai.com https://api.replicate.com",
    "frame-src 'self' https://js.stripe.com",
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '0', // Modern browsers: CSP is preferred over X-XSS-Protection
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

// CSRF protection
export const generateCsrfToken = (): string => {
  return randomBytes(32).toString('hex');
};

export const validateCsrfToken = (token: string, sessionToken: string): boolean => {
  return token === sessionToken;
};

// File upload security
export const validateFileUpload = (file: File): boolean => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'text/css', 'application/json'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('File type not allowed');
  }
  
  if (file.size > maxSize) {
    throw new Error('File too large');
  }
  
  return true;
};

// Password strength validation
export const validatePasswordStrength = (password: string): boolean => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
};

// API key validation
export const validateApiKey = (apiKey: string): boolean => {
  // Basic API key format validation
  return /^[A-Za-z0-9_\-:.]{20,}$/.test(apiKey.trim());
};

// Data encryption utilities
export const encryptSensitiveData = (data: string): string => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(data, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

export const decryptSensitiveData = (encryptedData: string): string => {
  const [ivHex, authTagHex, encryptedHex] = encryptedData.split(':');

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Invalid encrypted payload');
  }

  const decipher = createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
};

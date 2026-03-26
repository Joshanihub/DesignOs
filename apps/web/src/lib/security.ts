import { z } from 'zod';
import { NextRequest } from 'next/server';
import { RateLimitError } from '@/lib/errors';

// Rate limiting storage (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting configurations
export const RATE_LIMITS = {
  API: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
  AUTH: { windowMs: 15 * 60 * 1000, max: 5 },  // 5 auth attempts per 15 minutes
  AI_GENERATE: { windowMs: 60 * 1000, max: 10 }, // 10 AI generations per minute
  PROJECT_CREATE: { windowMs: 60 * 1000, max: 5 }, // 5 projects per minute
  DESIGNS_READ: { windowMs: 15 * 60 * 1000, max: 200 }, // 200 design reads per 15 minutes
  DESIGNS_WRITE: { windowMs: 60 * 1000, max: 20 }, // 20 design writes per minute
} as const;

// Input validation schemas
export const schemas = {
  userId: z.string().min(1).max(255).regex(/^user_[a-zA-Z0-9]+$/, 'Invalid user ID format'),
  projectId: z.string().uuid().min(1).max(255),
  projectName: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-_]+$/),
  projectDescription: z.string().max(1000).optional(),
  email: z.string().email().max(255),
  password: z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  searchQuery: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-_]+$/),
  htmlContent: z.string().max(1000000), // 1MB limit
  cssContent: z.string().max(500000),  // 500KB limit
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']),
  plan: z.enum(['FREE', 'PRO']),
};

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

// Rate limiting middleware
export const rateLimit = async (
  identifier: string,
  limit: keyof typeof RATE_LIMITS
): Promise<void> => {
  const config = RATE_LIMITS[limit];
  const now = Date.now();
  const key = `${limit}:${identifier}`;
  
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
      const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new Error(`Validation failed: ${errors}`);
    }
    throw error;
  }
};

// Security headers
export const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.stripe.com https://clerk.accounts.dev;",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

// CSRF protection (simplified)
export const generateCsrfToken = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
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
  return /^[a-zA-Z0-9_-]{20,}$/.test(apiKey);
};

// Data encryption utilities (placeholder - use proper encryption in production)
export const encryptSensitiveData = (data: string): string => {
  // In production, use proper encryption like AES-256
  return Buffer.from(data).toString('base64');
};

export const decryptSensitiveData = (encryptedData: string): string => {
  // In production, use proper decryption
  return Buffer.from(encryptedData, 'base64').toString();
};

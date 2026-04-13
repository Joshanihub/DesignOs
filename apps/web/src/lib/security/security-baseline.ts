import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { headers } from 'next/headers';
import crypto from 'crypto';

// Type declarations for Next.js modules
declare module 'next/server' {
  interface NextRequest extends Request {
    headers: Headers;
  }
}

declare module 'next/headers' {
  export function headers(): {
    get(name: string): string | null;
  };
}

// Security configuration
export const SECURITY_CONFIG = {
  // Rate limiting
  RATE_LIMITS: {
    API: { window: 60 * 1000, max: 1000 }, // 1000 requests per minute
    AI: { window: 60 * 1000, max: 100 }, // 100 requests per minute
    AUTH: { window: 15 * 60 * 1000, max: 5 }, // 5 attempts per 15 minutes
    UPLOAD: { window: 60 * 1000, max: 10 }, // 10 uploads per minute
  },
  
  // Content Security Policy
  CSP: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
    'font-src': ["'self'", 'fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'https:', 'blob:'],
    'connect-src': [
      "'self'",
      'api.anthropic.com',
      'api.designos.app',
      'api.stripe.com',
      'js.stripe.com',
      'api.algolia.com',
      'events.posthog.com',
      'o46781.ingest.sentry.io',
      'api.axiom.co',
      'api.resend.com',
      'https://api.openai.com',
      'https://api.replicate.com',
    ],
    'frame-src': ["'self'", 'js.stripe.com'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'upgrade-insecure-requests': [],
  },
  
  // Security headers
  HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  },
  
  // Input validation limits
  VALIDATION_LIMITS: {
    MAX_STRING_LENGTH: 10000,
    MAX_ARRAY_LENGTH: 1000,
    MAX_OBJECT_SIZE: 1000000, // 1MB
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_MIME_TYPES: [
      'text/plain',
      'text/html',
      'text/css',
      'text/javascript',
      'application/json',
      'application/xml',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
    ],
  },
  
  // Password requirements
  PASSWORD_REQUIREMENTS: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true,
    FORBIDDEN_PATTERNS: [
      'password',
      '123456',
      'qwerty',
      'admin',
      'user',
      'test',
    ],
  },
  
  // Session configuration
  SESSION: {
    MAX_AGE: 24 * 60 * 60 * 1000, // 24 hours
    SECURE: true,
    HTTP_ONLY: true,
    SAME_SITE: 'strict',
  },
  
  // API key configuration
  API_KEYS: {
    MIN_LENGTH: 32,
    MAX_LENGTH: 128,
    PREFIX: 'ds_',
  },
};

// Validation schemas
export const SecuritySchemas = {
  // Email validation
  email: z.string().email().max(254),
  
  // Password validation
  password: z.string()
    .min(SECURITY_CONFIG.PASSWORD_REQUIREMENTS.MIN_LENGTH)
    .max(SECURITY_CONFIG.PASSWORD_REQUIREMENTS.MAX_LENGTH)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
    .refine((password) => {
      const forbidden = SECURITY_CONFIG.PASSWORD_REQUIREMENTS.FORBIDDEN_PATTERNS;
      return !forbidden.some(pattern => 
        password.toLowerCase().includes(pattern.toLowerCase())
      );
    }, 'Password contains forbidden patterns'),
  
  // URL validation
  url: z.string().url().max(2048),
  
  // ID validation
  id: z.string().uuid().min(36).max(36),
  
  // Name validation
  name: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-_.]+$/),
  
  // File validation
  file: z.object({
    name: z.string().min(1).max(255),
    size: z.number().max(SECURITY_CONFIG.VALIDATION_LIMITS.MAX_FILE_SIZE),
    type: z.enum(SECURITY_CONFIG.VALIDATION_LIMITS.ALLOWED_MIME_TYPES as [string, ...string[]]),
  }),
  
  // API key validation
  apiKey: z.string()
    .min(SECURITY_CONFIG.API_KEYS.MIN_LENGTH)
    .max(SECURITY_CONFIG.API_KEYS.MAX_LENGTH)
    .regex(new RegExp(`^${SECURITY_CONFIG.API_KEYS.PREFIX}[a-zA-Z0-9]+$`)),
  
  // Pagination validation
  pagination: z.object({
    page: z.number().int().min(1).max(1000),
    limit: z.number().int().min(1).max(100),
  }),
  
  // Search query validation
  searchQuery: z.string().min(1).max(100),
  
  // Content validation
  content: z.string().max(SECURITY_CONFIG.VALIDATION_LIMITS.MAX_STRING_LENGTH),
  
  // Array validation
  array: z.array(z.any()).max(SECURITY_CONFIG.VALIDATION_LIMITS.MAX_ARRAY_LENGTH),
  
  // Object validation
  object: z.record(z.any()).refine((obj) => {
    return JSON.stringify(obj).length <= SECURITY_CONFIG.VALIDATION_LIMITS.MAX_OBJECT_SIZE;
  }, 'Object too large'),
};

// Security utilities
export class SecurityUtils {
  // Generate secure random token
  static generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }
  
  // Generate API key
  static generateApiKey(): string {
    const randomPart = crypto.randomBytes(24).toString('hex');
    return `${SECURITY_CONFIG.API_KEYS.PREFIX}${randomPart}`;
  }
  
  // Hash password
  static async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512');
    return `${salt}:${hash.toString('hex')}`;
  }
  
  // Verify password
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    const [salt, hash] = hashedPassword.split(':');
    const hashVerify = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512');
    return hash === hashVerify.toString('hex');
  }
  
  // Sanitize HTML
  static sanitizeHtml(html: string): string {
    // Basic HTML sanitization - in production, use a proper library like DOMPurify
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '');
  }
  
  // Validate input
  static validateInput(input: unknown, schema: z.ZodType): any {
    return schema.parse(input);
  }
  
  // Check for SQL injection patterns
  static containsSqlInjection(input: string): boolean {
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
      /(--|\/\*|\*\/|;|\bOR\b|\bAND\b)/i,
      /(\b(1=1|1 = 1|true|false)\b)/i,
      /(\b(UNION|ALL|DISTINCT|WHERE|HAVING|GROUP BY|ORDER BY)\b)/i,
    ];
    
    return sqlPatterns.some(pattern => pattern.test(input));
  }
  
  // Check for XSS patterns
  static containsXss(input: string): boolean {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
    ];
    
    return xssPatterns.some(pattern => pattern.test(input));
  }
  
  // Get client IP
  static getClientIP(req: NextRequest): string {
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIP = req.headers.get('x-real-ip');
    
    return forwardedFor?.split(',')[0] || realIP || 'unknown';
  }
  
  // Generate CSRF token
  static generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
  
  // Verify CSRF token
  static verifyCSRFToken(token: string, sessionToken: string): boolean {
    return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(sessionToken));
  }
  
  // Check rate limit
  static async checkRateLimit(
    identifier: string,
    limit: number,
    window: number
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    // This would integrate with your rate limiting service
    // For now, return a simple implementation
    return {
      allowed: true,
      remaining: limit - 1,
      resetTime: Date.now() + window,
    };
  }
  
  // Validate file upload
  static validateFileUpload(file: File): { valid: boolean; error?: string } {
    if (file.size > SECURITY_CONFIG.VALIDATION_LIMITS.MAX_FILE_SIZE) {
      return { valid: false, error: 'File too large' };
    }
    
    if (!SECURITY_CONFIG.VALIDATION_LIMITS.ALLOWED_MIME_TYPES.includes(file.type)) {
      return { valid: false, error: 'Invalid file type' };
    }
    
    return { valid: true };
  }
  
  // Sanitize filename
  static sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9\-_.]/g, '_')
      .replace(/_{2,}/g, '_')
      .toLowerCase();
  }
  
  // Generate secure headers
  static getSecureHeaders(): Record<string, string> {
    return {
      ...SECURITY_CONFIG.HEADERS,
      'X-Content-Type-Options': SECURITY_CONFIG.HEADERS['X-Content-Type-Options'],
      'X-Frame-Options': SECURITY_CONFIG.HEADERS['X-Frame-Options'],
      'X-XSS-Protection': SECURITY_CONFIG.HEADERS['X-XSS-Protection'],
      'Referrer-Policy': SECURITY_CONFIG.HEADERS['Referrer-Policy'],
      'Permissions-Policy': SECURITY_CONFIG.HEADERS['Permissions-Policy'],
      'Strict-Transport-Security': SECURITY_CONFIG.HEADERS['Strict-Transport-Security'],
    };
  }
  
  // Generate CSP header
  static getCSPHeader(): string {
    const csp = Object.entries(SECURITY_CONFIG.CSP)
      .map(([key, values]) => `${key} ${values.join(' ')}`)
      .join('; ');
    
    return csp;
  }
  
  // Validate JSON
  static validateJSON(json: string): { valid: boolean; data?: any; error?: string } {
    try {
      const data = JSON.parse(json);
      return { valid: true, data };
    } catch (error) {
      return { valid: false, error: 'Invalid JSON' };
    }
  }
  
  // Check for malicious content
  static isMaliciousContent(content: string): boolean {
    const maliciousPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
      /<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi,
      /<meta\b[^<]*(?:(?!<\/meta>)<[^<]*)*<\/meta>/gi,
      /<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi,
    ];
    
    return maliciousPatterns.some(pattern => pattern.test(content));
  }
  
  // Generate secure session token
  static generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
  
  // Validate session token
  static validateSessionToken(token: string): boolean {
    return /^[a-f0-9]{64}$/.test(token);
  }
  
  // Encrypt sensitive data
  static encrypt(text: string, key: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    cipher.setAutoPadding(true);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  }
  
  // Decrypt sensitive data
  static decrypt(encryptedText: string, key: string): string {
    const textParts = encryptedText.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encrypted = textParts.join(':');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
  
  // Generate secure random ID
  static generateSecureId(): string {
    return crypto.randomBytes(16).toString('hex');
  }
  
  // Validate UUID
  static isValidUUID(uuid: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }
  
  // Sanitize user input
  static sanitizeInput(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .substring(0, SECURITY_CONFIG.VALIDATION_LIMITS.MAX_STRING_LENGTH);
  }
  
  // Check for suspicious patterns
  static hasSuspiciousPatterns(input: string): boolean {
    const suspiciousPatterns = [
      /\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b/i,
      /\b(1=1|1 = 1|true|false)\b/i,
      /\b(OR|AND)\s+\d+\s*=\s*\d+/i,
      /\b(UNION|ALL|DISTINCT|WHERE|HAVING|GROUP BY|ORDER BY)\b/i,
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(input));
  }
  
  // Rate limiting middleware helper
  static createRateLimitMiddleware(limit: number, window: number) {
    return async (req: NextRequest, res: NextResponse) => {
      const ip = this.getClientIP(req);
      const result = await this.checkRateLimit(ip, limit, window);
      
      if (!result.allowed) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { 
            status: 429,
            headers: {
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': result.remaining.toString(),
              'X-RateLimit-Reset': result.resetTime.toString(),
              'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString(),
            }
          }
        );
      }
      
      return NextResponse.next();
    };
  }
  
  // CORS middleware helper
  static createCORSMiddleware(allowedOrigins: string[] = []) {
    return async (req: NextRequest, res: NextResponse) => {
      const origin = req.headers.get('origin');
      
      if (allowedOrigins.includes(origin || '') || allowedOrigins.includes('*')) {
        res.headers.set('Access-Control-Allow-Origin', origin || '*');
        res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.headers.set('Access-Control-Allow-Credentials', 'true');
      }
      
      if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200 });
      }
      
      return NextResponse.next();
    };
  }
  
  // Security audit helper
  static async performSecurityAudit(req: NextRequest): Promise<{
    passed: boolean;
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];
    
    // Check for suspicious headers
    const suspiciousHeaders = ['x-forwarded-for', 'x-real-ip', 'x-forwarded-proto'];
    suspiciousHeaders.forEach(header => {
      const value = req.headers.get(header);
      if (value && this.hasSuspiciousPatterns(value)) {
        issues.push(`Suspicious pattern in ${header} header`);
      }
    });
    
    // Check for suspicious query parameters
    const url = new URL(req.url);
    url.searchParams.forEach((value, key) => {
      if (this.hasSuspiciousPatterns(value)) {
        issues.push(`Suspicious pattern in query parameter ${key}`);
      }
    });
    
    // Check content-type
    const contentType = req.headers.get('content-type');
    if (contentType && !SECURITY_CONFIG.VALIDATION_LIMITS.ALLOWED_MIME_TYPES.some(type => contentType.includes(type))) {
      issues.push('Invalid content-type');
      recommendations.push('Use allowed content types');
    }
    
    // Check content length
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > SECURITY_CONFIG.VALIDATION_LIMITS.MAX_OBJECT_SIZE) {
      issues.push('Request body too large');
      recommendations.push('Reduce request body size');
    }
    
    return {
      passed: issues.length === 0,
      issues,
      recommendations,
    };
  }
}

// Security middleware factory
export function createSecurityMiddleware(options: {
  rateLimit?: { limit: number; window: number };
  cors?: { origins: string[] };
  audit?: boolean;
} = {}) {
  return async function securityMiddleware(req: NextRequest, res: NextResponse) {
    // Perform security audit if enabled
    if (options.audit) {
      const audit = await SecurityUtils.performSecurityAudit(req);
      if (!audit.passed) {
        console.warn('Security audit issues:', audit.issues);
      }
    }
    
    // Apply rate limiting
    if (options.rateLimit) {
      const rateLimitResult = await SecurityUtils.checkRateLimit(
        SecurityUtils.getClientIP(req),
        options.rateLimit.limit,
        options.rateLimit.window
      );
      
      if (!rateLimitResult.allowed) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { 
            status: 429,
            headers: {
              'X-RateLimit-Limit': options.rateLimit.limit.toString(),
              'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
              'X-RateLimit-Reset': rateLimitResult.resetTime.toString(),
              'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            }
          }
        );
      }
    }
    
    // Apply CORS
    if (options.cors) {
      const origin = req.headers.get('origin');
      if (options.cors.origins.includes(origin || '') || options.cors.origins.includes('*')) {
        res.headers.set('Access-Control-Allow-Origin', origin || '*');
        res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.headers.set('Access-Control-Allow-Credentials', 'true');
      }
      
      if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200 });
      }
    }
    
    // Add security headers
    Object.entries(SecurityUtils.getSecureHeaders()).forEach(([key, value]) => {
      res.headers.set(key, value);
    });
    
    // Add CSP header
    res.headers.set('Content-Security-Policy', SecurityUtils.getCSPHeader());
    
    return NextResponse.next();
  };
}

// Export default security middleware
export const securityMiddleware = createSecurityMiddleware({
  rateLimit: { limit: 1000, window: 60 * 1000 },
  cors: { origins: ['https://designos.app', 'https://www.designos.app'] },
  audit: true,
});

export default SecurityUtils;

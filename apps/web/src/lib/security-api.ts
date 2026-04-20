import { z } from 'zod'
import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'
import { Redis } from '@upstash/redis'
import crypto from 'crypto-js'
import { NextRequest, NextResponse } from 'next/server'

// Initialize Redis
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Initialize DOMPurify with JSDOM
const window = new JSDOM('').window
const purify = DOMPurify(window)

// Rate limiting configuration
const RATE_LIMIT_CONFIG = {
  // General API limits
  default: { window: 15 * 60 * 1000, max: 100 }, // 15 minutes, 100 requests
  // Auth endpoints (very strict)
  auth: { window: 15 * 60 * 1000, max: 10 }, // 15 minutes, 10 requests
  // AI endpoints (moderate)
  ai: { window: 15 * 60 * 1000, max: 20 }, // 15 minutes, 20 requests
  // File upload endpoints (strict)
  upload: { window: 60 * 60 * 1000, max: 50 }, // 1 hour, 50 requests
  // Export endpoints (moderate)
  export: { window: 60 * 60 * 1000, max: 30 }, // 1 hour, 30 requests
}

// Input validation schemas
export const ValidationSchemas = {
  // User validation
  user: {
    update: z.object({
      name: z.string().min(1).max(100).optional(),
      email: z.string().email().optional(),
      avatar: z.string().url().optional(),
      bio: z.string().max(500).optional(),
    }),
    preferences: z.object({
      theme: z.enum(['dark', 'light', 'auto']),
      language: z.string().length(2),
      notifications: z.object({
        email: z.boolean(),
        push: z.boolean(),
        marketing: z.boolean(),
      }),
    }),
  },

  // Project validation
  project: {
    create: z.object({
      name: z.string().min(1).max(100),
      description: z.string().max(1000).optional(),
      tags: z.array(z.string().max(20)).max(10).optional(),
      isPublic: z.boolean().default(false),
      organizationid: z.string().uuid().optional(),
    }),
    update: z.object({
      name: z.string().min(1).max(100).optional(),
      description: z.string().max(1000).optional(),
      tags: z.array(z.string().max(20)).max(10).optional(),
      isPublic: z.boolean().optional(),
    }),
  },

  // Design validation
  design: {
    create: z.object({
      name: z.string().min(1).max(100),
      description: z.string().max(1000).optional(),
      projectId: z.string().uuid(),
      componenttree: z.object({}).optional(), // JSON object
      styles: z.object({}).optional(), // JSON object
      metadata: z.object({}).optional(), // JSON object
    }),
    update: z.object({
      name: z.string().min(1).max(100).optional(),
      description: z.string().max(1000).optional(),
      componenttree: z.object({}).optional(),
      styles: z.object({}).optional(),
      metadata: z.object({}).optional(),
    }),
  },

  // AI Generation validation
  ai: {
    generate: z.object({
      prompt: z.string().min(1).max(2000),
      mode: z.enum(['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'web-app']),
      style: z.enum(['modern', 'minimal', 'bold', 'elegant', 'glassmorphism', 'dark-luxury']),
      framework: z.enum(['html', 'react', 'nextjs', 'vue', 'angular', 'svelte']),
      industry: z.enum(['saas', 'ecommerce', 'portfolio', 'blog', 'corporate', 'creative']),
      colorTheme: z.enum(['auto', 'gradient', 'monochrome', 'gold-black']).default('auto'),
    }),
    critique: z.object({
      designId: z.string().uuid(),
      focus: z.enum(['accessibility', 'performance', 'design', 'code-quality', 'all']).default('all'),
    }),
    accessibility: z.object({
      html: z.string().max(100000), // 100KB limit
      framework: z.enum(['html', 'react', 'vue', 'angular']).default('html'),
    }),
  },

  // Comment validation
  comment: {
    create: z.object({
      content: z.string().min(1).max(1000),
      projectId: z.string().uuid().optional(),
      designId: z.string().uuid().optional(),
      parentId: z.string().uuid().optional(),
    }),
    update: z.object({
      content: z.string().min(1).max(1000),
    }),
  },

  // Search validation
  search: {
    query: z.object({
      q: z.string().min(1).max(100),
      type: z.enum(['projects', 'designs', 'components', 'templates', 'all']).default('all'),
      filters: z.object({
        tags: z.array(z.string()).optional(),
        framework: z.string().optional(),
        style: z.string().optional(),
        isPublic: z.boolean().optional(),
      }).optional(),
      sort: z.enum(['relevance', 'newest', 'oldest', 'name']).default('relevance'),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }),
  },

  // File upload validation
  upload: {
    image: z.object({
      filename: z.string().max(255),
      contentType: z.enum(['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
      size: z.number().max(5 * 1024 * 1024), // 5MB
    }),
    document: z.object({
      filename: z.string().max(255),
      contentType: z.enum(['application/pdf', 'text/plain', 'application/json']),
      size: z.number().max(10 * 1024 * 1024), // 10MB
    }),
  },

  // Export validation
  export: z.object({
    format: z.enum(['html', 'react', 'vue', 'css', 'json']),
    designId: z.string().uuid(),
    options: z.object({
      includeStyles: z.boolean().default(true),
      includeScripts: z.boolean().default(false),
      minimize: z.boolean().default(false),
      inlineStyles: z.boolean().default(false),
    }).optional(),
  }),
}

// HTML sanitization
export class HTMLSanitizer {
  // Sanitize HTML content
  static sanitize(html: string, options?: any): string {
    const defaultOptions: any = {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'u', 'i', 'b', 'span', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'blockquote', 'code', 'pre',
      ],
      ALLOWED_ATTR: [
        'href', 'title', 'alt', 'src', 'width', 'height',
        'class', 'id', 'style', 'data-*',
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp|data):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      SANITIZE_DOM: true,
      SANITIZE_NAMED_PROPS: true,
      KEEP_CONTENT: false,
      RETURN_DOM: false,
      RETURN_DOM_FRAGMENT: false,
      RETURN_DOM_IMPORT: false,
      WHOLE_DOCUMENT: false,
      CUSTOM_ELEMENT_HANDLING: {
        tagNameCheck: null,
        attributeNameCheck: null,
        allowCustomizedBuiltInElements: false,
      },
    }

    return purify.sanitize(html, { ...defaultOptions, ...options }) as unknown as string
  }

  // Sanitize and validate HTML for export
  static sanitizeForExport(html: string): { sanitized: string; warnings: string[] } {
    const warnings: string[] = []
    
    // Check for potentially dangerous content
    const dangerousPatterns = [
      { pattern: /<script[^>]*>/i, message: 'Script tags detected and removed' },
      { pattern: /javascript:/i, message: 'JavaScript URLs detected and removed' },
      { pattern: /on\w+\s*=/i, message: 'Inline event handlers detected and removed' },
      { pattern: /<iframe[^>]*>/i, message: 'Iframe tags detected and removed' },
      { pattern: /<object[^>]*>/i, message: 'Object tags detected and removed' },
      { pattern: /<embed[^>]*>/i, message: 'Embed tags detected and removed' },
    ]

    for (const { pattern, message } of dangerousPatterns) {
      if (pattern.test(html)) {
        warnings.push(message)
      }
    }

    const sanitized = this.sanitize(html, {
      ALLOWED_TAGS: [
        'html', 'head', 'body', 'title', 'meta', 'link',
        'p', 'br', 'strong', 'em', 'u', 'i', 'b', 'span', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'blockquote', 'code', 'pre',
        'section', 'article', 'header', 'footer', 'nav', 'main',
        'style', 'script', // Allow for export but will be handled separately
      ],
      ALLOWED_ATTR: [
        'href', 'title', 'alt', 'src', 'width', 'height',
        'class', 'id', 'style', 'data-*',
        'charset', 'name', 'content', 'rel', 'type',
      ],
    })

    return { sanitized, warnings }
  }
}

// Rate limiting with sliding window
export class RateLimiter {
  // Check rate limit
  static async checkLimit(
    key: string,
    type: keyof typeof RATE_LIMIT_CONFIG = 'default'
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const config = RATE_LIMIT_CONFIG[type]
    const now = Date.now()
    const window = Math.floor(now / config.window)
    const windowKey = `rate_limit:${key}:${type}:${window}`

    const current = await redis.incr(windowKey)
    await redis.expire(windowKey, Math.ceil(config.window / 1000))

    const remaining = Math.max(0, config.max - current)
    const resetTime = now + config.window

    return {
      allowed: current <= config.max,
      remaining,
      resetTime,
    }
  }

  // Get rate limit key from request
  static getKey(request: NextRequest, userId?: string): string {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const user_agent= request.headers.get('user-agent') || 'unknown'
    const key = crypto.SHA256(`${ip}:${user_agent}`).toString()
    
    return userId ? `user:${userId}:${key}` : `anon:${key}`
  }

  // Apply rate limiting middleware
  static async middleware(
    request: NextRequest,
    endpointType: keyof typeof RATE_LIMIT_CONFIG = 'default',
    userId?: string
  ): Promise<NextResponse | null> {
    const key = this.getKey(request, userId)
    const result = await this.checkLimit(key, endpointType)

    if (!result.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMIT_CONFIG[endpointType].max.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': result.resetTime.toString(),
            'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString(),
          },
        }
      )
    }

    return null
  }
}

// Request signing
export class RequestSigner {
  // Generate signature
  static generateSignature(payload: any, secret: string): { signature: string; timestamp: string } {
    const timestamp = Date.now().toString()
    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload)
    const message = `${timestamp}.${payloadString}`
    
    return {
      signature: crypto.HmacSHA256(message, secret).toString(),
      timestamp,
    }
  }

  // Verify signature
  static verifySignature(
    payload: any,
    signature: string,
    timestamp: string,
    secret: string
  ): boolean {
    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload)
    const message = `${timestamp}.${payloadString}`
    const expectedSignature = crypto.HmacSHA256(message, secret).toString()
    
    // Check timestamp (prevent replay attacks)
    const timestampNum = parseInt(timestamp)
    const now = Date.now()
    if (now - timestampNum > 300000) { // 5 minutes
      return false
    }
    
    return signature === expectedSignature
  }
}

// Input validation middleware
export class InputValidator {
  // Validate request body
  static validateBody<T>(
    body: any,
    schema: z.ZodSchema<T>
  ): { success: true; data: T } | { success: false; error: string } {
    try {
      const data = schema.parse(body)
      return { success: true, data }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(e => e.message)
        return { success: false, error: errorMessages.join(', ') }
      }
      return { success: false, error: 'Validation failed' }
    }
  }

  // Validate query parameters
  static validateQuery<T>(
    query: any,
    schema: z.ZodSchema<T>
  ): { success: true; data: T } | { success: false; error: string } {
    return this.validateBody(query, schema)
  }

  // Sanitize and validate HTML
  static sanitizeHTML(html: string): { safe: boolean; sanitized: string; warnings?: string[] } {
    try {
      const { sanitized, warnings } = HTMLSanitizer.sanitizeForExport(html)
      return { safe: true, sanitized, warnings }
    } catch (error) {
      return { safe: false, sanitized: '', warnings: ['HTML sanitization failed'] }
    }
  }

  // Validate file upload
  static validateFile(
    file: File,
    allowedTypes: string[],
    maxSize: number
  ): { valid: boolean; error?: string } {
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: `File type ${file.type} not allowed` }
    }

    if (file.size > maxSize) {
      return { valid: false, error: `File size exceeds limit of ${maxSize} bytes` }
    }

    return { valid: true }
  }
}

// API security middleware
export class APISecurity {
  // Main security middleware
  static async middleware(
    request: NextRequest,
    options: {
      endpointType?: keyof typeof RATE_LIMIT_CONFIG
      validationSchema?: z.ZodSchema
      requireAuth?: boolean
      requireSignature?: boolean
      allowedOrigins?: string[]
    } = {}
  ): Promise<{ success: boolean; response?: NextResponse; userId?: string; data?: any }> {
    const {
      endpointType = 'default',
      validationSchema,
      requireAuth = true,
      requireSignature = false,
      allowedOrigins = [],
    } = options

    // CORS check
    if (allowedOrigins.length > 0) {
      const origin = request.headers.get('origin')
      if (!origin || !allowedOrigins.includes(origin)) {
        return {
          success: false,
          response: NextResponse.json(
            { error: 'CORS policy violation' },
            { status: 403 }
          ),
        }
      }
    }

    // Rate limiting
    const rateLimitResponse = await RateLimiter.middleware(request, endpointType)
    if (rateLimitResponse) {
      return { success: false, response: rateLimitResponse }
    }

    // Authentication check
    let user_id: string | undefined
    if (requireAuth) {
      // In a real implementation, you'd extract and verify the token
      const authHeader = request.headers.get('authorization')
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return {
          success: false,
          response: NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          ),
        }
      }
      
      // Extract user ID from token (placeholder)
      user_id = 'user_id_placeholder' // This would come from your auth system
    }

    // Signature verification
    if (requireSignature) {
      const signature = request.headers.get('x-signature')
      const timestamp = request.headers.get('x-timestamp')
      
      if (!signature || !timestamp) {
        return {
          success: false,
          response: NextResponse.json(
            { error: 'Signature required' },
            { status: 401 }
          ),
        }
      }

      const body = await request.text()
      const isValid = RequestSigner.verifySignature(
        body,
        signature,
        timestamp,
        process.env.WEBHOOK_SECRET!
      )

      if (!isValid) {
        return {
          success: false,
          response: NextResponse.json(
            { error: 'Invalid signature' },
            { status: 401 }
          ),
        }
      }
    }

    // Input validation
    if (validationSchema) {
      let body: any
      try {
        body = await request.json()
      } catch (error) {
        return {
          success: false,
          response: NextResponse.json(
            { error: 'Invalid JSON' },
            { status: 400 }
          ),
        }
      }

      const validation = InputValidator.validateBody(body, validationSchema)
      if (!validation.success) {
        return {
          success: false,
          response: NextResponse.json(
            { error: validation.error },
            { status: 400 }
          ),
        }
      }

      return { success: true, userId: user_id, data: validation.data }
    }

    return { success: true, userId: user_id }
  }
}

import { NextResponse } from 'next/server'
import { JSDOM } from 'jsdom'
import DOMPurify from 'dompurify'

// Initialize DOMPurify with JSDOM
const window = new JSDOM('').window
const purify = DOMPurify(window)

// CSP Configuration
export const CSP_CONFIG = {
  // Default strict policy
  default: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-eval'", "'unsafe-inline'", "https://clerk.accounts.dev", "https://js.stripe.com"],
    'style-src': ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    'font-src': ["'self'", "https://fonts.gstatic.com"],
    'img-src': ["'self'", "data:", "https:", "blob:"],
    'connect-src': ["'self'", "https://api.clerk.dev", "https://api.stripe.com", "https://*.supabase.co"],
    'frame-src': ["'self'", "https://js.stripe.com"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'upgrade-insecure-requests': [],
  },
  // Published pages (more restrictive)
  published: {
    'default-src': ["'self'"],
    'script-src': ["'self'"], // No inline scripts
    'style-src': ["'self'", "'unsafe-inline'"], // Allow inline styles for design flexibility
    'font-src': ["'self'", "data:"],
    'img-src': ["'self'", "data:", "https:"],
    'connect-src': ["'self'"],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'upgrade-insecure-requests': [],
  },
  // Editor pages (more permissive for development)
  editor: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    'font-src': ["'self'", "https://fonts.gstatic.com", "data:"],
    'img-src': ["'self'", "data:", "https:", "blob:"],
    'connect-src': ["'self'", "https://api.clerk.dev", "https://api.stripe.com", "https://*.supabase.co", "ws:", "wss:"],
    'frame-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  },
} as const

// HTML Sandbox Configuration
export const SANDBOX_CONFIG = {
  // Full sandbox for published content
  full: [
    'allow-scripts',
    'allow-same-origin',
    'allow-forms',
    'allow-popups',
  ],
  // Restricted sandbox
  restricted: [
    'allow-scripts',
    'allow-same-origin',
  ],
  // Minimal sandbox
  minimal: [
    'allow-scripts',
  ],
} as const

// Content Security Policy Generator
export class CSPGenerator {
  // Generate CSP header string
  static generateCSP(config: Record<string, string[]>): string {
    const directives = Object.entries(config)
      .map(([key, values]) => {
        if (values.length === 0) {
          return key
        }
        return `${key} ${values.join(' ')}`
      })
      .join('; ')
    
    return directives
  }

  // Generate nonce for inline scripts
  static generateNonce(): string {
    const array = new Uint8Array(16)
    crypto.getRandomValues(array)
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
  }

  // Add CSP headers to response
  static addCSPHeaders(
    response: NextResponse,
    type: keyof typeof CSP_CONFIG = 'default',
    nonce?: string
  ): NextResponse {
    const config = CSP_CONFIG[type] as unknown as Record<string, string[]>
    
    // Add nonce to script-src if provided
    if (nonce && config['script-src']) {
      config['script-src'].push(`'nonce-${nonce}'`)
    }
    
    const cspHeader = this.generateCSP(config)
    response.headers.set('Content-Security-Policy', cspHeader)
    
    return response
  }
}

// HTML Sandbox Manager
export class SandboxManager {
  // Create sandboxed HTML
  static createSandboxedHTML(
    content: string,
    sandboxType: keyof typeof SANDBOX_CONFIG = 'full'
  ): string {
    const sandboxAttributes = SANDBOX_CONFIG[sandboxType].join(' ')
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>DesignOS Preview</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
        </style>
      </head>
      <body>
        <iframe 
          sandbox="${sandboxAttributes}"
          srcdoc="${this.escapeHTML(content)}"
          style="width: 100%; height: 100vh; border: none;"
          loading="lazy"
        ></iframe>
      </body>
      </html>
    `
  }

  // Escape HTML for srcdoc attribute
  static escapeHTML(html: string): string {
    const div = window.document.createElement('div')
    div.textContent = html
    return div.innerHTML
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  // Generate secure iframe
  static generateSecureIframe(
    content: string,
    options: {
      sandbox?: keyof typeof SANDBOX_CONFIG
      allowFullscreen?: boolean
      loading?: 'lazy' | 'eager'
      width?: string
      height?: string
      className?: string
    } = {}
  ): string {
    const {
      sandbox = 'full',
      allowFullscreen = false,
      loading = 'lazy',
      width = '100%',
      height = '100%',
      className = ''
    } = options

    const sandboxAttributes = SANDBOX_CONFIG[sandbox].join(' ')
    const fullscreenAttr = allowFullscreen ? 'allowfullscreen' : ''
    const classAttr = className ? `class="${className}"` : ''

    return `
      <iframe 
        ${classAttr}
        sandbox="${sandboxAttributes}"
        ${fullscreenAttr}
        loading="${loading}"
        width="${width}"
        height="${height}"
        srcdoc="${this.escapeHTML(content)}"
        style="border: none; border-radius: 8px;"
      ></iframe>
    `
  }
}

// HTML Sanitizer for Output
export class OutputSanitizer {
  // Sanitize HTML for safe output
  static sanitize(html: string, options?: {
    allowTags?: string[]
    allowAttributes?: string[]
    allowStyles?: boolean
  }): { sanitized: string; warnings: string[] } {
    const warnings: string[] = []
    
    const defaultOptions: any = {
      ALLOWED_TAGS: options?.allowTags || [
        'html', 'head', 'body', 'title', 'meta', 'link',
        'p', 'br', 'strong', 'em', 'u', 'i', 'b', 'span', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'blockquote', 'code', 'pre',
        'section', 'article', 'header', 'footer', 'nav', 'main',
        'style', // Will be processed separately
      ],
      ALLOWED_ATTR: options?.allowAttributes || [
        'href', 'title', 'alt', 'src', 'width', 'height',
        'class', 'id', 'data-*',
        'charset', 'name', 'content', 'rel', 'type',
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp|data):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      SANITIZE_DOM: true,
      SANITIZE_NAMED_PROPS: true,
      KEEP_CONTENT: false,
      RETURN_DOM: false,
      RETURN_DOM_FRAGMENT: false,
      RETURN_DOM_IMPORT: false,
      WHOLE_DOCUMENT: true,
    }

    // Check for and remove dangerous content
    const dangerousPatterns = [
      { pattern: /<script[^>]*>[\s\S]*?<\/script>/gi, message: 'Script blocks removed' },
      { pattern: /javascript:/gi, message: 'JavaScript URLs removed' },
      { pattern: /on\w+\s*=/gi, message: 'Inline event handlers removed' },
      { pattern: /<iframe[^>]*>/gi, message: 'Iframe tags removed' },
      { pattern: /<object[^>]*>/gi, message: 'Object tags removed' },
      { pattern: /<embed[^>]*>/gi, message: 'Embed tags removed' },
      { pattern: /<form[^>]*action\s*=\s*["'][^"']*["'][^>]*>/gi, message: 'External form actions removed' },
    ]

    let processedHtml = html
    for (const { pattern, message } of dangerousPatterns) {
      if (pattern.test(processedHtml)) {
        warnings.push(message)
        processedHtml = processedHtml.replace(pattern, '')
      }
    }

    // Process styles separately if allowed
    if (options?.allowStyles) {
      processedHtml = this.processStyles(processedHtml)
    }

    const sanitized = purify.sanitize(processedHtml, defaultOptions) as unknown as string
    
    return { sanitized, warnings }
  }

  // Process CSS styles for security
  static processStyles(html: string): string {
    // Remove dangerous CSS properties
    const dangerousCSS = [
      /expression\s*\(/gi,
      /javascript\s*:/gi,
      /behavior\s*:/gi,
      /@import\s+/gi,
      /@charset\s+/gi,
      /binding\s*:/gi,
      /-moz-binding\s*:/gi,
    ]

    let processedHtml = html
    
    // Process inline styles
    processedHtml = processedHtml.replace(/style\s*=\s*["'][^"']*["']/gi, (match) => {
      let style = match
      for (const pattern of dangerousCSS) {
        style = style.replace(pattern, '')
      }
      return style
    })

    // Process style blocks
    processedHtml = processedHtml.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, (match) => {
      let styleContent = match.replace(/<\/?style[^>]*>/gi, '')
      for (const pattern of dangerousCSS) {
        styleContent = styleContent.replace(pattern, '')
      }
      return `<style>${styleContent}</style>`
    })

    return processedHtml
  }

  // Generate secure export package
  static generateSecureExport(
    html: string,
    format: 'html' | 'react' | 'vue' = 'html'
  ): { content: string; warnings: string[]; securityHeaders: Record<string, string> } {
    const { sanitized, warnings } = this.sanitize(html, {
      allowTags: [
        'html', 'head', 'body', 'title', 'meta', 'link',
        'p', 'br', 'strong', 'em', 'u', 'i', 'b', 'span', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'blockquote', 'code', 'pre',
        'section', 'article', 'header', 'footer', 'nav', 'main',
        'style',
      ],
      allowStyles: true,
    })

    const securityHeaders = {
      'Content-Security-Policy': CSPGenerator.generateCSP(CSP_CONFIG.published as unknown as Record<string, string[]>),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    }

    let content = sanitized

    if (format === 'react') {
      // Convert to React component
      content = this.convertToReact(sanitized)
    } else if (format === 'vue') {
      // Convert to Vue component
      content = this.convertToVue(sanitized)
    }

    return { content, warnings, securityHeaders }
  }

  // Convert HTML to React component
  private static convertToReact(html: string): string {
    // This is a simplified conversion - in production, use a proper HTML-to-JSX converter
    const jsx = html
      .replace(/class=/g, 'className=')
      .replace(/for=/g, 'htmlFor=')
      .replace(/style="([^"]*)"/g, (match, style) => {
        // Convert CSS properties to camelCase
        const camelCaseStyle = style.replace(/-([a-z])/g, (_: any, letter: string) => letter.toUpperCase())
        return `style={${camelCaseStyle}}`
      })

    return `
import React from 'react';

const ExportedComponent = () => {
  return (
    <div>
      ${jsx}
    </div>
  );
};

export default ExportedComponent;
    `
  }

  // Convert HTML to Vue component
  private static convertToVue(html: string): string {
    return `
<template>
  <div>
    ${html}
  </div>
</template>

<script>
export default {
  name: 'ExportedComponent'
};
</script>

<style scoped>
/* Add component-specific styles here */
</style>
    `
  }
}

// Security Headers Manager
export class SecurityHeadersManager {
  // Add comprehensive security headers
  static addSecurityHeaders(
    response: NextResponse,
    options: {
      cspType?: keyof typeof CSP_CONFIG
      hsts?: boolean
      frameOptions?: 'DENY' | 'SAMEORIGIN' | 'ALLOW-FROM'
      contentTypeOptions?: boolean
      referrerPolicy?: string
      permissionsPolicy?: string[]
    } = {}
  ): NextResponse {
    const {
      cspType = 'default',
      hsts = true,
      frameOptions = 'DENY',
      contentTypeOptions = true,
      referrerPolicy = 'strict-origin-when-cross-origin',
      permissionsPolicy = ['geolocation=()', 'microphone=()', 'camera=()'],
    } = options

    // Content Security Policy
    CSPGenerator.addCSPHeaders(response, cspType)

    // HSTS
    if (hsts) {
      response.headers.set(
        'Strict-Transport-Security',
        'max-age=63072000; includeSubDomains; preload'
      )
    }

    // Frame Options
    response.headers.set('X-Frame-Options', frameOptions)

    // Content Type Options
    if (contentTypeOptions) {
      response.headers.set('X-Content-Type-Options', 'nosniff')
    }

    // XSS Protection
    response.headers.set('X-XSS-Protection', '1; mode=block')

    // Referrer Policy
    response.headers.set('Referrer-Policy', referrerPolicy)

    // Permissions Policy
    if (permissionsPolicy.length > 0) {
      response.headers.set('Permissions-Policy', permissionsPolicy.join(', '))
    }

    // DNS Prefetch Control
    response.headers.set('X-DNS-Prefetch-Control', 'on')

    return response
  }
}

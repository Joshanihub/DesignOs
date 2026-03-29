import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Edge runtime configuration
export const runtime = 'edge'

// Cache configuration
const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=31536000, immutable',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

// Service Worker for offline support
const SERVICE_WORKER = `
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('designos-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/dashboard',
        '/ai-generator',
        '/projects',
        '/_next/static/css/app/layout.css',
        '/_next/static/chunks/webpack.js',
        '/_next/static/chunks/main-app.js',
      ])
    })
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request)
    })
  )
})
`

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Add security headers
  response.headers.set('X-DNS-Prefetch-Control', 'on')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin')
  
  // Add performance headers
  response.headers.set('Connection', 'keep-alive')
  
  // Handle service worker registration
  if (request.nextUrl.pathname === '/sw.js') {
    return new Response(SERVICE_WORKER, {
      headers: {
        'Content-Type': 'application/javascript',
        ...CACHE_HEADERS,
      },
    })
  }
  
  // Add PWA headers for manifest
  if (request.nextUrl.pathname === '/manifest.json') {
    response.headers.set('Cache-Control', 'public, max-age=86400')
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
    '/sw.js',
    '/manifest.json',
  ],
}

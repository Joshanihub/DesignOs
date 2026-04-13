/**
 * Consistent API Authentication Utilities
 * Provides standardized authentication patterns for all API routes
 */

import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/utils/supabase/server'
import { validateAccessToken } from './auth-utils'
import { RateLimitError } from '@/lib/errors'

export interface AuthenticatedUser {
  id: string
  uuid: string
  email: string
  name: string
  plan: string
}

export interface AuthResult {
  user: AuthenticatedUser | null
  error?: string
  statusCode?: number
}

/**
 * Authenticate API request using JWT token
 * Returns user object or error information
 */
export async function authenticateAPIRequest(request: NextRequest): Promise<AuthResult> {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    if (!token) {
      return {
        user: null,
        error: 'Unauthorized - No token provided',
        statusCode: 401
      }
    }

    // Validate JWT token
    const decoded = await validateAccessToken(token)

    // Get user from database using admin client
    const supabase = createAdminClient()
    
    const { data: user, error } = await supabase
      .from('users')
      .select('id, uuid, email, name, plan')
      .eq('uuid', decoded.user_id)
      .single()

    if (error || !user) {
      console.error('Database error fetching user:', error)
      return {
        user: null,
        error: 'User not found',
        statusCode: 404
      }
    }

    return { user: user as AuthenticatedUser }
  } catch (error) {
    console.error('Authentication error:', error)
    if (error instanceof Error && error.message === 'Invalid access token') {
      return {
        user: null,
        error: 'Invalid authentication token',
        statusCode: 401
      }
    }
    
    return {
      user: null,
      error: 'Authentication failed',
      statusCode: 500
    }
  }
}

/**
 * Higher-order function to wrap API handlers with authentication
 */
export function withAuth<T extends any[]>(
  handler: (request: NextRequest, user: AuthenticatedUser, ...args: T) => Promise<Response>,
  options: {
    requireAuth?: boolean
    rateLimitKey?: string
  } = {}
) {
  return async (request: NextRequest, ...args: T): Promise<Response> => {
    const { requireAuth = true, rateLimitKey } = options

    // Skip authentication if not required
    if (!requireAuth) {
      return handler(request, null as any, ...args)
    }

    // Authenticate request
    const authResult = await authenticateAPIRequest(request)
    
    if (!authResult.user) {
      return new Response(
        JSON.stringify({ error: authResult.error }),
        { 
          status: authResult.statusCode || 401,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    // Apply rate limiting if key provided
    if (rateLimitKey) {
      // Rate limiting logic can be added here
      console.log(`Rate limiting for key: ${rateLimitKey}`)
    }

    // Call the original handler with authenticated user
    return handler(request, authResult.user, ...args)
  }
}

/**
 * Standard error response helper
 */
export function createAPIResponse(
  data: any,
  status: number = 200,
  headers?: Record<string, string>
): Response {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    }
  )
}

/**
 * Standard error response helper
 */
export function createAPIError(
  error: string,
  status: number = 500,
  details?: any
): Response {
  return new Response(
    JSON.stringify({ error, ...(details && { details }) }),
    {
      status,
      headers: { 'Content-Type': 'application/json' }
    }
  )
}

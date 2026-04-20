/**
 * Unified Authentication for ALL API Routes
 * This is the ONLY authentication method that should be used
 * Ensures consistent behavior across all endpoints
 */

import { NextRequest } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'
import { validateAccessToken } from './auth-utils'

export interface AuthenticatedUser {
  id: string
  uuid: string
  email: string
  name: string
  plan: string
  hasCompletedOnboarding: boolean
}

/**
 * UNIFIED AUTHENTICATION - Use this for ALL API routes
 * Same logic as /api/auth/me but returns user object
 */
export async function getAuthenticatedUser(request: NextRequest): Promise<{ user: AuthenticatedUser | null; error?: string; statusCode?: number }> {
  try {
    // Get token from Authorization header or cookie (same as /api/auth/me)
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    if (!token) {
      return {
        user: null,
        error: 'No authentication token provided',
        statusCode: 401
      }
    }

    // Validate token (same as /api/auth/me)
    const decoded = await validateAccessToken(token)

    // Get user from database using admin client (same as /api/auth/me)
    const supabase = createAdminClient()
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        email,
        name,
        plan,
        hascompletedonboarding,
        emailverified,
        aigenerationsused,
        aigenerationslimit,
        authprovider,
        createdat,
        updatedat
      `)
      .eq('uuid', decoded.user_id)
      .single()

    if (userError || !user) {
      console.error('Database error in unified auth:', userError)
      return {
        user: null,
        error: 'User not found',
        statusCode: 404
      }
    }

    // Normalize user data (same as /api/auth/me) - no hardcoded fallbacks
    const normalizedUser: AuthenticatedUser = {
      id: user.id,
      uuid: user.uuid,
      email: user.email,
      name: user.name,
      plan: user.plan,
      hasCompletedOnboarding: user.hascompletedonboarding
    }

    return { user: normalizedUser }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[Unified Auth] Authentication failed: ${errorMessage}`, {
      error,
      timestamp: new Date().toISOString()
    })
    
    return {
      user: null,
      error: errorMessage === 'Invalid access token' ? 'Session expired or invalid' : 'Authentication failed',
      statusCode: 401
    }
  }
}

/**
 * Middleware to protect API routes
 * Automatically handles authentication and returns error response if needed
 */
export function withAuth(handler: (request: NextRequest, context: { user: AuthenticatedUser }) => Promise<Response>) {
  return async (request: NextRequest): Promise<Response> => {
    const auth = await getAuthenticatedUser(request)
    
    if (!auth.user) {
      return new Response(
        JSON.stringify({ error: auth.error || 'Authentication failed' }), 
        { 
          status: auth.statusCode || 401,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    return handler(request, { user: auth.user })
  }
}

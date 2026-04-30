/**
 * Unified Authentication for ALL API Routes
 * This is the ONLY authentication method that should be used
 * Ensures consistent behavior across all endpoints
 */

import { NextRequest } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'
import { validateAccessTokenEdge } from './edge-auth'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export interface AuthenticatedUser {
  id: string
  uuid: string
  email: string
  name: string
  plan: string
  hasCompletedOnboarding: boolean
  publicMetadata?: {
    emailNotifications?: boolean
    projectUpdates?: boolean
    marketingEmails?: boolean
    darkMode?: boolean
    compactMode?: boolean
    plan?: string
    aiGenerationsUsed?: number
    aiGenerationsLimit?: number | string
    onboardingCompleted?: boolean
    [key: string]: any
  }
}

/**
 * UNIFIED AUTHENTICATION - Use this for ALL API routes
 * Same logic as /api/auth/me but returns user object
 * Includes automatic token refresh for expired tokens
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

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('[Unified Auth] Missing Supabase environment variables')
      return {
        user: null,
        error: 'Authentication configuration error',
        statusCode: 500
      }
    }

    // Try to validate token
    let decoded
    try {
      decoded = await validateAccessTokenEdge(token)
    } catch (validationError) {
      // Token is expired or invalid, try to refresh
      console.log('[Unified Auth] Token validation failed, attempting refresh:', validationError instanceof Error ? validationError.message : String(validationError))
      
      const refreshed = await attemptTokenRefresh(request)
      if (refreshed) {
        // Try to get the new token from the refresh response
        try {
          const refreshUrl = new URL('/api/auth/refresh', request.url)
          const refreshResponse = await fetch(refreshUrl.toString(), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Cookie': request.headers.get('cookie') || ''
            },
            credentials: 'include'
          })
          
          if (refreshResponse.ok) {
            const contentType = refreshResponse.headers.get('content-type')
            if (contentType && contentType.includes('application/json')) {
              const refreshData = await refreshResponse.json()
              console.log('[Unified Auth] Successfully refreshed token')
              
              if (refreshData.user) {
                const normalizedUser = {
                  id: refreshData.user.id,
                  uuid: refreshData.user.uuid || refreshData.user.id,
                  email: refreshData.user.email,
                  name: refreshData.user.name,
                  plan: refreshData.user.plan,
                  hasCompletedOnboarding: refreshData.user.hascompletedonboarding || refreshData.user.emailverified || false
                }
                return { user: normalizedUser }
              }
            } else {
              console.warn('[Unified Auth] Refresh response is not JSON:', contentType)
            }
          }
        } catch (refreshError) {
          console.log('[Unified Auth] Failed to get refresh response:', refreshError instanceof Error ? refreshError.message : String(refreshError))
        }
        
        return {
          user: null,
          error: 'Token refresh failed',
          statusCode: 401
        }
      } else {
        return {
          user: null,
          error: 'Session expired. Please sign in again.',
          statusCode: 401
        }
      }
    }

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
        ai_generations_used,
        ai_generations_limit,
        authprovider,
        created_at,
        updated_at
      `)
      .or(`id.eq.${decoded.user_id},uuid.eq.${decoded.user_id}`)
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
export function withAuth(
  handler: (request: NextRequest, context: { user: AuthenticatedUser, params: any }) => Promise<Response>
) {
  return async (request: NextRequest, nextContext: any): Promise<Response> => {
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

    return handler(request, { user: auth.user, params: nextContext?.params })
  }
}

/**
 * Attempt to refresh the access token using refresh token
 */
async function attemptTokenRefresh(request: NextRequest): Promise<boolean> {
  try {
    // Get refresh token from cookie
    const refreshToken = request.cookies.get('refresh-token')?.value
    
    if (!refreshToken) {
      console.log('[Unified Auth] No refresh token available')
      return false
    }

    // Call refresh endpoint
    const refreshUrl = new URL('/api/auth/refresh', request.url)
    const response = await fetch(refreshUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': request.headers.get('cookie') || ''
      },
      credentials: 'include'
    })

    if (response.ok) {
      console.log('[Unified Auth] Token refresh successful')
      return true
    } else {
      console.log('[Unified Auth] Token refresh failed:', response.status)
      return false
    }
  } catch (error) {
    console.error('[Unified Auth] Token refresh error:', error)
    return false
  }
}

/**
 * Enhanced withAuth wrapper that includes automatic token refresh
 */
export function withAuthRefresh(
  handler: (request: NextRequest, context: { user: AuthenticatedUser, params: any }) => Promise<Response>
) {
  return async (request: NextRequest, nextContext?: any): Promise<Response> => {
    const auth = await getAuthenticatedUser(request)
    
    if (!auth.user) {
      // Return a more user-friendly error message
      const errorResponse = {
        error: auth.error || 'Authentication failed',
        requiresReauth: auth.statusCode === 401,
        message: auth.statusCode === 401 
          ? 'Your session has expired. Please refresh the page and sign in again.'
          : auth.error
      }
      
      return new Response(
        JSON.stringify(errorResponse), 
        { 
          status: auth.statusCode || 401,
          headers: { 
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate'
          }
        }
      )
    }

    return handler(request, { user: auth.user, params: nextContext?.params })
  }
}

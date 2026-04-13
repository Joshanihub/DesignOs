import { NextRequest } from 'next/server'
import { validateAccessToken } from './auth-utils'

export interface ServerAuthState {
  isAuthenticated: boolean
  userId?: string
  email?: string
  error?: string
}

/**
 * Get authentication state on the server side
 * This helps prevent hydration mismatches by detecting auth state server-side
 */
export async function getServerAuthState(request?: NextRequest): Promise<ServerAuthState> {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request?.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request?.cookies.get('auth-token')?.value

    if (!token) {
      return { isAuthenticated: false }
    }

    // Validate token
    const decoded = await validateAccessToken(token)
    
    return {
      isAuthenticated: true,
      userId: decoded.user_id,
      email: decoded.email
    }
  } catch (error) {
    return { 
      isAuthenticated: false,
      error: 'Invalid authentication token'
    }
  }
}

/**
 * Check if user is authenticated for API routes
 */
export async function requireAuth(request: NextRequest): Promise<{ userId: string; email: string }> {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '') || 
                request.cookies.get('auth-token')?.value

  if (!token) {
    throw new Error('Authentication required')
  }

  try {
    const decoded = await validateAccessToken(token)
    return {
      userId: decoded.user_id,
      email: decoded.email
    }
  } catch (error) {
    throw new Error('Invalid authentication token')
  }
}

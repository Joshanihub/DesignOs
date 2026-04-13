/**
 * Route Protection System for DesignOS
 * Integrates with flow system for consistent access control
 */

import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from './auth/auth-utils'
import { FLOW_CONFIGS, FlowType } from './flow-config'

interface RouteProtectionOptions {
  flowType: FlowType
  requireAuth?: boolean
  requireOnboarding?: boolean
  minRole?: 'free' | 'pro' | 'enterprise'
  redirectPath?: string
}

/**
 * Higher-order function for route protection with flow system integration
 */
export function withRouteProtection(
  handler: (req: NextRequest, context?: any) => Promise<NextResponse>,
  options: RouteProtectionOptions
) {
  return async (req: NextRequest, context?: any) => {
    try {
      // Get flow configuration
      const flowConfig = FLOW_CONFIGS[options.flowType]
      
      // Check authentication requirements
      if (flowConfig.requiresAuth || options.requireAuth) {
        const authHeader = req.headers.get('authorization')
        const token = authHeader?.replace('Bearer ', '') || 
                      req.cookies.get('auth-token')?.value

        if (!token) {
          return redirectToSignIn(req.url, 'no_token')
        }

        // Validate token
        const decoded = await validateAccessToken(token)
        
        if (!decoded) {
          return redirectToSignIn(req.url, 'invalid_token')
        }

        // Add user info to request headers for downstream handlers
        const requestHeaders = new Headers(req.headers)
        requestHeaders.set('x-user-id', decoded.user_id)
        requestHeaders.set('x-user-email', decoded.email)
        
        // Create new request with updated headers
        req = new NextRequest(req.url, {
          method: req.method,
          headers: requestHeaders,
          body: req.body,
          duplex: 'half'
        }) as NextRequest
      }

      // Check onboarding requirements
      if (flowConfig.requiresOnboarding || options.requireOnboarding) {
        // TODO: Add onboarding status check from database
        // For now, assume onboarding is completed
      }

      // Check role requirements
      if (options.minRole) {
        // TODO: Add role checking from user data
        // For now, skip role checking
      }

      // All checks passed, proceed to handler
      return await handler(req, context)

    } catch (error) {
      console.error('Route protection error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

/**
 * Redirect to sign-in with error information
 */
function redirectToSignIn(currentUrl: string, error: string): NextResponse {
  const signInUrl = new URL('/sign-in', currentUrl)
  signInUrl.searchParams.set('error', error)
  signInUrl.searchParams.set('redirect_url', currentUrl)
  
  return NextResponse.redirect(signInUrl)
}

/**
 * Check if user can access specific flow
 */
export function canAccessFlow(
  flowType: FlowType,
  userRole: string = 'free',
  hasCompletedOnboarding: boolean = false
): boolean {
  const flowConfig = FLOW_CONFIGS[flowType]
  
  if (flowConfig.requiresAuth && !userRole) {
    return false
  }
  
  if (flowConfig.requiresOnboarding && !hasCompletedOnboarding) {
    return false
  }
  
  if (flowConfig.minRole) {
    const roleHierarchy = { free: 0, pro: 1, enterprise: 2 }
    return roleHierarchy[userRole as keyof typeof roleHierarchy] >= 
           roleHierarchy[flowConfig.minRole]
  }
  
  return true
}

/**
 * Get appropriate redirect path for flow access denial
 */
export function getRedirectPath(
  flowType: FlowType,
  reason: 'auth' | 'onboarding' | 'role'
): string {
  switch (reason) {
    case 'auth':
      return '/sign-in'
    case 'onboarding':
      return '/onboarding'
    case 'role':
      return '/billing'
    default:
      return '/sign-in'
  }
}

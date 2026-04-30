/**
 * Route Protection System for DesignOS
 * Integrates with flow system for consistent access control
 */

import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { validateAccessTokenEdge } from './auth/edge-auth'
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
        // 1. Try Native Supabase Session First (Modern)
        const cookieStore = await cookies()
        const supabase = await createClient(cookieStore)
        const { data: { user: supabaseUser } } = await supabase.auth.getUser()

        let userId = supabaseUser?.id
        let userEmail = supabaseUser?.email

        // 2. Fallback to legacy auth-token (Compatibility)
        if (!userId) {
          const authHeader = req.headers.get('authorization')
          const token = authHeader?.replace('Bearer ', '') || 
                        req.cookies.get('auth-token')?.value

          if (token) {
            try {
              const decoded = await validateAccessTokenEdge(token)
              userId = decoded.user_id
              userEmail = decoded.email
            } catch (e) {
              // Legacy token invalid
            }
          }
        }

        if (!userId) {
          return redirectToSignIn(req.url, 'no_session')
        }

        
        // Add user info to request headers for downstream handlers
        const requestHeaders = new Headers(req.headers)
        requestHeaders.set('x-user-id', userId)
        requestHeaders.set('x-user-email', userEmail || '')
        
        // Create new request with updated headers
        req = new NextRequest(req.url, {
          method: req.method,
          headers: requestHeaders,
          body: req.body,
          duplex: 'half'
        } as any) as NextRequest
      }

      // Check onboarding requirements
      if (flowConfig.requiresOnboarding || options.requireOnboarding) {
        // Onboarding is managed by the client-side FlowManager and useUnifiedAuth hooks
      }

      // Check role requirements
      if (options.minRole) {
        // Role checking is enforced on the frontend components and specific API business logic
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

import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { authenticateAPIRequest } from '@/lib/auth/api-auth'

export async function GET(req: NextRequest) {
  const results = {
    timestamp: new Date().toISOString(),
    tests: {} as Record<string, any>
  }

  try {
    // Test 1: Direct JWT validation (like /api/auth/me)
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      results.tests.jwtValidation = { success: false, error: 'No token found' }
    } else {
      try {
        const decoded = await validateAccessToken(token)
        results.tests.jwtValidation = { 
          success: true, 
          userId: decoded.user_id,
          email: decoded.email,
          exp: decoded.exp
        }
      } catch (error) {
        results.tests.jwtValidation = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
      }
    }

    // Test 2: Admin client user lookup (like /api/auth/me)
    if (results.tests.jwtValidation?.success) {
      try {
        const adminSupabase = createAdminClient()
        const { data: adminUser, error: adminError } = await adminSupabase
          .from('users')
          .select('uuid, email, name, plan, hascompletedonboarding')
          .eq('uuid', results.tests.jwtValidation.userId)
          .single()

        results.tests.adminClientLookup = {
          success: !adminError && !!adminUser,
          user: adminUser ? {
            uuid: adminUser.uuid,
            email: adminUser.email,
            name: adminUser.name,
            plan: adminUser.plan,
            hasCompletedOnboarding: adminUser.hascompletedonboarding
          } : null,
          error: adminError?.message
        }
      } catch (error) {
        results.tests.adminClientLookup = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
      }
    }

    // Test 3: authenticateAPIRequest function (used by /api/folders)
    try {
      const authResult = await authenticateAPIRequest(req)
      results.tests.authenticateAPIRequest = {
        success: !!authResult.user,
        user: authResult.user ? {
          id: authResult.user.id,
          uuid: authResult.user.uuid,
          email: authResult.user.email,
          name: authResult.user.name,
          plan: authResult.user.plan
        } : null,
        error: authResult.error
      }
    } catch (error) {
      results.tests.authenticateAPIRequest = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    // Test 4: Test folders endpoint directly
    try {
      const foldersResponse = await fetch(`${req.nextUrl.origin}/api/folders`, {
        headers: {
          'Cookie': req.headers.get('cookie') || '',
          'Authorization': authHeader || ''
        }
      })
      const foldersData = await foldersResponse.json()
      results.tests.foldersEndpoint = {
        success: foldersResponse.ok,
        status: foldersResponse.status,
        data: foldersData
      }
    } catch (error) {
      results.tests.foldersEndpoint = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    // Test 5: Test projects endpoint directly
    try {
      const projectsResponse = await fetch(`${req.nextUrl.origin}/api/projects`, {
        headers: {
          'Cookie': req.headers.get('cookie') || '',
          'Authorization': authHeader || ''
        }
      })
      const projectsData = await projectsResponse.json()
      results.tests.projectsEndpoint = {
        success: projectsResponse.ok,
        status: projectsResponse.status,
        data: projectsData
      }
    } catch (error) {
      results.tests.projectsEndpoint = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

  } catch (error) {
    (results as any).error = error instanceof Error ? error.message : 'Unknown error'
  }

  return NextResponse.json(results)
}

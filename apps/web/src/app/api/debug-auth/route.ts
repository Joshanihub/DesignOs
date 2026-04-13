import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'

export async function GET(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    // Step 1: Validate JWT token
    const decoded = await validateAccessToken(token)
    console.log('=== JWT Debug ===')
    console.log('Decoded token:', decoded)

    // Step 2: Test admin client lookup (like /api/auth/me)
    const adminSupabase = createAdminClient()
    const { data: adminUser, error: adminError } = await adminSupabase
      .from('users')
      .select('id, uuid, email, name, plan, hascompletedonboarding')
      .eq('uuid', decoded.user_id)
      .single()

    console.log('=== Admin Client Debug ===')
    console.log('Looking for UUID:', decoded.user_id)
    console.log('Admin user result:', adminUser)
    console.log('Admin error:', adminError)

    // Step 3: Test what users exist
    const { data: allUsers, error: allUsersError } = await adminSupabase
      .from('users')
      .select('uuid, email')
      .limit(5)

    console.log('=== All Users Debug ===')
    console.log('All users:', allUsers)
    console.log('All users error:', allUsersError)

    return NextResponse.json({
      success: true,
      jwt: {
        valid: true,
        userId: decoded.user_id,
        email: decoded.email
      },
      adminUser: adminUser,
      adminError: adminError?.message,
      allUsers: allUsers?.slice(0, 3), // Show first 3 users
      debug: {
        lookingForUuid: decoded.user_id,
        adminUserFound: !!adminUser,
        adminErrorCode: adminError?.code
      }
    })

  } catch (error) {
    console.error('Debug auth error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 401 })
  }
}

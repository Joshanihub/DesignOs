import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'

export async function GET(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    // Validate token
    const decoded = await validateAccessToken(token)
    
    // Test admin client lookup (like /api/auth/me)
    const adminSupabase = createAdminClient()
    const { data: adminUser, error: adminError } = await adminSupabase
      .from('users')
      .select('uuid, email, name')
      .eq('uuid', decoded.user_id)
      .single()

    return NextResponse.json({
      success: true,
      tokenValid: true,
      adminClientWorking: !adminError && !!adminUser,
      user: adminUser,
      adminError: adminError?.message
    })

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 401 })
  }
}

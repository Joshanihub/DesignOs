import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedUser } from '@/lib/auth/unified-auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(req)
    
    if (!auth.user) {
      return NextResponse.json({
        success: false,
        error: auth.error,
        statusCode: auth.statusCode
      }, { status: auth.statusCode || 401 })
    }

    return NextResponse.json({
      success: true,
      user: auth.user,
      userStructure: {
        hasId: !!auth.user.id,
        hasUuid: !!auth.user.uuid,
        hasEmail: !!auth.user.email,
        hasName: !!auth.user.name,
        hasPlan: !!auth.user.plan,
        hasCompletedOnboarding: !!auth.user.hasCompletedOnboarding,
        userKeys: Object.keys(auth.user),
        userType: typeof auth.user
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

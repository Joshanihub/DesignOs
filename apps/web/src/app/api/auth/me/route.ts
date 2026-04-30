import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedUser } from '@/lib/auth/unified-auth'

// Allow short-lived private caching so the browser de-duplicates
// concurrent in-flight requests during hydration (e.g. 5 seconds).
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    console.log('[API /auth/me] Using unified authentication')
    
    // Use unified authentication system
    const auth = await getAuthenticatedUser(req)
    
    if (!auth.user) {
      console.log('[API /auth/me] Authentication failed:', auth.error)
      return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: auth.statusCode || 401 })
    }

    console.log('[API /auth/me] User authenticated:', auth.user.id)
    
    // Return user data with caching headers
    return NextResponse.json({
      user: {
        ...auth.user,
        emailVerified: true // Default to true for authenticated users
      }
    }, {
      headers: {
        'Cache-Control': 'private, max-age=5, stale-while-revalidate=10'
      }
    })
    
  } catch (error) {
    console.error('[API /auth/me] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

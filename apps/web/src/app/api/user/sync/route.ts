import { NextRequest, NextResponse } from 'next/server'
// Using Supabase SSR framework
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// Database connection - skip during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL

const getSupabaseClient = async () => {
  if (isBuildTime) return null as any
  const cookieStore = await cookies()
  return createClient(cookieStore)
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Mock user data
    const authUser = {
      emailAddresses: [{ emailAddress: 'mock@example.com' }],
      firstName: 'Mock',
      lastName: 'User',
      imageUrl: null
    }

    if (!authUser) {
      return NextResponse.json({ error: 'User not found in the auth provider' }, { status: 404 })
    }

    // Check if user exists in our database
    const supabase = await getSupabaseClient()
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('uuid', userId)
      .single()

    if (existingUser) {
      // Update user with latest account data
      const { data: updatedUser } = await supabase
        .from('users')
        .update({
          email: authUser.emailAddresses[0]?.emailAddress || existingUser.email,
          name: `${authUser.firstName || ''} ${authUser.lastName || ''}`.trim() || existingUser.name,
          avatar: authUser.imageUrl || existingUser.avatar,
          updatedat: new Date().toISOString(),
        })
        .eq('uuid', userId)
        .select()
        .single()

      console.log(`✅ Updated existing user: ${updatedUser?.email}`)
      
      return NextResponse.json({
        message: 'User synchronized successfully',
        action: 'updated',
        user: {
          id: updatedUser?.id,
          uuid: updatedUser?.uuid,
          email: updatedUser?.email,
          name: updatedUser?.name,
          plan: updatedUser?.plan,
          aigenerationsused: updatedUser?.aigenerationsused,
          aigenerationslimit: updatedUser?.aigenerationslimit,
        }
      })
    } else {
      // Create new user in database with unlimited access
      const { data: newUser } = await supabase
        .from('users')
        .insert({
          uuid: userId,
          email: authUser.emailAddresses[0]?.emailAddress || '',
          name: `${authUser.firstName || ''} ${authUser.lastName || ''}`.trim() || 'User',
          avatar: authUser.imageUrl,
          plan: 'UNLIMITED',
          aigenerationsused: 0,
          aigenerationslimit: -1, // -1 indicates unlimited
        })
        .select()
        .single()

      console.log(`✅ Created new user: ${newUser?.email}`)

      return NextResponse.json({
        message: 'User created successfully',
        action: 'created',
        user: {
          id: newUser?.id,
          uuid: newUser?.uuid,
          email: newUser?.email,
          name: newUser?.name,
          plan: newUser?.plan,
          aigenerationsused: newUser?.aigenerationsused,
          aigenerationslimit: newUser?.aigenerationslimit,
        }
      })
    }
  } catch (error) {
    console.error('User synchronization error:', error)
    return NextResponse.json(
      { error: 'Failed to synchronize user', details: error },
      { status: 500 }
    )
  }
}

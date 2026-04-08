import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    if (process.env.NODE_ENV === 'production' || process.env.ENABLE_DEBUG_ROUTES !== 'true') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Create the user manually for testing
    const clerkId = 'user_3BPGPrQfZaiqvxY5ibV1sfPWkId'
    
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', clerkId)
      .single()

    if (existingUser) {
      return NextResponse.json({ 
        message: 'User already exists',
        user: existingUser
      })
    }

    // Create user in database
    const { data: newUser } = await supabase
      .from('users')
      .insert({
        clerk_id: clerkId,
        email: 'christine.shaw@example.com',
        name: 'Christine Shaw',
        plan: 'FREE',
        ai_generations_used: 0,
        ai_generations_limit: 10,
      })
      .select()
      .single()

    return NextResponse.json({ 
      message: 'User created successfully',
      user: newUser
    })
  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create user', details: error },
      { status: 500 }
    )
  }
}

import { NextResponse } from 'next/server'
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Test basic connection
    const { data: users, error } = await supabase
      .from('users')
      .select('count')
      .limit(1)

    if (error) {
      return NextResponse.json({
        status: 'error',
        message: 'Supabase connection failed',
        error: error.message
      }, { status: 500 })
    }

    return NextResponse.json({
      status: 'success',
      message: 'Supabase connection successful',
      data: {
        connected: true,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      message: 'Failed to initialize Supabase client',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

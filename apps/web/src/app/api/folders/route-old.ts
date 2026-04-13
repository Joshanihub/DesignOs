import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'

export const dynamic = 'force-dynamic'

const createFolderSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366f1'),
  parentId: z.string().uuid().optional()
})

async function getCurrentDbUser(userUuid: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data: user, error } = await supabase
    .from('users')
    .select('id, uuid, email, name, plan')
    .eq('uuid', userUuid)
    .single()
    
  if (error || !user) {
    throw new Error('User not found')
  }
  
  return user
}

// GET /api/folders - Get user folders
export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate token and get user UUID
    const decoded = await validateAccessToken(token)
    const user = await getCurrentDbUser(decoded.user_id)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get folders from database
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data: folders, error } = await supabase
      .from('folders')
      .select('*')
      .eq('user_id', user.id)
      .order('sortOrder', { ascending: true })
    
    if (error) {
      console.error('Database error fetching folders:', error)
      return NextResponse.json(
        { error: 'Failed to fetch folders' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      folders,
      featureAvailable: true
    })
  } catch (error) {
    console.error('Failed to fetch folders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch folders' },
      { status: 500 }
    )
  }
}

// POST /api/folders - Create folder
export async function POST(request: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate token and get user UUID
    const decoded = await validateAccessToken(token)
    const user = await getCurrentDbUser(decoded.user_id)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`folder_create:${user.id}:${clientIp}`, 'PROJECT_CREATE')

    const body = await request.json()
    const validatedData = createFolderSchema.parse(body)

    // Create folder in database
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const folderSlug = `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
    
    const { data: folder, error } = await supabase
      .from('folders')
      .insert({
        name: validatedData.name,
        color: validatedData.color,
        user_id: user.id,
        parentId: validatedData.parentId,
        slug: folderSlug,
        sortOrder: 0
      })
      .select()
      .single()
    
    if (error) {
      console.error('Database error creating folder:', error)
      return NextResponse.json(
        { error: 'Failed to create folder' },
        { status: 500 }
      )
    }

    return NextResponse.json(folder)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid folder data', details: error.flatten() },
        { status: 400 }
      )
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to create folder:', error)
    return NextResponse.json(
      { error: 'Failed to create folder' },
      { status: 500 }
    )
  }
}

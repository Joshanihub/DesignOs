import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'

export const dynamic = 'force-dynamic'

const createFolderSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366f1'),
  parentId: z.string().uuid().optional()
})

async function getCurrentDbUser(clerkUserId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkUserId)
    .single()
  
  return data
}

// GET /api/folders - Get user folders
export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Fetch folders from Supabase
    const { data: folders, error } = await supabase
      .from('folders')
      .select(`
        *,
        parent:parent_id(id, name),
        _count: {
          projects: { count: true },
          children: { count: true }
        }
      `)
      .eq('user_id', user.id)
      .is('parent_id', null)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch folders from database' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      folders: folders || [],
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
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    await rateLimit(`folder_create:${user.id}:${clientIp}`, 'PROJECT_CREATE')

    const body = await request.json()
    const validatedData = createFolderSchema.parse(body)

    // Create folder in Supabase
    const { data: folder, error } = await supabase
      .from('folders')
      .insert({
        name: validatedData.name,
        color: validatedData.color,
        parent_id: validatedData.parentId,
        user_id: user.id,
        slug: `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        sort_order: 0
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to create folder in database' },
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

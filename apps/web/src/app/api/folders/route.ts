import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { getAuthenticatedUser } from '@/lib/auth/unified-auth'
import { createAdminClient } from '@/utils/supabase/server'

const createFolderSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366f1'),
  parentId: z.string().uuid().optional()
})

export const dynamic = 'force-dynamic'

// GET /api/folders - Get user folders
export async function GET(request: NextRequest) {
  try {
    // Authenticate using unified method (same as /api/auth/me)
    const auth = await getAuthenticatedUser(request)
    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' }, 
        { status: auth.statusCode || 401 }
      )
    }

    // Get folders from database using admin client
    const supabase = createAdminClient()
    
    let { data: folders, error } = await supabase
      .from('folders')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('sort_order', { ascending: true })
    
    if (error) {
      console.error('Database error fetching folders:', error)
      
      // If user not found in database, return empty folders instead of error
      if (error.code === 'PGRST116' || error.message?.includes('user_id')) {
        return NextResponse.json({
          folders: [],
          featureAvailable: false // Folders feature not available for this user yet
        })
      }
      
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
    // Authenticate using unified method
    const auth = await getAuthenticatedUser(request)
    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' }, 
        { status: auth.statusCode || 401 }
      )
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`folder_create:${auth.user.id}:${clientIp}`, 'PROJECT_CREATE')

    const body = await request.json()
    const validatedData = createFolderSchema.parse(body)

    // Create folder in database using admin client
    const supabase = createAdminClient()
    
    const folderSlug = `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
    
    const { data: folder, error } = await supabase
      .from('folders')
      .insert({
        name: validatedData.name,
        color: validatedData.color,
        user_id: auth.user.id,
        parentId: validatedData.parentId,
        slug: folderSlug,
        sort_order: 0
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

    return NextResponse.json(folder, { status: 201 })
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

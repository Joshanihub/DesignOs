import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getClientIp, rateLimit, sanitizeQuery, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { getAuthenticatedUser } from '@/lib/auth/unified-auth'
import { createAdminClient } from '@/utils/supabase/server'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS', 'ANGULAR']).default('HTML'),
})

// GET /api/projects - Get user projects
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    validateInput(z.string().max(100), search)

    // Authenticate using unified method (same as /api/auth/me)
    const auth = await getAuthenticatedUser(request)
    if (!auth.user) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' }, 
        { status: auth.statusCode || 401 }
      )
    }

    // Get projects from database using admin client
    const supabase = createAdminClient()
    
    let query = supabase
      .from('projects')
      .select(`
        id,
        name,
        description,
        thumbnail,
        framework,
        is_published,
        created_at,
        updated_at
      `)
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false })

    // Apply search filter
    if (search) {
      query = query.ilike('name', `%${search}%`)
    }

    // Get total count for pagination
    const { count } = await supabase
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', auth.user.id)

    const { data: projects, error } = await query
      .range((page - 1) * limit, page * limit - 1)

    if (error) {
      console.error('Database error fetching projects:', error)
      return NextResponse.json(
        { error: 'Failed to fetch projects' }, 
        { status: 500 }
      )
    }

    const hasMore = (page * limit) < (count || 0)

    return NextResponse.json({
      projects: projects || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        hasMore
      }
    })
  } catch (error) {
    console.error('Failed to fetch projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' }, 
      { status: 500 }
    )
  }
}

// POST /api/projects - Create project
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
    await rateLimit(`project_create:${auth.user.id}:${clientIp}`, 'PROJECT_CREATE')

    const body = await request.json()
    const validatedData = createProjectSchema.parse(body)

    // Create project in database using admin client
    const supabase = createAdminClient()
    
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name: validatedData.name,
        description: validatedData.description,
        framework: validatedData.framework,
        user_id: auth.user.id,
        is_published: false,
        slug: `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
      })
      .select()
      .single()

    if (error) {
      console.error('Database error creating project:', error)
      return NextResponse.json(
        { error: 'Failed to create project' }, 
        { status: 500 }
      )
    }

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid project data', details: error.flatten() }, 
        { status: 400 }
      )
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' }, 
        { status: 429 }
      )
    }

    console.error('Failed to create project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' }, 
      { status: 500 }
    )
  }
}

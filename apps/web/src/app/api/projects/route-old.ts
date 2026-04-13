import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { getClientIp, rateLimit, sanitizeQuery, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS', 'ANGULAR']).default('HTML'),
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

// GET /api/projects - Get user projects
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

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    validateInput(z.string().max(100), search)

    // Get projects from database
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    let query = supabase
      .from('projects')
      .select(`
        id,
        name,
        description,
        framework,
        slug,
        sort_order,
        created_at,
        updated_at,
        versions:project_versions(count),
        comments:comments(count),
        ai_generations:ai_generations(count)
      `)
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
    
    // Apply search filter if provided
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }
    
    // Apply pagination
    const offset = (page - 1) * limit
    query = query.range(offset, offset + limit - 1)
    
    const { data: projects, error, count } = await query
    
    if (error) {
      console.error('Database error fetching projects:', error)
      return NextResponse.json(
        { error: 'Failed to fetch projects' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      projects: projects || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: 'Invalid search query' },
        { status: 400 }
      )
    }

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
    await rateLimit(`project_create:${user.id}:${clientIp}`, 'PROJECT_CREATE')

    const body = await request.json()
    const validatedData = createProjectSchema.parse(body)

    // Create project in database
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const projectSlug = `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
    
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name: validatedData.name,
        description: validatedData.description,
        framework: validatedData.framework,
        user_id: user.id,
        slug: projectSlug,
        sort_order: 0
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

    return NextResponse.json(project)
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

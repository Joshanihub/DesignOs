import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getAuthenticatedSupabaseClient } from '@/lib/supabase/clerk-supabase'

/**
 * GET /api/projects-hybrid - Example of hybrid Prisma + Supabase approach
 * This demonstrates how you can gradually migrate from Prisma to Supabase
 */
export async function GET(request: NextRequest) {
  try {
    // Clerk handles authentication (same as existing)
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const source = searchParams.get('source') || 'prisma' // 'prisma', 'supabase', or 'both'

    if (source === 'supabase') {
      // Use Supabase for data (new approach)
      const { supabase } = await getAuthenticatedSupabaseClient()
      
      const { data: projects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('clerk_id', userId)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Error fetching projects from Supabase:', error)
        return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
      }

      return NextResponse.json({
        source: 'supabase',
        projects,
      })
    } else if (source === 'both') {
      // Demonstrate accessing both systems during migration
      const { supabase } = await getAuthenticatedSupabaseClient()
      
      // Get from Supabase
      const { data: supabaseProjects, error: supabaseError } = await supabase
        .from('projects')
        .select('id, name, slug, updated_at')
        .eq('clerk_id', userId)

      // Get from Prisma (existing code)
      // const prismaProjects = await db.project.findMany({
      //   where: { user: { clerkId: userId } },
      //   select: { id: true, name: true, slug: true, updatedAt: true }
      // })

      return NextResponse.json({
        source: 'both',
        supabase: supabaseProjects || [],
        // prisma: prismaProjects || [],
        migration_status: 'supabase_ready'
      })
    } else {
      // Default to existing Prisma approach
      return NextResponse.json({
        source: 'prisma',
        message: 'Use existing Prisma-based API route',
        redirectTo: '/api/projects'
      })
    }
  } catch (error) {
    console.error('Error in GET /api/projects-hybrid:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/projects-hybrid - Create project using Supabase
 * Shows how to create the same data structure in Supabase
 */
export async function POST(request: NextRequest) {
  try {
    // Clerk handles authentication
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, description, framework = 'HTML', metadata } = body

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    // Generate unique slug
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')}-${Date.now()}`

    // Use Supabase for data
    const { supabase } = await getAuthenticatedSupabaseClient()
    
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        clerk_id: userId,
        name,
        slug,
        description,
        framework,
        metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating project in Supabase:', error)
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
    }

    return NextResponse.json({
      source: 'supabase',
      project,
    }, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/projects-hybrid:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

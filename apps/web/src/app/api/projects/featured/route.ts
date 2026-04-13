import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '../../../../utils/supabase/server'

interface DatabaseProject {
  id: string
  name: string
  description: string
  framework: string
  slug: string
  status: string
  updated_at: string
  thumbnail?: string
  featured?: boolean
  user_id?: string
}

// GET /api/projects/featured - Get featured projects from database
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient()
    
    // Get user ID from header if authenticated
    const userId = request.headers.get('x-user-id')
    
    let featuredProjects: any[] = []
    
    if (userId) {
      // User is authenticated - get their published projects
      const { data: userProjects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .limit(3)
      
      if (!error && userProjects) {
        featuredProjects = userProjects.map((project: DatabaseProject) => ({
          id: project.id,
          name: project.name,
          description: project.description,
          framework: project.framework,
          slug: project.slug,
          status: project.status,
          updated_at: project.updated_at,
          thumbnail: project.thumbnail || `/api/placeholder/thumbnail/${project.slug}`
        }))
      }
    }
    
    // If no user projects, get featured public projects
    if (featuredProjects.length === 0) {
      const { data: publicProjects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('status', 'published')
        .eq('featured', true)
        .order('updated_at', { ascending: false })
        .limit(3)
      
      if (!error && publicProjects) {
        featuredProjects = publicProjects.map((project: DatabaseProject) => ({
          id: project.id,
          name: project.name,
          description: project.description,
          framework: project.framework,
          slug: project.slug,
          status: project.status,
          updated_at: project.updated_at,
          thumbnail: project.thumbnail || `/api/placeholder/thumbnail/${project.slug}`
        }))
      }
    }

    return NextResponse.json({
      success: true,
      projects: featuredProjects,
      userAuthenticated: !!userId,
      hasUserProjects: userId && featuredProjects.length > 0
    })

  } catch (error) {
    console.error('Error fetching featured projects:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch featured projects',
      projects: []
    }, { status: 500 })
  }
}

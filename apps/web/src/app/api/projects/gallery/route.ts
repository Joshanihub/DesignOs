import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

interface DatabaseProject {
  id: string
  name: string
  description: string
  category?: string
  framework?: string
  slug: string
  status: string
  updated_at: string
  thumbnail?: string
  featured?: boolean
  user_id?: string
  tags?: string[]
}

// GET /api/projects/gallery - Get gallery items from database
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient()
    
    // Get user ID from header if authenticated
    const userId = request.headers.get('x-user-id')
    
    let galleryItems: any[] = []
    
    if (userId) {
      // User is authenticated - get their published projects
      const { data: userProjects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .limit(6)
      
      if (!error && userProjects) {
        galleryItems = userProjects.map((project: DatabaseProject, index: number) => ({
          id: project.id,
          name: project.name,
          category: project.category || 'DESIGN',
          description: project.description,
          gradient: project.thumbnail || `gallery-img-${(index % 6) + 1}`,
          tags: project.tags || [project.category?.toLowerCase() || 'design'],
          featured: project.featured || index < 3
        }))
      }
    }
    
    // If no user projects, get public gallery projects
    if (galleryItems.length === 0) {
      const { data: publicProjects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .limit(6)
      
      if (!error && publicProjects) {
        galleryItems = publicProjects.map((project: DatabaseProject, index: number) => ({
          id: project.id,
          name: project.name,
          category: project.category || 'DESIGN',
          description: project.description,
          gradient: project.thumbnail || `gallery-img-${(index % 6) + 1}`,
          tags: project.tags || [project.category?.toLowerCase() || 'design'],
          featured: project.featured || index < 3
        }))
      }
    }

    return NextResponse.json({
      success: true,
      projects: galleryItems,
      userAuthenticated: !!userId,
      hasUserProjects: userId && galleryItems.length > 0
    })

  } catch (error) {
    console.error('Error fetching gallery items:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch gallery items',
      projects: []
    }, { status: 500 })
  }
}

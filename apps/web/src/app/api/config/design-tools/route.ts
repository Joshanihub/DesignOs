import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '../../../../utils/supabase/server'

// GET /api/config/design-tools - Get design tools from database or config
export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Try to get design tools from database first
    let dbTools = null
    let error = null
    
    try {
      const result = await supabase
        .from('design_tools')
        .select('*')
        .eq('enabled', true)
        .order('order_index', { ascending: true })
      dbTools = result.data
      error = result.error
    } catch (dbError) {
      console.log('Design tools table not found, using fallback config')
      dbTools = null
      error = dbError
    }
    
    let designTools = []
    
    if (!error && dbTools && dbTools.length > 0) {
      // Use database values
      designTools = dbTools.map(tool => ({
        id: tool.id,
        title: tool.title,
        description: tool.description,
        icon: tool.icon,
        features: tool.features || [],
        link: tool.link,
        category: tool.category,
        enabled: tool.enabled
      }))
    } else {
      // Fallback to configuration-based tools
      designTools = [
        {
          id: 'ai-generation',
          title: 'AI Generation',
          description: 'Generate designs with advanced AI assistance',
          icon: '🤖',
          features: ['Text-to-design', 'Style transfer', 'Auto-layout', 'Color palette generation'],
          link: '/ai-generator',
          category: 'ai',
          enabled: true
        },
        {
          id: 'code-export',
          title: 'Code Export',
          description: 'Export your projects as clean, production-ready code',
          icon: '💻',
          features: ['React/Next.js', 'Vue/Nuxt', 'HTML/CSS', 'Component library'],
          link: '/ai-generator',
          category: 'export',
          enabled: true
        },
        {
          id: 'design-tools',
          title: 'Design Tools',
          description: 'Professional design and customization tools',
          icon: '🎨',
          features: ['Vector editor', 'Typography tools', 'Color manager', 'Asset library'],
          link: '/dashboard',
          category: 'design',
          enabled: true
        },
        {
          id: 'collaboration',
          title: 'Collaboration',
          description: 'Real-time collaboration with your team',
          icon: '👥',
          features: ['Live editing', 'Version control', 'Comments', 'Share links'],
          link: '/dashboard',
          category: 'collaboration',
          enabled: true
        }
      ]
    }

    return NextResponse.json({
      success: true,
      designTools
    })

  } catch (error) {
    console.error('Error fetching design tools:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch design tools',
      designTools: []
    }, { status: 500 })
  }
}

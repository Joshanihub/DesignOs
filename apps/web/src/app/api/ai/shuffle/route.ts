import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const SHUFFLE_PROMPTS = {
  LAYOUT: `Given the current HTML design, rearrange the layout structure while keeping the same content. 
  - Reorganize sections and grid structure
  - Maintain all existing content and functionality
  - Ensure responsive behavior is preserved
  - Keep the same color scheme and typography`,
  
  COLOR: `Given the current HTML design, generate a new harmonious color palette.
  - Create a cohesive color scheme with primary, secondary, and accent colors
  - Ensure WCAG accessibility (contrast ratios)
  - Apply colors consistently across elements`,
  
  TYPOGRAPHY: `Given the current HTML design, update the typography system.
  - Choose complementary font pairings
  - Establish clear typographic hierarchy
  - Ensure readability across all screen sizes
  - Maintain consistent spacing and line heights`,
  
  FULL: `Given the current HTML design, create a completely new variation.
  - Change layout, colors, and typography simultaneously
  - Maintain all content and functionality
  - Ensure the new design is cohesive and professional
  - Apply modern design principles`,
  
  SUBTLE: `Given the current HTML design, make minor improvements.
  - Keep 80% of the design unchanged
  - Focus on small details: spacing, shadows, micro-interactions
  - Slightly adjust colors or typography for better harmony
  - Enhance user experience through subtle refinements`
}

export async function POST(request: NextRequest) {
  try {
    // User info from custom JWT middleware
  const userId = request.headers.get('x-user-id')
  const userEmail = request.headers.get('x-user-email')
  
  if (!userId || !userEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const user = {
    id: userId,
    email: userEmail
  }
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { 
      projectId, 
      htmlContent, 
      mode = 'FULL',
      lockedSections = [] 
    } = await request.json()

    if (!projectId || !htmlContent) {
      return NextResponse.json({ 
        error: 'Project ID and HTML content are required' 
      }, { status: 400 })
    }

    // Get project from database
    const { data: project } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single()

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (project.userId !== user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const shufflePrompt = SHUFFLE_PROMPTS[mode as keyof typeof SHUFFLE_PROMPTS]
    const lockedSectionsText = lockedSections.length > 0 
      ? `\n\nLOCKED SECTIONS (do not modify these):\n${lockedSections.join('\n')}`
      : ''

    const enhancedPrompt = `${shufflePrompt}

CURRENT HTML:
${htmlContent}${lockedSectionsText}

Please return the shuffled HTML with the same structure but with the requested changes.
Ensure all functionality is preserved and the design remains professional and accessible.`

    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content: enhancedPrompt,
        },
      ],
    })

    const shuffledHtml = response.content[0]?.type === 'text' ? response.content[0].text : htmlContent

    // Save shuffle history
    await supabase
      .from('shuffle_history')
      .insert({
        project_id: projectId,
        mode: mode as any,
        result_snapshot: {
          html: shuffledHtml,
          timestamp: new Date().toISOString(),
          mode,
          lockedSections
        },
        was_kept: false, // User will decide later
      })

    return NextResponse.json({
      success: true,
      shuffledHtml,
      mode,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Shuffle Error:', error)
    return NextResponse.json(
      { error: 'Failed to shuffle design' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // User info from custom JWT middleware
  const userId = request.headers.get('x-user-id')
  const userEmail = request.headers.get('x-user-email')
  
  if (!userId || !userEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const user = {
    id: userId,
    email: userEmail
  }
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    if (!projectId) {
      return NextResponse.json({ 
        error: 'Project ID is required' 
      }, { status: 400 })
    }

    const { data: shuffleHistory } = await supabase
      .from('shuffle_history')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(20)

    return NextResponse.json({
      success: true,
      history: shuffleHistory
    })

  } catch (error) {
    console.error('Get Shuffle History Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch shuffle history' },
      { status: 500 }
    )
  }
}

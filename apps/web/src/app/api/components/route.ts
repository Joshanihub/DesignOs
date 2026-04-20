import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Create Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const framework = searchParams.get('framework')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '30')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('components')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    if (framework && framework !== 'all') {
      query = query.eq('framework', framework)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data: components, error } = await query

    if (error) {
      console.error('Components API error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch components' },
        { status: 500 }
      )
    }

    // Transform data to match expected format
    const transformedComponents = components?.map(component => ({
      id: component.id,
      name: component.name,
      description: component.description,
      category: component.category,
      props: component.component_props,
      preview: component.preview_url,
      code: component.component_code,
      framework: component.framework,
      tags: component.tags || [],
      isPro: component.is_premium || false,
      createdAt: component.created_at,
      updatedAt: component.updated_at,
      usageCount: component.usage_count || 0,
      rating: component.rating || 0,
    })) || []

    return NextResponse.json(transformedComponents)
  } catch (error) {
    console.error('Components API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, category, framework, props, code, tags, isPremium = false } = body

    // Validate required fields
    if (!name || !category || !framework || !code) {
      return NextResponse.json(
        { error: 'Missing required fields: name, category, framework, code' },
        { status: 400 }
      )
    }

    const { data: component, error } = await supabase
      .from('components')
      .insert({
        name,
        description,
        category,
        framework,
        component_props: props,
        component_code: code,
        tags,
        is_premium: isPremium,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error('Component creation error:', error)
      return NextResponse.json(
        { error: 'Failed to create component' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      id: component.id,
      name: component.name,
      description: component.description,
      category: component.category,
      framework: component.framework,
      props: component.component_props,
      code: component.component_code,
      tags: component.tags,
      isPro: component.is_premium,
      createdAt: component.created_at,
    })
  } catch (error) {
    console.error('Component creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

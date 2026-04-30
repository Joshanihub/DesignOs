import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const framework = searchParams.get('framework')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '30')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = SupabaseDB.db
      .from('components')
      .select('*')
      .eq('is_active', true);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    if (framework && framework !== 'all') {
      query = query.eq('framework', framework);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data: components, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(components);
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
    const { name, description, category, framework, props, code, tags, isPremium = false, previewUrl } = body

    if (!name || !category || !framework || !code) {
      return NextResponse.json(
        { error: 'Missing required fields: name, category, framework, code' },
        { status: 400 }
      )
    }

    const { data: component, error } = await SupabaseDB.db
      .from('components')
      .insert({
        name,
        description,
        category,
        framework,
        html_code: code, // Map componentCode to html_code
        tags,
        is_premium: isPremium,
        thumbnail: previewUrl, // Map previewUrl to thumbnail
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(component)
  } catch (error) {
    console.error('Component creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Missing component ID' }, { status: 400 })
    }

    const { error } = await SupabaseDB.db
      .from('components')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Component deletion error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = SupabaseDB.db
      .from('templates')
      .select('*')
      .eq('is_active', true);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data: templates, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json(templates);
  } catch (error) {
    console.error('Templates API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, category, tags, templateData, isPremium = false, thumbnailUrl } = body

    if (!name || !category || !templateData) {
      return NextResponse.json(
        { error: 'Missing required fields: name, category, templateData' },
        { status: 400 }
      )
    }

    const { data: template, error } = await SupabaseDB.db
      .from('templates')
      .insert({
        name,
        description,
        category,
        tags,
        template_data: templateData,
        is_premium: isPremium,
        thumbnail_url: thumbnailUrl,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(template)
  } catch (error) {
    console.error('Template creation error:', error)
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
      return NextResponse.json({ error: 'Missing template ID' }, { status: 400 })
    }

    const { error } = await SupabaseDB.db
      .from('templates')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Template deletion error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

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
    const type = searchParams.get('type')
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('assets')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (type && type !== 'all') {
      query = query.eq('asset_type', type)
    }

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data: assets, error } = await query

    if (error) {
      console.error('Assets API error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch assets' },
        { status: 500 }
      )
    }

    // Transform data to match expected format
    const transformedAssets = assets?.map(asset => ({
      id: asset.id,
      name: asset.name,
      type: asset.asset_type,
      url: asset.file_url,
      data: asset.asset_data,
      metadata: asset.metadata,
      tags: asset.tags || [],
      category: asset.category,
      fileSize: asset.file_size,
      mimeType: asset.mime_type,
      createdAt: asset.created_at,
      updatedAt: asset.updated_at,
      downloadCount: asset.download_count || 0,
    })) || []

    return NextResponse.json(transformedAssets)
  } catch (error) {
    console.error('Assets API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, category, tags, assetData, metadata } = body

    // Validate required fields
    if (!name || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: name, type' },
        { status: 400 }
      )
    }

    const { data: asset, error } = await supabase
      .from('assets')
      .insert({
        name,
        asset_type: type,
        category,
        tags,
        asset_data: assetData,
        metadata,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error('Asset creation error:', error)
      return NextResponse.json(
        { error: 'Failed to create asset' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      id: asset.id,
      name: asset.name,
      type: asset.asset_type,
      category: asset.category,
      tags: asset.tags,
      data: asset.asset_data,
      metadata: asset.metadata,
      createdAt: asset.created_at,
    })
  } catch (error) {
    console.error('Asset creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

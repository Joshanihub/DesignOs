import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'
import { requireAuth } from '@/lib/auth/server-auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req)
    const { id: projectId } = await params
    const body = await req.json()
    const { name, htmlContent, cssContent, componentTree, designTokens, thumbnail } = body

    // Verify project ownership
    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (fetchError || !project || project.user_id !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create version
    const { data: version, error: createError } = await SupabaseDB.db
      .from('project_versions')
      .insert({
        project_id: projectId,
        name: name || `Version ${new Date().toLocaleString()}`,
        html_content: htmlContent || project.html_content || '',
        css_content: cssContent || project.css_content,
        component_tree: componentTree || project.component_tree,
        design_tokens: designTokens || project.design_tokens,
        thumbnail: thumbnail || project.thumbnail,
        created_by_id: session.userId
      })
      .select()
      .single();

    if (createError) throw createError;

    return NextResponse.json(version)
  } catch (error) {
    console.error('Error saving version:', error)
    return NextResponse.json({ error: 'Failed to save version' }, { status: 500 })
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req)
    const { id: projectId } = await params

    const { data: versions, error: versionsError } = await SupabaseDB.db
      .from('project_versions')
      .select('*, creator:users(name, avatar)')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (versionsError) throw versionsError;

    return NextResponse.json(versions)
  } catch (error) {
    console.error('Error fetching versions:', error)
    return NextResponse.json({ error: 'Failed to fetch versions' }, { status: 500 })
  }
}

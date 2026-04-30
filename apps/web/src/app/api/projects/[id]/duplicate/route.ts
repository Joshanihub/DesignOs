import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const clientIp = getClientIp(request);
    await rateLimit(`project_duplicate:${userId}:${clientIp}`, 'API_DEFAULT');

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('*, screens:project_screens(*)')
      .eq('id', projectId)
      .single();

    if (fetchError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const { data: duplicateProject, error: createError } = await SupabaseDB.db
      .from('projects')
      .insert({
        name: `${project.name} (Copy)`,
        description: project.description,
        slug: `${project.slug}-copy-${Math.random().toString(36).substring(2, 6)}`,
        thumbnail: project.thumbnail,
        html_content: project.html_content,
        css_content: project.css_content,
        js_content: project.js_content,
        component_tree: project.component_tree,
        design_tokens: project.design_tokens,
        design_md: project.design_md,
        canvas_state: project.canvas_state,
        framework: project.framework,
        user_id: project.user_id,
      })
      .select()
      .single();

    if (createError) throw createError;

    // Create screens
    if (project.screens && project.screens.length > 0) {
      const { error: screensError } = await SupabaseDB.db
        .from('project_screens')
        .insert(project.screens.map((s: any) => ({
          project_id: duplicateProject.id,
          name: s.name,
          html_content: s.html_content,
          canvas_position: s.canvas_position,
          hotspots: s.hotspots,
          screen_order: s.screen_order
        })));
      
      if (screensError) throw screensError;
    }

    return NextResponse.json({ project: duplicateProject });
  } catch (error) {
    console.error('Project duplicate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

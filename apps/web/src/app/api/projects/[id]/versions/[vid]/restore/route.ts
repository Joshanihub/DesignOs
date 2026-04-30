import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, vid: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId, vid: versionId } = await params;

    const clientIp = getClientIp(request);
    await rateLimit(`project_version_restore:${userId}:${clientIp}`, 'API_DEFAULT');

    const { data: project, error: projectError } = await SupabaseDB.db
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (projectError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const { data: version, error: versionError } = await SupabaseDB.db
      .from('project_versions')
      .select('*')
      .eq('id', versionId)
      .single();

    if (versionError || !version || version.project_id !== projectId) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    // 1. Snapshot current state before restoring
    await SupabaseDB.db
      .from('project_versions')
      .insert({
        project_id: projectId,
        name: `Auto-save before restoring ${version.name}`,
        html_content: project.html_content || '',
        css_content: project.css_content,
        js_content: project.js_content,
        component_tree: project.component_tree,
        design_tokens: project.design_tokens,
        created_by_id: userId
      });

    // 2. Restore state from version
    const { data: updatedProject, error: updateError } = await SupabaseDB.db
      .from('projects')
      .update({
        html_content: version.html_content,
        css_content: version.css_content,
        js_content: version.js_content,
        component_tree: version.component_tree,
        design_tokens: version.design_tokens
      })
      .eq('id', projectId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, project: updatedProject });
  } catch (error) {
    console.error('Project version restore error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

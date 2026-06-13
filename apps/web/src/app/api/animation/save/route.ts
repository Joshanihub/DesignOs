import { NextRequest, NextResponse } from 'next/server';
import { createVersion, saveProject as saveLocalProject } from '../_store';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { withAuthRefresh, type AuthenticatedUser } from '@/lib/auth/unified-auth';

export const POST = withAuthRefresh(async (
  req: NextRequest,
  { user }: { user: AuthenticatedUser }
) => {
  try {
    const body = await req.json();
    const incomingProject = body?.project ?? body;
    const isExistingProject = incomingProject?.id && incomingProject.id !== 'default';
    const payload = {
      name: incomingProject?.name || 'Untitled Animation',
      framework: 'HTML',
      html_content: '<div data-designos-animation-project="true"></div>',
      canvas_state: incomingProject,
      metadata: {
        ...(incomingProject?.metadata || {}),
        type: 'animation-studio',
        designType: 'animation-studio',
      },
    };

    let project;

    if (isExistingProject) {
      const { data, error } = await SupabaseDB.db
        .from('projects')
        .update(payload)
        .eq('id', incomingProject.id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      project = data;
    } else {
      const slug = `${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 8)}`;
      const { data, error } = await SupabaseDB.db
        .from('projects')
        .insert({
          ...payload,
          slug,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      project = data;
    }

    const studioProject = {
      ...incomingProject,
      id: project.id,
      name: project.name,
    };

    saveLocalProject(studioProject);
    createVersion(project.id, studioProject, body?.note ?? 'Auto-save');
    return NextResponse.json({ success: true, project: studioProject, persistedProject: project });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
  }
})

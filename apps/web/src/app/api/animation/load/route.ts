import { NextRequest, NextResponse } from 'next/server';
import { getProject } from '../_store';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { withAuthRefresh, type AuthenticatedUser } from '@/lib/auth/unified-auth';

export const GET = withAuthRefresh(async (
  req: NextRequest,
  { user }: { user: AuthenticatedUser }
) => {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing project id' }, { status: 400 });
  }

  const localProject = getProject(id);
  if (localProject) {
    return NextResponse.json({ success: true, project: localProject });
  }

  const { data: project, error } = await SupabaseDB.db
    .from('projects')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ success: false, error: 'Failed to load project' }, { status: 500 });
  }

  if (!project) {
    return NextResponse.json({ success: true, project: null });
  }

  return NextResponse.json({ success: true, project: project.canvas_state || project });
})

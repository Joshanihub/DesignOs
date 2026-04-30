import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const UpdateScreenSchema = z.object({
  name: z.string().max(100).optional(),
  htmlContent: z.string().optional(),
  canvasPosition: z.any().optional(),
  hotspots: z.any().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, sid: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId, sid: screenId } = await params;

    const { data: project, error: projectError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single();

    if (projectError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = UpdateScreenSchema.parse(body);

    const updateData: any = {};
    if (validatedInput.name) updateData.name = validatedInput.name;
    if (validatedInput.htmlContent) updateData.html_content = validatedInput.htmlContent;
    if (validatedInput.canvasPosition) updateData.canvas_position = validatedInput.canvasPosition;
    if (validatedInput.hotspots) updateData.hotspots = validatedInput.hotspots;

    const { data: screen, error } = await SupabaseDB.db
      .from('project_screens')
      .update(updateData)
      .eq('id', screenId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ screen });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Update screen error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, sid: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId, sid: screenId } = await params;

    const { data: project, error: projectError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single();

    if (projectError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const { error: deleteError } = await SupabaseDB.db
      .from('project_screens')
      .delete()
      .eq('id', screenId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete screen error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

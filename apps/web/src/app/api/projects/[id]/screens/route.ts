import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const CreateScreenSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  htmlContent: z.string().optional(),
  canvasPosition: z.any().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const { data: project, error: projectError } = await SupabaseDB.db
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (projectError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const { data: screens, error: screensError } = await SupabaseDB.db
      .from('project_screens')
      .select('*')
      .eq('project_id', projectId)
      .order('screen_order', { ascending: true });

    if (screensError) throw screensError;

    return NextResponse.json({ screens, project });
  } catch (error) {
    console.error('get screens error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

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
    await rateLimit(`project_screen_create:${userId}:${clientIp}`, 'API_DEFAULT');

    const { data: project, error: projectError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single();

    if (projectError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = CreateScreenSchema.parse(body);

    const { data: maxOrderScreen } = await SupabaseDB.db
      .from('project_screens')
      .select('screen_order')
      .eq('project_id', projectId)
      .order('screen_order', { ascending: false })
      .limit(1)
      .single();

    const newOrder = maxOrderScreen ? maxOrderScreen.screen_order + 1 : 0;

    const { data: screen, error: createError } = await SupabaseDB.db
      .from('project_screens')
      .insert({
        project_id: projectId,
        name: validatedInput.name,
        html_content: validatedInput.htmlContent,
        canvas_position: validatedInput.canvasPosition,
        screen_order: newOrder
      })
      .select()
      .single();

    if (createError) throw createError;

    return NextResponse.json({ screen }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Create screen error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

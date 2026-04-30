import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

const UpdateProjectSchema = z.object({
  name: z.string().max(100).optional(),
  description: z.string().optional(),
  htmlContent: z.string().optional(),
  cssContent: z.string().optional(),
  jsContent: z.string().optional(),
  componentTree: z.any().optional(),
  designTokens: z.any().optional(),
  designMd: z.string().optional(),
  canvasState: z.any().optional()
});

export const GET = withAuthRefresh(async (
  request: NextRequest,
  { user, params }: { user: AuthenticatedUser, params: { id: string } }
) => {
  const userId = user.id;
  const { id } = await params;

  try {
    // Use explicit FK hint to avoid PGRST201 ambiguous relationship error
    const { data: project, error } = await SupabaseDB.db
      .from('projects')
      .select('*, versions:project_versions!project_versions_project_id_fkey(*)')
      .eq('id', id)
      .eq('user_id', userId)
      .order('created_at', { foreignTable: 'project_versions', ascending: false })
      .limit(1, { foreignTable: 'project_versions' })
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    if (!project) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error('Project get error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

export const PATCH = withAuthRefresh(async (
  request: NextRequest,
  { user, params }: { user: AuthenticatedUser, params: { id: string } }
) => {
  const userId = user.id;
  const { id } = await params;

  try {
    const body = await request.json();
    const validatedInput = UpdateProjectSchema.parse(body);

    const { data: updated, error } = await SupabaseDB.db
      .from('projects')
      .update({
        name: validatedInput.name,
        description: validatedInput.description,
        html_content: validatedInput.htmlContent,
        css_content: validatedInput.cssContent,
        js_content: validatedInput.jsContent,
        component_tree: validatedInput.componentTree,
        design_tokens: validatedInput.designTokens,
        design_md: validatedInput.designMd,
        canvas_state: validatedInput.canvasState,
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    // Log the activity
    await SupabaseDB.db.from('audit_logs').insert({
      user_id: userId,
      action: 'UPDATE_PROJECT',
      resource_type: 'PROJECT',
      resource_id: id,
      details: { 
        name: updated.name,
        change: validatedInput.canvasState ? 'Modified Canvas' : 'Updated Settings'
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Project update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

export const PUT = PATCH;

export const DELETE = withAuthRefresh(async (
  request: NextRequest,
  { user, params }: { user: AuthenticatedUser, params: { id: string } }
) => {
  const userId = user.id;
  const { id } = await params;

  try {
    // Log before delete while we still have project info (or just log the ID)
    await SupabaseDB.db.from('audit_logs').insert({
      user_id: userId,
      action: 'DELETE_PROJECT',
      resource_type: 'PROJECT',
      resource_id: id,
      details: { id },
    });

    const { error: deleteError } = await SupabaseDB.db
      .from('projects')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Project delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

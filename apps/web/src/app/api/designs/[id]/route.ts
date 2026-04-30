import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper';

export const DELETE = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const id = req.url.split('/').pop();
    if (!id) return createErrorResponse('Missing ID', 400);

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', id)
      .single();

    if (fetchError || !project) return createErrorResponse('Design not found', 404);
    if (project.user_id !== context.user.id) return createErrorResponse('Unauthorized', 401);

    const { error: deleteError } = await SupabaseDB.db
      .from('projects')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return createSuccessResponse(null, 'Design deleted successfully');
  } catch (error) {
    console.error('Error deleting design:', error);
    return createErrorResponse('Failed to delete design', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

export const PUT = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const id = req.url.split('/').pop();
    if (!id) return createErrorResponse('Missing ID', 400);

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('user_id, metadata')
      .eq('id', id)
      .single();

    if (fetchError || !project) return createErrorResponse('Design not found', 404);
    if (project.user_id !== context.user.id) return createErrorResponse('Unauthorized', 401);

    const body = await req.json();

    const { data: updated, error: updateError } = await SupabaseDB.db
      .from('projects')
      .update({
        name: body.name,
        html_content: body.html,
        framework: body.framework,
        metadata: {
          ...(project.metadata as any || {}),
          ...body
        }
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    return createSuccessResponse({ project: updated }, 'Design updated successfully');
  } catch (error) {
    console.error('Error updating design:', error);
    return createErrorResponse('Failed to update design', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

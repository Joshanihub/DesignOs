import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';
import { getProjectAssets } from '@/lib/project-assets';

const UpdateProjectSchema = z.object({
  name: z.string().max(100).optional(),
  description: z.string().optional(),
  htmlContent: z.string().optional(),
  cssContent: z.string().optional(),
  jsContent: z.string().optional(),
  componentTree: z.any().optional(),
  designTokens: z.any().optional(),
  designMd: z.string().optional(),
  canvasState: z.any().optional(),
  thumbnail: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']).optional(),
  metadata: z.any().optional(),
  projectType: z.string().optional(),
  designType: z.string().optional(),
  tool: z.string().optional(),
  assets: z.array(z.any()).optional(),
  resources: z.array(z.any()).optional(),
  isArchived: z.boolean().optional(),
  isStarred: z.boolean().optional(),
  folderId: z.string().nullable().optional()
});

function serializeProject(project: any, assets: any[] = []) {
  const metadata = project?.metadata || {};
  const projectAssets = assets.length > 0 ? assets : metadata.assets || metadata.resources || [];

  return {
    ...project,
    htmlContent: project.htmlContent || project.html_content,
    cssContent: project.cssContent || project.css_content,
    jsContent: project.jsContent || project.js_content,
    componentTree: project.componentTree || project.component_tree,
    canvasState: project.canvasState || project.canvas_state,
    designTokens: project.designTokens || project.design_tokens,
    designMd: project.designMd || project.design_md,
    thumbnail: project.thumbnail || project.thumbnail_url || metadata.thumbnail,
    metadata,
    assets: projectAssets,
    resources: metadata.resources || projectAssets,
    type: project.type || metadata.type || metadata.projectType || metadata.designType,
    projectType: project.projectType || metadata.projectType || metadata.type,
    designType: project.designType || metadata.designType || metadata.type,
    tool: project.tool || metadata.tool || metadata.editor || metadata.type,
  };
}

function withoutUndefined<T extends Record<string, any>>(value: T) {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));
}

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

    const assets = await getProjectAssets(id);

    return NextResponse.json(serializeProject(project, assets));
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
    const { data: existing, error: existingError } = await SupabaseDB.db
      .from('projects')
      .select('metadata')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (existingError) throw existingError;

    const metadata = validatedInput.metadata
      ? {
          ...(existing?.metadata || {}),
          ...validatedInput.metadata,
          ...(validatedInput.projectType ? { projectType: validatedInput.projectType } : {}),
          ...(validatedInput.designType ? { designType: validatedInput.designType } : {}),
          ...(validatedInput.tool ? { tool: validatedInput.tool } : {}),
          ...(validatedInput.assets ? { assets: validatedInput.assets } : {}),
          ...(validatedInput.resources ? { resources: validatedInput.resources } : {}),
        }
      : (validatedInput.projectType || validatedInput.designType || validatedInput.tool || validatedInput.assets || validatedInput.resources)
        ? {
            ...(existing?.metadata || {}),
            ...(validatedInput.projectType ? { projectType: validatedInput.projectType } : {}),
            ...(validatedInput.designType ? { designType: validatedInput.designType } : {}),
            ...(validatedInput.tool ? { tool: validatedInput.tool } : {}),
            ...(validatedInput.assets ? { assets: validatedInput.assets } : {}),
            ...(validatedInput.resources ? { resources: validatedInput.resources } : {}),
          }
        : undefined;

    const { data: updated, error } = await SupabaseDB.db
      .from('projects')
      .update(withoutUndefined({
        name: validatedInput.name,
        description: validatedInput.description,
        html_content: validatedInput.htmlContent,
        css_content: validatedInput.cssContent,
        js_content: validatedInput.jsContent,
        component_tree: validatedInput.componentTree,
        design_tokens: validatedInput.designTokens,
        design_md: validatedInput.designMd,
        canvas_state: validatedInput.canvasState,
        thumbnail: validatedInput.thumbnail,
        framework: validatedInput.framework,
        metadata,
        is_archived: validatedInput.isArchived,
        is_starred: validatedInput.isStarred,
        folder_id: validatedInput.folderId,
      }))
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

    const assets = await getProjectAssets(id);

    return NextResponse.json(serializeProject(updated, assets));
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

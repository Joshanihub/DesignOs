import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';
import { getAssetsByProject } from '@/lib/project-assets';

const CreateProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']).default('HTML'),
  htmlContent: z.string().optional(),
  componentTree: z.any().optional(),
  canvasState: z.any().optional(),
  metadata: z.any().optional(),
  projectType: z.string().optional(),
  designType: z.string().optional(),
  tool: z.string().optional(),
  assets: z.array(z.any()).optional(),
  resources: z.array(z.any()).optional(),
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

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const folderId = searchParams.get('folderId');

    try {
    const projects = await SupabaseDB.getProjects(userId);
    const assetsByProject = await getAssetsByProject(projects.map((project: any) => project.id));
    const serializedProjects = projects.map((project: any) => serializeProject(project, assetsByProject.get(project.id) || []));

    let nextOffset: number | null = null;
    if (serializedProjects.length > limit) {
      nextOffset = offset + limit;
      serializedProjects.pop(); // Remove the extra item used to check for next page
    }

    return NextResponse.json({
      projects: serializedProjects,
      nextOffset
    });
  } catch (error) {
    console.error(`[Projects API] Failed to list projects:`, error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    const body = await request.json();
    const validatedInput = CreateProjectSchema.parse(body);

    const slug = `${validatedInput.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 8)}`;
    const metadata = {
      ...(validatedInput.metadata || {}),
      ...(validatedInput.projectType ? { projectType: validatedInput.projectType } : {}),
      ...(validatedInput.designType ? { designType: validatedInput.designType } : {}),
      ...(validatedInput.tool ? { tool: validatedInput.tool } : {}),
      ...(validatedInput.assets ? { assets: validatedInput.assets } : {}),
      ...(validatedInput.resources ? { resources: validatedInput.resources } : {}),
    };

    const result = await SupabaseDB.createProject(userId, {
      name: validatedInput.name,
      description: validatedInput.description,
      framework: validatedInput.framework,
      slug,
      html_content: validatedInput.htmlContent || '<div style="background:var(--dark);min-height:100vh;"></div>',
      component_tree: validatedInput.componentTree,
      canvas_state: validatedInput.canvasState,
      metadata,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const project = serializeProject(result.data);

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error(`[Projects API] Failed to create project for user ${userId}:`, error);
    return NextResponse.json({ error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
});

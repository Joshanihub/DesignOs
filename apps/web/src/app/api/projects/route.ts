import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

const CreateProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']).default('HTML'),
  htmlContent: z.string().optional(),
  canvasState: z.any().optional(),
  metadata: z.any().optional(),
});

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const folderId = searchParams.get('folderId');

    try {
    const projects = await SupabaseDB.getProjects(userId); 

    let nextOffset: number | null = null;
    if (projects.length > limit) {
      nextOffset = offset + limit;
      projects.pop(); // Remove the extra item used to check for next page
    }

    return NextResponse.json({
      projects,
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

    const result = await SupabaseDB.createProject(userId, {
      name: validatedInput.name,
      description: validatedInput.description,
      framework: validatedInput.framework,
      slug,
      html_content: validatedInput.htmlContent || '<div style="background:var(--dark);min-height:100vh;"></div>',
      canvasState: validatedInput.canvasState,
      metadata: validatedInput.metadata,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const project = result.data;

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error(`[Projects API] Failed to create project for user ${userId}:`, error);
    return NextResponse.json({ error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
});

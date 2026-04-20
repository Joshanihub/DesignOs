import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const CreateProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'SVELTE']).default('HTML'),
});

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const cursor = searchParams.get('cursor');
    const folderId = searchParams.get('folderId');

    const projects = await prisma.project.findMany({
      where: {
        userId,
        // deletedAt: null // Assuming soft-delete, though schema currently doesn't have it
      },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { updatedAt: 'desc' }
    });

    let nextCursor: typeof cursor | undefined = undefined;
    if (projects.length > limit) {
      const nextItem = projects.pop();
      nextCursor = nextItem!.id;
    }

    return NextResponse.json({
      projects,
      nextCursor
    });
  } catch (error) {
    console.error('Projects list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`project_create:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const validatedInput = CreateProjectSchema.parse(body);

    const slug = `${validatedInput.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 8)}`;

    const project = await prisma.project.create({
      data: {
        name: validatedInput.name,
        description: validatedInput.description,
        framework: validatedInput.framework,
        slug,
        userId,
        htmlContent: '<div style="background:var(--dark);min-height:100vh;"></div>',
      }
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Project create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

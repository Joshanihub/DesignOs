import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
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

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const screens = await prisma.projectScreen.findMany({
      where: { projectId },
      orderBy: { screenOrder: 'asc' }
    });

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

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = CreateScreenSchema.parse(body);

    const maxOrderScreen = await prisma.projectScreen.findFirst({
      where: { projectId },
      orderBy: { screenOrder: 'desc' }
    });

    const newOrder = maxOrderScreen ? maxOrderScreen.screenOrder + 1 : 0;

    const screen = await prisma.projectScreen.create({
      data: {
        projectId,
        name: validatedInput.name,
        htmlContent: validatedInput.htmlContent,
        canvasPosition: validatedInput.canvasPosition,
        screenOrder: newOrder
      }
    });

    return NextResponse.json({ screen }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Create screen error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

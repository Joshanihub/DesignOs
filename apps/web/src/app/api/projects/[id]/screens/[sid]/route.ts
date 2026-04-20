import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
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

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = UpdateScreenSchema.parse(body);

    const screen = await prisma.projectScreen.update({
      where: { id: screenId },
      data: validatedInput
    });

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

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await prisma.projectScreen.delete({
      where: { id: screenId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete screen error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

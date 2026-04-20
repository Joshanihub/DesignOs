import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const ReorderScreensSchema = z.object({
  screenIds: z.array(z.string())
});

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
    await rateLimit(`project_screen_reorder:${userId}:${clientIp}`, 'API_DEFAULT');

    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = ReorderScreensSchema.parse(body);

    const updatePromises = validatedInput.screenIds.map((screenId, index) => 
      prisma.projectScreen.update({
        where: { id: screenId },
        data: { screenOrder: index }
      })
    );

    await prisma.$transaction(updatePromises);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Reorder screens error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

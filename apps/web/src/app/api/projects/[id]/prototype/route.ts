import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const PrototypeUpdateSchema = z.object({
  screens: z.array(z.object({
    id: z.string(),
    hotspots: z.any()
  }))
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
    
    // Auth & Rate Limiting
    const clientIp = getClientIp(request);
    await rateLimit(`prototype_update:${userId}:${clientIp}`, 'API_DEFAULT');

    // Verify Project Ownership
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = PrototypeUpdateSchema.parse(body);

    // Update screens
    const updatePromises = validatedInput.screens.map(screen => 
      prisma.projectScreen.update({
        where: { id: screen.id, projectId },
        data: { hotspots: screen.hotspots }
      })
    );

    await prisma.$transaction(updatePromises);

    // Generate Shareable Link (Just return current status for now)
    const shareableLink = `${process.env.NEXT_PUBLIC_APP_URL}/p/${project.slug}/prototype`;

    return NextResponse.json({ success: true, shareableLink });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.issues }, { status: 400 });
    }
    console.error('Prototype setup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { screens: { orderBy: { screenOrder: 'asc' } } }
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Check if password protected logic would go here if extending for public access, 
    // but this is mostly used inside the editor for now.

    const hotspotsByScreen = project.screens.map((s: any) => ({
      screenId: s.id,
      hotspots: s.hotspots || []
    }));

    return NextResponse.json({ hotspots: hotspotsByScreen });
  } catch (error) {
    console.error('Prototype load error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

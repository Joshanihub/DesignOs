import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';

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
    await rateLimit(`project_duplicate:${userId}:${clientIp}`, 'API_DEFAULT');

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { screens: true } // get screens too
    });

    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const duplicateProject = await prisma.project.create({
      data: {
        name: `${project.name} (Copy)`,
        description: project.description,
        slug: `${project.slug}-copy-${Math.random().toString(36).substring(2, 6)}`,
        thumbnail: project.thumbnail,
        htmlContent: project.htmlContent,
        cssContent: project.cssContent,
        jsContent: project.jsContent,
        componentTree: project.componentTree as any,
        designTokens: project.designTokens as any,
        designMd: project.designMd,
        canvasState: project.canvasState as any,
        framework: project.framework,
        userId: project.userId,
        screens: {
          create: project.screens.map((s: any) => ({
            name: s.name,
            htmlContent: s.htmlContent,
            canvasPosition: s.canvasPosition as any,
            hotspots: s.hotspots as any,
            screenOrder: s.screenOrder
          }))
        }
      }
    });

    return NextResponse.json({ project: duplicateProject });
  } catch (error) {
    console.error('Project duplicate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

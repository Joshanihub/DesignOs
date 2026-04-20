import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, vid: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId, vid: versionId } = await params;

    const clientIp = getClientIp(request);
    await rateLimit(`project_version_restore:${userId}:${clientIp}`, 'API_DEFAULT');

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const version = await prisma.projectVersion.findUnique({
      where: { id: versionId }
    });

    if (!version || version.projectId !== projectId) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    // 1. Snapshot current state before restoring
    await prisma.projectVersion.create({
      data: {
        projectId,
        name: `Auto-save before restoring ${version.name}`,
        htmlContent: project.htmlContent || '',
        cssContent: project.cssContent,
        jsContent: project.jsContent,
        componentTree: project.componentTree as any,
        designTokens: project.designTokens as any
      }
    });

    // 2. Restore state from version
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        htmlContent: version.htmlContent,
        cssContent: version.cssContent,
        jsContent: version.jsContent,
        componentTree: version.componentTree as any,
        designTokens: version.designTokens as any
      }
    });

    return NextResponse.json({ success: true, project: updatedProject });
  } catch (error) {
    console.error('Project version restore error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

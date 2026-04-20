import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const PublishSettingsSchema = z.object({
  slug: z.string().min(3).max(100).optional(),
  password: z.string().optional(),
  isPasswordProtected: z.boolean().optional(),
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
    await rateLimit(`project_publish:${userId}:${clientIp}`, 'API_DEFAULT');

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Default slug logic if not set
    const publishedSlug = project.publishedSlug || project.slug;

    // Optional settings from body
    let updateData: any = {
      isPublished: true,
      publishedAt: new Date(),
      publishedSlug,
    };

    try {
      const body = await request.json();
      const settings = PublishSettingsSchema.parse(body);
      if (settings.slug) updateData.publishedSlug = settings.slug;
      if (settings.password) updateData.publishPassword = settings.password;
      if (settings.isPasswordProtected !== undefined) updateData.isPasswordProtected = settings.isPasswordProtected;
    } catch(e) {
      // Ignored if no body provided
    }

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: updateData
    });

    return NextResponse.json({ 
      success: true, 
      publishedUrl: `${process.env.NEXT_PUBLIC_APP_URL}/p/${updated.publishedSlug}`
    });
  } catch (error) {
    console.error('Publish error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await prisma.project.update({
      where: { id: projectId },
      data: {
        isPublished: false,
        publishedAt: null
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unpublish error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = PublishSettingsSchema.parse(body);

    const updateData: any = {};
    if (validatedInput.slug) updateData.publishedSlug = validatedInput.slug;
    if (validatedInput.password !== undefined) updateData.publishPassword = validatedInput.password;
    if (validatedInput.isPasswordProtected !== undefined) updateData.isPasswordProtected = validatedInput.isPasswordProtected;

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: updateData
    });

    return NextResponse.json({ success: true, project: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Update publish settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

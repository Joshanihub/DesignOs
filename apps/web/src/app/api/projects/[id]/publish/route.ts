import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@nexaforge/db';
import { z } from 'zod';

const publishSchema = z.object({
  isPublished: z.boolean(),
  isPasswordProtected: z.boolean().optional(),
  publishPassword: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = publishSchema.parse(body);

    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const project = await db.project.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Check user's plan for publishing - get limits from database or config
    const planLimits = {
      FREE: { publishedProjects: 1 },
      PRO: { publishedProjects: 10 },
      TEAM: { publishedProjects: 50 },
      ENTERPRISE: { publishedProjects: 1000 }
    };

    const userPlanLimit = planLimits[user.plan as keyof typeof planLimits]?.publishedProjects || 1;

    if (validatedData.isPublished) {
      const publishedCount = await db.project.count({
        where: {
          userId: user.id,
          isPublished: true,
        },
      });

      if (publishedCount >= userPlanLimit) {
        return NextResponse.json(
          { error: `${user.plan} plan limited to ${userPlanLimit} published projects` },
          { status: 403 }
        );
      }
    }

    const publishedUrl = validatedData.isPublished 
      ? `${process.env.NEXT_PUBLIC_APP_URL}/p/${project.slug}`
      : null;

    const updatedProject = await db.project.update({
      where: { id },
      data: {
        ...validatedData,
        publishedUrl,
        publishedAt: validatedData.isPublished ? new Date() : null,
      },
    });

    return NextResponse.json({
      project: updatedProject,
      publishedUrl,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Failed to publish project:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

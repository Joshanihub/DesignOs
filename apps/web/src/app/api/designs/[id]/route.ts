import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper';

export const DELETE = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const id = req.url.split('/').pop();
    if (!id) return createErrorResponse('Missing ID', 400);

    const project = await prisma.project.findUnique({
      where: { id }
    });

    if (!project) return createErrorResponse('Design not found', 404);
    if (project.userId !== context.user.id) return createErrorResponse('Unauthorized', 401);

    await prisma.project.delete({
      where: { id }
    });

    return createSuccessResponse(null, 'Design deleted successfully');
  } catch (error) {
    console.error('Error deleting design:', error);
    return createErrorResponse('Failed to delete design', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

export const PUT = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const id = req.url.split('/').pop();
    if (!id) return createErrorResponse('Missing ID', 400);

    const project = await prisma.project.findUnique({
      where: { id }
    });

    if (!project) return createErrorResponse('Design not found', 404);
    if (project.userId !== context.user.id) return createErrorResponse('Unauthorized', 401);

    const body = await req.json();

    const updated = await prisma.project.update({
      where: { id },
      data: {
        name: body.name,
        htmlContent: body.html,
        framework: body.framework,
        metadata: {
          ...(project.metadata as any || {}),
          ...body
        }
      }
    });

    return createSuccessResponse({ project: updated }, 'Design updated successfully');
  } catch (error) {
    console.error('Error updating design:', error);
    return createErrorResponse('Failed to update design', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

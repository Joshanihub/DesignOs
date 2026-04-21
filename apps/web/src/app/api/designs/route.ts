import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper';
import { z } from 'zod';

const DesignSchema = z.object({
  name: z.string().min(1),
  prompt: z.string().optional(),
  html: z.string().optional(),
  mode: z.string().optional(),
  styles: z.array(z.string()).optional(),
  colorTheme: z.string().optional(),
  industry: z.string().optional(),
  framework: z.string().optional().default('HTML'),
});

export const GET = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const projects = await prisma.project.findMany({
      where: {
        userId: context.user.id,
      },
      take: limit,
      orderBy: { updatedAt: 'desc' },
    });

    // Map projects back to DesignData format expected by frontend
    const designs = projects.map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      html: p.htmlContent,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      framework: p.framework,
      ...(p.metadata as any || {})
    }));

    return createSuccessResponse({ designs });
  } catch (error) {
    console.error('Error fetching designs:', error);
    return createErrorResponse('Failed to load designs', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

export const POST = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401);
  }

  try {
    const body = await req.json();
    const validated = DesignSchema.parse(body);

    const slug = `${validated.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 8)}`;

    const project = await prisma.project.create({
      data: {
        name: validated.name,
        slug,
        userId: context.user.id,
        htmlContent: validated.html || '',
        framework: (validated.framework as any) || 'HTML',
        metadata: {
          prompt: validated.prompt,
          mode: validated.mode,
          styles: validated.styles,
          colorTheme: validated.colorTheme,
          industry: validated.industry,
        }
      }
    });

    return createSuccessResponse({ project }, 'Design saved successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse('Validation failed', 400, error.issues);
    }
    console.error('Error saving design:', error);
    return createErrorResponse('Failed to save design', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});

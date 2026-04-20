import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const ExportRequestSchema = z.object({
  projectId: z.string(),
  format: z.enum(['react', 'vue', 'html', 'pdf', 'png']),
  options: z.any().optional()
});

// Simple mock for export job processing for now since BullMQ requires a separate worker process
// that might not be running in development easily.
const mockJobDb = new Map<string, { status: string; url?: string; progress: number }>();

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`project_export:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const validatedInput = ExportRequestSchema.parse(body);

    const project = await prisma.project.findUnique({ where: { id: validatedInput.projectId } });
    if (!project || project.userId !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Queue job logic (Mocked)
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    mockJobDb.set(jobId, { status: 'processing', progress: 0 });

    // Simulate async job processing
    setTimeout(() => {
      mockJobDb.set(jobId, { 
        status: 'completed', 
        progress: 100,
        url: `${process.env.NEXT_PUBLIC_APP_URL}/mock-exports/${jobId}.${validatedInput.format}` 
      });
    }, 3000);

    return NextResponse.json({ jobId, status: 'queued' }, { status: 202 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Export request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    const job = mockJobDb.get(jobId);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error('Export status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

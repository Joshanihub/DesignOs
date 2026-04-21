import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';

const FolderSchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  parentId: z.string().uuid().nullable().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const folders = await prisma.folder.findMany({
      where: { userId },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { projects: true, children: true }
        }
      }
    });

    return NextResponse.json({ folders });
  } catch (error) {
    console.error('Folders GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`folder_create:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const validatedData = FolderSchema.parse(body);

    const slug = `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 6)}`;

    // Get max sort order
    const maxSort = await prisma.folder.aggregate({
      where: { userId, parentId: validatedData.parentId || null },
      _max: { sortOrder: true }
    });

    const folder = await prisma.folder.create({
      data: {
        name: validatedData.name,
        color: validatedData.color || '#3B82F6',
        parentId: validatedData.parentId || null,
        userId,
        slug,
        sortOrder: (maxSort._max.sortOrder || 0) + 1
      }
    });

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Folder create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

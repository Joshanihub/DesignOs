import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';

const ShortcutSchema = z.object({
  keyCombo: z.string().min(1),
  command: z.string().min(1),
  category: z.string().optional(),
  label: z.string().optional(),
});

const BatchShortcutsSchema = z.array(ShortcutSchema);

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const shortcuts = await prisma.keyboardShortcut.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ shortcuts });
  } catch (error) {
    console.error('Shortcuts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch shortcuts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`shortcuts:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const validatedData = ShortcutSchema.parse(body);

    const shortcut = await prisma.keyboardShortcut.upsert({
      where: {
        userId_keyCombo: {
          userId,
          keyCombo: validatedData.keyCombo,
        },
      },
      update: {
        command: validatedData.command,
        category: validatedData.category,
        label: validatedData.label,
      },
      create: {
        userId,
        ...validatedData,
      },
    });

    return NextResponse.json({ shortcut });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.issues }, { status: 400 });
    }
    console.error('Shortcut POST error:', error);
    return NextResponse.json({ error: 'Failed to save shortcut' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = BatchShortcutsSchema.parse(body);

    // Transaction to update all shortcuts
    const results = await prisma.$transaction(
      validatedData.map((s) =>
        prisma.keyboardShortcut.upsert({
          where: {
            userId_keyCombo: {
              userId,
              keyCombo: s.keyCombo,
            },
          },
          update: {
            command: s.command,
            category: s.category,
            label: s.label,
          },
          create: {
            userId,
            ...s,
          },
        })
      )
    );

    return NextResponse.json({ shortcuts: results });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.issues }, { status: 400 });
    }
    console.error('Shortcuts PUT error:', error);
    return NextResponse.json({ error: 'Failed to batch update shortcuts' }, { status: 500 });
  }
}

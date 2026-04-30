import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

const ShortcutSchema = z.object({
  keyCombo: z.string().min(1),
  command: z.string().min(1),
  category: z.string().optional(),
  label: z.string().optional(),
});

const BatchShortcutsSchema = z.array(ShortcutSchema);

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const shortcuts = await SupabaseDB.getUserShortcuts(userId);

    return NextResponse.json({ shortcuts });
  } catch (error) {
    console.error('Shortcuts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch shortcuts' }, { status: 500 });
  }
});

export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    const body = await request.json();
    const validatedData = ShortcutSchema.parse(body);

    const result = await SupabaseDB.updateUserShortcuts(userId, [validatedData]);
    
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.issues }, { status: 400 });
    }
    console.error('Shortcut POST error:', error);
    return NextResponse.json({ error: 'Failed to save shortcut' }, { status: 500 });
  }
});

export const PUT = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    const body = await request.json();
    const validatedData = BatchShortcutsSchema.parse(body);

    // Use SupabaseDB for batch update
    const result = await SupabaseDB.updateUserShortcuts(userId, validatedData);
    
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.issues }, { status: 400 });
    }
    console.error('Shortcuts PUT error:', error);
    return NextResponse.json({ error: 'Failed to batch update shortcuts' }, { status: 500 });
  }
});

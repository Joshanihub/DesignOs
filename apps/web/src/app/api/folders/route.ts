import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

const FolderSchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  parentId: z.string().uuid().nullable().optional(),
});

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    // Select only folders fields — no join to projects (no direct FK in schema)
    const { data: folders, error } = await SupabaseDB.db
      .from('folders')
      .select('id, name, color, parent_id, user_id, slug, sort_order, created_at, updated_at')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ folders });
  } catch (error) {
    console.error('Folders GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const body = await request.json();
    const validatedData = FolderSchema.parse(body);

    const slug = `${validatedData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 6)}`;

    // Get max sort order using Supabase
    const { data: lastFolder } = await SupabaseDB.db
      .from('folders')
      .select('sort_order')
      .eq('user_id', userId)
      .eq('parent_id', validatedData.parentId || null)
      .order('sort_order', { ascending: false })
      .limit(1)
      .single();

    const maxSort = lastFolder?.sort_order || 0;

    const { data: folder, error: createError } = await SupabaseDB.db
      .from('folders')
      .insert({
        name: validatedData.name,
        color: validatedData.color || '#3B82F6',
        parent_id: validatedData.parentId || null,
        user_id: userId,
        slug,
        sort_order: maxSort + 1,
      })
      .select()
      .single();

    if (createError) throw createError;

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Folder create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

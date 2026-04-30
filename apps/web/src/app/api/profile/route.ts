import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'

/**
 * GET /api/profile - Get current user's profile
 * Uses unified authentication with direct data access
 */
export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const { data: profile, error } = await SupabaseDB.db
      .from('users')
      .select('id, uuid, name, avatar, plan, createdat, updatedat')
      .eq('id', userId)
      .single();

    if (error || !profile) {
       return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error in GET /api/profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

export const PUT = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const body = await request.json();
    const { name, avatar_url, plan } = body;

    const result = await SupabaseDB.updateUserProfile(userId, {
      name: name !== undefined ? name : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const updatedUser = result.data;

    return NextResponse.json({ profile: updatedUser });
  } catch (error) {
    console.error('Error in PUT /api/profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

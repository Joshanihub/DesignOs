import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db';

export async function PUT(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json()
    const { name, avatar } = body

    if (!name && !avatar) {
      return NextResponse.json(
        { error: 'Nothing to update' },
        { status: 400 }
      )
    }

    const updateData: any = {};
    if (name) updateData.name = name.trim();
    if (avatar) updateData.avatar = avatar;

    const { data: user, error } = await SupabaseDB.db
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        uuid: user.uuid,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        emailVerified: user.emailverified,
        hasCompletedOnboarding: user.hascompletedonboarding,
        createdAt: user.createdat,
        updatedAt: user.updatedat
      }
    })

  } catch (error) {
    console.error('Update profile error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

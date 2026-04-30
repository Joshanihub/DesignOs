import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

/**
 * POST /api/user/onboarding
 * Completes the user onboarding process
 */
export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const body = await request.json();
    const { firstName, lastName, role, primaryGoal, aesthetic, colorPreference } = body;
    const fullName = `${firstName || ''} ${lastName || ''}`.trim();

    // Update user using Supabase framework
    const { data: updatedUser, error } = await SupabaseDB.db
      .from('users')
      .update({
        name: fullName,
        hascompletedonboarding: true,
        brandkit: {
          aesthetic,
          colorPreference,
          primaryGoal,
          role
        }
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    const response = NextResponse.json({ 
      success: true, 
      message: 'Onboarding completed successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        hasCompletedOnboarding: true
      }
    });

    // Set a long-lived shadow cookie to bypass broken DB triggers
    response.cookies.set('designos_onboarding_completed', 'true', {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
      httpOnly: false, // Accessible by client if needed
      sameSite: 'lax'
    });

    return response;
  } catch (error) {
    console.error('[ONBOARDING_API_ERROR]:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }, 
      { status: 500 }
    );
  }
});

/**
 * GET /api/user/onboarding
 * Checks if the current user has completed onboarding
 */
export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const { data: user, error } = await SupabaseDB.db
      .from('users')
      .select('hascompletedonboarding')
      .eq('id', userId)
      .single();

    if (error) throw error;

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      hasCompletedOnboarding: user.hascompletedonboarding 
    });
  } catch (error) {
    console.error('[ONBOARDING_GET_ERROR]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

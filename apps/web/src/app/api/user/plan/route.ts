import { NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';

export async function GET() {
  try {
    const supabase = createAdminClient();
    
    // Get the current user from auth
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user plan data from database
    const { data: userData, error: dbError } = await supabase
      .from('users')
      .select('plan, aiGenerationsUsed, aiGenerationsLimit')
      .eq('id', user.id)
      .single();

    if (dbError) {
      console.error('Error fetching user plan:', dbError);
      return NextResponse.json({ error: 'Failed to fetch user plan' }, { status: 500 });
    }

    return NextResponse.json({
      plan: userData?.plan || 'FREE',
      aiGenerationsUsed: userData?.aiGenerationsUsed || 0,
      aiGenerationsLimit: userData?.aiGenerationsLimit || 10,
    });
  } catch (error) {
    console.error('Error in /api/user/plan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

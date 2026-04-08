import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

// GET - Fetch user's plan information
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    const { data: user } = await supabase
      .from('users')
      .select('plan, ai_generations_used, ai_generations_limit')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      plan: user.plan,
      aiGenerationsUsed: user.ai_generations_used,
      aiGenerationsLimit: user.ai_generations_limit,
      remainingGenerations: user.ai_generations_limit - user.ai_generations_used,
      hasUnlimitedGenerations: user.plan !== 'FREE'
    });

  } catch (error) {
    console.error('Error fetching user plan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

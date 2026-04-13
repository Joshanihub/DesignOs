import { NextRequest, NextResponse } from 'next/server';
// Supabase server import removed - using database directly
import { cookies } from 'next/headers';
import { createAdminClient } from '@/utils/supabase/server';

// GET - Fetch user's plan information
export async function GET(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database using admin client
    const supabase = createAdminClient()
    
    const { data: user, error } = await supabase
      .from('users')
      .select('plan')
      .eq('id', userId)
      .single()
    
    if (error || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Get AI generations usage
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    currentMonthStart.setHours(0, 0, 0, 0)
    
    const { count: aiGenerationsUsed } = await supabase
      .from('ai_generations')
      .select('*', { count: 'exact', head: true})
      .eq('user_id', userId)
      .gte('created_at', currentMonthStart.toISOString())
    
    const planLimits = {
      FREE: 10,
      PRO: 100,
      ENTERPRISE: 1000
    }
    
    const aiGenerationsLimit = planLimits[user.plan as keyof typeof planLimits] || 10

    return NextResponse.json({
      plan: user.plan,
      aiGenerationsUsed: aiGenerationsUsed || 0,
      aiGenerationsLimit: aiGenerationsLimit,
      remainingGenerations: Math.max(0, aiGenerationsLimit - (aiGenerationsUsed || 0)),
      hasUnlimitedGenerations: user.plan === 'ENTERPRISE'
    });

  } catch (error) {
    console.error('Error fetching user plan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

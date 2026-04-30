import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { stripe } from '@/lib/stripe'; // Assume standard lib/stripe setup exists
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const { data: userData, error: userError } = await SupabaseDB.db
      .from('users')
      .select('stripe_subscription_id')
      .eq('id', userId)
      .single();

    if (userError) throw userError;
    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Default limits for FREE tier
    const limits = {
      projectCount: 3,
      aiGenerations: 50,
      exports: 10
    };

    // Current usage using Supabase framework
    const { count: projectCount } = await SupabaseDB.db
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    const firstOfMonth = new Date(new Date().setDate(1)).toISOString();
    const { count: aiGenerations } = await SupabaseDB.db
      .from('ai_generations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', firstOfMonth);

    let isPro = false;
    let subscription = null;

    if (userData.stripe_subscription_id && stripe) {
      subscription = await stripe.subscriptions.retrieve(userData.stripe_subscription_id);
      if (subscription.status === 'active' || subscription.status === 'trialing') {
        isPro = true;
        limits.projectCount = 1000; // Unlimited
        limits.aiGenerations = 1000;
        limits.exports = 1000;
      }
    }

    return NextResponse.json({
      plan: isPro ? 'PRO' : 'FREE',
      usage: {
        projects: projectCount,
        aiGenerations: aiGenerations,
        exports: 0 // Mock stat for now
      },
      limits,
      subscription: subscription ? {
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end
      } : null
    });
  } catch (error) {
    console.error('Billing usage tracking error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

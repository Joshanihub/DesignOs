import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe'; // Assume standard lib/stripe setup exists

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Default limits for FREE tier
    const limits = {
      projectCount: 3,
      aiGenerations: 50,
      exports: 10
    };

    // Current usage
    const projectCount = await prisma.project.count({ where: { userId } });
    const aiGenerations = await prisma.aIGeneration.count({ 
      where: { 
        userId,
        createdAt: {
          gte: new Date(new Date().setDate(1)) // This month
        }
      } 
    });

    let isPro = false;
    let subscription = null;

    if (user.stripeSubscriptionId && stripe) {
      subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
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
}

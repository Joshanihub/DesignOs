import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { stripe, isStripeConfigured } from '@/lib/stripe';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    if (!isStripeConfigured || !stripe) {
      return NextResponse.json({ 
        subscriptions: [],
        invoices: [],
        configured: false
      }, { status: 200 });
    }

    const { data: user, error } = await SupabaseDB.db
      .from('users')
      .select('stripecustomerid')
      .eq('id', userId)
      .single();

    if (error) throw error;

    if (!user || !user.stripecustomerid) {
      return NextResponse.json({ 
        subscriptions: [],
        invoices: [],
        configured: true,
        message: 'No Stripe customer associated with user'
      }, { status: 200 });
    }

    // Fetch subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripecustomerid,
      status: 'all',
      expand: ['data.default_payment_method', 'data.items.data.price.product'],
    });

    // Fetch invoices
    const invoices = await stripe.invoices.list({
      customer: user.stripecustomerid,
      limit: 12,
    });

    return NextResponse.json({
      subscriptions: subscriptions.data,
      invoices: invoices.data,
      configured: true,
    });
  } catch (error) {
    console.error('[BILLING_SUBSCRIPTIONS_ERROR]:', error);
    
    // Provide more context in the response for debugging (dev only ideally, but useful here)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json({ 
      error: 'Internal server error',
      details: errorMessage,
      subscriptions: [],
      invoices: []
    }, { status: 500 });
  }
});

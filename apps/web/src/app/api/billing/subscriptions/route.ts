import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe, isStripeConfigured } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!isStripeConfigured || !stripe) {
      return NextResponse.json({ 
        subscriptions: [],
        invoices: [],
        error: 'Billing is not configured' 
      }, { status: 200 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.stripeCustomerId) {
      return NextResponse.json({ 
        subscriptions: [],
        invoices: [],
        message: 'No Stripe customer associated with user'
      }, { status: 200 });
    }

    // Fetch subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripeCustomerId,
      status: 'all',
      expand: ['data.default_payment_method', 'data.items.data.price.product'],
    });

    // Fetch invoices
    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId,
      limit: 12,
    });

    return NextResponse.json({
      subscriptions: subscriptions.data,
      invoices: invoices.data,
    });
  } catch (error) {
    console.error('Failed to fetch subscription data:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      subscriptions: [],
      invoices: []
    }, { status: 500 });
  }
}

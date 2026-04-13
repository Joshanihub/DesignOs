import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { db } from '@designos/db'
import { stripe } from '@/lib/stripe'

export async function GET(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!process.env.STRIPE_SECRET_KEY) {
      console.warn('STRIPE_SECRET_KEY not configured, returning empty subscription data')
      return NextResponse.json({ 
        subscriptions: [],
        invoices: [],
        currentPlan: 'FREE',
        error: 'Stripe not configured'
      })
    }

    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { uuid: userId },
      select: { stripeCustomerId: true, plan: true }
    })

    if (!user || !user.stripeCustomerId) {
      return NextResponse.json({ error: 'User not found or no Stripe customer ID' }, { status: 404 })
    }

    // Fetch subscriptions from Stripe
    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripeCustomerId,
      status: 'all',
      expand: ['data.default_payment_method', 'data.customer'],
    })

    // Fetch invoices for history
    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId,
      limit: 50,
    })

    return NextResponse.json({
      subscriptions: subscriptions.data,
      invoices: invoices.data,
      currentPlan: user.plan,
    })
  } catch (error) {
    console.error('Failed to fetch subscriptions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { priceId, subscriptionId } = await request.json()

    if (!priceId && !subscriptionId) {
      return NextResponse.json(
        { error: 'Price ID or Subscription ID is required' },
        { status: 400 }
      )
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { uuid: userId },
      select: { stripeCustomerId: true }
    })

    if (!user || !user.stripeCustomerId) {
      return NextResponse.json({ error: 'User not found or no Stripe customer ID' }, { status: 404 })
    }
    
    let session

    if (subscriptionId) {
      // Upgrade/ downgrade existing subscription
      session = await stripe.checkout.sessions.create({
        customer: user.stripeCustomerId,
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?canceled=true`,
        metadata: {
          user_id: userId,
          upgrade: 'true',
        },
        allow_promotion_codes: true,
      })
    } else {
      // New subscription
      session = await stripe.checkout.sessions.create({
        customer: user.stripeCustomerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?canceled=true`,
        metadata: {
          user_id: userId,
        },
        allow_promotion_codes: true,
        billing_address_collection: 'auto',
        customer_update: {
          address: 'auto',
          name: 'auto',
        },
      })
    }

    return NextResponse.json({ sessionId: session.id })
  } catch (error) {
    console.error('Subscription creation failed:', error)
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { subscriptionId } = await request.json()

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription ID is required' },
        { status: 400 }
      )
    }

    // Cancel subscription at period end
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    })

    return NextResponse.json({ 
      message: 'Subscription will be canceled at period end',
      subscription 
    })
  } catch (error) {
    console.error('Subscription cancellation failed:', error)
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    )
  }
}

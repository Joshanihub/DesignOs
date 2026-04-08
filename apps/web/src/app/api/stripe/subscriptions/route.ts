import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { stripe } from '@/lib/stripe'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user from Supabase
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data: user } = await supabase
      .from('users')
      .select('stripe_customer_id, plan')
      .eq('clerk_id', userId)
      .single()

    if (!user || !user.stripe_customer_id) {
      return NextResponse.json({ subscriptions: [] })
    }

    // Fetch subscriptions from Stripe
    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripe_customer_id,
      status: 'all',
      expand: ['data.default_payment_method', 'data.customer'],
    })

    // Fetch invoices for history
    const invoices = await stripe.invoices.list({
      customer: user.stripe_customer_id,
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

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { priceId, subscriptionId } = await req.json()

    if (!priceId && !subscriptionId) {
      return NextResponse.json(
        { error: 'Price ID or Subscription ID is required' },
        { status: 400 }
      )
    }

    // Get user from Supabase
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    let session

    if (subscriptionId) {
      // Upgrade/ downgrade existing subscription
      session = await stripe.checkout.sessions.create({
        customer: user.stripeCustomerId!,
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
          userId: user.id,
          upgrade: 'true',
        },
        allow_promotion_codes: true,
      })
    } else {
      // New subscription
      session = await stripe.checkout.sessions.create({
        customer: user.stripeCustomerId!,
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
          userId: user.id,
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

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { subscriptionId } = await req.json()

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

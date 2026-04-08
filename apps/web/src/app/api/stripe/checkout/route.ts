import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { z } from 'zod'

import { stripe } from '@/lib/stripe'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

const checkoutSchema = z.object({
  priceId: z.string().min(1),
  userId: z.string().optional(),
})

export const dynamic = 'force-dynamic'

// Helper function to get Supabase client
async function getSupabaseClient() {
  const cookieStore = await cookies()
  return createClient(cookieStore)
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { priceId } = checkoutSchema.parse(await req.json())
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user from Supabase
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data: dbUser } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single()

    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    let customerId = dbUser.stripeCustomerId

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: clerkUser.primaryEmailAddress?.emailAddress,
        name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || 'DesignOS User',
        metadata: {
          clerkId: clerkUser.id,
          dbUserId: dbUser.id,
        },
      })

      customerId = customer.id

      // Update user with Stripe customer ID
      const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('clerk_id', userId)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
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
        clerkUserId: clerkUser.id,
        dbUserId: dbUser.id,
      },
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      customer_update: {
        address: 'auto',
        name: 'auto',
      },
    })

    return NextResponse.json({ sessionId: session.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid checkout payload', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}

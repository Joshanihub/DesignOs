import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { z } from 'zod'

import { stripe } from '@/lib/stripe'

const checkoutSchema = z.object({
  priceId: z.string().min(1),
  user_id: z.string().optional(),
})

export const dynamic = 'force-dynamic'

// Helper function to get mock user
async function getMockUser() {
  return { id: 'mock-user-id', email: 'mock@example.com', stripeCustomerId: null }
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { priceId } = checkoutSchema.parse(await request.json())
    
    // Mock user - remove auth-provider placeholder
    const dbUser = await getMockUser()
    
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    let customerId: string | null = dbUser.stripeCustomerId

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: dbUser.email,
        name: 'DesignOS User',
        metadata: {
          uuid: userId,
          dbUserId: dbUser.id,
        },
      })

      customerId = customer.id

      // Mock update - remove Supabase dependency
      console.log('Would update user with Stripe customer ID:', customerId)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId!, // We know customerId is not null here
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

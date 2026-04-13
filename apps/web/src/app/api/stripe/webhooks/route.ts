import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'
import { db } from '@designos/db'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
export const dynamic = 'force-dynamic'

// Update user in database based on Stripe events
async function updateUserFromStripe(customerId: string, updates: any) {
  try {
    await db.user.update({
      where: { stripeCustomerId: customerId },
      data: updates
    })
  } catch (error) {
    console.error('Failed to update user from Stripe webhook:', error)
    throw error
  }
}

// Schemas for validation
const CustomerCreatedSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  metadata: z.record(z.string()).optional(),
})

const CustomerUpdatedSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  metadata: z.record(z.string()).optional(),
})

const CustomerDeletedSchema = z.object({
  id: z.string(),
  metadata: z.record(z.string()).optional(),
})

const SubscriptionCreatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        lookup_key: z.string().optional(),
        metadata: z.record(z.string()).optional(),
        unit_amount: z.number().optional(),
        product: z.object({
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }),
    })),
  }),
  metadata: z.record(z.string()).optional(),
})

const SubscriptionUpdatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        lookup_key: z.string().optional(),
        metadata: z.record(z.string()).optional(),
        unit_amount: z.number().optional(),
        product: z.object({
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }),
    })),
  }),
  metadata: z.record(z.string()).optional(),
})

const SubscriptionDeletedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  metadata: z.record(z.string()).optional(),
})

const CustomerSubscriptionTrialWillEndSchema = z.object({
  id: z.string(),
  customer: z.string(),
  trial_end: z.number(),
  metadata: z.record(z.string()).optional(),
})

const InvoiceCreatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().optional(),
  metadata: z.record(z.string()).optional(),
})

const InvoicePaymentSucceededSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().optional(),
  metadata: z.record(z.string()).optional(),
})

const InvoicePaymentFailedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().optional(),
  metadata: z.record(z.string()).optional(),
})

const CheckoutSessionCompletedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentIntentSucceededSchema = z.object({
  id: z.string(),
  customer: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentIntentPaymentFailedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  metadata: z.record(z.string()).optional(),
})

const ChargeSucceededSchema = z.object({
  id: z.string(),
  customer: z.string(),
  metadata: z.record(z.string()).optional(),
})

const ChargeFailedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentMethodAttachedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  type: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentMethodDetachedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  type: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentMethodUpdatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  type: z.string(),
  card: z.object({
    brand: z.string(),
    last4: z.string(),
    exp_month: z.number(),
    exp_year: z.number(),
  }).nullable(),
  metadata: z.record(z.string()).optional(),
})

// Helper function to determine plan from subscription
function determinePlanFromSubscription(subscription: any): 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE' {
  const priceLookupKey = subscription.items.data[0]?.price?.lookup_key
  const productMetadata = subscription.items.data[0]?.price?.product?.metadata
  const amount = subscription.items.data[0]?.price?.unit_amount
  
  // Check lookup key first
  if (priceLookupKey) {
    if (priceLookupKey.includes('enterprise')) return 'ENTERPRISE'
    if (priceLookupKey.includes('team')) return 'TEAM'
    if (priceLookupKey.includes('pro') || priceLookupKey.includes('premium')) return 'PRO'
  }
  
  // Check product metadata
  if (productMetadata?.plan) {
    const plan = productMetadata.plan.toUpperCase()
    if (['FREE', 'PRO', 'TEAM', 'ENTERPRISE'].includes(plan)) {
      return plan as 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'
    }
  }
  
  // Fallback to amount-based detection
  if (amount) {
    if (amount >= 9900) return 'ENTERPRISE' // $99+
    if (amount >= 4900) return 'TEAM' // $49+
    if (amount >= 2900) return 'PRO' // $29+
  }
  
  return 'FREE'
}

// Helper function to get AI generation limits based on plan
function getAIGenerationLimits(plan: 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'): { used: number; limit: number } {
  switch (plan) {
    case 'FREE':
      return { used: 0, limit: 10 }
    case 'PRO':
      return { used: 0, limit: 100 }
    case 'TEAM':
      return { used: 0, limit: 500 }
    case 'ENTERPRISE':
      return { used: 0, limit: 1000 }
    default:
      return { used: 0, limit: 10 }
  }
}

export async function POST(req: NextRequest) {
  const startTime = Date.now()
  
  try {
    if (!webhookSecret) {
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    const body = await req.text()
    const headersList = await headers()
    const signature = headersList.get('stripe-signature')

    if (!signature) {
      console.error('Missing Stripe signature')
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: any

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret!)
    } catch (err: any) {
      console.error('Stripe signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const { type, data } = event

    try {
      // Handle different event types
      switch (type) {
        case 'customer.created':
          await handleCustomerCreated(data)
          break

        case 'customer.updated':
          await handleCustomerUpdated(data)
          break

        case 'customer.deleted':
          await handleCustomerDeleted(data)
          break

        case 'customer.subscription.created':
          await handleSubscriptionCreated(data)
          break

        case 'customer.subscription.updated':
          await handleSubscriptionUpdated(data)
          break

        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(data)
          break

        case 'customer.subscription.trial_will_end':
          await handleSubscriptionTrialWillEnd(data)
          break

        case 'invoice.created':
          await handleInvoiceCreated(data)
          break

        case 'invoice.payment_succeeded':
          await handlePaymentSucceeded(data)
          break

        case 'invoice.payment_failed':
          await handlePaymentFailed(data)
          break

        case 'checkout.session.completed':
          await handleCheckoutCompleted(data)
          break

        case 'payment_intent.succeeded':
          await handlePaymentIntentSucceeded(data)
          break

        case 'payment_intent.payment_failed':
          await handlePaymentIntentPaymentFailed(data)
          break

        case 'charge.succeeded':
          await handleChargeSucceeded(data)
          break

        case 'charge.failed':
          await handleChargeFailed(data)
          break

        case 'payment_method.attached':
          await handlePaymentMethodAttached(data)
          break

        case 'payment_method.detached':
          await handlePaymentMethodDetached(data)
          break

        case 'payment_method.updated':
          await handlePaymentMethodUpdated(data)
          break

        default:
          console.log('Unhandled Stripe event type:', type)
      }

      const duration = Date.now() - startTime
      console.log(`Stripe webhook processed: ${type} in ${duration}ms`)
      
      return NextResponse.json({ received: true, duration })
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      console.error(`Stripe webhook error for ${type}:`, errorMessage, error)
      throw error
    }
  } catch (error) {
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCustomerCreated(customerData: any) {
  try {
    const validatedData = CustomerCreatedSchema.parse(customerData)
    
    // Find user by email and update with Stripe customer ID
    if (validatedData.email) {
      await db.user.update({
        where: { email: validatedData.email },
        data: { stripeCustomerId: validatedData.id }
      })
    }
    
    console.log('Customer created:', validatedData.id)
  } catch (error) {
    console.error('Failed to handle customer created:', error)
    throw error
  }
}

async function handleCustomerUpdated(customerData: any) {
  try {
    const validatedData = CustomerUpdatedSchema.parse(customerData)
    
    // Update user email if changed
    if (validatedData.email) {
      await db.user.updateMany({
        where: { stripeCustomerId: validatedData.id },
        data: { email: validatedData.email }
      })
    }
    
    console.log('Customer updated:', validatedData.id)
  } catch (error) {
    console.error('Failed to handle customer updated:', error)
    throw error
  }
}

async function handleCustomerDeleted(customerData: any) {
  try {
    const validatedData = CustomerDeletedSchema.parse(customerData)
    
    // Remove Stripe customer ID from user record
    await db.user.updateMany({
      where: { stripeCustomerId: validatedData.id },
      data: { stripeCustomerId: null }
    })
    
    console.log('Customer deleted:', validatedData.id)
  } catch (error) {
    console.error('Failed to handle customer deleted:', error)
    throw error
  }
}

async function handleSubscriptionCreated(subscriptionData: any) {
  try {
    const validatedData = SubscriptionCreatedSchema.parse(subscriptionData)
    const plan = determinePlanFromSubscription(validatedData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
    
    // Update user plan and AI generation limits
    await updateUserFromStripe(validatedData.customer, {
      plan: plan as any,
      aiGenerationsUsed: aiGenerationsUsed,
      aiGenerationsLimit: aiGenerationsLimit
    })
    
    console.log('Subscription created:', validatedData.id, 'Plan:', plan)
  } catch (error) {
    console.error('Failed to handle subscription created:', error)
    throw error
  }
}

async function handleSubscriptionUpdated(subscriptionData: any) {
  try {
    const validatedData = SubscriptionUpdatedSchema.parse(subscriptionData)
    const plan = determinePlanFromSubscription(validatedData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
    
    // Update user plan and AI generation limits
    await updateUserFromStripe(validatedData.customer, {
      plan: plan as any,
      aiGenerationsUsed: aiGenerationsUsed,
      aiGenerationsLimit: aiGenerationsLimit
    })
    
    console.log('Subscription updated:', validatedData.id, 'Plan:', plan)
  } catch (error) {
    console.error('Failed to handle subscription updated:', error)
    throw error
  }
}

async function handleSubscriptionDeleted(subscriptionData: any) {
  try {
    const validatedData = SubscriptionDeletedSchema.parse(subscriptionData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits('FREE')
    
    // Reset user to FREE plan
    await updateUserFromStripe(validatedData.customer, {
      plan: 'FREE',
      aiGenerationsUsed: aiGenerationsUsed,
      aiGenerationsLimit: aiGenerationsLimit
    })
    
    console.log('Subscription deleted:', validatedData.id, 'User reset to FREE plan')
  } catch (error) {
    console.error('Failed to handle subscription deleted:', error)
    throw error
  }
}

async function handleSubscriptionTrialWillEnd(subscriptionData: any) {
  try {
    const validatedData = CustomerSubscriptionTrialWillEndSchema.parse(subscriptionData)
    
    // Get user for notification
    const user = await db.user.findFirst({
      where: { stripeCustomerId: validatedData.customer }
    })
    
    if (user) {
      // TODO: Implement notification system
      console.log('Trial ending notification for user:', user.email, 'Subscription:', validatedData.id)
    }
  } catch (error) {
    console.error('Failed to handle subscription trial will end:', error)
    throw error
  }
}

async function handleInvoiceCreated(invoiceData: any) {
  try {
    const validatedData = InvoiceCreatedSchema.parse(invoiceData)
    
    console.log('Invoice created:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle invoice created:', error)
    throw error
  }
}

async function handlePaymentSucceeded(invoiceData: any) {
  try {
    const validatedData = InvoicePaymentSucceededSchema.parse(invoiceData)
    
    if (validatedData.subscription) {
      // Fetch the subscription to determine plan limits
      const subscription = await stripe.subscriptions.retrieve(validatedData.subscription)
      const plan = determinePlanFromSubscription(subscription)
      const { limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
      
      // Update user AI generation limits on successful payment
      await updateUserFromStripe(validatedData.customer, {
        aiGenerationsLimit: aiGenerationsLimit
      })
      
      console.log('Payment succeeded:', validatedData.id, 'Plan:', plan)
    }
  } catch (error) {
    console.error('Failed to handle payment succeeded:', error)
    throw error
  }
}

async function handlePaymentFailed(invoiceData: any) {
  try {
    const validatedData = InvoicePaymentFailedSchema.parse(invoiceData)
    
    console.log('Payment failed:', validatedData.id, 'Customer:', validatedData.customer)
    
    // TODO: Implement payment failure notification system
  } catch (error) {
    console.error('Failed to handle payment failed:', error)
    throw error
  }
}

async function handleCheckoutCompleted(sessionData: any) {
  try {
    const validatedData = CheckoutSessionCompletedSchema.parse(sessionData)
    
    if (validatedData.metadata?.projectId) {
      // Update project if this was a project-related checkout
      await db.project.update({
        where: { id: validatedData.metadata.projectId },
        data: { updatedAt: new Date() }
      })
      
      console.log('Checkout completed for project:', validatedData.metadata.projectId)
    }
    
    console.log('Checkout session completed:', validatedData.id)
  } catch (error) {
    console.error('Failed to handle checkout completed:', error)
    throw error
  }
}

async function handlePaymentIntentSucceeded(paymentIntentData: any) {
  try {
    const validatedData = PaymentIntentSucceededSchema.parse(paymentIntentData)
    
    console.log('Payment intent succeeded:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle payment intent succeeded:', error)
    throw error
  }
}

async function handlePaymentIntentPaymentFailed(paymentIntentData: any) {
  try {
    const validatedData = PaymentIntentPaymentFailedSchema.parse(paymentIntentData)
    
    console.log('Payment intent payment failed:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle payment intent payment failed:', error)
    throw error
  }
}

async function handleChargeSucceeded(chargeData: any) {
  try {
    const validatedData = ChargeSucceededSchema.parse(chargeData)
    
    console.log('Charge succeeded:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle charge succeeded:', error)
    throw error
  }
}

async function handleChargeFailed(chargeData: any) {
  try {
    const validatedData = ChargeFailedSchema.parse(chargeData)
    
    console.log('Charge failed:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle charge failed:', error)
    throw error
  }
}

async function handlePaymentMethodAttached(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodAttachedSchema.parse(paymentMethodData)
    
    console.log('Payment method attached:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle payment method attached:', error)
    throw error
  }
}

async function handlePaymentMethodDetached(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodDetachedSchema.parse(paymentMethodData)
    
    console.log('Payment method detached:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle payment method detached:', error)
    throw error
  }
}

async function handlePaymentMethodUpdated(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodUpdatedSchema.parse(paymentMethodData)
    
    console.log('Payment method updated:', validatedData.id, 'Customer:', validatedData.customer)
  } catch (error) {
    console.error('Failed to handle payment method updated:', error)
    throw error
  }
}

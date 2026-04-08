import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { CacheService } from '@/lib/cache'

// Type declarations for Next.js modules
declare module 'next/server' {
  interface NextRequest extends Request {
    headers: Headers;
  }
}

declare module 'next/headers' {
  export function headers(): {
    get(name: string): string | null;
  };
}

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
export const dynamic = 'force-dynamic'

// Helper function to get Supabase client
async function getSupabaseClient() {
  const cookieStore = await cookies()
  return createClient(cookieStore)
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
  email: z.string().email().nullable(),
  name: z.string().nullable(),
})

const SubscriptionCreatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        id: z.string(),
        lookup_key: z.string().nullable(),
        unit_amount: z.number().nullable(),
        metadata: z.record(z.string()).optional(),
        product: z.object({
          id: z.string(),
          name: z.string(),
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }).optional(),
    })),
  }),
  metadata: z.record(z.string()).optional(),
  current_period_start: z.number(),
  current_period_end: z.number(),
  trial_start: z.number().nullable(),
  trial_end: z.number().nullable(),
})

const SubscriptionUpdatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        id: z.string(),
        lookup_key: z.string().nullable(),
        unit_amount: z.number().nullable(),
        metadata: z.record(z.string()).optional(),
        product: z.object({
          id: z.string(),
          name: z.string(),
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }).optional(),
    })),
  }),
  metadata: z.record(z.string()).optional(),
  current_period_start: z.number(),
  current_period_end: z.number(),
  trial_start: z.number().nullable(),
  trial_end: z.number().nullable(),
  cancel_at_period_end: z.boolean().nullable(),
})

const SubscriptionDeletedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        id: z.string(),
        lookup_key: z.string().nullable(),
        unit_amount: z.number().nullable(),
        metadata: z.record(z.string()).optional(),
        product: z.object({
          id: z.string(),
          name: z.string(),
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }).optional(),
    })),
  }),
  metadata: z.record(z.string()).optional(),
  current_period_start: z.number(),
  current_period_end: z.number(),
})

const InvoicePaymentSucceededSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().nullable(),
  amount_paid: z.number(),
  currency: z.string(),
  period_start: z.number(),
  period_end: z.number(),
  metadata: z.record(z.string()).optional(),
})

const InvoicePaymentFailedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().nullable(),
  amount_due: z.number(),
  currency: z.string(),
  attempt_count: z.number(),
  metadata: z.record(z.string()).optional(),
})

const CheckoutSessionCompletedSchema = z.object({
  id: z.string(),
  customer: z.string().nullable(),
  customer_email: z.string().email().nullable(),
  metadata: z.record(z.string()).optional(),
  subscription: z.string().nullable(),
  mode: z.string(),
  payment_status: z.string(),
  total_amount: z.number(),
  currency: z.string(),
})

const InvoiceCreatedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  subscription: z.string().nullable(),
  amount_due: z.number(),
  currency: z.string(),
  due_date: z.number().nullable(),
  metadata: z.record(z.string()).optional(),
})

const PaymentIntentSucceededSchema = z.object({
  id: z.string(),
  customer: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentIntentPaymentFailedSchema = z.object({
  id: z.string(),
  customer: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  last_payment_error: z.object({
    message: z.string().nullable(),
    type: z.string().nullable(),
  }).nullable(),
  metadata: z.record(z.string()).optional(),
})

const CustomerSubscriptionTrialWillEndSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  trial_end: z.number(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        id: z.string(),
        lookup_key: z.string().nullable(),
        unit_amount: z.number().nullable(),
        metadata: z.record(z.string()).optional(),
        product: z.object({
          id: z.string(),
          name: z.string(),
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }).optional(),
    })),
  }),
  metadata: z.record(z.string()).optional(),
  current_period_start: z.number(),
  current_period_end: z.number(),
  trial_start: z.number(),
})

const CustomerSubscriptionDeletedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  items: z.object({
    data: z.array(z.object({
      price: z.object({
        id: z.string(),
        lookup_key: z.string().nullable(),
        unit_amount: z.number().nullable(),
        metadata: z.record(z.string()).optional(),
        product: z.object({
          id: z.string(),
          name: z.string(),
          metadata: z.record(z.string()).optional(),
        }).optional(),
      }).optional(),
    })),
  }),
  metadata: z.record(z.string()).optional(),
  current_period_start: z.number(),
  current_period_end: z.number(),
})

const ChargeSucceededSchema = z.object({
  id: z.string(),
  customer: z.string(),
  amount: z.number(),
  currency: z.string(),
  metadata: z.record(z.string()).optional(),
})

const ChargeFailedSchema = z.object({
  id: z.string(),
  customer: z.string(),
  amount: z.number(),
  currency: z.string(),
  failure_code: z.string(),
  failure_message: z.string(),
  metadata: z.record(z.string()).optional(),
})

const PaymentMethodAttachedSchema = z.object({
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

// Helper function to log webhook events
async function logWebhookEvent(eventType: string, data: any, status: 'success' | 'error' = 'success', error?: any) {
  const logData = {
    eventType,
    status,
    timestamp: new Date().toISOString(),
    data: status === 'error' ? { error: error.message } : data,
  }
  
  // Cache webhook event for debugging
  await CacheService.set(`webhook:${eventType}:${Date.now()}`, logData, { ttl: 86400 }) // 24 hours
  
  console.log(`🔔 Stripe Webhook ${status.toUpperCase()}: ${eventType}`, logData)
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
      await logWebhookEvent('missing_signature', { error: 'No signature provided' }, 'error')
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: any

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret!)
    } catch (err: any) {
      await logWebhookEvent('signature_verification_failed', { error: err.message }, 'error')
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
          console.log(`ℹ️ Unhandled event type: ${type}`)
          await logWebhookEvent(type, { message: 'Unhandled event type' }, 'success')
      }

      const duration = Date.now() - startTime
      await logWebhookEvent(type, { duration, processed: true }, 'success')
      
      return NextResponse.json({ received: true, duration })
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      await logWebhookEvent(type, { error: errorMessage }, 'error', error)
      throw error
    }
  } catch (error) {
    console.error('❌ Webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCustomerCreated(customerData: any) {
  try {
    const validatedData = CustomerCreatedSchema.parse(customerData)
    
    // Find user by email and update Stripe customer ID
    if (validatedData.email) {
      const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({ stripe_customer_id: validatedData.id })
        .eq('email', validatedData.email)
      
      console.log(`✅ Stripe customer created: ${validatedData.email} -> ${validatedData.id}`)
    }
    
    await logWebhookEvent('customer.created', validatedData)
  } catch (error) {
    console.error('❌ Error handling customer created:', error)
    throw error
  }
}

async function handleCustomerUpdated(customerData: any) {
  try {
    const validatedData = CustomerUpdatedSchema.parse(customerData)
    
    // Update user record if email/name changed
    if (validatedData.email) {
      const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({ stripe_customer_id: validatedData.id })
        .eq('email', validatedData.email)
      
      console.log(`✅ Stripe customer updated: ${validatedData.email}`)
    }
    
    await logWebhookEvent('customer.updated', validatedData)
  } catch (error) {
    console.error('❌ Error handling customer updated:', error)
    throw error
  }
}

async function handleCustomerDeleted(customerData: any) {
  try {
    const validatedData = CustomerDeletedSchema.parse(customerData)
    
    // Remove Stripe customer ID from user record
    const supabase = await getSupabaseClient()
    await supabase
      .from('users')
      .update({ stripe_customer_id: null })
      .eq('stripe_customer_id', validatedData.id)
    
    console.log(`✅ Stripe customer deleted: ${validatedData.id}`)
    await logWebhookEvent('customer.deleted', validatedData)
  } catch (error) {
    console.error('❌ Error handling customer deleted:', error)
    throw error
  }
}

async function handleSubscriptionCreated(subscriptionData: any) {
  try {
    const validatedData = SubscriptionCreatedSchema.parse(subscriptionData)
    const plan = determinePlanFromSubscription(validatedData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
    
    // Update user's plan and Stripe customer ID
    const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({
          plan,
          ai_generations_used: aiGenerationsUsed,
          ai_generations_limit: aiGenerationsLimit,
        })
        .eq('stripe_customer_id', validatedData.customer)
    
    console.log(`✅ Subscription created: ${validatedData.customer} -> Plan: ${plan}`)
    await logWebhookEvent('subscription.created', { ...validatedData, plan, aiGenerationsLimit })
  } catch (error) {
    console.error('❌ Error handling subscription created:', error)
    throw error
  }
}

async function handleSubscriptionUpdated(subscriptionData: any) {
  try {
    const validatedData = SubscriptionUpdatedSchema.parse(subscriptionData)
    const plan = determinePlanFromSubscription(validatedData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
    
    // Update user's plan
    const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({
          plan,
          ai_generations_used: aiGenerationsUsed,
          ai_generations_limit: aiGenerationsLimit,
        })
        .eq('stripe_customer_id', validatedData.customer)
    
    console.log(`✅ Subscription updated: ${validatedData.customer} -> Plan: ${plan}`)
    await logWebhookEvent('subscription.updated', { ...validatedData, plan, aiGenerationsLimit })
  } catch (error) {
    console.error('❌ Error handling subscription updated:', error)
    throw error
  }
}

async function handleSubscriptionDeleted(subscriptionData: any) {
  try {
    const validatedData = SubscriptionDeletedSchema.parse(subscriptionData)
    const { used: aiGenerationsUsed, limit: aiGenerationsLimit } = getAIGenerationLimits('FREE')
    
    // Downgrade user to free plan
    const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({
          plan: 'FREE',
          ai_generations_used: aiGenerationsUsed,
          ai_generations_limit: aiGenerationsLimit,
          stripe_customer_id: null,
        })
        .eq('stripe_customer_id', validatedData.customer)
    
    console.log(`✅ Subscription deleted: ${validatedData.customer}`)
    await logWebhookEvent('subscription.deleted', validatedData)
  } catch (error) {
    console.error('❌ Error handling subscription deleted:', error)
    throw error
  }
}

async function handleSubscriptionTrialWillEnd(subscriptionData: any) {
  try {
    const validatedData = CustomerSubscriptionTrialWillEndSchema.parse(subscriptionData)
    
    // Send trial ending notification
    // This would integrate with your notification system
    console.log(`⏰ Trial ending for customer: ${validatedData.customer}`)
    await logWebhookEvent('subscription.trial_will_end', validatedData)
  } catch (error) {
    console.error('❌ Error handling subscription trial will end:', error)
    throw error
  }
}

async function handleInvoiceCreated(invoiceData: any) {
  try {
    const validatedData = InvoiceCreatedSchema.parse(invoiceData)
    
    console.log(`📄 Invoice created: ${validatedData.id} for customer: ${validatedData.customer}`)
    await logWebhookEvent('invoice.created', validatedData)
  } catch (error) {
    console.error('❌ Error handling invoice created:', error)
    throw error
  }
}

async function handlePaymentSucceeded(invoiceData: any) {
  try {
    const validatedData = InvoicePaymentSucceededSchema.parse(invoiceData)
    
    // Reset AI generation limits for the month based on subscription
    if (validatedData.subscription) {
      // Fetch the subscription to determine plan limits
      const subscription = await stripe.subscriptions.retrieve(validatedData.subscription)
      const plan = determinePlanFromSubscription(subscription)
      const { limit: aiGenerationsLimit } = getAIGenerationLimits(plan)
      
      const supabase = await getSupabaseClient()
      await supabase
        .from('users')
        .update({
          ai_generations_used: 0,
          ai_generations_limit: aiGenerationsLimit,
        })
        .eq('stripe_customer_id', validatedData.customer)
      
      console.log(`💳 Payment succeeded: ${validatedData.customer} -> Limit: ${aiGenerationsLimit}`)
      await logWebhookEvent('invoice.payment_succeeded', { ...validatedData, aiGenerationsLimit })
    }
  } catch (error) {
    console.error('❌ Error handling payment succeeded:', error)
    throw error
  }
}

async function handlePaymentFailed(invoiceData: any) {
  try {
    const validatedData = InvoicePaymentFailedSchema.parse(invoiceData)
    
    console.log(`❌ Payment failed: ${validatedData.customer} (Attempt: ${validatedData.attempt_count})`)
    await logWebhookEvent('invoice.payment_failed', validatedData)
    
    // Could implement notification system here
  } catch (error) {
    console.error('❌ Error handling payment failed:', error)
    throw error
  }
}

async function handleCheckoutCompleted(sessionData: any) {
  try {
    const validatedData = CheckoutSessionCompletedSchema.parse(sessionData)
    
    // Create a project from checkout session if needed
    if (validatedData.metadata?.projectId) {
      const supabase = await getSupabaseClient()
      await supabase
        .from('projects')
        .update({ is_published: true })
        .eq('id', validatedData.metadata.projectId)
    }
    
    console.log(`✅ Checkout completed: ${validatedData.id}`)
    await logWebhookEvent('checkout.session.completed', validatedData)
  } catch (error) {
    console.error('❌ Error handling checkout completed:', error)
    throw error
  }
}

async function handlePaymentIntentSucceeded(paymentIntentData: any) {
  try {
    const validatedData = PaymentIntentSucceededSchema.parse(paymentIntentData)
    
    console.log(`💳 Payment intent succeeded: ${validatedData.id}`)
    await logWebhookEvent('payment_intent.succeeded', validatedData)
  } catch (error) {
    console.error('❌ Error handling payment intent succeeded:', error)
    throw error
  }
}

async function handlePaymentIntentPaymentFailed(paymentIntentData: any) {
  try {
    const validatedData = PaymentIntentPaymentFailedSchema.parse(paymentIntentData)
    
    console.log(`❌ Payment intent failed: ${validatedData.id}`)
    await logWebhookEvent('payment_intent.payment_failed', validatedData)
  } catch (error) {
    console.error('❌ Error handling payment intent payment failed:', error)
    throw error
  }
}

async function handleChargeSucceeded(chargeData: any) {
  try {
    const validatedData = ChargeSucceededSchema.parse(chargeData)
    
    console.log(`💳 Charge succeeded: ${validatedData.id}`)
    await logWebhookEvent('charge.succeeded', validatedData)
  } catch (error) {
    console.error('❌ Error handling charge succeeded:', error)
    throw error
  }
}

async function handleChargeFailed(chargeData: any) {
  try {
    const validatedData = ChargeFailedSchema.parse(chargeData)
    
    console.log(`❌ Charge failed: ${validatedData.id} (${validatedData.failure_code})`)
    await logWebhookEvent('charge.failed', validatedData)
  } catch (error) {
    console.error('❌ Error handling charge failed:', error)
    throw error
  }
}

async function handlePaymentMethodAttached(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodAttachedSchema.parse(paymentMethodData)
    
    console.log(`💳 Payment method attached: ${validatedData.id}`)
    await logWebhookEvent('payment_method.attached', validatedData)
  } catch (error) {
    console.error('❌ Error handling payment method attached:', error)
    throw error
  }
}

async function handlePaymentMethodDetached(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodDetachedSchema.parse(paymentMethodData)
    
    console.log(`💳 Payment method detached: ${validatedData.id}`)
    await logWebhookEvent('payment_method.detached', validatedData)
  } catch (error) {
    console.error('❌ Error handling payment method detached:', error)
    throw error
  }
}

async function handlePaymentMethodUpdated(paymentMethodData: any) {
  try {
    const validatedData = PaymentMethodUpdatedSchema.parse(paymentMethodData)
    
    console.log(`💳 Payment method updated: ${validatedData.id}`)
    await logWebhookEvent('payment_method.updated', validatedData)
  } catch (error) {
    console.error('❌ Error handling payment method updated:', error)
    throw error
  }
}

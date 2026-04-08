import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { Webhook } from 'svix'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

// Validation schemas for different Clerk webhook events
const UserCreatedSchema = z.object({
  id: z.string(),
  email_addresses: z.array(z.object({
    email_address: z.string().email(),
    verification: z.object({
      status: z.enum(['verified', 'unverified', 'failed'])
    })
  })),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  username: z.string().nullable(),
  profile_image_url: z.string().nullable(),
  created_at: z.number(),
  updated_at: z.number(),
})

// Helper function to get Supabase client
async function getSupabaseClient() {
  const cookieStore = await cookies()
  return createClient(cookieStore)
}

// Helper function to log webhook events
async function logWebhookEvent(eventType: string, data: any, status: 'success' | 'error' = 'success', error?: any) {
  const logData = {
    eventType,
    status,
    timestamp: new Date().toISOString(),
    data: status === 'error' ? { error: error.message } : data,
  }
  
  console.log(`Clerk Webhook ${status.toUpperCase()}: ${eventType}`, logData)
}

// Handle user creation
async function handleUserCreated(data: any) {
  const supabase = await getSupabaseClient()
  
  try {
    const validatedData = UserCreatedSchema.parse(data)
    
    // Create user in Supabase
    const { error } = await supabase
      .from('users')
      .insert({
        clerk_id: validatedData.id,
        email: validatedData.email_addresses[0]?.email_address,
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        username: validatedData.username,
        profile_image_url: validatedData.profile_image_url,
        plan: 'FREE',
        ai_generations_used: 0,
        ai_generations_limit: 10,
        created_at: new Date(validatedData.created_at * 1000).toISOString(),
        updated_at: new Date(validatedData.updated_at * 1000).toISOString(),
      })
    
    if (error) {
      throw error
    }
    
    await logWebhookEvent('user.created', validatedData)
  } catch (error: any) {
    await logWebhookEvent('user.created', data, 'error', error)
    throw error
  }
}

// Handle user updates
async function handleUserUpdated(data: any) {
  const supabase = await getSupabaseClient()
  
  try {
    const validatedData = UserCreatedSchema.parse(data)
    
    // Update user in Supabase
    const { error } = await supabase
      .from('users')
      .update({
        email: validatedData.email_addresses[0]?.email_address,
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        username: validatedData.username,
        profile_image_url: validatedData.profile_image_url,
        updated_at: new Date(validatedData.updated_at * 1000).toISOString(),
      })
      .eq('clerk_id', validatedData.id)
    
    if (error) {
      throw error
    }
    
    await logWebhookEvent('user.updated', validatedData)
  } catch (error: any) {
    await logWebhookEvent('user.updated', data, 'error', error)
    throw error
  }
}

// Handle user deletion
async function handleUserDeleted(data: any) {
  const supabase = await getSupabaseClient()
  
  try {
    // Delete user from Supabase (cascade should handle related records)
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('clerk_id', data.id)
    
    if (error) {
      throw error
    }
    
    await logWebhookEvent('user.deleted', { id: data.id })
  } catch (error: any) {
    await logWebhookEvent('user.deleted', data, 'error', error)
    throw error
  }
}

// Handle other events (placeholders)
async function handleOrganizationCreated(data: any) {
  await logWebhookEvent('organization.created', data)
}

async function handleOrganizationUpdated(data: any) {
  await logWebhookEvent('organization.updated', data)
}

async function handleOrganizationDeleted(data: any) {
  await logWebhookEvent('organization.deleted', data)
}

async function handleOrganizationMembershipCreated(data: any) {
  await logWebhookEvent('organizationMembership.created', data)
}

async function handleOrganizationMembershipUpdated(data: any) {
  await logWebhookEvent('organizationMembership.updated', data)
}

async function handleOrganizationMembershipDeleted(data: any) {
  await logWebhookEvent('organizationMembership.deleted', data)
}

async function handleSessionCreated(data: any) {
  await logWebhookEvent('session.created', data)
}

async function handleSessionEnded(data: any) {
  await logWebhookEvent('session.ended', data)
}

async function handleEmailCreated(data: any) {
  await logWebhookEvent('email.created', data)
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET
    
    if (!webhookSecret) {
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    const headersList = await headers()
    const svix_id = headersList.get('svix-id')
    const svix_timestamp = headersList.get('svix-timestamp')
    const svix_signature = headersList.get('svix-signature')

    if (!svix_id || !svix_timestamp || !svix_signature) {
      await logWebhookEvent('missing_headers', { error: 'Missing webhook headers' }, 'error')
      return NextResponse.json({ error: 'Missing webhook headers' }, { status: 400 })
    }

    const body = await request.text()
    
    // Verify webhook signature
    const wh = new Webhook(webhookSecret)
    let evt: any
    
    try {
      evt = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      })
    } catch (err: any) {
      await logWebhookEvent('signature_verification_failed', { error: err.message }, 'error')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const { type, data } = evt

    try {
      // Handle different event types
      switch (type) {
        case 'user.created':
          await handleUserCreated(data)
          break

        case 'user.updated':
          await handleUserUpdated(data)
          break

        case 'user.deleted':
          await handleUserDeleted(data)
          break

        case 'organization.created':
          await handleOrganizationCreated(data)
          break

        case 'organization.updated':
          await handleOrganizationUpdated(data)
          break

        case 'organization.deleted':
          await handleOrganizationDeleted(data)
          break

        case 'organizationMembership.created':
          await handleOrganizationMembershipCreated(data)
          break

        case 'organizationMembership.updated':
          await handleOrganizationMembershipUpdated(data)
          break

        case 'organizationMembership.deleted':
          await handleOrganizationMembershipDeleted(data)
          break

        case 'session.created':
          await handleSessionCreated(data)
          break

        case 'session.ended':
          await handleSessionEnded(data)
          break

        case 'email.created':
          await handleEmailCreated(data)
          break

        default:
          await logWebhookEvent('unknown_event', { type, data })
          break
      }

      const duration = Date.now() - startTime
      console.log(`Webhook processed successfully in ${duration}ms`)

      return NextResponse.json({ 
        message: 'Webhook processed successfully',
        type,
        duration: `${duration}ms`
      })

    } catch (error: any) {
      console.error(`Error handling webhook event ${type}:`, error)
      await logWebhookEvent(type, data, 'error', error)
      
      return NextResponse.json({ 
        error: 'Failed to process webhook',
        type,
        details: error.message 
      }, { status: 500 })
    }

  } catch (error: any) {
    console.error('Webhook processing error:', error)
    await logWebhookEvent('processing_error', { error: error.message }, 'error')
    
    return NextResponse.json({ 
      error: 'Webhook processing failed',
      details: error.message 
    }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { Webhook } from 'svix'
import { db } from '@designos/db'
import { Role } from '@prisma/client'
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

const UserUpdatedSchema = z.object({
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

const UserDeletedSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
})

const OrganizationCreatedSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  created_by: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
})

const OrganizationUpdatedSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  created_by: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
})

const OrganizationDeletedSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
})

const OrganizationMembershipCreatedSchema = z.object({
  id: z.string(),
  organization: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
  }),
  public_user_data: z.object({
    user_id: z.string(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    profile_image_url: z.string().nullable(),
  }),
  role: z.string(),
  created_at: z.number(),
})

const OrganizationMembershipUpdatedSchema = z.object({
  id: z.string(),
  organization: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
  }),
  public_user_data: z.object({
    user_id: z.string(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    profile_image_url: z.string().nullable(),
  }),
  role: z.string(),
  created_at: z.number(),
})

const OrganizationMembershipDeletedSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
})

// Helper function to log webhook events
async function logWebhookEvent(eventType: string, data: any, status: 'success' | 'error' = 'success', error?: any) {
  const logData = {
    eventType,
    status,
    timestamp: new Date().toISOString(),
    data: status === 'error' ? { error: error.message } : data,
  }
  
  console.log(`🔔 Clerk Webhook ${status.toUpperCase()}: ${eventType}`, logData)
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
    console.error('❌ Clerk webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleUserCreated(userData: any) {
  try {
    const validatedData = UserCreatedSchema.parse(userData)
    
    // Extract primary email
    const primaryEmail = validatedData.email_addresses.find(
      email => email.verification.status === 'verified'
    ) || validatedData.email_addresses[0]
    
    if (!primaryEmail) {
      throw new Error('No email address found for user')
    }

    // Create user in database
    await db.user.create({
      data: {
        clerkId: validatedData.id,
        email: primaryEmail.email_address,
        name: validatedData.first_name || validatedData.username || null,
        avatar: validatedData.profile_image_url,
        plan: 'FREE',
        aiGenerationsUsed: 0,
        aiGenerationsLimit: 10,
      }
    })
    
    console.log(`✅ User created: ${primaryEmail.email_address} (${validatedData.id})`)
    await logWebhookEvent('user.created', { userId: validatedData.id, email: primaryEmail.email_address })
  } catch (error) {
    console.error('❌ Error handling user created:', error)
    throw error
  }
}

async function handleUserUpdated(userData: any) {
  try {
    const validatedData = UserUpdatedSchema.parse(userData)
    
    // Extract primary email
    const primaryEmail = validatedData.email_addresses.find(
      email => email.verification.status === 'verified'
    ) || validatedData.email_addresses[0]
    
    if (!primaryEmail) {
      throw new Error('No email address found for user')
    }

    // Update user in database
    await db.user.update({
      where: { clerkId: validatedData.id },
      data: {
        email: primaryEmail.email_address,
        name: validatedData.first_name || validatedData.username,
        avatar: validatedData.profile_image_url,
      }
    })
    
    console.log(`✅ User updated: ${primaryEmail.email_address} (${validatedData.id})`)
    await logWebhookEvent('user.updated', { userId: validatedData.id, email: primaryEmail.email_address })
  } catch (error) {
    console.error('❌ Error handling user updated:', error)
    throw error
  }
}

async function handleUserDeleted(userData: any) {
  try {
    const validatedData = UserDeletedSchema.parse(userData)
    
    // Soft delete user by marking as deleted (you might want to implement actual deletion)
    await db.user.delete({
      where: { clerkId: validatedData.id }
    })
    
    console.log(`✅ User deleted: ${validatedData.id}`)
    await logWebhookEvent('user.deleted', { userId: validatedData.id })
  } catch (error) {
    console.error('❌ Error handling user deleted:', error)
    throw error
  }
}

async function handleOrganizationCreated(orgData: any) {
  try {
    const validatedData = OrganizationCreatedSchema.parse(orgData)
    
    // Create organization in database
    await db.organization.create({
      data: {
        clerkOrgId: validatedData.id,
        name: validatedData.name,
        slug: validatedData.slug,
        ownerId: validatedData.created_by,
        plan: 'FREE',
      }
    })
    
    console.log(`✅ Organization created: ${validatedData.name} (${validatedData.id})`)
    await logWebhookEvent('organization.created', { orgId: validatedData.id, name: validatedData.name })
  } catch (error) {
    console.error('❌ Error handling organization created:', error)
    throw error
  }
}

async function handleOrganizationUpdated(orgData: any) {
  try {
    const validatedData = OrganizationUpdatedSchema.parse(orgData)
    
    // Update organization in database
    await db.organization.update({
      where: { clerkOrgId: validatedData.id },
      data: {
        name: validatedData.name,
        slug: validatedData.slug,
      }
    })
    
    console.log(`✅ Organization updated: ${validatedData.name} (${validatedData.id})`)
    await logWebhookEvent('organization.updated', { orgId: validatedData.id, name: validatedData.name })
  } catch (error) {
    console.error('❌ Error handling organization updated:', error)
    throw error
  }
}

async function handleOrganizationDeleted(orgData: any) {
  try {
    const validatedData = OrganizationDeletedSchema.parse(orgData)
    
    // Delete organization from database
    await db.organization.delete({
      where: { clerkOrgId: validatedData.id }
    })
    
    console.log(`✅ Organization deleted: ${validatedData.id}`)
    await logWebhookEvent('organization.deleted', { orgId: validatedData.id })
  } catch (error) {
    console.error('❌ Error handling organization deleted:', error)
    throw error
  }
}

async function handleOrganizationMembershipCreated(membershipData: any) {
  try {
    const validatedData = OrganizationMembershipCreatedSchema.parse(membershipData)
    
    // Add user to organization
    await db.organizationMember.create({
      data: {
        organizationId: validatedData.organization.id,
        userId: validatedData.public_user_data.user_id,
        role: validatedData.role.toUpperCase() as Role,
      }
    })
    
    console.log(`✅ Organization membership created: ${validatedData.public_user_data.user_id} -> ${validatedData.organization.name}`)
    await logWebhookEvent('organizationMembership.created', { 
      userId: validatedData.public_user_data.user_id, 
      orgId: validatedData.organization.id,
      role: validatedData.role 
    })
  } catch (error) {
    console.error('❌ Error handling organization membership created:', error)
    throw error
  }
}

async function handleOrganizationMembershipUpdated(membershipData: any) {
  try {
    const validatedData = OrganizationMembershipUpdatedSchema.parse(membershipData)
    
    // Update membership role
    await db.organizationMember.updateMany({
      where: {
        organizationId: validatedData.organization.id,
        userId: validatedData.public_user_data.user_id,
      },
      data: {
        role: validatedData.role.toUpperCase() as Role,
      }
    })
    
    console.log(`✅ Organization membership updated: ${validatedData.public_user_data.user_id} -> ${validatedData.organization.name} (${validatedData.role})`)
    await logWebhookEvent('organizationMembership.updated', { 
      userId: validatedData.public_user_data.user_id, 
      orgId: validatedData.organization.id,
      role: validatedData.role 
    })
  } catch (error) {
    console.error('❌ Error handling organization membership updated:', error)
    throw error
  }
}

async function handleOrganizationMembershipDeleted(membershipData: any) {
  try {
    const validatedData = OrganizationMembershipDeletedSchema.parse(membershipData)
    
    // Remove membership
    await db.organizationMember.deleteMany({
      where: { id: validatedData.id }
    })
    
    console.log(`✅ Organization membership deleted: ${validatedData.id}`)
    await logWebhookEvent('organizationMembership.deleted', { membershipId: validatedData.id })
  } catch (error) {
    console.error('❌ Error handling organization membership deleted:', error)
    throw error
  }
}

async function handleSessionCreated(sessionData: any) {
  try {
    console.log(`✅ Session created: ${sessionData.id}`)
    await logWebhookEvent('session.created', { sessionId: sessionData.id })
  } catch (error) {
    console.error('❌ Error handling session created:', error)
    throw error
  }
}

async function handleSessionEnded(sessionData: any) {
  try {
    console.log(`✅ Session ended: ${sessionData.id}`)
    await logWebhookEvent('session.ended', { sessionId: sessionData.id })
  } catch (error) {
    console.error('❌ Error handling session ended:', error)
    throw error
  }
}

async function handleEmailCreated(emailData: any) {
  try {
    console.log(`✅ Email created: ${emailData.id}`)
    await logWebhookEvent('email.created', { emailId: emailData.id })
  } catch (error) {
    console.error('❌ Error handling email created:', error)
    throw error
  }
}

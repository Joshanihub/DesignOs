import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from '@clerk/nextjs/server';
import { prisma } from '@designos/db';
import { z } from 'zod';

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

// Schema for validating webhook events
const UserCreatedSchema = z.object({
  id: z.string(),
  email_addresses: z.array(z.object({
    email_address: z.string().email(),
    id: z.string(),
    verification: z.object({
      status: z.enum(['verified', 'unverified', 'expired']),
      attempts: z.number().optional(),
    }).optional(),
    linked_to: z.array(z.object({
      id: z.string(),
      type: z.string(),
      [z.string()]: z.unknown()).optional(),
    })).optional(),
  })),
  created_at: z.number(),
  updated_at: z.number(),
  username: z.string().optional(),
  profile_image_url: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  primary_email_address_id: z.string().optional(),
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
  unsafe_metadata: z.record(z.unknown()).optional(),
});

const UserUpdatedSchema = z.object({
  id: z.string(),
  email_addresses: z.array(z.object({
    email_address: z.string().email(),
    id: z.string(),
    verification: z.object({
      status: z.enum(['verified', 'unverified', 'expired']),
      attempts: z.number().optional(),
    }).optional(),
    linked_to: z.array(z.object({
      id: z.string(),
      type: z.string(),
      [z.string()]: z.unknown()).optional(),
    })).optional(),
  })),
  created_at: z.number(),
  updated_at: z.number(),
  username: z.string().optional(),
  profile_image_url: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  | null,
  primary_email_address_id: z.string().optional(),
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
  unsafe_metadata: z.record(z.unknown()).optional(),
});

const UserDeletedSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
});

const OrganizationCreatedSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  created_by: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
  has_image: z.boolean(),
  logo_url: z.string().optional(),
  max_allowed_memberships: z.number(),
  admin_disable_self_deletion: z.boolean(),
  enabled: z.boolean(),
  created_by: z.string(),
  clerk_organization_id: z.string(),
});

const OrganizationUpdatedSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  created_by: z.string(),
  created_at: z.number(),
  updated_at: z.z.number(),
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
  has_image: z.boolean(),
  logo_url: z.string().optional(),
  max_allowed_memberships: z.number(),
  admin_disable_self_deletion: z.boolean(),
  enabled: z.boolean(),
  created_by: z.string(),
  clerk_organization_id: z.string(),
});

const OrganizationDeletedSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
});

const OrganizationMembershipCreatedSchema = z.object({
  id: z.string(),
  organization: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string().optional(),
    created_by: z.string(),
    created_at: z.number(),
    updated_at: z.number(),
    public_metadata: z.record(z.unknown()).optional(),
    private_metadata: z.record(z.unknown()).optional(),
    has_image: z.boolean(),
    logo_url: z.string().optional(),
    max_allowed_memberships: z.number(),
    admin_disable_self_deletion: z.boolean(),
    enabled: z.boolean(),
    created_by: z.string(),
    clerk_organization_id: z.string(),
  }),
  public_user_data: z.object({
    user_id: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    profile_image_url: z.string().optional(),
    email_address: z.string().email(),
  }),
  role: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
});

const OrganizationMembershipUpdatedSchema = z.object({
  id: z.string(),
  organization: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string().optional(),
    created_by: z.string(),
    created_at: z.number(),
    updated_at: z.number(),
    public_metadata: z.record(z.unknown()).optional(),
    private_metadata: z.record(z.unknown()).optional(),
    has_image: z.boolean(),
    logo_url: z.string().optional(),
    max_allowed_memberships: z.number(),
    admin_disable_self_deletion: z.boolean(),
    enabled: z.boolean(),
    created_by: z.string(),
    clerk_organization_id: z.string(),
  }),
  public_user_data: z.object({
    user_id: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    profile_image_url: z.string().optional(),
    email_address: z.string().email(),
  }),
  role: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
  | null,
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
});

const OrganizationMembershipDeletedSchema = z.object({
  id: z.string(),
  organization: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string().optional(),
    created_by: z.string(),
    created_at: z.number(),
    updated_at: z.number(),
    public_metadata: z.record(z.unknown()).optional(),
    private_metadata: z.record(z.unknown()).optional(),
    has_image: z.boolean(),
    logo_url: z.string().optional(),
    max_allowed_memberships: z.number(),
    admin_disable_self_deletion: z.object({
      enabled: z.boolean(),
    }).optional(),
    enabled: z.boolean(),
    created_by: z.string(),
    clerk_organization_id: z.string(),
  }),
  public_user_data: z.object({
    user_id: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    profile_image_url: z.string().optional(),
    email_address: z.string().email(),
  }),
  role: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
  | null,
  public_metadata: z.record(z.unknown()).optional(),
  private_metadata: z.record(z.unknown()).optional(),
});

async function handleUserEvent(
  eventType: string,
  data: unknown,
  clerkId: string
) {
  try {
    switch (eventType) {
      case 'user.created': {
        const validatedData = UserCreatedSchema.parse(data);
        
        // Create or update user in database
        await prisma.user.upsert({
          where: { clerkId: validatedData.id },
          update: {
            email: validatedData.email_addresses[0]?.email_address,
            name: `${validatedData.first_name || ''} ${validatedData.last_name || ''}`.trim() || 'User',
            avatar: validatedData.profile_image_url,
            plan: 'FREE',
            aiGenerationsUsed: 0,
            aiGenerationsLimit: 10,
            stripeCustomerId: null,
            createdAt: new Date(validatedData.created_at * 1000),
            updatedAt: new Date(validatedData.updated_at * 1000),
            styleProfile: validatedData.public_metadata || {},
          },
          create: {
            clerkId: validatedData.id,
            email: validatedData.email_addresses[0]?.email_address,
            name: `${validatedData.first_name || ''} ${validatedData.last_name || ''}`.trim() || 'User',
            avatar: validatedData.profile_image_url,
            plan: 'FREE',
            aiGenerationsUsed: 0,
            aiGenerationsLimit: 10,
            stripeCustomerId: null,
            styleProfile: validatedData.public_metadata || {},
            createdAt: new Date(validatedData.created_at * 1000),
            updatedAt: new Date(validatedData.updated_at * 1000),
          },
        });

        console.log(`✅ User created: ${validatedData.email_addresses[0]?.email_address}`);
        break;

      case 'user.updated': {
        const validatedData = UserUpdatedSchema.parse(data);
        
        // Update user in database
        await prisma.user.update({
          where: { clerkId: validatedData.id },
          data: {
            email: validatedData.email_addresses[0]?.email_address,
            name: `${validatedData.first_name || ''} ${validatedData.last_name || ''}`.trim() || 'User',
            avatar: validatedData.profile_image_url,
            updatedAt: new Date(validatedData.updated_at * 1000),
            styleProfile: validatedData.public_metadata || {},
          },
        });

        console.log(`✅ User updated: ${validatedData.email_addresses[0]?.email_address}`);
        break;

      case 'user.deleted': {
        const validatedData = UserDeletedSchema.parse(data);
        
        // Soft delete user in database
        await prisma.user.update({
          where: { clerkId: validatedData.id },
          data: {
            email: `deleted_${validatedData.id}`,
            name: 'Deleted User',
            avatar: null,
            updatedAt: new Date(),
          },
        });

        console.log(`✅ User deleted: ${validatedData.id}`);
        break;

      default:
        console.log(`ℹ️ Unknown user event: ${eventType}`);
    }
  } catch (error) {
    console.error(`❌ Error handling user event ${eventType}:`, error);
    throw error;
  }
}

async function handleOrganizationEvent(
  eventType: string,
  data: unknown,
  clerkId: string
) {
  try {
    switch (eventType) {
      case 'organization.created': {
        const validatedData = OrganizationCreatedSchema.parse(data);
        
        // Create organization in database
        await prisma.organization.create({
          data: {
            name: validatedData.name,
            slug: validatedData.slug || validatedData.name.toLowerCase().replace(/\s+/g, '-'),
            plan: 'FREE',
            ownerId: validatedData.created_by,
            stripeSubscriptionId: null,
            seats: validatedData.max_allowed_memberships || 5,
            brandKit: validatedData.public_metadata || {},
            createdAt: new Date(validatedData.created_at * 1000),
            updatedAt: new Date(validatedData.updated_at * 1000),
          },
        });

        console.log(`✅ Organization created: ${validatedData.name}`);
        break;

      case 'organization.updated': {
        const validatedData = OrganizationUpdatedSchema.parse(data);
        
        // Update organization in database
        await prisma.organization.update({
          where: { clerkId: validatedData.id },
          data: {
            name: validatedData.name,
            slug: validatedData.slug || validatedData.name.toLowerCase().replace(/\s+/g, '-'),
            updatedAt: new Date(validatedData.updated_at * 1000),
            brandKit: validatedData.public_metadata || {},
          },
        });

        console.log(`✅ Organization updated: ${validatedData.name}`);
        break;

      case 'organization.deleted': {
        const validatedData = OrganizationDeletedSchema.parse(data);
        
        // Soft delete organization in database
        await prisma.organization.update({
          where: { clerkId: validatedData.id },
          data: {
            name: `Deleted Organization`,
            slug: `deleted-${validatedData.id}`,
            updatedAt: new Date(),
          },
        });

        console.log(`✅ Organization deleted: ${validatedData.id}`);
        break;

      default:
        console.log(`ℹ️ Unknown organization event: ${eventType}`);
    }
  } catch (error) {
    console.error(`❌ Error handling organization event ${eventType}:`, error);
    throw error;
  }
}

async function handleOrganizationMembershipEvent(
  eventType: string,
  data: unknown,
  clerkId: string
) {
  try {
    switch (eventType) {
      case 'organizationMembership.created': {
        const validatedData = OrganizationMembershipCreatedSchema.parse(data);
        
        // Create organization member in database
        await prisma.organizationMember.create({
          data: {
            organizationId: validatedData.organization.clerk_organization_id,
            userId: validatedData.public_user_data.user_id,
            role: validatedData.role.toUpperCase() as 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER',
            joinedAt: new Date(validatedData.created_at * 1000),
          },
        });

        console.log(`✅ Organization member created: ${validatedData.public_user_data.email_address} -> ${validatedData.organization.name}`);
        break;

      case 'organizationMembership.updated': {
        const validatedData = OrganizationMembershipUpdatedSchema.parse(data);
        
        // Update organization member in database
        await prisma.organizationMember.update({
          where: { id: validatedData.id },
          data: {
            role: validatedData.role?.toUpperCase() as 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER' | null,
            updatedAt: validatedData.updated_at ? new Date(validatedData.updated_at * 1000) : new Date(),
          },
        });

        console.log(`✅ Organization member updated: ${validatedData.public_user_data?.email_address}`);
        break;

      case 'organizationMembership.deleted': {
        const validatedData = OrganizationMembershipDeletedSchema.parse(data);
        
        // Remove organization member from database
        await prisma.organizationMember.delete({
          where: { id: validatedData.id },
        });

        console.log(`✅ Organization member deleted: ${validatedData.public_user_data?.email_address}`);
        break;

      default:
        console.log(`ℹ️ Unknown organization membership event: ${eventType}`);
    }
  } catch (error) {
    console.error(`❌ Error handling organization membership event ${eventType}:`, error);
    throw error;
  }
}

export async function POST(req: NextRequest) {
  const evt = await Webhook.create(req);

  // Verify webhook signature
  if (evt.type === 'error' || !evt.data) {
    return NextResponse.json({ error: 'Invalid webhook' }, { status: 400 });
  }

  // Verify webhook secret
  const svixHeader = req.headers.get('svix-id');
  if (!svixHeader) {
    return NextResponse.json({ error: 'Missing svix-id header' }, { status: 400 });
  }

  try {
    const whsv = await Webhook.verify({
      payload: evt.data,
      svix_id: svixHeader,
      secret: webhookSecret,
    });
  } catch (err) {
    console.error('❌ Webhook verification failed:', err);
    return NextResponse.json({ error: 'Webhook verification failed' }, { status: 400 });
  }

  const { type, data } = evt.data;

  try {
    // Handle user events
    if (type.startsWith('user.')) {
      await handleUserEvent(type, data, evt.data.object.id);
    }
    
    // Handle organization events
    if (type.startsWith('organization.')) {
      await handleOrganizationEvent(type, data, evt.data.object.id);
    }
    
    // Handle organization membership events
    if (type.startsWith('organizationMembership.')) {
      await handleOrganizationMembershipEvent(type, data, evt.data.object.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

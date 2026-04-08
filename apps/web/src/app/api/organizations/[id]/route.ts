import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

const UpdateOrganizationSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  plan: z.enum(['FREE', 'PRO', 'TEAM', 'ENTERPRISE']).optional(),
  brandKit: z.object({}).optional(),
})

async function getCurrentDbUser(clerkUserId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkUserId)
    .single()

  return data
}

async function getOrganizationWithAccess(
  organizationId: string,
  userId: string
) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', organizationId)
    .single()

  return data
}

// GET /api/organizations/[id] - Get organization details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const organization = await getOrganizationWithAccess(id, user.id)
    
    if (!organization) {
      return NextResponse.json({ error: 'Organization not found or access denied' }, { status: 404 })
    }

    return NextResponse.json({ organization })
  } catch (error) {
    console.error('Failed to fetch organization:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization' },
      { status: 500 }
    )
  }
}

// PATCH /api/organizations/[id] - Update organization
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const organization = await getOrganizationWithAccess(id, user.id)
    
    if (!organization) {
      return NextResponse.json({ error: 'Organization not found or access denied' }, { status: 404 })
    }

    const body = await req.json()
    const validatedData = UpdateOrganizationSchema.parse(body)

    // TODO: Implement organization update logic with Supabase
    return NextResponse.json({ message: 'Organization update functionality not yet implemented' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid organization data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to update organization:', error)
    return NextResponse.json(
      { error: 'Failed to update organization' },
      { status: 500 }
    )
  }
}

// DELETE /api/organizations/[id] - Delete organization
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const organization = await getOrganizationWithAccess(id, user.id)
    
    if (!organization) {
      return NextResponse.json({ error: 'Organization not found or access denied' }, { status: 404 })
    }

    // TODO: Implement organization deletion logic with Supabase
    return NextResponse.json({ message: 'Organization deletion functionality not yet implemented' })
  } catch (error) {
    console.error('Failed to delete organization:', error)
    return NextResponse.json(
      { error: 'Failed to delete organization' },
      { status: 500 }
    )
  }
}

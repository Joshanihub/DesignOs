import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { z } from 'zod'

const InviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']),
})

const UpdateMemberRoleSchema = z.object({
  memberId: z.string(),
  role: z.enum(['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']),
})

async function getCurrentDbUser(clerkUserId: string) {
  return db.user.findUnique({
    where: { clerkId: clerkUserId },
    select: { id: true },
  })
}

async function getOrganizationWithAccess(
  organizationId: string,
  userId: string,
  roles?: Array<'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER'>
) {
  return db.organization.findFirst({
    where: {
      id: organizationId,
      OR: [
        { ownerId: userId },
        {
          members: {
            some: {
              userId,
              ...(roles ? { role: { in: roles } } : {}),
            },
          },
        },
      ],
    },
    select: { id: true, ownerId: true },
  })
}

export async function GET(
  _req: NextRequest,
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
      return NextResponse.json(
        { error: 'Organization not found or access denied' },
        { status: 404 }
      )
    }

    const members = await db.organizationMember.findMany({
      where: { organizationId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        joinedAt: 'asc',
      },
    })

    return NextResponse.json({ members })
  } catch (error) {
    console.error('Failed to fetch organization members:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization members' },
      { status: 500 }
    )
  }
}

export async function POST(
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
    const body = await req.json()
    const { email, role } = InviteMemberSchema.parse(body)

    const organization = await getOrganizationWithAccess(id, user.id, ['OWNER', 'ADMIN'])
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found or access denied' },
        { status: 404 }
      )
    }

    const userToInvite = await db.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, avatar: true },
    })

    if (!userToInvite) {
      return NextResponse.json(
        { error: 'User not found with this email' },
        { status: 404 }
      )
    }

    const existingMember = await db.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId: userToInvite.id,
        },
      },
      select: { id: true },
    })

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a member of this organization' },
        { status: 409 }
      )
    }

    const member = await db.organizationMember.create({
      data: {
        organizationId: id,
        userId: userToInvite.id,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: 'Member invited successfully',
      member,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to invite member:', error)
    return NextResponse.json(
      { error: 'Failed to invite member' },
      { status: 500 }
    )
  }
}

export async function PUT(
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
    const body = await req.json()
    const { memberId, role } = UpdateMemberRoleSchema.parse(body)

    const organization = await getOrganizationWithAccess(id, user.id, ['OWNER', 'ADMIN'])
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found or access denied' },
        { status: 404 }
      )
    }

    if (role === 'OWNER') {
      return NextResponse.json(
        { error: 'Cannot assign owner role through this endpoint' },
        { status: 400 }
      )
    }

    const existingMember = await db.organizationMember.findFirst({
      where: {
        id: memberId,
        organizationId: id,
      },
      select: { id: true },
    })

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Member not found in this organization' },
        { status: 404 }
      )
    }

    const updatedMember = await db.organizationMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: 'Member role updated successfully',
      member: updatedMember,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to update member role:', error)
    return NextResponse.json(
      { error: 'Failed to update member role' },
      { status: 500 }
    )
  }
}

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
    const { searchParams } = new URL(req.url)
    const memberId = searchParams.get('memberId')

    if (!memberId) {
      return NextResponse.json(
        { error: 'Member ID is required' },
        { status: 400 }
      )
    }

    const memberToRemove = await db.organizationMember.findFirst({
      where: {
        id: memberId,
        organizationId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    if (!memberToRemove) {
      return NextResponse.json(
        { error: 'Member not found in this organization' },
        { status: 404 }
      )
    }

    if (memberToRemove.role === 'OWNER') {
      return NextResponse.json(
        { error: 'Cannot remove organization owner' },
        { status: 400 }
      )
    }

    const organization = await getOrganizationWithAccess(id, user.id, ['OWNER', 'ADMIN'])
    const isSelfRemoval = memberToRemove.user.id === user.id

    if (!organization && !isSelfRemoval) {
      return NextResponse.json(
        { error: 'Organization not found or access denied' },
        { status: 404 }
      )
    }

    await db.organizationMember.delete({
      where: { id: memberId },
    })

    return NextResponse.json({ message: 'Member removed successfully' })
  } catch (error) {
    console.error('Failed to remove member:', error)
    return NextResponse.json(
      { error: 'Failed to remove member' },
      { status: 500 }
    )
  }
}

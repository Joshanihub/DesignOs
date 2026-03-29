import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { z } from 'zod'

const UpdateCommentSchema = z.object({
  content: z.string().min(1).max(2000).optional(),
  isResolved: z.boolean().optional(),
})

async function getCurrentDbUser(clerkUserId: string) {
  return db.user.findUnique({
    where: { clerkId: clerkUserId },
    select: { id: true },
  })
}

async function getCommentWithAccess(commentId: string, dbUserId: string) {
  return db.comment.findFirst({
    where: {
      id: commentId,
      project: {
        OR: [
          { userId: dbUserId },
          {
            organization: {
              members: {
                some: {
                  userId: dbUserId,
                },
              },
            },
          },
        ],
      },
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          avatar: true,
        },
      },
      project: {
        select: {
          id: true,
          name: true,
          organizationId: true,
          userId: true,
        },
      },
    },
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
    const comment = await getCommentWithAccess(id, user.id)

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    return NextResponse.json({ comment })
  } catch (error) {
    console.error('Failed to fetch comment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comment' },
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
    const validatedData = UpdateCommentSchema.parse(body)

    const comment = await getCommentWithAccess(id, user.id)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    const organizationRole = comment.project.organizationId
      ? await db.organizationMember.findFirst({
          where: {
            organizationId: comment.project.organizationId,
            userId: user.id,
            role: {
              in: ['OWNER', 'ADMIN', 'EDITOR'],
            },
          },
          select: { id: true },
        })
      : null

    const canEdit =
      comment.author.id === user.id ||
      comment.project.userId === user.id ||
      Boolean(organizationRole)

    if (!canEdit) {
      return NextResponse.json(
        { error: 'Insufficient permissions to edit this comment' },
        { status: 403 }
      )
    }

    const updatedComment = await db.comment.update({
      where: { id },
      data: validatedData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({ comment: updatedComment })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to update comment:', error)
    return NextResponse.json(
      { error: 'Failed to update comment' },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
    const comment = await getCommentWithAccess(id, user.id)

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    const organizationRole = comment.project.organizationId
      ? await db.organizationMember.findFirst({
          where: {
            organizationId: comment.project.organizationId,
            userId: user.id,
            role: {
              in: ['OWNER', 'ADMIN'],
            },
          },
          select: { id: true },
        })
      : null

    const canDelete =
      comment.author.id === user.id ||
      comment.project.userId === user.id ||
      Boolean(organizationRole)

    if (!canDelete) {
      return NextResponse.json(
        { error: 'Insufficient permissions to delete this comment' },
        { status: 403 }
      )
    }

    await db.comment.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Comment deleted successfully' })
  } catch (error) {
    console.error('Failed to delete comment:', error)
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    )
  }
}

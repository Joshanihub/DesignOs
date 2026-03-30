import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { z } from 'zod'

// Type declarations for Next.js modules
declare module 'next/server' {
  interface NextRequest extends Request {
    headers: Headers;
  }
}

const CreateCommentSchema = z.object({
  content: z.string().min(1).max(2000),
  elementId: z.string().optional(),
  parentId: z.string().optional(),
})

async function getCurrentDbUser(clerkUserId: string) {
  return db.user.findUnique({
    where: { clerkId: clerkUserId },
    select: { id: true },
  })
}

async function getAccessibleProject(projectId: string, dbUserId: string) {
  return db.project.findFirst({
    where: {
      id: projectId,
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
    select: { id: true },
  })
}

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
    const { searchParams } = new URL(req.url)
    const elementId = searchParams.get('elementId')
    const resolved = searchParams.get('resolved')

    const project = await getAccessibleProject(id, user.id)
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    const whereClause: {
      projectId: string
      elementId?: string
      isResolved?: boolean
    } = { projectId: id }

    if (elementId) {
      whereClause.elementId = elementId
    }

    if (resolved !== null) {
      whereClause.isResolved = resolved === 'true'
    }

    const comments = await db.comment.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ comments })
  } catch (error) {
    console.error('Failed to fetch comments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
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
    const validatedData = CreateCommentSchema.parse(body)

    const project = await getAccessibleProject(id, user.id)
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    if (validatedData.parentId) {
      const parentComment = await db.comment.findUnique({
        where: { id: validatedData.parentId },
        select: { projectId: true },
      })

      if (!parentComment || parentComment.projectId !== id) {
        return NextResponse.json(
          { error: 'Parent comment not found' },
          { status: 404 }
        )
      }
    }

    const comment = await db.comment.create({
      data: {
        content: validatedData.content,
        elementId: validatedData.elementId,
        projectId: id,
        authorId: user.id,
        parentId: validatedData.parentId,
      },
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

    return NextResponse.json({ comment })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to create comment:', error)
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    )
  }
}

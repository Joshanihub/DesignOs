import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'

import { getClientIp, rateLimit } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import {
  mergeProjectMetadata,
  mergeProjectMetadataObject,
  normalizeProjectForClient,
} from '@/lib/project-metadata'

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  htmlContent: z.string().optional(),
  cssContent: z.string().optional(),
  jsContent: z.string().optional(),
  componentTree: z.any().optional(),
  designTokens: z.any().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS', 'ANGULAR']).optional(),
  isPublished: z.boolean().optional(),
  isPasswordProtected: z.boolean().optional(),
  publishPassword: z.string().optional(),
  isStarred: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  folderId: z.string().nullable().optional(),
  folder: z.string().nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
})

async function getOwnedProject(projectId: string, clerkUserId: string) {
  const user = await db.user.findUnique({
    where: { clerkId: clerkUserId },
    select: { id: true },
  })

  if (!user) {
    return { user: null, project: null }
  }

  const project = await db.project.findFirst({
    where: {
      id: projectId,
      userId: user.id,
    },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      comments: {
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      shuffleHistory: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      aiGenerations: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      analytics: true,
    },
  })

  return { user, project }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`project_read:${userId}:${clientIp}:${id}`, 'API')

    const { user, project } = await getOwnedProject(id, userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    return NextResponse.json(normalizeProjectForClient(project))
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to fetch project:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`project_write:${userId}:${clientIp}:${id}`, 'DESIGNS_WRITE')

    const body = updateProjectSchema.parse(await req.json())
    const { user, project } = await getOwnedProject(id, userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (body.htmlContent !== undefined && body.htmlContent !== project.htmlContent) {
      const version = await (db as any).projectVersion.create({
        data: {
          projectId: id,
          name: `Version ${Date.now()}`,
          htmlContent: project.htmlContent || '',
          cssContent: project.cssContent,
          jsContent: project.jsContent,
          componentTree: project.componentTree || {},
          designTokens: project.designTokens || {},
          createdById: user.id,
        },
      })
    }

    const {
      isStarred,
      isArchived,
      folderId,
      folder,
      sortOrder,
      tags,
      metadata,
      ...projectFields
    } = body

    const nextMetadata = mergeProjectMetadata(
      mergeProjectMetadataObject((project as any).metadata, metadata),
      {
        isStarred,
        isArchived,
        folderId,
        folder,
        sortOrder,
        tags,
      }
    )

    const updatedProject = await (db as any).project.update({
      where: { id },
      data: {
        ...projectFields,
        metadata: nextMetadata as Prisma.InputJsonValue,
      },
      include: {
        _count: {
          select: {
            versions: true,
            comments: true,
            aiGenerations: true,
          },
        },
      },
    })

    return NextResponse.json(normalizeProjectForClient(updatedProject))
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to update project:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`project_delete:${userId}:${clientIp}:${id}`, 'DESIGNS_WRITE')

    const { user, project } = await getOwnedProject(id, userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    await db.project.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Project deleted successfully' })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to delete project:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

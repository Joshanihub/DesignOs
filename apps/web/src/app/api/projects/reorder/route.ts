import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'

import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { mergeProjectMetadata } from '@/lib/project-metadata'

const reorderSchema = z.object({
  projectIds: z.array(z.string()).min(1),
  folderId: z.string().nullable().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`project_reorder:${userId}:${clientIp}`, 'PROJECT_REORDER')

    const body = await req.json()
    const { projectIds, folderId } = validateInput(reorderSchema, body)

    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const projects = await (db as any).project.findMany({
      where: {
        id: { in: projectIds },
        userId: user.id,
      },
      select: {
        id: true,
        metadata: true,
      },
    })

    if (projects.length !== projectIds.length) {
      return NextResponse.json(
        { error: 'Some projects not found or access denied' },
        { status: 404 }
      )
    }

    await db.$transaction(
      projectIds.map((projectId, index) => {
        const project = projects.find((item: any) => item.id === projectId)

        return db.project.update({
          where: { id: projectId },
          data: {
            metadata: mergeProjectMetadata(project?.metadata, {
              sortOrder: index,
              folderId: folderId ?? null,
            }) as Prisma.InputJsonValue,
          },
        })
      })
    )

    return NextResponse.json({
      message: 'Projects reordered successfully',
      projectIds: projectIds.map((projectId, index) => ({
        id: projectId,
        sortOrder: index,
        folderId: folderId ?? null,
      })),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to reorder projects:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'

import { getClientIp, rateLimit, sanitizeQuery, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { mergeProjectMetadata, normalizeProjectForClient } from '@/lib/project-metadata'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  framework: z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS', 'ANGULAR']).default('HTML'),
  htmlContent: z.string().optional(),
  cssContent: z.string().optional(),
  jsContent: z.string().optional(),
  componentTree: z.any().optional(),
  designTokens: z.any().optional(),
  metadata: z.record(z.any()).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`api:${userId}:${clientIp}`, 'API')

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)
    const search = sanitizeQuery(searchParams.get('search') || '')

    validateInput(z.number().int().min(1).max(1000), page)
    validateInput(z.number().int().min(1).max(50), limit)
    validateInput(z.string().max(100), search)

    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const where = {
      userId: user.id,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    }

    const [projects, total] = await Promise.all([
      db.project.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: {
              versions: true,
              comments: true,
              aiGenerations: true,
            },
          },
        },
      }),
      db.project.count({ where }),
    ])

    return NextResponse.json({
      projects: projects.map(normalizeProjectForClient),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to fetch projects:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(req)
    await rateLimit(`project_create:${userId}:${clientIp}`, 'PROJECT_CREATE')

    const body = await req.json()
    const validatedData = validateInput(createProjectSchema, body)

    const user = await db.user.findUnique({
      where: { clerkId: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const planLimits = {
      FREE: { projects: 3 },
      PRO: { projects: 50 },
      TEAM: { projects: 200 },
      ENTERPRISE: { projects: 1000 },
    }

    const userPlanLimit = planLimits[user.plan as keyof typeof planLimits]?.projects || 3

    const projectCount = await db.project.count({
      where: { userId: user.id },
    })

    if (projectCount >= userPlanLimit) {
      return NextResponse.json(
        { error: `${user.plan} plan limited to ${userPlanLimit} projects` },
        { status: 403 }
      )
    }

    const slug = validatedData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 50)

    const uniqueSlug = `${slug}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`

    const project = await (db as any).project.create({
      data: {
        name: validatedData.name,
        description: validatedData.description,
        framework: validatedData.framework,
        slug: uniqueSlug,
        userId: user.id,
        htmlContent: validatedData.htmlContent ?? '',
        cssContent: validatedData.cssContent ?? '',
        jsContent: validatedData.jsContent ?? '',
        componentTree: validatedData.componentTree ?? { type: 'div', children: [] },
        designTokens: validatedData.designTokens ?? {},
        metadata: mergeProjectMetadata(validatedData.metadata, {
          isArchived: false,
          isStarred: false,
          sortOrder: projectCount,
        }) as Prisma.InputJsonValue,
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

    return NextResponse.json(normalizeProjectForClient(project))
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

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    console.error('Failed to create project:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

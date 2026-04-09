import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { createClerkSupabaseClientServer } from '@/lib/supabase/clerk-supabase'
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

    // HYBRID APPROACH: Use both Prisma and Supabase
    // Get user info from Prisma (existing system)
    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { id: true, plan: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get projects from Supabase with RLS (new system)
    const { client: supabase } = await createClerkSupabaseClientServer()
    
    if (!supabase) {
      console.warn('Supabase not configured, falling back to Prisma only')
      // Fallback to Prisma only if Supabase is not configured
      const prismaQuery: Prisma.ProjectFindManyArgs = {
        where: {
          userId: user.id,
          ...(search && {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }),
        },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }

      const [projects, totalCount] = await Promise.all([
        db.project.findMany(prismaQuery),
        db.project.count({ where: prismaQuery.where }),
      ])

      return NextResponse.json({
        projects: projects.map(normalizeProjectForClient),
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      })
    }
    
    let supabaseQuery = supabase
      .from('projects')
      .select('*', { count: 'exact' })
      .order('updated_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    // Add search filter if provided
    if (search) {
      supabaseQuery = supabaseQuery.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data: projects, error, count } = await supabaseQuery

    if (error) {
      console.error('Supabase error:', error)
      // Fallback to Prisma if Supabase fails
      console.log('Falling back to Prisma...')
      
      const where = {
        userId: user.id,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }),
      }

      const [prismaProjects, prismaTotal] = await Promise.all([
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
        projects: prismaProjects.map(normalizeProjectForClient),
        pagination: {
          page,
          limit,
          total: prismaTotal,
          pages: Math.ceil(prismaTotal / limit),
        },
        source: 'prisma-fallback',
      })
    }

    // Get additional data from Prisma for enhanced features
    const enhancedProjects = await Promise.all(
      (projects || []).map(async (project) => {
        const prismaProject = await db.project.findUnique({
          where: { slug: project.slug },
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

        return prismaProject ? normalizeProjectForClient(prismaProject) : {
          ...project,
          _count: { versions: 0, comments: 0, aiGenerations: 0 },
        }
      })
    )

    return NextResponse.json({
      projects: enhancedProjects,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit),
      },
      source: 'supabase',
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

    // Get user info from Prisma
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check plan limits using Prisma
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

    // Create in both systems for data consistency
    const slug = validatedData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 50)

    const uniqueSlug = `${slug}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`

    // Create in Supabase first (with RLS)
    const { client: supabase } = await createClerkSupabaseClientServer()
    
    if (!supabase) {
      console.warn('Supabase not configured, creating project in Prisma only')
      // Fallback to Prisma only if Supabase is not configured
      const prismaProject = await (db as any).project.create({
        data: {
          name: validatedData.name,
          description: validatedData.description,
          framework: validatedData.framework,
          slug: uniqueSlug,
          htmlContent: validatedData.htmlContent ?? '',
          cssContent: validatedData.cssContent ?? '',
          jsContent: validatedData.jsContent ?? '',
          componentTree: validatedData.componentTree ?? { type: 'div', children: [] },
          designTokens: validatedData.designTokens ?? {},
          metadata: mergeProjectMetadata(validatedData.metadata, {
            isArchived: false,
            isStarred: false,
            sortOrder: projectCount,
          }),
          userId: user.id,
        },
      })

      return NextResponse.json({
        project: normalizeProjectForClient(prismaProject),
        message: 'Project created successfully (Prisma only)',
      })
    }
    
    const { data: supabaseProject, error: supabaseError } = await supabase
      .from('projects')
      .insert({
        name: validatedData.name,
        description: validatedData.description,
        framework: validatedData.framework,
        slug: uniqueSlug,
        html_content: validatedData.htmlContent ?? '',
        css_content: validatedData.cssContent ?? '',
        js_content: validatedData.jsContent ?? '',
        component_tree: validatedData.componentTree ?? { type: 'div', children: [] },
        design_tokens: validatedData.designTokens ?? {},
        metadata: mergeProjectMetadata(validatedData.metadata, {
          isArchived: false,
          isStarred: false,
          sortOrder: projectCount,
        }),
        // user_id is automatically set by RLS policy
      })
      .select()
      .single()

    if (supabaseError) {
      console.error('Supabase error:', supabaseError)
      return NextResponse.json(
        { error: 'Failed to create project in Supabase', details: supabaseError },
        { status: 500 }
      )
    }

    // Also create in Prisma for compatibility
    const prismaProject = await (db as any).project.create({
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
        }),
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

    return NextResponse.json({
      ...normalizeProjectForClient(prismaProject),
      supabase_id: supabaseProject.id,
      source: 'hybrid',
    })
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

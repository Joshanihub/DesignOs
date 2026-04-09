import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const auth = vi.fn()
  const rateLimit = vi.fn()
  const getClientIp = vi.fn(() => '127.0.0.1')
  const sanitizeQuery = vi.fn((value: string) => value)
  const validateInput = vi.fn((schema: { parse: (value: unknown) => unknown }, data: unknown) => schema.parse(data))

  const db = {
    user: {
      findUnique: vi.fn(),
    },
    project: {
      count: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    projectVersion: {
      create: vi.fn(),
    },
  }

  return {
    auth,
    rateLimit,
    getClientIp,
    sanitizeQuery,
    validateInput,
    db,
  }
})

vi.mock('@clerk/nextjs/server', () => ({
  auth: mocks.auth,
}))

vi.mock('@designos/db', () => ({
  db: mocks.db,
}))

vi.mock('@/lib/security', () => ({
  rateLimit: mocks.rateLimit,
  getClientIp: mocks.getClientIp,
  sanitizeQuery: mocks.sanitizeQuery,
  validateInput: mocks.validateInput,
}))

describe('Project Lifecycle APIs', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.mockResolvedValue({ userId: 'clerk-user-1' })
    mocks.rateLimit.mockResolvedValue(undefined)
  })

  it('creates a project with normalized UI metadata', async () => {
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      plan: 'FREE',
    })
    mocks.db.project.count.mockResolvedValue(0)
    mocks.db.project.create.mockResolvedValue({
      id: 'project-1',
      name: 'Launch Site',
      slug: 'launch-site-abc123',
      userId: 'db-user-1',
      metadata: {
        isArchived: false,
        isStarred: false,
        sortOrder: 0,
      },
      createdAt: new Date('2026-03-29T00:00:00.000Z'),
      updatedAt: new Date('2026-03-29T00:00:00.000Z'),
      _count: {
        versions: 0,
        comments: 0,
        aiGenerations: 0,
      },
    })

    const { POST } = await import('@/app/api/projects/route')
    const response = await POST(
      new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Launch Site',
          framework: 'HTML',
        }),
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.db.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Launch Site',
          userId: 'db-user-1',
          metadata: expect.objectContaining({
            isArchived: false,
            isStarred: false,
            sortOrder: 0,
          }),
        }),
      })
    )

    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        id: 'project-1',
        isArchived: false,
        isStarred: false,
        sortOrder: 0,
      })
    )
  })

  it('updates a project, snapshots the previous version, and preserves metadata-backed UI state', async () => {
    mocks.db.user.findUnique.mockResolvedValue({ id: 'db-user-1' })
    mocks.db.project.findFirst.mockResolvedValue({
      id: 'project-1',
      name: 'Launch Site',
      userId: 'db-user-1',
      htmlContent: '<div>old</div>',
      cssContent: '',
      jsContent: '',
      componentTree: { type: 'div', children: [] },
      designTokens: {},
      metadata: {
        isArchived: false,
        isStarred: false,
        folder: 'Inbox',
        sortOrder: 2,
      },
      versions: [],
      comments: [],
      shuffleHistory: [],
      aiGenerations: [],
      analytics: [],
      updatedAt: new Date('2026-03-29T00:00:00.000Z'),
      createdAt: new Date('2026-03-28T00:00:00.000Z'),
    })
    mocks.db.projectVersion.create.mockResolvedValue({ id: 'version-1' })
    mocks.db.project.update.mockResolvedValue({
      id: 'project-1',
      name: 'Launch Site v2',
      metadata: {
        isArchived: true,
        isStarred: true,
        folder: 'Archive',
        sortOrder: 7,
      },
      createdAt: new Date('2026-03-28T00:00:00.000Z'),
      updatedAt: new Date('2026-03-29T01:00:00.000Z'),
      _count: {
        versions: 1,
        comments: 0,
        aiGenerations: 0,
      },
    })

    const { PUT } = await import('@/app/api/projects/[id]/route')
    const response = await PUT(
      new NextRequest('http://localhost:3000/api/projects/project-1', {
        method: 'PUT',
        body: JSON.stringify({
          name: 'Launch Site v2',
          htmlContent: '<div>new</div>',
          isStarred: true,
          isArchived: true,
          folder: 'Archive',
          sortOrder: 7,
        }),
      }),
      { params: Promise.resolve({ id: 'project-1' }) }
    )

    expect(response.status).toBe(200)
    expect(mocks.db.projectVersion.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          projectId: 'project-1',
          htmlContent: '<div>old</div>',
          createdById: 'db-user-1',
        }),
      })
    )
    expect(mocks.db.project.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'project-1' },
        data: expect.objectContaining({
          name: 'Launch Site v2',
          htmlContent: '<div>new</div>',
          metadata: expect.objectContaining({
            isArchived: true,
            isStarred: true,
            folder: 'Archive',
            sortOrder: 7,
          }),
        }),
      })
    )

    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        id: 'project-1',
        isArchived: true,
        isStarred: true,
        folder: 'Archive',
        sortOrder: 7,
      })
    )
  })

  it('enforces publish limits by plan before exposing a project publicly', async () => {
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      plan: 'FREE',
    })
    mocks.db.project.findFirst.mockResolvedValue({
      id: 'project-1',
      slug: 'launch-site-abc123',
      isPublished: false,
      userId: 'db-user-1',
    })
    mocks.db.project.count.mockResolvedValue(1)

    const { PATCH } = await import('@/app/api/projects/[id]/publish/route')
    const response = await PATCH(
      new NextRequest('http://localhost:3000/api/projects/project-1/publish', {
        method: 'PATCH',
        body: JSON.stringify({
          isPublished: true,
        }),
      }),
      { params: Promise.resolve({ id: 'project-1' }) }
    )

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      error: 'FREE plan limited to 1 published projects',
    })
  })
})

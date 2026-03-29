import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const auth = vi.fn()
  const anthropicCreate = vi.fn()
  const db = {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    aIGeneration: {
      create: vi.fn(),
    },
  }

  return {
    auth,
    anthropicCreate,
    db,
  }
})

vi.mock('@clerk/nextjs/server', () => ({
  auth: mocks.auth,
}))

vi.mock('@designos/db', () => ({
  db: mocks.db,
}))

vi.mock('@anthropic-ai/sdk', () => ({
  Anthropic: vi.fn().mockImplementation(() => ({
    messages: {
      create: mocks.anthropicCreate,
    },
  })),
}))

describe('AI Generation Flow API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.mockResolvedValue({ userId: 'clerk-user-1', sessionClaims: {} })
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      plan: 'FREE',
      aiGenerationsUsed: 2,
      aiGenerationsLimit: 10,
      organizationMembers: [],
    })
    mocks.db.user.update.mockResolvedValue(undefined)
    mocks.db.aIGeneration.create.mockResolvedValue({ id: 'gen-1' })
    mocks.anthropicCreate.mockResolvedValue({
      content: [
        {
          type: 'text',
          text: '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{background:#000;color:#fff}main{display:grid;min-height:100vh;place-items:center}</style></head><body><main aria-label="app"><h1>Launch faster</h1><p>Responsive product marketing page for a SaaS team.</p></main><script>console.log("ok")</script></body></html>',
        },
      ],
      usage: {
        input_tokens: 100,
        output_tokens: 500,
      },
    })
  })

  it('returns validation errors for invalid generation requests', async () => {
    const { POST } = await import('@/app/api/ai/generate/route')

    const response = await POST(
      new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: '',
        }),
      })
    )

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
        }),
      })
    )
  })

  it('generates a design, logs usage, and increments the user counter', async () => {
    const { POST } = await import('@/app/api/ai/generate/route')

    const response = await POST(
      new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Create a responsive SaaS landing page with pricing and testimonials',
          mode: 'landing-page',
          style: 'modern',
          industry: 'saas',
          framework: 'HTML',
        }),
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.anthropicCreate).toHaveBeenCalledTimes(1)
    expect(mocks.db.user.update).toHaveBeenCalledWith({
      where: { id: 'db-user-1' },
      data: {
        aiGenerationsUsed: {
          increment: 1,
        },
      },
    })
    expect(mocks.db.aIGeneration.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'db-user-1',
          prompt: 'Create a responsive SaaS landing page with pricing and testimonials',
        }),
      })
    )

    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          html: expect.stringContaining('<!DOCTYPE html>'),
          metadata: expect.objectContaining({
            framework: 'HTML',
          }),
        }),
      })
    )
  })

  it('blocks generation when the user has exhausted their plan quota', async () => {
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      plan: 'FREE',
      aiGenerationsUsed: 10,
      aiGenerationsLimit: 10,
      organizationMembers: [],
    })

    const { POST } = await import('@/app/api/ai/generate/route')
    const response = await POST(
      new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Create a dashboard',
        }),
      })
    )

    expect(response.status).toBe(429)
    expect(mocks.anthropicCreate).not.toHaveBeenCalled()
    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        error: expect.objectContaining({
          code: 'PLAN_LIMITED',
          message: 'AI generation limit reached',
        }),
      })
    )
  })
})

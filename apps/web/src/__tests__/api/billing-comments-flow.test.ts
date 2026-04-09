import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const auth = vi.fn()
  const currentUser = vi.fn()
  const createBillingPortalSession = vi.fn()

  const stripe = {
    customers: {
      create: vi.fn(),
    },
    checkout: {
      sessions: {
        create: vi.fn(),
      },
    },
  }

  const db = {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    project: {
      findFirst: vi.fn(),
    },
    comment: {
      findUnique: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    organizationMember: {
      findFirst: vi.fn(),
    },
  }

  return {
    auth,
    currentUser,
    createBillingPortalSession,
    stripe,
    db,
  }
})

vi.mock('@clerk/nextjs/server', () => ({
  auth: mocks.auth,
  currentUser: mocks.currentUser,
}))

vi.mock('@designos/db', () => ({
  db: mocks.db,
}))

vi.mock('@/lib/stripe', () => ({
  stripe: mocks.stripe,
  createBillingPortalSession: mocks.createBillingPortalSession,
}))

describe('Billing and Collaboration Flow APIs', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.mockResolvedValue({ userId: 'clerk-user-1' })
  })

  it('creates a Stripe checkout session and backfills the customer id for billing', async () => {
    mocks.currentUser.mockResolvedValue({
      id: 'clerk-user-1',
      firstName: 'Ada',
      lastName: 'Lovelace',
      primaryEmailAddress: {
        emailAddress: 'ada@example.com',
      },
    })
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      stripeCustomerId: null,
    })
    mocks.stripe.customers.create.mockResolvedValue({ id: 'cus_123' })
    mocks.stripe.checkout.sessions.create.mockResolvedValue({ id: 'cs_test_123' })
    mocks.db.user.update.mockResolvedValue(undefined)

    const { POST } = await import('@/app/api/stripe/checkout/route')
    const response = await POST(
      new NextRequest('http://localhost:3000/api/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify({
          priceId: 'price_pro',
        }),
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.stripe.customers.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ada@example.com',
        metadata: expect.objectContaining({
          clerkId: 'clerk-user-1',
          dbUserId: 'db-user-1',
        }),
      })
    )
    expect(mocks.db.user.update).toHaveBeenCalledWith({
      where: { id: 'db-user-1' },
      data: { stripeCustomerId: 'cus_123' },
    })
    expect(mocks.stripe.checkout.sessions.create).toHaveBeenCalled()
    await expect(response.json()).resolves.toEqual({ sessionId: 'cs_test_123' })
  })

  it('returns a missing-subscription error when billing portal is requested without a Stripe customer', async () => {
    mocks.db.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
      stripeCustomerId: null,
    })

    const { POST } = await import('@/app/api/stripe/portal/route')
    const response = await POST(
      new NextRequest('http://localhost:3000/api/stripe/portal', {
        method: 'POST',
      })
    )

    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toEqual({
      error: 'No active subscription found',
    })
  })

  it('rejects comment replies that point at a parent comment from another project', async () => {
    mocks.db.user.findUnique.mockResolvedValue({ id: 'db-user-1' })
    mocks.db.project.findFirst.mockResolvedValue({ id: 'project-1' })
    mocks.db.comment.findUnique.mockResolvedValue({
      id: 'comment-parent',
      projectId: 'other-project',
    })

    const { POST } = await import('@/app/api/projects/[id]/comments/route')
    const response = await POST(
      new NextRequest('http://localhost:3000/api/projects/project-1/comments', {
        method: 'POST',
        body: JSON.stringify({
          content: 'Replying in the wrong place',
          parentId: 'comment-parent',
        }),
      }),
      { params: Promise.resolve({ id: 'project-1' }) }
    )

    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toEqual({
      error: 'Parent comment not found',
    })
  })

  it('blocks comment edits from users without author, owner, or org-editor access', async () => {
    mocks.db.user.findUnique.mockResolvedValue({ id: 'db-user-1' })
    mocks.db.comment.findFirst.mockResolvedValue({
      id: 'comment-1',
      content: 'Original',
      author: {
        id: 'db-user-2',
        name: 'Other User',
        avatar: null,
      },
      project: {
        id: 'project-1',
        name: 'Launch Site',
        organizationId: null,
        userId: 'db-owner-1',
      },
    })

    const { PATCH } = await import('@/app/api/comments/[id]/route')
    const response = await PATCH(
      new NextRequest('http://localhost:3000/api/comments/comment-1', {
        method: 'PATCH',
        body: JSON.stringify({
          content: 'Hijacked edit',
        }),
      }),
      { params: Promise.resolve({ id: 'comment-1' }) }
    )

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      error: 'Insufficient permissions to edit this comment',
    })
  })
})

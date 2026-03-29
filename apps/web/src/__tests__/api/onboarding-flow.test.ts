import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const auth = vi.fn()
  const rateLimit = vi.fn()
  const getClientIp = vi.fn(() => '127.0.0.1')
  const clerkUpdateUser = vi.fn()
  const prisma = {
    $connect: vi.fn(),
    $disconnect: vi.fn(),
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  }

  return {
    auth,
    rateLimit,
    getClientIp,
    clerkUpdateUser,
    prisma,
  }
})

vi.mock('@clerk/nextjs/server', () => ({
  auth: mocks.auth,
  clerkClient: vi.fn(async () => ({
    users: {
      updateUser: mocks.clerkUpdateUser,
    },
  })),
}))

vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(() => mocks.prisma),
}))

vi.mock('@/lib/security', () => ({
  rateLimit: mocks.rateLimit,
  getClientIp: mocks.getClientIp,
  validateInput: (schema: { parse: (value: unknown) => unknown }, data: unknown) => schema.parse(data),
}))

describe('Onboarding Flow API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.mockResolvedValue({ userId: 'clerk-user-1' })
    mocks.rateLimit.mockResolvedValue(undefined)
    mocks.prisma.$connect.mockResolvedValue(undefined)
    mocks.prisma.$disconnect.mockResolvedValue(undefined)
    mocks.prisma.user.findUnique.mockResolvedValue({
      id: 'db-user-1',
      clerkId: 'clerk-user-1',
    })
    mocks.prisma.user.update.mockResolvedValue({
      id: 'db-user-1',
      name: 'Ada Lovelace',
      styleProfile: {
        role: 'developer',
        experience: 'advanced',
        onboardingCompleted: true,
      },
    })
    mocks.clerkUpdateUser.mockResolvedValue(undefined)
  })

  it('rejects unauthenticated onboarding submissions', async () => {
    mocks.auth.mockResolvedValue({ userId: null })
    const { POST } = await import('@/app/api/user/onboarding/route')

    const response = await POST(
      new NextRequest('http://localhost:3000/api/user/onboarding', {
        method: 'POST',
        body: JSON.stringify({}),
      })
    )

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' })
  })

  it('persists onboarding data and updates Clerk metadata', async () => {
    const { POST } = await import('@/app/api/user/onboarding/route')

    const response = await POST(
      new NextRequest('http://localhost:3000/api/user/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          firstName: 'Ada',
          lastName: 'Lovelace',
          company: 'Analytical Engines',
          role: 'developer',
          experience: 'advanced',
        }),
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.rateLimit).toHaveBeenCalledWith('onboarding:clerk-user-1:127.0.0.1', 'AUTH')
    expect(mocks.prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'db-user-1' },
        data: expect.objectContaining({
          name: 'Ada Lovelace',
          styleProfile: expect.objectContaining({
            company: 'Analytical Engines',
            role: 'developer',
            experience: 'advanced',
            onboardingCompleted: true,
          }),
        }),
      })
    )
    expect(mocks.clerkUpdateUser).toHaveBeenCalledWith(
      'clerk-user-1',
      expect.objectContaining({
        publicMetadata: expect.objectContaining({
          onboardingCompleted: true,
        }),
      })
    )

    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({
        success: true,
        user: expect.objectContaining({
          id: 'db-user-1',
        }),
      })
    )
  })
})

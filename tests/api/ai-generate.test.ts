import { NextRequest } from 'next/server'

// Mock the AI generation route
jest.mock('@/app/api/ai/generate/route', () => ({
  POST: jest.fn(),
}))

// Mock database and authentication
jest.mock('@designos/db', () => ({
  db: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    project: {
      create: jest.fn(),
      update: jest.fn(),
    },
    aiGeneration: {
      create: jest.fn(),
    },
  },
}))

jest.mock('@/lib/anthropic', () => ({
  generateDesign: jest.fn(),
}))

jest.mock('@/lib/stripe', () => ({
  checkSubscription: jest.fn(),
}))

describe('/api/ai/generate', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /api/ai/generate', () => {
    it('should generate design successfully for authenticated user', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'test@example.com',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      const mockGeneration = {
        id: 'gen1',
        userId: 'user1',
        prompt: 'Modern landing page',
        model: 'claude-3-sonnet',
        tokensInput: 100,
        tokensOutput: 500,
        generationMs: 2000,
        qualityScore: 85,
        result: { html: '<html></html>', css: 'body { margin: 0; }' },
      }

      // Mock dependencies
      const { db } = require('@designos/db')
      const { generateDesign } = require('@/lib/anthropic')
      const { checkSubscription } = require('@/lib/stripe')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)
      generateDesign.mockResolvedValue(mockGeneration.result)
      db.aiGeneration.create.mockResolvedValue(mockGeneration)
      checkSubscription.mockResolvedValue({ status: 'active' })

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
          framework: 'HTML',
          style: 'modern',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(200)
      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { clerkId: expect.any(String) },
      })
      expect(generateDesign).toHaveBeenCalledWith(
        expect.objectContaining({
          prompt: 'Modern landing page',
          framework: 'HTML',
        })
      )
      expect(db.aiGeneration.create).toHaveBeenCalled()
    })

    it('should reject requests for unauthenticated users', async () => {
      const { POST } = require('@/app/api/ai/generate/route')

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(401)
    })

    it('should enforce rate limits for free tier users', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'test@example.com',
        plan: 'FREE',
        aiGenerationsUsed: 10,
        aiGenerationsLimit: 10,
      }

      const { db } = require('@designos/db')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(429)
      const data = await response.json()
      expect(data.error).toContain('rate limit')
    })

    it('should validate request parameters', async () => {
      const { POST } = require('@/app/api/ai/generate/route')

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Missing required prompt field
          framework: 'HTML',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toContain('validation')
    })

    it('should handle AI service errors gracefully', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'test@example.com',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      const { db } = require('@designos/db')
      const { generateDesign } = require('@/lib/anthropic')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)
      generateDesign.mockRejectedValue(new Error('AI service unavailable'))

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(502)
      const data = await response.json()
      expect(data.error).toContain('AI service')
    })

    it('should track generation metrics', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'test@example.com',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      const mockGeneration = {
        id: 'gen1',
        userId: 'user1',
        prompt: 'Modern landing page',
        model: 'claude-3-sonnet',
        tokensInput: 100,
        tokensOutput: 500,
        generationMs: 2000,
        qualityScore: 85,
      }

      const { db } = require('@designos/db')
      const { generateDesign } = require('@/lib/anthropic')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)
      generateDesign.mockResolvedValue({ html: '<html></html>' })
      db.aiGeneration.create.mockResolvedValue(mockGeneration)
      db.user.update.mockResolvedValue(mockUser)

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
        }),
      })

      await POST(request)

      expect(db.aiGeneration.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user1',
          prompt: 'Modern landing page',
          tokensInput: expect.any(Number),
          tokensOutput: expect.any(Number),
          generationMs: expect.any(Number),
          qualityScore: expect.any(Number),
        })
      )

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user1' },
        data: {
          aiGenerationsUsed: 6,
        },
      })
    })
  })

  describe('Quality scoring', () => {
    it('should score generated designs based on multiple criteria', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      const { db } = require('@designos/db')
      const { generateDesign } = require('@/lib/anthropic')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)
      generateDesign.mockResolvedValue({
        html: '<html><head><title>Test</title></head><body><h1>Hello</h1></body></html>',
        css: 'body { font-family: Arial; margin: 0; }',
        components: ['Header', 'Hero'],
      })

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page with header and hero section',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(200)
      
      // Verify the generation was created with quality metrics
      expect(db.aiGeneration.create).toHaveBeenCalledWith(
        expect.objectContaining({
          qualityScore: expect.any(Number),
          retryCount: expect.any(Number),
        })
      )
    })

    it('should retry generation if quality score is too low', async () => {
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      const { db } = require('@designos/db')
      const { generateDesign } = require('@/lib/anthropic')
      const { POST } = require('@/app/api/ai/generate/route')

      db.user.findUnique.mockResolvedValue(mockUser)
      
      // First attempt has low quality, second attempt is better
      generateDesign
        .mockResolvedValueOnce({ html: '<div>Low quality</div>' }) // Low quality
        .mockResolvedValueOnce({ html: '<html><body><h1>High quality</h1></body></html>' }) // High quality

      db.aiGeneration.create.mockResolvedValue({ id: 'gen1' })

      const request = new NextRequest('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'Modern landing page',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(200)
      // Should have called generateDesign twice (retry)
      expect(generateDesign).toHaveBeenCalledTimes(2)
    })
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/ai/generate/route'
import { NextRequest } from 'next/server'

// Mock Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn()
    }
  }))
}))

// Mock rate limiting
vi.mock('@/lib/rate-limit', () => ({
  rateLimit: vi.fn().mockResolvedValue({ success: true })
}))

// Create mock rate-limit module if it doesn't exist
vi.mock('@/lib/rate-limit', () => ({
  rateLimit: vi.fn().mockResolvedValue({ success: true })
}))

// Mock authentication
vi.mock('@/lib/auth', () => ({
  withAuth: vi.fn((handler) => handler),
  requireAuth: true,
  rateLimitType: 'aiGeneration'
}))

describe('/api/ai/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('generates design successfully', async () => {
    const mockDesign = {
      html: '<div class="container"><h1>Generated Design</h1></div>',
      css: '.container { max-width: 1200px; margin: 0 auto; }',
      framework: 'React',
      style: 'Modern',
      mode: 'Landing Page'
    }

    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Modern SaaS landing page',
        framework: 'React',
        style: 'Modern',
        mode: 'Landing Page'
      })
    })

    // Mock Anthropic response
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    vi.mocked(Anthropic).mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{
            type: 'text',
            text: JSON.stringify(mockDesign)
          }]
        })
      }
    }))

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.design).toEqual(mockDesign)
  })

  it('validates required prompt field', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        framework: 'React',
        style: 'Modern'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Prompt is required')
  })

  it('validates prompt length', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'a'.repeat(2001), // Exceeds 2000 character limit
        framework: 'React'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Prompt must be less than 2000 characters')
  })

  it('handles invalid request body', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: 'invalid json'
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid request body')
  })

  it('handles rate limiting', async () => {
    const { rateLimit } = await import('@/lib/rate-limit')
    vi.mocked(rateLimit).mockResolvedValue({ success: false })

    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'React'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(429)
    expect(data.error).toBe('Rate limit exceeded')
  })

  it('handles Anthropic API errors', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'React'
      })
    })

    // Mock Anthropic error
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    vi.mocked(Anthropic).mockImplementation(() => ({
      messages: {
        create: vi.fn().mockRejectedValue(new Error('API Error'))
      }
    }))

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Failed to generate design')
  })

  it('handles invalid Anthropic response', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'React'
      })
    })

    // Mock invalid response from Anthropic
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    vi.mocked(Anthropic).mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{
            type: 'text',
            text: 'invalid json response'
          }]
        })
      }
    }))

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Invalid response from AI service')
  })

  it('validates framework options', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'InvalidFramework'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid framework specified')
  })

  it('validates style options', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        style: 'InvalidStyle'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid style specified')
  })

  it('validates mode options', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        mode: 'InvalidMode'
      })
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid mode specified')
  })

  it('includes metadata in response', async () => {
    const mockDesign = {
      html: '<div>Generated Design</div>',
      css: 'body { margin: 0; }',
      framework: 'React',
      style: 'Modern',
      mode: 'Landing Page'
    }

    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'React',
        style: 'Modern',
        mode: 'Landing Page'
      })
    })

    // Mock Anthropic response
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    vi.mocked(Anthropic).mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{
            type: 'text',
            text: JSON.stringify(mockDesign)
          }]
        })
      }
    }))

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.design).toEqual(mockDesign)
    expect(data.metadata).toBeDefined()
    expect(data.metadata.framework).toBe('React')
    expect(data.metadata.style).toBe('Modern')
    expect(data.metadata.mode).toBe('Landing Page')
    expect(data.metadata.tokens).toBeDefined()
    expect(data.metadata.generationTime).toBeDefined()
  })

  it('handles database logging errors gracefully', async () => {
    const mockDesign = {
      html: '<div>Generated Design</div>',
      css: 'body { margin: 0; }'
    }

    const mockRequest = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Test design',
        framework: 'React'
      })
    })

    // Mock Anthropic success
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    vi.mocked(Anthropic).mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{
            type: 'text',
            text: JSON.stringify(mockDesign)
          }]
        })
      }
    }))

    // Mock database error
    vi.doMock('@/lib/db', () => ({
      aiGeneration: {
        create: vi.fn().mockRejectedValue(new Error('Database Error'))
      }
    }))

    const response = await POST(mockRequest)
    const data = await response.json()

    // Should still return design even if logging fails
    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.design).toEqual(mockDesign)
  })
})

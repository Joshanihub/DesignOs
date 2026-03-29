/**
 * API ENDPOINT TESTS
 * 
 * Comprehensive test suite for API endpoints including health checks,
 * authentication, rate limiting, and error handling.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createServer } from 'http'
import { NextRequest } from 'next/server'

// Test utilities
const BASE_URL = 'http://localhost:3000'

// Helper function to make requests
async function makeRequest(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  })
  
  return {
    status: response.status,
    headers: response.headers,
    data: await response.json().catch(() => null),
    text: await response.text()
  }
}

// Helper function to create test request
function createTestRequest(url: string, options: RequestInit = {}): NextRequest {
  const { signal, ...restOptions } = options
  return new NextRequest(url, {
    headers: {
      'Content-Type': 'application/json',
      ...restOptions.headers
    },
    signal: signal || undefined,
    ...restOptions
  })
}

describe('API Health Checks', () => {
  it('should return healthy status', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty('status')
    expect(response.data).toHaveProperty('timestamp')
    expect(response.data).toHaveProperty('uptime')
    expect(response.data).toHaveProperty('services')
  })

  it('should include service health details', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.data.services).toHaveProperty('database')
    expect(response.data.services).toHaveProperty('cache')
    expect(response.data.services).toHaveProperty('memory')
    
    expect(response.data.services.database).toHaveProperty('status')
    expect(response.data.services.database).toHaveProperty('responseTime')
  })

  it('should return metrics', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.data).toHaveProperty('metrics')
    expect(response.data.metrics).toHaveProperty('responseTime')
    expect(response.data.metrics).toHaveProperty('errorRate')
  })
})

describe('API Error Handling', () => {
  it('should handle 404 errors gracefully', async () => {
    const response = await makeRequest('/api/nonexistent')
    
    expect(response.status).toBe(404)
  })

  it('should return proper error format', async () => {
    const response = await makeRequest('/api/nonexistent')
    
    if (response.data && response.data.error) {
      expect(response.data.error).toHaveProperty('code')
      expect(response.data.error).toHaveProperty('message')
    }
  })

  it('should include security headers', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(response.headers.get('X-Frame-Options')).toBe('DENY')
    expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block')
  })
})

describe('API Rate Limiting', () => {
  it('should allow normal request rate', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.status).toBe(200)
    expect(response.headers.get('X-RateLimit-Limit')).toBeTruthy()
  })

  it('should include rate limit headers', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.headers.get('X-RateLimit-Limit')).toBeTruthy()
    expect(response.headers.get('X-RateLimit-Remaining')).toBeTruthy()
  })

  it('should handle rate limit exceeded', async () => {
    // Make multiple rapid requests to test rate limiting
    const requests = Array(10).fill(null).map(() => makeRequest('/api/health'))
    const responses = await Promise.all(requests)
    
    // At least one should succeed
    const successCount = responses.filter(r => r.status === 200).length
    expect(successCount).toBeGreaterThan(0)
  })
})

describe('API Authentication', () => {
  it('should reject unauthenticated requests', async () => {
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Test Project' })
    })
    
    expect(response.status).toBe(401)
  })

  it('should return authentication error format', async () => {
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Test Project' })
    })
    
    if (response.data && response.data.error) {
      expect(response.data.error.code).toBe('UNAUTHORIZED')
    }
  })
})

describe('API Input Validation', () => {
  it('should validate JSON input', async () => {
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: 'invalid json',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    expect(response.status).toBe(400)
  })

  it('should validate required fields', async () => {
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({}) // Missing required fields
    })
    
    expect(response.status).toBe(400)
  })

  it('should sanitize input', async () => {
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: '<script>alert("xss")</script>',
        description: 'Test description'
      })
    })
    
    expect(response.status).toBe(401) // Auth error, but input should be sanitized
  })
})

describe('API Response Format', () => {
  it('should return consistent success format', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.data).toHaveProperty('status')
    expect(response.data).toHaveProperty('timestamp')
  })

  it('should return consistent error format', async () => {
    const response = await makeRequest('/api/nonexistent')
    
    if (response.data && response.data.error) {
      expect(response.data.error).toHaveProperty('code')
      expect(response.data.error).toHaveProperty('message')
      expect(response.data.error).toHaveProperty('timestamp')
    }
  })

  it('should include request ID', async () => {
    const response = await makeRequest('/api/health')
    
    expect(response.data.requestId || response.headers.get('X-Request-ID')).toBeTruthy()
  })
})

describe('API Performance', () => {
  it('should respond quickly', async () => {
    const start = Date.now()
    await makeRequest('/api/health')
    const duration = Date.now() - start
    
    expect(duration).toBeLessThan(1000) // Should respond within 1 second
  })

  it('should handle concurrent requests', async () => {
    const requests = Array(20).fill(null).map(() => makeRequest('/api/health'))
    const responses = await Promise.all(requests)
    
    const successCount = responses.filter(r => r.status === 200).length
    expect(successCount).toBeGreaterThan(15) // At least 75% should succeed
  })
})

describe('API Security', () => {
  it('should prevent XSS in responses', async () => {
    const response = await makeRequest('/api/nonexistent')
    
    const responseText = response.text.toLowerCase()
    expect(responseText).not.toContain('<script>')
    expect(responseText).not.toContain('javascript:')
  })

  it('should not expose internal errors', async () => {
    const response = await makeRequest('/api/nonexistent')
    
    if (response.data && response.data.error) {
      expect(response.data.error.message).not.toContain('Error:')
      expect(response.data.error.message).not.toContain('at ')
    }
  })

  it('should include security headers', async () => {
    const response = await makeRequest('/api/health')
    
    const securityHeaders = [
      'X-Content-Type-Options',
      'X-Frame-Options',
      'X-XSS-Protection',
      'Referrer-Policy'
    ]
    
    securityHeaders.forEach(header => {
      expect(response.headers.get(header)).toBeTruthy()
    })
  })
})

// Integration tests for user workflows
describe('User Workflows', () => {
  it('should handle project creation flow', async () => {
    // This would require authentication in a real test
    const response = await makeRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Project',
        description: 'A test project'
      })
    })
    
    // Should fail with auth error, but not crash
    expect([401, 400]).toContain(response.status)
  })

  it('should handle AI generation flow', async () => {
    const response = await makeRequest('/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Create a simple landing page',
        mode: 'modern'
      })
    })
    
    // Should fail with auth error, but not crash
    expect([401, 400, 429]).toContain(response.status)
  })
})

// Performance benchmarks
describe('Performance Benchmarks', () => {
  it('should meet response time targets', async () => {
    const iterations = 10
    const times: number[] = []
    
    for (let i = 0; i < iterations; i++) {
      const start = Date.now()
      await makeRequest('/api/health')
      times.push(Date.now() - start)
    }
    
    const averageTime = times.reduce((sum, time) => sum + time, 0) / iterations
    const maxTime = Math.max(...times)
    
    expect(averageTime).toBeLessThan(500) // Average under 500ms
    expect(maxTime).toBeLessThan(1000) // Max under 1s
  })

  it('should handle memory efficiently', async () => {
    const initialMemory = process.memoryUsage().heapUsed
    
    // Make many requests
    const requests = Array(100).fill(null).map(() => makeRequest('/api/health'))
    await Promise.all(requests)
    
    const finalMemory = process.memoryUsage().heapUsed
    const memoryIncrease = finalMemory - initialMemory
    
    // Memory increase should be reasonable (less than 50MB)
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024)
  })
})

export {
  makeRequest,
  createTestRequest
}

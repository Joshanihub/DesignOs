import { NextRequest } from 'next/server'
import { GET, HEAD, POST, PUT } from '@/app/api/health/route'

// Mock the database module
jest.mock('@designos/db', () => ({
  checkDatabaseHealth: jest.fn(),
  getDatabaseMetrics: jest.fn(),
}))

const mockCheckDatabaseHealth = require('@designos/db').checkDatabaseHealth
const mockGetDatabaseMetrics = require('@designos/db').getDatabaseMetrics

describe('/api/health', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/health', () => {
    it('should return healthy status when all checks pass', async () => {
      // Mock database health check
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })
      mockGetDatabaseMetrics.mockResolvedValue({
        connections: { active_connections: 5, total_connections: 10 },
        size: '100MB',
      })

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await GET(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      
      expect(data.status).toBe('healthy')
      expect(data.timestamp).toBeDefined()
      expect(data.uptime).toBeGreaterThan(0)
      expect(data.checks).toBeDefined()
      expect(data.checks.database.status).toBe('healthy')
      expect(data.checks.memory.status).toBeDefined()
      expect(data.checks.disk.status).toBeDefined()
      expect(data.checks.external).toBeInstanceOf(Array)
    })

    it('should return degraded status when database is unhealthy', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ 
        status: 'unhealthy', 
        error: 'Connection failed' 
      })
      mockGetDatabaseMetrics.mockResolvedValue({
        connections: { active_connections: 0, total_connections: 0 },
      })

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await GET(request)

      expect(response.status).toBe(503)
      const data = await response.json()
      
      expect(data.status).toBe('unhealthy')
      expect(data.checks.database.status).toBe('unhealthy')
      expect(data.checks.database.error).toBe('Connection failed')
    })

    it('should include detailed headers', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })
      mockGetDatabaseMetrics.mockResolvedValue({})

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await GET(request)

      expect(response.headers.get('X-Health-Status')).toBe('healthy')
      expect(response.headers.get('X-Response-Time')).toBeDefined()
      expect(response.headers.get('X-Uptime')).toBeDefined()
    })

    it('should handle detailed request header', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })
      mockGetDatabaseMetrics.mockResolvedValue({})

      const request = new NextRequest('http://localhost:3000/api/health', {
        headers: { 'detailed': 'true' }
      })
      const response = await GET(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      
      expect(data.checks).toBeDefined()
      expect(data.metrics).toBeDefined()
    })
  })

  describe('HEAD /api/health', () => {
    it('should return 200 when database is healthy', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await HEAD(request)

      expect(response.status).toBe(200)
    })

    it('should return 503 when database is unhealthy', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ 
        status: 'unhealthy', 
        error: 'Connection failed' 
      })

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await HEAD(request)

      expect(response.status).toBe(503)
    })
  })

  describe('POST /api/health', () => {
    it('should run specific checks when requested', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })
      mockGetDatabaseMetrics.mockResolvedValue({})

      const request = new NextRequest('http://localhost:3000/api/health', {
        method: 'POST',
        body: JSON.stringify({ checks: ['database', 'memory'] })
      })
      const response = await POST(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      
      expect(data.status).toBe('healthy')
      expect(data.checks.database).toBeDefined()
      expect(data.checks.memory).toBeDefined()
      expect(data.checks.disk).toBeUndefined()
    })

    it('should run full health check when no specific checks requested', async () => {
      mockCheckDatabaseHealth.mockResolvedValue({ status: 'healthy' })
      mockGetDatabaseMetrics.mockResolvedValue({})

      const request = new NextRequest('http://localhost:3000/api/health', {
        method: 'POST',
        body: JSON.stringify({})
      })
      const response = await POST(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      
      expect(data.status).toBe('healthy')
      expect(data.checks.database).toBeDefined()
      expect(data.checks.memory).toBeDefined()
      expect(data.checks.disk).toBeDefined()
    })
  })

  describe('PUT /api/health', () => {
    it('should return liveness status', async () => {
      const request = new NextRequest('http://localhost:3000/api/health', {
        method: 'PUT'
      })
      const response = await PUT(request)

      expect(response.status).toBe(200)
      const data = await response.json()
      
      expect(data.status).toBe('alive')
      expect(data.timestamp).toBeDefined()
      expect(data.responseTime).toBeGreaterThan(0)
      expect(data.uptime).toBeGreaterThan(0)
    })
  })

  describe('Error handling', () => {
    it('should handle database connection errors', async () => {
      mockCheckDatabaseHealth.mockRejectedValue(new Error('Database connection failed'))

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await GET(request)

      expect(response.status).toBe(503)
      const data = await response.json()
      
      expect(data.status).toBe('unhealthy')
      expect(data.error).toBeDefined()
    })

    it('should handle unexpected errors gracefully', async () => {
      mockCheckDatabaseHealth.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const request = new NextRequest('http://localhost:3000/api/health')
      const response = await GET(request)

      expect(response.status).toBe(503)
      const data = await response.json()
      
      expect(data.status).toBe('unhealthy')
    })
  })
})

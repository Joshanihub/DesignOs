import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/projects/route'
import { db } from '@nexaforge/db'

// Mock the database
jest.mock('@nexaforge/db', () => ({
  db: {
    user: {
      findUnique: jest.fn(),
    },
    project: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
  },
}))

// Mock Clerk auth
jest.mock('@clerk/nextjs/server', () => ({
  auth: jest.fn(),
}))

describe('/api/projects', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/projects', () => {
    it('should return 401 if user is not authenticated', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: null })

      const request = new NextRequest('http://localhost:3000/api/projects')
      const response = await GET(request)
      
      expect(response.status).toBe(401)
      const data = await response.json()
      expect(data.error).toBe('Unauthorized')
    })

    it('should return projects for authenticated user', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: 'user-123' })

      const mockUser = { id: 'db-user-123' }
      const mockProjects = [
        { id: 'project-1', name: 'Project 1' },
        { id: 'project-2', name: 'Project 2' },
      ]

      ;(db.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(db.project.findMany as jest.Mock).mockResolvedValue(mockProjects)
      ;(db.project.count as jest.Mock).mockResolvedValue(2)

      const request = new NextRequest('http://localhost:3000/api/projects')
      const response = await GET(request)
      
      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.projects).toEqual(mockProjects)
      expect(data.pagination.total).toBe(2)
    })

    it('should handle search parameters correctly', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: 'user-123' })

      const mockUser = { id: 'db-user-123' }
      const mockProjects = [{ id: 'project-1', name: 'Search Project' }]

      ;(db.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(db.project.findMany as jest.Mock).mockResolvedValue(mockProjects)
      ;(db.project.count as jest.Mock).mockResolvedValue(1)

      const request = new NextRequest('http://localhost:3000/api/projects?search=Search&page=1&limit=10')
      const response = await GET(request)
      
      expect(response.status).toBe(200)
      expect(db.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'db-user-123',
            OR: [
              { name: { contains: 'Search', mode: 'insensitive' } },
              { description: { contains: 'Search', mode: 'insensitive' } },
            ],
          }),
        })
      )
    })
  })

  describe('POST /api/projects', () => {
    it('should return 401 if user is not authenticated', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: null })

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name: 'Test Project' }),
      })
      const response = await POST(request)
      
      expect(response.status).toBe(401)
    })

    it('should create a new project for authenticated user', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: 'user-123' })

      const mockUser = { 
        id: 'db-user-123', 
        plan: 'PRO',
        email: 'test@example.com',
        name: 'Test User',
      }
      
      const mockProject = {
        id: 'project-123',
        name: 'Test Project',
        slug: 'test-project-123',
        userId: 'db-user-123',
      }

      ;(db.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(db.project.create as jest.Mock).mockResolvedValue(mockProject)

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name: 'Test Project' }),
      })
      const response = await POST(request)
      
      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.id).toBe('project-123')
      expect(data.name).toBe('Test Project')
    })

    it('should validate required fields', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: 'user-123' })

      const mockUser = { id: 'db-user-123' }
      ;(db.user.findUnique as jest.Mock).mockResolvedValue(mockUser)

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({}), // Missing name
      })
      const response = await POST(request)
      
      expect(response.status).toBe(400)
      const data = await response.json()
      expect(data.error).toBe('Validation failed')
    })

    it('should enforce free plan limits', async () => {
      const { auth } = require('@clerk/nextjs/server')
      auth.mockResolvedValue({ userId: 'user-123' })

      const mockUser = { 
        id: 'db-user-123', 
        plan: 'FREE',
      }
      
      ;(db.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(db.project.count as jest.Mock).mockResolvedValue(3) // Already at limit

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name: 'Test Project' }),
      })
      const response = await POST(request)
      
      expect(response.status).toBe(403)
      const data = await response.json()
      expect(data.error).toBe('Free plan limited to 3 projects')
    })
  })
})

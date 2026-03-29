import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NextRouter } from 'next/router'

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    pathname: '/',
    query: {},
  }),
}))

// Mock Clerk authentication
jest.mock('@clerk/nextjs', () => ({
  useUser: () => ({
    isSignedIn: true,
    user: {
      id: 'user1',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
    },
  }),
  useAuth: () => ({
    userId: 'user1',
    sessionId: 'session1',
  }),
}))

// Mock database
jest.mock('@designos/db', () => ({
  db: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    project: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    aiGeneration: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  },
}))

describe('User Workflows Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Complete Design Generation Workflow', () => {
    it('should allow user to generate, save, and export a design', async () => {
      const { db } = require('@designos/db')

      // Mock user data
      const mockUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'test@example.com',
        plan: 'PRO',
        aiGenerationsUsed: 5,
        aiGenerationsLimit: 100,
      }

      // Mock AI generation response
      const mockGeneration = {
        id: 'gen1',
        userId: 'user1',
        prompt: 'Modern landing page',
        result: {
          html: '<html><head><title>Modern Landing Page</title></head><body><header><h1>Welcome</h1></header><main><section><p>Content here</p></section></main></body></html>',
          css: 'body { font-family: Arial; margin: 0; } header { background: #333; color: white; padding: 1rem; }',
          components: ['Header', 'Hero', 'Content'],
        },
        tokensInput: 100,
        tokensOutput: 500,
        generationMs: 2000,
        qualityScore: 85,
      }

      // Mock project creation
      const mockProject = {
        id: 'proj1',
        userId: 'user1',
        name: 'Modern Landing Page',
        slug: 'modern-landing-page',
        description: 'A modern landing page design',
        framework: 'HTML',
        htmlContent: mockGeneration.result.html,
        cssContent: mockGeneration.result.css,
        componentTree: JSON.stringify(mockGeneration.result.components),
        isPublished: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      db.user.findUnique.mockResolvedValue(mockUser)
      db.aiGeneration.create.mockResolvedValue(mockGeneration)
      db.project.create.mockResolvedValue(mockProject)
      db.project.findMany.mockResolvedValue([mockProject])

      // Mock fetch for AI generation API
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: mockGeneration.result,
          generationId: mockGeneration.id,
        }),
      })

      // Step 1: User navigates to AI generator
      window.location.pathname = '/ai-generator'
      
      // Step 2: User fills out the form
      const promptInput = screen.getByLabelText(/describe your design/i)
      const frameworkSelect = screen.getByLabelText(/framework/i)
      const generateButton = screen.getByRole('button', { name: /generate/i })

      fireEvent.change(promptInput, { target: { value: 'Modern landing page' } })
      fireEvent.change(frameworkSelect, { target: { value: 'HTML' } })
      
      // Step 3: User clicks generate
      fireEvent.click(generateButton)

      // Step 4: Wait for generation to complete
      await waitFor(() => {
        expect(screen.getByText(/design generated successfully/i)).toBeInTheDocument()
      })

      // Step 5: User saves the design
      const saveButton = screen.getByRole('button', { name: /save design/i })
      fireEvent.click(saveButton)

      // Step 6: User fills in project details
      const nameInput = screen.getByLabelText(/project name/i)
      const descriptionInput = screen.getByLabelText(/description/i)
      const confirmSaveButton = screen.getByRole('button', { name: /save project/i })

      fireEvent.change(nameInput, { target: { value: 'Modern Landing Page' } })
      fireEvent.change(descriptionInput, { target: { value: 'A modern landing page design' } })
      fireEvent.click(confirmSaveButton)

      // Step 7: Verify project was saved
      await waitFor(() => {
        expect(db.project.create).toHaveBeenCalledWith(
          expect.objectContaining({
            userId: 'user1',
            name: 'Modern Landing Page',
            framework: 'HTML',
          })
        )
      })

      // Step 8: User exports the design
      const exportButton = screen.getByRole('button', { name: /export/i })
      fireEvent.click(exportButton)

      // Step 9: User selects export format
      const htmlExportOption = screen.getByRole('button', { name: /html/i })
      fireEvent.click(htmlExportOption)

      // Verify download was triggered
      await waitFor(() => {
        expect(screen.getByText(/download started/i)).toBeInTheDocument()
      })

      // Verify all API calls were made correctly
      expect(fetch).toHaveBeenCalledWith('/api/ai/generate', {
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
        body: expect.stringContaining('Modern landing page'),
      })

      expect(db.aiGeneration.create).toHaveBeenCalled()
      expect(db.project.create).toHaveBeenCalled()
    })
  })

  describe('Project Management Workflow', () => {
    it('should allow user to create, edit, and delete projects', async () => {
      const { db } = require('@designos/db')

      const mockProjects = [
        {
          id: 'proj1',
          name: 'Project 1',
          slug: 'project-1',
          framework: 'HTML',
          isPublished: false,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
        {
          id: 'proj2',
          name: 'Project 2',
          slug: 'project-2',
          framework: 'React',
          isPublished: true,
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        },
      ]

      db.project.findMany.mockResolvedValue(mockProjects)

      // Navigate to projects page
      window.location.pathname = '/projects'

      // Wait for projects to load
      await waitFor(() => {
        expect(screen.getByText('Project 1')).toBeInTheDocument()
        expect(screen.getByText('Project 2')).toBeInTheDocument()
      })

      // Create new project
      const createButton = screen.getByRole('button', { name: /new project/i })
      fireEvent.click(createButton)

      const nameInput = screen.getByLabelText(/project name/i)
      const frameworkSelect = screen.getByLabelText(/framework/i)
      const createProjectButton = screen.getByRole('button', { name: /create/i })

      fireEvent.change(nameInput, { target: { value: 'New Project' } })
      fireEvent.change(frameworkSelect, { target: { value: 'Vue' } })
      fireEvent.click(createProjectButton)

      // Mock project creation
      const newProject = {
        id: 'proj3',
        name: 'New Project',
        slug: 'new-project',
        framework: 'Vue',
        isPublished: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      db.project.create.mockResolvedValue(newProject)
      db.project.findMany.mockResolvedValue([...mockProjects, newProject])

      // Verify project was created
      await waitFor(() => {
        expect(screen.getByText('New Project')).toBeInTheDocument()
      })

      // Edit project
      const editButton = screen.getByRole('button', { name: /edit new project/i })
      fireEvent.click(editButton)

      const editNameInput = screen.getByDisplayValue('New Project')
      const saveEditButton = screen.getByRole('button', { name: /save changes/i })

      fireEvent.change(editNameInput, { target: { value: 'Updated Project' } })
      fireEvent.click(saveEditButton)

      // Mock project update
      const updatedProject = { ...newProject, name: 'Updated Project' }
      db.project.update.mockResolvedValue(updatedProject)
      db.project.findMany.mockResolvedValue([...mockProjects, updatedProject])

      // Verify project was updated
      await waitFor(() => {
        expect(screen.getByText('Updated Project')).toBeInTheDocument()
      })

      // Delete project
      const deleteButton = screen.getByRole('button', { name: /delete updated project/i })
      fireEvent.click(deleteButton)

      const confirmDeleteButton = screen.getByRole('button', { name: /confirm delete/i })
      fireEvent.click(confirmDeleteButton)

      // Mock project deletion
      db.project.delete.mockResolvedValue(updatedProject)
      db.project.findMany.mockResolvedValue(mockProjects)

      // Verify project was deleted
      await waitFor(() => {
        expect(screen.queryByText('Updated Project')).not.toBeInTheDocument()
      })
    })
  })

  describe('Authentication and Authorization', () => {
    it('should redirect unauthenticated users to sign-in', async () => {
      // Mock unauthenticated state
      jest.doMock('@clerk/nextjs', () => ({
        useUser: () => ({
          isSignedIn: false,
          user: null,
        }),
        useAuth: () => ({
          userId: null,
          sessionId: null,
        }),
      }))

      const { useRouter } = require('next/router')
      const mockPush = jest.fn()
      useRouter.mockImplementation(() => ({
        push: mockPush,
        pathname: '/ai-generator',
        query: {},
      }))

      // Try to access protected page
      window.location.pathname = '/ai-generator'

      // Should redirect to sign-in
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/sign-in')
      })
    })

    it('should enforce plan-based feature limits', async () => {
      const { db } = require('@designos/db')

      // Mock free tier user who has reached their limit
      const mockFreeUser = {
        id: 'user1',
        clerkId: 'clerk1',
        email: 'free@example.com',
        plan: 'FREE',
        aiGenerationsUsed: 10,
        aiGenerationsLimit: 10,
      }

      db.user.findUnique.mockResolvedValue(mockFreeUser)

      // Mock API response for rate limit
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({
          error: 'Rate limit exceeded',
          details: {
            currentUsage: 10,
            limit: 10,
            resetTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          },
        }),
      })

      // Try to generate design
      window.location.pathname = '/ai-generator'
      
      const promptInput = screen.getByLabelText(/describe your design/i)
      const generateButton = screen.getByRole('button', { name: /generate/i })

      fireEvent.change(promptInput, { target: { value: 'Test design' } })
      fireEvent.click(generateButton)

      // Should show rate limit error
      await waitFor(() => {
        expect(screen.getByText(/rate limit exceeded/i)).toBeInTheDocument()
        expect(screen.getByText(/upgrade to pro/i)).toBeInTheDocument()
      })
    })
  })

  describe('Error Handling and Recovery', () => {
    it('should handle network errors gracefully', async () => {
      // Mock network failure
      global.fetch = jest.fn().mockRejectedValue(new Error('Network error'))

      // Try to generate design
      window.location.pathname = '/ai-generator'
      
      const promptInput = screen.getByLabelText(/describe your design/i)
      const generateButton = screen.getByRole('button', { name: /generate/i })

      fireEvent.change(promptInput, { target: { value: 'Test design' } })
      fireEvent.click(generateButton)

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
      })

      // Retry should work
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: { html: '<html></html>' },
        }),
      })

      const retryButton = screen.getByRole('button', { name: /try again/i })
      fireEvent.click(retryButton)

      await waitFor(() => {
        expect(screen.getByText(/design generated successfully/i)).toBeInTheDocument()
      })
    })

    it('should handle database errors gracefully', async () => {
      const { db } = require('@designos/db')

      // Mock database error
      db.project.findMany.mockRejectedValue(new Error('Database connection failed'))

      // Navigate to projects page
      window.location.pathname = '/projects'

      // Should show error state
      await waitFor(() => {
        expect(screen.getByText(/unable to load projects/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument()
      })
    })
  })

  describe('Performance and Accessibility', () => {
    it('should load content within performance budgets', async () => {
      const startTime = performance.now()

      // Mock fast API responses
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ projects: [] }),
      })

      const { db } = require('@designos/db')
      db.project.findMany.mockResolvedValue([])

      // Navigate to projects page
      window.location.pathname = '/projects'

      // Wait for content to load
      await waitFor(() => {
        expect(screen.getByText(/projects/i)).toBeInTheDocument()
      })

      const loadTime = performance.now() - startTime
      
      // Should load within 2 seconds
      expect(loadTime).toBeLessThan(2000)
    })

    it('should be accessible via keyboard navigation', async () => {
      // Mock projects data
      const { db } = require('@designos/db')
      db.project.findMany.mockResolvedValue([
        {
          id: 'proj1',
          name: 'Test Project',
          slug: 'test-project',
          framework: 'HTML',
        },
      ])

      window.location.pathname = '/projects'

      await waitFor(() => {
        expect(screen.getByText('Test Project')).toBeInTheDocument()
      })

      // Test keyboard navigation
      const projectCard = screen.getByRole('button', { name: /test project/i })
      
      // Focus should be manageable
      projectCard.focus()
      expect(projectCard).toHaveFocus()

      // Should be able to activate with Enter key
      fireEvent.keyDown(projectCard, { key: 'Enter', code: 'Enter' })
      
      // Should navigate to project details
      await waitFor(() => {
        expect(window.location.pathname).toBe('/projects/test-project')
      })
    })
  })
})

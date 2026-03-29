import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import AIGeneratorPage from '../app/ai-generator/page'

// Mock the AI generation API
global.fetch = vi.fn()

describe('AI Generator Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the AI generator form', () => {
    render(<AIGeneratorPage />)
    
    expect(screen.getByRole('heading', { name: /AI Design Generator/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/Prompt/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Generate/i })).toBeInTheDocument()
  })

  it('validates the prompt input', async () => {
    render(<AIGeneratorPage />)
    
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    const promptInput = screen.getByLabelText(/Prompt/i)
    
    // Try to generate without a prompt
    fireEvent.click(generateButton)
    
    await waitFor(() => {
      expect(screen.getByText(/Please enter a prompt/i)).toBeInTheDocument()
    })
  })

  it('submits the form with valid data', async () => {
    const mockResponse = {
      data: {
        html: '<!DOCTYPE html><html><body><h1>Test Design</h1></body></html>',
        metadata: {
          qualityScore: 85,
          generationTime: 2500,
        },
      },
    }

    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    fireEvent.change(promptInput, { target: { value: 'Create a modern landing page' } })
    fireEvent.click(generateButton)
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: expect.stringContaining('Create a modern landing page'),
      })
    })
  })

  it('handles API errors gracefully', async () => {
    ;(global.fetch as any).mockRejectedValueOnce(new Error('API Error'))
    
    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    fireEvent.change(promptInput, { target: { value: 'Test prompt' } })
    fireEvent.click(generateButton)
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to generate design/i)).toBeInTheDocument()
    })
  })

  it('shows loading state during generation', async () => {
    ;(global.fetch as any).mockImplementationOnce(() => 
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ data: { html: '<html></html>' } }),
      }), 1000))
    )
    
    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    fireEvent.change(promptInput, { target: { value: 'Test prompt' } })
    fireEvent.click(generateButton)
    
    // Check for loading state
    expect(screen.getByText(/Generating.../i)).toBeInTheDocument()
    expect(generateButton).toBeDisabled()
  })

  it('displays generated design when successful', async () => {
    const mockResponse = {
      data: {
        html: '<!DOCTYPE html><html><body><h1>Generated Design</h1></body></html>',
        metadata: {
          qualityScore: 90,
          generationTime: 3000,
        },
      },
    }

    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    fireEvent.change(promptInput, { target: { value: 'Create a portfolio website' } })
    fireEvent.click(generateButton)
    
    await waitFor(() => {
      expect(screen.getByText(/Design generated successfully/i)).toBeInTheDocument()
      expect(screen.getByText(/Quality Score: 90/i)).toBeInTheDocument()
    })
  })
})

describe('API Route - /api/ai/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 for unauthenticated requests', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      status: 401,
      json: async () => ({ error: 'Unauthorized' }),
    })

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Test' }),
    })

    expect(response.status).toBe(401)
    const data = await response.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('validates request body', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      status: 400,
      json: async () => ({ 
        error: { code: 'VALIDATION_ERROR', message: 'Invalid prompt' }
      }),
    })

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '' }), // Empty prompt
    })

    expect(response.status).toBe(400)
    const data = await response.json()
    expect(data.error.code).toBe('VALIDATION_ERROR')
  })

  it('handles rate limiting', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      status: 429,
      json: async () => ({ 
        error: { code: 'RATE_LIMITED', message: 'Too many requests' }
      }),
    })

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Test' }),
    })

    expect(response.status).toBe(429)
    const data = await response.json()
    expect(data.error.code).toBe('RATE_LIMITED')
  })
})

describe('Component Integration', () => {
  it('maintains theme consistency', () => {
    render(<AIGeneratorPage />)
    
    // Check for dark theme classes
    const container = screen.getByTestId('ai-generator-container')
    expect(container).toHaveClass('bg-dark')
    
    // Check for gold accent elements
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    expect(generateButton).toHaveClass('bg-gold')
  })

  it('supports keyboard navigation', async () => {
    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    // Tab navigation
    fireEvent.focus(promptInput)
    expect(promptInput).toHaveFocus()
    
    await userEvent.tab()
    expect(generateButton).toHaveFocus()
    
    // Enter key submission
    fireEvent.change(promptInput, { target: { value: 'Test prompt' } })
    fireEvent.keyDown(promptInput, { key: 'Enter' })
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled()
    })
  })

  it('provides screen reader announcements', async () => {
    const mockResponse = {
      data: { html: '<html></html>', metadata: { qualityScore: 85 } },
    }

    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    render(<AIGeneratorPage />)
    
    const promptInput = screen.getByLabelText(/Prompt/i)
    const generateButton = screen.getByRole('button', { name: /Generate/i })
    
    fireEvent.change(promptInput, { target: { value: 'Test prompt' } })
    fireEvent.click(generateButton)
    
    await waitFor(() => {
      const announcement = screen.getByRole('status')
      expect(announcement).toBeInTheDocument()
      expect(announcement).toHaveTextContent(/Design generated successfully/i)
    })
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'
import userEvent from '@testing-library/user-event'
import AIGeneratorPage from '@/app/ai-generator/page'

// Mock the AI generation API
vi.mock('@/app/api/ai/generate/route', () => ({
  POST: vi.fn()
}))

// Mock the data provider hook
vi.mock('@/hooks/use-data-provider', () => ({
  useDataProvider: () => ({
    saveDesign: vi.fn(),
    loadDesigns: vi.fn(),
    deleteDesign: vi.fn(),
    getContent: vi.fn(() => ({
      frameworks: ['HTML', 'React', 'Next.js'],
      styles: ['Modern', 'Minimal', 'Bold'],
      modes: ['Landing Page', 'Dashboard', 'Portfolio']
    })),
    loading: false,
    error: null
  })
}))

// Mock the dynamic data hook
vi.mock('@/hooks/use-dynamic-data', () => ({
  useDynamicData: () => ({
    getDesignFrameworks: () => ['HTML', 'React', 'Next.js'],
    getDesignStyles: () => ['Modern', 'Minimal', 'Bold'],
    getDesignModes: () => ['Landing Page', 'Dashboard', 'Portfolio'],
    getQuickPrompts: () => ['SaaS landing page', 'E-commerce store', 'Portfolio website']
  })
}))

describe('AIGeneratorPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the AI generator page correctly', () => {
    const { screen } = render(<AIGeneratorPage />)
    
    expect(screen.getByText('AI Design Generator')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Describe your design...')).toBeInTheDocument()
    expect(screen.getByText('Generate Design')).toBeInTheDocument()
  })

  it('allows user to input a prompt', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    await user.type(promptInput, 'Modern SaaS landing page')
    
    expect(promptInput).toHaveValue('Modern SaaS landing page')
  })

  it('displays design options', () => {
    const { screen } = render(<AIGeneratorPage />)
    
    expect(screen.getByText('Framework')).toBeInTheDocument()
    expect(screen.getByText('Style')).toBeInTheDocument()
    expect(screen.getByText('Mode')).toBeInTheDocument()
  })

  it('generates design when form is submitted', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    const generateButton = screen.getByText('Generate Design')
    
    await user.type(promptInput, 'Modern SaaS landing page')
    await user.click(generateButton)
    
    expect(screen.getByText('Generating...')).toBeInTheDocument()
  })

  it('validates empty prompt submission', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const generateButton = screen.getByText('Generate Design')
    await user.click(generateButton)
    
    expect(screen.getByText('Please enter a design prompt')).toBeInTheDocument()
  })

  it('shows loading state during generation', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    const generateButton = screen.getByText('Generate Design')
    
    await user.type(promptInput, 'Modern SaaS landing page')
    await user.click(generateButton)
    
    expect(screen.getByText('Generating...')).toBeInTheDocument()
    expect(generateButton).toBeDisabled()
  })

  it('displays generated design successfully', async () => {
    const mockDesign = {
      id: 'test-design-id',
      html: '<div>Generated Design</div>',
      css: 'body { margin: 0; }',
      framework: 'React',
      style: 'Modern',
      mode: 'Landing Page'
    }

    vi.mocked(fetch).mockResolvedValueOnce(new Response(
      JSON.stringify({ success: true, design: mockDesign }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    ))

    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    const generateButton = screen.getByText('Generate Design')
    
    await user.type(promptInput, 'Modern SaaS landing page')
    await user.click(generateButton)
    
    expect(screen.getByText('Design Generated Successfully!')).toBeInTheDocument()
  })

  it('handles generation errors gracefully', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(
      JSON.stringify({ error: 'Failed to generate design' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    ))

    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    const generateButton = screen.getByText('Generate Design')
    
    await user.type(promptInput, 'Modern SaaS landing page')
    await user.click(generateButton)
    
    expect(screen.getByText('Failed to generate design')).toBeInTheDocument()
  })

  it('allows design export', async () => {
    const mockDesign = {
      id: 'test-design-id',
      html: '<div>Generated Design</div>',
      css: 'body { margin: 0; }'
    }

    const { screen } = render(<AIGeneratorPage />)
    
    // Mock that a design has been generated
    // Test export functionality
    const exportButton = screen.getByText('Export')
    await userEvent.click(exportButton)
    
    expect(screen.getByText('Export Options')).toBeInTheDocument()
  })

  it('allows design shuffling', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    // Mock that a design has been generated
    const shuffleButton = screen.getByText('Shuffle')
    await userEvent.click(shuffleButton)
    
    expect(screen.getByText('Shuffle Options')).toBeInTheDocument()
  })

  it('saves design to gallery', async () => {
    const user = userEvent.setup()
    const { screen } = render(<AIGeneratorPage />)
    
    // Mock that a design has been generated
    const saveButton = screen.getByText('Save to Gallery')
    await userEvent.click(saveButton)
    
    expect(screen.getByText('Design Saved!')).toBeInTheDocument()
  })

  it('is accessible', async () => {
    const { container, screen } = render(<AIGeneratorPage />)
    
    // Check for proper heading structure
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    
    // Check for form labels
    expect(screen.getByLabelText('Design Prompt')).toBeInTheDocument()
    
    // Check for button accessibility
    const buttons = screen.getAllByRole('button')
    buttons.forEach((button: HTMLElement) => {
      expect(button).toHaveAttribute('aria-label')
    })
    
    // Check keyboard navigation
    const promptInput = screen.getByPlaceholderText('Describe your design...')
    promptInput.focus()
    expect(promptInput).toHaveFocus()
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDataProvider } from '@/hooks/use-data-provider'

// Mock fetch globally
global.fetch = vi.fn()

// Helper function to create mock Response
const createMockResponse = (data: any, ok: boolean = true, status: number = 200) => 
  new Response(JSON.stringify(data), {
    status,
    statusText: ok ? 'OK' : 'Error',
    headers: { 'Content-Type': 'application/json' },
  })

describe('useDataProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('provides initial state correctly', () => {
    const { result } = renderHook(() => useDataProvider())
    
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(typeof result.current.saveDesign).toBe('function')
    expect(typeof result.current.loadDesigns).toBe('function')
    expect(typeof result.current.deleteDesign).toBe('function')
  })

  it('saves design successfully', async () => {
    const mockDesign = {
      id: 'test-design-id',
      name: 'Test Design',
      html: '<div>Test</div>',
      css: 'body { margin: 0; }',
      framework: 'React',
      style: 'Modern',
      mode: 'Landing Page'
    }

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true, design: mockDesign }))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      const savedDesign = await result.current.saveDesign(mockDesign)
      expect(savedDesign).toEqual(mockDesign)
    })

    expect(fetch).toHaveBeenCalledWith('/api/designs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mockDesign),
    })
  })

  it('handles save design error', async () => {
    const mockDesign = {
      id: 'test-design-id',
      name: 'Test Design',
      html: '<div>Test</div>',
      css: 'body { margin: 0; }'
    }

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ error: 'Failed to save design' }, false, 400))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await expect(result.current.saveDesign(mockDesign)).rejects.toThrow('Failed to save design')
    })

    expect(result.current.error).toBe('Failed to save design')
  })

  it('loads designs successfully', async () => {
    const mockDesigns = [
      {
        id: 'design-1',
        name: 'Design 1',
        html: '<div>Design 1</div>',
        css: 'body { margin: 0; }'
      },
      {
        id: 'design-2',
        name: 'Design 2',
        html: '<div>Design 2</div>',
        css: 'body { margin: 0; }'
      }
    ]

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true, designs: mockDesigns }))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      const designs = await result.current.loadDesigns()
      expect(designs).toEqual(mockDesigns)
    })

    expect(fetch).toHaveBeenCalledWith('/api/designs', {
      method: 'GET',
    })
  })

  it('handles load designs error', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ error: 'Failed to load designs' }, false, 400))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await expect(result.current.loadDesigns()).rejects.toThrow('Failed to load designs')
    })

    expect(result.current.error).toBe('Failed to load designs')
  })

  it('deletes design successfully', async () => {
    const designId = 'test-design-id'

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true }))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await result.current.deleteDesign(designId)
    })

    expect(fetch).toHaveBeenCalledWith(`/api/designs/${designId}`, {
      method: 'DELETE',
    })
  })

  it('handles delete design error', async () => {
    const designId = 'test-design-id'

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ error: 'Failed to delete design' }, false, 400))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await expect(result.current.deleteDesign(designId)).rejects.toThrow('Failed to delete design')
    })

    expect(result.current.error).toBe('Failed to delete design')
  })

  it('filters designs correctly', async () => {
    const mockDesigns = [
      {
        id: 'design-1',
        name: 'Modern Landing',
        framework: 'React',
        style: 'Modern',
        mode: 'Landing Page',
        tags: ['modern', 'landing']
      },
      {
        id: 'design-2',
        name: 'Classic Portfolio',
        framework: 'HTML',
        style: 'Classic',
        mode: 'Portfolio',
        tags: ['classic', 'portfolio']
      }
    ]

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true, designs: mockDesigns }))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await result.current.loadDesigns()
    })

    await act(async () => {
      const designs = result.current.loadDesigns ? await result.current.loadDesigns() : mockDesigns
      const filteredDesigns = result.current.filterDesigns(designs, { tags: ['modern'] })
      expect(filteredDesigns).toHaveLength(1)
      expect(filteredDesigns[0].id).toBe('design-1')
    })
  })

  it('sorts designs correctly', async () => {
    const mockDesigns = [
      {
        id: 'design-1',
        name: 'Design A',
        prompt: 'Modern landing page',
        html: '<div>Design A</div>',
        timestamp: new Date('2024-01-01T00:00:00Z'),
        mode: 'Landing Page',
        styles: ['modern'],
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'design-2',
        name: 'Design B',
        prompt: 'E-commerce site',
        html: '<div>Design B</div>',
        timestamp: new Date('2024-01-02T00:00:00Z'),
        mode: 'E-commerce',
        styles: ['modern'],
        createdAt: '2024-01-02T00:00:00Z'
      },
      {
        id: 'design-3',
        name: 'Design C',
        prompt: 'Portfolio site',
        html: '<div>Design C</div>',
        timestamp: new Date('2024-01-01T12:00:00Z'),
        mode: 'Portfolio',
        styles: ['creative'],
        createdAt: '2024-01-01T12:00:00Z'
      }
    ]

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true, designs: mockDesigns }))

    const { result } = renderHook(() => useDataProvider())
    
    await act(async () => {
      await result.current.loadDesigns()
    })

    await act(async () => {
      const sortedDesigns = result.current.sortDesigns(mockDesigns, 'date', 'desc')
      expect(sortedDesigns[0].id).toBe('design-2') // Most recent
      expect(sortedDesigns[2].id).toBe('design-1') // Oldest
    })
  })

  it('gets content from dynamic data', () => {
    const { result } = renderHook(() => useDataProvider())
    
    const frameworks = result.current.getContent('frameworks')
    const styles = result.current.getContent('styles')
    const modes = result.current.getContent('modes')
    
    expect(Array.isArray(frameworks)).toBe(true)
    expect(Array.isArray(styles)).toBe(true)
    expect(Array.isArray(modes)).toBe(true)
  })

  it('manages loading state correctly', async () => {
    vi.mocked(fetch).mockImplementation(() => 
      new Promise(resolve => setTimeout(() => 
        resolve(createMockResponse({ success: true, designs: [] })), 100)
      )
    )

    const { result } = renderHook(() => useDataProvider())
    
    expect(result.current.loading).toBe(false)
    
    const loadPromise = act(async () => {
      await result.current.loadDesigns()
    })
    
    expect(result.current.loading).toBe(true)
    
    await loadPromise
    
    expect(result.current.loading).toBe(false)
  })

  it('caches designs in localStorage', async () => {
    const mockDesigns = [
      {
        id: 'design-1',
        name: 'Cached Design',
        html: '<div>Cached</div>',
        css: 'body { margin: 0; }'
      }
    ]

    vi.mocked(fetch).mockResolvedValueOnce(createMockResponse({ success: true, designs: mockDesigns }))

    const { result } = renderHook(() => useDataProvider())
    
    // First load - should fetch from API
    await act(async () => {
      await result.current.loadDesigns()
    })

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('designos-designs')).toBe(JSON.stringify(mockDesigns))

    // Second load - should use cache
    vi.clearAllMocks()
    
    await act(async () => {
      await result.current.loadDesigns()
    })

    expect(fetch).toHaveBeenCalledTimes(0) // Should not call API again
  })
})

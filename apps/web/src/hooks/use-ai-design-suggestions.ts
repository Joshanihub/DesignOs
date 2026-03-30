import { useState, useCallback, useEffect, useRef } from 'react'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { useScreenReader } from '@/hooks/use-accessibility'

// Types for AI suggestions
interface DesignSuggestion {
  id: string
  type: 'layout' | 'color' | 'typography' | 'component' | 'accessibility' | 'performance'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high'
  effort: 'low' | 'medium' | 'high'
  preview?: string
  implementation: {
    code?: string
    steps?: string[]
    resources?: string[]
  }
  reasoning: string
  category: string
  priority: number
}

interface DesignContext {
  framework: string
  components: Array<{
    type: string
    props: Record<string, any>
    styles: Record<string, any>
  }>
  styles: Record<string, any>
  performance: {
    loadTime: number
    bundleSize: number
    renderTime: number
  }
  accessibility: {
    score: number
    issues: Array<{
      type: string
      severity: 'low' | 'medium' | 'high' | 'critical'
      description: string
    }>
  }
}

interface AIDesignSuggestionOptions {
  projectId?: string
  autoAnalyze?: boolean
  maxSuggestions?: number
  categories?: string[]
  confidenceThreshold?: number
}

export function useAIDesignSuggestions(options: AIDesignSuggestionOptions = {}) {
  const {
    projectId,
    autoAnalyze = true,
    maxSuggestions = 10,
    categories = ['layout', 'color', 'typography', 'component', 'accessibility', 'performance'],
    confidenceThreshold = 0.7
  } = options

  const { safeFetch, safeStreamFetch } = useSafeFetch('ai-design-suggestions')
  const { announce } = useScreenReader()
  
  const [suggestions, setSuggestions] = useState<DesignSuggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [context, setContext] = useState<DesignContext | null>(null)
  const [selectedSuggestion, setSelectedSuggestion] = useState<DesignSuggestion | null>(null)
  
  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Analyze current design context
  const analyzeDesign = useCallback(async (designData: Partial<DesignContext>) => {
    if (!designData) return
    
    setIsAnalyzing(true)
    setError(null)
    
    try {
      // Create abort controller for this analysis
      abortControllerRef.current = new AbortController()
      
      const response = await safeFetch('/api/ai/design-suggestions/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          designData,
          categories,
          maxSuggestions,
          confidenceThreshold,
          projectId
        }),
        signal: abortControllerRef.current.signal
      })
      
      if (response) {
        const { suggestions: newSuggestions, context: analyzedContext } = response
        
        // Sort suggestions by priority and confidence
        const sortedSuggestions = newSuggestions
          .sort((a: DesignSuggestion, b: DesignSuggestion) => {
            // Weight by confidence, impact, and priority
            const scoreA = a.confidence * (a.impact === 'high' ? 3 : a.impact === 'medium' ? 2 : 1) * a.priority
            const scoreB = b.confidence * (b.impact === 'high' ? 3 : b.impact === 'medium' ? 2 : 1) * b.priority
            return scoreB - scoreA
          })
          .slice(0, maxSuggestions)
        
        setSuggestions(sortedSuggestions)
        setContext(analyzedContext)
        
        announce(`Generated ${sortedSuggestions.length} design suggestions`)
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        announce('Design analysis cancelled')
      } else {
        setError(err instanceof Error ? err.message : 'Failed to analyze design')
        announce('Failed to analyze design')
      }
    } finally {
      setIsAnalyzing(false)
      abortControllerRef.current = null
    }
  }, [categories, maxSuggestions, confidenceThreshold, projectId, safeFetch, announce])

  // Get real-time suggestions while user is working
  const getRealtimeSuggestions = useCallback(async (changes: Partial<DesignContext>) => {
    if (!context || !autoAnalyze) return
    
    // Debounce rapid changes
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current)
    }
    
    analysisTimeoutRef.current = setTimeout(() => {
      analyzeDesign({ ...context, ...changes })
    }, 2000) // Wait 2 seconds after last change
  }, [context, autoAnalyze, analyzeDesign])

  // Apply suggestion
  const applySuggestion = useCallback(async (suggestion: DesignSuggestion) => {
    try {
      setLoading(true)
      
      const response = await safeFetch('/api/ai/design-suggestions/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          suggestionId: suggestion.id,
          projectId,
          context
        })
      })
      
      if (response) {
        // Update context with applied changes
        setContext(prev => prev ? { ...prev, ...response.updatedContext } : null)
        
        // Remove applied suggestion from list
        setSuggestions(prev => prev.filter(s => s.id !== suggestion.id))
        
        announce(`Applied suggestion: ${suggestion.title}`)
        
        return response.changes
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply suggestion')
      announce('Failed to apply suggestion')
      throw err
    } finally {
      setLoading(false)
    }
  }, [projectId, context, safeFetch, announce])

  // Reject suggestion
  const rejectSuggestion = useCallback(async (suggestion: DesignSuggestion, reason?: string) => {
    try {
      await safeFetch('/api/ai/design-suggestions/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          suggestionId: suggestion.id,
          reason,
          projectId
        })
      })
      
      // Remove suggestion from list
      setSuggestions(prev => prev.filter(s => s.id !== suggestion.id))
      
      announce(`Rejected suggestion: ${suggestion.title}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject suggestion')
      announce('Failed to reject suggestion')
    }
  }, [projectId, safeFetch, announce])

  // Get more details about a suggestion
  const getSuggestionDetails = useCallback(async (suggestion: DesignSuggestion) => {
    try {
      const response = await safeFetch(`/api/ai/design-suggestions/${suggestion.id}/details`)
      
      if (response) {
        setSelectedSuggestion({ ...suggestion, ...response })
        return response
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get suggestion details')
      announce('Failed to get suggestion details')
    }
  }, [safeFetch, announce])

  // Generate alternative suggestions
  const getAlternatives = useCallback(async (suggestion: DesignSuggestion) => {
    try {
      const response = await safeFetch(`/api/ai/design-suggestions/${suggestion.id}/alternatives`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          context,
          categories: [suggestion.type]
        })
      })
      
      if (response) {
        // Add alternatives to suggestions list
        setSuggestions(prev => [...prev, ...response.alternatives])
        announce(`Generated ${response.alternatives.length} alternative suggestions`)
        
        return response.alternatives
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get alternatives')
      announce('Failed to get alternatives')
    }
  }, [context, safeFetch, announce])

  // Cancel current analysis
  const cancelAnalysis = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current)
    }
    setIsAnalyzing(false)
  }, [])

  // Filter suggestions
  const filteredSuggestions = useCallback((filters: {
    type?: string
    impact?: string
    effort?: string
    category?: string
  }) => {
    return suggestions.filter(suggestion => {
      if (filters.type && suggestion.type !== filters.type) return false
      if (filters.impact && suggestion.impact !== filters.impact) return false
      if (filters.effort && suggestion.effort !== filters.effort) return false
      if (filters.category && suggestion.category !== filters.category) return false
      return true
    })
  }, [suggestions])

  // Get suggestion statistics
  const getSuggestionStats = useCallback(() => {
    const stats = {
      total: suggestions.length,
      byType: {} as Record<string, number>,
      byImpact: { low: 0, medium: 0, high: 0 },
      byEffort: { low: 0, medium: 0, high: 0 },
      avgConfidence: 0
    }
    
    suggestions.forEach(suggestion => {
      stats.byType[suggestion.type] = (stats.byType[suggestion.type] || 0) + 1
      stats.byImpact[suggestion.impact]++
      stats.byEffort[suggestion.effort]++
      stats.avgConfidence += suggestion.confidence
    })
    
    if (suggestions.length > 0) {
      stats.avgConfidence = stats.avgConfidence / suggestions.length
    }
    
    return stats
  }, [suggestions])

  // Cleanup
  useEffect(() => {
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    // State
    suggestions,
    loading,
    error,
    isAnalyzing,
    context,
    selectedSuggestion,
    
    // Actions
    analyzeDesign,
    getRealtimeSuggestions,
    applySuggestion,
    rejectSuggestion,
    getSuggestionDetails,
    getAlternatives,
    cancelAnalysis,
    filteredSuggestions,
    getSuggestionStats,
    setSelectedSuggestion,
    
    // Utilities
    clearError: () => setError(null),
    clearSuggestions: () => setSuggestions([]),
    updateContext: setContext
  }
}

// Hook for design pattern recognition
export function useDesignPatternRecognition() {
  const { safeFetch } = useSafeFetch('design-patterns')
  const [patterns, setPatterns] = useState<Array<{
    name: string
    description: string
    category: string
    confidence: number
    implementation: string
  }>>([])
  
  const recognizePatterns = useCallback(async (designData: any) => {
    try {
      const response = await safeFetch('/api/ai/design-patterns/recognize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ designData })
      })
      
      if (response) {
        setPatterns(response.patterns)
        return response.patterns
      }
    } catch (err) {
      console.error('Failed to recognize patterns:', err)
    }
  }, [safeFetch])
  
  return {
    patterns,
    recognizePatterns
  }
}

// Hook for accessibility optimization
export function useAccessibilityOptimizer() {
  const { safeFetch } = useSafeFetch('accessibility-optimizer')
  const [issues, setIssues] = useState<Array<{
    type: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    description: string
    element?: string
    suggestion: string
    automatedFix?: boolean
  }>>([])
  
  const analyzeAccessibility = useCallback(async (designData: any) => {
    try {
      const response = await safeFetch('/api/ai/accessibility/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ designData })
      })
      
      if (response) {
        setIssues(response.issues)
        return response.issues
      }
    } catch (err) {
      console.error('Failed to analyze accessibility:', err)
    }
  }, [safeFetch])
  
  const fixAccessibilityIssue = useCallback(async (issueId: string) => {
    try {
      const response = await safeFetch('/api/ai/accessibility/fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ issueId })
      })
      
      if (response) {
        // Remove fixed issue from list
        setIssues(prev => prev.filter(issue => issue.type !== issueId))
        return response.fix
      }
    } catch (err) {
      console.error('Failed to fix accessibility issue:', err)
    }
  }, [safeFetch])
  
  return {
    issues,
    analyzeAccessibility,
    fixAccessibilityIssue
  }
}

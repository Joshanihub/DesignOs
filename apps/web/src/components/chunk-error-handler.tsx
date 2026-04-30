"use client"

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, RefreshCw, Home, Wifi, WifiOff } from 'lucide-react'
import { useChunkRecovery, chunkRecovery } from '@/lib/chunk-recovery'

interface ChunkErrorBoundaryState {
  hasChunkError: boolean
  error?: Error
  errorId?: string
  retryCount: number
  isOnline: boolean
}

export function ChunkErrorHandler({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState({
    hasChunkError: false,
    error: undefined as Error | undefined,
    errorId: undefined as string | undefined
  })

  const { retry, clearCache, clearAll, isRecovering, isOnline } = useChunkRecovery()

  useEffect(() => {
    const handleChunkError = (event: ErrorEvent) => {
      const error = event.error || new Error(event.message)
      
      if (chunkRecovery.isChunkError(error)) {
        const errorId = `chunk_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        
        console.error('Chunk loading error detected:', error)
        
        setState({
          hasChunkError: true,
          error,
          errorId
        })
      }
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason))
      
      if (chunkRecovery.isChunkError(error)) {
        handleChunkError({ error, message: error.message } as ErrorEvent)
      }
    }

    // Add event listeners
    window.addEventListener('error', handleChunkError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)

    return () => {
      window.removeEventListener('error', handleChunkError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [])

  const handleRetry = async () => {
    const chunkId = state.errorId || 'unknown'
    await retry(chunkId, { maxRetries: 3, retryDelay: 1000 })
  }

  const handleHardReset = async () => {
    await clearAll()
  }

  const handleGoHome = () => {
    window.location.href = '/'
  }

  const retryCount = state.errorId ? chunkRecovery.getRetryCount(state.errorId) : 0

  if (state.hasChunkError) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-dark2 border-border">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mb-4">
              {isOnline ? (
                <WifiOff className="w-8 h-8 text-orange-400" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-red-400" />
              )}
            </div>
            <CardTitle className="text-text text-xl">
              {isOnline ? 'Chunk Loading Error' : 'Connection Lost'}
            </CardTitle>
            <CardDescription className="text-text-muted">
              {isOnline 
                ? 'A required application component failed to load. This usually happens during development or after updates.'
                : 'Please check your internet connection and try again.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isOnline && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-red-400 text-sm">
                  You appear to be offline. Please check your connection.
                </p>
              </div>
            )}

            {retryCount > 2 && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                <p className="text-yellow-400 text-sm">
                  Multiple retry attempts failed. Try clearing your browser cache.
                </p>
              </div>
            )}

            {process.env.NODE_ENV === "development" && state.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-red-400 text-sm font-mono break-all">
                  {state.error.message}
                </p>
              </div>
            )}
            
            <div className="bg-gold/10 border border-gold/20 rounded-lg p-3">
              <p className="text-gold text-sm">
                Error ID: <span className="font-mono">{state.errorId}</span>
              </p>
              <p className="text-text-muted text-xs mt-1">
                Retry attempts: {retryCount}
              </p>
            </div>

            <div className="space-y-2">
              <Button 
                onClick={handleRetry}
                className="w-full bg-gold hover:bg-gold/80 text-dark"
                disabled={!isOnline || isRecovering}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRecovering ? 'animate-spin' : ''}`} />
                {retryCount === 0 ? 'Retry' : `Retry (${retryCount})`}
              </Button>
              
              {retryCount > 2 && (
                <Button 
                  onClick={handleHardReset}
                  variant="outline"
                  className="w-full border-red-500 text-red-400 hover:bg-red-500/10"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Clear Cache & Reload
                </Button>
              )}
              
              <Button 
                onClick={handleGoHome}
                variant="outline"
                className="w-full border-gold text-gold hover:bg-gold/10"
              >
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}

// Hook for manual chunk error handling
export function useChunkErrorHandler() {
  const [hasError, setHasError] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const handleChunkError = (error: Error) => {
    console.error('Manual chunk error handling:', error)
    setError(error)
    setHasError(true)
  }

  const reset = () => {
    setHasError(false)
    setError(null)
  }

  return {
    hasError,
    error,
    handleChunkError,
    reset
  }
}


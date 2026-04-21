'use client'

import React, { Component, ReactNode, ErrorInfo } from 'react'
import { logger, logErrorBoundary } from '@/lib/logging/logger'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
  errorId?: string
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    this.setState({
      error,
      errorInfo,
      errorId,
    })

    // Log to our logging system
    logErrorBoundary(error, errorInfo)
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }

    // Log additional context
    logger.error(
      'SYSTEM' as any,
      'React Error Boundary Triggered',
      error,
      {
        errorId,
        componentStack: errorInfo.componentStack,
        user_agent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      }
    )
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined, errorId: undefined })
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-dark flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-dark2 border-border">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <CardTitle className="text-text text-xl">Something went wrong</CardTitle>
              <CardDescription className="text-text-muted">
                We are sorry, but something unexpected happened. The error has been logged and our team will look into it.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {process.env.NODE_ENV === "development" && this.state.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-red-400 text-sm font-mono break-all">
                    {this.state.error.message}
                  </p>
                </div>
              )}
              
              <div className="bg-gold/10 border border-gold/20 rounded-lg p-3">
                <p className="text-gold text-sm">
                  Error ID: <span className="font-mono">{this.state.errorId}</span>
                </p>
                <p className="text-text-muted text-xs mt-1">
                  Please reference this ID if you contact support
                </p>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={this.handleReset}
                  className="flex-1 bg-gold hover:bg-gold/80 text-dark"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button 
                  onClick={this.handleGoHome}
                  variant="outline"
                  className="flex-1 border-gold text-gold hover:bg-gold/10"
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

    return this.props.children
  }
}

// Specialized error boundaries for different contexts
export function APIErrorBoundary({ children }: { children: ReactNode }) {
  const fallback = (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-dark2 border-border">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-orange-400" />
          </div>
          <CardTitle className="text-text text-xl">API Error</CardTitle>
          <CardDescription className="text-text-muted">
            There was a problem communicating with our servers. Please try again in a moment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full bg-gold hover:bg-gold/80 text-dark"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Page
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>
}

export function AuthErrorBoundary({ children }: { children: ReactNode }) {
  const fallback = (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-dark2 border-border">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-purple-400" />
          </div>
          <CardTitle className="text-text text-xl">Authentication Error</CardTitle>
          <CardDescription className="text-text-muted">
            There was an issue with your authentication. Please sign in again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => window.location.href = '/sign-in'}
            className="w-full bg-gold hover:bg-gold/80 text-dark"
          >
            Sign In Again
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>
}

export function GenerationErrorBoundary({ children }: { children: ReactNode }) {
  const fallback = (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-dark2 border-border">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-blue-400" />
          </div>
          <CardTitle className="text-text text-xl">Generation Error</CardTitle>
          <CardDescription className="text-text-muted">
            The AI generation encountered an error. Please try again with a different prompt.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button 
            onClick={() => window.history.back()}
            variant="outline"
            className="w-full border-gold text-gold hover:bg-gold/10"
          >
            Go Back
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>
}

// Hook for functional components to handle errors
export function useErrorHandler() {
  return (error: Error, errorInfo?: string) => {
    logger.error(
      'USER_ERROR' as any,
      errorInfo || 'Unhandled error in component',
      error,
      {
        component: 'useErrorHandler',
        timestamp: new Date().toISOString(),
      }
    )
  }
}

// Async error boundary for handling async operations
export function AsyncErrorBoundary({ children }: { children: ReactNode }) {
  const [error, setError] = React.useState<Error | null>(null)
  const [errorInfo, setErrorInfo] = React.useState<string>('')

  React.useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason))
      setError(error)
      setErrorInfo('Unhandled promise rejection')
      
      logger.error(
        'SYSTEM' as any,
        'Unhandled Promise Rejection',
        error,
        {
          reason: event.reason,
          timestamp: new Date().toISOString(),
        }
      )
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection)
  }, [])

  if (error) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-dark flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-dark2 border-border">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <CardTitle className="text-text text-xl">Async Error</CardTitle>
              <CardDescription className="text-text-muted">
                An asynchronous operation failed. The error has been logged.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setError(null)}
                className="w-full bg-gold hover:bg-gold/80 text-dark"
              >
                Dismiss
              </Button>
            </CardContent>
          </Card>
        </div>
      </ErrorBoundary>
    )
  }

  return <>{children}</>
}


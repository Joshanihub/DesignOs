'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  AlertTriangle, 
  RefreshCw, 
  Settings, 
  Key, 
  ExternalLink,
  Shield,
  Zap,
  Plus
} from 'lucide-react'

interface FallbackDialogProps {
  open: boolean
  onRetry: () => void
  onUseUserKey: () => void
  onAddUserKey: () => void
  error: {
    type: string
    message: string
    provider?: string
    retryable: boolean
  }
  userHasKeys: boolean
  isRetrying: boolean
}

export function FallbackDialog({
  open,
  onRetry,
  onUseUserKey,
  onAddUserKey,
  error,
  userHasKeys,
  isRetrying
}: FallbackDialogProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getErrorDescription = (type: string) => {
    switch (type) {
      case 'rate_limit':
        return 'The AI service has received too many requests. Please wait a moment and try again.'
      case 'quota_exceeded':
        return 'The app has reached its usage limit for this AI provider. Try using a different provider.'
      case 'insufficient_credits':
        return 'The AI provider account has insufficient credits. This is a billing issue with the provider.'
      case 'invalid_key':
        return 'There\'s an issue with the API key configuration. Our team has been notified.'
      case 'network_error':
        return 'Having trouble connecting to the AI service. This might be a temporary network issue.'
      case 'timeout':
        return 'The AI service took too long to respond. This might be due to high demand.'
      case 'provider_outage':
        return 'The AI provider is experiencing an outage. We\'ll try alternative providers automatically.'
      default:
        return 'An unexpected error occurred while processing your request.'
    }
  }

  const getErrorIcon = (type: string) => {
    switch (type) {
      case 'rate_limit':
      case 'quota_exceeded':
        return <Zap className="h-5 w-5 text-yellow-500" />
      case 'insufficient_credits':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'network_error':
      case 'timeout':
        return <RefreshCw className="h-5 w-5 text-[var(--gold)]" />
      default:
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
    }
  }

  const getRecommendedAction = () => {
    if (error.retryable) {
      return 'Retry the request - this is usually a temporary issue.'
    }
    
    if (userHasKeys) {
      return 'Use your personal API key - this will bypass the provider issue.'
    }
    
    return 'Add your personal API key to ensure AI generation always works.'
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getErrorIcon(error.type)}
            AI Generation Failed
          </DialogTitle>
          <DialogDescription>
            We encountered an issue with the AI service. Here are your options:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Error Summary */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>{error.type.replace('_', ' ').toUpperCase()}</strong>: {error.message}
            </AlertDescription>
          </Alert>

          {/* Detailed Error Information */}
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="text-sm"
            >
              {showDetails ? 'Hide' : 'Show'} technical details
            </Button>
            
            {showDetails && (
              <div className="mt-2 p-3 bg-[var(--dark)] rounded-lg text-sm">
                <div className="space-y-1">
                  <div><strong>Error Type:</strong> {error.type}</div>
                  <div><strong>Message:</strong> {error.message}</div>
                  {error.provider && <div><strong>Provider:</strong> {error.provider}</div>}
                  <div><strong>Retryable:</strong> {error.retryable ? 'Yes' : 'No'}</div>
                  <div><strong>Timestamp:</strong> {new Date().toLocaleString()}</div>
                </div>
              </div>
            )}
          </div>

          {/* Recommended Action */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-[var(--gold)] mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">Recommended Action</h4>
                <p className="text-sm text-blue-700 mt-1">
                  {getRecommendedAction()}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* Primary Actions */}
            <div className="flex gap-3">
              {error.retryable && (
                <Button 
                  onClick={onRetry} 
                  disabled={isRetrying}
                  className="flex-1"
                >
                  {isRetrying ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Retrying...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Try Again
                    </>
                  )}
                </Button>
              )}

              {userHasKeys && (
                <Button 
                  onClick={onUseUserKey}
                  variant="outline"
                  className="flex-1"
                >
                  <Key className="h-4 w-4 mr-2" />
                  Use My API Key
                </Button>
              )}
            </div>

            {/* Secondary Actions */}
            <div className="flex gap-3">
              {!userHasKeys && (
                <Button 
                  onClick={onAddUserKey}
                  variant="outline"
                  className="flex-1"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Personal API Key
                </Button>
              )}

              <Button 
                onClick={() => window.open('/settings/ai-providers', '_blank')}
                variant="ghost"
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Provider Settings
              </Button>
            </div>
          </div>

          {/* Help Section */}
          <div className="pt-4 border-t">
            <div className="text-sm text-[var(--text)] space-y-2">
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                <span>
                  <strong>What happened?</strong> {getErrorDescription(error.type)}
                </span>
              </div>
              
              {!userHasKeys && (
                <div className="flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  <span>
                    <strong>Personal API keys</strong> ensure AI generation always works, even when app providers fail.
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>
                  <strong>Privacy & Security:</strong> Your personal API keys are encrypted and never shared.
                </span>
              </div>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-[var(--text)]">Provider Status: Failed</span>
              </div>
              {userHasKeys && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-[var(--text)]">Personal Keys: Available</span>
                </div>
              )}
            </div>
            
            <Badge variant="outline" className="text-xs">
              Auto-fallback {userHasKeys ? 'enabled' : 'disabled'}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}


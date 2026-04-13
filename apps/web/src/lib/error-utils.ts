/**
 * Utility functions for error handling and classification
 */

/**
 * Check if an error is a cancellation error (from AbortController)
 */
export function isCancellationError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'AbortError' || error.message.includes('cancelled'))
  )
}

/**
 * Handle cancellation errors gracefully without logging to console.error
 */
export function handleCancellationError(error: unknown, context?: string): void {
  if (isCancellationError(error)) {
    console.log(`${context ? `${context}: ` : ''}Request cancelled (navigation or timeout)`)
    return
  }
  
  // For non-cancellation errors, re-throw to be handled by regular error handling
  throw error
}

/**
 * Create a user-friendly message for cancellation errors
 */
export function getCancellationErrorMessage(operation: string): string {
  return `${operation} was cancelled due to navigation or timeout`
}

/**
 * Check if an error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.message.includes('fetch') || 
     error.message.includes('network') ||
     error.message.includes('ENOTFOUND') ||
     error.message.includes('ECONNREFUSED'))
  )
}

/**
 * Check if an error is a timeout error
 */
export function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.message.includes('timeout') || error.message.includes('TIMEOUT'))
  )
}

/**
 * Get appropriate user message for different error types
 */
export function getUserErrorMessage(error: unknown, operation: string): string {
  if (isCancellationError(error)) {
    return getCancellationErrorMessage(operation)
  }
  
  if (isNetworkError(error)) {
    return `Network error while ${operation.toLowerCase()}. Please check your connection.`
  }
  
  if (isTimeoutError(error)) {
    return `Request timed out while ${operation.toLowerCase()}. Please try again.`
  }
  
  if (error instanceof Error) {
    return `Failed to ${operation.toLowerCase()}: ${error.message}`
  }
  
  return `Failed to ${operation.toLowerCase()}. Please try again.`
}

---
name: error-handling
applies-to: all API routes, all React components, all async operations
---

# Error Handling Skill

Errors are inevitable. How we handle them determines whether users trust us.
Every error must be caught, logged, reported to Sentry, and communicated
to the user in plain language that tells them what to do next.

## API ROUTE ERROR HANDLING

Every API route wraps its logic in a try/catch.
Every catch block captures to Sentry and returns a clean error response.

```typescript
export async function POST(req: Request) {
  try {
    // ... all logic here
  } catch (error) {
    // Report to Sentry with context
    captureException(error, {
      extra: {
        path: req.url,
        userId: user?.id ?? "anonymous",
      },
    })

    // Log to Axiom
    logger.error("api.error", { error: error instanceof Error ? error.message : String(error), path: req.url })

    // Distinguish known vs unknown errors
    if (error instanceof AppError) {
      return Response.json({ error: error.message, code: error.code }, { status: error.statusCode })
    }

    // Unknown error - never leak internal details
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
```

## REACT ERROR BOUNDARIES

Every major UI section has an error boundary.
Never let one broken component crash the entire page.

```typescript
// components/error-boundary.tsx
"use client"
import { Component } from "react"

export class ErrorBoundary extends Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    captureException(error, { extra: { componentStack: info.componentStack } })
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div role="alert" className="p-6 rounded-lg border border-red-500/20 bg-red-500/5">
          <h3 className="font-semibold text-red-400 mb-2">Something went wrong</h3>
          <p className="text-text-2 text-sm mb-4">This section failed to load. The error has been reported.</p>
          <button onClick={() => this.setState({ hasError: false, error: null })} className="text-sm text-blue-400 underline">
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// Next.js app/editor/[id]/error.tsx (route-level error boundary)
"use client"
export default function EditorError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { captureException(error) }, [error])
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <h2 className="text-xl font-semibold">The editor encountered an error</h2>
      <p className="text-text-2">{error.message}</p>
      <button onClick={reset} className="...">Try again</button>
    </div>
  )
}
```

## USER-FACING ERROR MESSAGES

Error messages must follow this formula:
What happened -> Why it happened -> What to do about it.
Never expose internal error messages, stack traces, or database errors to users.

```typescript
// lib/errors/messages.ts - centralized error messages
export const ERROR_MESSAGES: Record<string, string> = {
  GENERATION_FAILED: "We couldn't generate your design right now. This is usually temporary - please try again in a moment.",
  RATE_LIMIT_AI: "You've used all your AI generations for this hour. Come back in a bit, or upgrade to Pro for more.",
  PLAN_LIMIT_REACHED: "You've used all your monthly AI generations. Upgrade to Pro to unlock 200 more.",
  EXPORT_FAILED: "Export failed. Please try again - if the problem continues, try exporting a smaller section.",
  AUTH_REQUIRED: "Please sign in to continue.",
  FORBIDDEN: "You don't have permission to do that.",
  NOT_FOUND: "We couldn't find what you're looking for.",
  NETWORK_ERROR: "Check your connection and try again.",
}

// Toast utility for consistent error toasts
export function showErrorToast(code: keyof typeof ERROR_MESSAGES, fallback?: string) {
  toast.error(ERROR_MESSAGES[code] ?? fallback ?? "Something went wrong. Please try again.")
}
```

## APP ERROR CLASS

```typescript
// lib/errors/app-error.ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400
  ) {
    super(message)
    this.name = "AppError"
  }
}

// Usage:
throw new AppError("Project not found", "NOT_FOUND", 404)
throw new AppError("Pro plan required", "PLAN_REQUIRED", 403)
throw new AppError("Generation limit exceeded", "RATE_LIMIT_REACHED", 429)
```

## ASYNC ERROR HANDLING PATTERNS

```typescript
// In components - always handle promise rejections
const handleDelete = async () => {
  try {
    await deleteProject(projectId)
    toast.success("Project deleted")
  } catch (error) {
    // Error is already logged and reported in the API route
    // Just show user-friendly message
    if (error instanceof AppError) {
      toast.error(error.message)
    } else {
      toast.error("Failed to delete project. Please try again.")
    }
  }
}

// In hooks - bubble up errors for components to handle
export function useDeleteProject() {
  return useMutation({
    mutationFn: deleteProject,
    onError: (error) => {
      // Don't show toast here - let component decide how to handle
      throw error
    },
  })
}
```

## FORM VALIDATION ERRORS

```typescript
// Client-side validation with React Hook Form
const form = useForm<CreateProjectInput>({
  resolver: zodResolver(CreateProjectSchema),
  defaultValues: { name: "" },
})

// Server-side validation in API route
const parsed = CreateProjectSchema.safeParse(body)
if (!parsed.success) {
  return Response.json(
    { 
      error: "Validation failed", 
      details: parsed.error.flatten().fieldErrors 
    }, 
    { status: 400 }
  )
}

// Display validation errors in UI
{form.formState.errors.name && (
  <p className="text-red-500 text-sm">{form.formState.errors.name.message}</p>
)}
```

## NETWORK ERROR HANDLING

```typescript
// lib/api/client.ts - wrapper for fetch with error handling
export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json", ...options?.headers },
      ...options,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new AppError(error.error || "Request failed", error.code || "REQUEST_FAILED", response.status)
    }

    return response.json()
  } catch (error) {
    if (error instanceof AppError) throw error
    
    // Network errors, CORS, etc.
    throw new AppError("Network error. Please check your connection.", "NETWORK_ERROR")
  }
}
```

## ERROR LOGGING STRATEGY

```typescript
// lib/logger.ts - structured logging
export const logger = {
  info: (message: string, meta?: Record<string, any>) => {
    console.log(JSON.stringify({ level: "info", message, meta, timestamp: new Date().toISOString() }))
  },
  error: (message: string, meta?: Record<string, any>) => {
    console.error(JSON.stringify({ level: "error", message, meta, timestamp: new Date().toISOString() }))
  },
  warn: (message: string, meta?: Record<string, any>) => {
    console.warn(JSON.stringify({ level: "warn", message, meta, timestamp: new Date().toISOString() }))
  },
}
```

## SENTRY ERROR REPORTING

```typescript
// lib/sentry.ts
import * as Sentry from "@sentry/nextjs"

export function captureException(error: any, context?: Sentry.Context) {
  Sentry.captureException(error, context)
}

export function captureMessage(message: string, level: Sentry.SeverityLevel = "info") {
  Sentry.captureMessage(message, level)
}

// Add context to errors
captureException(error, {
  tags: {
    feature: "ai-generation",
    plan: user.plan,
  },
  extra: {
    projectId,
    promptLength: prompt.length,
  },
  user: {
    id: user.id,
    email: user.email,
  },
})
```

## GRACEFUL DEGRADATION

```typescript
// When a feature fails, provide fallbacks
export function ImageWithFallback({ src, alt, ...props }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="flex items-center justify-center bg-bg-3 rounded-lg" {...props}>
        <span className="text-text-3">Image unavailable</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      {...props}
    />
  )
}
```

## ERROR RECOVERY STRATEGIES

```typescript
// Automatic retry with exponential backoff
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      
      const delay = baseDelay * Math.pow(2, i)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  throw new Error("Max retries exceeded")
}

// Usage in components
const handleGenerate = async () => {
  try {
    await retryWithBackoff(() => generateDesign(prompt))
  } catch (error) {
    toast.error("Generation failed after multiple attempts. Please try again later.")
  }
}
```

## ERROR BOUNDARY HIERARCHY

```
App
ââ ErrorBoundary (app-level)
â   ââ Layout
â       ââ ErrorBoundary (route-level)
â           ââ Page
â               ââ ErrorBoundary (component-level)
â                   ââ Specific Feature
```

Each level catches errors it can handle and bubbles up the rest.

## MONITORING AND ALERTING

```typescript
// Track error rates
export function trackErrorRate(feature: string, error: Error) {
  const errorKey = `${feature}:${error.name}`
  
  // Increment error counter
  analytics.track("error_occurred", {
    feature,
    errorType: error.name,
    errorMessage: error.message,
  })

  // Alert if error rate exceeds threshold
  if (getErrorRate(errorKey) > 0.1) { // 10% error rate
    alertTeam(`High error rate in ${feature}: ${error.name}`)
  }
}
```

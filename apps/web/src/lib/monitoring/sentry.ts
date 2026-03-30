import * as Sentry from '@sentry/nextjs';

// Enhanced Sentry configuration for production monitoring
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  
  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 0.01, // 10% in production, 1% in dev
  
  // Error monitoring
  debug: process.env.NODE_ENV === 'development',
  maxValueLength: 1000,
  
  // Before send for filtering and enrichment
  beforeSend(event, hint) {
    // Filter out known harmless errors
    if (event.exception) {
      const error = hint?.originalException as Error;
      
      // Filter out network errors that are expected
      if (error?.message?.includes('Network request failed')) {
        return null;
      }
      
      // Filter out browser extension errors
      if (error?.message?.includes('Non-Error promise rejection captured')) {
        return null;
      }
    }
    
    // Add custom context
    event.tags = {
      ...event.tags,
      component: 'designos-web',
      version: process.env.npm_package_version || 'unknown',
    };
    
    // Add user context if available
    if (event.user === undefined) {
      event.user = {
        id: 'anonymous',
        segment: 'anonymous'
      };
    }
    
    return event;
  },
  
  // Release tracking
  release: process.env.VERCEL_GIT_COMMIT_SHA || process.env.npm_package_version || 'unknown',
  
  // Dist for better source mapping
  dist: process.env.VERCEL_ENV || 'development',
});

// Custom error handler with enhanced context
export function captureError(error: Error, context?: {
  user?: { id: string; email: string; plan: string };
  tags?: Record<string, string>;
  extra?: Record<string, any>;
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
  fingerprint?: string[];
}) {
  // Set user context if provided
  if (context?.user) {
    Sentry.setUser(context.user);
  }
  
  // Set tags for better filtering
  if (context?.tags) {
    Sentry.setTags(context.tags);
  }
  
  // Set extra data for debugging
  if (context?.extra) {
    Sentry.setExtras(context.extra);
  }
  
  // Capture with custom level
  Sentry.captureException(error, {
    level: context?.level || 'error',
    tags: context?.tags,
    extra: context?.extra,
    fingerprint: context?.fingerprint,
  });
  
  // Clear context after capture
  // Note: configureScope is deprecated in newer Sentry versions
  // Context is automatically cleared after capture
}

// Custom message handler with enhanced context
export function captureMessage(
  message: string, 
  level: 'fatal' | 'error' | 'warning' | 'info' | 'debug' = 'info',
  context?: {
    tags?: Record<string, string>;
    extra?: Record<string, any>;
    user?: { id: string; email: string; plan: string };
  }
) {
  // Set user context if provided
  if (context?.user) {
    Sentry.setUser(context.user);
  }
  
  // Set tags for better filtering
  if (context?.tags) {
    Sentry.setTags(context.tags);
  }
  
  // Set extra data for debugging
  if (context?.extra) {
    Sentry.setExtras(context.extra);
  }
  
  // Clear context after capture
  // Note: configureScope is deprecated in newer Sentry versions
  // Context is automatically cleared after capture
  void Sentry.captureMessage(message, { 
    level,
    tags: context?.tags,
    extra: context?.extra,
  });
}

// Performance monitoring - Note: startTransaction is deprecated in newer Sentry versions
export function startTransaction(name: string, op: string = 'navigation') {
  // Use the newer Sentry.startSpan or remove this function if not needed
  console.warn('startTransaction is deprecated in this Sentry version');
  return null;
}

export function setTransactionName(name: string) {
  // Note: getCurrentHub is deprecated in newer Sentry versions
  // Use the newer Sentry.getCurrentScope() if available
  console.warn('getCurrentHub is deprecated in this Sentry version');
}

// User tracking
export function setUser(user: { id: string; email: string; plan?: string; organizationId?: string }) {
  Sentry.setUser({
    id: user.id,
    email: user.email,
    plan: user.plan || 'free',
    organizationId: user.organizationId,
  });
}

export function clearUser() {
  Sentry.setUser(null);
}

// Custom error class for application-specific errors
export class DesignOSError extends Error {
  public statusCode: number;
  public code?: string;
  public metadata?: any;
  public cause?: Error;
  public category?: 'validation' | 'authentication' | 'authorization' | 'database' | 'external' | 'business';
  
  constructor(
    message: string, 
    options?: { 
      cause?: Error; 
      statusCode?: number; 
      code?: string; 
      metadata?: any;
      category?: DesignOSError['category'];
    }
  ) {
    super(message);
    if (options?.cause) {
      this.cause = options.cause;
    }
    this.name = 'DesignOSError';
    this.statusCode = options?.statusCode || 500;
    this.code = options?.code;
    this.metadata = options?.metadata;
    this.category = options?.category;
  }
}

// Error categories for better filtering
export const ErrorCategories = {
  VALIDATION: 'validation' as const,
  AUTHENTICATION: 'authentication' as const,
  AUTHORIZATION: 'authorization' as const,
  DATABASE: 'database' as const,
  EXTERNAL: 'external' as const,
  BUSINESS: 'business' as const,
} as const;

// Helper function for API errors
export function captureAPIError(
  error: any,
  endpoint: string,
  method: string,
  userId?: string,
  requestId?: string
) {
  const designOSError = new DesignOSError(
    `API Error: ${error?.message || 'Unknown error'}`,
    {
      cause: error,
      statusCode: error?.status || error?.statusCode || 500,
      category: error?.status === 401 ? ErrorCategories.AUTHENTICATION : 
               error?.status === 403 ? ErrorCategories.AUTHORIZATION :
               ErrorCategories.EXTERNAL,
      metadata: {
        endpoint,
        method,
        requestId,
        timestamp: new Date().toISOString(),
      }
    }
  );
  
  captureError(designOSError, {
    tags: {
      type: 'api_error',
      endpoint,
      method,
      status_code: error?.status?.toString() || '500',
    },
    user: userId ? { id: userId, email: '', plan: '' } : undefined,
    extra: {
      error_details: error,
      request_id: requestId,
    }
  });
}

// Helper function for database errors
export function captureDatabaseError(
  error: any,
  query?: string,
  table?: string,
  userId?: string
) {
  const designOSError = new DesignOSError(
    `Database Error: ${error?.message || 'Unknown database error'}`,
    {
      cause: error,
      statusCode: 500,
      category: ErrorCategories.DATABASE,
      metadata: {
        query: query?.substring(0, 200), // Limit query length for privacy
        table,
        timestamp: new Date().toISOString(),
      }
    }
  );
  
  captureError(designOSError, {
    tags: {
      type: 'database_error',
      table: table || 'unknown',
      error_code: error?.code || 'unknown',
    },
    user: userId ? { id: userId, email: '', plan: '' } : undefined,
    extra: {
      error_details: error,
    }
  });
}

// Helper function for AI generation errors
export function captureAIError(
  error: any,
  prompt?: string,
  model?: string,
  userId?: string
) {
  const designOSError = new DesignOSError(
    `AI Generation Error: ${error?.message || 'Unknown AI error'}`,
    {
      cause: error,
      statusCode: error?.status || 500,
      category: ErrorCategories.EXTERNAL,
      metadata: {
        model: model || 'unknown',
        prompt_length: prompt?.length || 0,
        timestamp: new Date().toISOString(),
      }
    }
  );
  
  captureError(designOSError, {
    tags: {
      type: 'ai_error',
      model: model || 'unknown',
      error_type: error?.type || 'unknown',
    },
    user: userId ? { id: userId, email: '', plan: '' } : undefined,
    extra: {
      error_details: error,
      prompt_preview: prompt?.substring(0, 100), // Limit for privacy
    }
  });
}

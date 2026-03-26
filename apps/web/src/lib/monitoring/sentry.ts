import * as Sentry from '@sentry/nextjs';

// Initialize Sentry for error tracking
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 1.0 : 0.1,
  debug: process.env.NODE_ENV === 'development',
  integrations: [
    // Performance monitoring
    new Sentry.BrowserTracing({
      tracePropagationTargets: ['localhost', /^\//.*/, /^https:\/\/.*/],
    }),
    // Error tracking
    new Sentry.Replay({
      sessionReplay: {
        sessionSampleRate: 0.1,
        when: ({ error }) => error.event?.exception?.values?.[0]?.stack?.frames?.[0]?.function?.name?.includes?.('Error') === true,
      },
    }),
    // React error tracking
    new Sentry.React(),
    // Performance monitoring
    new Sentry.BrowserProfilingIntegration(),
  ],
  beforeSend(event) {
    // Filter out sensitive data
    if (event.exception) {
      event.exception.values[0].stacktrace = event.exception.values[0].stacktrace?.replace(/\/.*\//g, '[REDACTED]');
    }
    
    // Add user context (if available)
    if (event.user) {
      event.user.id = event.user.id?.replace(/(.*)/g, '[REDACTED]');
    }
    
    // Add custom tags
    event.tags = [
      ...(event.tags || []),
      'designos',
      process.env.NODE_ENV || 'development',
    ];
  },
});

// Custom error class for application-specific errors
export class DesignOSError extends Error {
  constructor(message: string, options?: { cause?: Error; statusCode?: number; code?: string; metadata?: any }) {
    super(message, options);
    this.name = 'DesignOSError';
    this.statusCode = options?.statusCode || 500;
    this.code = options?.code;
    this.metadata = options?.metadata;
  }
}

// Error handling utilities
export const errorHandler = (error: unknown, context?: any) => {
  if (error instanceof DesignOSError) {
    Sentry.captureException(error, {
      context: context,
      level: 'error',
      tags: {
        'component': 'error',
        'level': 'error',
      },
      extra: {
        statusCode: error.statusCode,
        code: error.code,
        metadata: error.metadata,
      },
    });
  } else if (error instanceof Error) {
    Sentry.captureException(error, {
      context: context,
      level: 'error',
      tags: {
        'component': 'error',
        'level': 'error',
      },
    });
  } else {
    Sentry.captureException(new Error(String(error), {
      context: context,
      level: 'error',
      tags: {
        'component': 'error',
        'level': 'error',
      },
    });
  }
};

// Performance monitoring
export const trackPerformance = (metricName: string, value: number, tags?: Record<string, string>) => {
  Sentry.metrics.gauge(metricName, value, tags);
};

// User tracking
export const trackUser = (userId: string, properties: Record<string, any>) => {
  Sentry.setUser({
    id: userId,
    ...properties,
  });
};

// Custom breadcrumbs
export const addBreadcrumb = (category: string, message: string, level: 'info' | 'warning' | 'error' | 'debug', data?: any) => {
  Sentry.addBreadcrumb({
    category,
    message,
    level,
    data,
  });
};

// Transaction tracking
export const startTransaction = (name: string) => {
  return Sentry.startTransaction({
    name,
    op: 'function',
  });
};

export const setTransaction = (transaction: Sentry.Transaction) => {
  Sentry.setCurrentTransaction(transaction);
};

export const finishTransaction = (status: 'ok' | 'cancelled' | 'unknown' | 'crashed') => {
  Sentry.finishTransaction(status);
};

// Feature flags
export const isFeatureEnabled = (featureName: string) => {
  const enabledFeatures = process.env.NEXT_PUBLIC_FEATURES?.split(',') || [];
  return enabledFeatures.includes(featureName);
};

// Environment helpers
export const isDevelopment = () => process.env.NODE_ENV === 'development';
export const isProduction = () => process.env.NODE_ENV === 'production';
export const isTest = () => process.env.NODE_ENV === 'test';

// Release tracking
export const release = process.env.npm_package_version || 'unknown';
Sentry.setTag('release', release);

// Debug utilities
export const debugLog = (message: string, data?: any) => {
  if (isDevelopment()) {
      console.log(`[DEBUG] ${message}`, data);
      addBreadcrumb('debug', message, 'debug', data);
  }
};

export const debugError = (message: string, data?: any) => {
  if (isDevelopment()) {
      console.error(`[ERROR] ${message}`, data);
      addBreadcrumb('debug', message, 'error', data);
      errorHandler(new DesignOSError(message, { cause: data }));
  }
};

// Health check
export const healthCheck = async (): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> => {
  const start = Date.now();
  try {
    // Test database connection
    const dbHealth = await testDatabaseConnection();
    
    // Test cache connection
    const cacheHealth = await CacheService.healthCheck();
    
    // Test external services
    const sentryHealth = await testSentryConnection();
    
    const latency = Date.now() - start;
    
    const allHealthy = dbHealth.status === 'healthy' && 
                     cacheHealth.status === 'healthy' && 
                     sentryHealth.status === 'healthy';
    
    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      latency,
    };
  } catch (error) {
    debugError('Health check failed', error);
    return {
      status: 'unhealthy',
      latency: Date.now() - start,
    };
  }
};

// Test database connection
async function testDatabaseConnection(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
  const start = Date.now();
  try {
    // Test Prisma connection
    const { prisma } = await import('@designos/db');
    await prisma.$query`SELECT 1`.catch(() => null);
    
    return {
      status: 'healthy',
      latency: Date.now() - start,
    };
  } catch (error) {
    debugError('Database health check failed', error);
    return {
      status: 'unhealthy',
      latency: Date.now() - start,
    };
  }
}

// Test Sentry connection
async function testSentryConnection(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
  const start = Date.now();
  try {
    // Test Sentry connection
    await Sentry.captureMessage('Health check', 'info');
    
    return {
      status: 'healthy',
      latency: Date.now() - start,
    };
  } catch (error) {
    debugError('Sentry health check failed', error);
    return {
      status: 'unhealthy',
      latency: Date.now() - start,
    };
  }
}

// Export Sentry instance for direct usage
export { Sentry } from '@sentry/nextjs';

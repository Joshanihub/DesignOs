import * as Sentry from '@sentry/nextjs';

// Initialize Sentry for error tracking
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 1.0 : 0.1,
  debug: process.env.NODE_ENV === 'development',
});

// Custom error handler
export function captureError(error: Error, context?: any) {
  Sentry.captureException(error, context);
}

// Custom message handler
export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  Sentry.captureMessage(message, { level });
}

// Custom error class for application-specific errors
export class DesignOSError extends Error {
  public statusCode: number;
  public code?: string;
  public metadata?: any;
  public cause?: Error;
  
  constructor(message: string, options?: { cause?: Error; statusCode?: number; code?: string; metadata?: any }) {
    super(message);
    if (options?.cause) {
      this.cause = options.cause;
    }
    this.name = 'DesignOSError';
    this.statusCode = options?.statusCode || 500;
    this.code = options?.code;
    this.metadata = options?.metadata;
  }
}

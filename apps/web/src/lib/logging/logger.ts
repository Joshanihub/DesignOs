import { NextRequest } from 'next/server'
import { nanoid } from 'nanoid'

// Log levels matching NexaForge standards
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal',
}

// Error categories for better organization
export enum ErrorCategory {
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  VALIDATION = 'validation',
  DATABASE = 'database',
  EXTERNAL_API = 'external_api',
  RATE_LIMIT = 'rate_limit',
  SYSTEM = 'system',
  USER_ERROR = 'user_error',
  BUSINESS_LOGIC = 'business_logic',
}

// Structured log entry interface
export interface LogEntry {
  id: string
  timestamp: string
  level: LogLevel
  category: ErrorCategory
  message: string
  context?: Record<string, any>
  userId?: string
  requestId?: string
  ip?: string
  userAgent?: string
  error?: {
    name: string
    message: string
    stack?: string
    code?: string
  }
  performance?: {
    duration?: number
    memoryUsage?: number
    cpuUsage?: number
  }
  metadata?: Record<string, any>
}

// Logger class for structured logging
export class Logger {
  private static instance: Logger
  private axiomClient: any
  private isDevelopment: boolean

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development'
    
    // Initialize Axiom client if in production
    if (!this.isDevelopment && process.env.AXIOM_TOKEN) {
      try {
        // Dynamic import to avoid issues in development
        import('axiom').then(({ Client }) => {
          this.axiomClient = new Client()
        }).catch(() => {
          console.warn('Failed to initialize Axiom client')
        })
      } catch (error) {
        console.warn('Axiom not available:', error)
      }
    }
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  createLogEntry(
    level: LogLevel,
    category: ErrorCategory,
    message: string,
    context?: Record<string, any>
  ): LogEntry {
    return {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      context,
      metadata: {
        service: 'nexaforge-ui-studio',
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        ...context,
      },
    }
  }

  async log(entry: LogEntry): Promise<void> {
    // Always log to console in development
    if (this.isDevelopment) {
      const consoleMethod = this.getConsoleMethod(entry.level)
      consoleMethod(`[${entry.level.toUpperCase()}] ${entry.category}: ${entry.message}`, entry)
      return
    }

    // In production, send to Axiom
    if (this.axiomClient) {
      try {
        await this.axiomClient.ingest(entry)
      } catch (error) {
        // Fallback to console if Axiom fails
        console.error('Failed to send log to Axiom:', error)
        console.error(entry)
      }
    } else {
      // Fallback to console if no Axiom client
      const consoleMethod = this.getConsoleMethod(entry.level)
      consoleMethod(`[${entry.level.toUpperCase()}] ${entry.category}: ${entry.message}`, entry)
    }
  }

  private getConsoleMethod(level: LogLevel): Console['log'] | Console['warn'] | Console['error'] {
    switch (level) {
      case LogLevel.DEBUG:
        return console.debug
      case LogLevel.INFO:
        return console.info
      case LogLevel.WARN:
        return console.warn
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        return console.error
      default:
        return console.log
    }
  }

  // Convenience methods for different log levels
  debug(category: ErrorCategory, message: string, context?: Record<string, any>): Promise<void> {
    const entry = this.createLogEntry(LogLevel.DEBUG, category, message, context)
    return this.log(entry)
  }

  info(category: ErrorCategory, message: string, context?: Record<string, any>): Promise<void> {
    const entry = this.createLogEntry(LogLevel.INFO, category, message, context)
    return this.log(entry)
  }

  warn(category: ErrorCategory, message: string, context?: Record<string, any>): Promise<void> {
    const entry = this.createLogEntry(LogLevel.WARN, category, message, context)
    return this.log(entry)
  }

  error(category: ErrorCategory, message: string, error?: Error, context?: Record<string, any>): Promise<void> {
    const entry = this.createLogEntry(LogLevel.ERROR, category, message, context)
    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: (error as any).code,
      }
    }
    return this.log(entry)
  }

  fatal(category: ErrorCategory, message: string, error?: Error, context?: Record<string, any>): Promise<void> {
    const entry = this.createLogEntry(LogLevel.FATAL, category, message, context)
    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: (error as any).code,
      }
    }
    return this.log(entry)
  }

  // Performance logging
  async performance(
    category: ErrorCategory,
    operation: string,
    duration: number,
    context?: Record<string, any>
  ): Promise<void> {
    const entry = this.createLogEntry(LogLevel.INFO, category, `Performance: ${operation}`, context)
    entry.performance = {
      duration,
      memoryUsage: process.memoryUsage().heapUsed,
    }
    return this.log(entry)
  }

  // Request logging middleware helper
  logRequest(req: NextRequest, userId?: string, requestId?: string): void {
    const entry = this.createLogEntry(
      LogLevel.INFO,
      ErrorCategory.SYSTEM,
      'API Request',
      {
        method: req.method,
        url: req.url,
        user_agent: req.headers.get('user-agent'),
        ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
      }
    )
    
    if (userId) entry.userId = userId
    if (requestId) entry.requestId = requestId

    this.log(entry)
  }

  // Security event logging
  logSecurityEvent(
    event: string,
    severity: LogLevel.WARN | LogLevel.ERROR | LogLevel.FATAL,
    context: Record<string, any>
  ): void {
    const entry = this.createLogEntry(severity, ErrorCategory.AUTHENTICATION, `Security: ${event}`, context)
    this.log(entry)
  }
}

// Global logger instance
export const logger = Logger.getInstance()

// Error boundary logging helper
export function logErrorBoundary(error: Error, errorInfo: any, userId?: string): void {
  logger.fatal(
    ErrorCategory.SYSTEM,
    'React Error Boundary',
    error,
    {
      componentStack: errorInfo.componentStack,
      userId,
      timestamp: new Date().toISOString(),
    }
  )
}

// Performance monitoring decorator
export function logPerformance(category: ErrorCategory, operation: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value

    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now()
      try {
        const result = await method.apply(this, args)
        const duration = Date.now() - startTime
        logger.performance(category, operation, duration, { method: propertyName })
        return result
      } catch (error) {
        const duration = Date.now() - startTime
        logger.error(category, `Failed ${operation}`, error as Error, { 
          method: propertyName, 
          duration,
          args: args.length > 0 ? 'present' : 'none'
        })
        throw error
      }
    }

    return descriptor
  }
}

// Request context enhancer
export function enhanceLogContext(req: NextRequest, additionalContext?: Record<string, any>): Record<string, any> {
  return {
    method: req.method,
    url: req.url,
    user_agent: req.headers.get('user-agent'),
    ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
    referer: req.headers.get('referer'),
    ...additionalContext,
  }
}

// Critical error monitoring
export class ErrorMonitor {
  private static errorCounts = new Map<string, number>()
  private static lastAlert = new Map<string, number>()

  static async trackError(
    category: ErrorCategory,
    message: string,
    error?: Error,
    context?: Record<string, any>
  ): Promise<void> {
    const errorKey = `${category}:${message}`
    const count = this.errorCounts.get(errorKey) || 0
    this.errorCounts.set(errorKey, count + 1)

    // Log the error
    await logger.error(category, message, error, {
      ...context,
      errorCount: count + 1,
    })

    // Check if we should send an alert (every 10th occurrence or if it's been more than an hour)
    const lastAlertTime = this.lastAlert.get(errorKey) || 0
    const now = Date.now()
    
    if (count + 1 >= 10 || now - lastAlertTime > 3600000) {
      await this.sendAlert(category, message, error, context, count + 1)
      this.lastAlert.set(errorKey, now)
    }
  }

  private static async sendAlert(
    category: ErrorCategory,
    message: string,
    error?: Error,
    context?: Record<string, any>,
    count?: number
  ): Promise<void> {
    // In production, this would send to Slack, PagerDuty, or other alerting systems
    await logger.fatal(
      ErrorCategory.SYSTEM,
      `ALERT: High-frequency error detected`,
      error,
      {
        category,
        originalMessage: message,
        errorCount: count,
        context,
        alertType: 'high_frequency_error',
      }
    )
  }

  // Reset error counts (call this periodically)
  static resetCounts(): void {
    this.errorCounts.clear()
    this.lastAlert.clear()
  }
}

// Health check logging
export async function logHealthCheck(
  service: string,
  status: 'healthy' | 'unhealthy',
  details?: Record<string, any>
): Promise<void> {
  const level = status === 'healthy' ? LogLevel.INFO : LogLevel.ERROR
  const entry = logger.createLogEntry(
    level,
    ErrorCategory.SYSTEM,
    `Health Check: ${service} - ${status}`,
    details
  )
  await logger.log(entry)
}

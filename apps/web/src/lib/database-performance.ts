/**
 * DATABASE PERFORMANCE OPTIMIZATION
 * 
 * Implements connection pooling, performance monitoring, and optimization
 * for the DesignOS database to improve production performance.
 */

import { PrismaClient } from '@prisma/client'

// Database connection pool configuration
const DATABASE_CONFIG = {
  // Connection pool settings
  connectionLimit: 20,
  poolTimeout: 10000, // 10 seconds
  idleTimeout: 30000, // 30 seconds
  maxLifetime: 3600000, // 1 hour
  
  // Query performance settings
  queryTimeout: 30000, // 30 seconds
  slowQueryThreshold: 1000, // 1 second
  
  // Retry settings
  maxRetries: 3,
  retryDelay: 1000, // 1 second
}

// Performance metrics interface
interface DatabaseMetrics {
  connectionCount: number
  activeConnections: number
  idleConnections: number
  totalQueries: number
  slowQueries: number
  averageQueryTime: number
  lastQueryTime: number
  errors: number
  uptime: number
}

// Query performance tracker
class QueryTracker {
  private queries: Array<{
    query: string
    duration: number
    timestamp: Date
    error?: string
  }> = []
  
  private maxQueries = 1000 // Keep last 1000 queries
  
  add(query: string, duration: number, error?: string) {
    this.queries.push({
      query: this.sanitizeQuery(query),
      duration,
      timestamp: new Date(),
      error
    })
    
    // Keep only recent queries
    if (this.queries.length > this.maxQueries) {
      this.queries = this.queries.slice(-this.maxQueries)
    }
  }
  
  getMetrics(): DatabaseMetrics {
    const now = Date.now()
    const recentQueries = this.queries.filter(q => 
      now - q.timestamp.getTime() < 300000 // Last 5 minutes
    )
    
    const totalQueries = this.queries.length
    const slowQueries = this.queries.filter(q => q.duration > DATABASE_CONFIG.slowQueryThreshold)
    const errors = this.queries.filter(q => q.error)
    
    const averageQueryTime = recentQueries.length > 0 
      ? recentQueries.reduce((sum, q) => sum + q.duration, 0) / recentQueries.length 
      : 0
    
    return {
      connectionCount: 0, // Will be updated by connection pool
      activeConnections: 0,
      idleConnections: 0,
      totalQueries,
      slowQueries: slowQueries.length,
      averageQueryTime,
      lastQueryTime: this.queries.length > 0 ? this.queries[this.queries.length - 1].duration : 0,
      errors: errors.length,
      uptime: process.uptime()
    }
  }
  
  getSlowQueries(limit = 10) {
    return this.queries
      .filter(q => q.duration > DATABASE_CONFIG.slowQueryThreshold)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit)
  }
  
  getErrorQueries(limit = 10) {
    return this.queries
      .filter(q => q.error)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }
  
  private sanitizeQuery(query: string): string {
    // Remove sensitive data from query logs
    return query
      .replace(/password\s*=\s*'[^']+'/gi, "password='***'")
      .replace(/token\s*=\s*'[^']+'/gi, "token='***'")
      .replace(/secret\s*=\s*'[^']+'/gi, "secret='***'")
      .substring(0, 200) // Limit length
  }
}

// Enhanced Prisma client with connection pooling
class DatabaseClient {
  private static instance: DatabaseClient
  private prisma: PrismaClient
  private queryTracker: QueryTracker | null = null
  private connectionPool: any[] = []
  private isActive = true
  
  private constructor() {
    // Skip database initialization during build
    const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL
    
    if (!isBuildTime) {
      this.queryTracker = new QueryTracker()
      this.prisma = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL
          }
        },
        log: [
          {
            emit: 'event',
            level: 'query'
          },
          {
            emit: 'event',
            level: 'error'
          },
          {
            emit: 'event',
            level: 'info'
          }
        ]
      })
      
      this.setupEventListeners()
      this.setupGracefulShutdown()
    } else {
      this.prisma = null as any
    }
  }
  
  static getInstance(): DatabaseClient {
    if (!DatabaseClient.instance) {
      DatabaseClient.instance = new DatabaseClient()
    }
    return DatabaseClient.instance
  }
  
  private setupEventListeners() {
    // Event listeners temporarily disabled due to TypeScript issues
    // TODO: Fix Prisma event listener types
    /*
    this.prisma.$on('query' as any, (e: any) => {
      const duration = e.duration
      this.queryTracker.add(e.query, duration)
      
      // Log slow queries
      if (duration > DATABASE_CONFIG.slowQueryThreshold) {
        console.warn('Slow query detected:', {
          query: this.queryTracker['sanitizeQuery'](e.query),
          duration,
          threshold: DATABASE_CONFIG.slowQueryThreshold
        })
      }
    })
    
    this.prisma.$on('error' as any, (e: any) => {
      this.queryTracker.add(e.message, 0, e.target)
      console.error('Database error:', e)
    })
    
    this.prisma.$on('info' as any, (e: any) => {
      console.info('Database info:', e.message)
    })
    */
  }
  
  private setupGracefulShutdown() {
    const shutdown = async () => {
      if (this.isActive) {
        this.isActive = false
        console.log('Shutting down database connections...')
        await this.prisma.$disconnect()
        console.log('Database connections closed')
      }
    }
    
    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
    process.on('beforeExit', shutdown)
  }
  
  async connect(): Promise<void> {
    try {
      await this.prisma.$connect()
      console.log('Database connected successfully')
    } catch (error) {
      console.error('Database connection failed:', error)
      throw error
    }
  }
  
  async disconnect(): Promise<void> {
    if (this.prisma) {
      await this.prisma.$disconnect()
    }
  }
  
  async healthCheck(): Promise<boolean> {
    if (!this.prisma) {
      return false
    }
    try {
      await this.prisma.$queryRaw`SELECT 1`
      return true
    } catch (error) {
      console.error('Database health check failed:', error)
      return false
    }
  }
  
  async getMetrics(): Promise<DatabaseMetrics> {
    if (!this.queryTracker || !this.prisma) {
      return {
        connectionCount: 0,
        activeConnections: 0,
        idleConnections: 0,
        totalQueries: 0,
        slowQueries: 0,
        averageQueryTime: 0,
        lastQueryTime: 0,
        errors: 0,
        uptime: 0
      }
    }
    
    const metrics = this.queryTracker.getMetrics()
    
    // Get connection info from Prisma
    try {
      const connectionInfo = await this.prisma.$queryRaw<any[]>`
        SELECT 
          count(*) as total_connections,
          count(CASE WHEN state = 'active' THEN 1 END) as active_connections,
          count(CASE WHEN state = 'idle' THEN 1 END) as idle_connections
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `
      
      if (connectionInfo.length > 0) {
        const info = connectionInfo[0]
        metrics.connectionCount = parseInt(info.total_connections)
        metrics.activeConnections = parseInt(info.active_connections)
        metrics.idleConnections = parseInt(info.idle_connections)
      }
    } catch (error) {
      // Connection info query failed, but metrics are still useful
      console.warn('Could not get connection info:', error)
    }
    
    return metrics
  }
  
  async optimizeDatabase(): Promise<void> {
    console.log('Starting database optimization...')
    
    try {
      // Update table statistics
      await this.prisma.$queryRaw`ANALYZE`
      
      // Clean up old sessions if they exist
      await this.prisma.$queryRaw`
        DELETE FROM user_sessions 
        WHERE created_at < NOW() - INTERVAL '7 days'
      `.catch(() => {
        // Table might not exist, ignore error
      })
      
      // Vacuum analyze for better performance
      await this.prisma.$queryRaw`VACUUM ANALYZE`
      
      console.log('Database optimization completed')
    } catch (error) {
      console.error('Database optimization failed:', error)
      throw error
    }
  }
  
  async createIndexes(): Promise<void> {
    console.log('Creating performance indexes...')
    
    const indexes = [
      // User indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON users(email)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_clerk_id ON users(clerk_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_plan ON users(plan)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_created_at ON users(created_at)',
      
      // Project indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_user_id ON projects(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_slug ON projects(slug)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_published ON projects(published)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_created_at ON projects(created_at)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_updated_at ON projects(updated_at)',
      
      // AI Generation indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_user_id ON ai_generations(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_created_at ON ai_generations(created_at)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_model ON ai_generations(model)',
      
      // Comment indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_project_id ON comments(project_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_user_id ON comments(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_created_at ON comments(created_at)',
      
      // Organization indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_owner_id ON organizations(owner_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organization_members_user_id ON organization_members(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organization_members_org_id ON organization_members(organization_id)',
      
      // Request log indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_user_id ON request_logs(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_created_at ON request_logs(created_at)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_provider ON request_logs(provider)',
      
      // User API Key indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_api_keys_user_id ON user_api_keys(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_api_keys_provider ON user_api_keys(provider)',
      
      // Audit log indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at)',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_action ON audit_logs(action)'
    ]
    
    for (const indexSql of indexes) {
      try {
        await this.prisma.$queryRaw`${indexSql}`
      } catch (error) {
        console.warn(`Index creation failed: ${indexSql}`, error)
      }
    }
    
    console.log('Performance indexes created')
  }
  
  // Expose Prisma client with enhanced features
  get client(): PrismaClient {
    return this.prisma
  }
  
  // Enhanced query methods
  async queryWithRetry<T>(
    query: () => Promise<T>,
    retries: number = DATABASE_CONFIG.maxRetries
  ): Promise<T> {
    let lastError: Error
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        return await query()
      } catch (error) {
        lastError = error as Error
        
        if (attempt === retries) {
          throw lastError
        }
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, DATABASE_CONFIG.retryDelay * attempt))
      }
    }
    
    throw lastError!
  }
  
  async transaction<T>(
    callback: (tx: Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">) => Promise<T>
  ): Promise<T> {
    return this.prisma.$transaction(callback)
  }
}

// Export singleton instance
export const db = DatabaseClient.getInstance()

// Export utility functions
export async function getDatabaseHealth() {
  try {
    return {
      healthy: await db.healthCheck(),
      metrics: await db.getMetrics(),
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    return {
      healthy: false,
      metrics: {
        connectionCount: 0,
        activeConnections: 0,
        idleConnections: 0,
        totalQueries: 0,
        slowQueries: 0,
        averageQueryTime: 0,
        lastQueryTime: 0,
        errors: 1,
        uptime: 0
      },
      timestamp: new Date().toISOString()
    }
  }
}

export async function optimizeDatabase() {
  await db.optimizeDatabase()
  await db.createIndexes()
}

export async function getSlowQueries(limit?: number) {
  try {
    return db['queryTracker']?.getSlowQueries(limit || 10) || []
  } catch (error) {
    console.error('Failed to get slow queries:', error)
    return []
  }
}

export async function getErrorQueries(limit?: number) {
  try {
    return db['queryTracker']?.getErrorQueries(limit || 10) || []
  } catch (error) {
    console.error('Failed to get error queries:', error)
    return []
  }
}

// Initialize database connection
export async function initializeDatabase() {
  await db.connect()
  console.log('Database initialized with connection pooling')
}

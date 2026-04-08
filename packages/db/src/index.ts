import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Enhanced database configuration with connection pooling
const databaseUrl = process.env.DATABASE_URL

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || 
                      process.env.DISABLE_DB === 'true' ||
                      (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL)

console.log('🔧 Database check:', { isBuildTime, NEXT_PHASE: process.env.NEXT_PHASE, DISABLE_DB: process.env.DISABLE_DB, NODE_ENV: process.env.NODE_ENV, DATABASE_URL: !!process.env.DATABASE_URL })

if (!databaseUrl && !isBuildTime) {
  throw new Error('DATABASE_URL is not set in environment variables')
}

// Force disable during build
if (isBuildTime) {
  console.log('🔧 Build mode detected - skipping database initialization')
  process.env.DATABASE_URL = 'disabled://build'
}

// Parse connection string to extract database name for logging
const dbName = databaseUrl ? databaseUrl.split('/').pop()?.split('?')[0] || 'unknown' : 'build-mode'

export const db = isBuildTime ? null as any : (globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl
    }
  },
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  // Connection pool configuration for production
  ...(process.env.NODE_ENV === 'production' && {
    // Note: Connection pooling is handled at database level
    // These settings are for client-side connection management
  })
}))

// Enhanced error handling and connection management
if (!isBuildTime) {
  db.$connect()
    .then(() => {
      console.log(`✅ Database connected successfully to ${dbName}`)
    })
    .catch((error: Error) => {
      console.error(`❌ Database connection failed to ${dbName}:`, error)
      process.exit(1)
    })
}

// Graceful shutdown
process.on('beforeExit', async () => {
  if (db) {
    await db.$disconnect()
    console.log('🔌 Database disconnected gracefully')
  }
})

process.on('SIGINT', async () => {
  await db.$disconnect()
  console.log('🔌 Database disconnected gracefully (SIGINT)')
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await db.$disconnect()
  console.log('🔌 Database disconnected gracefully (SIGTERM)')
  process.exit(0)
})

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}

export { PrismaClient }

// Database health check function
export async function checkDatabaseHealth() {
  if (!db) {
    return { status: 'unhealthy', error: 'Database not initialized', timestamp: new Date().toISOString() }
  }
  try {
    await db.$queryRaw`SELECT 1`
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (error) {
    return { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }
  }
}

// Database performance metrics
export async function getDatabaseMetrics() {
  if (!db) {
    return {
      error: 'Database not initialized',
      timestamp: new Date().toISOString()
    }
  }
  try {
    // Get connection pool metrics (PostgreSQL specific)
    const connectionStats = await db.$queryRaw`
      SELECT 
        count(*) as total_connections,
        count(*) FILTER (WHERE state = 'active') as active_connections,
        count(*) FILTER (WHERE state = 'idle') as idle_connections
      FROM pg_stat_activity 
      WHERE datname = current_database()
    ` as Array<{total_connections: bigint, active_connections: bigint, idle_connections: bigint}>

    // Get database size
    const dbSize = await db.$queryRaw`
      SELECT pg_size_pretty(pg_database_size(current_database())) as size
    ` as Array<{size: string}>

    // Get table statistics
    const tableStats = await db.$queryRaw`
      SELECT 
        schemaname,
        tablename,
        n_tup_ins as inserts,
        n_tup_upd as updates,
        n_tup_del as deletes,
        n_live_tup as live_tuples,
        n_dead_tup as dead_tuples
      FROM pg_stat_user_tables
      ORDER BY n_live_tup DESC
      LIMIT 10
    `

    return {
      connections: connectionStats[0] || { total_connections: 0, active_connections: 0, idle_connections: 0 },
      size: dbSize[0]?.size || 'Unknown',
      tables: tableStats,
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }
  }
}

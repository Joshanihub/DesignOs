// Supabase Framework ONLY - No direct database connections
// Using Supabase SSR framework for all database operations

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || 
                      process.env.DISABLE_DB === 'true' ||
                      (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SUPABASE_URL)

// Export Prisma client for legacy auth routes (will be deprecated)
import { PrismaClient } from '@prisma/client'

let prisma: PrismaClient

if (isBuildTime) {
  // During build time, export a mock client
  prisma = {} as PrismaClient
} else {
  // Initialize Prisma client for runtime
  try {
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      },
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
    })
  } catch (error) {
    console.error('Failed to initialize Prisma client:', error)
    prisma = {} as PrismaClient
  }
}

export const db = prisma

console.log('Supabase Framework check:', { 
  isBuildTime, 
  NEXT_PHASE: process.env.NEXT_PHASE, 
  DISABLE_DB: process.env.DISABLE_DB, 
  NODE_ENV: process.env.NODE_ENV, 
  SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL, 
  PUBLISHABLE_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
})

// Note: All database operations should use Supabase framework helpers:
// - Server: import { createClient } from '@/utils/supabase/server'
// - Client: import { createClient } from '@/utils/supabase/client'
// - Middleware: import { createClient } from '@/utils/supabase/middleware'

// Database health check function for Supabase
export async function checkDatabaseHealth() {
  try {
    const { createServerClient } = await import('@designos/supabase')
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const supabase = createServerClient(cookieStore)
    
    // Test connection with a simple query
    const { error } = await supabase.from('users').select('count').limit(1)
    
    if (error) {
      return { 
        status: 'unhealthy', 
        error: error.message,
        timestamp: new Date().toISOString()
      }
    }
    
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (error) {
    return { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }
  }
}

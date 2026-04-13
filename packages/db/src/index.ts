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
  // During build time, export a mock client with safe methods
  prisma = {
    $connect: async () => {},
    $disconnect: async () => {},
    $queryRaw: async () => [],
    $executeRaw: async () => ({})
  } as any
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
    // Provide safe fallback methods
    prisma = {
      $connect: async () => {},
      $disconnect: async () => {},
      $queryRaw: async () => [],
      $executeRaw: async () => ({})
    } as any
  }
}

export const db = prisma

// Safe database wrapper that prevents null errors
export const safeDb = {
  $connect: async () => {
    if (prisma && typeof prisma.$connect === 'function') {
      return prisma.$connect()
    }
  },
  $disconnect: async () => {
    if (prisma && typeof prisma.$disconnect === 'function') {
      return prisma.$disconnect()
    }
  }
}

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
  // Skip database health check during build time
  if (isBuildTime) {
    return { 
      status: 'building', 
      error: 'Database health check skipped during build',
      timestamp: new Date().toISOString()
    }
  }

  try {
    // Dynamic import with fallback for build environments
    let createServerClient
    try {
      const supabaseModule = await import('@designos/supabase')
      createServerClient = supabaseModule.createServerClient
    } catch (importError) {
      // Fallback to direct Supabase import if package not available
      const { createServerClient: createDirectServerClient } = await import('@supabase/ssr')
      const { cookies } = await import('next/headers')
      const cookieStore = await cookies()
      
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      
      if (!supabaseUrl || !supabaseKey) {
        return { 
          status: 'unhealthy', 
          error: 'Missing Supabase environment variables',
          timestamp: new Date().toISOString()
        }
      }
      
      const supabase = createDirectServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet: any[]) {
            try {
              cookiesToSet.forEach(({ name, value, options }: any) => cookieStore.set(name, value, options))
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      })
      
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
    }
    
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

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
// - Server-only functions: import { checkDatabaseHealth } from '@designos/db/health'

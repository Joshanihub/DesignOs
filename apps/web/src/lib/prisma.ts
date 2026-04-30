import { PrismaClient } from '@prisma/client'

/**
 * @deprecated THIS PRISMA CLIENT IS DEPRECATED.
 * All application code has been migrated to use the Supabase Framework (SDK).
 * Please use SupabaseDB from '@/lib/database/supabase-db' for all database operations.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | null | undefined
}

const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SUPABASE_URL)

// Use DATABASE_URL if available
const getDatabaseConnection = () => {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL
  }
  return undefined
}

let prismaInstance: PrismaClient | null = null

// Only keep for legacy migration support if absolutely necessary
export const prisma = isBuildTime ? null as any : (() => {
  if (!prismaInstance) {
    const url = getDatabaseConnection()
    if (!url) return null as any

    prismaInstance = new PrismaClient({
      datasources: { db: { url } },
      log: ['error'],
    })
    
    if (process.env.NODE_ENV !== 'production') {
      globalForPrisma.prisma = prismaInstance
    }
  }
  return prismaInstance
})()

if (process.env.NODE_ENV !== 'production' && !isBuildTime) {
  globalForPrisma.prisma = prismaInstance
}

console.warn('⚠️ [DEPRECATION] Prisma client is being initialized. Please use the Supabase SDK instead.')

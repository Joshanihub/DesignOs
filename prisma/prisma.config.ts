import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Use DATABASE_URL if available, otherwise construct it from components
const getDatabaseConnection = () => {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('DATABASE_URL or (NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) environment variables must be set')
  }
  
  // Extract project ID from Supabase URL
  const projectId = supabaseUrl.replace('https://', '').replace('.supabase.co', '')
  
  console.warn('[Prisma Config] Falling back to constructed DATABASE_URL. This may fail if serviceRoleKey is not the DB password.')
  
  // Construct database connection string using Supabase framework variables
  const databaseUrl = `postgresql://postgres.${projectId}:${serviceRoleKey}@aws-1-ap-south-1.pooler.supabase.com:6543/postgres`
  
  return databaseUrl
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      url: getDatabaseConnection(),
    },
  },
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma

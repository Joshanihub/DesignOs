import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Override connection string to use Supabase framework variables ONLY
const getSupabaseFrameworkConnection = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase framework variables (NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) must be set')
  }
  
  // Extract project ID from Supabase URL
  const projectId = supabaseUrl.replace('https://', '').replace('.supabase.co', '')
  
  // Construct DATABASE_URL from Supabase framework variables
  // This completely overrides any direct DATABASE_URL usage
  const databaseUrl = `postgresql://postgres.${projectId}:${serviceRoleKey}@aws-0-ap-south-1.pooler.supabase.co:6543/postgres`
  
  return databaseUrl
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      url: getSupabaseFrameworkConnection(),
    },
  },
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma

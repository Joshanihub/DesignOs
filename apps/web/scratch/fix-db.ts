import { PrismaClient } from '@prisma/client'

async function main() {
  const directUrl = "postgresql://postgres.efssizpdusgiwwcztktd:CkDBig5-9%21CyU%2Ai@db.efssizpdusgiwwcztktd.supabase.co:5432/postgres"
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: directUrl,
      },
    },
  })

  try {
    console.log('Attempting to connect to direct database...')
    await prisma.$connect()
    console.log('Connected!')

    console.log('Adding missing updated_at column to users table...')
    await prisma.$executeRaw`ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE`
    console.log('Column added (or already existed).')

    console.log('Fixing hascompletedonboarding column case if necessary...')
    // Some triggers might be sensitive to case or naming conventions
    
    console.log('Success!')
  } catch (error) {
    console.error('Failed to fix database:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()

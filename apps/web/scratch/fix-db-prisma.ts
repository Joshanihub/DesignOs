import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

async function main() {
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'FOUND' : 'MISSING')
  
  const prisma = new PrismaClient()

  try {
    console.log('Attempting to connect to database via Prisma...')
    await prisma.$connect()
    console.log('Connected!')

    console.log('Adding missing updated_at column to users table...')
    await prisma.$executeRawUnsafe('ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()')
    console.log('Column added successfully.')

    console.log('Success!')
  } catch (error) {
    console.error('Failed to fix database:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()

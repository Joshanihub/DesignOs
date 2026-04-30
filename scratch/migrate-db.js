const { PrismaClient } = require('@prisma/client')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config({ path: path.resolve(__dirname, '../apps/web/.env.local') })

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
})

async function main() {
  try {
    console.log('Adding missing columns to projects table...')
    
    // Add columns one by one
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES folders(id) ON DELETE SET NULL`)
      console.log('Added folder_id')
    } catch (e) { console.log('folder_id already exists or failed:', e.message) }

    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_starred BOOLEAN DEFAULT false`)
      console.log('Added is_starred')
    } catch (e) { console.log('is_starred already exists or failed:', e.message) }

    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false`)
      console.log('Added is_archived')
    } catch (e) { console.log('is_archived already exists or failed:', e.message) }

    console.log('Migration complete!')
  } catch (error) {
    console.error('Migration failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()

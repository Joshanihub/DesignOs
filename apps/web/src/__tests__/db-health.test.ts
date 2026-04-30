import { describe, it, expect } from 'vitest'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

describe('Database Cognitive Architecture Health Check', () => {
  // Test 1: Verify Prisma Client has the new models
  it('should have cognitive architecture models defined in Prisma client', () => {
    expect(prisma.recallMemory).toBeDefined()
    expect(prisma.archivalMemory).toBeDefined()
    expect(prisma.reasoningMemory).toBeDefined()
    expect(prisma.agentTask).toBeDefined()
    expect(prisma.agentTaskStep).toBeDefined()
    expect(prisma.evaluationResult).toBeDefined()
    expect(prisma.promptVersion).toBeDefined()
  })

  // Test 2: (Skip by default, requires DB connection)
  // This test checks if pgvector and tables exist in the actual DB
  it.skip('should verify tables exist in database (requires connection)', async () => {
    try {
      // Check for recall_memory table
      await prisma.$queryRaw`SELECT 1 FROM recall_memory LIMIT 1`
      
      // Check for pgvector extension
      const extensions: any[] = await prisma.$queryRaw`SELECT extname FROM pg_extension WHERE extname = 'vector'`
      expect(extensions.length).toBeGreaterThan(0)
      
      console.log('✅ Database cognitive tables and pgvector verified successfully')
    } catch (error) {
      console.error('❌ Database verification failed. Ensure you have run: supabase db push')
      throw error
    }
  })
})

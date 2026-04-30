import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log("🚀 Running manual migration for langgraph_checkpoints...");
  
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });

  const sql = `
    CREATE TABLE IF NOT EXISTS langgraph_checkpoints (
        thread_id TEXT NOT NULL,
        checkpoint_id TEXT NOT NULL,
        parent_checkpoint_id TEXT,
        checkpoint JSONB NOT NULL,
        metadata JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT now(),
        PRIMARY KEY (thread_id, checkpoint_id)
    );

    CREATE INDEX IF NOT EXISTS idx_langgraph_checkpoints_thread_id 
    ON langgraph_checkpoints (thread_id, created_at DESC);
  `;

  try {
    // Use raw query for multi-statement execution
    await (prisma as any).$executeRawUnsafe(sql);
    console.log("✅ langgraph_checkpoints table created successfully!");
  } catch (error) {
    console.error("❌ Failed to create table:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

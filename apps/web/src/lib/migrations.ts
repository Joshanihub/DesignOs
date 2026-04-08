/**
 * DATABASE MIGRATION SYSTEM
 * 
 * Provides database migration management with rollback capabilities,
 * seeding, and performance optimization features.
 */

import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'
import * as fs from 'fs'
import * as path from 'path'

// Migration interface
interface Migration {
  id: string
  name: string
  filename: string
  applied_at?: Date
  checksum: string
}

// Migration result interface
interface MigrationResult {
  success: boolean
  migration: string
  error?: string
  duration: number
}

// Migration manager class
export class MigrationManager {
  private prisma: PrismaClient
  private migrationsDir: string
  private seedsDir: string

  constructor(prisma: PrismaClient, migrationsDir: string = './migrations', seedsDir: string = './seeds') {
    this.prisma = prisma
    this.migrationsDir = migrationsDir
    this.seedsDir = seedsDir
  }

  // Initialize migration table
  private async initializeMigrationTable(): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS _migrations (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          filename VARCHAR(255) NOT NULL,
          checksum VARCHAR(64) NOT NULL,
          applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `
    } catch (error) {
      console.error('Failed to initialize migration table:', error)
      throw error
    }
  }

  // Get applied migrations
  private async getAppliedMigrations(): Promise<Migration[]> {
    try {
      const result = await this.prisma.$queryRaw<Migration[]>`
        SELECT id, name, filename, applied_at, checksum FROM _migrations ORDER BY applied_at
      `
      return result
    } catch (error) {
      // Table might not exist yet
      return []
    }
  }

  // Get pending migrations
  private async getPendingMigrations(): Promise<Migration[]> {
    const applied = await this.getAppliedMigrations()
    const appliedIds = new Set(applied.map(m => m.id))

    // Read migration files
    const migrationFiles = fs.readdirSync(this.migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort() // Ensure consistent order

    const pending: Migration[] = []

    for (const file of migrationFiles) {
      const content = fs.readFileSync(path.join(this.migrationsDir, file), 'utf8')
      const id = file.replace('.sql', '')
      const name = this.extractMigrationName(content)
      const checksum = this.calculateChecksum(content)

      if (!appliedIds.has(id)) {
        pending.push({
          id,
          name,
          filename: file,
          checksum
        })
      }
    }

    return pending
  }

  // Extract migration name from file content
  private extractMigrationName(content: string): string {
    const match = content.match(/--\s*Migration:\s*(.+)/)
    return match ? match[1].trim() : 'Unnamed migration'
  }

  // Calculate checksum for migration file
  private calculateChecksum(content: string): string {
    const crypto = require('crypto')
    return crypto.createHash('sha256').update(content).digest('hex')
  }

  // Apply single migration
  private async applyMigration(migration: Migration): Promise<MigrationResult> {
    const startTime = Date.now()

    try {
      const filePath = path.join(this.migrationsDir, migration.filename)
      const content = fs.readFileSync(filePath, 'utf8')

      // Start transaction
      await this.prisma.$transaction(async (tx) => {
        // Execute migration SQL
        await tx.$executeRawUnsafe(content)

        // Record migration
        await tx.$executeRaw`
          INSERT INTO _migrations (id, name, filename, checksum) 
          VALUES (${migration.id}, ${migration.name}, ${migration.filename}, ${migration.checksum})
        `
      })

      console.log(`✅ Applied migration: ${migration.name}`)
      return {
        success: true,
        migration: migration.name,
        duration: Date.now() - startTime
      }
    } catch (error) {
      console.error(`❌ Failed to apply migration: ${migration.name}`, error)
      return {
        success: false,
        migration: migration.name,
        error: (error as Error).message,
        duration: Date.now() - startTime
      }
    }
  }

  // Rollback single migration
  private async rollbackMigration(migration: Migration): Promise<MigrationResult> {
    const startTime = Date.now()

    try {
      const rollbackFile = path.join(this.migrationsDir, 'rollback', migration.filename)
      
      if (!fs.existsSync(rollbackFile)) {
        throw new Error(`Rollback file not found: ${rollbackFile}`)
      }

      const content = fs.readFileSync(rollbackFile, 'utf8')

      // Start transaction
      await this.prisma.$transaction(async (tx) => {
        // Execute rollback SQL
        await tx.$executeRawUnsafe(content)

        // Remove migration record
        await tx.$executeRaw`DELETE FROM _migrations WHERE id = ${migration.id}`
      })

      console.log(`✅ Rolled back migration: ${migration.name}`)
      return {
        success: true,
        migration: migration.name,
        duration: Date.now() - startTime
      }
    } catch (error) {
      console.error(`❌ Failed to rollback migration: ${migration.name}`, error)
      return {
        success: false,
        migration: migration.name,
        error: (error as Error).message,
        duration: Date.now() - startTime
      }
    }
  }

  // Run all pending migrations
  async runMigrations(): Promise<MigrationResult[]> {
    console.log('🔄 Running database migrations...')
    
    await this.initializeMigrationTable()
    const pending = await this.getPendingMigrations()

    if (pending.length === 0) {
      console.log('✅ No pending migrations')
      return []
    }

    const results: MigrationResult[] = []

    for (const migration of pending) {
      const result = await this.applyMigration(migration)
      results.push(result)

      if (!result.success) {
        console.error('❌ Migration failed, stopping')
        break
      }
    }

    console.log(`📊 Migration results: ${results.filter(r => r.success).length}/${results.length} successful`)
    return results
  }

  // Rollback last migration
  async rollbackLastMigration(): Promise<MigrationResult> {
    console.log('⏪ Rolling back last migration...')
    
    await this.initializeMigrationTable()
    const applied = await this.getAppliedMigrations()

    if (applied.length === 0) {
      throw new Error('No migrations to rollback')
    }

    const lastMigration = applied[applied.length - 1]
    return await this.rollbackMigration(lastMigration)
  }

  // Get migration status
  async getStatus(): Promise<{
    applied: Migration[]
    pending: Migration[]
    total: number
  }> {
    await this.initializeMigrationTable()
    
    const applied = await this.getAppliedMigrations()
    const pending = await this.getPendingMigrations()

    return {
      applied,
      pending,
      total: applied.length + pending.length
    }
  }

  // Create new migration file
  createMigration(name: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `${timestamp}_${name.replace(/\s+/g, '_').toLowerCase()}.sql`
    const filePath = path.join(this.migrationsDir, filename)

    const template = `-- Migration: ${name}
-- Created: ${new Date().toISOString()}
-- Description: Add your migration description here

-- Add your SQL here
-- Example:
-- CREATE TABLE example_table (
--   id SERIAL PRIMARY KEY,
--   name VARCHAR(255) NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
`

    fs.writeFileSync(filePath, template)
    console.log(`📝 Created migration: ${filename}`)
    return filename
  }

  // Seed database
  async seed(environment: 'development' | 'production' = 'development'): Promise<void> {
    console.log(`🌱 Seeding database for ${environment} environment...`)

    const seedFile = path.join(this.seedsDir, `${environment}.sql`)
    
    if (!fs.existsSync(seedFile)) {
      console.log(`⚠️ No seed file found for ${environment} environment`)
      return
    }

    try {
      const content = fs.readFileSync(seedFile, 'utf8')
      await this.prisma.$executeRawUnsafe(content)
      console.log(`✅ Database seeded for ${environment}`)
    } catch (error) {
      console.error(`❌ Failed to seed database:`, error)
      throw error
    }
  }

  // Reset database (development only)
  async resetDatabase(): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Database reset is not allowed in production')
    }

    console.log('🔄 Resetting database...')

    try {
      // Drop all tables
      await this.prisma.$executeRaw`
        DROP SCHEMA public CASCADE;
        CREATE SCHEMA public;
      `

      // Re-run Prisma migrations
      execSync('npx prisma migrate reset --force --skip-seed', { stdio: 'inherit' })

      console.log('✅ Database reset complete')
    } catch (error) {
      console.error('❌ Failed to reset database:', error)
      throw error
    }
  }
}

// CLI commands
export class MigrationCLI {
  private manager: MigrationManager

  constructor(prisma: PrismaClient) {
    this.manager = new MigrationManager(prisma)
  }

  async runCommand(command: string, ...args: string[]): Promise<void> {
    switch (command) {
      case 'migrate':
        await this.manager.runMigrations()
        break

      case 'rollback':
        await this.manager.rollbackLastMigration()
        break

      case 'status':
        await this.showStatus()
        break

      case 'create':
        if (args.length === 0) {
          console.error('❌ Migration name required')
          return
        }
        this.manager.createMigration(args.join(' '))
        break

      case 'seed':
        const environment = args[0] as 'development' | 'production' || 'development'
        await this.manager.seed(environment)
        break

      case 'reset':
        await this.manager.resetDatabase()
        break

      default:
        console.log('Available commands:')
        console.log('  migrate     - Run pending migrations')
        console.log('  rollback    - Rollback last migration')
        console.log('  status      - Show migration status')
        console.log('  create <name> - Create new migration')
        console.log('  seed [env]  - Seed database (development|production)')
        console.log('  reset       - Reset database (development only)')
    }
  }

  private async showStatus(): Promise<void> {
    const status = await this.manager.getStatus()
    
    console.log('📊 Migration Status:')
    console.log(`  Applied: ${status.applied.length}`)
    console.log(`  Pending: ${status.pending.length}`)
    console.log(`  Total: ${status.total}`)
    
    if (status.applied.length > 0) {
      console.log('\n✅ Applied Migrations:')
      status.applied.forEach(m => {
        console.log(`  - ${m.name} (${m.applied_at?.toISOString()})`)
      })
    }
    
    if (status.pending.length > 0) {
      console.log('\n⏳ Pending Migrations:')
      status.pending.forEach(m => {
        console.log(`  - ${m.name}`)
      })
    }
  }
}

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL

// Export singleton instance with lazy initialization
export const migrations = new MigrationManager(
  isBuildTime ? null as any : new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })
)

// Export CLI for command line usage
export const migrationCLI = new MigrationCLI(
  isBuildTime ? null as any : new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })
)

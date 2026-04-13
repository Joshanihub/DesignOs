#!/usr/bin/env tsx

/**
 * DesignOS Migration Generator
 * Creates new SQL migration files with proper naming and structure
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { format } from 'date-fns'

interface MigrationOptions {
  name: string
  description?: string
  author?: string
  tables?: string[]
  operations?: ('CREATE' | 'ALTER' | 'DROP' | 'INSERT' | 'UPDATE' | 'DELETE')[]
}

class MigrationGenerator {
  private migrationsDir: string
  private template: string

  constructor() {
    this.migrationsDir = join(process.cwd(), 'prisma', 'migrations')
    this.template = this.getMigrationTemplate()
    
    // Ensure migrations directory exists
    if (!existsSync(this.migrationsDir)) {
      mkdirSync(this.migrationsDir, { recursive: true })
    }
  }

  private getMigrationTemplate(): string {
    return `-- Migration: {MIGRATION_NAME}
-- Description: {DESCRIPTION}
-- Author: {AUTHOR}
-- Created: {CREATED_AT}
-- Dependencies: {DEPENDENCIES}

-- Migration Notes:
-- {NOTES}

-- BEGIN MIGRATION

-- Add your SQL statements here

-- END MIGRATION

-- Migration completed successfully
SELECT 'Migration {MIGRATION_NAME} completed successfully' as status;
`
  }

  private getNextMigrationNumber(): string {
    const files = require('fs').readdirSync(this.migrationsDir)
      .filter((file: string) => file.endsWith('.sql'))
      .sort()
    
    if (files.length === 0) {
      return '001'
    }

    const lastFile = files[files.length - 1]
    const lastNumber = parseInt(lastFile.split('_')[0])
    
    return (lastNumber + 1).toString().padStart(3, '0')
  }

  private generateFileName(name: string, number: string): string {
    const sanitizedName = name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
    
    return `${number}_${sanitizedName}.sql`
  }

  private getDependencies(): string[] {
    // Read existing migrations to determine dependencies
    const files = require('fs').readdirSync(this.migrationsDir)
      .filter((file: string) => file.endsWith('.sql'))
      .sort()
    
    if (files.length === 0) {
      return []
    }

    // Return the last migration as dependency
    const lastFile = files[files.length - 1]
    return [lastFile.replace('.sql', '')]
  }

  private generateNotes(options: MigrationOptions): string {
    const notes: string[] = []
    
    if (options.tables && options.tables.length > 0) {
      notes.push(`Tables affected: ${options.tables.join(', ')}`)
    }
    
    if (options.operations && options.operations.length > 0) {
      notes.push(`Operations: ${options.operations.join(', ')}`)
    }
    
    if (options.description) {
      notes.push(`Purpose: ${options.description}`)
    }
    
    return notes.join('\n-- ') || 'No specific notes'
  }

  public createMigration(options: MigrationOptions): string {
    const migrationNumber = this.getNextMigrationNumber()
    const fileName = this.generateFileName(options.name, migrationNumber)
    const filePath = join(this.migrationsDir, fileName)
    
    // Check if file already exists
    if (existsSync(filePath)) {
      throw new Error(`Migration file already exists: ${fileName}`)
    }

    const dependencies = this.getDependencies()
    const notes = this.generateNotes(options)
    
    let migrationContent = this.template
      .replace(/{MIGRATION_NAME}/g, fileName.replace('.sql', ''))
      .replace(/{DESCRIPTION}/g, options.description || 'No description provided')
      .replace(/{AUTHOR}/g, options.author || process.env.USER || 'Unknown')
      .replace(/{CREATED_AT}/g, new Date().toISOString())
      .replace(/{DEPENDENCIES}/g, dependencies.join(', ') || 'None')
      .replace(/{NOTES}/g, notes)

    writeFileSync(filePath, migrationContent, 'utf8')
    
    console.log(`Migration created: ${fileName}`)
    console.log(`Path: ${filePath}`)
    console.log(`Dependencies: ${dependencies.join(', ') || 'None'}`)
    
    return filePath
  }

  public listMigrations(): void {
    const files = require('fs').readdirSync(this.migrationsDir)
      .filter((file: string) => file.endsWith('.sql'))
      .sort()
    
    console.log('Available migrations:')
    if (files.length === 0) {
      console.log('  No migrations found')
      return
    }
    
    files.forEach((file: string, index: number) => {
      console.log(`  ${index + 1}. ${file}`)
    })
  }

  public validateMigration(filePath: string): boolean {
    try {
      const content = require('fs').readFileSync(filePath, 'utf8')
      
      // Basic validation checks
      const requiredSections = ['BEGIN MIGRATION', 'END MIGRATION']
      for (const section of requiredSections) {
        if (!content.includes(section)) {
          console.error(`Missing required section: ${section}`)
          return false
        }
      }
      
      // Check for basic SQL syntax
      const sqlSection = content.split('-- BEGIN MIGRATION')[1]?.split('-- END MIGRATION')[0]
      if (!sqlSection || sqlSection.trim().length === 0) {
        console.error('No SQL statements found between BEGIN and END MIGRATION')
        return false
      }
      
      console.log('Migration validation passed')
      return true
    }
    catch (error) {
      console.error('Error validating migration:', error)
      return false
    }
  }
}

// CLI Interface
function main() {
  const args = process.argv.slice(2)
  const generator = new MigrationGenerator()
  
  if (args.length === 0) {
    console.log('DesignOS Migration Generator')
    console.log('')
    console.log('Usage:')
    console.log('  npm run migration:create <name> [options]')
    console.log('  npm run migration:list')
    console.log('  npm run migration:validate <file>')
    console.log('')
    console.log('Examples:')
    console.log('  npm run migration:create add_user_profiles --description "Add user profile table" --tables users --operations CREATE')
    console.log('  npm run migration:create update_project_schema --tables projects --operations ALTER')
    console.log('  npm run migration:list')
    console.log('')
    return
  }
  
  const command = args[0]
  
  switch (command) {
    case 'list':
      generator.listMigrations()
      break
      
    case 'validate':
      if (args.length < 2) {
        console.error('Please provide a migration file to validate')
        process.exit(1)
      }
      const isValid = generator.validateMigration(args[1])
      process.exit(isValid ? 0 : 1)
      break
      
    default:
      // Create migration
      const options: MigrationOptions = {
        name: command,
        description: '',
        author: process.env.USER || 'Unknown',
        tables: [],
        operations: []
      }
      
      // Parse additional options
      for (let i = 1; i < args.length; i++) {
        const arg = args[i]
        
        if (arg.startsWith('--description=')) {
          options.description = arg.substring(14).replace(/_/g, ' ')
        }
        else if (arg.startsWith('--author=')) {
          options.author = arg.substring(9)
        }
        else if (arg.startsWith('--tables=')) {
          options.tables = arg.substring(9).split(',')
        }
        else if (arg.startsWith('--operations=')) {
          options.operations = arg.substring(13).split(',') as any
        }
      }
      
      try {
        generator.createMigration(options)
      }
      catch (error) {
        console.error('Error creating migration:', error)
        process.exit(1)
      }
  }
}

// Export for programmatic use
export { MigrationGenerator, MigrationOptions }

// Run CLI if called directly
if (require.main === module) {
  main()
}

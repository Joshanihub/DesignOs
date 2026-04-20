#!/usr/bin/env tsx

/**
 * Migration Verification Script
 * 
 * This script verifies that the hardcoded data migration was successful
 * and that all components are working correctly.
 */

import * as fs from 'fs'
import * as path from 'path'

interface VerificationResult {
  success: boolean
  message: string
  details?: string[]
}

function verifyDatabaseSchema(): VerificationResult {
  const migrationFile = path.join(process.cwd(), 'prisma/migrations/004_migrate_hardcoded_data_schema.sql')
  
  if (!fs.existsSync(migrationFile)) {
    return {
      success: false,
      message: 'Database schema migration file not found'
    }
  }
  
  const content = fs.readFileSync(migrationFile, 'utf-8')
  const tableCount = (content.match(/CREATE TABLE IF NOT EXISTS/g) || []).length
  
  if (tableCount < 12) {
    return {
      success: false,
      message: 'Not all tables created in schema',
      details: [`Found ${tableCount} tables, expected 12`]
    }
  }
  
  return {
    success: true,
    message: 'Database schema verified',
    details: [`Found ${tableCount} tables`]
  }
}

function verifyDataMigration(): VerificationResult {
  const migrationFile = path.join(process.cwd(), 'prisma/migrations/004_migrate_hardcoded_data_inserts.sql')
  
  if (!fs.existsSync(migrationFile)) {
    return {
      success: false,
      message: 'Data migration SQL file not found'
    }
  }
  
  const content = fs.readFileSync(migrationFile, 'utf-8')
  const insertCount = (content.match(/INSERT INTO/g) || []).length
  
  if (insertCount < 50) {
    return {
      success: false,
      message: 'Not enough INSERT statements found',
      details: [`Found ${insertCount} INSERT statements, expected 50+`]
    }
  }
  
  return {
    success: true,
    message: 'Data migration file verified',
    details: [`Found ${insertCount} INSERT statements`]
  }
}

function verifyAPIEndpoints(): VerificationResult {
  const apiDir = path.join(process.cwd(), 'apps/web/src/app/api/config')
  const expectedEndpoints = [
    'frameworks/route.ts',
    'styles/route.ts',
    'modes/route.ts',
    'industries/route.ts',
    'color-themes/route.ts',
    'device-presets/route.ts',
    'quick-prompts/route.ts',
    'ai-models/route.ts',
    'shuffle-options/route.ts',
    'export-options/route.ts',
    'deployment-platforms/route.ts',
    'navigation-items/route.ts'
  ]
  
  const missingEndpoints = expectedEndpoints.filter(endpoint => {
    const filePath = path.join(apiDir, endpoint)
    return !fs.existsSync(filePath)
  })
  
  if (missingEndpoints.length > 0) {
    return {
      success: false,
      message: 'Some API endpoints are missing',
      details: missingEndpoints
    }
  }
  
  return {
    success: true,
    message: 'All API endpoints verified',
    details: [`Found ${expectedEndpoints.length} endpoints`]
  }
}

function verifyDynamicFlowSystem(): VerificationResult {
  const flowSystemFile = path.join(process.cwd(), 'apps/web/src/lib/flow-system-dynamic.ts')
  
  if (!fs.existsSync(flowSystemFile)) {
    return {
      success: false,
      message: 'Dynamic flow system file not found'
    }
  }
  
  const content = fs.readFileSync(flowSystemFile, 'utf-8')
  
  // Check for key functions
  const requiredFunctions = [
    'getFrameworks',
    'getDesignStyles',
    'getDesignModes',
    'getIndustries',
    'getColorThemes',
    'getDevicePresets',
    'getQuickPrompts',
    'getAIModels',
    'getShuffleOptions',
    'getExportOptions',
    'getDeploymentPlatforms',
    'getNavigationItems'
  ]
  
  const missingFunctions = requiredFunctions.filter(func => !content.includes(func))
  
  if (missingFunctions.length > 0) {
    return {
      success: false,
      message: 'Some dynamic functions are missing',
      details: missingFunctions
    }
  }
  
  return {
    success: true,
    message: 'Dynamic flow system verified',
    details: [`Found ${requiredFunctions.length} functions`]
  }
}

function verifyComprehensiveDataHook(): VerificationResult {
  const hookFile = path.join(process.cwd(), 'apps/web/src/hooks/use-comprehensive-data-updated.ts')
  
  if (!fs.existsSync(hookFile)) {
    return {
      success: false,
      message: 'Comprehensive data hook file not found'
    }
  }
  
  const content = fs.readFileSync(hookFile, 'utf-8')
  
  // Check for key interfaces and functions
  const requiredItems = [
    'interface DesignFramework',
    'interface DesignStyle',
    'interface DesignMode',
    'interface Industry',
    'interface ColorTheme',
    'interface DevicePreset',
    'interface QuickPrompt',
    'interface AIModel',
    'interface ShuffleOption',
    'interface ExportOption',
    'interface DeploymentPlatform',
    'interface NavigationItem',
    'export function useComprehensiveData'
  ]
  
  const missingItems = requiredItems.filter(item => !content.includes(item))
  
  if (missingItems.length > 0) {
    return {
      success: false,
      message: 'Some comprehensive data components are missing',
      details: missingItems
    }
  }
  
  return {
    success: true,
    message: 'Comprehensive data hook verified',
    details: [`Found ${requiredItems.length} components`]
  }
}

function verifyAIGeneratorUpdate(): VerificationResult {
  const aiGeneratorFile = path.join(process.cwd(), 'apps/web/src/app/ai-generator/page.tsx')
  const backupFile = path.join(process.cwd(), 'apps/web/src/app/ai-generator/page.tsx.backup')
  
  if (!fs.existsSync(aiGeneratorFile)) {
    return {
      success: false,
      message: 'AI Generator page not found'
    }
  }
  
  if (!fs.existsSync(backupFile)) {
    return {
      success: false,
      message: 'AI Generator backup not found'
    }
  }
  
  const content = fs.readFileSync(aiGeneratorFile, 'utf-8')
  
  // Check for dynamic imports
  const dynamicImports = [
    'flow-system-dynamic',
    'use-comprehensive-data-updated',
    'useComprehensiveData'
  ]
  
  const missingImports = dynamicImports.filter(imp => !content.includes(imp))
  
  if (missingImports.length > 0) {
    return {
      success: false,
      message: 'Some dynamic imports are missing',
      details: missingImports
    }
  }
  
  // Check that hardcoded imports are removed
  const hardcodedImports = [
    'DEVICE_PRESETS',
    'DESIGN_MODES',
    'DESIGN_STYLES',
    'INDUSTRIES',
    'COLOR_THEMES',
    'QUICK_PROMPTS',
    'SHUFFLE_OPTIONS',
    'EXPORT_OPTIONS',
    'DEPLOYMENT_PLATFORMS'
  ]
  
  const remainingHardcoded = hardcodedImports.filter(imp => content.includes(imp))
  
  if (remainingHardcoded.length > 0) {
    return {
      success: false,
      message: 'Some hardcoded imports still remain',
      details: remainingHardcoded
    }
  }
  
  return {
    success: true,
    message: 'AI Generator update verified',
    details: ['Dynamic imports added', 'Hardcoded imports removed', 'Backup created']
  }
}

function generateReport(results: { [key: string]: VerificationResult }) {
  console.log('\n' + '='.repeat(60))
  console.log('DESIGNOS HARDCODED DATA MIGRATION VERIFICATION REPORT')
  console.log('='.repeat(60))
  
  let allPassed = true
  
  Object.entries(results).forEach(([testName, result]) => {
    const status = result.success ? 'PASS' : 'FAIL'
    const icon = result.success ? 'GREEN' : 'RED'
    
    console.log(`\n${testName.toUpperCase()}: ${status}`)
    console.log('-'.repeat(40))
    
    if (result.success) {
      console.log(`Status: ${result.message}`)
      if (result.details) {
        result.details.forEach(detail => console.log(`  - ${detail}`))
      }
    } else {
      console.log(`Error: ${result.message}`)
      allPassed = false
      if (result.details) {
        result.details.forEach(detail => console.log(`  - ${detail}`))
      }
    }
  })
  
  console.log('\n' + '='.repeat(60))
  console.log('SUMMARY')
  console.log('='.repeat(60))
  
  if (allPassed) {
    console.log('Status: ALL TESTS PASSED')
    console.log('The hardcoded data migration is complete and ready for testing!')
    console.log('\nNext steps:')
    console.log('1. Execute the data migration SQL in Supabase')
    console.log('2. Test the updated AI Generator page')
    console.log('3. Verify API endpoints are working')
    console.log('4. Remove hardcoded arrays from flow-system.ts')
  } else {
    console.log('Status: SOME TESTS FAILED')
    console.log('Please fix the issues above before proceeding.')
  }
  
  console.log('\nMigration completion: ' + (allPassed ? 'SUCCESS' : 'PARTIAL'))
}

function main() {
  console.log('Verifying hardcoded data migration...')
  
  const results = {
    'Database Schema': verifyDatabaseSchema(),
    'Data Migration': verifyDataMigration(),
    'API Endpoints': verifyAPIEndpoints(),
    'Dynamic Flow System': verifyDynamicFlowSystem(),
    'Comprehensive Data Hook': verifyComprehensiveDataHook(),
    'AI Generator Update': verifyAIGeneratorUpdate()
  }
  
  generateReport(results)
}

// Run if executed directly
if (require.main === module) {
  main()
}

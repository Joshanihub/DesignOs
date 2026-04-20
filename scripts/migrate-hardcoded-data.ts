#!/usr/bin/env tsx

/**
 * Migration Script: Move All Hardcoded Data to Database
 * 
 * This script migrates all hardcoded arrays from flow-system.ts to the database
 * ensuring DesignOS becomes truly data-driven.
 */

import { createAdminClient } from '@designos/db'
import { 
  DESIGN_FRAMEWORKS, 
  DESIGN_STYLES, 
  DESIGN_MODES, 
  INDUSTRIES, 
  COLOR_THEMES, 
  DEVICE_PRESETS, 
  QUICK_PROMPTS, 
  REPLICATE_MODELS, 
  SHUFFLE_OPTIONS, 
  EXPORT_OPTIONS, 
  DEPLOYMENT_PLATFORMS, 
  NAVIGATION_ITEMS 
} from '../apps/web/src/lib/flow-system'

const supabase = createAdminClient()

interface MigrationResult {
  table: string
  success: boolean
  recordsMigrated: number
  error?: string
}

async function migrateDesignFrameworks(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, framework] of DESIGN_FRAMEWORKS.entries()) {
      const { error } = await supabase
        .from('design_frameworks')
        .upsert({
          value: framework.value,
          label: framework.label,
          description: framework.description,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'value'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'design_frameworks', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'design_frameworks', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateDesignStyles(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, style] of DESIGN_STYLES.entries()) {
      const { error } = await supabase
        .from('design_styles')
        .upsert({
          value: style.value,
          label: style.label,
          description: style.description,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'value'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'design_styles', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'design_styles', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateDesignModes(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, mode] of DESIGN_MODES.entries()) {
      const { error } = await supabase
        .from('design_modes')
        .upsert({
          value: mode.value,
          label: mode.label,
          description: mode.description,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'value'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'design_modes', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'design_modes', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateIndustries(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, industry] of INDUSTRIES.entries()) {
      const { error } = await supabase
        .from('industries')
        .upsert({
          value: industry.value,
          label: industry.label,
          description: industry.description || '',
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'value'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'industries', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'industries', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateColorThemes(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, theme] of COLOR_THEMES.entries()) {
      const { error } = await supabase
        .from('color_themes')
        .upsert({
          value: theme.value,
          label: theme.label,
          description: theme.description,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'value'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'color_themes', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'color_themes', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateDevicePresets(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, preset] of DEVICE_PRESETS.entries()) {
      const { error } = await supabase
        .from('device_presets')
        .upsert({
          name: preset.name,
          width: preset.width,
          height: preset.height,
          scale: preset.scale,
          category: preset.category,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'name'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'device_presets', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'device_presets', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateQuickPrompts(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, prompt] of QUICK_PROMPTS.entries()) {
      const { error } = await supabase
        .from('quick_prompts')
        .upsert({
          prompt: prompt,
          category: 'general',
          sort_order: index,
          is_active: true
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'quick_prompts', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'quick_prompts', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateAIModels(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, model] of REPLICATE_MODELS.entries()) {
      const { error } = await supabase
        .from('ai_models')
        .upsert({
          model_id: model.id,
          name: model.name,
          provider: model.provider,
          description: model.description,
          category: model.category,
          features: model.features,
          default_inputs: model.defaultInputs,
          pricing: model.pricing,
          tags: model.tags,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'model_id'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'ai_models', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'ai_models', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateShuffleOptions(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, option] of SHUFFLE_OPTIONS.entries()) {
      const { error } = await supabase
        .from('shuffle_options')
        .upsert({
          option_id: option.id,
          label: option.label,
          description: option.description,
          icon: option.icon,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'option_id'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'shuffle_options', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'shuffle_options', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateExportOptions(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, option] of EXPORT_OPTIONS.entries()) {
      const { error } = await supabase
        .from('export_options')
        .upsert({
          option_id: option.id,
          label: option.label,
          description: option.description,
          extension: option.extension,
          mime_type: option.mimeType,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'option_id'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'export_options', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'export_options', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateDeploymentPlatforms(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [platformId, platform] of Object.entries(DEPLOYMENT_PLATFORMS)) {
      const { error } = await supabase
        .from('deployment_platforms')
        .upsert({
          platform_id: platformId,
          name: platform.name,
          url: platform.url,
          description: platform.description,
          sort_order: migrated,
          is_active: true
        }, {
          onConflict: 'platform_id'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'deployment_platforms', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'deployment_platforms', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function migrateNavigationItems(): Promise<MigrationResult> {
  try {
    let migrated = 0
    
    for (const [index, item] of NAVIGATION_ITEMS.entries()) {
      const { error } = await supabase
        .from('navigation_items')
        .upsert({
          item_id: item.id,
          label: item.label,
          href: item.href,
          icon: item.icon,
          requires_auth: item.requiresAuth || false,
          requires_onboarding: item.requiresOnboarding || false,
          min_role: item.minRole || 'free',
          external: item.external || false,
          sort_order: index,
          is_active: true
        }, {
          onConflict: 'item_id'
        })
      
      if (error) throw error
      migrated++
    }
    
    return { table: 'navigation_items', success: true, recordsMigrated: migrated }
  } catch (error) {
    return { 
      table: 'navigation_items', 
      success: false, 
      recordsMigrated: 0, 
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

async function runMigration(): Promise<void> {
  console.log('Starting hardcoded data migration...')
  console.log('=====================================')
  
  const migrations = [
    migrateDesignFrameworks(),
    migrateDesignStyles(),
    migrateDesignModes(),
    migrateIndustries(),
    migrateColorThemes(),
    migrateDevicePresets(),
    migrateQuickPrompts(),
    migrateAIModels(),
    migrateShuffleOptions(),
    migrateExportOptions(),
    migrateDeploymentPlatforms(),
    migrateNavigationItems()
  ]
  
  const results = await Promise.all(migrations)
  
  console.log('\nMigration Results:')
  console.log('==================')
  
  let totalSuccess = 0
  let totalFailed = 0
  let totalRecords = 0
  
  for (const result of results) {
    if (result.success) {
      console.log(`\u2705 ${result.table}: ${result.recordsMigrated} records migrated`)
      totalSuccess++
      totalRecords += result.recordsMigrated
    } else {
      console.log(`\u274c ${result.table}: ${result.error}`)
      totalFailed++
    }
  }
  
  console.log('\nSummary:')
  console.log('========')
  console.log(`Successful migrations: ${totalSuccess}/${results.length}`)
  console.log(`Failed migrations: ${totalFailed}/${results.length}`)
  console.log(`Total records migrated: ${totalRecords}`)
  
  if (totalFailed > 0) {
    console.log('\n\u274c Migration completed with errors')
    process.exit(1)
  } else {
    console.log('\u2705 Migration completed successfully')
    console.log('\nNext steps:')
    console.log('1. Update flow-system.ts to use database calls')
    console.log('2. Update AI Generator page to use dynamic data')
    console.log('3. Remove hardcoded arrays from codebase')
    console.log('4. Test all affected pages')
  }
}

// Run the migration
runMigration().catch(console.error)

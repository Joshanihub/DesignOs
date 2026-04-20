#!/usr/bin/env tsx

/**
 * Update AI Generator Page to Use Dynamic Data
 * 
 * This script updates the AI Generator page to use the new dynamic data system
 * instead of hardcoded arrays.
 */

import * as fs from 'fs'
import * as path from 'path'

function updateAIGeneratorPage() {
  const aiGeneratorPath = path.join(process.cwd(), 'apps/web/src/app/ai-generator/page.tsx')
  
  if (!fs.existsSync(aiGeneratorPath)) {
    console.error('AI Generator page not found:', aiGeneratorPath)
    return
  }
  
  try {
    let content = fs.readFileSync(aiGeneratorPath, 'utf-8')
    
    // Update imports to use dynamic flow system
    content = content.replace(
      "import { useFlowManager } from '@/lib/flow-system'",
      "import { useFlowManager } from '@/lib/flow-system-dynamic'"
    )
    
    // Update imports to use comprehensive data
    content = content.replace(
      "import { useDataProvider } from '@/hooks/use-data-provider'",
      "import { useDataProvider } from '@/hooks/use-data-provider'\nimport { useComprehensiveData } from '@/hooks/use-comprehensive-data-updated'"
    )
    
    // Update hardcoded array imports
    content = content.replace(
      /DEVICE_PRESETS,\s*DESIGN_MODES,\s*DESIGN_STYLES,\s*INDUSTRIES,\s*COLOR_THEMES,\s*QUICK_PROMPTS,\s*SHUFFLE_OPTIONS,\s*EXPORT_OPTIONS,\s*DEPLOYMENT_PLATFORMS\s*}\s*from\s*'@\/lib\/flow-system'/,
      "// Using dynamic data from useComprehensiveData hook"
    )
    
    // Update state initialization to use dynamic data
    content = content.replace(
      /const \[quickPrompts, setQuickPrompts\] = useState<string[]>\(QUICK_PROMPTS\.slice\(0, 2\)\)/,
      "const [quickPrompts, setQuickPrompts] = useState<string[]>([])"
    )
    
    content = content.replace(
      /const \[shuffleOptions, setShuffleOptions\] = useState\(SHUFFLE_OPTIONS\)/,
      "const [shuffleOptions, setShuffleOptions] = useState([])"
    )
    
    content = content.replace(
      /const \[exportOptions, setExportOptions\] = useState\(EXPORT_OPTIONS\)/,
      "const [exportOptions, setExportOptions] = useState([])"
    )
    
    content = content.replace(
      /const \[deploymentPlatforms, setDeploymentPlatforms\] = useState\(DEPLOYMENT_PLATFORMS\)/,
      "const [deploymentPlatforms, setDeploymentPlatforms] = useState([])"
    )
    
    content = content.replace(
      /const \[currentDevice, setCurrentDevice\] = useState\(DEVICE_PRESETS\[0\]\)/,
      "const [currentDevice, setCurrentDevice] = useState(null)"
    )
    
    // Add comprehensive data hook usage
    const hookUsage = `
  // Comprehensive data hook
  const {
    designFrameworks,
    designStyles,
    designModes,
    industries,
    colorThemes,
    devicePresets,
    quickPrompts: dynamicQuickPrompts,
    shuffleOptions: dynamicShuffleOptions,
    exportOptions: dynamicExportOptions,
    deploymentPlatforms: dynamicDeploymentPlatforms,
    loading: configLoading
  } = useComprehensiveData()
  
  // Update state when dynamic data loads
  useEffect(() => {
    if (dynamicQuickPrompts.length > 0) {
      setQuickPrompts(dynamicQuickPrompts.slice(0, 2).map(p => p.prompt))
    }
    if (dynamicShuffleOptions.length > 0) {
      setShuffleOptions(dynamicShuffleOptions)
    }
    if (dynamicExportOptions.length > 0) {
      setExportOptions(dynamicExportOptions)
    }
    if (dynamicDeploymentPlatforms.length > 0) {
      setDeploymentPlatforms(dynamicDeploymentPlatforms)
    }
    if (devicePresets.length > 0 && !currentDevice) {
      setCurrentDevice(devicePresets[0])
    }
  }, [dynamicQuickPrompts, dynamicShuffleOptions, dynamicExportOptions, dynamicDeploymentPlatforms, devicePresets, currentDevice])
  
  // Set default values when data loads
  useEffect(() => {
    if (designFrameworks.length > 0 && !framework) {
      setFramework(designFrameworks[0].value)
    }
    if (designStyles.length > 0 && !style) {
      setStyle(designStyles[0].value)
    }
    if (designModes.length > 0 && !currentMode) {
      setCurrentMode(designModes[0].value)
    }
    if (industries.length > 0 && !industry) {
      setIndustry(industries[0].value)
    }
    if (colorThemes.length > 0 && !colorTheme) {
      setColorTheme(colorThemes[0].value)
    }
  }, [designFrameworks, designStyles, designModes, industries, colorThemes, framework, style, currentMode, industry, colorTheme])
`
    
    // Find the position to insert the hook usage (after existing hooks)
    const lines = content.split('\n')
    const insertIndex = lines.findIndex(line => line.includes('const iframeRef = useRef<HTMLIFrameElement>(null)'))
    
    if (insertIndex !== -1) {
      lines.splice(insertIndex, 0, hookUsage)
      content = lines.join('\n')
    }
    
    // Update hardcoded DESIGN_STYLES usage
    content = content.replace(
      /{DESIGN_STYLES\.slice\(0, 6\)\.map\(\(style\) => \(/,
      "{designStyles.slice(0, 6).map((style) => ("
    )
    
    fs.writeFileSync(aiGeneratorPath, content)
    console.log('Updated AI Generator page to use dynamic data')
    
  } catch (error) {
    console.error('Failed to update AI Generator page:', error)
  }
}

function createBackup() {
  const aiGeneratorPath = path.join(process.cwd(), 'apps/web/src/app/ai-generator/page.tsx')
  const backupPath = path.join(process.cwd(), 'apps/web/src/app/ai-generator/page.tsx.backup')
  
  if (fs.existsSync(aiGeneratorPath)) {
    fs.copyFileSync(aiGeneratorPath, backupPath)
    console.log('Created backup:', backupPath)
  }
}

function main() {
  console.log('Updating AI Generator page to use dynamic data...')
  
  // Create backup first
  createBackup()
  
  // Update the page
  updateAIGeneratorPage()
  
  console.log('\nNext steps:')
  console.log('1. Test the updated AI Generator page')
  console.log('2. Verify all dynamic data loads correctly')
  console.log('3. Update other pages using hardcoded data')
  console.log('4. Remove hardcoded arrays from flow-system.ts')
  console.log('\nBackup created: apps/web/src/app/ai-generator/page.tsx.backup')
}

// Run if executed directly
if (require.main === module) {
  main()
}

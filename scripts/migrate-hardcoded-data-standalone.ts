#!/usr/bin/env tsx

/**
 * Standalone Hardcoded Data Migration Script
 * 
 * This script migrates all hardcoded arrays to the database without dependencies
 * on the complex app structure.
 */

// Hardcoded data from flow-system.ts
const DESIGN_FRAMEWORKS = [
  { value: 'html', label: 'HTML', description: 'Pure HTML with inline styles' },
  { value: 'react', label: 'React', description: 'React components with JSX' },
  { value: 'nextjs', label: 'Next.js', description: 'Next.js with SSR/SSG' },
  { value: 'vue', label: 'Vue', description: 'Vue.js components' },
  { value: 'angular', label: 'Angular', description: 'Angular components' },
  { value: 'svelte', label: 'Svelte', description: 'Svelte components' }
]

const DESIGN_STYLES = [
  { value: 'modern', label: 'Modern', description: 'Clean and contemporary' },
  { value: 'minimal', label: 'Minimal', description: 'Simple and focused' },
  { value: 'bold', label: 'Bold', description: 'Strong and impactful' },
  { value: 'elegant', label: 'Elegant', description: 'Sophisticated and refined' },
  { value: 'glassmorphism', label: 'Glassmorphism', description: 'Frosted glass effects' },
  { value: 'dark-luxury', label: 'Dark Luxury', description: 'Premium dark theme' },
  { value: 'neon-brutalist', label: 'Neon Brutalist', description: 'Bold neon colors' },
  { value: 'soft-organic', label: 'Soft Organic', description: 'Natural and flowing' },
  { value: 'tech-minimal', label: 'Tech Minimal', description: 'Clean tech aesthetic' },
  { value: 'aurora', label: 'Aurora', description: 'Northern lights effects' },
  { value: 'editorial', label: 'Editorial', description: 'Magazine-style layout' },
  { value: '3d-depth', label: '3D Depth', description: 'Three-dimensional effects' },
  { value: 'retro-future', label: 'Retro Future', description: 'Vintage futurism' },
  { value: 'bento-grid', label: 'Bento Grid', description: 'Grid-based layout' }
]

const DESIGN_MODES = [
  { value: 'landing-page', label: 'Landing Page', description: 'Marketing landing page' },
  { value: 'dashboard', label: 'Dashboard', description: 'Analytics dashboard' },
  { value: 'portfolio', label: 'Portfolio', description: 'Personal portfolio' },
  { value: 'mobile-app', label: 'Mobile App UI', description: 'Mobile application interface' },
  { value: 'component-library', label: 'Component Library', description: 'Reusable components' },
  { value: 'marketing-site', label: 'Marketing Site', description: 'Full marketing website' },
  { value: 'ecommerce', label: 'E-commerce', description: 'Online store' },
  { value: 'blog', label: 'Blog', description: 'Blog or publication' },
  { value: 'saas', label: 'SaaS', description: 'Software as a service' }
]

const INDUSTRIES = [
  { value: 'any', label: 'Any Industry', description: '' },
  { value: 'saas', label: 'SaaS', description: '' },
  { value: 'ecommerce', label: 'E-commerce', description: '' },
  { value: 'portfolio', label: 'Portfolio', description: '' },
  { value: 'blog', label: 'Blog', description: '' },
  { value: 'landing', label: 'Landing Page', description: '' },
  { value: 'dashboard', label: 'Dashboard', description: '' },
  { value: 'mobile-app', label: 'Mobile App', description: '' },
  { value: 'agency', label: 'Agency', description: '' },
  { value: 'startup', label: 'Startup', description: '' },
  { value: 'enterprise', label: 'Enterprise', description: '' },
  { value: 'education', label: 'Education', description: '' },
  { value: 'healthcare', label: 'Healthcare', description: '' }
]

const COLOR_THEMES = [
  { value: 'auto', label: 'Auto', description: 'AI-selected colors' },
  { value: 'blue-purple', label: 'Blue to Purple', description: 'Cool gradient' },
  { value: 'green-teal', label: 'Green to Teal', description: 'Fresh gradient' },
  { value: 'orange-pink', label: 'Orange to Pink', description: 'Warm gradient' },
  { value: 'red-yellow', label: 'Red to Yellow', description: 'Vibrant gradient' },
  { value: 'monochrome', label: 'Monochrome', description: 'Black and white' },
  { value: 'gold-black', label: 'Gold & Black', description: 'Luxury theme' },
  { value: 'pastel', label: 'Pastel', description: 'Soft colors' }
]

const DEVICE_PRESETS = [
  { 
    name: 'Desktop', 
    width: '1280px', 
    height: '720px',
    scale: 0.8, 
    category: 'desktop'
  },
  { 
    name: 'Tablet', 
    width: '768px', 
    height: '1024px',
    scale: 0.9, 
    category: 'tablet'
  },
  { 
    name: 'Mobile', 
    width: '375px', 
    height: '667px',
    scale: 1.2, 
    category: 'mobile'
  },
  { 
    name: 'Ultrawide', 
    width: '2560px', 
    height: '1080px',
    scale: 0.6, 
    category: 'desktop'
  }
]

const QUICK_PROMPTS = [
  'Create a modern SaaS landing page with hero section, features, pricing, and testimonials',
  'Design a dark-themed dashboard with sidebar navigation, charts, and KPI cards',
  'Build a luxury e-commerce product page with editorial layout and premium typography',
  'Create a mobile app UI landing page with phone mockup and feature showcase',
  'Design a portfolio website with project gallery and smooth animations',
  'Build a tech startup landing page with gradient backgrounds and modern typography',
  'Create an elegant blog layout with typography focus and reading optimization',
  'Design a fintech dashboard with real-time data visualization and clean interface'
]

const REPLICATE_MODELS = [
  {
    id: 'stability-ai/sdxl',
    name: 'SDXL',
    provider: 'Stability AI',
    description: 'High-quality image generation with excellent detail and style',
    category: 'image-generation',
    features: ['High resolution', 'Style control', 'Multiple aspect ratios'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 25,
      guidance_scale: 7.5
    },
    pricing: {
      costPerGeneration: 0.04,
      currency: 'USD'
    },
    tags: ['photorealistic', 'artistic', 'high-quality', 'versatile']
  },
  {
    id: 'stability-ai/stable-diffusion-3',
    name: 'Stable Diffusion 3',
    provider: 'Stability AI',
    description: 'Latest generation with improved prompt following and quality',
    category: 'image-generation',
    features: ['Advanced prompt understanding', 'Better composition', 'Reduced artifacts'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 28,
      guidance_scale: 7.5
    },
    pricing: {
      costPerGeneration: 0.05,
      currency: 'USD'
    },
    tags: ['latest', 'prompt-following', 'composition', 'clean']
  },
  {
    id: 'black-forest-labs/flux-1.1-pro',
    name: 'FLUX.1.1 Pro',
    provider: 'Black Forest Labs',
    description: 'Professional-grade image generation with exceptional quality',
    category: 'image-generation',
    features: ['Professional quality', 'Detail enhancement', 'Style consistency'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 3.5,
      num_inference_steps: 28
    },
    pricing: {
      costPerGeneration: 0.06,
      currency: 'USD'
    },
    tags: ['professional', 'high-detail', 'consistent', 'premium']
  },
  {
    id: 'black-forest-labs/flux-schnell',
    name: 'FLUX Schnell',
    provider: 'Black Forest Labs',
    description: 'Fast generation with good quality for rapid iteration',
    category: 'image-generation',
    features: ['Fast generation', 'Quick iteration', 'Good quality'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      guidance_scale: 3.5,
      num_inference_steps: 4
    },
    pricing: {
      costPerGeneration: 0.02,
      currency: 'USD'
    },
    tags: ['fast', 'quick', 'iteration', 'efficient']
  },
  {
    id: 'recraft-ai/recraft-v3',
    name: 'Recraft V3',
    provider: 'Recraft AI',
    description: 'Design-focused generation perfect for UI/UX and marketing',
    category: 'image-generation',
    features: ['Design optimized', 'UI/UX focused', 'Marketing materials'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 7.5,
      num_inference_steps: 25
    },
    pricing: {
      costPerGeneration: 0.045,
      currency: 'USD'
    },
    tags: ['design', 'ui', 'ux', 'marketing', 'professional']
  },
  {
    id: 'ideogram-ai/ideogram-v2',
    name: 'Ideogram V2',
    provider: 'Ideogram AI',
    description: 'Excellent text generation and typography in images',
    category: 'image-generation',
    features: ['Text generation', 'Typography', 'Logo design', 'Posters'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 7.5,
      num_inference_steps: 25
    },
    pricing: {
      costPerGeneration: 0.04,
      currency: 'USD'
    },
    tags: ['text', 'typography', 'logo', 'poster', 'design']
  }
]

const SHUFFLE_OPTIONS = [
  { 
    id: 'colors', 
    label: 'Colors', 
    description: 'Change color scheme',
    icon: 'palette'
  },
  { 
    id: 'typography', 
    label: 'Typography', 
    description: 'Update fonts and text styles',
    icon: 'type'
  },
  { 
    id: 'layout', 
    label: 'Layout', 
    description: 'Rearrange elements',
    icon: 'layout'
  },
  { 
    id: 'animations', 
    label: 'Animations', 
    description: 'Add motion effects',
    icon: 'play'
  },
  { 
    id: 'style', 
    label: 'Style', 
    description: 'Complete visual overhaul',
    icon: 'sparkles'
  },
  { 
    id: 'content', 
    label: 'Content', 
    description: 'Update text and images',
    icon: 'edit'
  }
]

const EXPORT_OPTIONS = [
  {
    id: 'html',
    label: 'HTML',
    description: 'Export as static HTML files',
    extension: '.html',
    mimeType: 'text/html'
  },
  {
    id: 'react',
    label: 'React Components',
    description: 'Export as React components',
    extension: '.jsx',
    mimeType: 'text/jsx'
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    description: 'Export as Next.js pages',
    extension: '.tsx',
    mimeType: 'text/tsx'
  },
  {
    id: 'vue',
    label: 'Vue Components',
    description: 'Export as Vue components',
    extension: '.vue',
    mimeType: 'text/vue'
  },
  {
    id: 'css',
    label: 'CSS',
    description: 'Export CSS stylesheets',
    extension: '.css',
    mimeType: 'text/css'
  },
  {
    id: 'json',
    label: 'JSON',
    description: 'Export design as JSON',
    extension: '.json',
    mimeType: 'application/json'
  },
  {
    id: 'figma',
    label: 'Figma',
    description: 'Export to Figma format',
    extension: '.fig',
    mimeType: 'application/json'
  },
  {
    id: 'sketch',
    label: 'Sketch',
    description: 'Export to Sketch format',
    extension: '.sketch',
    mimeType: 'application/json'
  }
]

const DEPLOYMENT_PLATFORMS = {
  vercel: {
    name: 'Vercel',
    url: 'https://vercel.com/new',
    description: 'Deploy to Vercel'
  },
  netlify: {
    name: 'Netlify',
    url: 'https://app.netlify.com/drop',
    description: 'Deploy to Netlify'
  },
  github: {
    name: 'GitHub Pages',
    url: 'https://github.com/new',
    description: 'Deploy to GitHub Pages'
  },
  codesandbox: {
    name: 'CodeSandbox',
    url: 'https://codesandbox.io/s',
    description: 'Open in CodeSandbox'
  }
}

const NAVIGATION_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: 'Layout',
    requiresAuth: true,
    requiresOnboarding: true,
    minRole: 'free',
    external: false
  },
  {
    id: 'ai-generator',
    label: 'AI Generator',
    href: '/ai-generator',
    icon: 'Sparkles',
    requiresAuth: true,
    requiresOnboarding: true,
    minRole: 'free',
    external: false
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    icon: 'Folder',
    requiresAuth: true,
    requiresOnboarding: true,
    minRole: 'free',
    external: false
  },
  {
    id: 'billing',
    label: 'Billing',
    href: '/billing',
    icon: 'CreditCard',
    requiresAuth: true,
    requiresOnboarding: true,
    minRole: 'free',
    external: false
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    icon: 'Settings',
    requiresAuth: true,
    requiresOnboarding: true,
    minRole: 'free',
    external: false
  }
]

// Generate SQL INSERT statements
function generateSQLInserts(): string {
  let sql = '-- Hardcoded Data Migration SQL\n\n'
  
  // Design Frameworks
  sql += '-- Design Frameworks\n'
  DESIGN_FRAMEWORKS.forEach((framework, index) => {
    sql += `INSERT INTO design_frameworks (value, label, description, sort_order, is_active) VALUES ('${framework.value}', '${framework.label}', '${framework.description}', ${index}, true);\n`
  })
  
  // Design Styles
  sql += '\n-- Design Styles\n'
  DESIGN_STYLES.forEach((style, index) => {
    sql += `INSERT INTO design_styles (value, label, description, sort_order, is_active) VALUES ('${style.value}', '${style.label}', '${style.description}', ${index}, true);\n`
  })
  
  // Design Modes
  sql += '\n-- Design Modes\n'
  DESIGN_MODES.forEach((mode, index) => {
    sql += `INSERT INTO design_modes (value, label, description, sort_order, is_active) VALUES ('${mode.value}', '${mode.label}', '${mode.description}', ${index}, true);\n`
  })
  
  // Industries
  sql += '\n-- Industries\n'
  INDUSTRIES.forEach((industry, index) => {
    const description = industry.description || ''
    sql += `INSERT INTO industries (value, label, description, sort_order, is_active) VALUES ('${industry.value}', '${industry.label}', '${description}', ${index}, true);\n`
  })
  
  // Color Themes
  sql += '\n-- Color Themes\n'
  COLOR_THEMES.forEach((theme, index) => {
    sql += `INSERT INTO color_themes (value, label, description, sort_order, is_active) VALUES ('${theme.value}', '${theme.label}', '${theme.description}', ${index}, true);\n`
  })
  
  // Device Presets
  sql += '\n-- Device Presets\n'
  DEVICE_PRESETS.forEach((preset, index) => {
    sql += `INSERT INTO device_presets (name, width, height, scale, category, sort_order, is_active) VALUES ('${preset.name}', '${preset.width}', '${preset.height}', ${preset.scale}, '${preset.category}', ${index}, true);\n`
  })
  
  // Quick Prompts
  sql += '\n-- Quick Prompts\n'
  QUICK_PROMPTS.forEach((prompt, index) => {
    sql += `INSERT INTO quick_prompts (prompt, category, sort_order, is_active) VALUES ('${prompt.replace(/'/g, "''")}', 'general', ${index}, true);\n`
  })
  
  // AI Models
  sql += '\n-- AI Models\n'
  REPLICATE_MODELS.forEach((model, index) => {
    const features = JSON.stringify(model.features).replace(/'/g, "''")
    const defaultInputs = JSON.stringify(model.defaultInputs).replace(/'/g, "''")
    const pricing = JSON.stringify(model.pricing).replace(/'/g, "''")
    const tags = JSON.stringify(model.tags).replace(/'/g, "''")
    
    sql += `INSERT INTO ai_models (model_id, name, provider, description, category, features, default_inputs, pricing, tags, sort_order, is_active) VALUES ('${model.id}', '${model.name}', '${model.provider}', '${model.description}', '${model.category}', '${features}'::json, '${defaultInputs}'::json, '${pricing}'::json, '${tags}'::json, ${index}, true);\n`
  })
  
  // Shuffle Options
  sql += '\n-- Shuffle Options\n'
  SHUFFLE_OPTIONS.forEach((option, index) => {
    sql += `INSERT INTO shuffle_options (option_id, label, description, icon, sort_order, is_active) VALUES ('${option.id}', '${option.label}', '${option.description}', '${option.icon}', ${index}, true);\n`
  })
  
  // Export Options
  sql += '\n-- Export Options\n'
  EXPORT_OPTIONS.forEach((option, index) => {
    sql += `INSERT INTO export_options (option_id, label, description, extension, mime_type, sort_order, is_active) VALUES ('${option.id}', '${option.label}', '${option.description}', '${option.extension}', '${option.mimeType}', ${index}, true);\n`
  })
  
  // Deployment Platforms
  sql += '\n-- Deployment Platforms\n'
  Object.entries(DEPLOYMENT_PLATFORMS).forEach(([platformId, platform], index) => {
    sql += `INSERT INTO deployment_platforms (platform_id, name, url, description, sort_order, is_active) VALUES ('${platformId}', '${platform.name}', '${platform.url}', '${platform.description}', ${index}, true);\n`
  })
  
  // Navigation Items
  sql += '\n-- Navigation Items\n'
  NAVIGATION_ITEMS.forEach((item, index) => {
    sql += `INSERT INTO navigation_items (item_id, label, href, icon, requires_auth, requires_onboarding, min_role, external, sort_order, is_active) VALUES ('${item.id}', '${item.label}', '${item.href}', '${item.icon}', ${item.requiresAuth}, ${item.requiresOnboarding}, '${item.minRole || 'free'}', ${item.external || false}, ${index}, true);\n`
  })
  
  return sql
}

// Write SQL file
function main() {
  console.log('Generating hardcoded data migration SQL...')
  
  const sql = generateSQLInserts()
  
  // Write to file
  const fs = require('fs')
  const path = require('path')
  
  const outputPath = path.join(process.cwd(), 'prisma', 'migrations', '004_migrate_hardcoded_data_inserts.sql')
  
  try {
    fs.writeFileSync(outputPath, sql)
    console.log(`\u2705 SQL migration file created: ${outputPath}`)
    console.log('\nNext steps:')
    console.log('1. Execute the SQL file in Supabase SQL Editor')
    console.log('2. Test the API endpoints')
    console.log('3. Update code to use dynamic data')
    console.log('\nFile contains INSERT statements for:')
    console.log(`- ${DESIGN_FRAMEWORKS.length} design frameworks`)
    console.log(`- ${DESIGN_STYLES.length} design styles`)
    console.log(`- ${DESIGN_MODES.length} design modes`)
    console.log(`- ${INDUSTRIES.length} industries`)
    console.log(`- ${COLOR_THEMES.length} color themes`)
    console.log(`- ${DEVICE_PRESETS.length} device presets`)
    console.log(`- ${QUICK_PROMPTS.length} quick prompts`)
    console.log(`- ${REPLICATE_MODELS.length} AI models`)
    console.log(`- ${SHUFFLE_OPTIONS.length} shuffle options`)
    console.log(`- ${EXPORT_OPTIONS.length} export options`)
    console.log(`- ${Object.keys(DEPLOYMENT_PLATFORMS).length} deployment platforms`)
    console.log(`- ${NAVIGATION_ITEMS.length} navigation items`)
  } catch (error) {
    console.error('Failed to write SQL file:', error)
    process.exit(1)
  }
}

// Run if executed directly
if (require.main === module) {
  main()
}

import { db as prisma } from '../packages/db/src/index';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting configuration seeding...');

  // 1. Design Frameworks
  const frameworks = [
    { value: 'html', label: 'HTML', description: 'Pure HTML with inline styles' },
    { value: 'react', label: 'React', description: 'React components with JSX' },
    { value: 'nextjs', label: 'Next.js', description: 'Next.js with SSR/SSG' },
    { value: 'vue', label: 'Vue', description: 'Vue.js components' },
    { value: 'angular', label: 'Angular', description: 'Angular components' },
    { value: 'svelte', label: 'Svelte', description: 'Svelte components' }
  ];

  for (const item of frameworks) {
    await prisma.designFramework.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Design Frameworks');

  // 2. Design Styles
  const styles = [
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
  ];

  for (const item of styles) {
    await prisma.designStyle.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Design Styles');

  // 3. Design Modes
  const modes = [
    { value: 'landing-page', label: 'Landing Page', description: 'Marketing landing page' },
    { value: 'dashboard', label: 'Dashboard', description: 'Analytics dashboard' },
    { value: 'portfolio', label: 'Portfolio', description: 'Personal portfolio' },
    { value: 'mobile-app', label: 'Mobile App UI', description: 'Mobile application interface' },
    { value: 'component-library', label: 'Component Library', description: 'Reusable components' },
    { value: 'marketing-site', label: 'Marketing Site', description: 'Full marketing website' },
    { value: 'ecommerce', label: 'E-commerce', description: 'Online store' },
    { value: 'blog', label: 'Blog', description: 'Blog or publication' },
    { value: 'saas', label: 'SaaS', description: 'Software as a service' }
  ];

  for (const item of modes) {
    await prisma.designMode.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Design Modes');

  // 4. Industries
  const industries = [
    { value: 'any', label: 'Any Industry' },
    { value: 'saas', label: 'SaaS' },
    { value: 'ecommerce', label: 'E-commerce' },
    { value: 'portfolio', label: 'Portfolio' },
    { value: 'blog', label: 'Blog' },
    { value: 'landing', label: 'Landing Page' },
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'mobile-app', label: 'Mobile App' },
    { value: 'agency', label: 'Agency' },
    { value: 'startup', label: 'Startup' },
    { value: 'enterprise', label: 'Enterprise' },
    { value: 'education', label: 'Education' },
    { value: 'healthcare', label: 'Healthcare' }
  ];

  for (const item of industries) {
    await prisma.industry.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Industries');

  // 5. Color Themes
  const colorThemes = [
    { value: 'auto', label: 'Auto', description: 'AI-selected colors' },
    { value: 'blue-purple', label: 'Blue to Purple', description: 'Cool gradient' },
    { value: 'green-teal', label: 'Green to Teal', description: 'Fresh gradient' },
    { value: 'orange-pink', label: 'Orange to Pink', description: 'Warm gradient' },
    { value: 'red-yellow', label: 'Red to Yellow', description: 'Vibrant gradient' },
    { value: 'monochrome', label: 'Monochrome', description: 'Black and white' },
    { value: 'gold-black', label: 'Gold & Black', description: 'Luxury theme' },
    { value: 'pastel', label: 'Pastel', description: 'Soft colors' }
  ];

  for (const item of colorThemes) {
    await prisma.colorTheme.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Color Themes');

  // 6. Device Presets
  const devicePresets = [
    { name: 'Desktop', width: '1280px', height: '720px', scale: 0.8, category: 'desktop' },
    { name: 'Tablet', width: '768px', height: '1024px', scale: 0.9, category: 'tablet' },
    { name: 'Mobile', width: '375px', height: '667px', scale: 1.2, category: 'mobile' },
    { name: 'Ultrawide', width: '2560px', height: '1080px', scale: 0.6, category: 'desktop' }
  ];

  for (const item of devicePresets) {
    await prisma.devicePreset.upsert({
      where: { name: item.name },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Device Presets');

  // 7. Quick Prompts
  const quickPrompts = [
    'Create a modern SaaS landing page with hero section, features, pricing, and testimonials',
    'Design a dark-themed dashboard with sidebar navigation, charts, and KPI cards',
    'Build a luxury e-commerce product page with editorial layout and premium typography',
    'Create a mobile app UI landing page with phone mockup and feature showcase',
    'Design a portfolio website with project gallery and smooth animations',
    'Build a tech startup landing page with gradient backgrounds and modern typography',
    'Create an elegant blog layout with typography focus and reading optimization',
    'Design a fintech dashboard with real-time data visualization and clean interface'
  ];

  for (const prompt of quickPrompts) {
    await prisma.quickPrompt.upsert({
      where: { prompt },
      update: { prompt },
      create: { prompt },
    });
  }
  console.log('✅ Seeded Quick Prompts');

  // 8. Export Options
  const exportOptions = [
    { value: 'html', label: 'HTML', description: 'Export as static HTML files', extension: '.html', mimeType: 'text/html' },
    { value: 'react', label: 'React Components', description: 'Export as React components', extension: '.jsx', mimeType: 'text/jsx' },
    { value: 'nextjs', label: 'Next.js', description: 'Export as Next.js pages', extension: '.tsx', mimeType: 'text/tsx' },
    { value: 'vue', label: 'Vue Components', description: 'Export as Vue components', extension: '.vue', mimeType: 'text/vue' },
    { value: 'css', label: 'CSS', description: 'Export CSS stylesheets', extension: '.css', mimeType: 'text/css' },
    { value: 'json', label: 'JSON', description: 'Export design as JSON', extension: '.json', mimeType: 'application/json' },
    { value: 'figma', label: 'Figma', description: 'Export to Figma format', extension: '.fig', mimeType: 'application/json' },
    { value: 'sketch', label: 'Sketch', description: 'Export to Sketch format', extension: '.sketch', mimeType: 'application/json' }
  ];

  for (const item of exportOptions) {
    await prisma.exportOption.upsert({
      where: { value: item.value },
      update: item,
      create: item,
    });
  }
  console.log('✅ Seeded Export Options');

  console.log('🚀 Configuration seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding configuration:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

/**
 * DesignOS AI Engine - Aesthetic Styles Specification
 * Comprehensive aesthetic style definitions with characteristics and best use cases
 */

import { StyleDefinition, AestheticStyle } from './design-types';

export const AESTHETIC_STYLES: Record<AestheticStyle, StyleDefinition> = {
  glassmorphism: {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    keyCharacteristics: [
      'backdrop-filter blur effects',
      'rgba backgrounds with transparency',
      'layered depth and frosted glass panels',
      'soft borders and subtle shadows',
      'light and dark mode compatibility',
      'floating card designs',
      'translucent overlays'
    ],
    bestFor: [
      'SaaS applications',
      'Fintech platforms',
      'Premium mobile apps',
      'Modern web interfaces',
      'Dashboard overlays',
      'Modal dialogs',
      'Navigation components'
    ],
    colorPalette: [
      'rgba(255, 255, 255, 0.1)',
      'rgba(255, 255, 255, 0.2)',
      'rgba(0, 0, 0, 0.1)',
      'rgba(255, 255, 255, 0.05)',
      'rgba(59, 130, 246, 0.5)',
      'rgba(139, 92, 246, 0.5)'
    ],
    typography: ['Inter', 'SF Pro Display', 'Segoe UI', 'Roboto'],
    spacing: 'generous',
    animations: 'smooth',
    difficulty: 'intermediate'
  },

  'dark-luxury': {
    id: 'dark-luxury',
    name: 'Dark Luxury',
    keyCharacteristics: [
      '#050505 near-black backgrounds',
      'gold and cream accent colors',
      'premium serif typography',
      'subtle grain texture overlays',
      'editorial-style generous spacing',
      'high contrast luxury feel',
      'minimalist approach with premium materials'
    ],
    bestFor: [
      'Fashion and luxury brands',
      'Finance and banking',
      'High-end hotels and hospitality',
      'Jewelry and premium products',
      'Exclusive services',
      'Premium portfolios',
      'Luxury e-commerce'
    ],
    colorPalette: [
      '#050505',
      '#1a1a1a',
      '#2a2a2a',
      '#d4af37', // gold
      '#f5e6d3', // cream
      '#ffffff',
      '#c0c0c0'
    ],
    typography: ['Playfair Display', 'Cormorant Garamond', 'Baskerville', 'Didot'],
    spacing: 'editorial',
    animations: 'smooth',
    difficulty: 'advanced'
  },

  'neon-brutalist': {
    id: 'neon-brutalist',
    name: 'Neon Brutalist',
    keyCharacteristics: [
      'pure black backgrounds (#000000)',
      'electric neon color accents',
      'raw bold grid layouts',
      'thick borders and outlines',
      'massive typography with strong contrast',
      'asymmetric compositions',
      'high-impact visual statements'
    ],
    bestFor: [
      'Tech startups',
      'Gaming platforms',
      'Music and entertainment',
      'Creative agencies',
      'Event promotions',
      'Fashion subcultures',
      'Digital art portfolios'
    ],
    colorPalette: [
      '#000000',
      '#ff00ff', // magenta
      '#00ff00', // lime green
      '#00ffff', // cyan
      '#ff0080', // neon pink
      '#ffff00', // yellow
      '#ffffff'
    ],
    typography: ['Space Grotesk', 'Bebas Neue', 'Monument Extended', 'Oswald'],
    spacing: 'tight',
    animations: 'bold',
    difficulty: 'advanced'
  },

  'aurora-dreamscape': {
    id: 'aurora-dreamscape',
    name: 'Aurora/Dreamscape',
    keyCharacteristics: [
      'colorful gradient meshes and overlays',
      'radial glows and light bursts',
      'ethereal particle drift effects',
      'color bleeding and soft transitions',
      'dreamy atmospheric backgrounds',
      'organic flowing shapes',
      'multicolor harmonies'
    ],
    bestFor: [
      'Creative studios',
      'Mobile applications',
      'Wellness and meditation apps',
      'Art and design portfolios',
      'Event invitations',
      'Fashion and beauty',
      'Music and audio platforms'
    ],
    colorPalette: [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
    ],
    typography: ['Poppins', 'Nunito', 'Montserrat', 'Quicksand'],
    spacing: 'generous',
    animations: 'organic',
    difficulty: 'intermediate'
  },

  'bento-grid': {
    id: 'bento-grid',
    name: 'Bento Grid',
    keyCharacteristics: [
      'varied card sizes in asymmetric grid',
      'feature-per-card layout approach',
      'mix of different background styles',
      'responsive grid system',
      'content hierarchy through size variation',
      'clean organized presentation',
      'modern dashboard aesthetic'
    ],
    bestFor: [
      'Product showcases',
      'Portfolio websites',
      'Dashboard layouts',
      'Feature highlighting',
      'Content aggregation',
      'Service presentations',
      'Mobile app interfaces'
    ],
    colorPalette: [
      '#ffffff',
      '#f8f9fa',
      '#e9ecef',
      '#6c757d',
      '#495057',
      '#343a40',
      '#212529'
    ],
    typography: ['Inter', 'Roboto', 'Helvetica Neue', 'SF Pro Display'],
    spacing: 'normal',
    animations: 'smooth',
    difficulty: 'intermediate'
  },

  'editorial-magazine': {
    id: 'editorial-magazine',
    name: 'Editorial / Magazine',
    keyCharacteristics: [
      'full-bleed photography and imagery',
      'bold contrast text overlays',
      'sophisticated serif and sans-serif pairing',
      'wide editorial margins',
      'publication-style layouts',
      'typographic hierarchy emphasis',
      'journalistic aesthetic'
    ],
    bestFor: [
      'Publications and magazines',
      'Luxury brands',
      'Fashion and lifestyle',
      'Culture and arts',
      'High-end portfolios',
      'Editorial content',
      'Story-driven websites'
    ],
    colorPalette: [
      '#000000',
      '#ffffff',
      '#333333',
      '#666666',
      '#999999',
      '#cccccc',
      '#f5f5f5'
    ],
    typography: ['Playfair Display', 'Merriweather', 'Lora', 'Roboto Slab'],
    spacing: 'editorial',
    animations: 'minimal',
    difficulty: 'advanced'
  },

  '3d-depth': {
    id: '3d-depth',
    name: '3D Depth',
    keyCharacteristics: [
      'CSS perspective and transform effects',
      'card flip and rotation animations',
      'translateZ for depth layers',
      'parallax scrolling effects',
      'isometric grid layouts',
      'layered depth perception',
      'interactive 3D transformations'
    ],
    bestFor: [
      'Technology product sites',
      'Gaming websites',
      'AR/VR applications',
      'Interactive portfolios',
      'Product demonstrations',
      'Creative agencies',
      'Innovative startups'
    ],
    colorPalette: [
      '#1e3a8a',
      '#3b82f6',
      '#60a5fa',
      '#93c5fd',
      '#dbeafe',
      '#eff6ff',
      '#ffffff'
    ],
    typography: ['Orbitron', 'Exo 2', 'Teko', 'Rajdhani'],
    spacing: 'normal',
    animations: 'bold',
    difficulty: 'advanced'
  },

  'soft-organic': {
    id: 'soft-organic',
    name: 'Soft Organic',
    keyCharacteristics: [
      'rounded blob shapes and forms',
      'pastel color palettes',
      'gentle shadows and soft edges',
      'flowing organic shapes',
      'natural textures and patterns',
      'comforting visual language',
      'friendly approachable design'
    ],
    bestFor: [
      'Health and wellness',
      'Baby and children products',
      'Food and beverage',
      'Healthcare applications',
      'Educational platforms',
      'Lifestyle brands',
      'Community services'
    ],
    colorPalette: [
      '#fef3c7',
      '#fde68a',
      '#fcd34d',
      '#fbbf24',
      '#f59e0b',
      '#d97706',
      '#92400e'
    ],
    typography: ['Nunito', 'Quicksand', 'Poppins', 'Muli'],
    spacing: 'generous',
    animations: 'organic',
    difficulty: 'beginner'
  },

  'retro-terminal': {
    id: 'retro-terminal',
    name: 'Retro Terminal',
    keyCharacteristics: [
      'CRT scanline effects',
      'monospace terminal fonts',
      'green-on-black color schemes',
      'typing cursor animations',
      'VHS and retro computer aesthetics',
      'pixelated elements',
      'hacker/coder culture references'
    ],
    bestFor: [
      'Developer tools',
      'Security applications',
      'Hacking games',
      'Tech education',
      'Retro gaming',
      'Programming tutorials',
      'Cybersecurity platforms'
    ],
    colorPalette: [
      '#000000',
      '#00ff00', // terminal green
      '#00cc00',
      '#009900',
      '#006600',
      '#003300',
      '#ffffff'
    ],
    typography: ['Fira Code', 'JetBrains Mono', 'Source Code Pro', 'IBM Plex Mono'],
    spacing: 'tight',
    animations: 'glitch',
    difficulty: 'intermediate'
  },

  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    keyCharacteristics: [
      'neon pink and blue color schemes',
      'glitch effects and distortions',
      'grid lines and digital patterns',
      'rain and atmospheric overlays',
      'angular geometric shapes',
      'futuristic dystopian aesthetic',
      'high-tech low-life themes'
    ],
    bestFor: [
      'Gaming platforms',
      'AI and tech startups',
      'Futuristic applications',
      'Entertainment media',
      'Music and audio',
      'Virtual reality',
      'Cybersecurity'
    ],
    colorPalette: [
      '#000000',
      '#ff0080', // neon pink
      '#00ffff', // cyan
      '#ff00ff', // magenta
      '#00ff00', // lime
      '#ffff00', // yellow
      '#ffffff'
    ],
    typography: ['Orbitron', 'Rajdhani', 'Teko', 'Aldrich'],
    spacing: 'tight',
    animations: 'glitch',
    difficulty: 'advanced'
  },

  neumorphism: {
    id: 'neumorphism',
    name: 'Neumorphism',
    keyCharacteristics: [
      'same-color emboss and deboss shadows',
      'soft 3D button effects',
      'unified background colors',
      'pastel and muted tones',
      'subtle depth and dimension',
      'soft lighting effects',
      'minimalist approach'
    ],
    bestFor: [
      'IoT applications',
      'Smart home interfaces',
      'Control panels',
      'Mobile apps',
      'Dashboard widgets',
      'Settings panels',
      'Minimalist interfaces'
    ],
    colorPalette: [
      '#f0f0f0',
      '#e0e0e0',
      '#d0d0d0',
      '#c0c0c0',
      '#b0b0b0',
      '#a0a0a0',
      '#ffffff'
    ],
    typography: ['Roboto', 'Open Sans', 'Lato', 'Nunito'],
    spacing: 'normal',
    animations: 'minimal',
    difficulty: 'intermediate'
  },

  'swiss-international': {
    id: 'swiss-international',
    name: 'Swiss/International',
    keyCharacteristics: [
      'grid-based layouts and structure',
      'Helvetica-esque sans-serif fonts',
      'red accent colors on neutral backgrounds',
      'structured clarity and organization',
      'Swiss design principles',
      'functional minimalism',
      'clear information hierarchy'
    ],
    bestFor: [
      'Corporate websites',
      'Finance and banking',
      'Manufacturing',
      'Government services',
      'Professional services',
      'B2B applications',
      'Information design'
    ],
    colorPalette: [
      '#ffffff',
      '#000000',
      '#ff0000', // Swiss red
      '#333333',
      '#666666',
      '#999999',
      '#f5f5f5'
    ],
    typography: ['Helvetica', 'Arial', 'Univers', 'Akzidenz-Grotesk'],
    spacing: 'normal',
    animations: 'minimal',
    difficulty: 'beginner'
  },

  'material-design': {
    id: 'material-design',
    name: 'Material Design',
    keyCharacteristics: [
      'material metaphor and bold graphics',
      'meaningful motion and transitions',
      'adaptive design for all screen sizes',
      'layered components and depth',
      'ripple effects and surface reactions',
      'intentional white space',
      'grid-based layouts'
    ],
    bestFor: [
      'Android applications',
      'Mobile-first experiences',
      'Progressive web apps',
      'Cross-platform interfaces',
      'Productivity tools',
      'Google ecosystem apps',
      'Enterprise applications'
    ],
    colorPalette: [
      '#6200EA', // Primary purple
      '#018786', // Secondary teal
      '#3700B3', // Darker purple
      '#03DAC5', // Light teal
      '#FFFFFF',
      '#000000',
      '#757575'
    ],
    typography: ['Roboto', 'Google Sans', 'Noto Sans', 'Arial'],
    spacing: 'normal',
    animations: 'smooth',
    difficulty: 'intermediate'
  }
};

// Style compatibility matrix - which styles work best together
export const STYLE_COMPATIBILITY: Record<AestheticStyle, AestheticStyle[]> = {
  glassmorphism: ['soft-organic', 'aurora-dreamscape', 'bento-grid', 'swiss-international'],
  'dark-luxury': ['editorial-magazine', 'glassmorphism', 'swiss-international'],
  'neon-brutalist': ['cyberpunk', 'retro-terminal', '3d-depth'],
  'aurora-dreamscape': ['soft-organic', 'glassmorphism', 'bento-grid'],
  'bento-grid': ['glassmorphism', 'swiss-international', 'aurora-dreamscape'],
  'editorial-magazine': ['dark-luxury', 'swiss-international', 'soft-organic'],
  '3d-depth': ['neon-brutalist', 'cyberpunk', 'glassmorphism'],
  'soft-organic': ['aurora-dreamscape', 'glassmorphism', 'editorial-magazine'],
  'retro-terminal': ['cyberpunk', 'neon-brutalist', 'swiss-international'],
  cyberpunk: ['neon-brutalist', 'retro-terminal', '3d-depth'],
  neumorphism: ['soft-organic', 'swiss-international', 'glassmorphism'],
  'swiss-international': ['neumorphism', 'glassmorphism', 'editorial-magazine'],
  'material-design': ['swiss-international', 'soft-organic', 'bento-grid']
};

// Style difficulty and implementation complexity
export const STYLE_COMPLEXITY: Record<AestheticStyle, {
  cssComplexity: number; // 1-10 scale
  animationComplexity: number; // 1-10 scale
  browserSupport: number; // 1-10 scale (10 = best support)
  performanceImpact: number; // 1-10 scale (10 = highest impact)
}> = {
  glassmorphism: {
    cssComplexity: 6,
    animationComplexity: 4,
    browserSupport: 8,
    performanceImpact: 6
  },
  'dark-luxury': {
    cssComplexity: 3,
    animationComplexity: 3,
    browserSupport: 10,
    performanceImpact: 2
  },
  'neon-brutalist': {
    cssComplexity: 5,
    animationComplexity: 7,
    browserSupport: 9,
    performanceImpact: 5
  },
  'aurora-dreamscape': {
    cssComplexity: 7,
    animationComplexity: 8,
    browserSupport: 8,
    performanceImpact: 8
  },
  'bento-grid': {
    cssComplexity: 6,
    animationComplexity: 3,
    browserSupport: 10,
    performanceImpact: 3
  },
  'editorial-magazine': {
    cssComplexity: 4,
    animationComplexity: 2,
    browserSupport: 10,
    performanceImpact: 2
  },
  '3d-depth': {
    cssComplexity: 8,
    animationComplexity: 9,
    browserSupport: 7,
    performanceImpact: 9
  },
  'soft-organic': {
    cssComplexity: 5,
    animationComplexity: 5,
    browserSupport: 10,
    performanceImpact: 4
  },
  'retro-terminal': {
    cssComplexity: 4,
    animationComplexity: 6,
    browserSupport: 9,
    performanceImpact: 3
  },
  cyberpunk: {
    cssComplexity: 7,
    animationComplexity: 8,
    browserSupport: 8,
    performanceImpact: 7
  },
  neumorphism: {
    cssComplexity: 6,
    animationComplexity: 3,
    browserSupport: 9,
    performanceImpact: 4
  },
  'swiss-international': {
    cssComplexity: 2,
    animationComplexity: 1,
    browserSupport: 10,
    performanceImpact: 1
  },
  'material-design': {
    cssComplexity: 5,
    animationComplexity: 6,
    browserSupport: 9,
    performanceImpact: 5
  }
};

// Industry-specific style recommendations
export const INDUSTRY_STYLE_RECOMMENDATIONS: Record<string, AestheticStyle[]> = {
  'Technology': ['glassmorphism', 'neon-brutalist', 'cyberpunk', '3d-depth'],
  'Finance': ['dark-luxury', 'swiss-international', 'glassmorphism'],
  'Healthcare': ['soft-organic', 'glassmorphism', 'swiss-international'],
  'Fashion': ['dark-luxury', 'editorial-magazine', 'neon-brutalist'],
  'Education': ['soft-organic', 'swiss-international', 'bento-grid'],
  'Entertainment': ['neon-brutalist', 'cyberpunk', 'aurora-dreamscape'],
  'Food & Beverage': ['soft-organic', 'editorial-magazine', 'aurora-dreamscape'],
  'Real Estate': ['dark-luxury', 'editorial-magazine', 'glassmorphism'],
  'Automotive': ['3d-depth', 'neon-brutalist', 'cyberpunk'],
  'Travel': ['aurora-dreamscape', 'editorial-magazine', 'glassmorphism'],
  'Legal': ['swiss-international', 'dark-luxury', 'editorial-magazine'],
  'Consulting': ['swiss-international', 'glassmorphism', 'bento-grid'],
  'E-commerce': ['bento-grid', 'glassmorphism', 'swiss-international'],
  'SaaS': ['glassmorphism', 'bento-grid', 'swiss-international'],
  'Mobile Apps': ['soft-organic', 'glassmorphism', 'neumorphism'],
  'Gaming': ['cyberpunk', 'neon-brutalist', '3d-depth'],
  'Art & Design': ['editorial-magazine', 'aurora-dreamscape', 'neon-brutalist'],
  'Non-profit': ['soft-organic', 'swiss-international', 'glassmorphism']
};

// Helper functions for style operations
export const getStylesByDifficulty = (difficulty: 'beginner' | 'intermediate' | 'advanced'): StyleDefinition[] => {
  return Object.values(AESTHETIC_STYLES).filter(style => style.difficulty === difficulty);
};

export const getStylesByIndustry = (industry: string): StyleDefinition[] => {
  const recommendedStyles = INDUSTRY_STYLE_RECOMMENDATIONS[industry] || [];
  return recommendedStyles.map(styleId => AESTHETIC_STYLES[styleId]).filter(Boolean);
};

export const getCompatibleStyles = (primaryStyle: AestheticStyle): StyleDefinition[] => {
  const compatibleIds = STYLE_COMPATIBILITY[primaryStyle] || [];
  return compatibleIds.map(styleId => AESTHETIC_STYLES[styleId]).filter(Boolean);
};

export const getStyleComplexityScore = (style: AestheticStyle): number => {
  const complexity = STYLE_COMPLEXITY[style];
  if (!complexity) return 5;
  return (complexity.cssComplexity + complexity.animationComplexity + complexity.performanceImpact) / 3;
};

export const getBestStylesForComplexity = (maxComplexity: number): StyleDefinition[] => {
  return Object.values(AESTHETIC_STYLES).filter(style => getStyleComplexityScore(style.id) <= maxComplexity);
};

// Style presets for quick application
export const STYLE_PRESETS = {
  minimal: ['swiss-international', 'soft-organic', 'neumorphism'],
  modern: ['glassmorphism', 'bento-grid', 'aurora-dreamscape'],
  bold: ['neon-brutalist', 'cyberpunk', '3d-depth'],
  luxury: ['dark-luxury', 'editorial-magazine', 'glassmorphism'],
  creative: ['aurora-dreamscape', 'neon-brutalist', 'editorial-magazine'],
  corporate: ['swiss-international', 'glassmorphism', 'bento-grid'],
  retro: ['retro-terminal', 'neon-brutalist', 'cyberpunk']
} as const;

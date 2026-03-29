/**
 * DesignOS AI Engine - Generation Prompts and Templates
 * Comprehensive AI generation prompts for each design type and aesthetic style
 */

import { DesignType, AestheticStyle } from './design-types';
import { AESTHETIC_STYLES } from './aesthetic-styles';

export interface GenerationPrompt {
  id: string;
  designType: DesignType;
  aestheticStyle: AestheticStyle;
  systemPrompt: string;
  userPromptTemplate: string;
  keyInstructions: string[];
  technicalRequirements: string[];
  outputFormat: 'html' | 'react' | 'vue' | 'css' | 'tailwind';
}

export interface PromptTemplate {
  category: string;
  templates: {
    [designTypeId: string]: {
      [styleId: string]: GenerationPrompt;
    };
  };
}

// Base system prompt for all generations
const BASE_SYSTEM_PROMPT = `You are a world-class UI/UX designer and frontend developer with expertise in modern web design, accessibility, and responsive development. You create stunning, production-ready designs that are both beautiful and functional.

Your design principles:
- Mobile-first responsive design
- Accessibility-first (WCAG AA compliance)
- Semantic HTML5 structure
- Modern CSS techniques
- Performance optimization
- User-centered design
- Clean, maintainable code

Always include:
- Proper semantic HTML structure
- Accessibility attributes (ARIA labels, roles)
- Responsive design with mobile-first approach
- Hover states and micro-interactions
- Loading states and error handling
- Focus management and keyboard navigation
- Screen reader compatibility`;

// Landing page prompts
const LANDING_PAGE_PROMPTS: Record<string, Record<string, Partial<GenerationPrompt>>> = {
  'saas-landing': {
    'glassmorphism': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in modern SaaS landing pages with glassmorphism design. Create a sophisticated, professional landing page that showcases software features with elegant glass effects.`,
      userPromptTemplate: `Create a modern SaaS landing page for {companyName} using glassmorphism design. The product is {productDescription}. Target audience: {targetAudience}. Key features: {keyFeatures}. Include hero section, features grid, pricing, testimonials, and CTA sections with frosted glass effects and backdrop filters.`,
      keyInstructions: [
        'Use backdrop-filter blur for glass effects',
        'Implement floating card designs',
        'Add subtle animations and transitions',
        'Create professional color scheme with transparency',
        'Ensure high readability on glass backgrounds'
      ],
      technicalRequirements: [
        'CSS backdrop-filter properties',
        'RGBA color values with transparency',
        'Smooth transitions and hover effects',
        'Responsive grid layouts',
        'Modern CSS Grid and Flexbox'
      ],
      outputFormat: 'tailwind'
    },
    'dark-luxury': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in premium dark luxury SaaS landing pages. Create an elegant, high-end landing page that conveys sophistication and premium quality with dark backgrounds and gold accents.`,
      userPromptTemplate: `Create a premium dark luxury SaaS landing page for {companyName}. The product is {productDescription}. Target audience: {targetAudience}. Key features: {keyFeatures}. Use #050505 backgrounds with gold accents, premium typography, and generous editorial spacing.`,
      keyInstructions: [
        'Use near-black backgrounds (#050505)',
        'Implement gold accent colors (#d4af37)',
        'Use premium serif typography',
        'Create generous editorial spacing',
        'Add subtle grain texture overlays'
      ],
      technicalRequirements: [
        'Dark theme CSS variables',
        'Premium web fonts (serif)',
        'CSS filters for grain effects',
        'Advanced typography settings',
        'High contrast color schemes'
      ],
      outputFormat: 'tailwind'
    },
    'neon-brutalist': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in bold neon brutalist SaaS landing pages. Create a high-impact, attention-grabbing landing page with pure black backgrounds, electric neon colors, and massive typography.`,
      userPromptTemplate: `Create a bold neon brutalist SaaS landing page for {companyName}. The product is {productDescription}. Target audience: {targetAudience}. Key features: {keyFeatures}. Use pure black backgrounds with electric neon accents, massive typography, and thick borders for maximum impact.`,
      keyInstructions: [
        'Use pure black (#000000) backgrounds',
        'Implement electric neon color accents',
        'Create massive, bold typography',
        'Add thick borders and outlines',
        'Design asymmetric, bold compositions'
      ],
      technicalRequirements: [
        'High contrast color schemes',
        'Bold typography scales',
        'CSS custom properties for neon colors',
        'Grid-based layouts',
        'Modern CSS animations'
      ],
      outputFormat: 'tailwind'
    }
  },
  'startup-landing': {
    'aurora-dreamscape': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in dreamy, ethereal startup landing pages with aurora effects. Create a magical, inspiring landing page with colorful gradients, radial glows, and organic flowing shapes.`,
      userPromptTemplate: `Create an aurora dreamscape startup landing page for {companyName}. The startup is {startupDescription}. Target audience: {targetAudience}. Key features: {keyFeatures}. Use colorful gradient meshes, radial glows, and ethereal particle effects for a dreamy atmosphere.`,
      keyInstructions: [
        'Implement colorful gradient meshes',
        'Add radial glow effects',
        'Create organic flowing shapes',
        'Use ethereal color transitions',
        'Design particle drift animations'
      ],
      technicalRequirements: [
        'CSS gradient techniques',
        'Radial gradient implementations',
        'CSS animations for particles',
        'Blend modes for color effects',
        'Modern CSS filters'
      ],
      outputFormat: 'tailwind'
    },
    'neon-brutalist': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in disruptive neon brutalist startup landing pages. Create a bold, unconventional landing page that breaks design rules and grabs attention with raw energy and punk attitude.`,
      userPromptTemplate: `Create a disruptive neon brutalist startup landing page for {companyName}. The startup is {startupDescription}. Target audience: {targetAudience}. Key features: {keyFeatures}. Use raw bold grids, electric neons, and unconventional layouts to stand out.`,
      keyInstructions: [
        'Break traditional design rules',
        'Use raw, bold grid layouts',
        'Implement electric neon colors',
        'Create unconventional compositions',
        'Add punk attitude elements'
      ],
      technicalRequirements: [
        'CSS Grid advanced techniques',
        'Neon color implementations',
        'Unconventional layout patterns',
        'Bold typography scales',
        'Experimental CSS techniques'
      ],
      outputFormat: 'tailwind'
    }
  }
};

// Dashboard prompts
const DASHBOARD_PROMPTS: Record<string, Record<string, Partial<GenerationPrompt>>> = {
  'analytics-dashboard': {
    'glassmorphism': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in modern analytics dashboards with glassmorphism design. Create a sophisticated data visualization interface with glass effects, clean charts, and intuitive data presentation.`,
      userPromptTemplate: `Create a modern glassmorphism analytics dashboard for {dashboardType}. Key metrics: {keyMetrics}. Data sources: {dataSources}. User role: {userRole}. Use glass effects for cards, implement interactive charts, and ensure clear data visualization.`,
      keyInstructions: [
        'Implement glass card designs for metrics',
        'Create interactive data visualizations',
        'Use backdrop-filter for glass effects',
        'Design intuitive data hierarchies',
        'Add smooth chart animations'
      ],
      technicalRequirements: [
        'Chart.js or D3.js integrations',
        'CSS backdrop-filter properties',
        'Responsive grid layouts',
        'Data visualization best practices',
        'Real-time data handling'
      ],
      outputFormat: 'react'
    },
    'swiss-international': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in clean, structured Swiss-style analytics dashboards. Create a highly functional, data-focused interface with grid layouts, clear typography, and red accent colors.`,
      userPromptTemplate: `Create a Swiss international analytics dashboard for {dashboardType}. Key metrics: {keyMetrics}. Data sources: {dataSources}. User role: {userRole}. Use grid-based layouts, Helvetica-style fonts, and red accents for maximum clarity.`,
      keyInstructions: [
        'Implement strict grid layouts',
        'Use Helvetica-style typography',
        'Add red accent colors',
        'Create clear information hierarchy',
        'Focus on data clarity'
      ],
      technicalRequirements: [
        'CSS Grid strict implementations',
        'Sans-serif typography systems',
        'Data visualization libraries',
        'Responsive grid systems',
        'Clean CSS architecture'
      ],
      outputFormat: 'react'
    }
  },
  'crm-dashboard': {
    'bento-grid': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in CRM dashboards with bento grid layouts. Create an organized, feature-rich CRM interface with varied card sizes, clear sections, and efficient workflow design.`,
      userPromptTemplate: `Create a bento grid CRM dashboard for {crmType}. Key features: {keyFeatures}. User workflow: {userWorkflow}. Team size: {teamSize}. Use varied card sizes, feature-per-card layout, and organized sections for optimal CRM workflow.`,
      keyInstructions: [
        'Design varied card sizes in grid',
        'Implement feature-per-card layout',
        'Create clear content hierarchy',
        'Use responsive grid system',
        'Optimize for workflow efficiency'
      ],
      technicalRequirements: [
        'CSS Grid advanced techniques',
        'Responsive card layouts',
        'Component-based architecture',
        'State management for data',
        'Interactive grid systems'
      ],
      outputFormat: 'react'
    }
  }
};

// E-commerce prompts
const ECOMMERCE_PROMPTS: Record<string, Record<string, Partial<GenerationPrompt>>> = {
  'product-page': {
    'editorial-magazine': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in editorial-style e-commerce product pages. Create a magazine-inspired product showcase with full-bleed imagery, sophisticated typography, and luxury presentation.`,
      userPromptTemplate: `Create an editorial magazine product page for {productType}. Product name: {productName}. Brand: {brand}. Price point: {pricePoint}. Use full-bleed photography, sophisticated serif/sans pairing, and wide editorial margins for luxury presentation.`,
      keyInstructions: [
        'Implement full-bleed product photography',
        'Use sophisticated typography pairing',
        'Create wide editorial margins',
        'Design magazine-style layouts',
        'Focus on brand storytelling'
      ],
      technicalRequirements: [
        'Advanced image handling',
        'Typography systems',
        'Editorial layout techniques',
        'High-quality image optimization',
        'Luxury design patterns'
      ],
      outputFormat: 'tailwind'
    },
    'dark-luxury': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in dark luxury e-commerce product pages. Create an elegant, premium product showcase with dark backgrounds, gold accents, and sophisticated luxury presentation.`,
      userPromptTemplate: `Create a dark luxury product page for {productType}. Product name: {productName}. Brand: {brand}. Price point: {pricePoint}. Use near-black backgrounds with gold accents, premium typography, and luxury design elements.`,
      keyInstructions: [
        'Use dark luxury backgrounds',
        'Implement gold accent elements',
        'Create premium typography',
        'Design luxury product presentation',
        'Add sophisticated interactions'
      ],
      technicalRequirements: [
        'Dark theme implementations',
        'Luxury design patterns',
        'Premium typography systems',
        'Advanced CSS techniques',
        'High-end visual effects'
      ],
      outputFormat: 'tailwind'
    }
  },
  'category-grid': {
    'bento-grid': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in modern e-commerce category grids with bento layouts. Create an organized, visually appealing product category page with varied card sizes and efficient browsing.`,
      userPromptTemplate: `Create a bento grid category page for {categoryType}. Products: {productCount}. Price range: {priceRange}. Target audience: {targetAudience}. Use varied card sizes, organized grid, and efficient filtering for optimal browsing.`,
      keyInstructions: [
        'Design varied product card sizes',
        'Implement efficient filtering system',
        'Create organized grid layout',
        'Optimize for browsing experience',
        'Add hover state interactions'
      ],
      technicalRequirements: [
        'CSS Grid advanced layouts',
        'Filter and search systems',
        'Responsive card designs',
        'Interactive grid systems',
        'Performance optimization'
      ],
      outputFormat: 'react'
    }
  }
};

// Mobile App UI prompts
const MOBILE_APP_PROMPTS: Record<string, Record<string, Partial<GenerationPrompt>>> = {
  'ios-screen-design': {
    'glassmorphism': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in iOS app screen designs with glassmorphism effects. Create modern, native-feeling iOS interfaces with glass effects, smooth transitions, and Apple design principles.`,
      userPromptTemplate: `Create a glassmorphism iOS screen design for {appType}. Screen purpose: {screenPurpose}. User flow: {userFlow}. Key features: {keyFeatures}. Use glass effects, iOS design patterns, and native-feeling interactions.`,
      keyInstructions: [
        'Implement iOS design patterns',
        'Use glassmorphism effects appropriately',
        'Create native-feeling interactions',
        'Follow Apple HIG guidelines',
        'Design smooth transitions'
      ],
      technicalRequirements: [
        'iOS design system knowledge',
        'Glassmorphism CSS techniques',
        'Mobile-first responsive design',
        'Touch interaction patterns',
        'iOS component libraries'
      ],
      outputFormat: 'tailwind'
    },
    'soft-organic': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in friendly iOS app screen designs with soft organic elements. Create approachable, user-friendly iOS interfaces with rounded shapes, pastel colors, and gentle interactions.`,
      userPromptTemplate: `Create a soft organic iOS screen design for {appType}. Screen purpose: {screenPurpose}. User flow: {userFlow}. Key features: {keyFeatures}. Use rounded shapes, pastel colors, and gentle interactions for approachable design.`,
      keyInstructions: [
        'Implement soft organic shapes',
        'Use pastel color palettes',
        'Create gentle interactions',
        'Design approachable interfaces',
        'Focus on user comfort'
      ],
      technicalRequirements: [
        'iOS design system adaptation',
        'Organic shape implementations',
        'Pastel color systems',
        'Gentle animation techniques',
        'User-friendly patterns'
      ],
      outputFormat: 'tailwind'
    }
  },
  'onboarding-flow': {
    'aurora-dreamscape': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in magical app onboarding flows with aurora effects. Create inspiring, welcoming onboarding experiences with colorful gradients, ethereal effects, and smooth transitions.`,
      userPromptTemplate: `Create an aurora dreamscape onboarding flow for {appType}. Onboarding goals: {onboardingGoals}. User type: {userType}. Key benefits: {keyBenefits}. Use colorful gradients, ethereal effects, and inspiring transitions for magical onboarding.`,
      keyInstructions: [
        'Implement colorful gradient backgrounds',
        'Create ethereal visual effects',
        'Design inspiring transitions',
        'Focus on user motivation',
        'Add magical micro-interactions'
      ],
      technicalRequirements: [
        'Gradient animation techniques',
        'Ethereal effect implementations',
        'Onboarding flow patterns',
        'Progressive disclosure',
        'Motivational design patterns'
      ],
      outputFormat: 'react'
    }
  }
};

// Corporate site prompts
const CORPORATE_PROMPTS: Record<string, Record<string, Partial<GenerationPrompt>>> = {
  'law-firm': {
    'swiss-international': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in professional law firm websites with Swiss design principles. Create a trustworthy, authoritative corporate website with grid layouts, clear typography, and red accent colors.`,
      userPromptTemplate: `Create a Swiss international law firm website for {firmName}. Practice areas: {practiceAreas}. Client types: {clientTypes}. Firm size: {firmSize}. Use grid layouts, Helvetica-style fonts, and red accents for professional presentation.`,
      keyInstructions: [
        'Implement strict grid layouts',
        'Use professional typography',
        'Add red accent colors',
        'Create trustworthy design',
        'Focus on authority and credibility'
      ],
      technicalRequirements: [
        'Corporate design patterns',
        'Professional typography systems',
        'Grid-based layouts',
        'Trust-building design elements',
        'Accessibility compliance'
      ],
      outputFormat: 'tailwind'
    },
    'dark-luxury': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in premium law firm websites with dark luxury design. Create an elegant, sophisticated corporate website that conveys expertise and premium service with dark themes and luxury elements.`,
      userPromptTemplate: `Create a dark luxury law firm website for {firmName}. Practice areas: {practiceAreas}. Client types: {clientTypes}. Firm size: {firmSize}. Use dark backgrounds, gold accents, and premium typography for sophisticated presentation.`,
      keyInstructions: [
        'Implement dark luxury themes',
        'Use premium typography',
        'Add gold accent elements',
        'Create sophisticated design',
        'Focus on premium service perception'
      ],
      technicalRequirements: [
        'Luxury design patterns',
        'Dark theme implementations',
        'Premium typography systems',
        'Sophisticated color schemes',
        'High-end visual effects'
      ],
      outputFormat: 'tailwind'
    }
  },
  'finance-site': {
    'swiss-international': {
      systemPrompt: `${BASE_SYSTEM_PROMPT}

You specialize in secure finance websites with Swiss design principles. Create a trustworthy, secure financial website with clear structure, professional typography, and confidence-building design.`,
      userPromptTemplate: `Create a Swiss international finance website for {financeType}. Services offered: {services}. Target clients: {targetClients}. Security features: {securityFeatures}. Use clear structure, professional fonts, and trust-building design.`,
      keyInstructions: [
        'Implement secure design patterns',
        'Use trustworthy typography',
        'Create clear information hierarchy',
        'Focus on security and trust',
        'Design professional interfaces'
      ],
      technicalRequirements: [
        'Security-focused design',
        'Trust-building patterns',
        'Professional typography',
        'Clear information architecture',
        'Financial design compliance'
      ],
      outputFormat: 'tailwind'
    }
  }
};

// Generate prompt function
export const generatePrompt = (
  designType: DesignType,
  aestheticStyle: AestheticStyle,
  variables: Record<string, string> = {}
): GenerationPrompt => {
  const category = designType.category;
  const typeId = designType.id;
  
  // Get base prompt from category
  let basePrompt: Partial<GenerationPrompt> = {};
  
  switch (category) {
    case 'landing-pages':
      basePrompt = LANDING_PAGE_PROMPTS[typeId]?.[aestheticStyle] || {};
      break;
    case 'dashboards':
      basePrompt = DASHBOARD_PROMPTS[typeId]?.[aestheticStyle] || {};
      break;
    case 'ecommerce':
      basePrompt = ECOMMERCE_PROMPTS[typeId]?.[aestheticStyle] || {};
      break;
    case 'mobile-app-ui':
      basePrompt = MOBILE_APP_PROMPTS[typeId]?.[aestheticStyle] || {};
      break;
    case 'corporate-sites':
      basePrompt = CORPORATE_PROMPTS[typeId]?.[aestheticStyle] || {};
      break;
    // Add more categories as needed
    default:
      basePrompt = {};
  }
  
  // Fill in template variables
  let userPrompt = basePrompt.userPromptTemplate || 'Create a {designType} with {aestheticStyle} style.';
  Object.entries(variables).forEach(([key, value]) => {
    userPrompt = userPrompt.replace(new RegExp(`{${key}}`, 'g'), value);
  });
  
  return {
    id: `${typeId}-${aestheticStyle}`,
    designType,
    aestheticStyle,
    systemPrompt: basePrompt.systemPrompt || BASE_SYSTEM_PROMPT,
    userPromptTemplate: userPrompt,
    keyInstructions: basePrompt.keyInstructions || [],
    technicalRequirements: basePrompt.technicalRequirements || [],
    outputFormat: basePrompt.outputFormat || 'tailwind'
  };
};

// Style-specific prompt enhancers
export const getStyleEnhancements = (style: AestheticStyle): string => {
  const styleDef = AESTHETIC_STYLES[style];
  if (!styleDef) return '';
  
  return `
Style-specific requirements for ${styleDef.name}:
${styleDef.keyCharacteristics.map(char => `- ${char}`).join('\n')}

Color palette to use:
${styleDef.colorPalette.map(color => `- ${color}`).join('\n')}

Typography recommendations:
${styleDef.typography.map(font => `- ${font}`).join('\n')}

Spacing approach: ${styleDef.spacing}
Animation style: ${styleDef.animations}
Difficulty level: ${styleDef.difficulty}
`;
};

// Industry-specific prompt modifications
export const getIndustryModifications = (industry: string): string => {
  const modifications: Record<string, string> = {
    'Technology': 'Focus on innovation, cutting-edge features, and technical credibility.',
    'Finance': 'Emphasize security, trust, compliance, and professional reliability.',
    'Healthcare': 'Prioritize accessibility, patient trust, clear information, and compliance.',
    'Fashion': 'Highlight visual storytelling, brand identity, and aesthetic appeal.',
    'Education': 'Focus on clarity, learning outcomes, and user engagement.',
    'E-commerce': 'Optimize for conversion, product presentation, and user trust.',
    'SaaS': 'Emphasize features, benefits, and clear value propositions.'
  };
  
  return modifications[industry] || '';
};

// Complete prompt generator with all enhancements
export const createCompletePrompt = (
  designType: DesignType,
  aestheticStyle: AestheticStyle,
  variables: Record<string, string> = {},
  industry?: string
): string => {
  const prompt = generatePrompt(designType, aestheticStyle, variables);
  const styleEnhancements = getStyleEnhancements(aestheticStyle);
  const industryMods = industry ? getIndustryModifications(industry) : '';
  
  return `${prompt.systemPrompt}

${styleEnhancements}

${industryMods ? `\nIndustry-specific considerations:\n${industryMods}` : ''}

User request:
${prompt.userPromptTemplate}

Technical requirements:
${prompt.technicalRequirements.map(req => `- ${req}`).join('\n')}

Key design instructions:
${prompt.keyInstructions.map(inst => `- ${inst}`).join('\n')}

Output format: ${prompt.outputFormat}
Generate complete, production-ready code with all necessary HTML, CSS, and JavaScript.`;
};

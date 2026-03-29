/**
 * DesignOS Agent Example Custom Skills
 * 
 * This file contains example custom skills that demonstrate capabilities
 * of the DesignOS agent system.
 */

import { CustomSkill, SkillTemplate, SkillVariable } from './custom-skills';

// Example: Dark SaaS Expert Skill
export const darkSaaSExpertSkill: CustomSkill = {
  id: 'dark-saas-expert',
  name: 'Dark SaaS Expert',
  trigger_patterns: ['dark saas', 'my style', 'as usual'],
  author: 'system',
  description: 'Specializes in modern dark-themed SaaS applications with blue-purple gradients',
  category: 'design',
  version: '1.0.0',
  created_at: new Date(),
  updated_at: new Date(),
  usage_count: 0,
  success_rate: 0,
  is_public: true,
  tags: ['dark', 'saas', 'modern', 'professional'],
  dna: {
    always_use: ['#080B10 background', 'Inter + Syne fonts', 'blue-purple gradient accents'],
    always_include: ['animated hero with particle system', 'glassmorphism feature cards', 'testimonial section with avatar grid', '3-tier pricing table'],
    never_use: ['light backgrounds', 'green color schemes', 'rounded sans-serif display fonts'],
    design_principles: ['high contrast', 'clean typography', 'consistent spacing'],
    workflow_preferences: ['hero first', 'features second', 'testimonials third', 'pricing fourth']
  },
  brand_kit: {
    primary_color: '#3B82F6',
    secondary_color: '#8B5CF6',
    background_color: '#080B10',
    fonts: ['Inter', 'Syne'],
    accent_colors: ['#60A5FA', '#A78BFA', '#C084FC'],
    spacing_scale: 1.2,
    border_radius: 8,
    shadow_preferences: ['large', 'colorful', 'blur']
  },
  custom_steps: [
    {
      id: 'setup_dark_theme',
      name: 'Setup Dark Theme',
      description: 'Initialize dark color scheme and high contrast',
      tool: 'setup_theme',
      parameters: {
        theme: 'dark',
        primary_color: '#3B82F6',
        secondary_color: '#8B5CF6',
        background_color: '#080B10'
      },
      quality_threshold: 85
    },
    {
      id: 'create_hero_section',
      name: 'Create Hero Section',
      description: 'Build animated hero with particle effects',
      tool: 'generate_hero',
      parameters: {
        style: 'modern',
        animation: 'particles',
        gradient: 'blue-purple'
      },
      depends_on: ['setup_dark_theme'],
      quality_threshold: 80
    },
    {
      id: 'add_feature_cards',
      name: 'Add Feature Cards',
      description: 'Create glassmorphism feature cards',
      tool: 'create_cards',
      parameters: {
        style: 'glassmorphism',
        count: 3,
        icons: true
      },
      depends_on: ['create_hero_section'],
      quality_threshold: 75
    },
    {
      id: 'add_testimonials',
      name: 'Add Testimonials',
      description: 'Add testimonial section with avatar grid',
      tool: 'create_testimonials',
      parameters: {
        layout: 'grid',
        avatars: true,
        ratings: true
      },
      depends_on: ['add_feature_cards'],
      quality_threshold: 70
    },
    {
      id: 'create_pricing',
      name: 'Create Pricing Table',
      description: 'Build 3-tier pricing table',
      tool: 'create_pricing',
      parameters: {
        tiers: 3,
        currency: 'USD',
        highlight: 'popular'
      },
      depends_on: ['add_testimonials'],
      quality_threshold: 80
    }
  ],
  quality_criteria: {
    overall_quality: 85,
    design_consistency: 90,
    color_contrast: 95,
    accessibility: 90,
    performance: 80
  }
};

// Example: Minimal Portfolio Skill
export const minimalPortfolioSkill: CustomSkill = {
  id: 'minimal-portfolio',
  name: 'Minimal Portfolio',
  trigger_patterns: ['minimal portfolio', 'clean design', 'simple'],
  author: 'system',
  description: 'Creates clean, minimal portfolio designs with focus on typography',
  category: 'design',
  version: '1.0.0',
  created_at: new Date(),
  updated_at: new Date(),
  usage_count: 0,
  success_rate: 0,
  is_public: true,
  tags: ['minimal', 'portfolio', 'clean', 'typography'],
  dna: {
    always_use: ['minimal design', 'clean typography', 'white space', 'grid layout'],
    always_include: ['project gallery', 'about section', 'contact form', 'skill tags'],
    never_use: ['complex animations', 'bright colors', 'cluttered layouts', 'heavy shadows'],
    design_principles: ['less is more', 'focus on content', 'readability first'],
    workflow_preferences: ['about first', 'projects second', 'contact third']
  },
  brand_kit: {
    primary_color: '#000000',
    background_color: '#FFFFFF',
    fonts: ['Inter', 'Space Grotesk'],
    spacing_scale: 1.5,
    border_radius: 0,
    shadow_preferences: ['subtle', 'minimal']
  },
  custom_steps: [
    {
      id: 'setup_minimal_theme',
      name: 'Setup Minimal Theme',
      description: 'Initialize minimal black and white theme',
      tool: 'setup_theme',
      parameters: {
        theme: 'minimal',
        primary_color: '#000000',
        background_color: '#FFFFFF'
      },
      quality_threshold: 90
    },
    {
      id: 'create_typography',
      name: 'Create Typography System',
      description: 'Setup clean typography hierarchy',
      tool: 'create_typography',
      parameters: {
        fonts: ['Inter', 'Space Grotesk'],
        scale: 'type-scale',
        line_height: 1.6
      },
      depends_on: ['setup_minimal_theme'],
      quality_threshold: 85
    },
    {
      id: 'create_about_section',
      name: 'Create About Section',
      description: 'Build clean about section with focus on content',
      tool: 'create_about',
      parameters: {
        layout: 'centered',
        photo: true,
        bio: true
      },
      depends_on: ['create_typography'],
      quality_threshold: 80
    },
    {
      id: 'create_project_gallery',
      name: 'Create Project Gallery',
      description: 'Build clean project grid gallery',
      tool: 'create_gallery',
      parameters: {
        layout: 'grid',
        hover: 'subtle',
        filters: true
      },
      depends_on: ['create_about_section'],
      quality_threshold: 75
    },
    {
      id: 'create_contact_form',
      name: 'Create Contact Form',
      description: 'Build minimal contact form',
      tool: 'create_contact',
      parameters: {
        style: 'minimal',
        fields: ['name', 'email', 'message'],
        validation: true
      },
      depends_on: ['create_project_gallery'],
      quality_threshold: 80
    }
  ],
  quality_criteria: {
    overall_quality: 90,
    design_consistency: 95,
    typography_quality: 95,
    accessibility: 85,
    performance: 90
  }
};

// Export all example skills
export const exampleSkills = {
  darkSaaSExpertSkill,
  minimalPortfolioSkill
};

export default exampleSkills;

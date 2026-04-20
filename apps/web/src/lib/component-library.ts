"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for component library
export interface ComponentLibraryItem {
  id: string
  name: string
  category: ComponentCategory
  subcategory?: string
  description: string
  tags: string[]
  thumbnail: string
  preview: string
  code: ComponentCode
  props: ComponentProp[]
  variants: ComponentVariant[]
  dependencies: string[]
  accessibility: AccessibilityInfo
  performance: PerformanceInfo
  metadata: ComponentMetadata
}

export type ComponentCategory = 
  | 'layout'
  | 'navigation'
  | 'forms'
  | 'data-display'
  | 'feedback'
  | 'media'
  | 'typography'
  | 'buttons'
  | 'cards'
  | 'modals'
  | 'charts'
  | 'utilities'

export interface ComponentCode {
  html: string
  react: string
  vue: string
  angular: string
  svelte: string
  css: string
  javascript: string
}

export interface ComponentProp {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'function'
  required: boolean
  defaultValue?: any
  description: string
  options?: string[]
}

export interface ComponentVariant {
  id: string
  name: string
  description: string
  props: Record<string, any>
  preview: string
}

export interface AccessibilityInfo {
  wcagLevel: 'A' | 'AA' | 'AAA'
  hasAriaLabels: boolean
  hasKeyboardNavigation: boolean
  hasScreenReaderSupport: boolean
  hasColorContrast: boolean
  hasFocusManagement: boolean
  notes: string[]
}

export interface PerformanceInfo {
  bundleSize: number
  renderTime: number
  accessibilityScore: number
  seoScore: number
  bestPracticesScore: number
  recommendations: string[]
}

export interface ComponentMetadata {
  author: string
  version: string
  created: string
  lastModified: string
  downloads: number
  rating: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  license: string
}

// Component Library Manager
export class ComponentLibraryManager {
  private components: Map<string, ComponentLibraryItem> = new Map()
  private categories: Set<ComponentCategory> = new Set()

  constructor() {
    this.initializeDefaultComponents()
  }

  private initializeDefaultComponents() {
    // Layout Components
    this.addComponent(this.createLayoutComponent('container', 'Container', 'Responsive container with max-width and padding'))
    this.addComponent(this.createLayoutComponent('grid', 'Grid', 'CSS Grid layout system'))
    this.addComponent(this.createLayoutComponent('flex', 'Flexbox', 'Flexbox layout container'))
    this.addComponent(this.createLayoutComponent('section', 'Section', 'Page section with spacing'))
    this.addComponent(this.createLayoutComponent('divider', 'Divider', 'Horizontal or vertical divider'))
    this.addComponent(this.createLayoutComponent('spacer', 'Spacer', 'Flexible spacing component'))

    // Navigation Components
    this.addComponent(this.createNavigationComponent('navbar', 'Navigation Bar', 'Main navigation with menu items'))
    this.addComponent(this.createNavigationComponent('sidebar', 'Sidebar', 'Collapsible sidebar navigation'))
    this.addComponent(this.createNavigationComponent('breadcrumb', 'Breadcrumb', 'Breadcrumb navigation'))
    this.addComponent(this.createNavigationComponent('pagination', 'Pagination', 'Page navigation controls'))
    this.addComponent(this.createNavigationComponent('tabs', 'Tabs', 'Tabbed content interface'))
    this.addComponent(this.createNavigationComponent('menu', 'Menu', 'Dropdown menu component'))

    // Form Components
    this.addComponent(this.createFormComponent('input', 'Input Field', 'Text input with validation'))
    this.addComponent(this.createFormComponent('textarea', 'Textarea', 'Multi-line text input'))
    this.addComponent(this.createFormComponent('select', 'Select Dropdown', 'Dropdown selection component'))
    this.addComponent(this.createFormComponent('checkbox', 'Checkbox', 'Checkbox input component'))
    this.addComponent(this.createFormComponent('radio', 'Radio Button', 'Radio button group'))
    this.addComponent(this.createFormComponent('switch', 'Toggle Switch', 'On/off toggle switch'))
    this.addComponent(this.createFormComponent('slider', 'Range Slider', 'Numeric range slider'))
    this.addComponent(this.createFormComponent('datepicker', 'Date Picker', 'Calendar date selection'))

    // Data Display Components
    this.addComponent(this.createDataDisplayComponent('table', 'Data Table', 'Sortable data table'))
    this.addComponent(this.createDataDisplayComponent('list', 'List', 'Ordered/unordered list'))
    this.addComponent(this.createDataDisplayComponent('card', 'Card', 'Content card with header/body/footer'))
    this.addComponent(this.createDataDisplayComponent('accordion', 'Accordion', 'Collapsible content sections'))
    this.addComponent(this.createDataDisplayComponent('timeline', 'Timeline', 'Vertical/horizontal timeline'))
    this.addComponent(this.createDataDisplayComponent('tree', 'Tree View', 'Hierarchical tree structure'))

    // Feedback Components
    this.addComponent(this.createFeedbackComponent('alert', 'Alert', 'Alert/notification message'))
    this.addComponent(this.createFeedbackComponent('toast', 'Toast', 'Temporary notification toast'))
    this.addComponent(this.createFeedbackComponent('modal', 'Modal', 'Modal dialog overlay'))
    this.addComponent(this.createFeedbackComponent('tooltip', 'Tooltip', 'Hover tooltip'))
    this.addComponent(this.createFeedbackComponent('progress', 'Progress Bar', 'Progress indicator'))
    this.addComponent(this.createFeedbackComponent('spinner', 'Loading Spinner', 'Animated loading indicator'))
    this.addComponent(this.createFeedbackComponent('skeleton', 'Skeleton', 'Content loading skeleton'))

    // Media Components
    this.addComponent(this.createMediaComponent('image', 'Image', 'Responsive image with lazy loading'))
    this.addComponent(this.createMediaComponent('video', 'Video Player', 'HTML5 video player'))
    this.addComponent(this.createMediaComponent('audio', 'Audio Player', 'HTML5 audio player'))
    this.addComponent(this.createMediaComponent('carousel', 'Image Carousel', 'Image slider/carousel'))
    this.addComponent(this.createMediaComponent('gallery', 'Gallery', 'Image gallery with lightbox'))
    this.addComponent(this.createMediaComponent('avatar', 'Avatar', 'User avatar with fallback'))

    // Typography Components
    this.addComponent(this.createTypographyComponent('heading', 'Heading', 'Semantic heading component'))
    this.addComponent(this.createTypographyComponent('text', 'Text', 'Styled text component'))
    this.addComponent(this.createTypographyComponent('quote', 'Blockquote', 'Quoted text component'))
    this.addComponent(this.createTypographyComponent('code', 'Code Block', 'Syntax-highlighted code'))
    this.addComponent(this.createTypographyComponent('label', 'Label', 'Form label component'))

    // Button Components
    this.addComponent(this.createButtonComponent('button', 'Button', 'Standard button component'))
    this.addComponent(this.createButtonComponent('button-group', 'Button Group', 'Grouped button set'))
    this.addComponent(this.createButtonComponent('icon-button', 'Icon Button', 'Button with icon'))
    this.addComponent(this.createButtonComponent('floating-button', 'Floating Action', 'Floating action button'))

    // Modal Components
    this.addComponent(this.createModalComponent('dialog', 'Dialog', 'Modal dialog component'))
    this.addComponent(this.createModalComponent('drawer', 'Drawer', 'Slide-out drawer'))
    this.addComponent(this.createModalComponent('popover', 'Popover', 'Popover overlay'))
    this.addComponent(this.createModalComponent('fullscreen', 'Fullscreen', 'Fullscreen modal'))

    // Chart Components
    this.addComponent(this.createChartComponent('line-chart', 'Line Chart', 'Line chart visualization'))
    this.addComponent(this.createChartComponent('bar-chart', 'Bar Chart', 'Bar chart visualization'))
    this.addComponent(this.createChartComponent('pie-chart', 'Pie Chart', 'Pie chart visualization'))
    this.addComponent(this.createChartComponent('area-chart', 'Area Chart', 'Area chart visualization'))
    this.addComponent(this.createChartComponent('scatter-plot', 'Scatter Plot', 'Scatter plot visualization'))

    // Utility Components
    this.addComponent(this.createUtilityComponent('badge', 'Badge', 'Status badge component'))
    this.addComponent(this.createUtilityComponent('chip', 'Chip', 'Filter/select chip'))
    this.addComponent(this.createUtilityComponent('tag', 'Tag', 'Content tag component'))
    this.addComponent(this.createUtilityComponent('divider', 'Divider', 'Visual divider'))
    this.addComponent(this.createUtilityComponent('overlay', 'Overlay', 'Backdrop overlay'))
  }

  private createLayoutComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'layout',
      description,
      tags: ['layout', 'responsive', 'container'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateLayoutProps(id),
      variants: this.generateLayoutVariants(id),
      dependencies: ['react', 'styled-components'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Semantic HTML5 elements used', 'Proper heading hierarchy maintained']
      },
      performance: {
        bundleSize: 1024,
        renderTime: 16,
        accessibilityScore: 95,
        seoScore: 90,
        bestPracticesScore: 88,
        recommendations: ['Use CSS Grid for better performance', 'Consider CSS containment']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.0.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 1250,
        rating: 4.8,
        difficulty: 'beginner',
        license: 'MIT'
      }
    }
  }

  private createNavigationComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'navigation',
      description,
      tags: ['navigation', 'menu', 'interactive'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateNavigationProps(id),
      variants: this.generateNavigationVariants(id),
      dependencies: ['react', 'react-router-dom'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['ARIA navigation landmarks used', 'Skip navigation implemented']
      },
      performance: {
        bundleSize: 2048,
        renderTime: 24,
        accessibilityScore: 92,
        seoScore: 85,
        bestPracticesScore: 90,
        recommendations: ['Use CSS transitions instead of JavaScript animations', 'Implement virtual scrolling for large menus']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.2.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 2100,
        rating: 4.6,
        difficulty: 'intermediate',
        license: 'MIT'
      }
    }
  }

  private createFormComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'forms',
      description,
      tags: ['form', 'input', 'validation'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateFormProps(id),
      variants: this.generateFormVariants(id),
      dependencies: ['react', 'react-hook-form'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Form labels properly associated', 'Error announcements implemented']
      },
      performance: {
        bundleSize: 1536,
        renderTime: 20,
        accessibilityScore: 94,
        seoScore: 88,
        bestPracticesScore: 92,
        recommendations: ['Debounce validation input', 'Use CSS for form styling']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.1.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 3200,
        rating: 4.7,
        difficulty: 'intermediate',
        license: 'MIT'
      }
    }
  }

  private createDataDisplayComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'data-display',
      description,
      tags: ['data', 'display', 'table'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateDataDisplayProps(id),
      variants: this.generateDataDisplayVariants(id),
      dependencies: ['react', 'react-table'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Data table headers properly marked', 'Sort indicators accessible']
      },
      performance: {
        bundleSize: 3072,
        renderTime: 32,
        accessibilityScore: 90,
        seoScore: 82,
        bestPracticesScore: 85,
        recommendations: ['Implement virtual scrolling for large datasets', 'Use CSS containment for table cells']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.3.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 2800,
        rating: 4.5,
        difficulty: 'intermediate',
        license: 'MIT'
      }
    }
  }

  private createFeedbackComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'feedback',
      description,
      tags: ['feedback', 'notification', 'alert'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateFeedbackProps(id),
      variants: this.generateFeedbackVariants(id),
      dependencies: ['react', 'framer-motion'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Alert roles properly implemented', 'Focus trapping in modals']
      },
      performance: {
        bundleSize: 1280,
        renderTime: 18,
        accessibilityScore: 96,
        seoScore: 91,
        bestPracticesScore: 94,
        recommendations: ['Use CSS animations instead of JavaScript', 'Implement proper cleanup for timers']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.0.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 4100,
        rating: 4.9,
        difficulty: 'beginner',
        license: 'MIT'
      }
    }
  }

  private createMediaComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'media',
      description,
      tags: ['media', 'image', 'video'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateMediaProps(id),
      variants: this.generateMediaVariants(id),
      dependencies: ['react', 'react-intersection-observer'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Alt text required for images', 'Video captions supported']
      },
      performance: {
        bundleSize: 2560,
        renderTime: 28,
        accessibilityScore: 88,
        seoScore: 86,
        bestPracticesScore: 90,
        recommendations: ['Implement lazy loading', 'Optimize image formats (WebP)']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.1.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 1900,
        rating: 4.4,
        difficulty: 'intermediate',
        license: 'MIT'
      }
    }
  }

  private createTypographyComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'typography',
      description,
      tags: ['typography', 'text', 'heading'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateTypographyProps(id),
      variants: this.generateTypographyVariants(id),
      dependencies: ['react'],
      accessibility: {
        wcagLevel: 'AAA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Semantic HTML5 headings used', 'Proper text contrast ratios']
      },
      performance: {
        bundleSize: 512,
        renderTime: 12,
        accessibilityScore: 98,
        seoScore: 95,
        bestPracticesScore: 96,
        recommendations: ['Use system fonts for better performance', 'Implement font loading optimization']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.0.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 3500,
        rating: 4.8,
        difficulty: 'beginner',
        license: 'MIT'
      }
    }
  }

  private createButtonComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'buttons',
      description,
      tags: ['button', 'interactive', 'click'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateButtonProps(id),
      variants: this.generateButtonVariants(id),
      dependencies: ['react'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Button states clearly indicated', 'Proper focus styles implemented']
      },
      performance: {
        bundleSize: 768,
        renderTime: 14,
        accessibilityScore: 94,
        seoScore: 89,
        bestPracticesScore: 92,
        recommendations: ['Use CSS transitions for hover states', 'Avoid inline JavaScript']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.2.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 5200,
        rating: 4.9,
        difficulty: 'beginner',
        license: 'MIT'
      }
    }
  }

  private createModalComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'modals',
      description,
      tags: ['modal', 'dialog', 'overlay'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateModalProps(id),
      variants: this.generateModalVariants(id),
      dependencies: ['react', 'react-portal'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Focus trapping implemented', 'Escape key handling']
      },
      performance: {
        bundleSize: 1792,
        renderTime: 22,
        accessibilityScore: 92,
        seoScore: 84,
        bestPracticesScore: 88,
        recommendations: ['Use React.memo for optimization', 'Implement proper cleanup']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.1.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 2300,
        rating: 4.6,
        difficulty: 'intermediate',
        license: 'MIT'
      }
    }
  }

  private createChartComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'charts',
      description,
      tags: ['chart', 'visualization', 'data'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateChartProps(id),
      variants: this.generateChartVariants(id),
      dependencies: ['react', 'd3', 'recharts'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Data table alternative provided', 'Chart descriptions included']
      },
      performance: {
        bundleSize: 4096,
        renderTime: 45,
        accessibilityScore: 86,
        seoScore: 78,
        bestPracticesScore: 82,
        recommendations: ['Implement canvas rendering for large datasets', 'Use data virtualization']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.0.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 1500,
        rating: 4.3,
        difficulty: 'advanced',
        license: 'MIT'
      }
    }
  }

  private createUtilityComponent(id: string, name: string, description: string): ComponentLibraryItem {
    return {
      id,
      name,
      category: 'utilities',
      description,
      tags: ['utility', 'helper', 'display'],
      thumbnail: `/components/thumbnails/${id}.png`,
      preview: `/components/previews/${id}.html`,
      code: this.generateComponentCode(id, name),
      props: this.generateUtilityProps(id),
      variants: this.generateUtilityVariants(id),
      dependencies: ['react'],
      accessibility: {
        wcagLevel: 'AA',
        hasAriaLabels: true,
        hasKeyboardNavigation: true,
        hasScreenReaderSupport: true,
        hasColorContrast: true,
        hasFocusManagement: true,
        notes: ['Semantic meaning preserved', 'Color not used as sole indicator']
      },
      performance: {
        bundleSize: 384,
        renderTime: 8,
        accessibilityScore: 96,
        seoScore: 92,
        bestPracticesScore: 94,
        recommendations: ['Use CSS custom properties', 'Avoid unnecessary wrapper elements']
      },
      metadata: {
        author: 'DesignOS Team',
        version: '1.0.0',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        downloads: 2900,
        rating: 4.7,
        difficulty: 'beginner',
        license: 'MIT'
      }
    }
  }

  // Helper methods for generating component data
  private generateComponentCode(id: string, name: string): ComponentCode {
    return {
      html: `<div class="${id}">${name} Component</div>`,
      react: `import React from 'react';\n\nexport const ${name.replace(/\s+/g, '')}: React.FC = () => {\n  return <div className="${id}">${name} Component</div>;\n};`,
      vue: `<template>\n  <div class="${id}">${name} Component</div>\n</template>\n\n<script>\nexport default {\n  name: '${name}'\n};\n</script>`,
      angular: `import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-${id}',\n  template: \`<div class="${id}">${name} Component</div>\`\n})\nexport class ${name.replace(/\s+/g, '')}Component {}`,
      svelte: `<div class="${id}">${name} Component</div>\n\n<script>\n  export let props = {};\n</script>`,
      css: `.${id} {\n  /* Component styles */\n}`,
      javascript: `// ${name} component\nconsole.log('${name} component loaded');`
    }
  }

  private generateLayoutProps(id: string): ComponentProp[] {
    return [
      { name: 'maxWidth', type: 'string', required: false, defaultValue: '1200px', description: 'Maximum width of container' },
      { name: 'padding', type: 'string', required: false, defaultValue: '1rem', description: 'Padding spacing' },
      { name: 'centered', type: 'boolean', required: false, defaultValue: true, description: 'Center the container horizontally' }
    ]
  }

  private generateNavigationProps(id: string): ComponentProp[] {
    return [
      { name: 'items', type: 'array', required: true, description: 'Navigation items array' },
      { name: 'active', type: 'string', required: false, description: 'Currently active item' },
      { name: 'orientation', type: 'string', required: false, defaultValue: 'horizontal', options: ['horizontal', 'vertical'], description: 'Navigation orientation' }
    ]
  }

  private generateFormProps(id: string): ComponentProp[] {
    return [
      { name: 'value', type: 'string', required: false, description: 'Input value' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder text' },
      { name: 'required', type: 'boolean', required: false, defaultValue: false, description: 'Field is required' },
      { name: 'disabled', type: 'boolean', required: false, defaultValue: false, description: 'Field is disabled' }
    ]
  }

  private generateDataDisplayProps(id: string): ComponentProp[] {
    return [
      { name: 'data', type: 'array', required: true, description: 'Data to display' },
      { name: 'columns', type: 'array', required: true, description: 'Column configuration' },
      { name: 'sortable', type: 'boolean', required: false, defaultValue: false, description: 'Enable sorting' }
    ]
  }

  private generateFeedbackProps(id: string): ComponentProp[] {
    return [
      { name: 'type', type: 'string', required: false, defaultValue: 'info', options: ['info', 'success', 'warning', 'error'], description: 'Alert type' },
      { name: 'message', type: 'string', required: true, description: 'Alert message' },
      { name: 'dismissible', type: 'boolean', required: false, defaultValue: false, description: 'Can be dismissed' }
    ]
  }

  private generateMediaProps(id: string): ComponentProp[] {
    return [
      { name: 'src', type: 'string', required: true, description: 'Media source URL' },
      { name: 'alt', type: 'string', required: false, description: 'Alternative text for images' },
      { name: 'lazy', type: 'boolean', required: false, defaultValue: true, description: 'Enable lazy loading' }
    ]
  }

  private generateTypographyProps(id: string): ComponentProp[] {
    return [
      { name: 'variant', type: 'string', required: false, defaultValue: 'body', options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'body', 'caption'], description: 'Text variant' },
      { name: 'weight', type: 'string', required: false, defaultValue: 'normal', options: ['normal', 'medium', 'semibold', 'bold'], description: 'Font weight' },
      { name: 'color', type: 'string', required: false, description: 'Text color' }
    ]
  }

  private generateButtonProps(id: string): ComponentProp[] {
    return [
      { name: 'variant', type: 'string', required: false, defaultValue: 'primary', options: ['primary', 'secondary', 'outline', 'ghost'], description: 'Button variant' },
      { name: 'size', type: 'string', required: false, defaultValue: 'medium', options: ['small', 'medium', 'large'], description: 'Button size' },
      { name: 'disabled', type: 'boolean', required: false, defaultValue: false, description: 'Button is disabled' }
    ]
  }

  private generateModalProps(id: string): ComponentProp[] {
    return [
      { name: 'open', type: 'boolean', required: true, description: 'Modal is open' },
      { name: 'onClose', type: 'function', required: true, description: 'Close handler function' },
      { name: 'size', type: 'string', required: false, defaultValue: 'medium', options: ['small', 'medium', 'large', 'fullscreen'], description: 'Modal size' }
    ]
  }

  private generateChartProps(id: string): ComponentProp[] {
    return [
      { name: 'data', type: 'array', required: true, description: 'Chart data' },
      { name: 'width', type: 'number', required: false, defaultValue: 400, description: 'Chart width' },
      { name: 'height', type: 'number', required: false, defaultValue: 300, description: 'Chart height' }
    ]
  }

  private generateUtilityProps(id: string): ComponentProp[] {
    return [
      { name: 'variant', type: 'string', required: false, defaultValue: 'default', description: 'Component variant' },
      { name: 'size', type: 'string', required: false, description: 'Component size' },
      { name: 'color', type: 'string', required: false, description: 'Component color' }
    ]
  }

  private generateLayoutVariants(id: string): ComponentVariant[] {
    return [
      { id: 'fluid', name: 'Fluid', description: 'Full-width container', props: { maxWidth: 'none' }, preview: `/components/previews/${id}-fluid.html` },
      { id: 'fixed', name: 'Fixed', description: 'Fixed width container', props: { maxWidth: '1200px' }, preview: `/components/previews/${id}-fixed.html` }
    ]
  }

  private generateNavigationVariants(id: string): ComponentVariant[] {
    return [
      { id: 'horizontal', name: 'Horizontal', description: 'Horizontal navigation', props: { orientation: 'horizontal' }, preview: `/components/previews/${id}-horizontal.html` },
      { id: 'vertical', name: 'Vertical', description: 'Vertical navigation', props: { orientation: 'vertical' }, preview: `/components/previews/${id}-vertical.html` }
    ]
  }

  private generateFormVariants(id: string): ComponentVariant[] {
    return [
      { id: 'outlined', name: 'Outlined', description: 'Outlined input style', props: { variant: 'outlined' }, preview: `/components/previews/${id}-outlined.html` },
      { id: 'filled', name: 'Filled', description: 'Filled input style', props: { variant: 'filled' }, preview: `/components/previews/${id}-filled.html` }
    ]
  }

  private generateDataDisplayVariants(id: string): ComponentVariant[] {
    return [
      { id: 'striped', name: 'Striped', description: 'Striped table rows', props: { striped: true }, preview: `/components/previews/${id}-striped.html` },
      { id: 'bordered', name: 'Bordered', description: 'Bordered table', props: { bordered: true }, preview: `/components/previews/${id}-bordered.html` }
    ]
  }

  private generateFeedbackVariants(id: string): ComponentVariant[] {
    return [
      { id: 'success', name: 'Success', description: 'Success alert', props: { type: 'success' }, preview: `/components/previews/${id}-success.html` },
      { id: 'error', name: 'Error', description: 'Error alert', props: { type: 'error' }, preview: `/components/previews/${id}-error.html` }
    ]
  }

  private generateMediaVariants(id: string): ComponentVariant[] {
    return [
      { id: 'responsive', name: 'Responsive', description: 'Responsive media', props: { responsive: true }, preview: `/components/previews/${id}-responsive.html` },
      { id: 'fixed', name: 'Fixed', description: 'Fixed size media', props: { responsive: false }, preview: `/components/previews/${id}-fixed.html` }
    ]
  }

  private generateTypographyVariants(id: string): ComponentVariant[] {
    return [
      { id: 'heading', name: 'Heading', description: 'Heading text', props: { variant: 'h1' }, preview: `/components/previews/${id}-heading.html` },
      { id: 'body', name: 'Body', description: 'Body text', props: { variant: 'body' }, preview: `/components/previews/${id}-body.html` }
    ]
  }

  private generateButtonVariants(id: string): ComponentVariant[] {
    return [
      { id: 'primary', name: 'Primary', description: 'Primary button', props: { variant: 'primary' }, preview: `/components/previews/${id}-primary.html` },
      { id: 'secondary', name: 'Secondary', description: 'Secondary button', props: { variant: 'secondary' }, preview: `/components/previews/${id}-secondary.html` }
    ]
  }

  private generateModalVariants(id: string): ComponentVariant[] {
    return [
      { id: 'small', name: 'Small', description: 'Small modal', props: { size: 'small' }, preview: `/components/previews/${id}-small.html` },
      { id: 'large', name: 'Large', description: 'Large modal', props: { size: 'large' }, preview: `/components/previews/${id}-large.html` }
    ]
  }

  private generateChartVariants(id: string): ComponentVariant[] {
    return [
      { id: 'interactive', name: 'Interactive', description: 'Interactive chart', props: { interactive: true }, preview: `/components/previews/${id}-interactive.html` },
      { id: 'static', name: 'Static', description: 'Static chart', props: { interactive: false }, preview: `/components/previews/${id}-static.html` }
    ]
  }

  private generateUtilityVariants(id: string): ComponentVariant[] {
    return [
      { id: 'default', name: 'Default', description: 'Default variant', props: { variant: 'default' }, preview: `/components/previews/${id}-default.html` },
      { id: 'custom', name: 'Custom', description: 'Custom variant', props: { variant: 'custom' }, preview: `/components/previews/${id}-custom.html` }
    ]
  }

  // Component Management Methods
  addComponent(component: ComponentLibraryItem) {
    this.components.set(component.id, component)
    this.categories.add(component.category)
  }

  getComponent(id: string): ComponentLibraryItem | undefined {
    return this.components.get(id)
  }

  getAllComponents(): ComponentLibraryItem[] {
    return Array.from(this.components.values())
  }

  getComponentsByCategory(category: ComponentCategory): ComponentLibraryItem[] {
    return this.getAllComponents().filter(comp => comp.category === category)
  }

  searchComponents(query: string): ComponentLibraryItem[] {
    const lowerQuery = query.toLowerCase()
    return this.getAllComponents().filter(comp => 
      comp.name.toLowerCase().includes(lowerQuery) ||
      comp.description.toLowerCase().includes(lowerQuery) ||
      comp.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      comp.category.toLowerCase().includes(lowerQuery)
    )
  }

  getCategories(): ComponentCategory[] {
    return Array.from(this.categories)
  }

  // Export component code
  exportComponent(id: string, format: keyof ComponentCode): string | null {
    const component = this.getComponent(id)
    if (!component) return null
    
    return component.code[format]
  }

  // Get component statistics
  getStatistics() {
    const allComponents = this.getAllComponents()
    const categoryStats = this.getCategories().map(category => ({
      category,
      count: allComponents.filter(comp => comp.category === category).length
    }))

    return {
      totalComponents: allComponents.length,
      totalCategories: this.getCategories().length,
      categoryStats,
      averageRating: allComponents.reduce((sum, comp) => sum + comp.metadata.rating, 0) / allComponents.length,
      totalDownloads: allComponents.reduce((sum, comp) => sum + comp.metadata.downloads, 0)
    }
  }
}

// React hook for component library
export function useComponentLibrary() {
  const libraryRef = useRef<ComponentLibraryManager | undefined>(undefined)
  const [components, setComponents] = useState<ComponentLibraryItem[]>([])
  const [selectedComponent, setSelectedComponent] = useState<ComponentLibraryItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | ''>('')

  useEffect(() => {
    libraryRef.current = new ComponentLibraryManager()
    setComponents(libraryRef.current.getAllComponents())
  }, [])

  const searchComponents = useCallback((query: string) => {
    setSearchQuery(query)
    if (!libraryRef.current) return []
    
    let results = libraryRef.current.searchComponents(query)
    
    if (selectedCategory) {
      results = results.filter(comp => comp.category === selectedCategory)
    }
    
    return results
  }, [selectedCategory])

  const getComponent = useCallback((id: string) => {
    return libraryRef.current?.getComponent(id)
  }, [])

  const exportComponent = useCallback((id: string, format: keyof ComponentCode) => {
    return libraryRef.current?.exportComponent(id, format) || null
  }, [])

  const getComponentsByCategory = useCallback((category: ComponentCategory) => {
    return libraryRef.current?.getComponentsByCategory(category) || []
  }, [])

  const getStatistics = useCallback(() => {
    return libraryRef.current?.getStatistics()
  }, [])

  return {
    components: searchQuery || selectedCategory 
      ? searchComponents(searchQuery)
      : components,
    selectedComponent,
    setSelectedComponent,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    getComponent,
    exportComponent,
    getComponentsByCategory,
    getStatistics
  }
}

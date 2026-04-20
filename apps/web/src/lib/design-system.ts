"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for design system tokens
export interface DesignToken {
  id: string
  name: string
  category: TokenCategory
  type: TokenType
  value: string | number
  description?: string
  references?: string[]
  metadata?: TokenMetadata
}

export type TokenCategory = 
  | 'colors'
  | 'typography'
  | 'spacing'
  | 'borders'
  | 'shadows'
  | 'z-index'
  | 'breakpoints'
  | 'animations'
  | 'gradients'
  | 'effects'

export type TokenType = 
  | 'color'
  | 'font-family'
  | 'font-size'
  | 'font-weight'
  | 'line-height'
  | 'letter-spacing'
  | 'spacing'
  | 'border-radius'
  | 'border-width'
  | 'border-style'
  | 'shadow'
  | 'z-index'
  | 'breakpoint'
  | 'duration'
  | 'easing'
  | 'gradient'
  | 'blur'
  | 'opacity'

export interface TokenMetadata {
  editable: boolean
  global: boolean
  themeable: boolean
  deprecated?: boolean
  deprecationMessage?: string
  version?: string
  lastModified?: string
}

export interface DesignSystem {
  id: string
  name: string
  description?: string
  version: string
  tokens: DesignToken[]
  themes: Theme[]
  exports: Export[]
  metadata: SystemMetadata
}

export interface Theme {
  id: string
  name: string
  type: 'light' | 'dark' | 'custom'
  tokens: Record<string, any>
  baseTheme?: string
  metadata?: {
    created: string
    lastModified: string
    author?: string
  }
}

export interface Export {
  id: string
  name: string
  format: ExportFormat
  config: ExportConfig
  lastExport?: string
}

export type ExportFormat = 
  | 'css'
  | 'scss'
  | 'less'
  | 'css-variables'
  | 'json'
  | 'tailwind'
  | 'style-dictionary'
  | 'figma-tokens'

export interface ExportConfig {
  prefix?: string
  formatting?: 'camelCase' | 'kebab-case' | 'snake_case'
  includeMetadata?: boolean
  groupByCategory?: boolean
  minify?: boolean
}

export interface SystemMetadata {
  created: string
  lastModified: string
  author?: string
  tags?: string[]
  public?: boolean
}

// Helper functions
export const getDesignOSColor = (path: string): string => {
  const colorMap: Record<string, string> = {
    'primary.50': '#fef3c7',
    'primary.100': '#fde68a',
    'primary.200': '#fcd34d',
    'text.primary': '#f3f4f6',
    'text.secondary': '#9ca3af',
    'text.muted': '#6b7280'
  }
  return colorMap[path] || '#000000'
}

export const getDesignOSSpacing = (size: string): string => {
  const spacingMap: Record<string, string> = {
    'xs': '0.25rem',
    'sm': '0.5rem',
    'md': '1rem',
    'lg': '1.5rem',
    'xl': '2rem'
  }
  return spacingMap[size] || '1rem'
}

export const DESIGNOS_CLASSES = {
  bg: {
    card: 'bg-gray-900',
    shimmer: 'bg-gray-800'
  },
  border: {
    primary: 'border-gray-700'
  }
}

// Design System Manager
export class DesignSystemManager {
  private systems: Map<string, DesignSystem> = new Map()
  private currentSystem: DesignSystem | null = null

  constructor() {
    this.initializeDefaultSystem()
  }

  private initializeDefaultSystem() {
    const defaultSystem: DesignSystem = {
      id: 'designos-default',
      name: 'DesignOS Default',
      description: 'Default design system for DesignOS',
      version: '1.0.0',
      tokens: this.getDefaultTokens(),
      themes: this.getDefaultThemes(),
      exports: this.getDefaultExports(),
      metadata: {
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        tags: ['default', 'dark', 'modern'],
        public: false
      }
    }

    this.systems.set(defaultSystem.id, defaultSystem)
    this.currentSystem = defaultSystem
  }

  // Public methods
  getAllSystems(): DesignSystem[] {
    return Array.from(this.systems.values())
  }

  getCurrentSystem(): DesignSystem | null {
    return this.currentSystem
  }

  setCurrentSystem(id: string): boolean {
    const system = this.systems.get(id)
    if (system) {
      this.currentSystem = system
      return true
    }
    return false
  }

  private getDefaultTokens(): DesignToken[] {
    return [
      // Colors
      {
        id: 'color-primary',
        name: 'Primary',
        category: 'colors',
        type: 'color',
        value: '#FFD700',
        description: 'Primary brand color - gold accent',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-primary-light',
        name: 'Primary Light',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('primary.100'),
        description: 'Lighter variant of primary color',
        references: ['color-primary'],
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-dark',
        name: 'Dark Background',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('primary.50'),
        description: 'Main dark background color',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-dark-2',
        name: 'Dark Secondary',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('primary.100'),
        description: 'Secondary dark background',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-mid',
        name: 'Mid Tone',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('primary.200'),
        description: 'Mid-tone background for panels',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-text',
        name: 'Text Primary',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('text.primary'),
        description: 'Primary text color',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-text-muted',
        name: 'Text Muted',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('text.secondary'),
        description: 'Muted text color for secondary information',
        metadata: { editable: true, global: true, themeable: true }
      },
      {
        id: 'color-border',
        name: 'Border',
        category: 'colors',
        type: 'color',
        value: getDesignOSColor('border.50'),
        description: 'Border color for UI elements',
        metadata: { editable: true, global: true, themeable: true }
      },

      // Typography
      {
        id: 'font-family-primary',
        name: 'Primary Font',
        category: 'typography',
        type: 'font-family',
        value: 'Inter, system-ui, sans-serif',
        description: 'Primary font family',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-family-mono',
        name: 'Monospace Font',
        category: 'typography',
        type: 'font-family',
        value: 'JetBrains Mono, monospace',
        description: 'Monospace font for code',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-xs',
        name: 'Font Size XS',
        category: 'typography',
        type: 'font-size',
        value: getDesignOSSpacing('xs'),
        description: 'Extra small font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-sm',
        name: 'Font Size SM',
        category: 'typography',
        type: 'font-size',
        value: getDesignOSSpacing('sm'),
        description: 'Small font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-base',
        name: 'Font Size Base',
        category: 'typography',
        type: 'font-size',
        value: getDesignOSSpacing('md'),
        description: 'Base font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-lg',
        name: 'Font Size LG',
        category: 'typography',
        type: 'font-size',
        value: getDesignOSSpacing('lg'),
        description: 'Large font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-xl',
        name: 'Font Size XL',
        category: 'typography',
        type: 'font-size',
        value: getDesignOSSpacing('xl'),
        description: 'Extra large font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-size-2xl',
        name: 'Font Size 2XL',
        category: 'typography',
        type: 'font-size',
        value: '1.5rem',
        description: '2X large font size',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-weight-normal',
        name: 'Font Weight Normal',
        category: 'typography',
        type: 'font-weight',
        value: '400',
        description: 'Normal font weight',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-weight-medium',
        name: 'Font Weight Medium',
        category: 'typography',
        type: 'font-weight',
        value: '500',
        description: 'Medium font weight',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-weight-semibold',
        name: 'Font Weight Semibold',
        category: 'typography',
        type: 'font-weight',
        value: '600',
        description: 'Semibold font weight',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'font-weight-bold',
        name: 'Font Weight Bold',
        category: 'typography',
        type: 'font-weight',
        value: '700',
        description: 'Bold font weight',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'line-height-tight',
        name: 'Line Height Tight',
        category: 'typography',
        type: 'line-height',
        value: '1.25',
        description: 'Tight line height',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'line-height-normal',
        name: 'Line Height Normal',
        category: 'typography',
        type: 'line-height',
        value: '1.5',
        description: 'Normal line height',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'line-height-relaxed',
        name: 'Line Height Relaxed',
        category: 'typography',
        type: 'line-height',
        value: '1.75',
        description: 'Relaxed line height',
        metadata: { editable: true, global: true, themeable: false }
      },

      // Spacing
      {
        id: 'spacing-1',
        name: 'Spacing 1',
        category: 'spacing',
        type: 'spacing',
        value: '0.25rem',
        description: '4px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-2',
        name: 'Spacing 2',
        category: 'spacing',
        type: 'spacing',
        value: '0.5rem',
        description: '8px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-3',
        name: 'Spacing 3',
        category: 'spacing',
        type: 'spacing',
        value: '0.75rem',
        description: '12px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-4',
        name: 'Spacing 4',
        category: 'spacing',
        type: 'spacing',
        value: '1rem',
        description: '16px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-6',
        name: 'Spacing 6',
        category: 'spacing',
        type: 'spacing',
        value: '1.5rem',
        description: '24px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-8',
        name: 'Spacing 8',
        category: 'spacing',
        type: 'spacing',
        value: '2rem',
        description: '32px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-12',
        name: 'Spacing 12',
        category: 'spacing',
        type: 'spacing',
        value: '3rem',
        description: '48px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'spacing-16',
        name: 'Spacing 16',
        category: 'spacing',
        type: 'spacing',
        value: '4rem',
        description: '64px spacing unit',
        metadata: { editable: true, global: true, themeable: false }
      },

      // Borders
      {
        id: 'border-radius-sm',
        name: 'Border Radius Small',
        category: 'borders',
        type: 'border-radius',
        value: '0.25rem',
        description: 'Small border radius',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'border-radius-md',
        name: 'Border Radius Medium',
        category: 'borders',
        type: 'border-radius',
        value: '0.375rem',
        description: 'Medium border radius',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'border-radius-lg',
        name: 'Border Radius Large',
        category: 'borders',
        type: 'border-radius',
        value: '0.5rem',
        description: 'Large border radius',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'border-radius-xl',
        name: 'Border Radius XL',
        category: 'borders',
        type: 'border-radius',
        value: '0.75rem',
        description: 'Extra large border radius',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'border-radius-full',
        name: 'Border Radius Full',
        category: 'borders',
        type: 'border-radius',
        value: '9999px',
        description: 'Full border radius for circles',
        metadata: { editable: true, global: true, themeable: false }
      },

      // Shadows
      {
        id: 'shadow-sm',
        name: 'Shadow Small',
        category: 'shadows',
        type: 'shadow',
        value: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        description: 'Small shadow',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'shadow-md',
        name: 'Shadow Medium',
        category: 'shadows',
        type: 'shadow',
        value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        description: 'Medium shadow',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'shadow-lg',
        name: 'Shadow Large',
        category: 'shadows',
        type: 'shadow',
        value: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        description: 'Large shadow',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'shadow-xl',
        name: 'Shadow XL',
        category: 'shadows',
        type: 'shadow',
        value: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        description: 'Extra large shadow',
        metadata: { editable: true, global: true, themeable: false }
      },

      // Z-Index
      {
        id: 'z-index-dropdown',
        name: 'Z-Index Dropdown',
        category: 'z-index',
        type: 'z-index',
        value: '1000',
        description: 'Z-index for dropdown menus',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-sticky',
        name: 'Z-Index Sticky',
        category: 'z-index',
        type: 'z-index',
        value: '1020',
        description: 'Z-index for sticky elements',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-fixed',
        name: 'Z-Index Fixed',
        category: 'z-index',
        type: 'z-index',
        value: '1030',
        description: 'Z-index for fixed elements',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-modal-backdrop',
        name: 'Z-Index Modal Backdrop',
        category: 'z-index',
        type: 'z-index',
        value: '1040',
        description: 'Z-index for modal backdrop',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-modal',
        name: 'Z-Index Modal',
        category: 'z-index',
        type: 'z-index',
        value: '1050',
        description: 'Z-index for modal dialogs',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-popover',
        name: 'Z-Index Popover',
        category: 'z-index',
        type: 'z-index',
        value: '1060',
        description: 'Z-index for popover tooltips',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'z-index-tooltip',
        name: 'Z-Index Tooltip',
        category: 'z-index',
        type: 'z-index',
        value: '1070',
        description: 'Z-index for tooltips',
        metadata: { editable: true, global: true, themeable: false }
      },

      // Breakpoints
      {
        id: 'breakpoint-sm',
        name: 'Breakpoint Small',
        category: 'breakpoints',
        type: 'breakpoint',
        value: '640px',
        description: 'Small breakpoint (sm)',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'breakpoint-md',
        name: 'Breakpoint Medium',
        category: 'breakpoints',
        type: 'breakpoint',
        value: '768px',
        description: 'Medium breakpoint (md)',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'breakpoint-lg',
        name: 'Breakpoint Large',
        category: 'breakpoints',
        type: 'breakpoint',
        value: '1024px',
        description: 'Large breakpoint (lg)',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'breakpoint-xl',
        name: 'Breakpoint XL',
        category: 'breakpoints',
        type: 'breakpoint',
        value: '1280px',
        description: 'Extra large breakpoint (xl)',
        metadata: { editable: true, global: true, themeable: false }
      },
      {
        id: 'breakpoint-2xl',
        name: 'Breakpoint 2XL',
        category: 'breakpoints',
        type: 'breakpoint',
        value: '1536px',
        description: '2X large breakpoint (2xl)',
        metadata: { editable: true, global: true, themeable: false }
      }
    ]
  }

  private getDefaultThemes(): Theme[] {
    return [
      {
        id: 'dark',
        name: 'Dark Theme',
        type: 'dark',
        tokens: {
          'color-dark': '#0A0A0A',
          'color-dark-2': '#1A1A1A',
          'color-mid': '#2A2A2A',
          'color-text': '#FFFFFF',
          'color-text-muted': '#9CA3AF',
          'color-border': '#374151',
          'color-primary': '#FFD700',
          'color-primary-light': '#FFED4E'
        },
        metadata: {
          created: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          author: 'DesignOS'
        }
      },
      {
        id: 'light',
        name: 'Light Theme',
        type: 'light',
        tokens: {
          'color-dark': '#FFFFFF',
          'color-dark-2': '#F9FAFB',
          'color-mid': '#F3F4F6',
          'color-text': '#111827',
          'color-text-muted': '#6B7280',
          'color-border': '#E5E7EB',
          'color-primary': '#FFD700',
          'color-primary-light': '#FFED4E'
        },
        metadata: {
          created: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          author: 'DesignOS'
        }
      }
    ]
  }

  private getDefaultExports(): Export[] {
    return [
      {
        id: 'css-variables',
        name: 'CSS Variables',
        format: 'css-variables',
        config: {
          prefix: 'ds',
          formatting: 'kebab-case',
          includeMetadata: false,
          groupByCategory: true,
          minify: false
        }
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        format: 'tailwind',
        config: {
          prefix: 'ds',
          formatting: 'kebab-case',
          includeMetadata: false,
          groupByCategory: true,
          minify: false
        }
      },
      {
        id: 'json',
        name: 'JSON Tokens',
        format: 'json',
        config: {
          prefix: '',
          formatting: 'camelCase',
          includeMetadata: true,
          groupByCategory: true,
          minify: false
        }
      }
    ]
  }

  // System Management
  createSystem(name: string, description?: string): DesignSystem {
    const system: DesignSystem = {
      id: `ds-${Date.now()}`,
      name,
      description,
      version: '1.0.0',
      tokens: [],
      themes: [],
      exports: [],
      metadata: {
        created: new Date().toISOString(),
        lastModified: new Date().toISOString()
      }
    }

    this.systems.set(system.id, system)
    return system
  }

  // Token Management
  addToken(token: Omit<DesignToken, 'id'>): DesignToken {
    if (!this.currentSystem) {
      throw new Error('No current system selected')
    }

    const newToken: DesignToken = {
      ...token,
      id: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }

    this.currentSystem.tokens.push(newToken)
    this.currentSystem.metadata.lastModified = new Date().toISOString()

    return newToken
  }

  updateToken(id: string, updates: Partial<DesignToken>): DesignToken | null {
    if (!this.currentSystem) return null

    const tokenIndex = this.currentSystem.tokens.findIndex(t => t.id === id)
    if (tokenIndex === -1) return null

    this.currentSystem.tokens[tokenIndex] = {
      ...this.currentSystem.tokens[tokenIndex],
      ...updates
    }

    this.currentSystem.metadata.lastModified = new Date().toISOString()
    return this.currentSystem.tokens[tokenIndex]
  }

  removeToken(id: string): boolean {
    if (!this.currentSystem) return false

    const tokenIndex = this.currentSystem.tokens.findIndex(t => t.id === id)
    if (tokenIndex === -1) return false

    this.currentSystem.tokens.splice(tokenIndex, 1)
    this.currentSystem.metadata.lastModified = new Date().toISOString()
    return true
  }

  getTokensByCategory(category: TokenCategory): DesignToken[] {
    if (!this.currentSystem) return []
    return this.currentSystem.tokens.filter(token => token.category === category)
  }

  getTokensByType(type: TokenType): DesignToken[] {
    if (!this.currentSystem) return []
    return this.currentSystem.tokens.filter(token => token.type === type)
  }

  searchTokens(query: string): DesignToken[] {
    if (!this.currentSystem) return []
    const lowercaseQuery = query.toLowerCase()
    return this.currentSystem.tokens.filter(token => 
      token.name.toLowerCase().includes(lowercaseQuery) ||
      token.description?.toLowerCase().includes(lowercaseQuery)
    )
  }

  // Theme Management
  addTheme(theme: Omit<Theme, 'id'>): Theme {
    if (!this.currentSystem) {
      throw new Error('No current system selected')
    }

    const newTheme: Theme = {
      ...theme,
      id: `theme-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }

    this.currentSystem.themes.push(newTheme)
    this.currentSystem.metadata.lastModified = new Date().toISOString()

    return newTheme
  }

  updateTheme(id: string, updates: Partial<Theme>): Theme | null {
    if (!this.currentSystem) return null

    const themeIndex = this.currentSystem.themes.findIndex(t => t.id === id)
    if (themeIndex === -1) return null

    this.currentSystem.themes[themeIndex] = {
      ...this.currentSystem.themes[themeIndex],
      ...updates
    }

    this.currentSystem.metadata.lastModified = new Date().toISOString()
    return this.currentSystem.themes[themeIndex]
  }

  removeTheme(id: string): boolean {
    if (!this.currentSystem) return false

    const themeIndex = this.currentSystem.themes.findIndex(t => t.id === id)
    if (themeIndex === -1) return false

    this.currentSystem.themes.splice(themeIndex, 1)
    this.currentSystem.metadata.lastModified = new Date().toISOString()
    return true
  }

  // Export Management
  addExport(exportConfig: Omit<Export, 'id'>): Export {
    if (!this.currentSystem) {
      throw new Error('No current system selected')
    }

    const newExport: Export = {
      ...exportConfig,
      id: `export-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }

    this.currentSystem.exports.push(newExport)
    this.currentSystem.metadata.lastModified = new Date().toISOString()

    return newExport
  }

  exportAsCSS(themeId?: string): string | null {
    if (!this.currentSystem) return null
    
    const theme = themeId 
      ? this.currentSystem.themes.find(t => t.id === themeId)
      : this.currentSystem.themes[0]
    
    if (!theme) return null

    const cssVariables = this.currentSystem.tokens
      .filter(token => token.type === 'color')
      .map(token => `  --${token.id}: ${token.value};`)
      .join('\n')

    return `:root {\n${cssVariables}\n}`
  }

  exportAsSCSS(themeId?: string): string | null {
    return this.exportAsCSS(themeId)
  }

  exportAsJSON(themeId?: string): string | null {
    if (!this.currentSystem) return null
    
    const exportData = {
      tokens: this.currentSystem.tokens,
      themes: this.currentSystem.themes,
      metadata: this.currentSystem.metadata
    }

    return JSON.stringify(exportData, null, 2)
  }

  exportAsTailwind(themeId?: string): string | null {
    if (!this.currentSystem) return null
    
    const tailwindConfig = {
      theme: {
        extend: {
          colors: this.currentSystem.tokens
            .filter(token => token.type === 'color')
            .reduce((acc, token) => {
              const [category, name] = token.id.split('-')
              if (!acc[category]) acc[category] = {}
              acc[category][name] = token.value
              return acc
            }, {} as Record<string, any>)
        }
      }
    }

    return JSON.stringify(tailwindConfig, null, 2)
  }
}

export const getDesignOSClass = (classPath: string) => {
    const paths = classPath.split('.')
    let current: any = DESIGNOS_CLASSES
  
    for (const path of paths) {
      if (current && typeof current === 'object' && path in current) {
        current = current[path]
      }
    }
    
    return current || ''
  }

// React hook for design system management
export function useDesignSystem() {
  const managerRef = useRef<DesignSystemManager | undefined>(undefined)
  const [systems, setSystems] = useState<DesignSystem[]>([])
  const [currentSystem, setCurrentSystem] = useState<DesignSystem | null>(null)
  const [tokens, setTokens] = useState<DesignToken[]>([])
  const [themes, setThemes] = useState<Theme[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<TokenCategory | ''>('')

  useEffect(() => {
    managerRef.current = new DesignSystemManager()
    const allSystems = managerRef.current.getAllSystems()
    setSystems(allSystems)
    setCurrentSystem(managerRef.current.getCurrentSystem())
    setTokens(managerRef.current.getCurrentSystem()?.tokens || [])
    setThemes(managerRef.current.getCurrentSystem()?.themes || [])
  }, [])

  const createSystem = useCallback((name: string, description?: string) => {
    const system = managerRef.current?.createSystem(name, description)
    if (system) {
      setSystems(managerRef.current!.getAllSystems())
      setCurrentSystem(system)
      setTokens(system.tokens)
      setThemes(system.themes)
    }
    return system
  }, [])

  const selectSystem = useCallback((id: string) => {
    const success = managerRef.current?.setCurrentSystem(id)
    if (success) {
      const system = managerRef.current!.getCurrentSystem()
      setCurrentSystem(system)
      setTokens(system?.tokens || [])
      setThemes(system?.themes || [])
    }
  }, [])

  const addToken = useCallback((token: Omit<DesignToken, 'id'>) => {
    const newToken = managerRef.current?.addToken(token)
    if (newToken && currentSystem) {
      setTokens([...currentSystem.tokens, newToken])
    }
    return newToken
  }, [currentSystem])

  const updateToken = useCallback((id: string, updates: Partial<DesignToken>) => {
    const updatedToken = managerRef.current?.updateToken(id, updates)
    if (updatedToken && currentSystem) {
      setTokens(currentSystem.tokens.map(t => t.id === id ? updatedToken : t))
    }
    return updatedToken
  }, [currentSystem])

  const removeToken = useCallback((id: string) => {
    const success = managerRef.current?.removeToken(id)
    if (success && currentSystem) {
      setTokens(currentSystem.tokens.filter(t => t.id !== id))
    }
    return success
  }, [currentSystem])

  const searchTokens = useCallback((query: string) => {
    setSearchQuery(query)
    if (!managerRef.current) return []
    
    let results = managerRef.current.searchTokens(query)
    
    if (selectedCategory) {
      results = results.filter(token => token.category === selectedCategory)
    }
    
    return results
  }, [selectedCategory])

  const exportTokens = useCallback((format: 'css' | 'scss' | 'json' | 'tailwind') => {
    switch (format) {
      case 'css':
        return managerRef.current?.exportAsCSS() || null
      case 'scss':
        return managerRef.current?.exportAsSCSS() || null
      case 'json':
        return managerRef.current?.exportAsJSON() || null
      case 'tailwind':
        return managerRef.current?.exportAsTailwind() || null
      default:
        return null
    }
  }, [])

  const getTokensByCategory = useCallback((category: TokenCategory) => {
    return tokens.filter(token => token.category === category)
  }, [tokens])

  return {
    systems,
    currentSystem,
    tokens: searchQuery || selectedCategory ? searchTokens(searchQuery) : tokens,
    themes,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    createSystem,
    selectSystem,
    addToken,
    updateToken,
    removeToken,
    searchTokens,
    exportTokens,
    getTokensByCategory
  }
}

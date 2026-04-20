"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for theme generator
export interface ThemeColor {
  name: string
  value: string
  hex: string
  hsl: string
  rgb: string
  category: 'primary' | 'secondary' | 'accent' | 'background' | 'surface' | 'text' | 'border'
}

export interface ThemePalette {
  primary: ThemeColor
  secondary: ThemeColor
  accent: ThemeColor
  background: {
    primary: ThemeColor
    secondary: ThemeColor
    tertiary: ThemeColor
  }
  surface: {
    primary: ThemeColor
    secondary: ThemeColor
    tertiary: ThemeColor
  }
  text: {
    primary: ThemeColor
    secondary: ThemeColor
    tertiary: ThemeColor
    inverse: ThemeColor
  }
  border: {
    primary: ThemeColor
    secondary: ThemeColor
    tertiary: ThemeColor
  }
}

export interface ThemeTypography {
  fontFamily: {
    primary: string
    secondary: string
    mono: string
  }
  fontSize: {
    xs: string
    sm: string
    base: string
    lg: string
    xl: string
    '2xl': string
    '3xl': string
    '4xl': string
    '5xl': string
    '6xl': string
  }
  fontWeight: {
    thin: number
    light: number
    normal: number
    medium: number
    semibold: number
    bold: number
    extrabold: number
  }
  lineHeight: {
    tight: number
    normal: number
    relaxed: number
  }
  letterSpacing: {
    tight: string
    normal: string
    wide: string
  }
}

export interface ThemeShadows {
  sm: string
  md: string
  lg: string
  xl: string
  '2xl': string
  inner: string
}

export interface ThemeGradients {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  text: string
}

export interface Theme {
  id: string
  name: string
  type: 'light' | 'dark' | 'auto'
  description: string
  palette: ThemePalette
  typography: ThemeTypography
  shadows: ThemeShadows
  gradients: ThemeGradients
  customCSS?: string
  metadata: ThemeMetadata
}

export interface ThemeMetadata {
  created: string
  lastModified: string
  author: string
  version: string
  tags: string[]
  accessibility: {
    contrastRatios: Record<string, number>
    wcagCompliant: boolean
  }
  ai: {
    generated: boolean
    confidence: number
    style: 'minimal' | 'bold' | 'elegant' | 'modern' | 'vintage' | 'neon' | 'pastel' | 'corporate'
  }
}

export interface ThemeGenerationOptions {
  style: 'minimal' | 'bold' | 'elegant' | 'modern' | 'vintage' | 'neon' | 'pastel' | 'corporate'
  primaryColor?: string
  accentColor?: string
  backgroundColor?: string
  fontFamily?: string
  customColors?: string[]
  accessibility: 'AA' | 'AAA'
  purpose?: 'website' | 'dashboard' | 'portfolio' | 'blog' | 'ecommerce' | 'mobile'
}

// Theme Generator
export class ThemeGenerator {
  private currentTheme: Theme | null = null
  private history: Theme[] = []

  constructor() {
    this.initializeDefaultThemes()
  }

  private initializeDefaultThemes() {
    const defaultDarkTheme: Theme = {
      id: 'dark-default',
      name: 'DesignOS Dark',
      type: 'dark',
      description: 'Default dark theme for DesignOS with gold accents',
      palette: {
        primary: {
          name: 'Gold',
          value: '#FFD700',
          hex: '#FFD700',
          hsl: '51, 100%, 50%',
          rgb: '255, 215, 0',
          category: 'primary'
        },
        secondary: {
          name: 'Orange',
          value: '#FF6B35',
          hex: '#FF6B35',
          hsl: '18, 100%, 63%',
          rgb: '255, 107, 53',
          category: 'secondary'
        },
        accent: {
          name: 'Amber',
          value: '#F59E0B',
          hex: '#F59E0B',
          hsl: '45, 100%, 84%',
          rgb: '245, 158, 11',
          category: 'accent'
        },
        background: {
          primary: {
            name: 'Dark',
            value: '#0A0A0A',
            hex: '#0A0A0A',
            hsl: '0, 0%, 4%',
            rgb: '10, 10, 10',
            category: 'background'
          },
          secondary: {
            name: 'Dark Secondary',
            value: '#1A1A1A',
            hex: '#1A1A1A',
            hsl: '0, 0%, 10%',
            rgb: '26, 26, 26',
            category: 'background'
          },
          tertiary: {
            name: 'Dark Tertiary',
            value: '#2A2A2A',
            hex: '#2A2A2A',
            hsl: '0, 0%, 16%',
            rgb: '42, 42, 42',
            category: 'background'
          }
        },
        surface: {
          primary: {
            name: 'Surface Dark',
            value: '#1E1E1E',
            hex: '#1E1E1E',
            hsl: '0, 0%, 12%',
            rgb: '30, 30, 30',
            category: 'surface'
          },
          secondary: {
            name: 'Surface Secondary',
            value: '#2D2D2D',
            hex: '#2D2D2D',
            hsl: '0, 0%, 18%',
            rgb: '45, 45, 45',
            category: 'surface'
          },
          tertiary: {
            name: 'Surface Tertiary',
            value: '#3A3A3A',
            hex: '#3A3A3A',
            hsl: '0, 0%, 23%',
            rgb: '58, 58, 58',
            category: 'surface'
          }
        },
        text: {
          primary: {
            name: 'White',
            value: '#FFFFFF',
            hex: '#FFFFFF',
            hsl: '0, 0%, 100%',
            rgb: '255, 255, 255',
            category: 'text'
          },
          secondary: {
            name: 'Gray',
            value: '#9CA3AF',
            hex: '#9CA3AF',
            hsl: '220, 9%, 64%',
            rgb: '156, 163, 175',
            category: 'text'
          },
          tertiary: {
            name: 'Light Gray',
            value: '#D1D5DB',
            hex: '#D1D5DB',
            hsl: '220, 11%, 84%',
            rgb: '209, 213, 219',
            category: 'text'
          },
          inverse: {
            name: 'Black',
            value: '#000000',
            hex: '#000000',
            hsl: '0, 0%, 0%',
            rgb: '0, 0, 0',
            category: 'text'
          }
        },
        border: {
          primary: {
            name: 'Border Dark',
            value: '#374151',
            hex: '#374151',
            hsl: '0, 0%, 22%',
            rgb: '55, 65, 81',
            category: 'border'
          },
          secondary: {
            name: 'Border Secondary',
            value: '#4B5563',
            hex: '#4B5563',
            hsl: '0, 0%, 28%',
            rgb: '75, 85, 99',
            category: 'border'
          },
          tertiary: {
            name: 'Border Tertiary',
            value: '#6B7280',
            hex: '#6B7280',
            hsl: '0, 0%, 42%',
            rgb: '107, 114, 128',
            category: 'border'
          }
        }
      },
      typography: {
        fontFamily: {
          primary: 'Inter, system-ui, sans-serif',
          secondary: 'Georgia, serif',
          mono: 'JetBrains Mono, monospace'
        },
        fontSize: {
          xs: '0.75rem',
          sm: '0.875rem',
          base: '1rem',
          lg: '1.125rem',
          xl: '1.25rem',
          '2xl': '1.5rem',
          '3xl': '1.875rem',
          '4xl': '2.25rem',
          '5xl': '3rem',
          '6xl': '3.75rem'
        },
        fontWeight: {
          thin: 100,
          light: 300,
          normal: 400,
          medium: 500,
          semibold: 600,
          bold: 700,
          extrabold: 800
        },
        lineHeight: {
          tight: 1.25,
          normal: 1.5,
          relaxed: 1.75
        },
        letterSpacing: {
          tight: '-0.025em',
          normal: '0',
          wide: '0.025em'
        }
      },
      shadows: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)'
      },
      gradients: {
        primary: 'linear-gradient(135deg, #FFD700 0%, #FF6B35 100%)',
        secondary: 'linear-gradient(135deg, #FF6B35 0%, #F59E0B 100%)',
        accent: 'linear-gradient(135deg, #F59E0B 0%, #10B981 100%)',
        background: 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)',
        surface: 'linear-gradient(135deg, #1E1E1E 0%, #2D2D2D 100%)',
        text: 'linear-gradient(135deg, #FFFFFF 0%, #9CA3AF 100%)'
      },
      metadata: {
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        author: 'DesignOS',
        version: '1.0.0',
        tags: ['dark', 'gold', 'modern'],
        accessibility: {
          contrastRatios: {
            'primary-text': 21,
            'secondary-text': 4.5,
            'background-text': 16,
            'surface-text': 15
          },
          wcagCompliant: true
        },
        ai: {
          generated: false,
          confidence: 0,
          style: 'modern'
        }
      }
    }

    this.currentTheme = defaultDarkTheme
  }

  // AI Theme Generation
  async generateTheme(options: ThemeGenerationOptions): Promise<Theme> {
    const theme: Theme = {
      id: `theme-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: this.generateThemeName(options),
      type: 'dark',
      description: `AI-generated ${options.style} theme for ${options.purpose || 'general'} use`,
      palette: this.generatePalette(options),
      typography: this.generateTypography(options),
      shadows: this.generateShadows(options),
      gradients: this.generateGradients(options),
      metadata: {
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        author: 'DesignOS AI',
        version: '1.0.0',
        tags: [options.style, options.purpose || 'general', 'ai-generated'],
        accessibility: {
          contrastRatios: {},
          wcagCompliant: options.accessibility === 'AAA'
        },
        ai: {
          generated: true,
          confidence: this.calculateConfidence(options),
          style: options.style
        }
      }
    }

    // Calculate contrast ratios for accessibility
    theme.metadata.accessibility.contrastRatios = this.calculateContrastRatios(theme)

    this.currentTheme = theme
    this.history.push(theme)
    return theme
  }

  private generateThemeName(options: ThemeGenerationOptions): string {
    const styleNames = {
      minimal: ['Minimal', 'Clean', 'Simple', 'Essential'],
      bold: ['Bold', 'Vibrant', 'Strong', 'Dynamic'],
      elegant: ['Elegant', 'Sophisticated', 'Refined', 'Classic'],
      modern: ['Modern', 'Contemporary', 'Fresh', 'Current'],
      vintage: ['Vintage', 'Retro', 'Classic', 'Traditional'],
      neon: ['Neon', 'Electric', 'Bright', 'Glowing'],
      pastel: ['Pastel', 'Soft', 'Gentle', 'Muted'],
      corporate: ['Corporate', 'Professional', 'Business', 'Enterprise']
    }

    const purposeSuffix = options.purpose ? ` ${options.purpose.charAt(0).toUpperCase() + options.purpose.slice(1)}` : ''
    const styleName = styleNames[options.style][Math.floor(Math.random() * styleNames[options.style].length)]
    
    return `${styleName}${purposeSuffix} Theme`
  }

  private generatePalette(options: ThemeGenerationOptions): ThemePalette {
    const primaryColor = options.primaryColor || this.generateColor(options.style, 'primary')
    const accentColor = options.accentColor || this.generateColor(options.style, 'accent')
    const backgroundColor = options.backgroundColor || this.generateColor(options.style, 'background')

    return {
      primary: this.createThemeColor(primaryColor, 'primary'),
      secondary: this.createThemeColor(this.generateComplementaryColor(primaryColor), 'secondary'),
      accent: this.createThemeColor(accentColor, 'accent'),
      background: {
        primary: this.createThemeColor(backgroundColor, 'background'),
        secondary: this.createThemeColor(this.lightenColor(backgroundColor, 0.2), 'background'),
        tertiary: this.createThemeColor(this.lightenColor(backgroundColor, 0.4), 'background')
      },
      surface: {
        primary: this.createThemeColor(this.lightenColor(backgroundColor, 0.1), 'surface'),
        secondary: this.createThemeColor(this.lightenColor(backgroundColor, 0.2), 'surface'),
        tertiary: this.createThemeColor(this.lightenColor(backgroundColor, 0.3), 'surface')
      },
      text: {
        primary: this.createThemeColor(this.getContrastingColor(backgroundColor), 'text'),
        secondary: this.createThemeColor(this.lightenColor(this.getContrastingColor(backgroundColor), 0.3), 'text'),
        tertiary: this.createThemeColor(this.lightenColor(this.getContrastingColor(backgroundColor), 0.6), 'text'),
        inverse: this.createThemeColor(backgroundColor, 'text')
      },
      border: {
        primary: this.createThemeColor(this.lightenColor(backgroundColor, 0.15), 'border'),
        secondary: this.createThemeColor(this.lightenColor(backgroundColor, 0.25), 'border'),
        tertiary: this.createThemeColor(this.lightenColor(backgroundColor, 0.35), 'border')
      }
    }
  }

  private generateTypography(options: ThemeGenerationOptions): ThemeTypography {
    const fontFamilies = {
      minimal: ['Inter', 'system-ui', 'sans-serif'],
      bold: ['Poppins', 'Montserrat', 'Oswald'],
      elegant: ['Playfair Display', 'Georgia', 'Merriweather'],
      modern: ['Inter', 'SF Pro Display', 'Helvetica Neue'],
      vintage: ['Roboto Slab', 'Lora', 'Crimson Text'],
      neon: ['Space Mono', 'JetBrains Mono', 'Fira Code'],
      pastel: ['Quicksand', 'Nunito', 'Lato'],
      corporate: ['Roboto', 'Helvetica Neue', 'Arial']
    }

    return {
      fontFamily: {
        primary: fontFamilies[options.style][0],
        secondary: fontFamilies[options.style][1] || fontFamilies[options.style][0],
        mono: 'JetBrains Mono, monospace'
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem'
      },
      fontWeight: {
        thin: 100,
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800
      },
      lineHeight: {
        tight: 1.25,
        normal: 1.5,
        relaxed: 1.75
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em'
      }
    }
  }

  private generateShadows(options: ThemeGenerationOptions): ThemeShadows {
    const intensity = this.getStyleIntensity(options.style)
    
    return {
      sm: `0 1px 2px 0 rgba(0, 0, 0, ${intensity * 0.05})`,
      md: `0 4px 6px -1px rgba(0, 0, 0, ${intensity * 0.1}), 0 2px 4px -1px rgba(0, 0, 0, ${intensity * 0.06})`,
      lg: `0 10px 15px -3px rgba(0, 0, 0, ${intensity * 0.1}), 0 4px 6px -2px rgba(0, 0, 0, ${intensity * 0.05})`,
      xl: `0 20px 25px -5px rgba(0, 0, 0, ${intensity * 0.15}), 0 10px 10px -5px rgba(0, 0, 0, ${intensity * 0.04})`,
      '2xl': `0 25px 50px -12px rgba(0, 0, 0, ${intensity * 0.25})`,
      inner: `inset 0 2px 4px 0 rgba(0, 0, 0, ${intensity * 0.06})`
    }
  }

  private generateGradients(options: ThemeGenerationOptions): ThemeGradients {
    const primary = options.primaryColor || this.generateColor(options.style, 'primary')
    const accent = options.accentColor || this.generateColor(options.style, 'accent')
    
    return {
      primary: this.generateGradient(primary, accent, options.style),
      secondary: this.generateGradient(accent, this.lightenColor(primary, 0.2), options.style),
      accent: this.generateGradient(this.lightenColor(accent, 0.2), this.lightenColor(primary, 0.4), options.style),
      background: this.generateGradient(options.backgroundColor || '#1a1a1a', this.lightenColor(options.backgroundColor || '#1a1a1a', 0.2), options.style),
      surface: this.generateGradient('#1e1e1e', '#2d2d2d', options.style),
      text: this.generateGradient('#ffffff', '#9ca3af', options.style)
    }
  }

  // Helper Methods
  private generateColor(style: string, category: string): string {
    const colorPalettes = {
      minimal: {
        primary: ['#3B82F6', '#10B981', '#6366F1', '#8B5CF6'],
        accent: ['#F59E0B', '#34D399', '#10B981', '#6366F1'],
        background: ['#1F2937', '#374151', '#4B5563', '#6B7280']
      },
      bold: {
        primary: ['#EF4444', '#F59E0B', '#10B981', '#8B5CF6'],
        accent: ['#F97316', '#FBBF24', '#A78BFA', '#60A5FA'],
        background: ['#7C2D12', '#991B1B', '#B45309', '#DC2626']
      },
      elegant: {
        primary: ['#7C3AED', '#9333EA', '#A855F7', '#C084FC'],
        accent: ['#EC4899', '#F43F5E', '#F97316', '#FBBF24'],
        background: ['#1E293B', '#374151', '#4B5563', '#6B7280']
      },
      modern: {
        primary: ['#3B82F6', '#10B981', '#6366F1', '#8B5CF6'],
        accent: ['#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6'],
        background: ['#111827', '#1F2937', '#374151', '#4B5563']
      },
      vintage: {
        primary: ['#B91C1C', '#D97706', '#F59E0B', '#FBBF24'],
        accent: ['#DC2626', '#EA580C', '#F59E0B', '#FBBF24'],
        background: ['#1F2937', '#374151', '#4B5563', '#6B7280']
      },
      neon: {
        primary: ['#00FFFF', '#FF00FF', '#FFFF00', '#FF00FF'],
        accent: ['#FF1493', '#00CED1', '#FF6B6B', '#4ECDC4'],
        background: ['#0F0F0F', '#1A1A1A', '#262626', '#333333']
      },
      pastel: {
        primary: ['#FCA5A5', '#FBBF24', '#A78BFA', '#60A5FA'],
        accent: ['#FCD34D', '#FDE68A', '#FEE2E2', '#E0E7FF'],
        background: ['#FEF3C7', '#F0FDF4', '#F9FAFB', '#F3F4F6']
      },
      corporate: {
        primary: ['#1F2937', '#374151', '#4B5563', '#6B7280'],
        accent: ['#059669', '#0891B2', '#0EA5E9', '#3B82F6'],
        background: ['#F9FAFB', '#F3F4F6', '#E5E7EB', '#D1D5DB']
      }
    }

    const colors = (colorPalettes as any)[style]?.[category] || colorPalettes.minimal.primary
    return colors[Math.floor(Math.random() * colors.length)]
  }

  private createThemeColor(hex: string, category: ThemeColor['category']): ThemeColor {
    return {
      name: this.getColorName(hex),
      value: hex,
      hex,
      hsl: this.hexToHsl(hex),
      rgb: this.hexToRgb(hex).join(', '),
      category
    }
  }

  private hexToHsl(hex: string): string {
    const rgb = this.hexToRgb(hex)
    const r = rgb[0] / 255
    const g = rgb[1] / 255
    const b = rgb[2] / 255

    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2

    if (max === min) {
      return `0, 0%, ${l * 100}%`
    }

    const d = max - min
    const s = d === 0 ? 0 : d / (2 - max - min)

    const hue = max === r 
      ? (g - b) / d + (g < b ? 6 : b > g ? 0 : 3) 
      : max === g 
        ? (b - r) / d + 2 
        : (r - g) / d + 4

    return `${Math.round(hue * 60)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`
  }

  private hexToRgb(hex: string): number[] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [0, 0, 0]
  }

  private getColorName(hex: string): string {
    const colorNames: Record<string, string> = {
      '#FFD700': 'Gold',
      '#FF6B35': 'Orange',
      '#F59E0B': 'Amber',
      '#3B82F6': 'Blue',
      '#10B981': 'Emerald',
      '#6366F1': 'Indigo',
      '#8B5CF6': 'Sky Blue',
      '#374151': 'Gray',
      '#4B5563': 'Medium Gray',
      '#6B7280': 'Light Gray',
      '#9CA3AF': 'Muted Gray',
      '#D1D5DB': 'Lighter Gray',
      '#E5E7EB': 'Border Gray',
      '#F3F4F6': 'Background Gray',
      '#F9FAFB': 'Surface Gray',
      '#FEF3C7': 'Highlight White'
    }
    return colorNames[hex.toUpperCase()] || 'Custom'
  }

  private generateComplementaryColor(hex: string): string {
    const rgb = this.hexToRgb(hex)
    const hsl = this.hexToHsl(hex)
    
    // Complementary color is 180 degrees away on the color wheel
    const complementaryHue = (parseFloat(hsl.split(',')[0]) + 180) % 360
    const newHsl = `${complementaryHue}, ${hsl.split(',')[1]}, ${hsl.split(',')[2]}`
    
    return this.hslToHex(newHsl)
  }

  private lightenColor(hex: string, factor: number): string {
    const hsl = this.hexToHsl(hex)
    const lightness = Math.min(parseFloat(hsl.split(',')[2]) + factor * 100, 100)
    const newHsl = `${hsl.split(',')[0]}, ${hsl.split(',')[1]}, ${lightness}%`
    
    return this.hslToHex(newHsl)
  }

  private darkenColor(hex: string, factor: number): string {
    const hsl = this.hexToHsl(hex)
    const lightness = Math.max(parseFloat(hsl.split(',')[2]) - factor * 100, 0)
    const newHsl = `${hsl.split(',')[0]}, ${hsl.split(',')[1]}, ${lightness}%`
    
    return this.hslToHex(newHsl)
  }

  private getContrastingColor(hex: string): string {
    // Calculate luminance to determine if black or white text would have better contrast
    const rgb = this.hexToRgb(hex)
    const luminance = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
    
    return luminance > 0.5 ? '#000000' : '#FFFFFF'
  }

  private hslToHex(hsl: string): string {
    const parts = hsl.split(',').map(p => p.trim())
    const h = parseFloat(parts[0]) / 360
    const s = parseFloat(parts[1]) / 100
    const l = parseFloat(parts[2]) / 100

    let r, g, b

    if (s === 0) {
      r = g = b = l * 255
    } else {
      const hue2 = h * 6
      const c = (1 - Math.abs(2 * l - 1)) * s
      const x = c * (1 - Math.abs((hue2 % 2) - 1))
      const m = l * (1 - s)

      if (hue2 < 1) {
        r = m
        g = x + m
        b = 0
      } else if (hue2 < 2) {
        r = x + m
        g = m
        b = 0
      } else if (hue2 < 3) {
        g = x + m
        b = m
        r = 0
      } else if (hue2 < 4) {
        g = m
        b = x + m
        r = 0
      } else if (hue2 < 5) {
        r = x + m
        b = m
        g = 0
      } else {
        r = m
        b = x + m
        g = 0
      }

      return `${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)}`
    }

    return `#${Math.round(r * 255).toString(16).padStart(2, '0')}${Math.round(g * 255).toString(16).padStart(2, '0')}${Math.round(b * 255).toString(16).padStart(2, '0')}`
  }

  private getStyleIntensity(style: string): number {
    const intensities = {
      minimal: 0.8,
      bold: 1.2,
      elegant: 1.0,
      modern: 1.0,
      vintage: 0.9,
      neon: 1.5,
      pastel: 0.6,
      corporate: 1.0
    }
    return (intensities as any)[style] || 1.0
  }

  private generateGradient(color1: string, color2: string, style: string): string {
    const angle = style === 'vintage' ? 45 : style === 'neon' ? 90 : 135
    
    switch (style) {
      case 'minimal':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'bold':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'elegant':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'modern':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'vintage':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'neon':
        return `radial-gradient(circle, ${color1} 0%, ${color2} 100%)`
      case 'pastel':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      case 'corporate':
        return `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`
      default:
        return `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`
    }
  }

  private calculateContrastRatios(theme: Theme): Record<string, number> {
    return {
      'primary-text': this.calculateContrast(theme.palette.primary.value, theme.palette.text.primary.value),
      'secondary-text': this.calculateContrast(theme.palette.secondary.value, theme.palette.text.secondary.value),
      'background-text': this.calculateContrast(theme.palette.background.primary.value, theme.palette.text.primary.value),
      'surface-text': this.calculateContrast(theme.palette.surface.primary.value, theme.palette.text.primary.value)
    }
  }

  private calculateContrast(color1: string, color2: string): number {
    const rgb1 = this.hexToRgb(color1)
    const rgb2 = this.hexToRgb(color2)
    
    const luminance1 = 0.2126 * rgb1[0] + 0.7152 * rgb1[1] + 0.0722 * rgb1[2]
    const luminance2 = 0.2126 * rgb2[0] + 0.7152 * rgb2[1] + 0.0722 * rgb2[2]
    
    const lighter = luminance1 > luminance2 ? luminance1 : luminance2
    const darker = luminance1 > luminance2 ? luminance2 : luminance1
    
    return (lighter + 0.05) / (darker + 0.05)
  }

  private calculateConfidence(options: ThemeGenerationOptions): number {
    let confidence = 0.8

    // Increase confidence for specific options
    if (options.primaryColor) confidence += 0.1
    if (options.accentColor) confidence += 0.1
    if (options.backgroundColor) confidence += 0.1

    // Adjust based on accessibility requirements
    if (options.accessibility === 'AAA') confidence += 0.1

    return Math.min(confidence, 1.0)
  }

  // Theme Management
  getCurrentTheme(): Theme | null {
    return this.currentTheme
  }

  setCurrentTheme(theme: Theme): void {
    this.currentTheme = theme
    this.history.push(theme)
  }

  getThemeHistory(): Theme[] {
    return this.history
  }

  exportTheme(theme: Theme, format: 'css' | 'json' | 'tailwind' = 'css'): string {
    switch (format) {
      case 'css':
        return this.generateCSS(theme)
      case 'json':
        return JSON.stringify(theme, null, 2)
      case 'tailwind':
        return this.generateTailwind(theme)
      default:
        return this.generateCSS(theme)
    }
  }

  private generateCSS(theme: Theme): string {
    let css = `:root {\n`
    
    // Color variables
    css += `  --color-primary: ${theme.palette.primary.value};\n`
    css += `  --color-secondary: ${theme.palette.secondary.value};\n`
    css += `  --color-accent: ${theme.palette.accent.value};\n`
    
    css += `  --bg-primary: ${theme.palette.background.primary.value};\n`
    css += `  --bg-secondary: ${theme.palette.background.secondary.value};\n`
    css += `  --bg-tertiary: ${theme.palette.background.tertiary.value};\n`
    
    css += `  --surface-primary: ${theme.palette.surface.primary.value};\n`
    css += `  --surface-secondary: ${theme.palette.surface.secondary.value};\n`
    css += `  --surface-tertiary: ${theme.palette.surface.tertiary.value};\n`
    
    css += `  --text-primary: ${theme.palette.text.primary.value};\n`
    css += `  --text-secondary: ${theme.palette.text.secondary.value};\n`
    css += `  --text-tertiary: ${theme.palette.text.tertiary.value};\n`
    css += `  --text-inverse: ${theme.palette.text.inverse.value};\n`
    
    css += `  --border-primary: ${theme.palette.border.primary.value};\n`
    css += `  --border-secondary: ${theme.palette.border.secondary.value};\n`
    css += `  --border-tertiary: ${theme.palette.border.tertiary.value};\n`
    
    // Typography variables
    css += `  --font-family-primary: ${theme.typography.fontFamily.primary};\n`
    css += `  --font-family-secondary: ${theme.typography.fontFamily.secondary};\n`
    css += `  --font-family-mono: ${theme.typography.fontFamily.mono};\n`
    
    css += `  --font-size-xs: ${theme.typography.fontSize.xs};\n`
    css += `  --font-size-sm: ${theme.typography.fontSize.sm};\n`
    css += `  --font-size-base: ${theme.typography.fontSize.base};\n`
    css += `  --font-size-lg: ${theme.typography.fontSize.lg};\n`
    css += `  --font-size-xl: ${theme.typography.fontSize.xl};\n`
    css += `  --font-size-2xl: ${theme.typography.fontSize['2xl']};\n`
    css += `  --font-size-3xl: ${theme.typography.fontSize['3xl']};\n`
    css += `  --font-size-4xl: ${theme.typography.fontSize['4xl']};\n`
    css += `  --font-size-5xl: ${theme.typography.fontSize['5xl']};\n`
    css += `  --font-size-6xl: ${theme.typography.fontSize['6xl']};\n`
    
    css += `  --font-weight-thin: ${theme.typography.fontWeight.thin};\n`
    css += `  --font-weight-light: ${theme.typography.fontWeight.light};\n`
    css += `  --font-weight-normal: ${theme.typography.fontWeight.normal};\n`
    css += `  --font-weight-medium: ${theme.typography.fontWeight.medium};\n`
    css += `  --font-weight-semibold: ${theme.typography.fontWeight.semibold};\n`
    css += `  --font-weight-bold: ${theme.typography.fontWeight.bold};\n`
    css += `  --font-weight-extrabold: ${theme.typography.fontWeight.extrabold};\n`
    
    css += `  --line-height-tight: ${theme.typography.lineHeight.tight};\n`
    css += `  --line-height-normal: ${theme.typography.lineHeight.normal};\n`
    css += `  --line-height-relaxed: ${theme.typography.lineHeight.relaxed};\n`
    
    css += `  --letter-spacing-tight: ${theme.typography.letterSpacing.tight};\n`
    css += `  --letter-spacing-normal: ${theme.typography.letterSpacing.normal};\n`
    css += `  --letter-spacing-wide: ${theme.typography.letterSpacing.wide};\n`
    
    // Shadow variables
    css += `  --shadow-sm: ${theme.shadows.sm};\n`
    css += `  --shadow-md: ${theme.shadows.md};\n`
    css += `  --shadow-lg: ${theme.shadows.lg};\n`
    css += `  --shadow-xl: ${theme.shadows.xl};\n`
    css += `  --shadow-2xl: ${theme.shadows['2xl']};\n`
    css += `  --shadow-inner: ${theme.shadows.inner};\n`
    css += `}\n`

    // Gradient variables
    css += `  --gradient-primary: ${theme.gradients.primary};\n`
    css += `  --gradient-secondary: ${theme.gradients.secondary};\n`
    css += `  --gradient-accent: ${theme.gradients.accent};\n`
    css += `  --gradient-background: ${theme.gradients.background};\n`
    css += `  --gradient-surface: ${theme.gradients.surface};\n`
    css += `  --gradient-text: ${theme.gradients.text};\n`

    return css
  }

  private generateTailwind(theme: Theme): string {
    return `module.exports = {
  theme: {
    extend: {
      colors: {
        primary: theme.palette.primary.value,
        secondary: theme.palette.secondary.value,
        accent: theme.palette.accent.value,
        'bg-primary': theme.palette.background.primary.value,
        'bg-secondary': theme.palette.background.secondary.value,
        'bg-tertiary': theme.palette.background.tertiary.value,
        'surface-primary': theme.palette.surface.primary.value,
        'surface-secondary': theme.palette.surface.secondary.value,
        'surface-tertiary': theme.palette.surface.tertiary.value,
        'text-primary': theme.palette.text.primary.value,
        'text-secondary': theme.palette.text.secondary.value,
        'text-tertiary': theme.palette.text.tertiary.value,
        'text-inverse': theme.palette.text.inverse.value,
        'border-primary': theme.palette.border.primary.value,
        'border-secondary': theme.palette.border.secondary.value,
        'border-tertiary': theme.palette.border.tertiary.value
      },
      fontFamily: {
        sans: [theme.typography.fontFamily.primary],
        serif: [theme.typography.fontFamily.secondary],
        mono: [theme.typography.fontFamily.mono]
      },
      fontSize: {
        xs: theme.typography.fontSize.xs,
        sm: theme.typography.fontSize.sm,
        base: theme.typography.fontSize.base,
        lg: theme.typography.fontSize.lg,
        xl: theme.typography.fontSize.xl,
        '2xl': theme.typography.fontSize['2xl'],
        '3xl': theme.typography.fontSize['3xl'],
        '4xl': theme.typography.fontSize['4xl'],
        '5xl': theme.typography.fontSize['5xl'],
        '6xl': theme.typography.fontSize['6xl']
      },
      fontWeight: {
        thin: theme.typography.fontWeight.thin,
        light: theme.typography.fontWeight.light,
        normal: theme.typography.fontWeight.normal,
        medium: theme.metadata.accessibility.wcagCompliant ? theme.typography.fontWeight.medium : theme.typography.fontWeight.normal,
        semibold: theme.typography.fontWeight.semibold,
        bold: theme.typography.fontWeight.bold,
        extrabold: theme.typography.fontWeight.extrabold
      },
      lineHeight: {
        tight: theme.typography.lineHeight.tight,
        normal: theme.typography.lineHeight.normal,
        relaxed: theme.typography.lineHeight.relaxed
      },
      letterSpacing: {
        tight: theme.typography.letterSpacing.tight,
        normal: theme.typography.letterSpacing.normal,
        wide: theme.typography.letterSpacing.wide
      },
      boxShadow: {
        sm: theme.shadows.sm,
        md: theme.shadows.md,
        lg: theme.shadows.lg,
        xl: theme.shadows.xl,
        '2xl': theme.shadows['2xl'],
        inner: theme.shadows.inner
      }
    }
  }
}`
  }
}

// React hook for theme generator
export function useThemeGenerator() {
  const generatorRef = useRef<ThemeGenerator | undefined>(undefined)
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationOptions, setGenerationOptions] = useState<ThemeGenerationOptions>({
    style: 'modern',
    accessibility: 'AA',
    purpose: 'website'
  })

  useEffect(() => {
    generatorRef.current = new ThemeGenerator()
    setCurrentTheme(generatorRef.current.getCurrentTheme())
  }, [])

  const generateTheme = useCallback(async (options?: Partial<ThemeGenerationOptions>) => {
    if (!generatorRef.current) return null

    setIsGenerating(true)
    try {
      const finalOptions = { ...generationOptions, ...options }
      const theme = await generatorRef.current.generateTheme(finalOptions)
      setCurrentTheme(theme)
      return theme
    } catch (error) {
      console.error('Theme generation failed:', error)
      return null
    } finally {
      setIsGenerating(false)
    }
  }, [generationOptions])

  const exportTheme = useCallback((format: 'css' | 'json' | 'tailwind' = 'css') => {
    if (!currentTheme) return null
    return generatorRef.current?.exportTheme(currentTheme, format)
  }, [currentTheme])

  const getThemeHistory = useCallback(() => {
    return generatorRef.current?.getThemeHistory() || []
  }, [])

  const updateGenerationOptions = useCallback((options: Partial<ThemeGenerationOptions>) => {
    setGenerationOptions(prev => ({ ...prev, ...options }))
  }, [])

  return {
    currentTheme,
    isGenerating,
    generationOptions,
    generateTheme,
    exportTheme,
    getThemeHistory,
    updateGenerationOptions,
    setCurrentTheme
  }
}

// Theme Toggle Hook
export function useThemeToggle() {
  const [isDark, setIsDark] = useState(true)
  const { currentTheme, generateTheme, setCurrentTheme } = useThemeGenerator()

  const toggleTheme = useCallback(async () => {
    if (!currentTheme) return

    const newType = currentTheme.type === 'dark' ? 'light' : 'dark'
    const newTheme = await generateTheme({
      style: currentTheme.metadata.ai.style,
      backgroundColor: newType === 'light' ? '#FFFFFF' : '#0A0A0A'
    })

    if (newTheme) {
      newTheme.type = newType
      setCurrentTheme(newTheme)
    }
  }, [currentTheme, generateTheme])

  const applyTheme = useCallback((theme: Theme) => {
    // Apply theme to document root
    const root = document.documentElement
    if (!root) return

    // Apply CSS variables
    Object.entries(theme.palette).forEach(([category, colors]) => {
      if (typeof colors === 'object' && colors !== null) {
        Object.entries(colors).forEach(([key, color]: [string, any]) => {
          const cssVar = `--${category}-${key}`
          root.style.setProperty(cssVar, (color as any).value)
        })
      }
    })

    // Apply typography
    Object.entries(theme.typography).forEach(([category, values]) => {
      if (typeof values === 'object' && values !== null) {
        Object.entries(values).forEach(([key, value]: [string, any]) => {
          const cssVar = `--${category}-${key}`
          root.style.setProperty(cssVar, value.toString())
        })
      }
    })

    // Apply shadows
    Object.entries(theme.shadows).forEach(([key, value]) => {
      const cssVar = `--shadow-${key}`
      root.style.setProperty(cssVar, value)
    })

    // Apply gradients
    Object.entries(theme.gradients).forEach(([key, value]) => {
      const cssVar = `--gradient-${key}`
      root.style.setProperty(cssVar, value)
    })

    // Apply custom CSS if present
    if (theme.customCSS) {
      const style = document.createElement('style')
      style.textContent = theme.customCSS
      document.head.appendChild(style)
    }
  }, [])

  return {
    isDark,
    currentTheme,
    toggleTheme,
    applyTheme
  }
}

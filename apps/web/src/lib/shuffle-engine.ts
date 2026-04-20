"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { z } from 'zod'

// Types for shuffle engine
export type ShuffleMode = 'color' | 'layout' | 'typography' | 'animation' | 'full'

export interface ShuffleVersion {
  id: string
  timestamp: number
  mode: ShuffleMode
  snapshot: DesignSnapshot
  thumbnail?: string
  locked: boolean
  metadata: {
    changesCount: number
    affectedElements: string[]
    confidence: number
  }
}

export interface DesignSnapshot {
  htmlcontent: string
  cssStyles: Record<string, any>
  componenttree: ComponentNode[]
  globalStyles: GlobalStyles
  animations: AnimationData[]
}

export interface ComponentNode {
  id: string
  type: 'text' | 'shape' | 'image' | 'container' | 'component'
  name: string
  styles: Record<string, any>
  children?: ComponentNode[]
  locked?: boolean
  visible?: boolean
}

export interface GlobalStyles {
  colors: ColorPalette
  typography: TypographySystem
  spacing: SpacingSystem
  borders: BorderSystem
  shadows: ShadowSystem
}

export interface ColorPalette {
  primary: string[]
  secondary: string[]
  accent: string[]
  neutral: string[]
  background: string[]
  text: string[]
}

export interface TypographySystem {
  fonts: string[]
  sizes: number[]
  weights: number[]
  lineHeights: number[]
  letterSpacing: number[]
}

export interface SpacingSystem {
  scale: number[]
  base: number
}

export interface BorderSystem {
  radius: number[]
  widths: number[]
}

export interface ShadowSystem {
  presets: string[]
}

export interface AnimationData {
  id: string
  type: 'entrance' | 'hover' | 'scroll' | 'loop'
  target: string
  properties: Record<string, any>
  duration: number
  easing: string
  delay: number
}

export interface ShuffleOptions {
  preserveLocked: boolean
  respectHierarchy: boolean
  maintainContrast: boolean
  animateTransitions: boolean
  generateThumbnails: boolean
}

// Shuffle engine class
export class ShuffleEngine {
  private history: ShuffleVersion[] = []
  private currentIndex = -1
  private maxHistorySize = 20
  private lockedElements = new Set<string>()
  
  constructor(private options: ShuffleOptions = {
    preserveLocked: true,
    respectHierarchy: true,
    maintainContrast: true,
    animateTransitions: true,
    generateThumbnails: true
  }) {}

  // Create snapshot of current design state
  createSnapshot(design: any): DesignSnapshot {
    return {
      htmlcontent: design.htmlcontent || '',
      cssStyles: design.cssStyles || {},
      componenttree: design.componenttree || [],
      globalStyles: design.globalStyles || this.getDefaultGlobalStyles(),
      animations: design.animations || []
    }
  }

  // Shuffle colors
  async shuffleColors(snapshot: DesignSnapshot): Promise<DesignSnapshot> {
    const newSnapshot = { ...snapshot }
    const colorPalettes = this.getColorPalettes()
    const newPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)]
    
    // Update global colors
    newSnapshot.globalStyles.colors = { ...newPalette }
    
    // Update component colors
    newSnapshot.componenttree = this.updateComponentColors(
      newSnapshot.componenttree,
      newPalette,
      snapshot.globalStyles.colors
    )
    
    return newSnapshot
  }

  // Shuffle layout
  async shuffleLayout(snapshot: DesignSnapshot): Promise<DesignSnapshot> {
    const newSnapshot = { ...snapshot }
    const layouts = this.getLayoutPatterns()
    const newLayout = layouts[Math.floor(Math.random() * layouts.length)]
    
    newSnapshot.componenttree = this.applyLayoutPattern(
      newSnapshot.componenttree,
      newLayout
    )
    
    return newSnapshot
  }

  // Shuffle typography
  async shuffleTypography(snapshot: DesignSnapshot): Promise<DesignSnapshot> {
    const newSnapshot = { ...snapshot }
    const typographySystems = this.getTypographySystems()
    const newTypography = typographySystems[Math.floor(Math.random() * typographySystems.length)]
    
    newSnapshot.globalStyles.typography = { ...newTypography }
    newSnapshot.componenttree = this.updateComponentTypography(
      newSnapshot.componenttree,
      newTypography
    )
    
    return newSnapshot
  }

  // Shuffle animations
  async shuffleAnimations(snapshot: DesignSnapshot): Promise<DesignSnapshot> {
    const newSnapshot = { ...snapshot }
    const animationLibraries = this.getAnimationLibraries()
    const newAnimations = animationLibraries[Math.floor(Math.random() * animationLibraries.length)]
    
    newSnapshot.animations = this.generateAnimations(
      newSnapshot.componenttree,
      newAnimations
    )
    
    return newSnapshot
  }

  // Full shuffle (all modes)
  async shuffleFull(snapshot: DesignSnapshot): Promise<DesignSnapshot> {
    let newSnapshot = { ...snapshot }
    
    // Apply all shuffle modes in sequence
    newSnapshot = await this.shuffleColors(newSnapshot)
    newSnapshot = await this.shuffleLayout(newSnapshot)
    newSnapshot = await this.shuffleTypography(newSnapshot)
    newSnapshot = await this.shuffleAnimations(newSnapshot)
    
    return newSnapshot
  }

  // Main shuffle method
  async shuffle(
    snapshot: DesignSnapshot,
    mode: ShuffleMode
  ): Promise<ShuffleVersion> {
    const startTime = Date.now()
    let newSnapshot: DesignSnapshot
    
    switch (mode) {
      case 'color':
        newSnapshot = await this.shuffleColors(snapshot)
        break
      case 'layout':
        newSnapshot = await this.shuffleLayout(snapshot)
        break
      case 'typography':
        newSnapshot = await this.shuffleTypography(snapshot)
        break
      case 'animation':
        newSnapshot = await this.shuffleAnimations(snapshot)
        break
      case 'full':
        newSnapshot = await this.shuffleFull(snapshot)
        break
      default:
        throw new Error(`Unknown shuffle mode: ${mode}`)
    }
    
    const version: ShuffleVersion = {
      id: `shuffle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: startTime,
      mode,
      snapshot: newSnapshot,
      locked: false,
      metadata: {
        changesCount: this.calculateChanges(snapshot, newSnapshot),
        affectedElements: this.getAffectedElements(snapshot, newSnapshot),
        confidence: this.calculateConfidence(snapshot, newSnapshot, mode)
      }
    }
    
    // Generate thumbnail if enabled
    if (this.options.generateThumbnails) {
      version.thumbnail = await this.generateThumbnail(newSnapshot)
    }
    
    // Add to history
    this.addToHistory(version)
    
    return version
  }

  // History management
  private addToHistory(version: ShuffleVersion) {
    // Remove any versions after current index
    this.history = this.history.slice(0, this.currentIndex + 1)
    
    // Add new version
    this.history.push(version)
    this.currentIndex++
    
    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift()
      this.currentIndex--
    }
  }

  getHistory(): ShuffleVersion[] {
    return [...this.history]
  }

  getCurrentVersion(): ShuffleVersion | null {
    return this.currentIndex >= 0 ? this.history[this.currentIndex] : null
  }

  navigateToVersion(versionId: string): ShuffleVersion | null {
    const index = this.history.findIndex(v => v.id === versionId)
    if (index >= 0) {
      this.currentIndex = index
      return this.history[index]
    }
    return null
  }

  undo(): ShuffleVersion | null {
    if (this.currentIndex > 0) {
      this.currentIndex--
      return this.history[this.currentIndex]
    }
    return null
  }

  redo(): ShuffleVersion | null {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++
      return this.history[this.currentIndex]
    }
    return null
  }

  // Lock system
  lockElement(elementId: string) {
    this.lockedElements.add(elementId)
  }

  unlockElement(elementId: string) {
    this.lockedElements.delete(elementId)
  }

  isElementLocked(elementId: string): boolean {
    return this.lockedElements.has(elementId)
  }

  lockVersion(versionId: string) {
    const version = this.history.find(v => v.id === versionId)
    if (version) {
      version.locked = true
    }
  }

  unlockVersion(versionId: string) {
    const version = this.history.find(v => v.id === versionId)
    if (version) {
      version.locked = false
    }
  }

  // Helper methods
  private getDefaultGlobalStyles(): GlobalStyles {
    return {
      colors: {
        primary: ['#FFD700', '#FFA500', '#FF8C00'],
        secondary: ['#4A5568', '#2D3748', '#1A202C'],
        accent: ['#9F7AEA', '#B794F4', '#D6BCFA'],
        neutral: ['#718096', '#A0AEC0', '#CBD5E0'],
        background: ['#1A202C', '#2D3748', '#4A5568'],
        text: ['#F7FAFC', '#EDF2F7', '#E2E8F0']
      },
      typography: {
        fonts: ['Inter', 'Roboto', 'Poppins'],
        sizes: [12, 14, 16, 18, 24, 32, 48, 64],
        weights: [300, 400, 500, 600, 700, 800],
        lineHeights: [1.2, 1.4, 1.6, 1.8],
        letterSpacing: [-0.5, 0, 0.5, 1, 2]
      },
      spacing: {
        scale: [4, 8, 16, 24, 32, 48, 64, 96, 128],
        base: 16
      },
      borders: {
        radius: [0, 4, 8, 12, 16, 24, 32],
        widths: [0, 1, 2, 4, 8]
      },
      shadows: {
        presets: [
          '0 1px 3px rgba(0,0,0,0.12)',
          '0 4px 6px rgba(0,0,0,0.1)',
          '0 10px 15px rgba(0,0,0,0.1)',
          '0 20px 25px rgba(0,0,0,0.15)'
        ]
      }
    }
  }

  private getColorPalettes(): ColorPalette[] {
    return [
      {
        primary: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
        secondary: ['#2C3E50', '#34495E', '#7F8C8D'],
        accent: ['#E74C3C', '#3498DB', '#2ECC71'],
        neutral: ['#95A5A6', '#BDC3C7', '#ECF0F1'],
        background: ['#1A1A2E', '#16213E', '#0F3460'],
        text: ['#F8F9FA', '#E9ECEF', '#DEE2E6']
      },
      {
        primary: ['#6C5CE7', '#A29BFE', '#74B9FF'],
        secondary: ['#2D3436', '#636E72', '#B2BEC3'],
        accent: ['#00B894', '#00CEC9', '#0984E3'],
        neutral: ['#636E72', '#B2BEC3', '#DFE6E9'],
        background: ['#2D3436', '#636E72', '#74B9FF'],
        text: ['#FFFFFF', '#F8F9FA', '#E9ECEF']
      }
    ]
  }

  private getLayoutPatterns() {
    return [
      { type: 'grid', columns: 12, gap: 16 },
      { type: 'masonry', columns: 3, gap: 20 },
      { type: 'flex', direction: 'row', wrap: true },
      { type: 'stack', spacing: 24 }
    ]
  }

  private getTypographySystems(): TypographySystem[] {
    return [
      {
        fonts: ['Inter', 'Roboto Mono'],
        sizes: [14, 16, 18, 20, 24, 32],
        weights: [400, 500, 600, 700],
        lineHeights: [1.4, 1.5, 1.6],
        letterSpacing: [0, 0.5, 1]
      },
      {
        fonts: ['Playfair Display', 'Source Sans Pro'],
        sizes: [16, 18, 24, 32, 48, 64],
        weights: [300, 400, 600, 700],
        lineHeights: [1.2, 1.4, 1.6],
        letterSpacing: [-0.5, 0, 0.5]
      }
    ]
  }

  private getAnimationLibraries() {
    return [
      { style: 'smooth', duration: 300, easing: 'ease-out' },
      { style: 'bouncy', duration: 500, easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)' },
      { style: 'sharp', duration: 200, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
    ]
  }

  private updateComponentColors(
    components: ComponentNode[],
    newPalette: ColorPalette,
    oldPalette: ColorPalette
  ): ComponentNode[] {
    return components.map(component => {
      if (this.options.preserveLocked && component.locked) {
        return component
      }
      
      const updatedComponent = { ...component }
      updatedComponent.styles = this.replaceColorsInStyles(
        component.styles,
        newPalette,
        oldPalette
      )
      
      if (component.children) {
        updatedComponent.children = this.updateComponentColors(
          component.children,
          newPalette,
          oldPalette
        )
      }
      
      return updatedComponent
    })
  }

  private replaceColorsInStyles(
    styles: Record<string, any>,
    newPalette: ColorPalette,
    oldPalette: ColorPalette
  ): Record<string, any> {
    const updatedStyles = { ...styles }
    
    // Simple color replacement logic
    Object.keys(oldPalette).forEach(category => {
      const oldColors = oldPalette[category as keyof ColorPalette] as string[]
      const newColors = newPalette[category as keyof ColorPalette] as string[]
      
      oldColors.forEach((oldColor, index) => {
        if (newColors[index]) {
          Object.keys(updatedStyles).forEach(prop => {
            if (updatedStyles[prop] === oldColor) {
              updatedStyles[prop] = newColors[index]
            }
          })
        }
      })
    })
    
    return updatedStyles
  }

  private applyLayoutPattern(components: ComponentNode[], pattern: any): ComponentNode[] {
    // Layout pattern application logic
    return components.map((component, index) => {
      if (this.options.preserveLocked && component.locked) {
        return component
      }
      
      const updatedComponent = { ...component }
      
      switch (pattern.type) {
        case 'grid':
          updatedComponent.styles = {
            ...component.styles,
            display: 'grid',
            gridColumn: `span ${Math.ceil(12 / components.length)}`,
            gap: pattern.gap
          }
          break
        case 'flex':
          updatedComponent.styles = {
            ...component.styles,
            display: 'flex',
            flexDirection: pattern.direction,
            flexWrap: pattern.wrap,
            gap: pattern.gap || 16
          }
          break
        case 'stack':
          updatedComponent.styles = {
            ...component.styles,
            display: 'block',
            marginBottom: pattern.spacing
          }
          break
      }
      
      return updatedComponent
    })
  }

  private updateComponentTypography(
    components: ComponentNode[],
    typography: TypographySystem
  ): ComponentNode[] {
    return components.map(component => {
      if (this.options.preserveLocked && component.locked) {
        return component
      }
      
      const updatedComponent = { ...component }
      
      if (component.type === 'text') {
        updatedComponent.styles = {
          ...component.styles,
          fontFamily: typography.fonts[0],
          fontSize: `${typography.sizes[2]}px`,
          fontWeight: typography.weights[1],
          lineHeight: typography.lineHeights[1],
          letterSpacing: `${typography.letterSpacing[1]}px`
        }
      }
      
      if (component.children) {
        updatedComponent.children = this.updateComponentTypography(
          component.children,
          typography
        )
      }
      
      return updatedComponent
    })
  }

  private generateAnimations(
    components: ComponentNode[],
    animationLibrary: any
  ): AnimationData[] {
    const animations: AnimationData[] = []
    
    components.forEach((component, index) => {
      if (component.type !== 'container') {
        animations.push({
          id: `anim_${component.id}_${Date.now()}`,
          type: 'entrance',
          target: component.id,
          properties: {
            opacity: [0, 1],
            transform: ['translateY(20px)', 'translateY(0)']
          },
          duration: animationLibrary.duration,
          easing: animationLibrary.easing,
          delay: index * 100
        })
      }
    })
    
    return animations
  }

  private calculateChanges(
    oldSnapshot: DesignSnapshot,
    newSnapshot: DesignSnapshot
  ): number {
    // Simple change calculation - can be made more sophisticated
    let changes = 0
    
    // Compare component trees
    changes += this.compareComponentTrees(
      oldSnapshot.componenttree,
      newSnapshot.componenttree
    )
    
    // Compare global styles
    changes += this.compareGlobalStyles(
      oldSnapshot.globalStyles,
      newSnapshot.globalStyles
    )
    
    return changes
  }

  private compareComponentTrees(oldComponents: ComponentNode[], newComponents: ComponentNode[]): number {
    let changes = 0
    
    // Simple comparison - count different components
    if (oldComponents.length !== newComponents.length) {
      changes += Math.abs(oldComponents.length - newComponents.length)
    }
    
    // Compare each component
    for (let i = 0; i < Math.min(oldComponents.length, newComponents.length); i++) {
      if (JSON.stringify(oldComponents[i].styles) !== JSON.stringify(newComponents[i].styles)) {
        changes++
      }
    }
    
    return changes
  }

  private compareGlobalStyles(oldStyles: GlobalStyles, newStyles: GlobalStyles): number {
    let changes = 0
    
    Object.keys(oldStyles).forEach(key => {
      const oldKey = key as keyof GlobalStyles
      const newKey = key as keyof GlobalStyles
      if (JSON.stringify(oldStyles[oldKey]) !== 
          JSON.stringify(newStyles[newKey])) {
        changes++
      }
    })
    
    return changes
  }

  private getAffectedElements(
    oldSnapshot: DesignSnapshot,
    newSnapshot: DesignSnapshot
  ): string[] {
    const affected: string[] = []
    
    // Compare component trees to find affected elements
    const compareComponents = (oldComponents: ComponentNode[], newComponents: ComponentNode[]) => {
      oldComponents.forEach((oldComp, index) => {
        if (newComponents[index]) {
          if (JSON.stringify(oldComp.styles) !== JSON.stringify(newComponents[index].styles)) {
            affected.push(oldComp.id)
          }
        }
      })
    }
    
    compareComponents(oldSnapshot.componenttree, newSnapshot.componenttree)
    
    return affected
  }

  private calculateConfidence(
    oldSnapshot: DesignSnapshot,
    newSnapshot: DesignSnapshot,
    mode: ShuffleMode
  ): number {
    // Confidence score based on mode and changes
    const baseConfidence = {
      color: 0.9,
      layout: 0.7,
      typography: 0.8,
      animation: 0.6,
      full: 0.5
    }
    
    const changes = this.calculateChanges(oldSnapshot, newSnapshot)
    const maxPossibleChanges = 50 // Estimated max changes
    
    const changeRatio = Math.min(changes / maxPossibleChanges, 1)
    
    return baseConfidence[mode] * (1 - changeRatio * 0.3) // Reduce confidence with too many changes
  }

  private async generateThumbnail(snapshot: DesignSnapshot): Promise<string> {
    // Thumbnail generation logic
    // This would use a canvas or screenshot service
    return `data:image/svg+xml;base64,${btoa('<svg width="200" height="150" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="150" fill="#1A1A2E"/><text x="100" y="75" text-anchor="middle" fill="#FFD700" font-family="Arial" font-size="14">Preview</text></svg>')}`
  }
}

// React hook for shuffle engine
export function useShuffleEngine(options?: ShuffleOptions) {
  const engineRef = useRef<ShuffleEngine | undefined>(undefined)
  const [currentVersion, setCurrentVersion] = useState<ShuffleVersion | null>(null)
  const [history, setHistory] = useState<ShuffleVersion[]>([])
  const [isShuffling, setIsShuffling] = useState(false)

  useEffect(() => {
    engineRef.current = new ShuffleEngine(options)
  }, [options])

  const shuffle = useCallback(async (
    snapshot: DesignSnapshot,
    mode: ShuffleMode
  ) => {
    if (!engineRef.current) return null
    
    setIsShuffling(true)
    try {
      const version = await engineRef.current.shuffle(snapshot, mode)
      setCurrentVersion(version)
      setHistory(engineRef.current.getHistory())
      return version
    } finally {
      setIsShuffling(false)
    }
  }, [])

  const undo = useCallback(() => {
    if (!engineRef.current) return null
    
    const version = engineRef.current.undo()
    setCurrentVersion(version)
    setHistory(engineRef.current.getHistory())
    return version
  }, [])

  const redo = useCallback(() => {
    if (!engineRef.current) return null
    
    const version = engineRef.current.redo()
    setCurrentVersion(version)
    setHistory(engineRef.current.getHistory())
    return version
  }, [])

  const navigateToVersion = useCallback((versionId: string) => {
    if (!engineRef.current) return null
    
    const version = engineRef.current.navigateToVersion(versionId)
    setCurrentVersion(version)
    return version
  }, [])

  const lockElement = useCallback((elementId: string) => {
    engineRef.current?.lockElement(elementId)
  }, [])

  const unlockElement = useCallback((elementId: string) => {
    engineRef.current?.unlockElement(elementId)
  }, [])

  const lockVersion = useCallback((versionId: string) => {
    engineRef.current?.lockVersion(versionId)
    setHistory(engineRef.current?.getHistory() || [])
  }, [])

  const unlockVersion = useCallback((versionId: string) => {
    engineRef.current?.unlockVersion(versionId)
    setHistory(engineRef.current?.getHistory() || [])
  }, [])

  return {
    shuffle,
    undo,
    redo,
    navigateToVersion,
    lockElement,
    unlockElement,
    lockVersion,
    unlockVersion,
    currentVersion,
    history,
    isShuffling
  }
}

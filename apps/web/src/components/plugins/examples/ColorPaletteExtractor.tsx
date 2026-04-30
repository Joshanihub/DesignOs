/**
 * Color Palette Extractor Plugin
 * 
 * A sample plugin that extracts colors from selected elements
 * and adds them to the design system.
 */

import React from 'react'

// Plugin manifest
export const manifest = {
  id: 'color-palette-extractor',
  name: 'Color Palette Extractor',
  version: '1.0.0',
  description: 'Extract colors from selected elements and add them to your design palette',
  author: 'DesignOS Team',
  homepage: 'https://designos.dev/plugins/color-palette-extractor',
  repository: 'https://github.com/designos/color-palette-extractor',
  license: 'MIT',
  permissions: ['canvas.read', 'styles.write', 'ui.notifications'],
  main: 'index.js'
}

// Plugin implementation
export default function colorPaletteExtractor(context: any, api: any) {
  let isProcessing = false

  // Add menu item
  const menuItemId = api.utils.generateUUID()
  api.ui.addMenuItem({
    id: menuItemId,
    label: 'Extract Colors',
    icon: '🎨',
    action: extractColorsFromSelection
  })

  // Add panel for color management
  const panelId = 'color-palette-panel'
  
  // Extract colors from current selection
  async function extractColorsFromSelection() {
    if (isProcessing) return
    
    try {
      isProcessing = true
      api.ui.showNotification('Extracting colors...', 'info')
      
      const selection = await api.canvas.getSelection()
      if (selection.length === 0) {
        api.ui.showNotification('Please select elements first', 'warning')
        return
      }

      const nodes = await api.canvas.getNodes()
      const extractedColors = new Set<string>()
      
      // Extract colors from selected elements
      for (const nodeId of selection) {
        const node = nodes[nodeId]
        if (!node) continue
        
        // Extract fill colors
        if (node.fills) {
          node.fills.forEach((fill: any) => {
            if (fill.type === 'solid' && fill.color) {
              extractedColors.add(fill.color)
            }
          })
        }
        
        // Extract stroke colors
        if (node.strokes) {
          node.strokes.forEach((stroke: any) => {
            if (stroke.color) {
              extractedColors.add(stroke.color)
            }
          })
        }
        
        // Extract text colors
        if (node.type === 'text' && node.fills) {
          node.fills.forEach((fill: any) => {
            if (fill.type === 'solid' && fill.color) {
              extractedColors.add(fill.color)
            }
          })
        }
      }

      const colorArray = Array.from(extractedColors)
      
      if (colorArray.length === 0) {
        api.ui.showNotification('No colors found in selection', 'warning')
        return
      }

      // Add colors to design system
      for (const color of colorArray) {
        await api.styles.addColor(color)
      }

      // Show success message
      api.ui.showNotification(
        `Extracted ${colorArray.length} colors and added to palette`, 
        'success'
      )

      // Update panel with extracted colors
      showColorPanel(colorArray)
      
    } catch (error) {
      console.error('Color extraction failed:', error)
      api.ui.showNotification('Failed to extract colors', 'error')
    } finally {
      isProcessing = false
    }
  }

  // Show color panel
  function showColorPanel(colors: string[]) {
    const panelContent = `
      <div style="padding: 16px; font-family: system-ui, -apple-system, sans-serif;">
        <h3 style="margin: 0 0 16px 0; color: #FFD700; font-size: 16px;">
          🎨 Extracted Colors
        </h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap: 8px; margin-bottom: 16px;">
          ${colors.map(color => `
            <div 
              style="
                width: 40px; 
                height: 40px; 
                background: ${color}; 
                border: 1px solid #333; 
                border-radius: 4px;
                cursor: pointer;
                position: relative;
              "
              title="${color}"
              onclick="navigator.clipboard.writeText('${color}').then(() => {
                this.style.border = '2px solid #FFD700';
                setTimeout(() => {
                  this.style.border = '1px solid #333';
                }, 500);
              })"
            >
              <div style="
                position: absolute;
                bottom: -20px;
                left: 50%;
                transform: translateX(-50%);
                background: #333;
                color: white;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 10px;
                white-space: nowrap;
                opacity: 0;
                transition: opacity 0.2s;
              "
              onmouseover="this.parentElement.style.transform = 'scale(1.1)'"
              onmouseout="this.parentElement.style.transform = 'scale(1)'"
              onmouseenter="this.style.opacity = '1'"
              onmouseleave="this.style.opacity = '0'"
            >
              ${color}
            </div>
          </div>
          `).join('')}
        </div>
        <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #333;">
          <p style="margin: 0 0 8px 0; color: #ccc; font-size: 12px;">
            💡 Click any color to copy it to clipboard
          </p>
          <button 
            style="
              background: #FFD700; 
              color: #000; 
              border: none; 
              padding: 8px 16px; 
              border-radius: 4px; 
              cursor: pointer;
              font-weight: 500;
            "
            onclick="navigator.clipboard.writeText('${colors.join(', ')}').then(() => {
              this.textContent = 'Copied All!';
              setTimeout(() => {
                this.textContent = 'Copy All Colors';
              }, 1000);
            })"
          >
            Copy All Colors
          </button>
        </div>
      </div>
    `
    
    api.ui.showPanel({
      id: panelId,
      title: 'Color Palette',
      content: panelContent,
      position: 'right',
      width: 320
    })
  }

  // Listen to selection changes
  api.events.on('selection.changed', async (data: any) => {
    if (data.selectedIds && data.selectedIds.length > 0) {
      // Auto-extract when selection changes
      setTimeout(() => {
        extractColorsFromSelection()
      }, 500)
    }
  })

  // Plugin cleanup
  return {
    destroy: () => {
      api.ui.removeMenuItem(menuItemId)
      api.ui.hidePanel(panelId)
    }
  }
}

// Export for use in plugin registry
// The function is already exported as default on line 25

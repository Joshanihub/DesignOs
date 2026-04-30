'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, 
  Play, 
  Pause, 
  Settings, 
  Eye, 
  EyeOff, 
  Layers, 
  MousePointer, 
  Navigation, 
  Clock,
  Monitor,
  Smartphone,
  Tablet,
  Plus,
  Trash2,
  Copy,
  Download,
  Upload,
  Save,
  RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { getAdvancedPrototyping } from '@/lib/prototyping/advanced-prototyping'

interface AdvancedPrototypingPanelProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
}

export const AdvancedPrototypingPanel: React.FC<AdvancedPrototypingPanelProps> = ({ 
  isOpen, 
  onClose, 
  projectId 
}) => {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'smart-animate' | 'overlays' | 'scroll-triggers' | 'conditional-logic' | 'micro-interactions'>('smart-animate')
  const prototypingEngine = getAdvancedPrototyping()

  // State for various configurations
  const [smartAnimations, setSmartAnimations] = useState<Record<string, any>>({})
  const [overlays, setOverlays] = useState<Record<string, any>>({})
  const [scrollTriggers, setScrollTriggers] = useState<Record<string, any>>({})
  const [conditionalLogic, setConditionalLogic] = useState<Record<string, any>>({})
  const [microInteractions, setMicroInteractions] = useState<Record<string, any>>({})
  const [variables, setVariables] = useState<Record<string, any>>({})
  const [isPreviewMode, setIsPreviewMode] = useState(false)

  // Load configurations from engine
  useEffect(() => {
    if (!prototypingEngine) return

    const configs = prototypingEngine.getConfigurations()
    setSmartAnimations(configs.smartAnimations || {})
    setOverlays(configs.overlays || {})
    setScrollTriggers(configs.scrollTriggers || {})
    setConditionalLogic(configs.conditionalLogic || {})
    setMicroInteractions(configs.microInteractions || {})
    setVariables(configs.variables || {})

    // Setup event listeners
    const handleSmartAnimateApplied = (data: any) => console.log('Smart animate applied:', data)
    const handleOverlayShow = (data: any) => console.log('Overlay shown:', data)
    const handleOverlayHide = (data: any) => console.log('Overlay hidden:', data)
    const handleScrollTriggerActivated = (data: any) => console.log('Scroll trigger activated:', data)
    const handleMicroInteractionActivated = (data: any) => console.log('Micro interaction activated:', data)
    const handleVariableChanged = (data: any) => console.log('Variable changed:', data)

    prototypingEngine.on('smart-animate-applied', handleSmartAnimateApplied)
    prototypingEngine.on('overlay-show', handleOverlayShow)
    prototypingEngine.on('overlay-hide', handleOverlayHide)
    prototypingEngine.on('scroll-trigger-activated', handleScrollTriggerActivated)
    prototypingEngine.on('micro-interaction-activated', handleMicroInteractionActivated)
    prototypingEngine.on('variable-changed', handleVariableChanged)

    return () => {
      // Cleanup event listeners
      prototypingEngine.off('smart-animate-applied', handleSmartAnimateApplied)
      prototypingEngine.off('overlay-show', handleOverlayShow)
      prototypingEngine.off('overlay-hide', handleOverlayHide)
      prototypingEngine.off('scroll-trigger-activated', handleScrollTriggerActivated)
      prototypingEngine.off('micro-interaction-activated', handleMicroInteractionActivated)
      prototypingEngine.off('variable-changed', handleVariableChanged)
    }
  }, [prototypingEngine])

  // Add Smart Animation
  const handleAddSmartAnimation = useCallback(() => {
    const id = `smart-animate-${Date.now()}`
    const config = {
      enabled: true,
      type: 'ease-in-out' as const,
      duration: 500,
      properties: ['opacity', 'scale'] as ('opacity' | 'scale' | 'rotation' | 'color' | 'position')[]
    }
    
    prototypingEngine?.addSmartAnimate(id, config)
    setSmartAnimations(prev => ({ ...prev, [id]: config }))
    
    toast({
      title: 'Smart Animation Added',
      description: 'Configure animation properties in the settings',
    })
  }, [prototypingEngine])

  // Add Overlay
  const handleAddOverlay = useCallback(() => {
    const id = `overlay-${Date.now()}`
    const config = {
      enabled: true,
      type: 'modal' as const,
      trigger: 'click' as const,
      position: 'center' as const,
      size: { width: 400, height: 300 },
      content: '',
      background: 'blur' as const,
      dismissible: true,
      animation: 'fade' as const
    }
    
    prototypingEngine?.addOverlay(id, config)
    setOverlays(prev => ({ ...prev, [id]: config }))
    
    toast({
      title: 'Overlay Added',
      description: 'Configure overlay properties in the settings',
    })
  }, [prototypingEngine])

  // Add Scroll Trigger
  const handleAddScrollTrigger = useCallback(() => {
    const id = `scroll-trigger-${Date.now()}`
    const config = {
      enabled: true,
      type: 'scroll-into-view' as const,
      target: '',
      speed: 500,
      threshold: 50
    }
    
    prototypingEngine?.addScrollTrigger(id, config)
    setScrollTriggers(prev => ({ ...prev, [id]: config }))
    
    toast({
      title: 'Scroll Trigger Added',
      description: 'Configure scroll trigger in the settings',
    })
  }, [prototypingEngine])

  // Add Conditional Logic
  const handleAddConditionalLogic = useCallback(() => {
    const id = `logic-${Date.now()}`
    const config = {
      enabled: true,
      conditions: [],
      actions: [],
      operator: 'and' as const
    }
    
    prototypingEngine?.addConditionalLogic(id, config)
    setConditionalLogic(prev => ({ ...prev, [id]: config }))
    
    toast({
      title: 'Conditional Logic Added',
      description: 'Configure conditions and actions in the settings',
    })
  }, [prototypingEngine])

  // Add Micro Interaction
  const handleAddMicroInteraction = useCallback(() => {
    const id = `interaction-${Date.now()}`
    const config = {
      enabled: true,
      type: 'hover' as const,
      elementId: '',
      effects: [
        {
          type: 'scale' as const,
          duration: 200,
          parameters: { scale: 1.1 }
        },
        {
          type: 'glow' as const,
          duration: 300,
          parameters: { color: '#FFD700', intensity: 1 }
        }
      ]
    }
    
    prototypingEngine?.addMicroInteraction(id, config)
    setMicroInteractions(prev => ({ ...prev, [id]: config }))
    
    toast({
      title: 'Micro Interaction Added',
      description: 'Configure interaction effects in the settings',
    })
  }, [prototypingEngine])

  // Delete configuration
  const handleDeleteConfig = useCallback((type: string, id: string) => {
    switch (type) {
      case 'smart-animate':
        setSmartAnimations(prev => {
          const newConfigs = { ...prev }
          delete newConfigs[id]
          return newConfigs
        })
        break
        
      case 'overlay':
        setOverlays(prev => {
          const newConfigs = { ...prev }
          delete newConfigs[id]
          return newConfigs
        })
        break
        
      case 'scroll-trigger':
        setScrollTriggers(prev => {
          const newConfigs = { ...prev }
          delete newConfigs[id]
          return newConfigs
        })
        break
        
      case 'conditional-logic':
        setConditionalLogic(prev => {
          const newConfigs = { ...prev }
          delete newConfigs[id]
          return newConfigs
        })
        break
        
      case 'micro-interaction':
        setMicroInteractions(prev => {
          const newConfigs = { ...prev }
          delete newConfigs[id]
          return newConfigs
        })
        break
    }
    
    toast({
      title: 'Configuration Deleted',
      description: `${type} configuration has been removed`,
    })
  }, [])

  // Toggle preview mode
  const handleTogglePreview = useCallback(() => {
    setIsPreviewMode(prev => !prev)
    toast({
      title: isPreviewMode ? 'Preview Mode Disabled' : 'Preview Mode Enabled',
      description: isPreviewMode ? 'Editing mode activated' : 'Preview mode activated',
    })
  }, [isPreviewMode])

  // Export configurations
  const handleExportConfig = useCallback(() => {
    const allConfigs = prototypingEngine?.exportConfigurations()
    if (allConfigs) {
      const blob = new Blob([allConfigs], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `advanced-prototyping-${projectId}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast({
        title: 'Configurations Exported',
        description: 'Advanced prototyping configurations have been downloaded',
      })
    }
  }, [prototypingEngine, projectId])

  // Import configurations
  const handleImportConfig = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (content) {
        const success = prototypingEngine?.importConfigurations(content)
        if (success) {
          toast({
            title: 'Configurations Imported',
            description: 'Advanced prototyping configurations have been loaded',
          })
        } else {
          toast({
            title: 'Import Failed',
            description: 'Invalid configuration file',
            variant: 'destructive'
          })
        }
      }
    }
    reader.readAsText(file)
  }, [prototypingEngine])

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed right-0 top-0 h-full w-96 bg-[var(--dark2)] border-l border-[var(--border)] z-50 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-[var(--gold)]" />
          <h2 className="text-lg font-bold text-[var(--text)]">Advanced Prototyping</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isPreviewMode ? 'default' : 'outline'}
            size="sm"
            onClick={handleTogglePreview}
            className="flex items-center gap-2"
          >
            {isPreviewMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span className="text-xs">{isPreviewMode ? 'Preview' : 'Edit'}</span>
          </Button>
          
          <Button variant="outline" size="sm" onClick={handleExportConfig}>
            <Download className="w-4 h-4" />
          </Button>
          
          <Button variant="outline" size="sm" onClick={() => document.getElementById('import-config')?.click()}>
            <Upload className="w-4 h-4" />
          </Button>
          
          <input
            id="import-config"
            type="file"
            accept=".json"
            onChange={handleImportConfig}
            className="hidden"
          />
        </div>
      </div>

      {/* Preview Mode Banner */}
      {isPreviewMode && (
        <div className="bg-[var(--gold)]/10 border-b border-[var(--gold)]/20 p-3">
          <div className="flex items-center gap-2">
            <Play className="w-4 h-4 text-[var(--gold)]" />
            <span className="text-sm font-medium text-[var(--gold)]">Preview Mode Active</span>
            <span className="text-xs text-[var(--text-muted)]">
              Test your prototype with all interactions enabled
            </span>
          </div>
        </div>
      )}

      {/* Configuration Tabs */}
      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="flex-1">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="smart-animate" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span className="text-xs">Smart Animate</span>
          </TabsTrigger>
          <TabsTrigger value="overlays" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span className="text-xs">Overlays</span>
          </TabsTrigger>
          <TabsTrigger value="scroll-triggers" className="flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            <span className="text-xs">Scroll Triggers</span>
          </TabsTrigger>
          <TabsTrigger value="conditional-logic" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span className="text-xs">Conditional Logic</span>
          </TabsTrigger>
          <TabsTrigger value="micro-interactions" className="flex items-center gap-2">
            <MousePointer className="w-4 h-4" />
            <span className="text-xs">Micro Interactions</span>
          </TabsTrigger>
        </TabsList>

        {/* Smart Animate Tab */}
        <TabsContent value="smart-animate" className="flex-1">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-[var(--text)]">Smart Animations</h3>
              <Button variant="outline" size="sm" onClick={handleAddSmartAnimation}>
                <Plus className="w-4 h-4 mr-2" />
                Add Animation
              </Button>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {Object.entries(smartAnimations).length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <Zap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No smart animations</p>
                    <p className="text-xs">Add animations to enable smooth transitions</p>
                  </div>
                ) : (
                  Object.entries(smartAnimations).map(([id, config]: [string, any]) => (
                    <Card key={id} className="cursor-pointer hover:border-[var(--gold)]/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm text-[var(--text)]">
                            {config.type} - {config.duration}ms
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={config.enabled ? 'default' : 'secondary'}>
                              {config.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteConfig('smart-animate', id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-[var(--text-muted)] space-y-1">
                          <div>Properties: {config.properties?.join(', ') || 'None'}</div>
                          <div>Easing: {config.easing || 'ease-in-out'}</div>
                          <div>Delay: {config.delay || 0}ms</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        {/* Overlays Tab */}
        <TabsContent value="overlays" className="flex-1">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-[var(--text)]">Overlays</h3>
              <Button variant="outline" size="sm" onClick={handleAddOverlay}>
                <Plus className="w-4 h-4 mr-2" />
                Add Overlay
              </Button>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {Object.entries(overlays).length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No overlays</p>
                    <p className="text-xs">Add overlays for modals and popups</p>
                  </div>
                ) : (
                  Object.entries(overlays).map(([id, config]: [string, any]) => (
                    <Card key={id} className="cursor-pointer hover:border-[var(--gold)]/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm text-[var(--text)]">
                            {config.type} - {config.trigger}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={config.enabled ? 'default' : 'secondary'}>
                              {config.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteConfig('overlay', id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-[var(--text-muted)] space-y-1">
                          <div>Position: {config.position}</div>
                          <div>Size: {config.size?.width}x{config.size?.height}</div>
                          <div>Animation: {config.animation}</div>
                          <div>Background: {config.background}</div>
                          <div>Dismissible: {config.dismissible ? 'Yes' : 'No'}</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        {/* Scroll Triggers Tab */}
        <TabsContent value="scroll-triggers" className="flex-1">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-[var(--text)]">Scroll Triggers</h3>
              <Button variant="outline" size="sm" onClick={handleAddScrollTrigger}>
                <Plus className="w-4 h-4 mr-2" />
                Add Trigger
              </Button>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {Object.entries(scrollTriggers).length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <Navigation className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No scroll triggers</p>
                    <p className="text-xs">Add triggers for scroll-based interactions</p>
                  </div>
                ) : (
                  Object.entries(scrollTriggers).map(([id, config]: [string, any]) => (
                    <Card key={id} className="cursor-pointer hover:border-[var(--gold)]/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm text-[var(--text)]">
                            {config.type} - {config.target || 'Unset'}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={config.enabled ? 'default' : 'secondary'}>
                              {config.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteConfig('scroll-trigger', id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-[var(--text-muted)] space-y-1">
                          <div>Speed: {config.speed}px/s</div>
                          <div>Threshold: {config.threshold}px</div>
                          <div>Offset: {config.offset?.x || 0}, {config.offset?.y || 0}</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        {/* Conditional Logic Tab */}
        <TabsContent value="conditional-logic" className="flex-1">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-[var(--text)]">Conditional Logic</h3>
              <Button variant="outline" size="sm" onClick={handleAddConditionalLogic}>
                <Plus className="w-4 h-4 mr-2" />
                Add Logic
              </Button>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {Object.entries(conditionalLogic).length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No conditional logic</p>
                    <p className="text-xs">Add logic for dynamic interactions</p>
                  </div>
                ) : (
                  Object.entries(conditionalLogic).map(([id, config]: [string, any]) => (
                    <Card key={id} className="cursor-pointer hover:border-[var(--gold)]/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm text-[var(--text)]">
                            Logic Rule - {config.conditions?.length || 0} conditions
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={config.enabled ? 'default' : 'secondary'}>
                              {config.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteConfig('conditional-logic', id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-[var(--text-muted)] space-y-1">
                          <div>Operator: {config.operator}</div>
                          <div>Actions: {config.actions?.length || 0}</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        {/* Micro Interactions Tab */}
        <TabsContent value="micro-interactions" className="flex-1">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-[var(--text)]">Micro Interactions</h3>
              <Button variant="outline" size="sm" onClick={handleAddMicroInteraction}>
                <Plus className="w-4 h-4 mr-2" />
                Add Interaction
              </Button>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {Object.entries(microInteractions).length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <MousePointer className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No micro interactions</p>
                    <p className="text-xs">Add interactions for hover, click, and drag effects</p>
                  </div>
                ) : (
                  Object.entries(microInteractions).map(([id, config]: [string, any]) => (
                    <Card key={id} className="cursor-pointer hover:border-[var(--gold)]/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm text-[var(--text)]">
                            {config.type} - {config.elementId || 'Unset'}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant={config.enabled ? 'default' : 'secondary'}>
                              {config.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteConfig('micro-interaction', id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-xs text-[var(--text-muted)] space-y-1">
                          <div>Effects: {config.effects?.length || 0}</div>
                          {config.effects?.map((effect: any, index: number) => (
                            <div key={index} className="bg-[var(--mid)] px-2 py-1 rounded text-[var(--text)]">
                              {effect.type} - {effect.duration}ms
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>
      </Tabs>

      {/* Variables Section */}
      <div className="p-4 border-t border-[var(--border)]">
        <h3 className="text-sm font-medium text-[var(--text)] mb-3">Variables</h3>
        <div className="space-y-3">
          {Object.entries(variables).length === 0 ? (
            <div className="text-center py-4 text-[var(--text-muted)]">
              <p className="text-sm">No variables defined</p>
              <p className="text-xs">Variables are used in conditional logic</p>
            </div>
          ) : (
            Object.entries(variables).map(([name, value]: [string, any]) => (
              <div key={name} className="flex items-center justify-between p-3 bg-[var(--mid)] rounded">
                <div>
                  <div className="text-sm font-medium text-[var(--text)]">{name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newValue = prompt(`Update ${name}:`, String(value))
                      if (newValue !== null) {
                        prototypingEngine?.setVariable(name, newValue)
                        setVariables(prev => ({ ...prev, [name]: newValue }))
                      }
                    }}
                  >
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      prototypingEngine?.setVariable(name, undefined)
                      setVariables(prev => {
                        const newVars = { ...prev }
                        delete newVars[name]
                        return newVars
                      })
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  )
}

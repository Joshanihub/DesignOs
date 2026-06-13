'use client'

import React, { useState } from 'react'
import { Reorder, AnimatePresence, motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { compileEmailBlocksToHTML } from '@/lib/email-compiler'
import { 
  Type, Image as ImageIcon, Link as InternalLink, Minus, 
  AlignLeft, Save, Send, Code, LayoutTemplate, Copy, Trash2,
  PanelLeftClose, PanelRightClose, PanelLeft, PanelRight
} from 'lucide-react'

// Types
export type BlockType = 'header' | 'hero' | 'text' | 'button' | 'divider' | 'footer'

export interface EmailBlock {
  id: string
  type: BlockType
  content: {
    text?: string
    url?: string
    src?: string
    alt?: string
  }
  styles: {
    backgroundColor?: string
    color?: string
    fontSize?: string
    padding?: string
    textAlign?: 'left' | 'center' | 'right'
    borderRadius?: string
  }
}

// Default Block Templates (from sidebar)
const BLOCK_TEMPLATES: Record<BlockType, EmailBlock> = {
  header: {
    id: '', type: 'header',
    content: { src: '', alt: 'Logo', text: 'DESIGNOS STUDIO' },
    styles: { backgroundColor: '#0a0a0a', color: '#D4AF37', padding: '32px 20px', textAlign: 'center' }
  },
  hero: {
    id: '', type: 'hero',
    content: { src: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1200&auto=format&fit=crop', alt: 'Hero Elevation' },
    styles: { backgroundColor: '#0a0a0a', padding: '0px', textAlign: 'center' }
  },
  text: {
    id: '', type: 'text',
    content: { text: 'Elevate your communication with DesignOS. This high-fidelity email template is optimized for conversion and brand authority.' },
    styles: { backgroundColor: '#0a0a0a', color: '#ffffff', fontSize: '16px', padding: '40px 60px', textAlign: 'center' }
  },
  button: {
    id: '', type: 'button',
    content: { text: 'LAUNCH PROJECT', url: '#' },
    styles: { backgroundColor: '#D4AF37', color: '#000000', fontSize: '14px', padding: '16px 32px', borderRadius: '4px', textAlign: 'center' }
  },
  divider: {
    id: '', type: 'divider',
    content: {},
    styles: { backgroundColor: 'rgba(212,175,55,0.2)', padding: '40px 0px' }
  },
  footer: {
    id: '', type: 'footer',
    content: { text: '© 2026 DESIGNOS CREATIVE SUITE\nSent with antigravity speed.\nUnsubscribe | Terms of Service' },
    styles: { backgroundColor: '#050505', color: '#888888', fontSize: '11px', padding: '60px 20px', textAlign: 'center' }
  }
}

export default function VisualBuilder({ initialData }: { initialData?: any }) {
  const [blocks, setBlocks] = useState<EmailBlock[]>(initialData?.componentTree || initialData?.component_tree || [])
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [projectId, setProjectId] = useState<string | null>(initialData?.id || null)
  const [isSaving, setIsSaving] = useState(false)
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true)
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [leftTab, setLeftTab] = useState<'BLOCKS' | 'LAYERS'>('BLOCKS')
  const { toast } = useToast()

  const selectedBlock = blocks.find(b => b.id === selectedBlockId)

  // Drag from sidebar
  const handleDragStart = (e: React.DragEvent, type: BlockType) => {
    e.dataTransfer.setData('blockType', type)
  }

  // Drop onto canvas
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('blockType') as BlockType
    if (type && BLOCK_TEMPLATES[type]) {
      const newBlock: EmailBlock = {
        ...JSON.parse(JSON.stringify(BLOCK_TEMPLATES[type])),
        id: crypto.randomUUID()
      }
      setBlocks(prev => [...prev, newBlock])
      setSelectedBlockId(newBlock.id)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  // Canvas Actions
  const updateBlock = (id: string, updates: Partial<EmailBlock>) => {
    setBlocks(prev => prev.map(b => {
      if (b.id !== id) return b
      return { 
        ...b, 
        ...updates,
        content: { ...b.content, ...(updates.content || {}) },
        styles: { ...b.styles, ...(updates.styles || {}) }
      }
    }))
  }

  const deleteBlock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setBlocks(prev => prev.filter(b => b.id !== id))
    if (selectedBlockId === id) setSelectedBlockId(null)
  }

  const duplicateBlock = (block: EmailBlock, e: React.MouseEvent) => {
    e.stopPropagation()
    const newItem = { ...JSON.parse(JSON.stringify(block)), id: crypto.randomUUID() }
    const index = blocks.findIndex(b => b.id === block.id)
    const newArray = [...blocks]
    newArray.splice(index + 1, 0, newItem)
    setBlocks(newArray)
    setSelectedBlockId(newItem.id)
  }

  // Preview Renderer for each block type
  const renderBlockPreview = (block: EmailBlock) => {
    switch (block.type) {
      case 'header':
        return (
          <div style={{ padding: block.styles.padding, backgroundColor: block.styles.backgroundColor, textAlign: block.styles.textAlign }}>
            {block.content.src ? (
               <img src={block.content.src} alt={block.content.alt} style={{ maxHeight: '60px', margin: block.styles.textAlign === 'center' ? '0 auto' : undefined }} />
            ) : (
               <h1 style={{ color: block.styles.color, margin: 0, fontSize: '24px', fontWeight: 'bold' }}>{block.content.text}</h1>
            )}
          </div>
        )
      case 'hero':
        return (
          <div style={{ backgroundColor: block.styles.backgroundColor, padding: block.styles.padding, width: '100%' }}>
            <img 
              src={block.content.src} 
              alt={block.content.alt} 
              style={{ width: '100%', height: 'auto', display: 'block' }} 
            />
          </div>
        )
      case 'text':
        return (
          <div style={{ padding: block.styles.padding, backgroundColor: block.styles.backgroundColor, textAlign: block.styles.textAlign as any }}>
            <p style={{ color: block.styles.color, fontSize: block.styles.fontSize, margin: 0, lineHeight: '1.8', letterSpacing: '0.025em' }}>
              {block.content.text?.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}
            </p>
          </div>
        )
      case 'button':
        return (
          <div style={{ padding: block.styles.padding, backgroundColor: block.styles.backgroundColor, textAlign: block.styles.textAlign }}>
            <a 
              href={block.content.url} 
              style={{ 
                display: 'inline-block', 
                backgroundColor: block.styles.backgroundColor, 
                color: block.styles.color, 
                padding: block.styles.padding, 
                borderRadius: block.styles.borderRadius,
                textDecoration: 'none',
                fontSize: block.styles.fontSize,
                fontWeight: 'bold',
                fontFamily: 'sans-serif'
              }}
              onClick={(e) => e.preventDefault()} // Prevent nav in editor
            >
              {block.content.text}
            </a>
          </div>
        )
      case 'divider':
        return (
          <div style={{ padding: block.styles.padding, backgroundColor: 'transparent' }}>
            <div style={{ height: '1px', backgroundColor: block.styles.backgroundColor || 'var(--border)', width: '100%' }} />
          </div>
        )
      case 'footer':
        return (
          <div style={{ padding: block.styles.padding, backgroundColor: block.styles.backgroundColor, textAlign: block.styles.textAlign }}>
            <p style={{ color: block.styles.color, fontSize: block.styles.fontSize, margin: 0, lineHeight: '1.4' }}>
              {block.content.text?.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}
            </p>
          </div>
        )
      default:
        return null
    }
  }

  // Top Bar Actions
  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/emails/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: projectId || undefined,
          name: `DesignOS Email - ${new Date().toLocaleDateString()}`,
          blocks,
          type: 'email_designer'
        })
      })

      if (!response.ok) throw new Error()
      
      const data = await response.json()
      if (data.projectId) {
        setProjectId(data.projectId)
        const url = new URL(window.location.href)
        url.searchParams.set('id', data.projectId)
        window.history.replaceState({}, '', url.toString())
      }

      toast({ title: 'Template Secured', description: 'Your visual intelligence has been backed up to the DesignOS Vault.' })
    } catch (err) {
      toast({ title: 'Sync Failure', description: 'Local design persists, but cloud sync is offline.', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleTestEmail = async () => {
    // We send a hardcoded prompt to ask user email or default to dev
    const mockEmail = "test@designos.dev"
    try {
      toast({ title: 'Checking Delivery', description: 'Sending test dispatch via Resend...' })
      const res = await fetch('/api/emails/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocks, recipientEmail: mockEmail })
      })
      const data = await res.json()
      if (data.success) {
         toast({ title: 'Dispatched', description: data.message })
       } else {
         toast({ title: 'Failed', description: data.error, variant: 'destructive' })
       }
    } catch {
       toast({ title: 'Error', description: 'Failed to dispatch test', variant: 'destructive' })
    }
  }

  const handleCopyCode = async () => {
    try {
      const html = compileEmailBlocksToHTML(blocks as any)
      await navigator.clipboard.writeText(html)
      toast({ title: 'Code Copied', description: 'HTML layout logic copied directly to your clipboard!' })
    } catch {
      toast({ title: 'Copy Failed', description: 'Failed to compile email.', variant: 'destructive' })
    }
  }


  return (
    <div className="flex h-[800px] bg-[var(--dark)] border border-[var(--border)] rounded-3xl overflow-hidden mt-8 shadow-2xl relative">
      
      {/* LEFT SIDEBAR: Tabs */}
      <AnimatePresence initial={false}>
        {isLeftSidebarOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-[#0a0a0a] border-r border-white/5 flex flex-col overflow-hidden"
          >
            <div className="flex border-b border-white/5">
              <button 
                onClick={() => setLeftTab('BLOCKS')}
                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${leftTab === 'BLOCKS' ? 'text-[var(--gold)] border-b-2 border-[var(--gold)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              >
                Elements
              </button>
              <button 
                onClick={() => setLeftTab('LAYERS')}
                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${leftTab === 'LAYERS' ? 'text-[var(--gold)] border-b-2 border-[var(--gold)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              >
                Outline
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {leftTab === 'BLOCKS' && (
                <div className="p-6 space-y-4">
                  {[
                    { type: 'header', icon: <AlignLeft />, label: 'Branding' },
                    { type: 'hero', icon: <ImageIcon />, label: 'Visual' },
                    { type: 'text', icon: <Type />, label: 'Typography' },
                    { type: 'button', icon: <InternalLink />, label: 'Call to Action' },
                    { type: 'divider', icon: <Minus />, label: 'Spacing' },
                    { type: 'footer', icon: <LayoutTemplate />, label: 'Legacy' }
                  ].map((item) => (
                    <div 
                      key={item.type}
                      draggable 
                      onDragStart={(e) => handleDragStart(e, item.type as BlockType)} 
                      className="group p-4 bg-white/5 border border-white/5 rounded-2xl cursor-grab active:cursor-grabbing hover:border-[var(--gold)]/30 transition-all flex items-center gap-4"
                    >
                      <div className="text-[var(--text-muted)] group-hover:text-[var(--gold)] transition-colors">
                        {React.cloneElement(item.icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider">{item.label}</span>
                    </div>
                  ))}
                </div>
              )}

              {leftTab === 'LAYERS' && (
                <div className="p-4 space-y-2">
                  {blocks.map((block, idx) => (
                    <div 
                      key={block.id}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${selectedBlockId === block.id ? 'bg-[var(--gold)]/10 border-[var(--gold)]/40 text-[var(--gold)]' : 'bg-transparent border-transparent hover:bg-white/5 text-[var(--text-muted)]'}`}
                    >
                      <span className="text-[10px] font-bold opacity-50">#0{idx+1}</span>
                      <span className="text-xs uppercase font-bold">{block.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MIDDLE: Canvas area */}
      <div className="flex-1 flex flex-col bg-[var(--dark)]">
        <div className="h-16 border-b border-white/5 bg-[#0a0a0a] flex items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
                className={`p-2 rounded transition-colors ${isLeftSidebarOpen ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              >
                {isLeftSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
              <button 
                onClick={() => setPreviewMode('desktop')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${previewMode === 'desktop' ? 'bg-[var(--gold)] text-black' : 'text-[var(--text-muted)] hover:text-white'}`}
              >
                Desktop
              </button>
              <button 
                onClick={() => setPreviewMode('mobile')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${previewMode === 'mobile' ? 'bg-[var(--gold)] text-black' : 'text-[var(--text-muted)] hover:text-white'}`}
              >
                Mobile
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleCopyCode} className="border-white/5 hover:bg-white/5 text-xs font-bold">
              <Code className="w-3.5 h-3.5 mr-2 text-[var(--gold)]"/> SOURCE
            </Button>
            <Button variant="outline" size="sm" onClick={handleTestEmail} className="border-white/5 hover:bg-white/5 text-xs font-bold">
              <Send className="w-3.5 h-3.5 mr-2 text-[var(--gold)]"/> DISPATCH
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving} className="bg-[var(--gold)] text-black hover:bg-[var(--gold-light)] text-xs font-black">
              <Save className="w-3.5 h-3.5 mr-2" /> SYNC
            </Button>
            <button
              onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
              className={`p-2 rounded transition-colors ${isRightSidebarOpen ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
            >
              {isRightSidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-12 relative flex justify-center custom-scrollbar">
          <motion.div 
            layout
            animate={{ width: previewMode === 'desktop' ? 600 : 375 }}
            className="h-fit bg-[var(--dark2)] shadow-2xl isolate border border-white/5 overflow-hidden transition-all duration-500"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {blocks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] border-2 border-dashed border-[var(--border)] m-8">
                <LayoutTemplate className="w-12 h-12 mb-4 text-[var(--text-muted)]" />
                <p>Drag blocks from the sidebar to start building.</p>
              </div>
            ) : (
              <Reorder.Group axis="y" values={blocks} onReorder={setBlocks} className="w-full">
                <AnimatePresence>
                  {blocks.map((block) => (
                    <Reorder.Item 
                      key={block.id} 
                      value={block}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`relative group cursor-pointer transition-all ${selectedBlockId === block.id ? 'ring-2 ring-[var(--gold)] z-10 scale-[1.01] shadow-2xl' : 'hover:ring-1 hover:ring-[var(--gold)]/20'}`}
                    >
                      {/* Hover Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-20">
                        <button className="p-1.5 bg-[var(--dark2)] text-[var(--text)] rounded drop-shadow hover:text-[var(--gold)]" onClick={(e) => duplicateBlock(block, e)}>
                           <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 bg-[var(--dark2)] text-[var(--text)] rounded drop-shadow hover:text-red-500" onClick={(e) => deleteBlock(block.id, e)}>
                           <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {renderBlockPreview(block)}
                    </Reorder.Item>
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Properties */}
      <AnimatePresence initial={false}>
        {isRightSidebarOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 400, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="bg-[var(--dark2)] border-l border-[var(--border)] flex flex-col overflow-hidden whitespace-nowrap"
          >
        <div className="p-4 border-b font-medium">Properties Panel</div>
        <div className="p-4 flex-1 overflow-y-auto">
          {selectedBlock ? (
            <div className="space-y-6" key={selectedBlock.id}>
              
              {/* Content Properties */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40">Content</h4>
                
                {selectedBlock.content.text !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Text Content</Label>
                    {selectedBlock.type === 'text' || selectedBlock.type === 'footer' ? (
                      <Textarea 
                        rows={4} 
                        value={selectedBlock.content.text} 
                        onChange={e => updateBlock(selectedBlock.id, { content: { text: e.target.value } })} 
                        className="text-sm"
                      />
                    ) : (
                      <Input 
                        value={selectedBlock.content.text} 
                        onChange={e => updateBlock(selectedBlock.id, { content: { text: e.target.value } })}
                      />
                    )}
                  </div>
                )}

                {selectedBlock.content.url !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Link URL</Label>
                    <Input 
                      value={selectedBlock.content.url} 
                      onChange={e => updateBlock(selectedBlock.id, { content: { url: e.target.value } })}
                    />
                  </div>
                )}

                {selectedBlock.content.src !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Image Source (URL)</Label>
                    <Input 
                      value={selectedBlock.content.src} 
                      onChange={e => updateBlock(selectedBlock.id, { content: { src: e.target.value } })}
                    />
                  </div>
                )}
              </div>

              <div className="h-px bg-[var(--dark2)]" />

              {/* Style Properties */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Styling</h4>
                
                {selectedBlock.styles.backgroundColor !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Background Color</Label>
                    <div className="flex gap-2">
                       <Input 
                         type="color" 
                         value={selectedBlock.styles.backgroundColor} 
                         onChange={e => updateBlock(selectedBlock.id, { styles: { backgroundColor: e.target.value } })}
                         className="w-12 p-1 h-9"
                       />
                       <Input 
                         type="text" 
                         value={selectedBlock.styles.backgroundColor} 
                         onChange={e => updateBlock(selectedBlock.id, { styles: { backgroundColor: e.target.value } })}
                         className="flex-1 font-mono text-sm"
                       />
                    </div>
                  </div>
                )}

                {selectedBlock.styles.color !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Text Color / Accent</Label>
                    <div className="flex gap-2">
                       <Input 
                         type="color" 
                         value={selectedBlock.styles.color} 
                         onChange={e => updateBlock(selectedBlock.id, { styles: { color: e.target.value } })}
                         className="w-12 p-1 h-9"
                       />
                       <Input 
                         type="text" 
                         value={selectedBlock.styles.color} 
                         onChange={e => updateBlock(selectedBlock.id, { styles: { color: e.target.value } })}
                         className="flex-1 font-mono text-sm"
                       />
                    </div>
                  </div>
                )}

                {selectedBlock.styles.padding !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Padding</Label>
                    <Input 
                      value={selectedBlock.styles.padding} 
                      onChange={e => updateBlock(selectedBlock.id, { styles: { padding: e.target.value } })}
                    />
                  </div>
                )}

                {selectedBlock.styles.textAlign !== undefined && (
                  <div className="space-y-1">
                    <Label className="text-xs">Alignment</Label>
                    <Tabs 
                      value={selectedBlock.styles.textAlign} 
                      onValueChange={v => updateBlock(selectedBlock.id, { styles: { textAlign: v as any }})}
                    >
                      <TabsList className="w-full grid grid-cols-3">
                        <TabsTrigger value="left">Left</TabsTrigger>
                        <TabsTrigger value="center">Center</TabsTrigger>
                        <TabsTrigger value="right">Right</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)]">
              <p className="text-sm">Select a block on the canvas to configure it.</p>
            </div>
          )}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
</div>
  )
}


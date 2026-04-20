'use client'

import { useState } from 'react'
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
  AlignLeft, Save, Send, Code, LayoutTemplate, Copy, Trash2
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
    content: { src: '', alt: 'Logo', text: 'Brand Name' },
    styles: { backgroundColor: '#ffffff', color: '#000000', padding: '20px', textAlign: 'center' }
  },
  hero: {
    id: '', type: 'hero',
    content: { src: 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=600&auto=format&fit=crop', alt: 'Hero Image' },
    styles: { backgroundColor: '#f0f0f0', padding: '0px', textAlign: 'center' }
  },
  text: {
    id: '', type: 'text',
    content: { text: 'Type your message here. Use this block for your main body paragraphs or descriptions.' },
    styles: { backgroundColor: '#ffffff', color: '#333333', fontSize: '16px', padding: '20px', textAlign: 'left' }
  },
  button: {
    id: '', type: 'button',
    content: { text: 'Click Here', url: 'https://example.com' },
    styles: { backgroundColor: '#0066cc', color: '#ffffff', fontSize: '16px', padding: '12px 24px', borderRadius: '4px', textAlign: 'center' }
  },
  divider: {
    id: '', type: 'divider',
    content: {},
    styles: { backgroundColor: '#e2e8f0', padding: '20px' }
  },
  footer: {
    id: '', type: 'footer',
    content: { text: '© 2024 Your Brand. All rights reserved.\n123 Street Name, City, Country\nUnsubscribe | Privacy Policy' },
    styles: { backgroundColor: '#f8fafc', color: '#64748b', fontSize: '12px', padding: '30px', textAlign: 'center' }
  }
}

export default function VisualBuilder({ initialData }: { initialData?: any }) {
  const [blocks, setBlocks] = useState<EmailBlock[]>(initialData?.componentTree || [])
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [projectId, setProjectId] = useState<string | null>(initialData?.id || null)
  const [isSaving, setIsSaving] = useState(false)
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
          <div style={{ padding: block.styles.padding, backgroundColor: block.styles.backgroundColor, textAlign: block.styles.textAlign }}>
            <p style={{ color: block.styles.color, fontSize: block.styles.fontSize, margin: 0, lineHeight: '1.6' }}>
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
                backgroundColor: block.styles.color === '#ffffff' && block.styles.backgroundColor !== '#ffffff' ? '#ffffff' : block.styles.color, 
                color: block.styles.backgroundColor, 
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
          <div style={{ padding: block.styles.padding, backgroundColor: '#ffffff' }}>
            <div style={{ height: '1px', backgroundColor: block.styles.backgroundColor, width: '100%' }} />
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
          name: `Email Template - ${new Date().toLocaleDateString()}`,
          blocks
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

      toast({ title: 'Template Saved', description: 'Your email template has been securely saved to the cloud.' })
    } catch (err) {
      toast({ title: 'Save Failed', description: 'Could not connect to database.', variant: 'destructive' })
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
    <div className="flex h-[800px] bg-gray-50 border rounded-xl overflow-hidden mt-6">
      
      {/* LEFT SIDEBAR: Draggable Blocks */}
      <div className="w-64 bg-white border-r flex flex-col">
        <div className="p-4 border-b font-medium flex items-center gap-2">
          <LayoutTemplate className="w-4 h-4"/> 
          Components
        </div>
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          <div draggable onDragStart={(e) => handleDragStart(e, 'header')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <AlignLeft className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Header</span>
          </div>
          <div draggable onDragStart={(e) => handleDragStart(e, 'hero')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <ImageIcon className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Hero Image</span>
          </div>
          <div draggable onDragStart={(e) => handleDragStart(e, 'text')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <Type className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Text Block</span>
          </div>
          <div draggable onDragStart={(e) => handleDragStart(e, 'button')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <InternalLink className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Button</span>
          </div>
          <div draggable onDragStart={(e) => handleDragStart(e, 'divider')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <Minus className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Divider</span>
          </div>
          <div draggable onDragStart={(e) => handleDragStart(e, 'footer')} className="p-3 border rounded bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col items-center gap-2 transition-colors">
            <LayoutTemplate className="w-6 h-6 text-gray-500" />
            <span className="text-xs font-medium">Footer</span>
          </div>
        </div>
      </div>

      {/* MIDDLE: Canvas area */}
      <div className="flex-1 flex flex-col bg-gray-100">
        <div className="h-14 border-b bg-white flex items-center justify-between px-4">
          <span className="text-sm font-medium text-gray-500">Visual Editor</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyCode}>
              <Code className="w-4 h-4 mr-2"/> HTML
            </Button>
            <Button variant="outline" size="sm" onClick={handleTestEmail}>
              <Send className="w-4 h-4 mr-2"/> Send Test
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" /> {isSaving ? "Saving..." : "Save Template"}
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 relative">
          <div 
            className="w-[600px] min-h-[500px] mx-auto bg-white shadow-xl isolate"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {blocks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 m-8">
                <LayoutTemplate className="w-12 h-12 mb-4 text-gray-300" />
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
                      className={`relative group cursor-pointer transition-colors ${selectedBlockId === block.id ? 'ring-2 ring-blue-500 z-10' : 'hover:ring-1 hover:ring-gray-300'}`}
                    >
                      {/* Hover Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-20">
                        <button className="p-1.5 bg-white text-gray-600 rounded drop-shadow hover:text-blue-500" onClick={(e) => duplicateBlock(block, e)}>
                           <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 bg-white text-gray-600 rounded drop-shadow hover:text-red-500" onClick={(e) => deleteBlock(block.id, e)}>
                           <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {renderBlockPreview(block)}
                    </Reorder.Item>
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Properties */}
      <div className="w-80 bg-white border-l flex flex-col">
        <div className="p-4 border-b font-medium">Properties Panel</div>
        <div className="p-4 flex-1 overflow-y-auto">
          {selectedBlock ? (
            <div className="space-y-6">
              
              {/* Content Properties */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Content</h4>
                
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

              <div className="h-px bg-gray-200" />

              {/* Style Properties */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Styling</h4>
                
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
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <p className="text-sm">Select a block on the canvas to configure it.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

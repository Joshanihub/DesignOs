'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Palette, 
  Type, 
  Image, 
  Layout, 
  Lightbulb, 
  Download, 
  Copy,
  Plus,
  X,
  Camera,
  Brush,
  Grid3x3,
  Sparkles
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAutoSaveDesign } from '@/hooks/use-auto-save-design'
import { Skeleton } from '@/components/ui/skeleton'

interface MoodBoardInput {
  keywords: string[]
  style?: 'modern' | 'minimalist' | 'bold' | 'elegant' | 'playful' | 'corporate' | 'artistic' | 'vintage'
  colorScheme?: 'warm' | 'cool' | 'monochrome' | 'vibrant' | 'pastel' | 'earth'
  industry?: string
  description?: string
}

interface MoodBoardOutput {
  title: string
  description: string
  styleTags: string[]
  colorPalette: Array<{
    name: string
    hex: string
    rgb: string
    usage: string
  }>
  typography: {
    primary: {
      name: string
      category: string
      characteristics: string[]
    }
    secondary: {
      name: string
      category: string
      characteristics: string[]
    }
    accent: {
      name: string
      category: string
      characteristics: string[]
    }
  }
  imagery: Array<{
    type: 'photography' | 'illustration' | 'pattern' | 'texture' | 'iconography'
    description: string
    style: string
    keywords: string[]
    source?: string
  }>
  layoutElements: Array<{
    type: 'grid' | 'asymmetrical' | 'centered' | 'diagonal' | 'modular'
    description: string
    bestFor: string[]
  }>
  designPrinciples: Array<{
    principle: string
    application: string
    rationale: string
  }>
  assets: Array<{
    name: string
    type: string
    description: string
    suggestedSource: string
  }>
  inspiration: Array<{
    source: string
    description: string
    url?: string
    why: string
  }>
}

export default function MoodBoardCreator({ initialData }: { initialData?: any }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const [generatedMoodBoard, setGeneratedMoodBoard] = useState<MoodBoardOutput | null>(initialData?.content || null)
  const { toast } = useToast()
  const { autoSaveDesign } = useAutoSaveDesign()

  const [formData, setFormData] = useState<MoodBoardInput>({
    keywords: [],
    style: undefined,
    colorScheme: undefined,
    industry: '',
    description: ''
  })

  const [newKeyword, setNewKeyword] = useState('')

  const handleAddKeyword = () => {
    if (newKeyword.trim() && formData.keywords.length < 10) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()]
      }))
      setNewKeyword('')
    }
  }

  const handleRemoveKeyword = (index: number) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter((_, i) => i !== index)
    }))
  }

  const handleGenerate = async () => {
    if (formData.keywords.length === 0) {
      toast({
        title: 'Missing Keywords',
        description: 'Please add at least one keyword to describe your mood board.',
        variant: 'destructive'
      })
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/mood-board', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to generate mood board')
      }

      const moodBoard = await response.json()
      setGeneratedMoodBoard(moodBoard)
      
      // Auto-save to projects
      await autoSaveDesign({
        designType: 'mood-board',
        prompt: formData.keywords.join(', ') + (formData.description ? ` - ${formData.description}` : ''),
        generatedContent: moodBoard,
        metadata: {
          style: formData.style,
          colorScheme: formData.colorScheme,
          industry: formData.industry,
          keywords: formData.keywords
        }
      })
      
      toast({
        title: 'Mood Board Generated!',
        description: 'Your visual mood board is ready to inspire your design.'
      })
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Failed to generate mood board. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedMoodBoard) return
    
    setIsSaving(true)
    try {
      const response = await fetch(docId ? `/api/projects/${docId}` : '/api/projects', {
        method: docId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: generatedMoodBoard.title || 'Untitled Mood Board',
          description: generatedMoodBoard.description,
          framework: 'HTML',
          htmlContent: JSON.stringify(generatedMoodBoard),
          canvasState: {
            type: 'mood-board',
            content: generatedMoodBoard,
            version: '1.0',
          },
          metadata: {
            type: 'mood-board',
            designType: 'mood-board',
            keywords: generatedMoodBoard.styleTags,
          },
        })
      })

      if (!response.ok) throw new Error('Save failed')
      
      const data = await response.json()
      const project = data.project || data
      if (project?.id) {
        setDocId(project.id)
        toast({
          title: 'Mood Board Saved',
          description: 'Your mood board has been securely saved to the cloud.'
        })
        // Update URL with ID without full refresh
        const url = new URL(window.location.href)
        url.searchParams.set('id', project.id)
        window.history.replaceState({}, '', url.toString())
      }
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Failed to save to cloud. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyMoodBoard = () => {
    if (!generatedMoodBoard) return

    const moodBoardText = `
MOOD BOARD: ${generatedMoodBoard.title}

${generatedMoodBoard.description}

STYLE TAGS:
${generatedMoodBoard.styleTags.join(', ')}

COLOR PALETTE:
${generatedMoodBoard.colorPalette.map(color => `- ${color.name}: ${color.hex} (${color.usage})`).join('\n')}

TYPOGRAPHY:
Primary: ${generatedMoodBoard.typography.primary.name} (${generatedMoodBoard.typography.primary.category})
Secondary: ${generatedMoodBoard.typography.secondary.name} (${generatedMoodBoard.typography.secondary.category})
Accent: ${generatedMoodBoard.typography.accent.name} (${generatedMoodBoard.typography.accent.category})

IMAGERY:
${generatedMoodBoard.imagery.map(img => `- ${img.type}: ${img.description} (${img.style})`).join('\n')}

LAYOUT ELEMENTS:
${generatedMoodBoard.layoutElements.map(layout => `- ${layout.type}: ${layout.description}`).join('\n')}

DESIGN PRINCIPLES:
${generatedMoodBoard.designPrinciples.map(principle => `- ${principle.principle}: ${principle.application}`).join('\n')}

INSPIRATION:
${generatedMoodBoard.inspiration.map(insp => `- ${insp.source}: ${insp.description}`).join('\n')}
    `.trim()

    navigator.clipboard.writeText(moodBoardText)
    toast({
      title: 'Copied to Clipboard',
      description: 'Mood board details have been copied to your clipboard.'
    })
  }

  const getImageryIcon = (type: string) => {
    switch (type) {
      case 'photography':
        return <Camera className="w-4 h-4" />
      case 'illustration':
        return <Brush className="w-4 h-4" />
      case 'pattern':
      case 'texture':
        return <Grid3x3 className="w-4 h-4" />
      case 'iconography':
        return <Sparkles className="w-4 h-4" />
      default:
        return <Image className="w-4 h-4" />
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Palette className="w-8 h-8 text-purple-500" />
          AI Mood Board Creator
        </h1>
        <p className="text-muted-foreground">
          Generate inspiring visual mood boards from keywords to guide your design direction
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Mood Board Parameters</CardTitle>
            <CardDescription>
              Define the visual direction and emotional tone for your design
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Keywords *</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add keywords (e.g., minimalist, nature, tech)"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddKeyword()}
                />
                <Button onClick={handleAddKeyword} size="sm" disabled={formData.keywords.length >= 10}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.keywords.map((keyword, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer">
                    {keyword}
                    <button
                      onClick={() => handleRemoveKeyword(index)}
                      className="ml-2 text-xs hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formData.keywords.length}/10 keywords
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="style">Style Preference</Label>
                <Select
                  value={formData.style}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    style: value as any
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="minimalist">Minimalist</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="elegant">Elegant</SelectItem>
                    <SelectItem value="playful">Playful</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                    <SelectItem value="artistic">Artistic</SelectItem>
                    <SelectItem value="vintage">Vintage</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="colorScheme">Color Scheme</Label>
                <Select
                  value={formData.colorScheme}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    colorScheme: value as any
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select scheme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warm">Warm</SelectItem>
                    <SelectItem value="cool">Cool</SelectItem>
                    <SelectItem value="monochrome">Monochrome</SelectItem>
                    <SelectItem value="vibrant">Vibrant</SelectItem>
                    <SelectItem value="pastel">Pastel</SelectItem>
                    <SelectItem value="earth">Earth</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="industry">Industry Context</Label>
              <Input
                id="industry"
                placeholder="e.g., SaaS, Fashion, Healthcare, Education"
                value={formData.industry}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  industry: e.target.value
                }))}
              />
            </div>

            <div>
              <Label htmlFor="description">Additional Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the emotional tone, target audience, or specific requirements..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  description: e.target.value
                }))}
                rows={3}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || formData.keywords.length === 0}
              className="w-full"
              size="lg"
            >
              {isGenerating ? 'Generating Mood Board...' : 'Generate Mood Board'}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Mood Board Output */}
        <div>
          {isGenerating ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Skeleton key={i} className="h-16 w-full rounded" />
                  ))}
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ) : generatedMoodBoard ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    {generatedMoodBoard.title}
                  </CardTitle>
                  <CardDescription>
                    {generatedMoodBoard.description}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyMoodBoard} size="sm" variant="outline">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    size="sm" 
                    variant="default" 
                    disabled={isSaving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {isSaving ? 'Saving...' : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Save to Cloud
                      </>
                    )}
                  </Button>
                  <Button size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {generatedMoodBoard.styleTags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <Tabs defaultValue="colors" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="colors">Colors</TabsTrigger>
                    <TabsTrigger value="typography">Typography</TabsTrigger>
                    <TabsTrigger value="imagery">Imagery</TabsTrigger>
                    <TabsTrigger value="layout">Layout</TabsTrigger>
                    <TabsTrigger value="inspiration">Inspiration</TabsTrigger>
                  </TabsList>

                  <TabsContent value="colors" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Color Palette</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {generatedMoodBoard.colorPalette.map((color, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                            <div
                              className="w-12 h-12 rounded-lg border-2"
                              style={{ backgroundColor: color.hex }}
                            />
                            <div className="flex-1">
                              <h4 className="font-medium text-sm">{color.name}</h4>
                              <p className="text-xs text-muted-foreground">{color.hex}</p>
                              <p className="text-xs text-muted-foreground">{color.usage}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="typography" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Type className="w-4 h-4" />
                        Typography System
                      </h3>
                      <div className="space-y-3">
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium">Primary: {generatedMoodBoard.typography.primary.name}</h4>
                          <p className="text-sm text-muted-foreground">{generatedMoodBoard.typography.primary.category}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {generatedMoodBoard.typography.primary.characteristics.map((char, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {char}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium">Secondary: {generatedMoodBoard.typography.secondary.name}</h4>
                          <p className="text-sm text-muted-foreground">{generatedMoodBoard.typography.secondary.category}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {generatedMoodBoard.typography.secondary.characteristics.map((char, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {char}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium">Accent: {generatedMoodBoard.typography.accent.name}</h4>
                          <p className="text-sm text-muted-foreground">{generatedMoodBoard.typography.accent.category}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {generatedMoodBoard.typography.accent.characteristics.map((char, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {char}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="imagery" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Image className="w-4 h-4" />
                        Imagery & Visual Elements
                      </h3>
                      <div className="space-y-3">
                        {generatedMoodBoard.imagery.map((img, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              {getImageryIcon(img.type)}
                              <h4 className="font-medium capitalize">{img.type}</h4>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{img.description}</p>
                            <p className="text-sm mb-2">
                              <span className="font-medium">Style:</span> {img.style}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {img.keywords.map((keyword, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                            {img.source && (
                              <p className="text-xs text-muted-foreground mt-2">
                                <span className="font-medium">Suggested source:</span> {img.source}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="layout" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Layout className="w-4 h-4" />
                        Layout Elements
                      </h3>
                      <div className="space-y-3">
                        {generatedMoodBoard.layoutElements.map((layout, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <h4 className="font-medium capitalize mb-1">{layout.type} Layout</h4>
                            <p className="text-sm text-muted-foreground mb-2">{layout.description}</p>
                            <div>
                              <span className="text-sm font-medium">Best for:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {layout.bestFor.map((use, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    {use}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Design Principles
                      </h3>
                      <div className="space-y-3">
                        {generatedMoodBoard.designPrinciples.map((principle, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">{principle.principle}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{principle.application}</p>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Rationale:</span> {principle.rationale}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="inspiration" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Suggested Assets</h3>
                      <div className="space-y-2">
                        {generatedMoodBoard.assets.map((asset, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <h4 className="font-medium">{asset.name}</h4>
                            <p className="text-sm text-muted-foreground mb-1">{asset.description}</p>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Source:</span> {asset.suggestedSource}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3">Inspiration Sources</h3>
                      <div className="space-y-3">
                        {generatedMoodBoard.inspiration.map((insp, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">{insp.source}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{insp.description}</p>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Why:</span> {insp.why}
                            </p>
                            {insp.url && (
                              <a
                                href={insp.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-[var(--gold)] hover:underline"
                              >
                                View Example
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Palette className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">Ready to Create Your Mood Board?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add keywords that describe your desired visual direction and let AI create an inspiring mood board.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}


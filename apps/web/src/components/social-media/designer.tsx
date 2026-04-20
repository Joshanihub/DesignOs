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
  Instagram, 
  Twitter, 
  Linkedin, 
  Facebook, 
  Music,
  Pin,
  Download, 
  Copy,
  Smartphone,
  Palette,
  Type,
  Image as ImageIcon,
  Layout,
  Target,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Sparkles
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'

interface SocialMediaInput {
  content: string
  platform: 'instagram' | 'twitter' | 'linkedin' | 'facebook' | 'tiktok' | 'pinterest'
  type: 'post' | 'story' | 'header' | 'banner' | 'ad' | 'cover'
  brandGuidelines?: {
    colors?: string[]
    fonts?: string[]
    logo?: string
    style?: string
  }
  targetAudience?: string
  callToAction?: string
}

interface SocialMediaOutput {
  design: {
    title: string
    description: string
    dimensions: {
      width: number
      height: number
      unit: string
    }
    platform: string
    type: string
  }
  visualElements: {
    layout: string
    composition: string[]
    focalPoint: string
    visualHierarchy: string[]
  }
  colorScheme: {
    primary: string[]
    secondary: string[]
    accent: string[]
    background: string
    textColors: string[]
  }
  typography: {
    headline: {
      font: string
      size: string
      weight: string
      lineHeight: string
    }
    body: {
      font: string
      size: string
      weight: string
      lineHeight: string
    }
    cta: {
      font: string
      size: string
      weight: string
      lineHeight: string
    }
  }
  content: {
    headline: string
    subheadline?: string
    body?: string
    callToAction?: string
    hashtags: string[]
  }
  imagery: {
    type: 'photography' | 'illustration' | 'graphic' | 'pattern' | 'typography-only'
    style: string
    subjects: string[]
    mood: string
    technicalRequirements: string[]
  }
  assets: Array<{
    name: string
    type: string
    description: string
    specifications: {
      dimensions: string
      format: string
      resolution: string
      notes?: string
    }
  }>
  platformGuidelines: {
    bestPractices: string[]
    restrictions: string[]
    recommendations: string[]
    technicalSpecs: {
      maxWidth: string
      maxHeight: string
      aspectRatio: string
      fileFormat: string[]
      fileSize: string
    }
  }
  exportOptions: Array<{
    format: string
    useCase: string
    quality: string
    notes?: string
  }>
}

const PLATFORM_ICONS = {
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin,
  facebook: Facebook,
  tiktok: Music,
  pinterest: Pin
}

const PLATFORM_COLORS = {
  instagram: 'bg-gradient-to-br from-purple-500 to-pink-500',
  twitter: 'bg-blue-500',
  linkedin: 'bg-blue-700',
  facebook: 'bg-blue-600',
  tiktok: 'bg-black',
  pinterest: 'bg-red-600'
}

export default function SocialMediaDesigner({ initialData }: { initialData?: any }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const [generatedDesign, setGeneratedDesign] = useState<SocialMediaOutput | null>(initialData?.content || null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<SocialMediaInput>({
    content: '',
    platform: 'instagram',
    type: 'post',
    brandGuidelines: {
      colors: [],
      fonts: [],
      logo: '',
      style: ''
    },
    targetAudience: '',
    callToAction: ''
  })

  const [newColor, setNewColor] = useState('')
  const [newFont, setNewFont] = useState('')

  const handleAddColor = () => {
    if (newColor.trim() && formData.brandGuidelines?.colors && formData.brandGuidelines.colors.length < 5) {
      setFormData(prev => ({
        ...prev,
        brandGuidelines: {
          ...prev.brandGuidelines!,
          colors: [...(prev.brandGuidelines?.colors || []), newColor.trim()]
        }
      }))
      setNewColor('')
    }
  }

  const handleAddFont = () => {
    if (newFont.trim() && formData.brandGuidelines?.fonts && formData.brandGuidelines.fonts.length < 3) {
      setFormData(prev => ({
        ...prev,
        brandGuidelines: {
          ...prev.brandGuidelines!,
          fonts: [...(prev.brandGuidelines?.fonts || []), newFont.trim()]
        }
      }))
      setNewFont('')
    }
  }

  const handleRemoveColor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      brandGuidelines: {
        ...prev.brandGuidelines!,
        colors: prev.brandGuidelines?.colors?.filter((_, i) => i !== index) || []
      }
    }))
  }

  const handleRemoveFont = (index: number) => {
    setFormData(prev => ({
      ...prev,
      brandGuidelines: {
        ...prev.brandGuidelines!,
        fonts: prev.brandGuidelines?.fonts?.filter((_, i) => i !== index) || []
      }
    }))
  }

  const handleGenerate = async () => {
    if (!formData.content.trim()) {
      toast({
        title: 'Missing Content',
        description: 'Please provide content for your social media design.',
        variant: 'destructive'
      })
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/social-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to generate social media design')
      }

      const design = await response.json()
      setGeneratedDesign(design)
      
      toast({
        title: 'Social Media Design Generated!',
        description: `Your ${formData.platform} ${formData.type} design is ready.`
      })
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Failed to generate social media design. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedDesign) return
    
    setIsSaving(true)
    try {
      const response = await fetch('/api/ai-docs/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: docId || undefined,
          title: generatedDesign.design.title || 'Untitled Social Design',
          type: 'social_media',
          content: generatedDesign
        })
      })

      if (!response.ok) throw new Error('Save failed')
      
      const data = await response.json()
      if (data.success) {
        setDocId(data.id)
        toast({
          title: 'Design Saved',
          description: 'Your social media design has been securely saved to the cloud.'
        })
        const url = new URL(window.location.href)
        url.searchParams.set('id', data.id)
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

  const handleCopyDesign = () => {
    if (!generatedDesign) return

    const designText = `
SOCIAL MEDIA DESIGN: ${generatedDesign.design.title}

${generatedDesign.design.description}

Platform: ${generatedDesign.design.platform}
Type: ${generatedDesign.design.type}
Dimensions: ${generatedDesign.design.dimensions.width}x${generatedDesign.design.dimensions.height}${generatedDesign.design.dimensions.unit}

VISUAL ELEMENTS:
Layout: ${generatedDesign.visualElements.layout}
Composition: ${generatedDesign.visualElements.composition.join(', ')}
Focal Point: ${generatedDesign.visualElements.focalPoint}

COLOR SCHEME:
Primary: ${generatedDesign.colorScheme.primary.join(', ')}
Secondary: ${generatedDesign.colorScheme.secondary.join(', ')}
Accent: ${generatedDesign.colorScheme.accent.join(', ')}
Background: ${generatedDesign.colorScheme.background}

TYPOGRAPHY:
Headline: ${generatedDesign.typography.headline.font} (${generatedDesign.typography.headline.size})
Body: ${generatedDesign.typography.body.font} (${generatedDesign.typography.body.size})
CTA: ${generatedDesign.typography.cta.font} (${generatedDesign.typography.cta.size})

CONTENT:
Headline: ${generatedDesign.content.headline}
${generatedDesign.content.subheadline ? `Subheadline: ${generatedDesign.content.subheadline}` : ''}
${generatedDesign.content.body ? `Body: ${generatedDesign.content.body}` : ''}
${generatedDesign.content.callToAction ? `CTA: ${generatedDesign.content.callToAction}` : ''}
Hashtags: ${generatedDesign.content.hashtags.join(', ')}

IMAGERY:
Type: ${generatedDesign.imagery.type}
Style: ${generatedDesign.imagery.style}
Mood: ${generatedDesign.imagery.mood}

PLATFORM GUIDELINES:
Best Practices: ${generatedDesign.platformGuidelines.bestPractices.join(', ')}
    `.trim()

    navigator.clipboard.writeText(designText)
    toast({
      title: 'Copied to Clipboard',
      description: 'Social media design specifications have been copied.'
    })
  }

  const PlatformIcon = PLATFORM_ICONS[formData.platform]

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Smartphone className="w-8 h-8 text-blue-500" />
          Social Media Designer
        </h1>
        <p className="text-muted-foreground">
          Create platform-optimized social media designs with AI-powered recommendations
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Design Parameters</CardTitle>
            <CardDescription>
              Configure your social media design for optimal engagement
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="content">Content *</Label>
              <Textarea
                id="content"
                placeholder="Describe your social media content, message, or campaign..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="platform">Platform *</Label>
                <Select
                  value={formData.platform}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    platform: value as any,
                    type: 'post' // Reset to default type when platform changes
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="instagram">
                      <div className="flex items-center gap-2">
                        <Instagram className="w-4 h-4" />
                        Instagram
                      </div>
                    </SelectItem>
                    <SelectItem value="twitter">
                      <div className="flex items-center gap-2">
                        <Twitter className="w-4 h-4" />
                        Twitter
                      </div>
                    </SelectItem>
                    <SelectItem value="linkedin">
                      <div className="flex items-center gap-2">
                        <Linkedin className="w-4 h-4" />
                        LinkedIn
                      </div>
                    </SelectItem>
                    <SelectItem value="facebook">
                      <div className="flex items-center gap-2">
                        <Facebook className="w-4 h-4" />
                        Facebook
                      </div>
                    </SelectItem>
                    <SelectItem value="tiktok">
                      <div className="flex items-center gap-2">
                        <Music className="w-4 h-4" />
                        TikTok
                      </div>
                    </SelectItem>
                    <SelectItem value="pinterest">
                      <div className="flex items-center gap-2">
                        <Pin className="w-4 h-4" />
                        Pinterest
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="type">Content Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    type: value as any
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.platform === 'instagram' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="story">Story</SelectItem>
                        <SelectItem value="header">Header</SelectItem>
                      </>
                    )}
                    {formData.platform === 'twitter' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="header">Header</SelectItem>
                      </>
                    )}
                    {formData.platform === 'linkedin' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="banner">Banner</SelectItem>
                      </>
                    )}
                    {formData.platform === 'facebook' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="cover">Cover</SelectItem>
                      </>
                    )}
                    {formData.platform === 'tiktok' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="ad">Ad</SelectItem>
                      </>
                    )}
                    {formData.platform === 'pinterest' && (
                      <>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="cover">Cover</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="targetAudience">Target Audience</Label>
              <Input
                id="targetAudience"
                placeholder="e.g., Young professionals, Small business owners"
                value={formData.targetAudience}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  targetAudience: e.target.value
                }))}
              />
            </div>

            <div>
              <Label htmlFor="callToAction">Call to Action</Label>
              <Input
                id="callToAction"
                placeholder="e.g., Shop Now, Learn More, Sign Up"
                value={formData.callToAction}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  callToAction: e.target.value
                }))}
              />
            </div>

            <div>
              <Label>Brand Guidelines (Optional)</Label>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Brand Colors</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., #FF6B6B"
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddColor()}
                    />
                    <Button onClick={handleAddColor} size="sm" disabled={!formData.brandGuidelines?.colors || formData.brandGuidelines.colors.length >= 5}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.brandGuidelines?.colors?.map((color, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer">
                        <div
                          className="w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: color }}
                        />
                        {color}
                        <button
                          onClick={() => handleRemoveColor(index)}
                          className="ml-2 text-xs hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Brand Fonts</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Inter, Roboto"
                      value={newFont}
                      onChange={(e) => setNewFont(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddFont()}
                    />
                    <Button onClick={handleAddFont} size="sm" disabled={!formData.brandGuidelines?.fonts || formData.brandGuidelines.fonts.length >= 3}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.brandGuidelines?.fonts?.map((font, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer">
                        {font}
                        <button
                          onClick={() => handleRemoveFont(index)}
                          className="ml-2 text-xs hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm" htmlFor="logo">Logo Description</Label>
                  <Input
                    id="logo"
                    placeholder="e.g., Minimal wordmark, Icon only"
                    value={formData.brandGuidelines?.logo || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      brandGuidelines: {
                        ...prev.brandGuidelines!,
                        logo: e.target.value
                      }
                    }))}
                  />
                </div>

                <div>
                  <Label className="text-sm" htmlFor="style">Brand Style</Label>
                  <Input
                    id="style"
                    placeholder="e.g., Modern & clean, Playful & bold"
                    value={formData.brandGuidelines?.style || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      brandGuidelines: {
                        ...prev.brandGuidelines!,
                        style: e.target.value
                      }
                    }))}
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !formData.content.trim()}
              className="w-full"
              size="lg"
            >
              {isGenerating ? 'Generating Design...' : 'Generate Social Media Design'}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Design Output */}
        <div>
          {isGenerating ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className={`h-32 rounded-lg ${PLATFORM_COLORS[formData.platform as keyof typeof PLATFORM_COLORS]}`} />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ) : generatedDesign ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <PlatformIcon className="w-5 h-5" />
                    {generatedDesign.design.title}
                  </CardTitle>
                  <CardDescription>
                    {generatedDesign.design.description}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyDesign} size="sm" variant="outline">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    size="sm"
                    variant="gradient"
                    className="shadow-lg shadow-[var(--gold)]/10"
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
                <div className="mb-4 flex items-center gap-4">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <PlatformIcon className="w-3 h-3" />
                    {generatedDesign.design.platform}
                  </Badge>
                  <Badge variant="outline">
                    {generatedDesign.design.type}
                  </Badge>
                  <Badge variant="outline">
                    {generatedDesign.design.dimensions.width}×{generatedDesign.design.dimensions.height}
                  </Badge>
                </div>

                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="visual">Visual</TabsTrigger>
                    <TabsTrigger value="content">Content</TabsTrigger>
                    <TabsTrigger value="assets">Assets</TabsTrigger>
                    <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className={`h-48 rounded-lg ${PLATFORM_COLORS[generatedDesign.design.platform as keyof typeof PLATFORM_COLORS]} flex items-center justify-center text-white font-bold text-xl`}>
                      <Smartphone className="w-16 h-16" />
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Design Overview</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Layout:</span>
                          <p className="text-muted-foreground">{generatedDesign.visualElements.layout}</p>
                        </div>
                        <div>
                          <span className="font-medium">Focal Point:</span>
                          <p className="text-muted-foreground">{generatedDesign.visualElements.focalPoint}</p>
                        </div>
                        <div>
                          <span className="font-medium">Imagery Type:</span>
                          <p className="text-muted-foreground capitalize">{generatedDesign.imagery.type}</p>
                        </div>
                        <div>
                          <span className="font-medium">Mood:</span>
                          <p className="text-muted-foreground">{generatedDesign.imagery.mood}</p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="visual" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        Color Scheme
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <span className="font-medium text-sm">Primary Colors</span>
                          <div className="flex gap-2 mt-1">
                            {generatedDesign.colorScheme.primary.map((color, index) => (
                              <div key={index} className="text-center">
                                <div
                                  className="w-12 h-12 rounded-lg border-2"
                                  style={{ backgroundColor: color }}
                                />
                                <p className="text-xs mt-1">{color}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-sm">Secondary Colors</span>
                          <div className="flex gap-2 mt-1">
                            {generatedDesign.colorScheme.secondary.map((color, index) => (
                              <div key={index} className="text-center">
                                <div
                                  className="w-10 h-10 rounded-lg border"
                                  style={{ backgroundColor: color }}
                                />
                                <p className="text-xs mt-1">{color}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-sm">Background</span>
                          <div className="flex items-center gap-2 mt-1">
                            <div
                              className="w-16 h-16 rounded-lg border-2"
                              style={{ backgroundColor: generatedDesign.colorScheme.background }}
                            />
                            <span className="text-sm">{generatedDesign.colorScheme.background}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Type className="w-4 h-4" />
                        Typography
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="p-3 border rounded-lg">
                          <span className="font-medium">Headline:</span> {generatedDesign.typography.headline.font} ({generatedDesign.typography.headline.size}, {generatedDesign.typography.headline.weight})
                        </div>
                        <div className="p-3 border rounded-lg">
                          <span className="font-medium">Body:</span> {generatedDesign.typography.body.font} ({generatedDesign.typography.body.size}, {generatedDesign.typography.body.weight})
                        </div>
                        <div className="p-3 border rounded-lg">
                          <span className="font-medium">CTA:</span> {generatedDesign.typography.cta.font} ({generatedDesign.typography.cta.size}, {generatedDesign.typography.cta.weight})
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="content" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Content Strategy</h3>
                      <div className="space-y-3">
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Headline</h4>
                          <p className="text-sm text-muted-foreground">{generatedDesign.content.headline}</p>
                        </div>
                        {generatedDesign.content.subheadline && (
                          <div className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">Subheadline</h4>
                            <p className="text-sm text-muted-foreground">{generatedDesign.content.subheadline}</p>
                          </div>
                        )}
                        {generatedDesign.content.body && (
                          <div className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">Body Text</h4>
                            <p className="text-sm text-muted-foreground">{generatedDesign.content.body}</p>
                          </div>
                        )}
                        {generatedDesign.content.callToAction && (
                          <div className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">Call to Action</h4>
                            <p className="text-sm text-muted-foreground">{generatedDesign.content.callToAction}</p>
                          </div>
                        )}
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Hashtags</h4>
                          <div className="flex flex-wrap gap-1">
                            {generatedDesign.content.hashtags.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        Imagery Guidelines
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">Type:</span> {generatedDesign.imagery.type}
                        </div>
                        <div>
                          <span className="font-medium">Style:</span> {generatedDesign.imagery.style}
                        </div>
                        <div>
                          <span className="font-medium">Subjects:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {generatedDesign.imagery.subjects.map((subject, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {subject}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium">Technical Requirements:</span>
                          <ul className="list-disc list-inside text-xs text-muted-foreground mt-1">
                            {generatedDesign.imagery.technicalRequirements.map((req, i) => (
                              <li key={i}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="assets" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Required Assets</h3>
                      <div className="space-y-3">
                        {generatedDesign.assets.map((asset, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <h4 className="font-medium mb-1">{asset.name}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{asset.description}</p>
                            <div className="text-xs text-muted-foreground">
                              <span className="font-medium">Specs:</span> {asset.specifications.dimensions} {asset.specifications.format} {asset.specifications.resolution}
                              {asset.specifications.notes && (
                                <span className="block mt-1">Notes: {asset.specifications.notes}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3">Export Options</h3>
                      <div className="space-y-2">
                        {generatedDesign.exportOptions.map((option, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <h4 className="font-medium text-sm">{option.format}</h4>
                              <p className="text-xs text-muted-foreground">{option.useCase}</p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {option.quality}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="guidelines" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Platform Guidelines
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-sm mb-2">Best Practices</h4>
                          <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                            {generatedDesign.platformGuidelines.bestPractices.map((practice, index) => (
                              <li key={index}>{practice}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-2">Restrictions</h4>
                          <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                            {generatedDesign.platformGuidelines.restrictions.map((restriction, index) => (
                              <li key={index}>{restriction}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-2">Recommendations</h4>
                          <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                            {generatedDesign.platformGuidelines.recommendations.map((rec, index) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3">Technical Specifications</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Max Dimensions:</span>
                          <p className="text-muted-foreground">{generatedDesign.platformGuidelines.technicalSpecs.maxWidth} × {generatedDesign.platformGuidelines.technicalSpecs.maxHeight}</p>
                        </div>
                        <div>
                          <span className="font-medium">Aspect Ratio:</span>
                          <p className="text-muted-foreground">{generatedDesign.platformGuidelines.technicalSpecs.aspectRatio}</p>
                        </div>
                        <div>
                          <span className="font-medium">File Formats:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {generatedDesign.platformGuidelines.technicalSpecs.fileFormat.map((format, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {format}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium">File Size:</span>
                          <p className="text-muted-foreground">{generatedDesign.platformGuidelines.technicalSpecs.fileSize}</p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Smartphone className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">Ready to Create Social Media Magic?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Design platform-optimized social media content that drives engagement and builds your brand.
                </p>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>Optimized</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    <span>Engaging</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Share2 className="w-3 h-3" />
                    <span>Shareable</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

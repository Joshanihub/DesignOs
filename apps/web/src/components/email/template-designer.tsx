'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Mail, 
  Palette, 
  Type, 
  Layout, 
  Code, 
  Download, 
  Copy,
  Smartphone,
  Monitor,
  CheckCircle,
  AlertCircle,
  Eye,
  Send,
  Users,
  Target
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAutoSaveDesign } from '@/hooks/use-auto-save-design'
import { Skeleton } from '@/components/ui/skeleton'

interface EmailTemplateInput {
  purpose: string
  type: 'newsletter' | 'marketing' | 'transactional' | 'invitation' | 'notification' | 'welcome'
  audience: string
  brandGuidelines?: {
    colors?: string[]
    fonts?: string[]
    logo?: string
    style?: string
    header?: {
      id: string
      type: 'header'
      content: {
        src: string
        alt: string
        text: string
      }
      styles: {
        backgroundColor: string
        color: string
        padding: string
        textAlign: string
      }
    }
  }
  content?: {
    subject?: string
    preheader?: string
    mainMessage?: string
    callToAction?: string
    senderInfo?: string
  }
  technical?: {
    responsive: boolean
    darkMode: boolean
    accessibility: boolean
  }
}

interface EmailTemplateOutput {
  template: {
    name: string
    description: string
    type: string
    purpose: string
  }
  structure: {
    layout: string
    sections: Array<{
      name: string
      type: string
      order: number
      description: string
    }>
  }
  design: {
    colorScheme: {
      primary: string
      secondary: string
      accent: string
      background: string
      text: string
      links: string
    }
    typography: {
      header: {
        font: string
        size: string
        weight: string
      }
      body: {
        font: string
        size: string
        weight: string
        lineHeight: string
      }
      button: {
        font: string
        size: string
        weight: string
      }
      footer: {
        id: string
        type: string
        content: { text: string }
        styles: { backgroundColor: string, color: string, fontSize: string, padding: string, textAlign: string }
      }
    }
    spacing: {
      sectionPadding: string
      elementSpacing: string
      contentWidth: string
    }
    branding: {
      logoPlacement: string
      brandColors: string[]
      brandFonts: string[]
    }
  }
  content: {
    subject: string
    preheader: string
    header: {
      logo: string
      navigation: string[]
    }
    hero: {
      headline: string
      subheadline: string
      image: string
    }
    body: {
      mainContent: string
      supportingContent: string[]
      images: string[]
    }
    footer: {
      contactInfo: string
      socialLinks: string[]
      unsubscribe: string
      address: string
    }
    callToAction: {
      text: string
      url: string
      style: string
    }
  }
  technical: {
    compatibility: {
      emailClients: string[]
      fallbacks: string[]
    }
    responsive: {
      breakpoints: string[]
      mobileOptimizations: string[]
    }
    accessibility: {
      altText: boolean
      semanticStructure: boolean
      colorContrast: boolean
      keyboardNavigation: boolean
    }
    performance: {
      imageOptimization: boolean
      codeMinification: boolean
      loadingStrategy: string
    }
  }
  code: {
    html: string
    css: string
    inlineStyles: boolean
    testing: {
      compatibility: string[]
      responsiveness: string[]
    }
  }
  deliverables: Array<{
    name: string
    type: string
    description: string
    format: string
  }>
}

export default function EmailTemplateDesigner() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedTemplate, setGeneratedTemplate] = useState<EmailTemplateOutput | null>(null)
  const { toast } = useToast()
  const { autoSaveDesign } = useAutoSaveDesign()

  // Global Command Bus for Agentic Orchestration
  useEffect(() => {
    const handleGlobalCommand = (e: any) => {
      const { action, params } = e.detail || {}
      if (!action) return

      console.log(`[Email/Agentic] Executing: ${action}`, params)

      switch (action) {
        case 'generateDesign':
        case 'generateEmail':
          if (params?.context) {
             setFormData(prev => ({ ...prev, purpose: params.context }))
             toast({ title: "Email Intent Received", description: `Drafting purpose: ${params.context}` })
          }
          break
        case 'changeEmailType':
          if (params?.type) {
            setFormData(prev => ({ ...prev, type: params.type }))
          }
          break
        default:
          console.warn(`[Email/Agentic] Action "${action}" not implemented for Email Studio.`)
      }
    }

    window.addEventListener('designos-command', handleGlobalCommand)
    return () => window.removeEventListener('designos-command', handleGlobalCommand)
  }, [toast])

  const [formData, setFormData] = useState<EmailTemplateInput>({
    purpose: '',
    type: 'newsletter',
    audience: '',
    brandGuidelines: {
      colors: [],
      fonts: [],
      header: {
        id: '', type: 'header',
        content: { src: '', alt: 'Logo', text: 'Brand Name' },
        styles: { backgroundColor: 'transparent', color: 'var(--gold)', padding: '20px', textAlign: 'center' }
      },
      logo: '',
      style: ''
    },
    content: {
      subject: '',
      preheader: '',
      mainMessage: '',
      callToAction: '',
      senderInfo: ''
    },
    technical: {
      responsive: true,
      darkMode: false,
      accessibility: true
    }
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
    if (!formData.purpose.trim() || !formData.audience.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please provide purpose and target audience.',
        variant: 'destructive'
      })
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/email-template', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to generate email template')
      }

      const template = await response.json()
      setGeneratedTemplate(template)
      
      // Auto-save to projects
      await autoSaveDesign({
        designType: 'email-template',
        prompt: `${formData.purpose} for ${formData.audience}`,
        generatedContent: template,
        metadata: {
          type: formData.type,
          audience: formData.audience,
          brandGuidelines: formData.brandGuidelines
        }
      })
      
      toast({
        title: 'Email Template Generated!',
        description: `Your ${formData.type} email template is ready.`
      })
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Failed to generate email template. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopyTemplate = () => {
    if (!generatedTemplate) return

    const templateText = `
EMAIL TEMPLATE: ${generatedTemplate.template.name}

${generatedTemplate.template.description}

Type: ${generatedTemplate.template.type}
Purpose: ${generatedTemplate.template.purpose}

SUBJECT: ${generatedTemplate.content.subject}
PREHEADER: ${generatedTemplate.content.preheader}

DESIGN SPECIFICATIONS:
Layout: ${generatedTemplate.structure.layout}
Sections: ${generatedTemplate.structure.sections.map(s => s.name).join(', ')}

COLOR SCHEME:
Primary: ${generatedTemplate.design.colorScheme.primary}
Secondary: ${generatedTemplate.design.colorScheme.secondary}
Accent: ${generatedTemplate.design.colorScheme.accent}
Background: ${generatedTemplate.design.colorScheme.background}
Text: ${generatedTemplate.design.colorScheme.text}
Links: ${generatedTemplate.design.colorScheme.links}

TYPOGRAPHY:
Header: ${generatedTemplate.design.typography.header.font} (${generatedTemplate.design.typography.header.size})
Body: ${generatedTemplate.design.typography.body.font} (${generatedTemplate.design.typography.body.size})
Button: ${generatedTemplate.design.typography.button.font} (${generatedTemplate.design.typography.button.size})

TECHNICAL REQUIREMENTS:
Compatibility: ${generatedTemplate.technical.compatibility.emailClients.join(', ')}
Responsive: ${generatedTemplate.technical.responsive.breakpoints.join(', ')}
Accessibility: ${generatedTemplate.technical.accessibility.altText ? 'Enabled' : 'Disabled'}

DELIVERABLES:
${generatedTemplate.deliverables.map(d => `- ${d.name}: ${d.description} (${d.format})`).join('\n')}
    `.trim()

    navigator.clipboard.writeText(templateText)
    toast({
      title: 'Copied to Clipboard',
      description: 'Email template specifications have been copied.'
    })
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Mail className="w-8 h-8 text-[var(--gold)]" />
          Email Template Designer
        </h1>
        <p className="text-[var(--text-muted)]">
          Create professional, cross-client compatible email templates with AI-powered design
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card className="bg-[var(--dark)] border-[var(--border)]">
          <CardHeader>
            <CardTitle>Template Configuration</CardTitle>
            <CardDescription>
              Define your email template requirements and specifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="purpose">Purpose *</Label>
              <Textarea
                id="purpose"
                placeholder="Describe the purpose of this email template..."
                value={formData.purpose}
                onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Email Type *</Label>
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
                    <SelectItem value="newsletter">Newsletter</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="transactional">Transactional</SelectItem>
                    <SelectItem value="invitation">Invitation</SelectItem>
                    <SelectItem value="notification">Notification</SelectItem>
                    <SelectItem value="welcome">Welcome</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="audience">Target Audience *</Label>
                <Input
                  id="audience"
                  placeholder="e.g., Customers, Subscribers, Employees"
                  value={formData.audience}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    audience: e.target.value
                  }))}
                />
              </div>
            </div>

            <div>
              <Label>Content Guidelines (Optional)</Label>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm" htmlFor="subject">Subject Line</Label>
                  <Input
                    id="subject"
                    placeholder="Email subject line..."
                    value={formData.content?.subject || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      content: {
                        ...prev.content!,
                        subject: e.target.value
                      }
                    }))}
                  />
                </div>
                <div>
                  <Label className="text-sm" htmlFor="preheader">Preheader Text</Label>
                  <Input
                    id="preheader"
                    placeholder="Preview text in inbox..."
                    value={formData.content?.preheader || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      content: {
                        ...prev.content!,
                        preheader: e.target.value
                      }
                    }))}
                  />
                </div>
                <div>
                  <Label className="text-sm" htmlFor="mainMessage">Main Message</Label>
                  <Textarea
                    id="mainMessage"
                    placeholder="Key message or content focus..."
                    value={formData.content?.mainMessage || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      content: {
                        ...prev.content!,
                        mainMessage: e.target.value
                      }
                    }))}
                    rows={2}
                  />
                </div>
                <div>
                  <Label className="text-sm" htmlFor="callToAction">Call to Action</Label>
                  <Input
                    id="callToAction"
                    placeholder="e.g., Shop Now, Learn More, Sign Up"
                    value={formData.content?.callToAction || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      content: {
                        ...prev.content!,
                        callToAction: e.target.value
                      }
                    }))}
                  />
                </div>
              </div>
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
                    <Button 
                       onClick={handleAddColor} 
                       size="sm" 
                       className="bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)]"
                       disabled={!formData.brandGuidelines?.colors || formData.brandGuidelines.colors.length >= 5}
                     >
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
                    placeholder="e.g., Minimal wordmark, Full logo with tagline"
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
                    placeholder="e.g., Corporate & professional, Modern & clean"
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

            <div>
              <Label>Technical Requirements</Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="responsive"
                    checked={formData.technical?.responsive}
                    onCheckedChange={(checked) => setFormData(prev => ({
                      ...prev,
                      technical: {
                        ...prev.technical!,
                        responsive: checked as boolean
                      }
                    }))}
                  />
                  <Label htmlFor="responsive" className="text-sm">Mobile Responsive</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="darkMode"
                    checked={formData.technical?.darkMode}
                    onCheckedChange={(checked) => setFormData(prev => ({
                      ...prev,
                      technical: {
                        ...prev.technical!,
                        darkMode: checked as boolean
                      }
                    }))}
                  />
                  <Label htmlFor="darkMode" className="text-sm">Dark Mode Support</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="accessibility"
                    checked={formData.technical?.accessibility}
                    onCheckedChange={(checked) => setFormData(prev => ({
                      ...prev,
                      technical: {
                        ...prev.technical!,
                        accessibility: checked as boolean
                      }
                    }))}
                  />
                  <Label htmlFor="accessibility" className="text-sm">Accessibility Compliant</Label>
                </div>
              </div>
            </div>

             <Button
               onClick={handleGenerate}
               disabled={isGenerating || !formData.purpose.trim() || !formData.audience.trim()}
               className="w-full bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] font-bold shadow-lg shadow-[var(--gold)]/20"
               size="lg"
             >
               {isGenerating ? 'Generating Template...' : 'Generate Email Template'}
             </Button>
          </CardContent>
        </Card>

        {/* Generated Template Output */}
        <div>
          {isGenerating ? (
            <Card className="bg-[var(--dark)] border-[var(--border)]">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-64 bg-[var(--border)] rounded-lg" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ) : generatedTemplate ? (
            <Card className="bg-[var(--dark)] border-[var(--border)]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    {generatedTemplate.template.name}
                  </CardTitle>
                  <CardDescription>
                    {generatedTemplate.template.description}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                   <Button onClick={handleCopyTemplate} size="sm" variant="outline" className="border-[var(--border)] hover:bg-[var(--mid)]">
                     <Copy className="w-4 h-4 mr-2" />
                     Copy
                   </Button>
                   <Button size="sm" className="bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)]">
                     <Download className="w-4 h-4 mr-2" />
                     Export
                   </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center gap-4">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {generatedTemplate.template.type}
                  </Badge>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {formData.audience}
                  </Badge>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {generatedTemplate.technical.compatibility.emailClients.length} clients
                  </Badge>
                </div>

                <Tabs defaultValue="preview" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                    <TabsTrigger value="design">Design</TabsTrigger>
                    <TabsTrigger value="content">Content</TabsTrigger>
                    <TabsTrigger value="technical">Technical</TabsTrigger>
                    <TabsTrigger value="code">Code</TabsTrigger>
                  </TabsList>

                  <TabsContent value="preview" className="space-y-4">
                    <div className="border rounded-lg p-4 bg-[var(--dark2)]">
                      <div className="max-w-md mx-auto">
                        {/* Email Preview */}
                        <div className="border rounded-lg overflow-hidden">
                          {/* Header */}
                          <div className="bg-[var(--dark)] p-3 border-b">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-[var(--border)] rounded-full" />
                              <div>
                                <div className="font-medium text-sm">Sender Name</div>
                                <div className="text-xs text-[var(--text-muted)]">{generatedTemplate.content.subject}</div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Email Body */}
                          <div className="p-4 space-y-4">
                            <div className="text-center">
                              <h2 className="text-xl font-bold mb-2">{generatedTemplate.content.hero.headline}</h2>
                              <p className="text-sm text-[var(--text)]">{generatedTemplate.content.hero.subheadline}</p>
                            </div>
                            
                            <div className="bg-[var(--border)] h-32 rounded-lg flex items-center justify-center">
                              <Mail className="w-12 h-12 text-[var(--text-muted)]" />
                            </div>
                            
                            <div className="text-sm">
                              <p>{generatedTemplate.content.body.mainContent}</p>
                            </div>
                            
                            <div className="text-center">
                              <button 
                                className="px-6 py-2 rounded text-white text-sm font-medium"
                                style={{ backgroundColor: generatedTemplate.design.colorScheme.primary }}
                              >
                                {generatedTemplate.content.callToAction.text}
                              </button>
                            </div>
                          </div>
                          
                          {/* Footer */}
                          <div className="bg-[var(--dark)] p-3 border-t text-xs text-[var(--text-muted)]">
                            <div className="text-center">
                              <p>{generatedTemplate.content.footer.unsubscribe}</p>
                              <p>{generatedTemplate.content.footer.address}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4" />
                        <span>Mobile Optimized</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Monitor className="w-4 h-4" />
                        <span>Desktop Compatible</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Accessibility Ready</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                        <span>Cross-Client Tested</span>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="design" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        Color Scheme
                      </h3>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center">
                          <div
                            className="w-full h-16 rounded-lg border-2"
                            style={{ backgroundColor: generatedTemplate.design.colorScheme.primary }}
                          />
                          <p className="text-xs mt-1">Primary</p>
                          <p className="text-xs text-[var(--text-muted)]">{generatedTemplate.design.colorScheme.primary}</p>
                        </div>
                        <div className="text-center">
                          <div
                            className="w-full h-16 rounded-lg border"
                            style={{ backgroundColor: generatedTemplate.design.colorScheme.secondary }}
                          />
                          <p className="text-xs mt-1">Secondary</p>
                          <p className="text-xs text-[var(--text-muted)]">{generatedTemplate.design.colorScheme.secondary}</p>
                        </div>
                        <div className="text-center">
                          <div
                            className="w-full h-16 rounded-lg border"
                            style={{ backgroundColor: generatedTemplate.design.colorScheme.accent }}
                          />
                          <p className="text-xs mt-1">Accent</p>
                          <p className="text-xs text-[var(--text-muted)]">{generatedTemplate.design.colorScheme.accent}</p>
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
                          <span className="font-medium">Header:</span> {generatedTemplate.design.typography.header.font} ({generatedTemplate.design.typography.header.size})
                        </div>
                        <div className="p-3 border rounded-lg">
                          <span className="font-medium">Body:</span> {generatedTemplate.design.typography.body.font} ({generatedTemplate.design.typography.body.size})
                        </div>
                        <div className="p-3 border rounded-lg">
                          <span className="font-medium">Button:</span> {generatedTemplate.design.typography.button.font} ({generatedTemplate.design.typography.button.size})
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Layout className="w-4 h-4" />
                        Layout Structure
                      </h3>
                      <div className="space-y-2">
                        <p className="text-sm"><span className="font-medium">Layout:</span> {generatedTemplate.structure.layout}</p>
                        <div className="space-y-1">
                          {generatedTemplate.structure.sections.map((section, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm p-2 border rounded">
                              <span className="font-medium">{section.order}.</span>
                              <span>{section.name}</span>
                              <Badge variant="outline" className="text-xs">{section.type}</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="content" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Email Content</h3>
                      <div className="space-y-3">
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Subject Line</h4>
                          <p className="text-sm text-[var(--text-muted)]">{generatedTemplate.content.subject}</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Preheader</h4>
                          <p className="text-sm text-[var(--text-muted)]">{generatedTemplate.content.preheader}</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Hero Section</h4>
                          <p className="text-sm font-medium">{generatedTemplate.content.hero.headline}</p>
                          <p className="text-sm text-[var(--text-muted)]">{generatedTemplate.content.hero.subheadline}</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Main Content</h4>
                          <p className="text-sm text-[var(--text-muted)]">{generatedTemplate.content.body.mainContent}</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-1">Call to Action</h4>
                          <p className="text-sm">{generatedTemplate.content.callToAction.text}</p>
                          <p className="text-xs text-[var(--text-muted)]">{generatedTemplate.content.callToAction.url}</p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="technical" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3">Technical Specifications</h3>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-sm mb-2">Email Client Compatibility</h4>
                          <div className="flex flex-wrap gap-1">
                            {generatedTemplate.technical.compatibility.emailClients.map((client, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {client}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-2">Responsive Breakpoints</h4>
                          <div className="flex flex-wrap gap-1">
                            {generatedTemplate.technical.responsive.breakpoints.map((breakpoint, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {breakpoint}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-2">Accessibility Features</h4>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <CheckCircle className={`w-3 h-3 ${generatedTemplate.technical.accessibility.altText ? 'text-green-500' : 'text-gray-300'}`} />
                              <span>Alt Text</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className={`w-3 h-3 ${generatedTemplate.technical.accessibility.semanticStructure ? 'text-green-500' : 'text-gray-300'}`} />
                              <span>Semantic HTML</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className={`w-3 h-3 ${generatedTemplate.technical.accessibility.colorContrast ? 'text-green-500' : 'text-gray-300'}`} />
                              <span>Color Contrast</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className={`w-3 h-3 ${generatedTemplate.technical.accessibility.keyboardNavigation ? 'text-green-500' : 'text-gray-300'}`} />
                              <span>Keyboard Nav</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="code" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Code className="w-4 h-4" />
                        Generated Code
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-sm mb-2">HTML Structure</h4>
                          <div className="bg-[var(--dark)] p-3 rounded-lg">
                            <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
                              {generatedTemplate.code.html.substring(0, 500)}...
                            </pre>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-2">CSS Styles</h4>
                          <div className="bg-[var(--dark)] p-3 rounded-lg">
                            <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
                              {generatedTemplate.code.css.substring(0, 500)}...
                            </pre>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Inline Styles:</span>
                            <p className="text-[var(--text-muted)]">{generatedTemplate.code.inlineStyles ? 'Yes' : 'No'}</p>
                          </div>
                          <div>
                            <span className="font-medium">Code Minification:</span>
                            <p className="text-[var(--text-muted)]">{generatedTemplate.technical.performance.codeMinification ? 'Yes' : 'No'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-3">Deliverables</h3>
                      <div className="space-y-2">
                        {generatedTemplate.deliverables.map((deliverable, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <h4 className="font-medium text-sm">{deliverable.name}</h4>
                              <p className="text-xs text-[var(--text-muted)]">{deliverable.description}</p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {deliverable.format}
                            </Badge>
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
                <Mail className="w-12 h-12 text-[var(--text-muted)] mb-4" />
                <h3 className="font-semibold mb-2">Ready to Create Professional Emails?</h3>
                <p className="text-sm text-[var(--text-muted)] mb-4">
                  Design cross-client compatible email templates that look great everywhere.
                </p>
                <div className="flex gap-2 text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>Compatible</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Smartphone className="w-3 h-3" />
                    <span>Responsive</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Send className="w-3 h-3" />
                    <span>Ready to Send</span>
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


'use client'

import { useState } from 'react'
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
import { Lightbulb, Target, Users, Palette, Code, Calendar, AlertTriangle, TrendingUp, Download, Copy, Sparkles } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { Skeleton } from '@/components/ui/skeleton'

interface BriefInput {
  idea: string
  context: {
    projectType: 'website' | 'webapp' | 'mobileapp' | 'component' | 'email'
    industry: string
    targetAudience: string
    goals: string[]
    timeline?: string
    budget?: string
  }
  constraints?: {
    technical?: string[]
    design?: string[]
    business?: string[]
  }
}

interface BriefOutput {
  projectSummary: string
  objectives: Array<{
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    metrics: string[]
  }>
  targetAudience: {
    primary: string
    secondary: string[]
    personas: Array<{
      name: string
      description: string
      needs: string[]
      painPoints: string[]
    }>
  }
  designRequirements: {
    style: string
    colorPalette: string[]
    typography: string
    imagery: string
    brandGuidelines: string[]
  }
  functionalRequirements: Array<{
    feature: string
    description: string
    priority: 'must-have' | 'should-have' | 'nice-to-have'
    userStories: string[]
  }>
  technicalRequirements: {
    framework: string
    performance: string
    accessibility: string
    browserSupport: string[]
    devices: string[]
  }
  deliverables: Array<{
    item: string
    description: string
    timeline: string
  }>
  risksAndMitigations: Array<{
    risk: string
    probability: 'low' | 'medium' | 'high'
    impact: 'low' | 'medium' | 'high'
    mitigation: string
  }>
  successMetrics: Array<{
    metric: string
    target: string
    measurement: string
  }>
}

export default function BriefGenerator({ initialData }: { initialData?: any }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const [generatedBrief, setGeneratedBrief] = useState<BriefOutput | null>(initialData?.content || null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<BriefInput>({
    idea: '',
    context: {
      projectType: 'website',
      industry: '',
      targetAudience: '',
      goals: [],
      timeline: '',
      budget: ''
    },
    constraints: {
      technical: [],
      design: [],
      business: []
    }
  })

  const [newGoal, setNewGoal] = useState('')
  const [newTechConstraint, setNewTechConstraint] = useState('')
  const [newDesignConstraint, setNewDesignConstraint] = useState('')
  const [newBusinessConstraint, setNewBusinessConstraint] = useState('')

  const handleAddGoal = () => {
    if (newGoal.trim()) {
      setFormData(prev => ({
        ...prev,
        context: {
          ...prev.context,
          goals: [...prev.context.goals, newGoal.trim()]
        }
      }))
      setNewGoal('')
    }
  }

  const handleAddConstraint = (type: 'technical' | 'design' | 'business', value: string) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        constraints: {
          ...prev.constraints,
          [type]: [...(prev.constraints?.[type] || []), value.trim()]
        }
      }))
    }
  }

  const handleRemoveGoal = (index: number) => {
    setFormData(prev => ({
      ...prev,
      context: {
        ...prev.context,
        goals: prev.context.goals.filter((_, i) => i !== index)
      }
    }))
  }

  const handleRemoveConstraint = (type: 'technical' | 'design' | 'business', index: number) => {
    setFormData(prev => ({
      ...prev,
      constraints: {
        ...prev.constraints,
        [type]: prev.constraints?.[type]?.filter((_, i) => i !== index) || []
      }
    }))
  }

  const handleGenerate = async () => {
    if (!formData.idea.trim() || !formData.context.industry || !formData.context.targetAudience) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive'
      })
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to generate brief')
      }

      const brief = await response.json()
      setGeneratedBrief(brief)
      
      toast({
        title: 'Brief Generated Successfully!',
        description: 'Your comprehensive design brief is ready.'
      })
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Failed to generate design brief. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedBrief) return
    
    setIsSaving(true)
    try {
      const response = await fetch('/api/ai-docs/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: docId || undefined,
          title: 'Design Brief: ' + (formData.context.industry || 'New Idea'),
          type: 'brief',
          content: generatedBrief
        })
      })

      if (!response.ok) throw new Error('Save failed')
      
      const data = await response.json()
      if (data.success) {
        setDocId(data.id)
        toast({
          title: 'Brief Saved',
          description: 'Your design brief has been securely saved to the cloud.'
        })
        const url = new URL(window.location.href)
        url.searchParams.set('id', data.id)
        window.history.replaceState({}, '', url.toString())
      }
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Failed to save brief. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyBrief = () => {
    if (!generatedBrief) return

    const briefText = `
PROJECT BRIEF

${generatedBrief.projectSummary}

OBJECTIVES:
${generatedBrief.objectives.map(obj => `- ${obj.title}: ${obj.description} (Priority: ${obj.priority})`).join('\n')}

TARGET AUDIENCE:
Primary: ${generatedBrief.targetAudience.primary}
Secondary: ${generatedBrief.targetAudience.secondary.join(', ')}

Personas:
${generatedBrief.targetAudience.personas.map(persona => `- ${persona.name}: ${persona.description}`).join('\n')}

DESIGN REQUIREMENTS:
Style: ${generatedBrief.designRequirements.style}
Colors: ${generatedBrief.designRequirements.colorPalette.join(', ')}
Typography: ${generatedBrief.designRequirements.typography}
Imagery: ${generatedBrief.designRequirements.imagery}

FUNCTIONAL REQUIREMENTS:
${generatedBrief.functionalRequirements.map(req => `- ${req.feature}: ${req.description} (${req.priority})`).join('\n')}

TECHNICAL REQUIREMENTS:
Framework: ${generatedBrief.technicalRequirements.framework}
Performance: ${generatedBrief.technicalRequirements.performance}
Accessibility: ${generatedBrief.technicalRequirements.accessibility}

DELIVERABLES:
${generatedBrief.deliverables.map(del => `- ${del.item}: ${del.description} (${del.timeline})`).join('\n')}

SUCCESS METRICS:
${generatedBrief.successMetrics.map(metric => `- ${metric.metric}: ${metric.target} (${metric.measurement})`).join('\n')}
    `.trim()

    navigator.clipboard.writeText(briefText)
    toast({
      title: 'Copied to Clipboard',
      description: 'Design brief has been copied to your clipboard.'
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
       case 'high':
       case 'must-have':
         return 'bg-rose-500/10 text-rose-400 border-rose-500/20'
       case 'medium':
       case 'should-have':
         return 'bg-[var(--gold)]/10 text-[var(--gold)] border-[var(--gold)]/20'
       case 'low':
       case 'nice-to-have':
         return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
       default:
         return 'bg-[var(--dark2)] text-[var(--text-muted)] border-[var(--border)]'
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Lightbulb className="w-8 h-8 text-yellow-500" />
          AI Design Brief Generator
        </h1>
        <p className="text-muted-foreground">
          Transform your ideas into comprehensive, actionable project briefs with AI
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card className="bg-[var(--dark1)] border-[var(--border)]">
          <CardHeader>
            <CardTitle>Project Information</CardTitle>
            <CardDescription>
              Provide details about your project to generate a comprehensive brief
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="idea">Core Idea *</Label>
              <Textarea
                id="idea"
                placeholder="Describe your project idea in detail..."
                value={formData.idea}
                onChange={(e) => setFormData(prev => ({ ...prev, idea: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="projectType">Project Type *</Label>
                <Select
                  value={formData.context.projectType}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    context: { ...prev.context, projectType: value as any }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="webapp">Web Application</SelectItem>
                    <SelectItem value="mobileapp">Mobile App</SelectItem>
                    <SelectItem value="component">Component Library</SelectItem>
                    <SelectItem value="email">Email Template</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="industry">Industry *</Label>
                <Input
                  id="industry"
                  placeholder="e.g., SaaS, E-commerce, Healthcare"
                  value={formData.context.industry}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    context: { ...prev.context, industry: e.target.value }
                  }))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="targetAudience">Target Audience *</Label>
              <Input
                id="targetAudience"
                placeholder="e.g., Small business owners, Developers, Students"
                value={formData.context.targetAudience}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  context: { ...prev.context, targetAudience: e.target.value }
                }))}
              />
            </div>

            <div>
              <Label>Project Goals</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddGoal()}
                />
                <Button onClick={handleAddGoal} size="sm">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.context.goals.map((goal, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer">
                    {goal}
                    <button
                      onClick={() => handleRemoveGoal(index)}
                      className="ml-2 text-xs hover:text-red-500"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="timeline">Timeline</Label>
                <Input
                  id="timeline"
                  placeholder="e.g., 3 months, Q2 2024"
                  value={formData.context.timeline}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    context: { ...prev.context, timeline: e.target.value }
                  }))}
                />
              </div>

              <div>
                <Label htmlFor="budget">Budget</Label>
                <Input
                  id="budget"
                  placeholder="e.g., $50,000, Startup budget"
                  value={formData.context.budget}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    context: { ...prev.context, budget: e.target.value }
                  }))}
                />
              </div>
            </div>

            <div>
              <Label>Constraints (Optional)</Label>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Technical</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Must use React, No external APIs"
                      value={newTechConstraint}
                      onChange={(e) => setNewTechConstraint(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddConstraint('technical', newTechConstraint)
                          setNewTechConstraint('')
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        handleAddConstraint('technical', newTechConstraint)
                        setNewTechConstraint('')
                      }}
                      size="sm"
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.constraints?.technical?.map((constraint, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer">
                        {constraint}
                        <button
                          onClick={() => handleRemoveConstraint('technical', index)}
                          className="ml-2 text-xs hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Design</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Minimalist, Brand colors only"
                      value={newDesignConstraint}
                      onChange={(e) => setNewDesignConstraint(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddConstraint('design', newDesignConstraint)
                          setNewDesignConstraint('')
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        handleAddConstraint('design', newDesignConstraint)
                        setNewDesignConstraint('')
                      }}
                      size="sm"
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.constraints?.design?.map((constraint, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer">
                        {constraint}
                        <button
                          onClick={() => handleRemoveConstraint('design', index)}
                          className="ml-2 text-xs hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Business</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Must be GDPR compliant, B2B focus"
                      value={newBusinessConstraint}
                      onChange={(e) => setNewBusinessConstraint(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddConstraint('business', newBusinessConstraint)
                          setNewBusinessConstraint('')
                        }
                      }}
                    />
                    <Button
                      onClick={() => {
                        handleAddConstraint('business', newBusinessConstraint)
                        setNewBusinessConstraint('')
                      }}
                      size="sm"
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.constraints?.business?.map((constraint, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer">
                        {constraint}
                        <button
                          onClick={() => handleRemoveConstraint('business', index)}
                          className="ml-2 text-xs hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
               className="w-full bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] font-bold transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
               size="lg"
            >
              {isGenerating ? 'Generating Brief...' : 'Generate Design Brief'}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Brief Output */}
        <div>
          {isGenerating ? (
            <Card className="bg-[var(--dark1)] border-[var(--border)]">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ) : generatedBrief ? (
            <Card className="bg-[var(--dark1)] border-[var(--border)]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Generated Design Brief
                  </CardTitle>
                  <CardDescription>
                    Comprehensive project specification ready for execution
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyBrief} size="sm" variant="outline">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    size="sm" 
                    variant="default" 
                    disabled={isSaving}
                     className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-bold transition-all shadow-[0_4px_12px_rgba(212,175,55,0.2)]"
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
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="audience">Audience</TabsTrigger>
                    <TabsTrigger value="requirements">Requirements</TabsTrigger>
                    <TabsTrigger value="deliverables">Deliverables</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Project Summary</h3>
                      <p className="text-sm text-muted-foreground">
                        {generatedBrief.projectSummary}
                      </p>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2">Objectives</h3>
                      <div className="space-y-2">
                        {generatedBrief.objectives.map((objective, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium">{objective.title}</h4>
                              <Badge className={getPriorityColor(objective.priority)}>
                                {objective.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {objective.description}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {objective.metrics.map((metric, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {metric}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="audience" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Target Audience</h3>
                      <div className="space-y-2">
                        <div>
                          <span className="font-medium">Primary:</span>
                          <p className="text-sm text-muted-foreground">
                            {generatedBrief.targetAudience.primary}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Secondary:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {generatedBrief.targetAudience.secondary.map((audience, index) => (
                              <Badge key={index} variant="secondary">
                                {audience}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2">User Personas</h3>
                      <div className="space-y-3">
                        {generatedBrief.targetAudience.personas.map((persona, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <h4 className="font-medium mb-1">{persona.name}</h4>
                            <p className="text-sm text-muted-foreground mb-2">
                              {persona.description}
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <span className="font-medium">Needs:</span>
                                <ul className="list-disc list-inside text-xs text-muted-foreground mt-1">
                                  {persona.needs.map((need, i) => (
                                    <li key={i}>{need}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="font-medium">Pain Points:</span>
                                <ul className="list-disc list-inside text-xs text-muted-foreground mt-1">
                                  {persona.painPoints.map((pain, i) => (
                                    <li key={i}>{pain}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="requirements" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        Design Requirements
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">Style:</span>
                          <p className="text-muted-foreground">{generatedBrief.designRequirements.style}</p>
                        </div>
                        <div>
                          <span className="font-medium">Color Palette:</span>
                          <div className="flex gap-1 mt-1">
                            {generatedBrief.designRequirements.colorPalette.map((color, index) => (
                              <div
                                key={index}
                                className="w-6 h-6 rounded border"
                                style={{ backgroundColor: color }}
                                title={color}
                              />
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium">Typography:</span>
                          <p className="text-muted-foreground">{generatedBrief.designRequirements.typography}</p>
                        </div>
                        <div>
                          <span className="font-medium">Imagery:</span>
                          <p className="text-muted-foreground">{generatedBrief.designRequirements.imagery}</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Code className="w-4 h-4" />
                        Functional Requirements
                      </h3>
                      <div className="space-y-2">
                        {generatedBrief.functionalRequirements.map((req, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium">{req.feature}</h4>
                              <Badge className={getPriorityColor(req.priority)}>
                                {req.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {req.description}
                            </p>
                            <div className="text-xs">
                              <span className="font-medium">User Stories:</span>
                              <ul className="list-disc list-inside text-muted-foreground mt-1">
                                {req.userStories.map((story, i) => (
                                  <li key={i}>{story}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2">Technical Requirements</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Framework:</span>
                          <p className="text-muted-foreground">{generatedBrief.technicalRequirements.framework}</p>
                        </div>
                        <div>
                          <span className="font-medium">Performance:</span>
                          <p className="text-muted-foreground">{generatedBrief.technicalRequirements.performance}</p>
                        </div>
                        <div>
                          <span className="font-medium">Accessibility:</span>
                          <p className="text-muted-foreground">{generatedBrief.technicalRequirements.accessibility}</p>
                        </div>
                        <div>
                          <span className="font-medium">Browser Support:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {generatedBrief.technicalRequirements.browserSupport.map((browser, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {browser}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="deliverables" className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Deliverables
                      </h3>
                      <div className="space-y-2">
                        {generatedBrief.deliverables.map((deliverable, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <h4 className="font-medium">{deliverable.item}</h4>
                            <p className="text-sm text-muted-foreground mb-1">
                              {deliverable.description}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {deliverable.timeline}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Risks & Mitigations
                      </h3>
                      <div className="space-y-2">
                        {generatedBrief.risksAndMitigations.map((risk, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium">{risk.risk}</h4>
                              <div className="flex gap-1">
                                <Badge variant="outline" className="text-xs">
                                  {risk.probability}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {risk.impact}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium">Mitigation:</span> {risk.mitigation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Success Metrics
                      </h3>
                      <div className="space-y-2">
                        {generatedBrief.successMetrics.map((metric, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <h4 className="font-medium">{metric.metric}</h4>
                            <div className="text-sm text-muted-foreground">
                              <span className="font-medium">Target:</span> {metric.target}
                              <span className="ml-2 font-medium">Measurement:</span> {metric.measurement}
                            </div>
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
                <Lightbulb className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">Ready to Generate Your Brief?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Fill in the project details and let AI create a comprehensive design brief for your team.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}


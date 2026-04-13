"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Image as ImageIcon, 
  Sparkles, 
  Download, 
  Settings, 
  Loader2, 
  Check,
  AlertCircle,
  Zap,
  Palette,
  Camera,
  Layers
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { useScreenReader } from '@/hooks/use-accessibility'

interface ReplicateImageGeneratorProps {
  onImageGenerated?: (imageUrl: string, metadata: any) => void
}

export default function ReplicateImageGenerator({ onImageGenerated }: ReplicateImageGeneratorProps) {
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('stability-ai/sdxl')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [generationMetadata, setGenerationMetadata] = useState<any>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  // Advanced options
  const [numOutputs, setNumOutputs] = useState([1])
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [outputFormat, setOutputFormat] = useState('webp')
  const [outputQuality, setOutputQuality] = useState([80])
  const [negativePrompt, setNegativePrompt] = useState('')
  const [numInferenceSteps, setNumInferenceSteps] = useState([25])
  const [guidanceScale, setGuidanceScale] = useState([7.5])
  const [seed, setSeed] = useState('')

  const { toast } = useToast()
  const { announce } = useScreenReader()

  // Temporary model data until integrated with data provider
  const replicateModels = [
    { id: 'stability-ai/stable-diffusion', name: 'Stable Diffusion', description: 'General purpose image generation' },
    { id: 'replicate/dreambooth', name: 'DreamBooth', description: 'Custom trained models' }
  ]
  const selectedModelData = replicateModels.find((model: any) => model.id === selectedModel)

  const generateImage = useCallback(async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt Required",
        description: "Please enter a description for the image you want to generate.",
        variant: "destructive"
      })
      return
    }

    setIsGenerating(true)
    setGeneratedImage(null)
    setGenerationMetadata(null)

    announce("Starting image generation. This may take a moment.")

    try {
      const requestData = {
        model: selectedModel,
        prompt: prompt.trim(),
        options: {
          numOutputs: numOutputs[0],
          aspectRatio,
          outputFormat,
          outputQuality: outputQuality[0],
          negativePrompt: negativePrompt.trim() || undefined,
          numInferenceSteps: numInferenceSteps[0],
          guidanceScale: guidanceScale[0],
          seed: seed ? parseInt(seed) : undefined
        }
      }

      const response = await fetch('/api/ai/replicate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate image')
      }

      const data = await response.json()

      if (data.success && data.output) {
        // Handle different output types
        let imageUrl = ''
        if (data.output.type === 'array' && data.output.data.length > 0) {
          imageUrl = data.output.data[0]
        } else if (data.output.type === 'string') {
          imageUrl = data.output.data
        } else if (data.output.data?.output) {
          imageUrl = data.output.data.output
        }

        if (imageUrl) {
          setGeneratedImage(imageUrl)
          setGenerationMetadata({
            model: data.model,
            duration: data.duration,
            metadata: data.metadata
          })

          announce("Image generated successfully.")
          
          toast({
            title: "Image Generated!",
            description: `Generated with ${selectedModelData?.name || selectedModel} in ${Math.round(data.duration / 1000)}s`,
          })

          if (onImageGenerated) {
            onImageGenerated(imageUrl, data)
          }
        } else {
          throw new Error('No image URL in response')
        }
      } else {
        throw new Error(data.error || 'Generation failed')
      }
    } catch (error) {
      console.error('Image generation error:', error)
      announce("Image generation failed. Please try again.")
      
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate image. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }, [
    prompt, 
    selectedModel, 
    numOutputs, 
    aspectRatio, 
    outputFormat, 
    outputQuality, 
    negativePrompt, 
    numInferenceSteps, 
    guidanceScale, 
    seed,
    selectedModelData,
    onImageGenerated,
    toast,
    announce
  ])

  const downloadImage = useCallback(() => {
    if (!generatedImage) return

    const link = document.createElement('a')
    link.href = generatedImage
    link.download = `designos-${selectedModelData?.name || 'image'}-${Date.now()}.${outputFormat}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    announce("Image downloaded.")
  }, [generatedImage, selectedModelData, outputFormat, announce])

  const resetForm = useCallback(() => {
    setPrompt('')
    setGeneratedImage(null)
    setGenerationMetadata(null)
    setNumOutputs([1])
    setAspectRatio('1:1')
    setOutputFormat('webp')
    setOutputQuality([80])
    setNegativePrompt('')
    setNumInferenceSteps([25])
    setGuidanceScale([7.5])
    setSeed('')
  }, [])

  return (
    <div className="space-y-6">
      {/* Model Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Image Generation
          </CardTitle>
          <CardDescription>
            Generate stunning images with advanced AI models
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Model Selection */}
          <div className="space-y-2">
            <Label htmlFor="model-select">AI Model</Label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger id="model-select">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                {replicateModels.map((model: any) => (
                  <SelectItem key={model.id} value={model.id}>
                    <div className="flex items-center gap-2">
                      <span>{model.name}</span>
                      <Badge variant="outline" className="text-xs">
                        ${model.pricing.costPerGeneration}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedModelData && (
              <p className="text-sm text-muted-foreground">
                {selectedModelData.description}
              </p>
            )}
          </div>

          {/* Prompt Input */}
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Describe the image you want to generate..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Advanced Options Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="advanced-toggle">Advanced Options</Label>
            <Switch
              id="advanced-toggle"
              checked={showAdvanced}
              onCheckedChange={setShowAdvanced}
            />
          </div>

          {showAdvanced && (
            <div className="space-y-4 pt-4 border-t">
              {/* Aspect Ratio */}
              <div className="space-y-2">
                <Label>Aspect Ratio</Label>
                <Select value={aspectRatio} onValueChange={setAspectRatio}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:1">Square (1:1)</SelectItem>
                    <SelectItem value="16:9">Landscape (16:9)</SelectItem>
                    <SelectItem value="9:16">Portrait (9:16)</SelectItem>
                    <SelectItem value="4:3">Standard (4:3)</SelectItem>
                    <SelectItem value="3:4">Vertical (3:4)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Output Format */}
              <div className="space-y-2">
                <Label>Output Format</Label>
                <Select value={outputFormat} onValueChange={setOutputFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webp">WebP (recommended)</SelectItem>
                    <SelectItem value="jpg">JPEG</SelectItem>
                    <SelectItem value="png">PNG</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Quality */}
              <div className="space-y-2">
                <Label>Quality: {outputQuality[0]}%</Label>
                <Slider
                  value={outputQuality}
                  onValueChange={setOutputQuality}
                  max={100}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Number of Outputs */}
              <div className="space-y-2">
                <Label>Number of Images: {numOutputs[0]}</Label>
                <Slider
                  value={numOutputs}
                  onValueChange={setNumOutputs}
                  max={4}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Inference Steps */}
              <div className="space-y-2">
                <Label>Inference Steps: {numInferenceSteps[0]}</Label>
                <Slider
                  value={numInferenceSteps}
                  onValueChange={setNumInferenceSteps}
                  max={100}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Guidance Scale */}
              <div className="space-y-2">
                <Label>Guidance Scale: {guidanceScale[0]}</Label>
                <Slider
                  value={guidanceScale}
                  onValueChange={setGuidanceScale}
                  max={20}
                  min={1}
                  step={0.5}
                  className="w-full"
                />
              </div>

              {/* Negative Prompt */}
              <div className="space-y-2">
                <Label htmlFor="negative-prompt">Negative Prompt (optional)</Label>
                <Textarea
                  id="negative-prompt"
                  placeholder="What you don't want in the image..."
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  rows={2}
                  className="resize-none"
                />
              </div>

              {/* Seed */}
              <div className="space-y-2">
                <Label htmlFor="seed">Seed (optional)</Label>
                <Input
                  id="seed"
                  type="number"
                  placeholder="Random seed for reproducible results"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              onClick={generateImage} 
              disabled={isGenerating || !prompt.trim()}
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Image
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetForm}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Image Display */}
      {generatedImage && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Generated Image
            </CardTitle>
            {generationMetadata && (
              <CardDescription>
                Generated with {selectedModelData?.name} in {Math.round(generationMetadata.duration / 1000)}s
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative rounded-lg overflow-hidden bg-muted">
              <img 
                src={generatedImage} 
                alt="Generated image"
                className="w-full h-auto max-h-96 object-contain"
              />
            </div>
            
            <div className="flex gap-2">
              <Button onClick={downloadImage} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button 
                onClick={() => navigator.clipboard.writeText(generatedImage)}
                variant="outline"
              >
                Copy URL
              </Button>
            </div>

            {generationMetadata && (
              <div className="text-sm text-muted-foreground">
                <p>Model: {generationMetadata.model}</p>
                <p>Duration: {Math.round(generationMetadata.duration / 1000)}s</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

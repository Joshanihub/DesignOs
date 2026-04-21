"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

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
import { REPLICATE_MODELS } from '@/lib/flow-system'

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

  const replicateModels = REPLICATE_MODELS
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

      const responseData = await response.json()
      
      if (responseData.success && responseData.data) {
        const data = responseData.data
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
        throw new Error(responseData.error || 'Generation failed')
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
      {/* Configuration Container */}
      <div className="bg-[var(--dark2)]/40 backdrop-blur-xl border border-[var(--border)] rounded-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-[var(--border)] bg-gradient-to-r from-[var(--gold)]/5 to-transparent">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--gold)]" />
            <h3 className="text-sm font-semibold uppercase tracking-widest text-white">AI Image Generation</h3>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Generate stunning images with advanced AI models
          </p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Model Selection */}
          <div className="space-y-2">
            <Label htmlFor="model-select" className="text-xs uppercase tracking-widest text-zinc-400">AI Model</Label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger id="model-select" className="bg-black/40 border-[var(--border)] focus:ring-[var(--gold)]/30 h-11">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                {replicateModels.map((model: any) => (
                  <SelectItem key={model.id} value={model.id} className="focus:bg-[var(--gold)]/10 focus:text-white">
                    <div className="flex items-center gap-2">
                      <span>{model.name}</span>
                      <Badge variant="outline" className="text-[10px] border-[var(--gold)]/30 text-[var(--gold)] bg-[var(--gold)]/5">
                        {model.pricing ? `$${model.pricing.costPerGeneration}` : 'Free'}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedModelData && (
              <p className="text-[11px] text-zinc-500 italic px-1">
                {selectedModelData.description}
              </p>
            )}
          </div>

          {/* Prompt Input */}
          <div className="space-y-2">
            <Label htmlFor="prompt" className="text-xs uppercase tracking-widest text-zinc-400">Visual Prompt</Label>
            <div className="relative group">
              <Textarea
                id="prompt"
                placeholder="Describe the image you want to generate in detail..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                className="bg-black/40 border-[var(--border)] focus:border-[var(--gold)]/50 focus:ring-1 focus:ring-[var(--gold)]/50 resize-none transition-all duration-300 rounded-lg placeholder:text-zinc-700"
              />
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-zinc-500 hover:text-[var(--gold)]">
                   <Zap className="w-3 h-3" />
                 </Button>
              </div>
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-[var(--border)]/30">
            <div className="flex items-center gap-3">
              <Settings className="w-4 h-4 text-zinc-500" />
              <Label htmlFor="advanced-toggle" className="text-xs uppercase tracking-tighter cursor-pointer text-zinc-300">Advanced Parameters</Label>
            </div>
            <Switch
              id="advanced-toggle"
              checked={showAdvanced}
              onCheckedChange={setShowAdvanced}
              className="data-[state=checked]:bg-[var(--gold)]"
            />
          </div>

          {showAdvanced && (
            <div className="space-y-6 pt-4 border-t border-white/5 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-2 gap-4">
                {/* Aspect Ratio */}
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest text-zinc-500">Aspect Ratio</Label>
                  <Select value={aspectRatio} onValueChange={setAspectRatio}>
                    <SelectTrigger className="bg-black/30 border-[var(--border)] h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                      <SelectItem value="1:1" className="text-xs">Square (1:1)</SelectItem>
                      <SelectItem value="16:9" className="text-xs">Landscape (16:9)</SelectItem>
                      <SelectItem value="9:16" className="text-xs">Portrait (9:16)</SelectItem>
                      <SelectItem value="4:3" className="text-xs">Standard (4:3)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Output Format */}
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest text-zinc-500">Format</Label>
                  <Select value={outputFormat} onValueChange={setOutputFormat}>
                    <SelectTrigger className="bg-black/30 border-[var(--border)] h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                      <SelectItem value="webp" className="text-xs">WebP</SelectItem>
                      <SelectItem value="jpg" className="text-xs">JPEG</SelectItem>
                      <SelectItem value="png" className="text-xs">PNG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Sliders with Gold Accents */}
              {[
                { label: 'Quality', val: outputQuality, set: setOutputQuality, max: 100, min: 1, step: 1, suffix: '%' },
                { label: 'Guidance', val: guidanceScale, set: setGuidanceScale, max: 20, min: 1, step: 0.5, suffix: '' }
              ].map((slider) => (
                <div key={slider.label} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] uppercase tracking-widest text-zinc-500">{slider.label}</Label>
                    <span className="text-xs tabular-nums text-[var(--gold)]">{slider.val[0]}{slider.suffix}</span>
                  </div>
                  <Slider
                    value={slider.val}
                    onValueChange={slider.set}
                    max={slider.max}
                    min={slider.min}
                    step={slider.step}
                    className="[&_[role=slider]]:bg-[var(--gold)] [&_[role=slider]]:border-[var(--gold)] [&_.relative]:bg-[var(--gold)]/20"
                  />
                </div>
              ))}

              {/* Negative Prompt */}
              <div className="space-y-2">
                <Label htmlFor="negative-prompt" className="text-[10px] uppercase tracking-widest text-zinc-500">Negative Prompt</Label>
                <Textarea
                  id="negative-prompt"
                  placeholder="Excluded elements..."
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  rows={2}
                  className="bg-black/30 border-[var(--border)] focus:border-[var(--gold)]/30 text-xs resize-none"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button 
              onClick={generateImage} 
              disabled={isGenerating || !prompt.trim()}
              className={cn(
                "flex-1 h-12 rounded-xl text-black font-bold uppercase tracking-widest transition-all duration-500 shadow-xl overflow-hidden relative",
                "bg-gradient-to-r from-[var(--gold)] via-[var(--gold-light)] to-[var(--gold)] bg-[length:200%_auto] hover:bg-right",
                "disabled:opacity-50 disabled:cursor-not-allowed border-none group"
              )}
            >
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out skew-x-[-20deg]" />
              {isGenerating ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Masterpiece</span>
                </div>
              )}
            </Button>
            <Button 
               variant="outline" 
               onClick={resetForm}
               className="h-12 px-6 rounded-xl border-[var(--border)] bg-black/20 hover:bg-black/40 text-zinc-400 hover:text-white transition-all"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Generated Image Result Display */}
      {generatedImage && (
        <div className="bg-[var(--dark2)]/40 backdrop-blur-xl border border-[var(--border)] rounded-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
           <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[var(--gold)]" />
              <h3 className="text-xs font-semibold uppercase tracking-widest text-white">Generated Aura</h3>
            </div>
            <Badge variant="outline" className="text-[10px] border-[var(--gold)]/30 text-[var(--gold)]">
              {selectedModelData?.name || 'AI'}
            </Badge>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="relative group rounded-lg overflow-hidden bg-black/40 border border-[var(--border)] aspect-square max-h-[400px]">
              <img 
                src={generatedImage} 
                alt="AI Generated Artwork"
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                 <div className="text-[10px] text-zinc-400 italic line-clamp-2">
                   "{prompt}"
                 </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button 
                onClick={downloadImage} 
                variant="outline" 
                className="flex-1 bg-black/40 border-[var(--border)] hover:border-[var(--gold)]/50 hover:text-white"
              >
                <Download className="w-4 h-4 mr-2 text-[var(--gold)]" />
                Archive
              </Button>
              <Button 
                variant="outline"
                className="flex-1 bg-black/40 border-[var(--border)] hover:border-[var(--gold)]/50 hover:text-white text-xs"
                onClick={() => {
                  navigator.clipboard.writeText(generatedImage)
                  toast({
                    title: "Link Copied",
                    description: "Image URL copied to clipboard"
                  })
                }}
              >
                Share URL
              </Button>
            </div>

            {generationMetadata && (
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-black/20 text-[10px] text-zinc-500 font-mono tracking-tighter">
                <span className="flex items-center gap-1">
                   <Clock className="w-3 h-3 text-[var(--gold)]" />
                   {Math.round(generationMetadata.duration / 1000)}s
                </span>
                <span className="opacity-40 uppercase">{generationMetadata.model.split('/').pop()}</span>
                <span className="flex items-center gap-1">
                   <Layers className="w-3 h-3 text-[var(--gold)]" />
                   1024px
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Clock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

'use client'

import React, { useState } from 'react'
import { Upload, X, Image as ImageIcon, Link as LinkIcon, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from '@/components/ui/use-toast'
import { ScrollArea } from '@/components/ui/scroll-area'

import { AssetService } from '@/lib/asset-service'

export interface Asset {
  id: string
  url: string
  name: string
  type: 'logo' | 'image'
}

interface AssetManagerProps {
  assets: Asset[]
  unsplashQuery: string
  unsplashResults: any[]
  onAssetsChange: (assets: Asset[]) => void
  onUnsplashQueryChange: (query: string) => void
  onUnsplashResultsChange: (results: any[]) => void
}

export function AssetManager({ 
  assets = [], 
  unsplashQuery = '', 
  unsplashResults = [], 
  onAssetsChange,
  onUnsplashQueryChange,
  onUnsplashResultsChange
}: AssetManagerProps) {
  const [newAssetUrl, setNewAssetUrl] = useState('')
  const [newAssetType, setNewAssetType] = useState<'logo' | 'image'>('logo')
  const [isSearchingUnsplash, setIsSearchingUnsplash] = useState(false)
  const { toast } = useToast()

  const addAsset = (url: string = newAssetUrl, type: 'logo' | 'image' = newAssetType) => {
    const finalUrl = url || newAssetUrl
    if (!finalUrl) return
    
    const asset: Asset = {
      id: Math.random().toString(36).substring(7),
      url: finalUrl,
      name: finalUrl.split('/').pop() || 'Asset',
      type: type
    }
    
    const updated = [...assets, asset]
    onAssetsChange(updated)
    setNewAssetUrl('')
  }

  const handleUnsplashSearch = async () => {
    if (!unsplashQuery.trim()) return
    setIsSearchingUnsplash(true)
    try {
      const results = await AssetService.searchImages(unsplashQuery)
      onUnsplashResultsChange(results)
    } catch (error) {
      console.error('Unsplash search failed:', error)
      toast({
        title: "Search Failed",
        description: error instanceof Error ? error.message : "Could not connect to Unsplash. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSearchingUnsplash(false)
    }
  }

  const removeAsset = (id: string) => {
    const updated = assets.filter(a => a.id !== id)
    onAssetsChange(updated)
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
          <ImageIcon className="w-3.5 h-3.5 text-[var(--gold)]" />
          Brand Assets
        </Label>
        
        {/* Unsplash Search - Stacked for better fit */}
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="relative">
              <Plus className="absolute left-3 top-3 w-3.5 h-3.5 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search Unsplash for images..." 
                className="w-full bg-black/40 border border-white/5 rounded-xl text-xs p-3 pl-9 text-white focus:outline-none focus:border-[var(--gold)]/30 transition-all"
                value={unsplashQuery}
                onChange={(e) => onUnsplashQueryChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUnsplashSearch()}
              />
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              className="w-full h-10 bg-white/5 border-white/10 hover:bg-[var(--gold)]/20 hover:text-[var(--gold)] rounded-xl font-bold uppercase tracking-widest text-[10px]"
              onClick={handleUnsplashSearch}
              disabled={isSearchingUnsplash}
            >
              {isSearchingUnsplash ? (
                <span className="flex items-center gap-2">Searching...</span>
              ) : (
                'Search Unsplash'
              )}
            </Button>
          </div>

          {unsplashResults.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-600">Search Results</span>
                <span className="text-[9px] font-mono text-[var(--gold)]/50">{unsplashResults.length} Found</span>
              </div>
              <ScrollArea className="h-[320px] w-full rounded-xl border border-white/5 bg-black/40 p-2">
                <div className="grid grid-cols-3 gap-2">
                  {unsplashResults.map((img: any) => (
                    <div 
                      key={img.id} 
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-[var(--gold)] transition-all group relative shadow-lg"
                      onClick={() => addAsset(img.url, 'image')}
                    >
                      <img src={img.thumb} alt={img.author} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Plus className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <p className="text-[9px] text-zinc-500 italic text-center">Scroll to see more images</p>
            </div>
          )}
        </div>

        {/* Manual URL Add - Stacked Layout */}
        <div className="space-y-3 pt-2 border-t border-white/5">
          <Label className="text-[9px] font-bold uppercase tracking-[0.15em] text-zinc-600 block">External Resource</Label>
          <div className="grid grid-cols-2 gap-2">
            <Select 
              value={newAssetType} 
              onValueChange={(value) => setNewAssetType(value as 'logo' | 'image')}
            >
              <SelectTrigger className="bg-black/40 border-white/5 rounded-xl text-[11px] h-10 text-zinc-300 focus:ring-[var(--gold)]/30">
                <SelectValue placeholder="Asset Type" />
              </SelectTrigger>
              <SelectContent className="bg-[var(--dark2)] border-white/10">
                <SelectItem value="logo" className="text-[11px] focus:bg-[var(--gold)]/10">Logo / SVG</SelectItem>
                <SelectItem value="image" className="text-[11px] focus:bg-[var(--gold)]/10">Hero / BG</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" className="h-10 bg-white/5 border-white/10 hover:bg-[var(--gold)]/20 hover:text-[var(--gold)] rounded-xl font-bold uppercase tracking-widest text-[10px]" onClick={() => addAsset()}>
              Add Asset
            </Button>
          </div>
          <div className="relative">
            <LinkIcon className="absolute left-3 top-3 w-3.5 h-3.5 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Paste direct image URL..." 
              className="w-full bg-black/40 border border-white/5 rounded-xl text-xs p-3 pl-9 text-white focus:outline-none focus:border-[var(--gold)]/30 transition-all"
              value={newAssetUrl}
              onChange={(e) => setNewAssetUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addAsset()}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {assets.length === 0 ? (
          <div className="p-6 border border-dashed border-white/10 rounded-xl text-center flex flex-col items-center justify-center text-zinc-500">
            <Upload className="w-6 h-6 mb-2 opacity-50" />
            <p className="text-[10px] uppercase tracking-widest">No assets added</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {assets.map(asset => (
              <div key={asset.id} className="relative group overflow-hidden rounded-lg border border-white/10 bg-black/40 aspect-video flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset.url} alt={asset.name} className="max-w-full max-h-full object-contain p-2" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                  <span className="text-[10px] font-bold uppercase absolute top-2 left-2 text-[var(--gold)]">{asset.type}</span>
                  <button onClick={() => removeAsset(asset.id)} className="p-1.5 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-full transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

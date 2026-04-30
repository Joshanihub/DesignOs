'use client'

import React, { useState } from 'react'
import { Upload, X, Image as ImageIcon, Link as LinkIcon, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export interface Asset {
  id: string
  url: string
  name: string
  type: 'logo' | 'image'
}

interface AssetManagerProps {
  onAssetsChange: (assets: Asset[]) => void
}

export function AssetManager({ onAssetsChange }: AssetManagerProps) {
  const [assets, setAssets] = useState<Asset[]>([])
  const [newAssetUrl, setNewAssetUrl] = useState('')
  const [newAssetType, setNewAssetType] = useState<'logo' | 'image'>('logo')

  const addAsset = () => {
    if (!newAssetUrl) return
    
    const asset: Asset = {
      id: Math.random().toString(36).substring(7),
      url: newAssetUrl,
      name: newAssetUrl.split('/').pop() || 'Asset',
      type: newAssetType
    }
    
    const updated = [...assets, asset]
    setAssets(updated)
    onAssetsChange(updated)
    setNewAssetUrl('')
  }

  const removeAsset = (id: string) => {
    const updated = assets.filter(a => a.id !== id)
    setAssets(updated)
    onAssetsChange(updated)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
          <ImageIcon className="w-3 h-3 text-[var(--gold)]" />
          Brand Assets
        </Label>
        
        <div className="flex gap-2">
          <select 
            className="bg-black/40 border border-white/5 rounded-lg text-xs p-2 text-white focus:outline-none focus:border-[var(--gold)]/30"
            value={newAssetType}
            onChange={(e) => setNewAssetType(e.target.value as 'logo' | 'image')}
          >
            <option value="logo">Logo</option>
            <option value="image">Hero Image</option>
          </select>
          <div className="flex-1 relative">
            <LinkIcon className="absolute left-2 top-2.5 w-3 h-3 text-zinc-500" />
            <input 
              type="text" 
              placeholder="https://example.com/logo.png" 
              className="w-full bg-black/40 border border-white/5 rounded-lg text-xs p-2 pl-7 text-white focus:outline-none focus:border-[var(--gold)]/30"
              value={newAssetUrl}
              onChange={(e) => setNewAssetUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addAsset()}
            />
          </div>
          <Button size="sm" variant="outline" className="bg-white/5 border-white/10 hover:bg-[var(--gold)]/20 hover:text-[var(--gold)]" onClick={addAsset}>
            <Plus className="w-4 h-4" />
          </Button>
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

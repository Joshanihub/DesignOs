'use client'

import React, { useState } from 'react'
import { Search, Loader2, X, Image as ImageIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AssetService } from '@/lib/asset-service'
import { ScrollArea } from '@/components/ui/scroll-area'

interface UnsplashSearchDialogProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (image: { url: string; thumb: string; author: string }) => void
}

export function UnsplashSearchDialog({ isOpen, onClose, onSelect }: UnsplashSearchDialogProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) return
    setIsLoading(true)
    try {
      const images = await AssetService.searchImages(query)
      setResults(images)
    } catch (error) {
      console.error('Unsplash search failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] bg-[var(--dark2)] border-[var(--border)] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[var(--gold)]" />
            Search Unsplash
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Search for high-quality photos..."
                className="pl-9 bg-black/40 border-white/10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button 
              onClick={handleSearch} 
              disabled={isLoading}
              className="bg-[var(--gold)] text-black hover:bg-[var(--gold)]/80"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
            </Button>
          </div>

          <ScrollArea className="h-[400px] pr-4">
            {results.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {results.map((img) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer border border-white/5 hover:border-[var(--gold)]/50 transition-all"
                    onClick={() => onSelect(img)}
                  >
                    <img
                      src={img.thumb}
                      alt={img.author}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                      <span className="text-[10px] text-white truncate w-full">
                        By {img.author}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500 py-12">
                {isLoading ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-4" />
                ) : (
                  <>
                    <Search className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm">Search for millions of professional photos</p>
                  </>
                )}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

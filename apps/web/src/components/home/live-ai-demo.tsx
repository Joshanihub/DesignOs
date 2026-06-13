'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ArrowRight, Layers, Palette, Layout, ExternalLink, Loader2 } from 'lucide-react'

export function LiveAIDemo() {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!prompt || isGenerating) return

    setIsGenerating(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/ai/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error(payload?.error || 'Generation failed')
      }

      const data = await response.json()
      setResult(data.design)
    } catch (err) {
      console.error('Demo error:', err)
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }, [prompt, isGenerating])

  return (
    <section className="py-24 px-6 relative overflow-hidden bg-[var(--dark2)] border-t border-[var(--border)]" id="live-demo">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-eyebrow mb-4 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3 h-3" />
            Live AI Experience
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-title mb-6"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            See the magic in action.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-[var(--text-muted)] text-lg max-w-2xl mx-auto font-light"
          >
            Describe your vision and watch DesignOS bring it to life instantly. 
            Experience our next-generation design engine.
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="bg-[var(--dark)] border border-[var(--border)] rounded-2xl p-6 md:p-8 shadow-2xl relative group overflow-hidden"
        >
          {/* Subtle Grain Overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none grain" />
          
          {/* Glow Effect */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-transparent via-gold/10 to-transparent rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

          <form onSubmit={handleGenerate} className="relative mb-8 z-10">
            <input 
              type="text" 
              placeholder="e.g. A premium landing page for a luxury watches brand..." 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-[var(--mid)] border border-[var(--border)] rounded-xl py-5 px-6 pr-32 text-white focus:outline-none focus:border-gold/50 transition-all placeholder:text-white/20 font-light"
              disabled={isGenerating}
            />
            <button 
              type="submit"
              disabled={isGenerating || !prompt}
              className="absolute right-2 top-2 bottom-2 btn-primary-gold !py-0 !px-6 rounded-lg flex items-center gap-2"
              style={{ height: 'calc(100% - 16px)', margin: 'auto' }}
            >
              {isGenerating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Generate
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <AnimatePresence mode="wait">
            {isGenerating && (
              <motion.div 
                key="generating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-gold/20 rounded-full" />
                  <motion.div 
                    className="absolute inset-0 border-4 border-t-gold rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  />
                  <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-gold" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Synthesizing Design DNA...</h3>
                <p className="text-[var(--text-muted)] animate-pulse">Orchestrating layout system & color theory</p>
              </motion.div>
            )}

            {result && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="aspect-video relative rounded-xl overflow-hidden border border-[var(--border)] group/preview">
                    <img 
                      src={result.previewUrl} 
                      alt="Design Preview" 
                      className="w-full h-full object-cover grayscale group-hover/preview:grayscale-0 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                      <span className="text-white font-bold text-sm">{result.name}</span>
                      <div className="flex gap-2">
                        <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: result.colors.primary }} />
                        <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: result.colors.background }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-lg bg-[var(--mid)] border border-[var(--border)]">
                        <Layers className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-medium">Architecture</p>
                        <p className="font-light text-white">{result.framework} Component Tree</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-lg bg-[var(--mid)] border border-[var(--border)]">
                        <Palette className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-medium">Style System</p>
                        <p className="font-light text-white">{result.theme} aesthetic profile</p>
                      </div>
                    </div>
 
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-lg bg-[var(--mid)] border border-[var(--border)]">
                        <Layout className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-medium">Synthesis</p>
                        <p className="font-light text-white">{result.components.length} procedural sections</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[var(--border)] flex flex-wrap gap-3 justify-center md:justify-start">
                  {result.components.map((comp: any, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-[var(--mid)] border border-[var(--border)] rounded-full text-xs text-[var(--text-muted)] font-light">
                      {comp.type}
                    </span>
                  ))}
                </div>

                <div className="flex justify-center pt-8">
                  <button 
                    onClick={() => window.location.href = '/sign-up'}
                    className="btn-ghost-gold group flex items-center gap-2"
                  >
                    Open in Workspace to edit
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            )}

            {!isGenerating && !result && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center z-10 relative"
              >
                <div className="w-16 h-16 rounded-2xl bg-[var(--mid)] border border-[var(--border)] flex items-center justify-center mb-6 text-gold/40">
                  <Layout className="w-8 h-8" />
                </div>
                <p className="text-[var(--text-muted)] max-w-xs font-light">
                  Enter a prompt above to see our AI design engine in action.
                </p>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 rounded-xl border border-[var(--gold)]/20 bg-[var(--dark)]/70 p-5 text-center z-10 relative"
              >
                <p className="text-sm font-semibold text-[var(--gold)]">Live demo unavailable</p>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {error}. Open the full AI Generator to use your signed-in workspace and saved provider keys.
                </p>
                <button
                  onClick={() => window.location.href = '/ai-generator'}
                  className="mt-4 btn-ghost-gold inline-flex items-center gap-2"
                >
                  Open AI Generator
                  <ExternalLink className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

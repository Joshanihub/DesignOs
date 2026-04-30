'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Dna, 
  Sparkles, 
  TrendingUp, 
  Zap, 
  Palette, 
  Type, 
  Layout, 
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  EyeOff
} from 'lucide-react'
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  Cell
} from 'recharts'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { UserStyleProfile } from '@/lib/ai/design-intelligence'

export const StyleIntelligenceDashboard = () => {
  const [profile, setProfile] = useState<UserStyleProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { safeFetch } = useSafeFetch('StyleIntelligenceDashboard')

  const loadProfile = async (reanalyze = false) => {
    setIsLoading(true)
    try {
      const url = reanalyze ? '/api/intelligence/style-dna' : '/api/intelligence/style-dna'
      const method = reanalyze ? 'POST' : 'GET'
      const options = reanalyze ? { body: JSON.stringify({ action: 'reanalyze' }) } : {}
      
      const data = await safeFetch(url, { method, ...options })
      setProfile(data)
    } catch (error) {
      console.error('Failed to load style profile:', error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const radarData = profile ? [
    { subject: 'Minimalism', A: profile.behavior.designPatterns.find(p => p.pattern === 'minimal')?.frequency || 30 },
    { subject: 'Boldness', A: profile.behavior.designPatterns.find(p => p.pattern === 'bold')?.frequency || 50 },
    { subject: 'Corporate', A: profile.behavior.designPatterns.find(p => p.pattern === 'corporate')?.frequency || 20 },
    { subject: 'Playful', A: profile.behavior.designPatterns.find(p => p.pattern === 'playful')?.frequency || 40 },
    { subject: 'Elegant', A: profile.behavior.designPatterns.find(p => p.pattern === 'elegant')?.frequency || 60 },
  ] : []

  const colorData = profile?.behavior.frequentlyUsedColors.map((c, i) => ({
    name: c.color,
    value: c.usage,
    fill: c.color
  })) || []

  if (isLoading && !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Dna className="w-12 h-12 text-[#E2C284] opacity-50" />
        </motion.div>
        <p className="text-white/40 text-sm animate-pulse">Sequencing Design DNA...</p>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#E2C284]/10 rounded-xl">
            <Dna className="w-6 h-6 text-[#E2C284]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Intelligence Engine</h2>
            <p className="text-sm text-white/40">Real-time Creative Fingerprint</p>
          </div>
        </div>
        <button
          onClick={() => {
            setIsRefreshing(true)
            loadProfile(true)
          }}
          disabled={isRefreshing}
          className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all text-sm text-white/60"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Analyzing...' : 'Re-sequence'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Style DNA Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-1 lg:col-span-2 bg-[#1A1A1A] border border-white/5 rounded-2xl p-6 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
            <TrendingUp className="w-48 h-48" />
          </div>
          
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-white font-medium flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#E2C284]" />
              <span>Creative Personality</span>
            </h3>
            <div className="px-3 py-1 bg-[#E2C284]/10 border border-[#E2C284]/20 rounded-full text-[10px] text-[#E2C284] font-mono tracking-widest uppercase">
              DNA: {profile.learning.styleDNA}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#ffffff33" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff66', fontSize: 10 }} />
                <Radar
                  name="Style"
                  dataKey="A"
                  stroke="#E2C284"
                  fill="#E2C284"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Color Palette Analysis */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6"
        >
          <h3 className="text-white font-medium mb-6 flex items-center space-x-2">
            <Palette className="w-4 h-4 text-[#E2C284]" />
            <span>Harmonic Profile</span>
          </h3>
          
          <div className="space-y-4">
            {profile.behavior.frequentlyUsedColors.slice(0, 4).map((c, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-10 h-10 rounded-lg shadow-lg" 
                    style={{ backgroundColor: c.color }}
                  />
                  <div>
                    <div className="text-sm font-mono text-white/80 uppercase">{c.color}</div>
                    <div className="text-[10px] text-white/30 lowercase">Frequency: {c.usage}</div>
                  </div>
                </div>
                <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(c.usage / profile.behavior.frequentlyUsedColors[0].usage) * 100}%` }}
                    className="h-full bg-[#E2C284]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-[#E2C284]/5 rounded-xl border border-[#E2C284]/10">
            <p className="text-[11px] text-[#E2C284]/80 leading-relaxed italic">
              "Your choice of {profile.preferences.colorPalettes[0]} suggests a preference for high-impact cinematic aesthetics."
            </p>
          </div>
        </motion.div>
      </div>

      {/* Recommendations & Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6"
        >
          <div className="flex items-center space-x-2 mb-6">
            <Zap className="w-4 h-4 text-[#E2C284]" />
            <h3 className="text-white font-medium text-sm uppercase tracking-wider">Strategic Recommendations</h3>
          </div>
          
          <div className="space-y-4">
            {profile.learning.recommendations.map((rec, i) => (
              <div key={i} className="p-4 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 rounded-xl transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3 mb-2">
                    {rec.type === 'color' && <Palette className="w-3 h-3 text-[#E2C284]" />}
                    {rec.type === 'typography' && <Type className="w-3 h-3 text-[#E2C284]" />}
                    {rec.type === 'layout' && <Layout className="w-3 h-3 text-[#E2C284]" />}
                    <span className="text-[10px] uppercase text-[#E2C284] font-bold">{rec.type}</span>
                  </div>
                  <div className="text-[10px] text-white/30">{Math.round(rec.confidence * 100)}% Confidence</div>
                </div>
                <p className="text-sm text-white/80 mb-2">{rec.suggestion}</p>
                <div className="flex items-center text-[10px] text-white/40 group-hover:text-white/60 transition-colors">
                  <span>{rec.reasoning}</span>
                  <ArrowRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Growth Areas */}
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6"
        >
           <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-white font-medium text-sm uppercase tracking-wider">Evolution Opportunities</h3>
          </div>

          <div className="space-y-4">
            {profile.learning.improvements.map((imp, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-white/[0.02] rounded-xl border border-white/5">
                <div className={`p-2 rounded-lg ${
                  imp.impact === 'high' ? 'bg-red-500/10 text-red-500' : 
                  imp.impact === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 
                  'bg-emerald-500/10 text-emerald-500'
                }`}>
                  <Zap className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white/90">{imp.area}</div>
                  <div className="text-xs text-white/40">{imp.suggestion}</div>
                </div>
                <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                   imp.impact === 'high' ? 'border-red-500/20 text-red-500' : 
                   imp.impact === 'medium' ? 'border-yellow-500/20 text-yellow-500' : 
                   'border-emerald-500/20 text-emerald-400'
                }`}>
                  {imp.impact.toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Privacy Footer */}
      <div className="flex items-center justify-center p-4 border border-white/5 bg-white/[0.02] rounded-xl">
        <div className="flex items-center space-x-6 text-[10px] text-white/30 uppercase tracking-[0.2em]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-3 h-3 text-[#E2C284]" />
            <span>Profile Secured via AES-256</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center space-x-2">
            <EyeOff className="w-3 h-3" />
            <span>Style Discovery: ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  )
}

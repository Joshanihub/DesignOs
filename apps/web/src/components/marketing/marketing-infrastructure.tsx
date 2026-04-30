'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface SEOData {
  title: string
  description: string
  keywords: string[]
  canonicalUrl: string
  ogImage: string
  ogTitle: string
  ogDescription: string
  twitterCard: 'summary' | 'summary_large_image' | 'app' | 'player'
  twitterTitle: string
  twitterDescription: string
  twitterImage: string
  structuredData: Record<string, any>[]
  robots: string
  author: string
  publisher: string
  language: string
  lastModified: string
}

interface MarketingCampaign {
  id: string
  name: string
  type: 'email' | 'social' | 'content' | 'ppc' | 'influencer'
  status: 'draft' | 'active' | 'paused' | 'completed'
  startDate: Date
  endDate?: Date
  budget: number
  targetAudience: string[]
  channels: string[]
  metrics: {
    impressions: number
    clicks: number
    conversions: number
    cost: number
    roi: number
  }
  content: {
    headline: string
    body: string
    cta: string
    images: string[]
    videos: string[]
  }
  settings: {
    frequency: 'once' | 'daily' | 'weekly' | 'monthly'
    autoOptimize: boolean
    aBTesting: boolean
    geoTargeting: boolean
    timeTargeting: boolean
  }
  createdat: Date
  updatedat: Date
}

interface AnalyticsData {
  traffic: {
    organic: number
    direct: number
    referral: number
    social: number
    paid: number
    email: number
  }
  engagement: {
    pageViews: number
    uniqueVisitors: number
    avgSessionDuration: number
    bounceRate: number
    pagesPerSession: number
  }
  conversions: {
    signups: number
    trials: number
    subscriptions: number
    revenue: number
    conversionRate: number
  }
  seo: {
    keywordRankings: Array<{
      keyword: string
      position: number
      searchVolume: number
      difficulty: number
      url: string
    }>
    backlinks: number
    domainAuthority: number
    pageSpeed: {
      desktop: number
      mobile: number
    }
    coreWebVitals: {
      lcp: number
      fid: number
      cls: number
    }
  }
  social: {
    followers: number
    engagement: number
    reach: number
    shares: number
    mentions: number
    sentiment: {
      positive: number
      neutral: number
      negative: number
    }
  }
}

interface MarketingInfrastructureProps {
  enableSEO?: boolean
  enableAnalytics?: boolean
  enableCampaigns?: boolean
  enableSocial?: boolean
}

export default function MarketingInfrastructure({
  enableSEO = true,
  enableAnalytics = true,
  enableCampaigns = true,
  enableSocial = true
}: MarketingInfrastructureProps) {
  const [activeTab, setActiveTab] = useState<'seo' | 'analytics' | 'campaigns' | 'social'>('seo')
  const [showPreview, setShowPreview] = useState(false)
  
  const { announce } = useScreenReader()

  const [seoData, setSeoData] = useState<SEOData>({
    title: 'DesignOS - AI-Powered Design Platform',
    description: 'Create stunning designs with AI-powered tools. Professional design platform with animation, 3D workspace, and collaborative features.',
    keywords: ['AI design', 'design platform', 'animation studio', '3D design', 'collaborative design'],
    canonicalUrl: 'https://designos.com',
    ogImage: '/og-image.jpg',
    ogTitle: 'DesignOS - AI-Powered Design Platform',
    ogDescription: 'Create stunning designs with AI-powered tools. Professional design platform.',
    twitterCard: 'summary_large_image',
    twitterTitle: 'DesignOS - AI-Powered Design Platform',
    twitterDescription: 'Create stunning designs with AI-powered tools. Professional design platform.',
    twitterImage: '/twitter-image.jpg',
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'DesignOS',
        description: 'AI-powered design platform',
        url: 'https://designos.com',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web'
      }
    ],
    robots: 'index, follow',
    author: 'DesignOS Team',
    publisher: 'DesignOS',
    language: 'en',
    lastModified: new Date().toISOString()
  })

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    traffic: {
      organic: 45678,
      direct: 12345,
      referral: 8901,
      social: 5678,
      paid: 3456,
      email: 2345
    },
    engagement: {
      pageViews: 234567,
      uniqueVisitors: 45678,
      avgSessionDuration: 245,
      bounceRate: 32.4,
      pagesPerSession: 3.8
    },
    conversions: {
      signups: 1234,
      trials: 567,
      subscriptions: 234,
      revenue: 45678,
      conversionRate: 2.8
    },
    seo: {
      keywordRankings: [
        { keyword: 'AI design platform', position: 3, searchVolume: 12000, difficulty: 65, url: '/' },
        { keyword: 'animation studio', position: 5, searchVolume: 8900, difficulty: 45, url: '/animation-studio' },
        { keyword: '3D design tool', position: 7, searchVolume: 5600, difficulty: 55, url: '/3d-workspace' },
        { keyword: 'collaborative design', position: 4, searchVolume: 7800, difficulty: 50, url: '/dashboard' },
        { keyword: 'AI generator', position: 2, searchVolume: 15600, difficulty: 70, url: '/ai-generator' }
      ],
      backlinks: 234,
      domainAuthority: 45,
      pageSpeed: {
        desktop: 92,
        mobile: 88
      },
      coreWebVitals: {
        lcp: 1.8,
        fid: 85,
        cls: 0.08
      }
    },
    social: {
      followers: 12345,
      engagement: 5678,
      reach: 45678,
      shares: 2345,
      mentions: 890,
      sentiment: {
        positive: 78,
        neutral: 18,
        negative: 4
      }
    }
  })

  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([
    {
      id: 'campaign-1',
      name: 'Q2 Product Launch',
      type: 'email',
      status: 'active',
      startDate: new Date('2024-04-01'),
      endDate: new Date('2024-06-30'),
      budget: 15000,
      targetAudience: ['designers', 'developers', 'marketers'],
      channels: ['email', 'social', 'content'],
      metrics: {
        impressions: 45678,
        clicks: 2345,
        conversions: 123,
        cost: 8900,
        roi: 2.8
      },
      content: {
        headline: 'Transform Your Design Workflow',
        body: 'Discover the power of AI-driven design with DesignOS.',
        cta: 'Start Free Trial',
        images: ['/campaign1-1.jpg', '/campaign1-2.jpg'],
        videos: ['/campaign1-video.mp4']
      },
      settings: {
        frequency: 'weekly',
        autoOptimize: true,
        aBTesting: true,
        geoTargeting: true,
        timeTargeting: true
      },
      createdat: new Date('2024-03-15'),
      updatedat: new Date('2024-04-01')
    },
    {
      id: 'campaign-2',
      name: 'Summer Social Push',
      type: 'social',
      status: 'draft',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-08-31'),
      budget: 10000,
      targetAudience: ['creatives', 'freelancers', 'agencies'],
      channels: ['social', 'influencer'],
      metrics: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        cost: 0,
        roi: 0
      },
      content: {
        headline: 'Design Without Limits',
        body: 'Unleash your creativity with our advanced design tools.',
        cta: 'Learn More',
        images: ['/campaign2-1.jpg'],
        videos: []
      },
      settings: {
        frequency: 'daily',
        autoOptimize: false,
        aBTesting: true,
        geoTargeting: false,
        timeTargeting: true
      },
      createdat: new Date('2024-05-15'),
      updatedat: new Date('2024-05-15')
    }
  ])

  // Update SEO data
  const updateSeoData = useCallback((updates: Partial<SEOData>) => {
    const updatedData = { ...seoData, ...updates, lastModified: new Date().toISOString() }
    setSeoData(updatedData)
    announce('SEO data updated')
  }, [seoData, announce])

  // Generate SEO preview
  const generateSEOPreview = useCallback(() => {
    const html = `
<!DOCTYPE html>
<html lang="${seoData.language}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${seoData.title}</title>
    <meta name="description" content="${seoData.description}">
    <meta name="keywords" content="${seoData.keywords.join(', ')}">
    <meta name="robots" content="${seoData.robots}">
    <meta name="author" content="${seoData.author}">
    <meta name="publisher" content="${seoData.publisher}">
    <link rel="canonical" href="${seoData.canonicalUrl}">
    
    <!-- Open Graph -->
    <meta property="og:title" content="${seoData.ogTitle}">
    <meta property="og:description" content="${seoData.ogDescription}">
    <meta property="og:image" content="${seoData.ogImage}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${seoData.canonicalUrl}">
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="${seoData.twitterCard}">
    <meta name="twitter:title" content="${seoData.twitterTitle}">
    <meta name="twitter:description" content="${seoData.twitterDescription}">
    <meta name="twitter:image" content="${seoData.twitterImage}">
    
    <!-- Structured Data -->
    ${seoData.structuredData.map(data => `<script type="application/ld+json">${JSON.stringify(data)}</script>`).join('\n    ')}
</head>
<body>
    <h1>${seoData.title}</h1>
    <p>${seoData.description}</p>
</body>
</html>`
    
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'seo-preview.html'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('SEO preview generated')
  }, [seoData, announce])

  // Format number
  const formatNumber = useCallback((num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }, [])

  // Format currency
  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }, [])

  // Format percentage
  const formatPercentage = useCallback((num: number) => {
    return `${num.toFixed(1)}%`
  }, [])

  return (
    <div className="min-h-screen bg-[var(--dark)]">
      <SkipLink />
      <Navigation />
      {/* Header */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-[var(--text)]">
                Marketing Infrastructure
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                SEO, analytics, campaigns, and social media management
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={generateSEOPreview}
                className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] font-medium transition-all"
              >
                Export SEO
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Marketing Tabs">
            {[
              { id: 'seo', name: 'SEO', icon: '🔍' },
              { id: 'analytics', name: 'Analytics', icon: '📊' },
              { id: 'campaigns', name: 'Campaigns', icon: '📢' },
              { id: 'social', name: 'Social', icon: '📱' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-[var(--gold)] text-[var(--gold)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border)]'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'seo' && enableSEO && (
              <div className="space-y-6">
                {/* SEO Configuration */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-[var(--text)]">
                      SEO Configuration
                    </h2>
                    <button
                      onClick={() => setShowPreview(!showPreview)}
                      className="px-4 py-2 bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20 rounded-md hover:bg-[var(--gold)]/20 font-medium transition-all"
                    >
                      {showPreview ? 'Hide' : 'Show'} Preview
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-4">Basic SEO</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Page Title
                          </label>
                          <input
                            type="text"
                            value={seoData.title}
                            onChange={(e) => updateSeoData({ title: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                            maxLength={60}
                          />
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {seoData.title.length}/60 characters
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Meta Description
                          </label>
                          <textarea
                            value={seoData.description}
                            onChange={(e) => updateSeoData({ description: e.target.value })}
                            rows={3}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                            maxLength={160}
                          />
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {seoData.description.length}/160 characters
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Keywords
                          </label>
                          <input
                            type="text"
                            value={seoData.keywords.join(', ')}
                            onChange={(e) => updateSeoData({ keywords: e.target.value.split(',').map(k => k.trim()) })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                            placeholder="keyword1, keyword2, keyword3"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Canonical URL
                          </label>
                          <input
                            type="url"
                            value={seoData.canonicalUrl}
                            onChange={(e) => updateSeoData({ canonicalUrl: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Robots Meta
                          </label>
                          <select
                            value={seoData.robots}
                            onChange={(e) => updateSeoData({ robots: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                          >
                            <option value="index, follow">Index, Follow</option>
                            <option value="noindex, nofollow">No Index, No Follow</option>
                            <option value="index, nofollow">Index, No Follow</option>
                            <option value="noindex, follow">No Index, Follow</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-4">Social Media</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Open Graph Title
                          </label>
                          <input
                            type="text"
                            value={seoData.ogTitle}
                            onChange={(e) => updateSeoData({ ogTitle: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Open Graph Description
                          </label>
                          <textarea
                            value={seoData.ogDescription}
                            onChange={(e) => updateSeoData({ ogDescription: e.target.value })}
                            rows={2}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Open Graph Image
                          </label>
                          <input
                            type="text"
                            value={seoData.ogImage}
                            onChange={(e) => updateSeoData({ ogImage: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                            placeholder="/og-image.jpg"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Twitter Card Type
                          </label>
                          <select
                            value={seoData.twitterCard}
                            onChange={(e) => updateSeoData({ twitterCard: e.target.value as any })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                          >
                            <option value="summary">Summary</option>
                            <option value="summary_large_image">Summary Large Image</option>
                            <option value="app">App</option>
                            <option value="player">Player</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                            Twitter Image
                          </label>
                          <input
                            type="text"
                            value={seoData.twitterImage}
                            onChange={(e) => updateSeoData({ twitterImage: e.target.value })}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)]"
                            placeholder="/twitter-image.jpg"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Structured Data */}
                  <div className="mt-6">
                    <h3 className="text-md font-medium text-[var(--text)] mb-4">Structured Data (JSON-LD)</h3>
                    <textarea
                      value={JSON.stringify(seoData.structuredData[0], null, 2)}
                      onChange={(e) => {
                        try {
                          const parsed = JSON.parse(e.target.value)
                          updateSeoData({ structuredData: [parsed] })
                        } catch (error) {
                          // Invalid JSON, don't update
                        }
                      }}
                      rows={8}
                      className="w-full px-3 py-2 border border-[var(--border)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--gold)] bg-[var(--dark)] text-[var(--text)] font-mono text-sm"
                    />
                  </div>
                </div>

                {/* SEO Preview */}
                <AnimatePresence>
                  {showPreview && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-[var(--dark2)] rounded-lg shadow p-6"
                    >
                      <h3 className="text-lg font-semibold text-[var(--text)] mb-4">
                        Google Search Preview
                      </h3>
                      
                      <div className="border border-[var(--border)] rounded-lg p-4 max-w-2xl">
                        <div className="mb-2">
                          <a href="#" className="text-xl text-[var(--gold)] hover:underline">
                            {seoData.title}
                          </a>
                        </div>
                        <div className="text-sm text-green-500 mb-2">
                          {seoData.canonicalUrl}
                        </div>
                        <div className="text-sm text-[var(--text-muted)]">
                          {seoData.description}
                        </div>
                      </div>

                      <h4 className="text-md font-medium text-[var(--text)] mt-6 mb-3">
                        Social Media Preview
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-[var(--border)] rounded-lg p-4">
                          <div className="text-xs text-[var(--text-muted)] mb-2">Facebook/Open Graph</div>
                          <div className="bg-[var(--dark2)] rounded p-3">
                            <div className="font-medium text-sm mb-1 text-[var(--text)]">{seoData.ogTitle}</div>
                            <div className="text-xs text-[var(--text-muted)] mb-2">{seoData.ogDescription}</div>
                            <div className="bg-[var(--dark)] h-32 rounded flex items-center justify-center text-xs text-[var(--text-muted)]">
                              {seoData.ogImage || 'Image preview'}
                            </div>
                          </div>
                        </div>

                        <div className="border border-[var(--border)] rounded-lg p-4">
                          <div className="text-xs text-[var(--text-muted)] mb-2">Twitter Card</div>
                          <div className="bg-[var(--dark2)] rounded p-3">
                            <div className="font-medium text-sm mb-1 text-[var(--text)]">{seoData.twitterTitle}</div>
                            <div className="text-xs text-[var(--text-muted)] mb-2">{seoData.twitterDescription}</div>
                            <div className="bg-[var(--dark)] h-32 rounded flex items-center justify-center text-xs text-[var(--text-muted)]">
                              {seoData.twitterImage || 'Image preview'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {activeTab === 'analytics' && enableAnalytics && (
              <div className="space-y-6">
                {/* Traffic Overview */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    Traffic Overview
                  </h2>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {Object.entries(analyticsData.traffic).map(([source, value]) => (
                      <div key={source} className="text-center">
                        <div className="text-2xl font-bold text-[var(--text)]">
                          {formatNumber(value)}
                        </div>
                        <div className="text-sm text-[var(--text-muted)] capitalize">
                          {source}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Engagement Metrics */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    Engagement Metrics
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {formatNumber(analyticsData.engagement.pageViews)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Page Views</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {formatNumber(analyticsData.engagement.uniqueVisitors)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Unique Visitors</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {Math.round(analyticsData.engagement.avgSessionDuration / 60)}m
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Avg Session</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {formatPercentage(analyticsData.engagement.bounceRate)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Bounce Rate</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {analyticsData.engagement.pagesPerSession.toFixed(1)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Pages/Session</div>
                    </div>
                  </div>
                </div>

                {/* Conversion Metrics */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    Conversion Metrics
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">
                        {formatNumber(analyticsData.conversions.signups)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Signups</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--gold)] dark:text-blue-400">
                        {formatNumber(analyticsData.conversions.trials)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Trials</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {formatNumber(analyticsData.conversions.subscriptions)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Subscriptions</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gold">
                        {formatCurrency(analyticsData.conversions.revenue)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Revenue</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {formatPercentage(analyticsData.conversions.conversionRate)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Conversion Rate</div>
                    </div>
                  </div>
                </div>

                {/* SEO Metrics */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    SEO Metrics
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-3">Keyword Rankings</h3>
                      <div className="space-y-2">
                        {analyticsData.seo.keywordRankings.map((keyword, index) => (
                          <div key={index} className="flex items-center justify-between p-2 border border-[var(--border)] rounded">
                            <div>
                              <div className="text-sm font-medium text-[var(--text)]">
                                {keyword.keyword}
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Volume: {formatNumber(keyword.searchVolume)} • Difficulty: {keyword.difficulty}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-500">
                                #{keyword.position}
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                {keyword.url}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-3">Technical SEO</h3>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-[var(--text-muted)]">Domain Authority</span>
                            <span className="text-sm font-medium text-[var(--text)]">
                              {analyticsData.seo.domainAuthority}/100
                            </span>
                          </div>
                          <div className="w-full bg-[var(--dark)] rounded-full h-2 border border-[var(--border)]">
                            <div
                              className="bg-[var(--gold)] h-2 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.4)]"
                              style={{ width: `${analyticsData.seo.domainAuthority}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-[var(--text-muted)]">Backlinks</span>
                            <span className="text-sm font-medium text-[var(--text)]">
                              {formatNumber(analyticsData.seo.backlinks)}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-[var(--text-muted)]">Page Speed Desktop</span>
                            <span className="text-sm font-medium text-[var(--text)]">
                              {analyticsData.seo.pageSpeed.desktop}/100
                            </span>
                          </div>
                          <div className="w-full bg-[var(--dark)] rounded-full h-2 border border-[var(--border)]">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${analyticsData.seo.pageSpeed.desktop}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-[var(--text-muted)]">Page Speed Mobile</span>
                            <span className="text-sm font-medium text-[var(--text)]">
                              {analyticsData.seo.pageSpeed.mobile}/100
                            </span>
                          </div>
                          <div className="w-full bg-[var(--dark)] rounded-full h-2 border border-[var(--border)]">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${analyticsData.seo.pageSpeed.mobile}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-[var(--text)] mb-2">Core Web Vitals</h4>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span>LCP:</span>
                              <span className={analyticsData.seo.coreWebVitals.lcp <= 2.5 ? 'text-green-500' : 'text-red-500'}>
                                {analyticsData.seo.coreWebVitals.lcp}s
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>FID:</span>
                              <span className={analyticsData.seo.coreWebVitals.fid >= 75 ? 'text-green-500' : 'text-red-500'}>
                                {analyticsData.seo.coreWebVitals.fid}ms
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>CLS:</span>
                              <span className={analyticsData.seo.coreWebVitals.cls <= 0.1 ? 'text-green-500' : 'text-red-500'}>
                                {analyticsData.seo.coreWebVitals.cls}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Media Metrics */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    Social Media Metrics
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--gold)]">
                        {formatNumber(analyticsData.social.followers)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Followers</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">
                        {formatNumber(analyticsData.social.engagement)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Engagement</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-500">
                        {formatNumber(analyticsData.social.reach)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Reach</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--gold)]">
                        {formatNumber(analyticsData.social.shares)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Shares</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[var(--text)]">
                        {formatNumber(analyticsData.social.mentions)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">Mentions</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="space-y-1">
                        <div className="text-sm text-[var(--text-muted)]">Sentiment</div>
                        <div className="text-xs space-y-1">
                          <div className="flex justify-between">
                            <span>Positive:</span>
                            <span className="text-green-500">{analyticsData.social.sentiment.positive}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Neutral:</span>
                            <span className="text-[var(--text)]">{analyticsData.social.sentiment.neutral}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Negative:</span>
                            <span className="text-red-500">{analyticsData.social.sentiment.negative}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'campaigns' && enableCampaigns && (
              <div className="space-y-6">
                {/* Campaign Management */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-[var(--text)]">
                      Marketing Campaigns
                    </h2>
                    
                    <button className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] font-medium transition-all">
                      Create Campaign
                    </button>
                  </div>

                  <div className="space-y-4">
                    {campaigns.map((campaign) => (
                      <div key={campaign.id} className="border border-[var(--border)] rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-md font-medium text-[var(--text)]">
                              {campaign.name}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)]">
                              <span className="capitalize">{campaign.type}</span>
                              <span className={`px-2 py-1 rounded text-xs border ${
                                campaign.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                campaign.status === 'draft' ? 'bg-[var(--dark)] text-[var(--text-muted)] border-[var(--border)]' :
                                campaign.status === 'paused' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                                'bg-blue-500/10 text-blue-500 border-blue-500/20'
                              }`}>
                                {campaign.status}
                              </span>
                              <span>{formatCurrency(campaign.budget)} budget</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button className="px-3 py-1 bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20 rounded text-sm hover:bg-[var(--gold)]/20 transition-all">
                              Edit
                            </button>
                            <button className="px-3 py-1 bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] rounded text-sm hover:bg-[var(--mid)] transition-colors">
                              {campaign.status === 'active' ? 'Pause' : 'Activate'}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                          <div>
                            <div className="text-lg font-bold text-[var(--text)]">
                              {formatNumber(campaign.metrics.impressions)}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">Impressions</div>
                          </div>
                          
                          <div>
                            <div className="text-lg font-bold text-[var(--text)]">
                              {formatNumber(campaign.metrics.clicks)}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">Clicks</div>
                          </div>
                          
                          <div>
                            <div className="text-lg font-bold text-[var(--text)]">
                              {formatNumber(campaign.metrics.conversions)}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">Conversions</div>
                          </div>
                          
                          <div>
                            <div className="text-lg font-bold text-[var(--text)]">
                              {formatCurrency(campaign.metrics.cost)}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">Cost</div>
                          </div>
                          
                          <div>
                            <div className="text-lg font-bold text-green-500">
                              {campaign.metrics.roi.toFixed(1)}x
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">ROI</div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-[var(--border)]">
                          <div className="text-sm text-[var(--text-muted)]">
                            <span className="font-medium">Content:</span> {campaign.content.headline}
                          </div>
                          <div className="text-sm text-[var(--text-muted)] mt-1">
                            <span className="font-medium">Channels:</span> {campaign.channels.join(', ')}
                          </div>
                          <div className="text-sm text-[var(--text-muted)] mt-1">
                            <span className="font-medium">Target:</span> {campaign.targetAudience.join(', ')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'social' && enableSocial && (
              <div className="space-y-6">
                {/* Social Media Management */}
                <div className="bg-[var(--dark2)] rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
                    Social Media Management
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-3">Connected Accounts</h3>
                      
                      <div className="space-y-3">
                        {[
                          { platform: 'Twitter', followers: '12.3K', connected: true },
                          { platform: 'Facebook', followers: '8.7K', connected: true },
                          { platform: 'LinkedIn', followers: '5.2K', connected: false },
                          { platform: 'Instagram', followers: '15.8K', connected: true },
                          { platform: 'YouTube', followers: '3.4K', connected: false }
                        ].map((account) => (
                          <div key={account.platform} className="flex items-center justify-between p-3 border border-[var(--border)] rounded">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-[var(--dark2)] rounded flex items-center justify-center border border-[var(--border)]">
                                <span className="text-xs font-bold text-[var(--gold)]">{account.platform[0]}</span>
                              </div>
                              <div>
                                <div className="text-sm font-medium text-[var(--text)]">
                                  {account.platform}
                                </div>
                                <div className="text-xs text-[var(--text-muted)]">
                                  {account.followers} followers
                                </div>
                              </div>
                            </div>
                            
                            <button
                              className={`px-3 py-1 rounded text-sm transition-all ${
                                account.connected
                                  ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20'
                                  : 'bg-[var(--dark)] text-[var(--text-muted)] border border-[var(--border)] hover:bg-[var(--mid)]'
                              }`}
                            >
                              {account.connected ? 'Connected' : 'Connect'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-[var(--text)] mb-3">Content Calendar</h3>
                      
                      <div className="space-y-2">
                        {[
                          { date: 'Today', content: 'Product launch announcement', status: 'scheduled' },
                          { date: 'Tomorrow', content: 'Behind-the-scenes video', status: 'draft' },
                          { date: 'Friday', content: 'Customer testimonial', status: 'draft' },
                          { date: 'Monday', content: 'Industry insights post', status: 'idea' },
                          { date: 'Wednesday', content: 'Tutorial video', status: 'idea' }
                        ].map((post, index) => (
                          <div key={index} className="flex items-center justify-between p-2 border border-[var(--border)] rounded">
                            <div className="flex items-center space-x-3">
                              <div className="text-xs text-[var(--text-muted)] w-16">
                                {post.date}
                              </div>
                              <div className="text-sm text-[var(--text)]">
                                {post.content}
                              </div>
                            </div>
                            
                            <span className={`px-2 py-1 rounded text-xs border ${
                              post.status === 'scheduled' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                              post.status === 'draft' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                              'bg-[var(--dark)] text-[var(--text-muted)] border-[var(--border)]'
                            }`}>
                              {post.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-[var(--border)]">
                    <h3 className="text-md font-medium text-[var(--text)] mb-3">Quick Actions</h3>
                    
                    <div className="flex space-x-4">
                      <button className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] font-medium transition-all">
                        Schedule Post
                      </button>
                      
                      <button className="px-4 py-2 bg-[var(--dark)] text-[var(--text)] border border-[var(--border)] rounded-md hover:bg-[var(--mid)] font-medium transition-colors">
                        Create Content
                      </button>
                      
                      <button className="px-4 py-2 bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20 rounded-md hover:bg-[var(--gold)]/20 font-medium transition-all">
                        Analyze Performance
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Accessibility Announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {activeTab === 'seo' && 'SEO configuration loaded'}
        {activeTab === 'analytics' && 'Analytics dashboard loaded'}
        {activeTab === 'campaigns' && 'Campaign management loaded'}
        {activeTab === 'social' && 'Social media management loaded'}
      </div>
    </div>
  )
}


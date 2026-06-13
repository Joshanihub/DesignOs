'use client'

import { useState, useEffect } from 'react'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { 
  Cookie, 
  Shield, 
  Eye, 
  Settings, 
  Check, 
  X, 
  Info,
  Save,
  RotateCcw,
  Lock,
  Unlock,
  Globe,
  Smartphone,
  Monitor
} from 'lucide-react'

interface CookieCategory {
  id: string
  name: string
  description: string
  required: boolean
  cookies: CookieItem[]
}

interface CookieItem {
  id: string
  name: string
  description: string
  provider: string
  purpose: string
  type: 'essential' | 'functional' | 'analytics' | 'marketing'
  expiry: string
  enabled: boolean
}

const cookieCategories: CookieCategory[] = [
  {
    id: 'essential',
    name: 'Essential Cookies',
    description: 'These cookies are necessary for the website to function and cannot be switched off in our systems.',
    required: true,
    cookies: [
      {
        id: 'authentication',
        name: 'Authentication',
        description: 'Maintains user login state and authentication tokens.',
        provider: 'DesignOS',
        purpose: 'Security',
        type: 'essential',
        expiry: 'Session',
        enabled: true
      },
      {
        id: 'csrf',
        name: 'CSRF Protection',
        description: 'Protects against cross-site request forgery attacks.',
        provider: 'DesignOS',
        purpose: 'Security',
        type: 'essential',
        expiry: 'Session',
        enabled: true
      },
      {
        id: 'preferences',
        name: 'User Preferences',
        description: 'Stores user interface preferences and settings.',
        provider: 'DesignOS',
        purpose: 'Functionality',
        type: 'essential',
        expiry: '1 Year',
        enabled: true
      }
    ]
  },
  {
    id: 'functional',
    name: 'Functional Cookies',
    description: 'These cookies enable enhanced functionality and personalization, such as videos and live chats.',
    required: false,
    cookies: [
      {
        id: 'design-state',
        name: 'Design State',
        description: 'Saves your work in the design editor to prevent data loss.',
        provider: 'DesignOS',
        purpose: 'Functionality',
        type: 'functional',
        expiry: '7 Days',
        enabled: true
      },
      {
        id: 'ui-settings',
        name: 'Interface Settings',
        description: 'Remembers your preferred layout, theme, and tool configurations.',
        provider: 'DesignOS',
        purpose: 'Personalization',
        type: 'functional',
        expiry: '1 Year',
        enabled: true
      },
      {
        id: 'collaboration',
        name: 'Collaboration Features',
        description: 'Enables real-time collaboration and team features.',
        provider: 'DesignOS',
        purpose: 'Functionality',
        type: 'functional',
        expiry: 'Session',
        enabled: false
      }
    ]
  },
  {
    id: 'analytics',
    name: 'Analytics Cookies',
    description: 'These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.',
    required: false,
    cookies: [
      {
        id: 'google-analytics',
        name: 'Google Analytics',
        description: 'Collects anonymous usage data to improve our services.',
        provider: 'Google',
        purpose: 'Analytics',
        type: 'analytics',
        expiry: '2 Years',
        enabled: true
      },
      {
        id: 'hotjar',
        name: 'Hotjar',
        description: 'Analyzes user behavior to improve interface design.',
        provider: 'Hotjar',
        purpose: 'Analytics',
        type: 'analytics',
        expiry: '1 Year',
        enabled: false
      },
      {
        id: 'performance',
        name: 'Performance Monitoring',
        description: 'Tracks application performance and error rates.',
        provider: 'DesignOS',
        purpose: 'Analytics',
        type: 'analytics',
        expiry: '30 Days',
        enabled: true
      }
    ]
  },
  {
    id: 'marketing',
    name: 'Marketing Cookies',
    description: 'These cookies are used to deliver advertisements that are relevant to you and your interests.',
    required: false,
    cookies: [
      {
        id: 'google-ads',
        name: 'Google Ads',
        description: 'Delivers personalized advertisements based on your interests.',
        provider: 'Google',
        purpose: 'Marketing',
        type: 'marketing',
        expiry: '2 Years',
        enabled: false
      },
      {
        id: 'facebook-pixel',
        name: 'Facebook Pixel',
        description: 'Tracks ad effectiveness and builds user audiences.',
        provider: 'Meta',
        purpose: 'Marketing',
        type: 'marketing',
        expiry: '2 Years',
        enabled: false
      },
      {
        id: 'linkedin-insight',
        name: 'LinkedIn Insight Tag',
        description: 'Measures ad performance and conversion tracking.',
        provider: 'LinkedIn',
        purpose: 'Marketing',
        type: 'marketing',
        expiry: '2 Years',
        enabled: false
      }
    ]
  }
]

export default function CookieSettingsPage() {
  const [cookieSettings, setCookieSettings] = useState(cookieCategories)
  const [hasChanges, setHasChanges] = useState(false)
  const [showDetails, setShowDetails] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState('')
  const { announce } = useScreenReader()

  useEffect(() => {
    // Load current cookie preferences from localStorage or cookies
    const savedPreferences = localStorage.getItem('cookie-preferences')
    if (savedPreferences) {
      try {
        const preferences = JSON.parse(savedPreferences)
        setCookieSettings(prev => 
          prev.map(category => ({
            ...category,
            cookies: category.cookies.map(cookie => ({
              ...cookie,
              enabled: preferences[cookie.id] !== undefined ? preferences[cookie.id] : cookie.enabled
            }))
          }))
        )
      } catch (error) {
        console.error('Failed to load cookie preferences:', error)
      }
    }
  }, [])

  const handleToggleCategory = (categoryId: string, enabled: boolean) => {
    setCookieSettings(prev =>
      prev.map(category =>
        category.id === categoryId && !category.required
          ? { ...category, cookies: category.cookies.map(cookie => ({ ...cookie, enabled })) }
          : category
      )
    )
    setHasChanges(true)
    announce(`${enabled ? 'Enabled' : 'Disabled'} ${categoryId} cookies`)
  }

  const handleToggleCookie = (categoryId: string, cookieId: string, enabled: boolean) => {
    setCookieSettings(prev =>
      prev.map(category =>
        category.id === categoryId
          ? {
              ...category,
              cookies: category.cookies.map(cookie =>
                cookie.id === cookieId ? { ...cookie, enabled } : cookie
              )
            }
          : category
      )
    )
    setHasChanges(true)
    announce(`${enabled ? 'Enabled' : 'Disabled'} ${cookieId} cookie`)
  }

  const handleSave = () => {
    // Create preferences object
    const preferences: Record<string, boolean> = {}
    cookieSettings.forEach(category => {
      category.cookies.forEach(cookie => {
        preferences[cookie.id] = cookie.enabled
      })
    })

    // Save to localStorage
    localStorage.setItem('cookie-preferences', JSON.stringify(preferences))

    // Apply cookie settings (in real implementation, this would update actual cookies)
    setHasChanges(false)
    setSavedMessage('Cookie preferences saved successfully!')
    announce('Cookie preferences saved successfully')

    // Clear message after 3 seconds
    setTimeout(() => setSavedMessage(''), 3000)
  }

  const handleReset = () => {
    setCookieSettings(cookieCategories)
    setHasChanges(true)
    announce('Reset cookie settings to default')
  }

  const handleAcceptAll = () => {
    setCookieSettings(prev =>
      prev.map(category => ({
        ...category,
        cookies: category.cookies.map(cookie => ({ ...cookie, enabled: true }))
      }))
    )
    setHasChanges(true)
    announce('Enabled all cookies')
  }

  const handleRejectNonEssential = () => {
    setCookieSettings(prev =>
      prev.map(category => ({
        ...category,
        cookies: category.cookies.map(cookie => ({
          ...cookie,
          enabled: cookie.type === 'essential' || cookie.type === 'functional'
        }))
      }))
    )
    setHasChanges(true)
    announce('Disabled non-essential cookies')
  }

  const getCookieIcon = (type: string) => {
    switch (type) {
      case 'essential': return <Lock className="w-5 h-5" />
      case 'functional': return <Settings className="w-5 h-5" />
      case 'analytics': return <Eye className="w-5 h-5" />
      case 'marketing': return <Globe className="w-5 h-5" />
      default: return <Cookie className="w-5 h-5" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'essential': return 'text-green-400 bg-green-400/10'
      case 'functional': return 'text-blue-400 bg-blue-400/10'
      case 'analytics': return 'text-yellow-400 bg-yellow-400/10'
      case 'marketing': return 'text-purple-400 bg-purple-400/10'
      default: return 'text-gray-400 bg-gray-400/10'
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {savedMessage}
      </div>

      {/* Header */}
      <div className="bg-gradient-to-b from-[var(--dark2)] to-[var(--dark)] border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <Cookie className="w-12 h-12 text-[var(--gold)] mr-4" />
              <h1 className="text-3xl md:text-4xl font-bold text-[var(--text)]">
                Cookie Settings
              </h1>
            </div>
            <p className="text-lg text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Manage your privacy preferences and control how DesignOS uses cookies and similar technologies to enhance your experience.
            </p>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <button
                onClick={handleAcceptAll}
                className="flex items-center space-x-2 px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Accept All</span>
              </button>
              <button
                onClick={handleRejectNonEssential}
                className="flex items-center space-x-2 px-6 py-3 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] font-medium rounded-lg transition-colors border border-[var(--border)]"
              >
                <X className="w-4 h-4" />
                <span>Reject Non-Essential</span>
              </button>
              <button
                onClick={handleReset}
                className="flex items-center space-x-2 px-6 py-3 text-[var(--text-muted)] hover:text-[var(--text)] font-medium transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>

            {/* Save Status */}
            {hasChanges && (
              <div className="bg-[var(--gold)]/10 border border-[var(--gold)]/30 rounded-lg p-4 max-w-md mx-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text)] font-medium">
                    You have unsaved changes
                  </span>
                  <button
                    onClick={handleSave}
                    className="flex items-center space-x-2 px-4 py-2 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-md transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Preferences</span>
                  </button>
                </div>
              </div>
            )}

            {/* Success Message */}
            {savedMessage && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 max-w-md mx-auto mt-4">
                <div className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-400" />
                  <span className="text-green-400 font-medium">{savedMessage}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cookie Categories */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {cookieSettings.map((category) => (
            <div key={category.id} className="bg-[var(--mid)]/30 rounded-2xl border border-[var(--border)] overflow-hidden">
              {/* Category Header */}
              <div className="p-6 border-b border-[var(--border)]">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`p-2 rounded-lg ${getTypeColor(category.id === 'essential' ? 'essential' : category.id === 'functional' ? 'functional' : category.id === 'analytics' ? 'analytics' : 'marketing')}`}>
                        {getCookieIcon(category.id === 'essential' ? 'essential' : category.id === 'functional' ? 'functional' : category.id === 'analytics' ? 'analytics' : 'marketing')}
                      </div>
                      <h2 className="text-xl font-semibold text-[var(--text)]">
                        {category.name}
                      </h2>
                      {category.required && (
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-[var(--text-muted)]">
                      {category.description}
                    </p>
                  </div>
                  
                  {!category.required && (
                    <button
                      onClick={() => handleToggleCategory(category.id, !category.cookies.every(c => c.enabled))}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                        category.cookies.every(c => c.enabled)
                          ? 'bg-[var(--gold)] text-[var(--dark)]'
                          : 'bg-[var(--mid)] text-[var(--text)] border border-[var(--border)]'
                      }`}
                      aria-label={`${category.cookies.every(c => c.enabled) ? 'Disable' : 'Enable'} ${category.name}`}
                    >
                      {category.cookies.every(c => c.enabled) ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      <span>{category.cookies.every(c => c.enabled) ? 'Enabled' : 'Disabled'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Cookies List */}
              <div className="p-6 space-y-4">
                {category.cookies.map((cookie) => (
                  <div key={cookie.id} className="bg-[var(--dark)]/50 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className={`p-1.5 rounded ${getTypeColor(cookie.type)}`}>
                            {getCookieIcon(cookie.type)}
                          </div>
                          <h3 className="font-semibold text-[var(--text)]">
                            {cookie.name}
                          </h3>
                          <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(cookie.type)}`}>
                            {cookie.type}
                          </span>
                        </div>
                        
                        <p className="text-sm text-[var(--text-muted)] mb-3">
                          {cookie.description}
                        </p>

                        {/* Cookie Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-[var(--text-muted)]">Provider:</span>
                            <span className="text-[var(--text)] ml-2">{cookie.provider}</span>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)]">Purpose:</span>
                            <span className="text-[var(--text)] ml-2">{cookie.purpose}</span>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)]">Expiry:</span>
                            <span className="text-[var(--text)] ml-2">{cookie.expiry}</span>
                          </div>
                        </div>
                      </div>

                      {/* Toggle Switch */}
                      <div className="flex flex-col items-end space-y-2">
                        <button
                          onClick={() => !category.required && handleToggleCookie(category.id, cookie.id, !cookie.enabled)}
                          disabled={category.required}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            cookie.enabled ? 'bg-[var(--gold)]' : 'bg-gray-600'
                          } ${category.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          aria-label={`${cookie.enabled ? 'Disable' : 'Enable'} ${cookie.name} cookie`}
                          aria-disabled={category.required}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-[var(--dark2)] transition-transform ${
                              cookie.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className="text-xs text-[var(--text-muted)]">
                          {cookie.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>

                    {/* Additional Info */}
                    {showDetails === cookie.id && (
                      <div className="mt-4 p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                        <div className="flex items-start space-x-2">
                          <Info className="w-4 h-4 text-[var(--gold)] mt-0.5" />
                          <div className="flex-1">
                            <h4 className="font-medium text-[var(--text)] mb-2">About this cookie</h4>
                            <p className="text-sm text-[var(--text-muted)]">
                              This cookie helps us provide you with a better experience by {cookie.purpose.toLowerCase()}. 
                              The data collected is anonymized and used solely for improving our services.
                            </p>
                            <p className="text-sm text-[var(--text-muted)] mt-2">
                              <strong>Privacy:</strong> We do not sell or share this data with third parties for marketing purposes.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Toggle Details */}
                    <button
                      onClick={() => setShowDetails(showDetails === cookie.id ? null : cookie.id)}
                      className="mt-3 flex items-center space-x-2 text-sm text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
                    >
                      <Info className="w-4 h-4" />
                      <span>{showDetails === cookie.id ? 'Hide Details' : 'Show Details'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Additional Information */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[var(--mid)]/30 rounded-2xl p-6 border border-[var(--border)]">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="w-6 h-6 text-[var(--gold)]" />
              <h3 className="text-lg font-semibold text-[var(--text)]">Your Privacy Rights</h3>
            </div>
            <p className="text-[var(--text-muted)] mb-4">
              You have the right to know what data we collect and how it's used. You can withdraw consent at any time through these settings or your browser preferences.
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Access and download your data</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Request data deletion</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Opt-out of marketing communications</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Complain to data protection authorities</span>
              </li>
            </ul>
          </div>

          <div className="bg-[var(--mid)]/30 rounded-2xl p-6 border border-[var(--border)]">
            <div className="flex items-center space-x-3 mb-4">
              <Globe className="w-6 h-6 text-[var(--gold)]" />
              <h3 className="text-lg font-semibold text-[var(--text)]">External Resources</h3>
            </div>
            <p className="text-[var(--text-muted)] mb-4">
              Learn more about cookies and your privacy rights from these external resources.
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="/privacy-policy" className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors">
                  Privacy Policy →
                </a>
              </li>
              <li>
                <a href="/terms-of-service" className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors">
                  Terms of Service →
                </a>
              </li>
              <li>
                <a href="https://www.allaboutcookies.org" target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors">
                  All About Cookies (External) →
                </a>
              </li>
              <li>
                <a href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors">
                  Your Online Choices (External) →
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Device-Specific Notice */}
        <div className="mt-8 bg-gradient-to-r from-[var(--gold)]/10 to-[var(--gold-light)]/10 rounded-2xl p-6 border border-[var(--gold)]/20">
          <div className="flex items-center space-x-3 mb-4">
            <Smartphone className="w-6 h-6 text-[var(--gold)]" />
            <Monitor className="w-6 h-6 text-[var(--gold)]" />
            <h3 className="text-lg font-semibold text-[var(--text)]">Cross-Device Preferences</h3>
          </div>
          <p className="text-[var(--text-muted)]">
            Your cookie preferences are stored locally on this device and browser. To apply these settings across all your devices, 
            you'll need to configure them on each device where you use DesignOS.
          </p>
          <div className="mt-4 p-4 bg-[var(--mid)]/50 rounded-lg">
            <p className="text-sm text-[var(--text)]">
              <strong>Tip:</strong> Create an account to sync your preferences across all devices automatically.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}


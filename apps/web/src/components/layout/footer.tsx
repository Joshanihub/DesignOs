'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useScreenReader } from '@/hooks/use-accessibility'
import { 
  Twitter, 
  Github, 
  MessageSquare, 
  Linkedin,
  Mail,
  Phone,
  MapPin,
  Heart,
  Cookie,
  Shield,
  FileText,
  HelpCircle,
  Book,
  PenTool,
  Palette,
  Sparkles,
  ChevronRight,
  ArrowUp
} from 'lucide-react'

const footerLinks = {
  products: [
    { href: '/ai-generator', label: 'AI Generator', icon: Sparkles },
    { href: '/templates', label: 'Design Templates', icon: Palette },
    { href: '/tools', label: 'Design Tools', icon: PenTool },
    { href: '/gallery', label: 'Gallery', icon: Heart }
  ],
  resources: [
    { href: '/documentation', label: 'Documentation', icon: Book },
    { href: '/tutorials', label: 'Tutorials', icon: HelpCircle },
    { href: '/blog', label: 'Design Blog', icon: PenTool },
    { href: '/support', label: 'Support', icon: MessageSquare }
  ],
  legal: [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-of-service', label: 'Terms of Service' },
    { href: '/cookie-settings', label: 'Cookie Settings' }
  ],
  social: [
    { href: 'https://twitter.com/designos', label: 'Twitter / X', icon: Twitter },
    { href: 'https://github.com/designos', label: 'GitHub', icon: Github },
    { href: 'https://discord.gg/designos', label: 'Discord', icon: MessageSquare },
    { href: 'https://linkedin.com/company/designos', label: 'LinkedIn', icon: Linkedin }
  ]
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const { announce } = useScreenReader()

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    
    setIsSubscribing(true)
    setSubscribeStatus('idle')
    announce('Subscribing to newsletter...')
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSubscribeStatus('success')
      announce('Successfully subscribed to newsletter!')
      setEmail('')
      setTimeout(() => setSubscribeStatus('idle'), 3000)
    } catch (error) {
      setSubscribeStatus('error')
      announce('Failed to subscribe. Please try again.')
      setTimeout(() => setSubscribeStatus('idle'), 3000)
    } finally {
      setIsSubscribing(false)
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    announce('Scrolled to top of page')
  }

  return (
    <footer className="bg-[var(--dark2)] border-t border-[var(--border)]">
      {/* Newsletter Section */}
      <div className="bg-[var(--mid)]/50 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-[var(--text)] mb-4">
              Stay Updated with DesignOS
            </h3>
            <p className="text-[var(--text-muted)] mb-6">
              Get the latest updates, tutorials, and design inspiration delivered to your inbox.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                aria-label="Email address for newsletter"
                required
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                aria-label="Subscribe to newsletter"
              >
                {isSubscribing ? (
                  <div className="w-5 h-5 border-2 border-[var(--dark)] border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Subscribe'
                )}
              </button>
            </form>
            {subscribeStatus === 'success' && (
              <p className="mt-4 text-green-400 text-sm">Successfully subscribed!</p>
            )}
            {subscribeStatus === 'error' && (
              <p className="mt-4 text-red-400 text-sm">Failed to subscribe. Please try again.</p>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-4">
              <h3 className="text-2xl font-bold text-[var(--gold)]">DesignOS</h3>
            </Link>
            <p className="text-[var(--text-muted)] mb-6 max-w-sm">
              Built with passion for designers worldwide. AI-powered design studio that transforms your creative vision into reality.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {footerLinks.social.map((link) => {
                const Icon = link.icon
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-[var(--mid)] hover:bg-[var(--gold)]/20 border border-[var(--border)] hover:border-[var(--gold)]/50 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--gold)] transition-all group"
                    aria-label={link.label}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-[var(--text)] font-semibold mb-4">Products</h4>
            <ul className="space-y-3">
              {footerLinks.products.map((link) => {
                const Icon = link.icon
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors group"
                    >
                      <Icon className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.label}
                      <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[var(--text)] font-semibold mb-4">Resources</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => {
                const Icon = link.icon
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors group"
                    >
                      <Icon className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.label}
                      <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-[var(--text)] font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors group"
                  >
                    {link.label === 'Privacy Policy' && <Shield className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />}
                    {link.label === 'Terms of Service' && <FileText className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />}
                    {link.label === 'Cookie Settings' && <Cookie className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />}
                    {link.label}
                    <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-12 pt-8 border-t border-[var(--border)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-3">
              <Mail className="w-5 h-5 text-[var(--gold)]" />
              <span className="text-[var(--text-muted)]">hello@designos.com</span>
            </div>
            <div className="flex items-center justify-center md:justify-start space-x-3">
              <Phone className="w-5 h-5 text-[var(--gold)]" />
              <span className="text-[var(--text-muted)]">+1 (555) 123-4567</span>
            </div>
            <div className="flex items-center justify-center md:justify-start space-x-3">
              <MapPin className="w-5 h-5 text-[var(--gold)]" />
              <span className="text-[var(--text-muted)]">San Francisco, CA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[var(--dark)] border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2 text-[var(--text-muted)] text-sm">
              <span>© 2024 DesignOS. All rights reserved.</span>
              <span className="text-[var(--gold)]">•</span>
              <span>Powered by AI technology.</span>
            </div>
            
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-2 text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors text-sm"
              aria-label="Scroll to top"
            >
              <span>Back to top</span>
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

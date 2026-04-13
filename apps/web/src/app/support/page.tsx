'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SupportNavigation } from '@/components/navigation'
import { Footer } from '@/components/layout/footer'
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  HelpCircle,
  MessageSquare,
  Search,
  Book,
  Video,
  FileText,
  Mail,
  Phone,
  Users,
  Clock,
  CheckCircle,
  ArrowRight,
  ExternalLink,
  Headphones,
  Shield,
  Zap
} from 'lucide-react'

const supportCategories = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Learn the basics and get up and running quickly',
    icon: Book,
    articles: [
      {
        title: 'Quick Start Guide',
        description: 'Get started with DesignOS in minutes',
        category: 'Beginner',
        readTime: '5 min',
        link: '/documentation'
      },
      {
        title: 'Account Setup',
        description: 'Configure your account and preferences',
        category: 'Beginner',
        readTime: '3 min',
        link: '/documentation'
      },
      {
        title: 'First Design Project',
        description: 'Create your first AI-powered design',
        category: 'Beginner',
        readTime: '8 min',
        link: '/tutorials'
      }
    ]
  },
  {
    id: 'ai-generator',
    title: 'AI Generator',
    description: 'Everything about our AI-powered design tools',
    icon: Zap,
    articles: [
      {
        title: 'AI Generator Basics',
        description: 'Understanding how AI generation works',
        category: 'Beginner',
        readTime: '6 min',
        link: '/documentation'
      },
      {
        title: 'Advanced Prompting',
        description: 'Write better prompts for amazing results',
        category: 'Advanced',
        readTime: '10 min',
        link: '/tutorials'
      },
      {
        title: 'Custom Styles',
        description: 'Create and apply custom design styles',
        category: 'Intermediate',
        readTime: '7 min',
        link: '/tutorials'
      }
    ]
  },
  {
    id: 'design-tools',
    title: 'Design Tools',
    description: 'Master our visual editor and design features',
    icon: HelpCircle,
    articles: [
      {
        title: 'Canvas Editor Guide',
        description: 'Complete guide to the visual editor',
        category: 'Beginner',
        readTime: '12 min',
        link: '/documentation'
      },
      {
        title: 'Layers and Components',
        description: 'Working with layers and reusable components',
        category: 'Intermediate',
        readTime: '8 min',
        link: '/tutorials'
      },
      {
        title: 'Export Options',
        description: 'Export your designs in various formats',
        category: 'Beginner',
        readTime: '5 min',
        link: '/documentation'
      }
    ]
  },
  {
    id: 'billing-account',
    title: 'Billing & Account',
    description: 'Manage your subscription and account settings',
    icon: Shield,
    articles: [
      {
        title: 'Subscription Plans',
        description: 'Compare our free, pro, and enterprise plans',
        category: 'Billing',
        readTime: '4 min',
        link: '/billing'
      },
      {
        title: 'Payment Methods',
        description: 'Manage your payment options and billing',
        category: 'Billing',
        readTime: '3 min',
        link: '/billing'
      },
      {
        title: 'Account Security',
        description: 'Keep your account secure and protected',
        category: 'Security',
        readTime: '6 min',
        link: '/settings'
      }
    ]
  }
]

const contactOptions = [
  {
    id: 'live-chat',
    title: 'Live Chat',
    description: 'Get instant help from our support team',
    icon: MessageSquare,
    availability: 'Available 24/7',
    action: 'Start Chat',
    link: '#'
  },
  {
    id: 'email-support',
    title: 'Email Support',
    description: 'Send us a detailed message',
    icon: Mail,
    availability: 'Response within 24 hours',
    action: 'Send Email',
    link: 'mailto:support@designos.com'
  },
  {
    id: 'phone-support',
    title: 'Phone Support',
    description: 'Call us for urgent issues',
    icon: Phone,
    availability: 'Mon-Fri, 9AM-6PM EST',
    action: 'Call Now',
    link: 'tel:+1-555-123-4567'
  },
  {
    id: 'community-forum',
    title: 'Community Forum',
    description: 'Get help from our community',
    icon: Users,
    availability: 'Always available',
    action: 'Visit Forum',
    link: 'https://community.designos.com'
  }
]

const popularTopics = [
  'How to export designs',
  'AI Generator not working',
  'Account billing issues',
  'Canvas editor shortcuts',
  'Custom templates',
  'Collaboration features',
  'API documentation',
  'Mobile app access'
]

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const { announce } = useScreenReader()

  const filteredCategories = supportCategories.filter(category => {
    if (selectedCategory === 'all') return true
    return category.id === selectedCategory
  })

  const filteredArticles = filteredCategories.flatMap(category =>
    category.articles.filter(article =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )

  const handleContactSupport = (method: string) => {
    announce(`Opening ${method} support`)
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    announce(`Searching for: ${query}`)
  }

  return (
    <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]" data-page="support">
      {/* Skip Navigation Link */}
      <SkipLink />
      <SupportNavigation />
      {/* Hero Section */}
      <section className="pt-24 bg-gradient-to-br from-[var(--dark2)] to-[var(--mid)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center">
                <HelpCircle className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)] mb-6">
              Support Center
            </h1>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Get help with DesignOS. Find answers, tutorials, and contact our support team.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search for help articles..."
                  className="w-full pl-12 pr-4 py-3 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search support articles"
                />
              </div>
            </div>

            {/* Popular Topics */}
            <div className="flex flex-wrap justify-center gap-2">
              {popularTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => setSearchQuery(topic)}
                  className="px-3 py-1 bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)] rounded-full text-sm transition-colors"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Contact Options */}
      <section className="py-12 bg-[var(--dark2)]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-[var(--text)] mb-4">
              Need Immediate Help?
            </h2>
            <p className="text-[var(--text-muted)]">
              Choose your preferred support method
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactOptions.map((option) => {
              const Icon = option.icon
              return (
                <div
                  key={option.id}
                  className="bg-[var(--dark)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--gold)]/50 transition-all group"
                >
                  <div className="w-12 h-12 bg-[var(--gold)]/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[var(--gold)]/20 transition-colors">
                    <Icon className="w-6 h-6 text-[var(--gold)]" />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--gold)] transition-colors">
                    {option.title}
                  </h3>
                  
                  <p className="text-[var(--text-muted)] text-sm mb-3">
                    {option.description}
                  </p>
                  
                  <div className="flex items-center text-xs text-[var(--text-muted)] mb-4">
                    <Clock className="w-3 h-3 mr-1" />
                    {option.availability}
                  </div>
                  
                  <Link
                    href={option.link}
                    onClick={() => handleContactSupport(option.title)}
                    className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors text-sm font-medium"
                  >
                    {option.action}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Help Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--text)] mb-4">
              Help Categories
            </h2>
            <p className="text-[var(--text-muted)] text-lg">
              Browse our help articles by category
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[var(--gold)] text-[var(--dark)] border-0'
                  : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
              }`}
            >
              All Categories
            </button>
            {supportCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-[var(--gold)] text-[var(--dark)] border-0'
                    : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article, index) => (
              <div
                key={index}
                className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--gold)]/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                    article.category === 'Beginner' ? 'bg-green-500/10 text-green-400' :
                    article.category === 'Intermediate' ? 'bg-yellow-500/10 text-yellow-400' :
                    article.category === 'Advanced' ? 'bg-red-500/10 text-red-400' :
                    article.category === 'Billing' ? 'bg-blue-500/10 text-blue-400' :
                    article.category === 'Security' ? 'bg-purple-500/10 text-purple-400' :
                    'bg-[var(--gold)]/10 text-[var(--gold)]'
                  }`}>
                    {article.category}
                  </span>
                  <div className="flex items-center text-[var(--text-muted)] text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    {article.readTime}
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--gold)] transition-colors">
                  {article.title}
                </h3>
                
                <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                  {article.description}
                </p>
                
                <Link
                  href={article.link}
                  className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors text-sm font-medium"
                >
                  Read Article
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredArticles.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                No articles found
              </h3>
              <p className="text-[var(--text-muted)]">
                Try adjusting your search or browse all categories.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Additional Resources */}
      <section className="py-16 bg-[var(--dark2)]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--text)] mb-4">
              Additional Resources
            </h2>
            <p className="text-[var(--text-muted)] text-lg">
              Explore more ways to learn and get help
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Video className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                Video Tutorials
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                Watch step-by-step video guides for all features
              </p>
              <Link
                href="/tutorials"
                className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors font-medium"
              >
                Watch Videos
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Book className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                Documentation
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                Comprehensive documentation for developers and designers
              </p>
              <Link
                href="/documentation"
                className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors font-medium"
              >
                Read Docs
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                Community
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                Connect with other designers and share your work
              </p>
              <Link
                href="https://community.designos.com"
                className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors font-medium"
              >
                Join Community
                <ExternalLink className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--text)] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-[var(--text-muted)] text-lg">
              Quick answers to common questions
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
              <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                How do I get started with DesignOS?
              </h3>
              <p className="text-[var(--text-muted)]">
                Start by signing up for a free account, then follow our quick start guide to create your first AI-powered design in minutes.
              </p>
            </div>

            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
              <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                What's included in the free plan?
              </h3>
              <p className="text-[var(--text-muted)]">
                The free plan includes basic AI generation, up to 10 designs per month, and access to community templates.
              </p>
            </div>

            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
              <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                Can I export my designs?
              </h3>
              <p className="text-[var(--text-muted)]">
                Yes! You can export your designs in multiple formats including HTML, CSS, React components, and image files.
              </p>
            </div>

            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
              <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                How do I collaborate with my team?
              </h3>
              <p className="text-[var(--text-muted)]">
                Upgrade to a Pro or Enterprise plan to access real-time collaboration features, team workspaces, and advanced permissions.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <Footer />
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useReducedMotion, useFocusManagement } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useComprehensiveData } from '@/hooks/use-comprehensive-data'
import { Sparkles, Star, Users, Zap, Shield, Globe } from 'lucide-react'

// Data-driven components
function HeroSection() {
  const { announce } = useScreenReader()
  const { data, loading } = useComprehensiveData()
  const { featuredProjects, designTools, features } = data

  const handleGetStarted = () => {
    announce('Navigating to AI Generator')
    // Navigation logic here
  }

  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[var(--dark)]">
      <SkipLink />
      
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--mid)] opacity-50" />
      
      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--gold)]/20 bg-[var(--gold)]/10 backdrop-blur-sm mb-6">
            <Sparkles className="w-4 h-4 text-[var(--gold)]" />
            <span className="text-sm text-[var(--gold)] font-medium">Design Without Limits</span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[var(--text)] mb-6 leading-tight">
            DesignOS
            <span className="block text-3xl sm:text-4xl lg:text-5xl mt-2 text-[var(--gold)]">
              AI-Powered Design Platform
            </span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-[var(--text-muted)] mb-8 max-w-3xl mx-auto leading-relaxed">
            Create stunning designs with artificial intelligence. 
            From landing pages to complex applications, design anything in minutes.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 bg-[var(--gold)] text-[var(--dark)] font-semibold rounded-lg hover:bg-[var(--gold-light)] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              aria-label="Start designing now"
            >
              Start Designing
            </button>
            <Link
              href="/gallery"
              className="px-8 py-4 border border-[var(--gold)]/30 text-[var(--gold)] font-semibold rounded-lg hover:bg-[var(--gold)]/10 transition-all duration-300"
              aria-label="View design gallery"
            >
              View Gallery
            </Link>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16">
          {[
            { label: 'Designs Created', value: '10K+', icon: Star },
            { label: 'Active Users', value: '2K+', icon: Users },
            { label: 'Templates', value: '500+', icon: Zap },
            { label: 'Components', value: '1K+', icon: Globe },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <stat.icon className="w-6 h-6 text-[var(--gold)] mx-auto mb-2" />
              <div className="text-2xl font-bold text-[var(--text)]">{stat.value}</div>
              <div className="text-sm text-[var(--text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const { features, designTools, featuredProjects, loading } = useComprehensiveData()

  if (loading.features) {
    return (
      <section className="py-20 bg-[var(--dark2)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-[var(--gold)]/20 rounded w-48 mx-auto mb-4 animate-pulse" />
            <div className="h-4 bg-[var(--border)] rounded w-96 mx-auto animate-pulse" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-[var(--dark)] p-6 rounded-lg border border-[var(--border)]">
                <div className="h-12 bg-[var(--gold)]/20 rounded mb-4 animate-pulse" />
                <div className="h-6 bg-[var(--border)] rounded mb-2 animate-pulse" />
                <div className="h-4 bg-[var(--border)] rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 bg-[var(--dark2)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text)] mb-4">
            Powerful Features
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            Everything you need to create amazing designs, powered by AI
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.slice(0, 6).map((feature: any, index: number) => (
            <div key={feature.id || index} className="bg-[var(--dark)] p-6 rounded-lg border border-[var(--border)] hover:border-[var(--gold)]/50 transition-all duration-300">
              <div className="w-12 h-12 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">{feature.icon}</span>
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                {feature.display_name || feature.name}
              </h3>
              <p className="text-[var(--text-muted)]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function DesignToolsSection() {
  const { designTools, loading } = useComprehensiveData()

  if (loading.designTools) {
    return (
      <section className="py-20 bg-[var(--dark)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-[var(--gold)]/20 rounded w-48 mx-auto mb-4 animate-pulse" />
            <div className="h-4 bg-[var(--border)] rounded w-96 mx-auto animate-pulse" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[var(--dark2)] p-6 rounded-lg border border-[var(--border)] text-center">
                <div className="h-16 bg-[var(--gold)]/20 rounded mb-4 animate-pulse mx-auto" />
                <div className="h-4 bg-[var(--border)] rounded w-20 mx-auto animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 bg-[var(--dark)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text)] mb-4">
            Design Tools
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            Professional tools for every design need
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {designTools.slice(0, 8).map((tool, index) => (
            <div key={tool.id || index} className="bg-[var(--dark2)] p-6 rounded-lg border border-[var(--border)] hover:border-[var(--gold)]/50 transition-all duration-300 text-center">
              <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-2xl">{tool.icon}</span>
              </div>
              <h3 className="font-semibold text-[var(--text)]">
                {tool.display_name || tool.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  const { testimonials, loading } = useComprehensiveData()

  if (loading.testimonials) {
    return (
      <section className="py-20 bg-[var(--dark2)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-[var(--gold)]/20 rounded w-48 mx-auto mb-4 animate-pulse" />
            <div className="h-4 bg-[var(--border)] rounded w-96 mx-auto animate-pulse" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-[var(--dark)] p-6 rounded-lg border border-[var(--border)]">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, j) => (
                    <div key={j} className="w-4 h-4 bg-[var(--gold)]/20 rounded mr-1 animate-pulse" />
                  ))}
                </div>
                <div className="h-4 bg-[var(--border)] rounded mb-2 animate-pulse" />
                <div className="h-4 bg-[var(--border)] rounded mb-4 animate-pulse" />
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[var(--gold)]/20 rounded-full mr-3 animate-pulse" />
                  <div>
                    <div className="h-4 bg-[var(--border)] rounded w-20 mb-1 animate-pulse" />
                    <div className="h-3 bg-[var(--border)] rounded w-16 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 bg-[var(--dark2)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text)] mb-4">
            What Our Users Say
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            Join thousands of designers creating amazing work
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <div key={testimonial.id || index} className="bg-[var(--dark)] p-6 rounded-lg border border-[var(--border)]">
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < (testimonial.rating || 5)
                        ? 'text-[var(--gold)] fill-current'
                        : 'text-[var(--border)]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[var(--text-muted)] mb-4 italic">
                "{testimonial.content}"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mr-3">
                  <span className="text-[var(--gold)] font-semibold">
                    {testimonial.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-[var(--text)]">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">
                    {testimonial.role} at {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const { pricingPlans, loading } = useComprehensiveData()

  if (loading.pricingPlans) {
    return (
      <section className="py-20 bg-[var(--dark)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-[var(--gold)]/20 rounded w-48 mx-auto mb-4 animate-pulse" />
            <div className="h-4 bg-[var(--border)] rounded w-96 mx-auto animate-pulse" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-[var(--dark2)] p-8 rounded-lg border border-[var(--border)]">
                <div className="h-6 bg-[var(--gold)]/20 rounded w-20 mb-4 animate-pulse" />
                <div className="h-8 bg-[var(--border)] rounded w-16 mb-2 animate-pulse" />
                <div className="h-4 bg-[var(--border)] rounded w-24 mb-6 animate-pulse" />
                <div className="space-y-3">
                  {[...Array(5)].map((_, j) => (
                    <div key={j} className="h-4 bg-[var(--border)] rounded animate-pulse" />
                  ))}
                </div>
                <div className="h-10 bg-[var(--gold)]/20 rounded mt-6 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 bg-[var(--dark)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text)] mb-4">
            Simple Pricing
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            Choose the plan that fits your needs
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {pricingPlans.slice(0, 3).map((plan, index) => (
            <div
              key={plan.id || index}
              className={`bg-[var(--dark2)] p-8 rounded-lg border ${
                index === 1
                  ? 'border-[var(--gold)] shadow-lg shadow-[var(--gold)]/20'
                  : 'border-[var(--border)]'
              }`}
            >
              <h3 className="text-2xl font-bold text-[var(--text)] mb-2">
                {plan.display_name || plan.name}
              </h3>
              <div className="text-4xl font-bold text-[var(--gold)] mb-6">
                ${plan.price}
                <span className="text-lg text-[var(--text-muted)]">/{plan.interval}</span>
              </div>
              <p className="text-[var(--text-muted)] mb-6">
                {plan.description}
              </p>
              <ul className="space-y-3 mb-8">
                {plan.features?.map((feature: any, featureIndex: number) => (
                  <li key={featureIndex} className="flex items-center text-[var(--text)]">
                    <Shield className="w-4 h-4 text-[var(--gold)] mr-2" />
                    {feature}
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${
                  index === 1
                    ? 'bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)]'
                    : 'border border-[var(--gold)] text-[var(--gold)] hover:bg-[var(--gold)]/10'
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function DataDrivenHomePage() {
  const { isSignedIn, user, isLoading: authLoading } = useUnifiedAuth()
  const { isLoading, isDataLoaded } = useComprehensiveData()
  const prefersReducedMotion = useReducedMotion()

  if (authLoading || !isDataLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--dark)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4" />
          <p className="text-[var(--text)]">Loading DesignOS...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--dark)]">
      <HeroSection />
      <FeaturesSection />
      <DesignToolsSection />
      <TestimonialsSection />
      <PricingSection />
    </div>
  )
}


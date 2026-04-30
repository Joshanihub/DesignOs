"use client"

import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { useState, useEffect } from 'react'

export default function TermsOfService() {
  const { announce } = useScreenReader()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Terms of Service page loaded')
    }, 300)
    return () => clearTimeout(timer)
  }, [announce])

  if (isLoading) {
    return (
      <>
        <SkipLink />
        <Navigation />
        <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] pt-24" role="main" id="main-content">
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              <div className="animate-pulse">
                <div className="h-12 bg-[var(--gold)]/10 rounded-lg mb-6"></div>
                <div className="space-y-4">
                  <div className="h-4 bg-[var(--gold)]/10 rounded w-3/4"></div>
                  <div className="h-4 bg-[var(--gold)]/10 rounded w-full"></div>
                  <div className="h-4 bg-[var(--gold)]/10 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] pt-24" role="main" id="main-content">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <header className="mb-12">
              <h1 className="text-4xl font-bold text-[var(--gold)] mb-4">Terms of Service</h1>
              <p className="text-[var(--text-muted)] text-lg">
                Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </header>

            {/* Introduction */}
            <section className="mb-12" aria-labelledby="introduction">
              <h2 id="introduction" className="text-2xl font-semibold text-[var(--gold)] mb-4">1. Introduction</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  Welcome to DesignOS ("DesignOS," "we," "us," or "our"). These Terms of Service ("Terms") govern your access to and use of our AI-powered design platform, including our website, applications, and services (collectively, the "Service").
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  By accessing or using our Service, you agree to be bound by these Terms. If you disagree with any part of these terms, then you may not access the Service.
                </p>
              </div>
            </section>

            {/* Acceptance of Terms */}
            <section className="mb-12" aria-labelledby="acceptance">
              <h2 id="acceptance" className="text-2xl font-semibold text-[var(--gold)] mb-4">2. Acceptance of Terms</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  By creating an account and using our Service, you expressly agree to these Terms of Service and our Privacy Policy. You must be at least 13 years of age to create an account and use our Service.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  If you are using our Service on behalf of a company or other legal entity, you represent and warrant that you have the authority to bind that entity to these Terms.
                </p>
              </div>
            </section>

            {/* Description of Service */}
            <section className="mb-12" aria-labelledby="service-description">
              <h2 id="service-description" className="text-2xl font-semibold text-[var(--gold)] mb-4">3. Description of Service</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  DesignOS is an AI-powered design platform that provides:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>AI-generated design concepts and layouts</li>
                  <li>Design tools and editing capabilities</li>
                  <li>Project management and collaboration features</li>
                  <li>Design export and sharing functionality</li>
                  <li>Template libraries and design resources</li>
                </ul>
                <p className="text-[var(--text-muted)] mb-4">
                  Our Service is provided "as is" and may include features or functionalities that are in development or beta testing.
                </p>
              </div>
            </section>

            {/* User Accounts */}
            <section className="mb-12" aria-labelledby="user-accounts">
              <h2 id="user-accounts" className="text-2xl font-semibold text-[var(--gold)] mb-4">4. User Accounts</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.1 Account Registration</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  To use certain features of our Service, you must register for an account. You agree to provide accurate, current, and complete information during registration.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.2 Account Security</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You are responsible for safeguarding your account credentials. You agree to notify us immediately of any unauthorized use of your account.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.3 Account Termination</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We reserve the right to suspend or terminate your account for violations of these Terms or for any other reason at our sole discretion.
                </p>
              </div>
            </section>

            {/* User Content */}
            <section className="mb-12" aria-labelledby="user-content">
              <h2 id="user-content" className="text-2xl font-semibold text-[var(--gold)] mb-4">5. User Content</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.1 Content Ownership</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You retain ownership of all content you create, upload, or share through our Service ("User Content"). However, you grant us a license to use, modify, and display your User Content as necessary to provide the Service.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.2 Content Standards</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You agree not to submit User Content that:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Violates applicable laws or regulations</li>
                  <li>Infringes on intellectual property rights</li>
                  <li>Contains harmful, offensive, or inappropriate content</li>
                  <li>Includes malicious code or security threats</li>
                  <li>Violates the rights of others</li>
                </ul>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.3 Content Removal</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We reserve the right to remove User Content that violates these Terms or applicable laws, without prior notice.
                </p>
              </div>
            </section>

            {/* Intellectual Property */}
            <section className="mb-12" aria-labelledby="intellectual-property">
              <h2 id="intellectual-property" className="text-2xl font-semibold text-[var(--gold)] mb-4">6. Intellectual Property</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">6.1 Our Intellectual Property</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  The Service and its original content, features, and functionality are owned by DesignOS and are protected by international copyright, trademark, and other intellectual property laws.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">6.2 AI-Generated Content</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  AI-generated designs and content created through our Service are provided to you under a license that allows commercial use, subject to our terms and any applicable subscription plan limitations.
                </p>
              </div>
            </section>

            {/* Subscription Plans and Payment */}
            <section className="mb-12" aria-labelledby="subscription-plans">
              <h2 id="subscription-plans" className="text-2xl font-semibold text-[var(--gold)] mb-4">7. Subscription Plans and Payment</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">7.1 Subscription Tiers</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We offer various subscription plans, including Free, Pro, and Enterprise tiers. Features and limitations vary by plan.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">7.2 Payment Terms</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  Paid subscriptions are billed in advance on a recurring basis (monthly or annually). You agree to provide valid payment information and authorize us to charge your payment method.
                </p>
                
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">7.3 Refunds</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  Refunds are handled on a case-by-case basis. Please refer to our refund policy for detailed information.
                </p>
              </div>
            </section>

            {/* Privacy and Data Protection */}
            <section className="mb-12" aria-labelledby="privacy-data">
              <h2 id="privacy-data" className="text-2xl font-semibold text-[var(--gold)] mb-4">8. Privacy and Data Protection</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  Your privacy is important to us. Our collection and use of personal information is governed by our Privacy Policy, which is incorporated into these Terms by reference.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  By using our Service, you consent to the collection and use of your information as described in our Privacy Policy.
                </p>
              </div>
            </section>

            {/* Prohibited Uses */}
            <section className="mb-12" aria-labelledby="prohibited-uses">
              <h2 id="prohibited-uses" className="text-2xl font-semibold text-[var(--gold)] mb-4">9. Prohibited Uses</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  You may not use our Service to:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Reverse engineer or attempt to extract our source code</li>
                  <li>Use automated tools to access the Service excessively</li>
                  <li>Interfere with or disrupt the Service</li>
                  <li>Attempt to gain unauthorized access to our systems</li>
                  <li>Use the Service for illegal or unauthorized purposes</li>
                  <li>Violate any applicable laws or regulations</li>
                </ul>
              </div>
            </section>

            {/* Service Availability */}
            <section className="mb-12" aria-labelledby="service-availability">
              <h2 id="service-availability" className="text-2xl font-semibold text-[var(--gold)] mb-4">10. Service Availability</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We strive to maintain high service availability but do not guarantee uninterrupted access. The Service may be temporarily unavailable for maintenance, updates, or other reasons.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  We reserve the right to modify, suspend, or discontinue the Service at any time without liability.
                </p>
              </div>
            </section>

            {/* Disclaimer of Warranties */}
            <section className="mb-12" aria-labelledby="disclaimer">
              <h2 id="disclaimer" className="text-2xl font-semibold text-[var(--gold)] mb-4">11. Disclaimer of Warranties</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. WE DISCLAIM ALL WARRANTIES, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                </p>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section className="mb-12" aria-labelledby="limitation">
              <h2 id="limitation" className="text-2xl font-semibold text-[var(--gold)] mb-4">12. Limitation of Liability</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  IN NO EVENT SHALL DESIGNOS, OUR DIRECTORS, EMPLOYEES, PARTNERS, OR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF PROFITS, DATA, USE, OR GOODWILL, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICE.
                </p>
              </div>
            </section>

            {/* Indemnification */}
            <section className="mb-12" aria-labelledby="indemnification">
              <h2 id="indemnification" className="text-2xl font-semibold text-[var(--gold)] mb-4">13. Indemnification</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  You agree to indemnify and hold harmless DesignOS and our affiliates from any claims, damages, or expenses arising from your use of the Service or violation of these Terms.
                </p>
              </div>
            </section>

            {/* Term and Termination */}
            <section className="mb-12" aria-labelledby="termination">
              <h2 id="termination" className="text-2xl font-semibold text-[var(--gold)] mb-4">14. Term and Termination</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  These Terms remain in effect as long as you use our Service. We may terminate or suspend your account at any time for violations of these Terms.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  Upon termination, your right to use the Service ceases immediately, but these Terms shall survive termination as applicable.
                </p>
              </div>
            </section>

            {/* Changes to Terms */}
            <section className="mb-12" aria-labelledby="changes">
              <h2 id="changes" className="text-2xl font-semibold text-[var(--gold)] mb-4">15. Changes to Terms</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting. Your continued use of the Service constitutes acceptance of the modified Terms.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  For material changes, we will notify users via email or through the Service.
                </p>
              </div>
            </section>

            {/* Governing Law */}
            <section className="mb-12" aria-labelledby="governing-law">
              <h2 id="governing-law" className="text-2xl font-semibold text-[var(--gold)] mb-4">16. Governing Law</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  These Terms shall be governed by and construed in accordance with the laws of the jurisdiction where DesignOS operates, without regard to conflict of law principles.
                </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="mb-12" aria-labelledby="contact">
              <h2 id="contact" className="text-2xl font-semibold text-[var(--gold)] mb-4">17. Contact Information</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  If you have questions about these Terms, please contact us at:
                </p>
                <div className="bg-[var(--gold)]/5 border border-[var(--gold)]/20 rounded-lg p-6 mt-4">
                  <p className="text-[var(--text-muted)] mb-2">
                    <strong>Email:</strong> legal@designos.com
                  </p>
                  <p className="text-[var(--text-muted)] mb-2">
                    <strong>Website:</strong> https://designos.com
                  </p>
                  <p className="text-[var(--text-muted)]">
                    <strong>Mailing Address:</strong> DesignOS Legal Department<br />
                    123 Design Street<br />
                    Creative City, CC 12345
                  </p>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-16 pt-8 border-t border-[var(--gold)]/20">
              <div className="text-center">
                <p className="text-[var(--text-muted)] text-sm mb-4">
                  These Terms of Service were last updated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.
                </p>
                <nav className="space-x-6">
                  <a href="/privacy-policy" className="text-[var(--gold)] hover:text-[var(--gold)]-light underline">
                    Privacy Policy
                  </a>
                  <a href="/" className="text-[var(--gold)] hover:text-[var(--gold)]-light underline">
                    Home
                  </a>
                </nav>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </>
  )
}


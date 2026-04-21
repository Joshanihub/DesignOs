"use client"

import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { useState, useEffect } from 'react'

export default function PrivacyPolicy() {
  const { announce } = useScreenReader()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Privacy Policy page loaded')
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
              <h1 className="text-4xl font-bold text-[var(--gold)] mb-4">Privacy Policy</h1>
              <p className="text-[var(--text-muted)] text-lg">
                Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </header>

            {/* Introduction */}
            <section className="mb-12" aria-labelledby="introduction">
              <h2 id="introduction" className="text-2xl font-semibold text-[var(--gold)] mb-4">1. Introduction</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  DesignOS ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI-powered design platform (the "Service").
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  By using our Service, you agree to the collection and use of information in accordance with this policy.
                </p>
              </div>
            </section>

            {/* Information We Collect */}
            <section className="mb-12" aria-labelledby="information-collected">
              <h2 id="information-collected" className="text-2xl font-semibold text-[var(--gold)] mb-4">2. Information We Collect</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">2.1 Personal Information</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We collect information you provide directly to us, including:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Name and email address during registration</li>
                  <li>Profile information and preferences</li>
                  <li>Payment information for subscriptions</li>
                  <li>Communications with our support team</li>
                </ul>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">2.2 Usage Information</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We automatically collect information about your interaction with our Service:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>IP address and device information</li>
                  <li>Browser type and operating system</li>
                  <li>Pages visited and time spent</li>
                  <li>Features used and actions taken</li>
                  <li>Error logs and crash reports</li>
                </ul>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">2.3 Design Content</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We store information related to your design activities:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Design projects and files you create</li>
                  <li>AI generation prompts and results</li>
                  <li>Design preferences and templates used</li>
                  <li>Collaboration activities and comments</li>
                </ul>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">2.4 Cookies and Tracking Technologies</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We use cookies and similar technologies to:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Remember your preferences and settings</li>
                  <li>Analyze Service usage and performance</li>
                  <li>Provide personalized experiences</li>
                  <li>Authenticate and secure your account</li>
                </ul>
              </div>
            </section>

            {/* How We Use Your Information */}
            <section className="mb-12" aria-labelledby="information-use">
              <h2 id="information-use" className="text-2xl font-semibold text-[var(--gold)] mb-4">3. How We Use Your Information</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We use your information to:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Provide, maintain, and improve our Service</li>
                  <li>Process transactions and manage subscriptions</li>
                  <li>Personalize your experience and recommendations</li>
                  <li>Communicate with you about Service updates</li>
                  <li>Provide customer support and assistance</li>
                  <li>Analyze usage patterns to optimize performance</li>
                  <li>Ensure security and prevent fraud</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </div>
            </section>

            {/* AI and Machine Learning */}
            <section className="mb-12" aria-labelledby="ai-ml">
              <h2 id="ai-ml" className="text-2xl font-semibold text-[var(--gold)] mb-4">4. AI and Machine Learning</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.1 AI Model Training</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  Our Service uses AI models to generate designs and provide recommendations. We may use anonymized and aggregated data to improve our AI models, but we do not use your personal designs to train models that could recreate your specific content.
                </p>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.2 Third-Party AI Services</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We integrate with third-party AI providers (such as Anthropic Claude) to power our design generation features. Your prompts and generated designs may be processed by these providers under their own privacy policies.
                </p>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">4.3 Data Anonymization</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  When using your data for AI model improvement, we employ anonymization techniques to remove personally identifiable information.
                </p>
              </div>
            </section>

            {/* Information Sharing */}
            <section className="mb-12" aria-labelledby="information-sharing">
              <h2 id="information-sharing" className="text-2xl font-semibold text-[var(--gold)] mb-4">5. Information Sharing</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.1 Service Providers</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We share information with third-party service providers who assist in operating our Service:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Authentication providers</li>
                  <li>Payment processors (Stripe)</li>
                  <li>AI service providers (Anthropic)</li>
                  <li>Cloud hosting providers (Vercel, AWS)</li>
                  <li>Analytics and monitoring services</li>
                </ul>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.2 Legal Requirements</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  We may disclose your information when required by law or to protect our rights, property, or safety, or that of our users or the public.
                </p>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">5.3 Business Transfers</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  In the event of a merger, acquisition, or sale of assets, user information may be transferred as part of the transaction.
                </p>
              </div>
            </section>

            {/* Data Security */}
            <section className="mb-12" aria-labelledby="data-security">
              <h2 id="data-security" className="text-2xl font-semibold text-[var(--gold)] mb-4">6. Data Security</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We implement appropriate security measures to protect your information:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Encryption of data in transit and at rest</li>
                  <li>Secure authentication and access controls</li>
                  <li>Regular security audits and penetration testing</li>
                  <li>Employee training on data protection</li>
                  <li>Incident response procedures</li>
                </ul>
                <p className="text-[var(--text-muted)] mb-4">
                  However, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.
                </p>
              </div>
            </section>

            {/* Data Retention */}
            <section className="mb-12" aria-labelledby="data-retention">
              <h2 id="data-retention" className="text-2xl font-semibold text-[var(--gold)] mb-4">7. Data Retention</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We retain your information for as long as necessary to provide our Service and fulfill the purposes outlined in this policy, unless a longer retention period is required or permitted by law.
                </p>
                <p className="text-[var(--text-muted)] mb-4">
                  When you delete your account, we will delete or anonymize your personal information within 30 days, except as required for legal compliance or legitimate business purposes.
                </p>
              </div>
            </section>

            {/* Your Rights and Choices */}
            <section className="mb-12" aria-labelledby="your-rights">
              <h2 id="your-rights" className="text-2xl font-semibold text-[var(--gold)] mb-4">8. Your Rights and Choices</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">8.1 Account Control</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You can:
                </p>
                <ul className="list-disc list-inside text-[var(--text-muted)] mb-4 space-y-2">
                  <li>Update your profile information</li>
                  <li>Delete your account and associated data</li>
                  <li>Export your data</li>
                  <li>Manage notification preferences</li>
                </ul>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">8.2 Cookies</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You can control cookies through your browser settings. However, disabling cookies may affect your ability to use certain features of our Service.
                </p>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">8.3 Marketing Communications</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  You can opt out of marketing communications by following the unsubscribe instructions in our emails or contacting us directly.
                </p>
              </div>
            </section>

            {/* Children's Privacy */}
            <section className="mb-12" aria-labelledby="children-privacy">
              <h2 id="children-privacy" className="text-2xl font-semibold text-[var(--gold)] mb-4">9. Children's Privacy</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  Our Service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you become aware that a child has provided us with personal information, please contact us immediately.
                </p>
              </div>
            </section>

            {/* International Data Transfers */}
            <section className="mb-12" aria-labelledby="international-transfers">
              <h2 id="international-transfers" className="text-2xl font-semibold text-[var(--gold)] mb-4">10. International Data Transfers</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for international data transfers in accordance with applicable data protection laws.
                </p>
              </div>
            </section>

            {/* Compliance with Privacy Laws */}
            <section className="mb-12" aria-labelledby="compliance">
              <h2 id="compliance" className="text-2xl font-semibold text-[var(--gold)] mb-4">11. Compliance with Privacy Laws</h2>
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">11.1 GDPR (General Data Protection Regulation)</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  If you are located in the EU, you have additional rights under GDPR, including the right to access, rectify, erase, restrict processing, and data portability.
                </p>

                <h3 className="text-xl font-medium text-[var(--gold)] mb-3">11.2 CCPA (California Consumer Privacy Act)</h3>
                <p className="text-[var(--text-muted)] mb-4">
                  California residents have the right to know what personal information is collected, request deletion of personal information, and opt-out of sale of personal information.
                </p>
              </div>
            </section>

            {/* Changes to This Policy */}
            <section className="mb-12" aria-labelledby="changes">
              <h2 id="changes" className="text-2xl font-semibold text-[var(--gold)] mb-4">12. Changes to This Policy</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  We may update this Privacy Policy from time to time. Changes will be posted on this page with a revised effective date. Material changes will be communicated to users via email or through the Service.
                </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="mb-12" aria-labelledby="contact">
              <h2 id="contact" className="text-2xl font-semibold text-[var(--gold)] mb-4">13. Contact Information</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-[var(--text-muted)] mb-4">
                  If you have questions about this Privacy Policy or want to exercise your rights, please contact us:
                </p>
                <div className="bg-[var(--gold)]/5 border border-[var(--gold)]/20 rounded-lg p-6 mt-4">
                  <p className="text-[var(--text-muted)] mb-2">
                    <strong>Email:</strong> privacy@designos.com
                  </p>
                  <p className="text-[var(--text-muted)] mb-2">
                    <strong>Website:</strong> https://designos.com
                  </p>
                  <p className="text-[var(--text-muted)] mb-2">
                    <strong>Data Protection Officer:</strong> dpo@designos.com
                  </p>
                  <p className="text-[var(--text-muted)]">
                    <strong>Mailing Address:</strong> DesignOS Privacy Department<br />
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
                  This Privacy Policy was last updated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.
                </p>
                <nav className="space-x-6">
                  <a href="/terms-of-service" className="text-[var(--gold)] hover:text-[var(--gold)]-light underline">
                    Terms of Service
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


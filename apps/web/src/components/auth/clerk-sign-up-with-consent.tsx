"use client"

import { SignUp as ClerkSignUp } from "@clerk/nextjs"
import { useState } from "react"
import { useScreenReader } from '@/hooks/use-accessibility'

export function ClerkSignUpWithConsent() {
  const [hasConsent, setHasConsent] = useState(false)
  const { announce } = useScreenReader()

  const handleConsentChange = (checked: boolean) => {
    setHasConsent(checked)
    if (checked) {
      announce('Terms and Privacy Policy consent granted')
    } else {
      announce('Terms and Privacy Policy consent revoked')
    }
  }

  return (
    <div className="space-y-6">
      {/* Legal Consent Section */}
      <div className="bg-gold/5 border border-gold/20 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gold mb-4">Legal Agreement</h3>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="terms-consent"
              checked={hasConsent}
              onChange={(e) => handleConsentChange(e.target.checked)}
              className="mt-1 w-4 h-4 text-gold bg-dark border-gold/30 rounded focus:ring-gold focus:ring-2"
              aria-required="true"
              aria-describedby="consent-description"
            />
            <div className="flex-1">
              <label htmlFor="terms-consent" className="text-sm text-text cursor-pointer">
                I have read and agree to the{" "}
                <a 
                  href="/terms-of-service" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-gold hover:text-gold-light underline"
                  onClick={(e) => {
                    e.preventDefault()
                    window.open('/terms-of-service', '_blank')
                  }}
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a 
                  href="/privacy-policy" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-gold hover:text-gold-light underline"
                  onClick={(e) => {
                    e.preventDefault()
                    window.open('/privacy-policy', '_blank')
                  }}
                >
                  Privacy Policy
                </a>
              </label>
              <p id="consent-description" className="text-xs text-text-muted mt-1">
                You must agree to our terms and privacy policy to create an account.
              </p>
            </div>
          </div>
        </div>

        {!hasConsent && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <p className="text-red-400 text-sm" role="alert">
              You must agree to the Terms of Service and Privacy Policy to continue.
            </p>
          </div>
        )}

        {/* Quick Links to Legal Documents */}
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-text-muted">Quick links:</span>
            <button
              onClick={() => window.open('/terms-of-service', '_blank')}
              className="text-gold hover:text-gold-light underline"
              aria-label="Read Terms of Service in new window"
            >
              Read Terms
            </button>
            <span className="text-text-muted">•</span>
            <button
              onClick={() => window.open('/privacy-policy', '_blank')}
              className="text-gold hover:text-gold-light underline"
              aria-label="Read Privacy Policy in new window"
            >
              Read Privacy Policy
            </button>
          </div>
        </div>
      </div>

      {/* Clerk SignUp Component - Disabled until consent is granted */}
      <div className={!hasConsent ? "opacity-50 pointer-events-none" : ""}>
        <ClerkSignUp 
          path="/sign-up"
          routing="path"
          signInUrl="/sign-in"
          forceRedirectUrl="/onboarding"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-xl bg-dark border border-gold/20",
              headerTitle: "text-gold",
              headerSubtitle: "text-text-muted",
              socialButtonsBlockButton: "bg-gold hover:bg-gold-light text-dark font-medium",
              formButtonPrimary: "bg-gold hover:bg-gold-light text-dark font-medium",
              formFieldLabel: "text-text font-medium",
              formFieldInput: "bg-dark2 border border-gold/20 text-text",
              footerActionLink: "text-gold hover:text-gold-light",
              dividerLine: "bg-gold/20",
              dividerText: "text-text-muted"
            }
          }}
        />
      </div>

      {/* Additional Information */}
      <div className="text-center">
        <p className="text-text-muted text-sm">
          By creating an account, you acknowledge that you have read, understood, and agree to be bound by our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}

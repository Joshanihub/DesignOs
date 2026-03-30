"use client"

import Link from 'next/link'
import { Sparkles } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-dark border-t border-gold/20 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-gold to-gold-light rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-dark" />
              </div>
              <span className="text-xl font-bold text-gold">
                DesignOS
              </span>
            </div>
            <p className="text-text-muted text-sm">
              © 2024 DesignOS. All rights reserved.<br />
              Powered by AI technology.
            </p>
          </div>

          {/* Products */}
          <div className="space-y-4">
            <h3 className="text-gold font-semibold">Products</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/ai-generator" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  AI Generator
                </Link>
              </li>
              <li>
                <Link 
                  href="/projects" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Design Templates
                </Link>
              </li>
              <li>
                <Link 
                  href="/dashboard" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Design Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h3 className="text-gold font-semibold">Resources</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/docs" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Documentation
                </Link>
              </li>
              <li>
                <Link 
                  href="/tutorials" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Tutorials
                </Link>
              </li>
              <li>
                <Link 
                  href="/blog" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Design Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Connect */}
          <div className="space-y-4">
            <h3 className="text-gold font-semibold">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/privacy-policy" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link 
                  href="/terms-of-service" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link 
                  href="/cookies" 
                  className="text-text-muted hover:text-gold transition-colors text-sm"
                >
                  Cookie Settings
                </Link>
              </li>
            </ul>
            
            <div className="pt-4">
              <h3 className="text-gold font-semibold mb-2">Connect</h3>
              <ul className="space-y-2">
                <li>
                  <Link 
                    href="https://twitter.com/designos" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-gold transition-colors text-sm"
                  >
                    Twitter / X
                  </Link>
                </li>
                <li>
                  <Link 
                    href="https://github.com/designos" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-gold transition-colors text-sm"
                  >
                    GitHub
                  </Link>
                </li>
                <li>
                  <Link 
                    href="https://discord.gg/designos" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-gold transition-colors text-sm"
                  >
                    Discord
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-gold/20 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-text-muted text-sm">
              Built with passion for designers worldwide.
            </p>
            <div className="flex space-x-6 text-sm">
              <Link 
                href="/privacy-policy" 
                className="text-text-muted hover:text-gold transition-colors"
              >
                Privacy Policy
              </Link>
              <Link 
                href="/terms-of-service" 
                className="text-text-muted hover:text-gold transition-colors"
              >
                Terms of Service
              </Link>
              <Link 
                href="/cookies" 
                className="text-text-muted hover:text-gold transition-colors"
              >
                Cookie Settings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { ChevronUp } from 'lucide-react'
import { useScreenReader } from '@/hooks/use-accessibility'

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const { announce } = useScreenReader()

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button when page is scrolled down more than 300px
      if (window.scrollY > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility, { passive: true })
    
    // Initial check
    toggleVisibility()

    return () => {
      window.removeEventListener('scroll', toggleVisibility)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
    announce('Scrolled to top of page')
  }

  // Don't render if not visible
  if (!isVisible) {
    return null
  }

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-[var(--gold)] text-[var(--dark)] backdrop-blur-sm rounded-full shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/50 focus:ring-offset-2 focus:ring-offset-[var(--dark)]"
      aria-label="Scroll to top of page"
      title="Scroll to top"
    >
      <ChevronUp className="w-4 h-4" />
      <span className="text-sm font-medium">Top</span>
    </button>
  )
}


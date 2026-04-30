'use client'

import Link from 'next/link'
import { useSkipNavigation } from '@/hooks/use-accessibility'

interface SkipLinkProps {
  href?: string
  children?: React.ReactNode
}

export function SkipLink({ href = '#main-content', children = 'Skip to main content' }: SkipLinkProps) {
  const { handleSkip } = useSkipNavigation()

  return (
    <Link
      href={href}
      onClick={handleSkip}
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-gold text-black px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-gold-light"
    >
      {children}
    </Link>
  )
}


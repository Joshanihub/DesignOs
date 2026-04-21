"use client"

import { NavigationLoadingBar } from '@/components/loading/global-loading-indicator'

interface LoadingLayoutProps {
  children: React.ReactNode
}

export function LoadingLayout({ children }: LoadingLayoutProps) {
  return (
    <>
      <NavigationLoadingBar />
      {children}
    </>
  )
}


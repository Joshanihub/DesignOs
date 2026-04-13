import './globals.css'
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/toaster'
import { NavigationRequestCanceller } from '@/components/navigation-request-canceller'
import { NavigationLoadingBar } from '@/components/loading/global-loading-indicator'
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

const inter = Inter({ subsets: ['latin'] })

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'DesignOS - AI-Powered Design Studio',
  description: 'Create stunning designs with AI. Generate, edit, and export production-ready websites and applications.',
  icons: {
    icon: [
      { url: '/icons/app-image.png', sizes: 'any', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: { url: '/icons/app-image.png', sizes: 'any', type: 'image/png' },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={inter.className} suppressHydrationWarning>
        {/* <NavigationRequestCanceller /> */}
        <NavigationLoadingBar />
        {children}
        <Toaster />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}

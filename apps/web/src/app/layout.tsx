import './globals.css'
// import { Inter, Montserrat, Playfair_Display } from 'next/font/google'
import { Toaster } from '@/components/ui/toaster'
import { ChunkErrorHandler } from '@/components/chunk-error-handler'
import { NavigationRequestCanceller } from '@/components/navigation-request-canceller'
import { GlobalLoadingIndicator } from '@/components/loading/global-loading-indicator'
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"
import { AuthProvider } from '@/components/providers/auth-provider'
import { ShortcutProvider } from '@/components/providers/shortcut-provider'
import { NotificationProvider } from '@/components/providers/notification-provider'
import { GlobalAgentOverlay } from '@/components/ai/global-agent-overlay'
import { GlobalCommandPalette } from '@/components/common/command-palette'

// Fallback font stack to handle offline environment and stop DNS hangs
const systemFontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

export const runtime = 'nodejs'

export const metadata = {
  title: 'DesignOS - AI-Powered Design Studio',
  description: 'Create stunning designs with AI. Generate, edit, and export production-ready websites and applications.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="bg-background text-foreground" suppressHydrationWarning style={{ fontFamily: systemFontStack }}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:bg-gold focus:text-black focus:px-4 focus:py-2 focus:rounded-md focus:font-bold">
          Skip to main content
        </a>
        <ChunkErrorHandler>
          <AuthProvider>
            <ShortcutProvider>
              <NotificationProvider>
                <NavigationRequestCanceller />
                <GlobalLoadingIndicator />
                <main id="main-content">
                  {children}
                </main>
                <GlobalAgentOverlay />
                <GlobalCommandPalette />
                <Toaster />
              </NotificationProvider>
            </ShortcutProvider>
          </AuthProvider>
          <Analytics />
          <SpeedInsights />
        </ChunkErrorHandler>
      </body>
    </html>
  )
}


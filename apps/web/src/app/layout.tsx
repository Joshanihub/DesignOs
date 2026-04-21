import './globals.css'
// import { Inter, Montserrat, Playfair_Display } from 'next/font/google'
import { Toaster } from '@/components/ui/toaster'
import { ChunkErrorHandler } from '@/components/chunk-error-handler'
import { NavigationRequestCanceller } from '@/components/navigation-request-canceller'
import { GlobalLoadingIndicator } from '@/components/loading/global-loading-indicator'
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { AuthProvider } from '@/components/providers/auth-provider'
import { GlobalAgentOverlay } from '@/components/ai/global-agent-overlay'

// Fallback font stack to handle offline environment and stop DNS hangs
const systemFontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

export const runtime = 'nodejs'

export const metadata = {
  title: 'DesignOS - AI-Powered Design Studio',
  description: 'Create stunning designs with AI. Generate, edit, and export production-ready websites and applications.',
  // Metadata icons removed temporarily to fix internal Next.js 15 metadata generation crash with React 18
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="bg-background text-foreground" suppressHydrationWarning style={{ fontFamily: systemFontStack }}>
        <ChunkErrorHandler>
          <AuthProvider>
            <NavigationRequestCanceller />
            <GlobalLoadingIndicator />
            {children}
            <GlobalAgentOverlay />
            <Toaster />
          </AuthProvider>
          <Analytics />
          <SpeedInsights />
        </ChunkErrorHandler>
      </body>
    </html>
  )
}


import './globals.css'
import { Inter } from 'next/font/google'
import { ClerkProvider } from "@clerk/nextjs"
import { dark } from '@clerk/themes'
import { Toaster } from '@/components/ui/toaster'
import { NavigationRequestCanceller } from '@/components/navigation-request-canceller'
import { NavigationLoadingBar } from '@/components/loading/global-loading-indicator'
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({ subsets: ['latin'] })

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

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
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ClerkProvider
          publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
          appearance={{
            baseTheme: dark,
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
        >
          {/* <NavigationRequestCanceller /> */}
          <NavigationLoadingBar />
          {children}
          <Toaster />
          <Analytics />
        </ClerkProvider>
      </body>
    </html>
  )
}

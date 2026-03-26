import './globals.css'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { dark } from '@clerk/themes'
import { Toaster } from '@/components/ui/toaster'
import { NavigationRequestCanceller } from '@/components/navigation-request-canceller'

const inter = Inter({ subsets: ['latin'] })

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
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      appearance={{
        baseTheme: dark,
      }}
      afterSignOutUrl="/sign-out"
    >
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          {/* <NavigationRequestCanceller /> */}
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  )
}

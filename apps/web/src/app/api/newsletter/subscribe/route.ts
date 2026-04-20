import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Simple email validation
const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'A valid email address is required' },
        { status: 400 }
      )
    }

    // If Resend API key is configured, send via Resend
    if (process.env.RESEND_API_KEY) {
      // TODO: Add the email to your mailing list via Resend, Mailchimp, etc.
      // Example with Resend:
      // const resend = new Resend(process.env.RESEND_API_KEY)
      // await resend.contacts.create({ email, audienceId: 'your-audience-id' })
    }

    // For now, log the subscription (replace with actual storage)
    console.log(`[Newsletter] New subscriber: ${email}`)

    return NextResponse.json(
      { success: true, message: 'Successfully subscribed' },
      { status: 200 }
    )
  } catch (error) {
    console.error('[Newsletter] Subscription error:', error)
    return NextResponse.json(
      { error: 'Failed to subscribe. Please try again.' },
      { status: 500 }
    )
  }
}

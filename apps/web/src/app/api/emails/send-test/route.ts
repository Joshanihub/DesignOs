import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'
import { compileEmailBlocksToHTML } from '@/lib/email-compiler'

// Initialize Resend
// In a real environment, provide a valid API key in your .env
const resend = new Resend(process.env.RESEND_API_KEY || 're_mock_key')

const SendTestSchema = z.object({
  blocks: z.array(z.any()), // Assuming blocks are validated upstream
  recipientEmail: z.string().email('Invalid email address')
})

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const validated = SendTestSchema.parse(payload)

    // Compile Blocks
    const htmlContent = compileEmailBlocksToHTML(validated.blocks)

    // Bypass actual sending if mock key is active (for dev env)
    if (process.env.RESEND_API_KEY === undefined || process.env.RESEND_API_KEY === 're_mock_key') {
       console.log('[Dev Mode] Resend API Key missing. Mocking email dispatch.')
       return NextResponse.json({
         success: true,
         mocked: true,
         message: `Test email mocked and "sent" to ${validated.recipientEmail}`
       })
    }

    // Send real email via Resend
    const { data, error } = await resend.emails.send({
      from: 'DesignOS <onboarding@resend.dev>', // Update to your validated domain later
      to: [validated.recipientEmail],
      subject: 'DesignOS: Your Template Test',
      html: htmlContent,
    })

    if (error) {
       console.error('Resend encountered an error:', error)
       return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: `Test email sent successfully to ${validated.recipientEmail}`,
      resendId: data?.id
    })

  } catch (error) {
    console.error('Failed to send test email:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid schema', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

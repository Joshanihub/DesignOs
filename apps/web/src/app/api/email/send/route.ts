import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { EmailService } from '@/lib/email'
import { z } from 'zod'

const SendEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email())]),
  subject: z.string().min(1).max(200),
  html: z.string().min(1),
  text: z.string().optional(),
  replyTo: z.string().email().optional(),
})

const TemplateEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email())]),
  template: z.enum([
    'welcome',
    'password-reset',
    'subscription-upgrade',
    'design-shared',
    'comment-mention',
    'weekly-digest',
    'export-ready',
    'trial-ending',
    'team-invitation'
  ]),
  data: z.object({}).passthrough(), // Allow any template-specific data
})

export async function POST(req: NextRequest) {
  try {
    // Get userId from custom JWT middleware
  const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    
    // Check if this is a template email or custom email
    if (body.template) {
      const validatedData = TemplateEmailSchema.parse(body)
      return await sendTemplateEmail(validatedData)
    } else {
      const validatedData = SendEmailSchema.parse(body)
      return await sendCustomEmail(validatedData)
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Failed to send email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}

async function sendCustomEmail(data: z.infer<typeof SendEmailSchema>) {
  try {
    const result = await EmailService.sendEmail(data)
    
    return NextResponse.json({
      success: true,
      messageId: result.id,
      message: 'Email sent successfully'
    })
  } catch (error) {
    console.error('Failed to send custom email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}

async function sendTemplateEmail(data: z.infer<typeof TemplateEmailSchema>) {
  try {
    let result

    switch (data.template) {
      case 'welcome':
        result = await EmailService.sendWelcomeEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.userName || 'User'
        )
        break

      case 'password-reset':
        result = await EmailService.sendPasswordResetEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.resetLink || ''
        )
        break

      case 'subscription-upgrade':
        result = await EmailService.sendSubscriptionUpgradeEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.userName || 'User',
          (data.data as any)?.newPlan || 'PRO'
        )
        break

      case 'design-shared':
        result = await EmailService.sendDesignSharedEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.designName || 'Untitled Design',
          (data.data as any)?.designUrl || '',
          (data.data as any)?.sharedBy || 'Someone'
        )
        break

      case 'comment-mention':
        result = await EmailService.sendCommentMentionEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.userName || 'User',
          (data.data as any)?.projectName || 'Untitled Project',
          (data.data as any)?.commentContent || '',
          (data.data as any)?.projectUrl || ''
        )
        break

      case 'weekly-digest':
        result = await EmailService.sendWeeklyDigestEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.userName || 'User',
          (data.data as any)?.stats || {
            projectsCreated: 0,
            aiGenerations: 0,
            teamCollaborations: 0
          }
        )
        break

      case 'export-ready':
        result = await EmailService.sendExportReadyEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.projectName || 'Untitled Project',
          (data.data as any)?.downloadLink || ''
        )
        break

      case 'trial-ending':
        result = await EmailService.sendTrialEndingEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.userName || 'User',
          (data.data as any)?.daysLeft || 3
        )
        break

      case 'team-invitation':
        result = await EmailService.sendTeamInvitationEmail(
          Array.isArray(data.to) ? data.to[0] : data.to,
          (data.data as any)?.inviterName || 'Someone',
          (data.data as any)?.organizationName || 'DesignOS Team',
          (data.data as any)?.invitationLink || ''
        )
        break

      default:
        return NextResponse.json(
          { error: 'Unknown email template' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      messageId: result.id,
      message: `${data.template} email sent successfully`
    })
  } catch (error) {
    console.error(`Failed to send ${data.template} email:`, error)
    return NextResponse.json(
      { error: `Failed to send ${data.template} email` },
      { status: 500 }
    )
  }
}

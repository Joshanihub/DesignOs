import { Resend } from 'resend'

// Mock Resend client for development
class MockResend {
  emails = {
    send: async (data: any) => {
      console.log('📧 [MOCK EMAIL SENT]');
      console.log(`To: ${data.to}`);
      console.log(`Subject: ${data.subject}`);
      console.log('Content:', data.html.substring(0, 100) + '...');
      return { data: { id: `mock_email_${Date.now()}` }, error: null };
    }
  };
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : new MockResend();

export interface EmailTemplate {
  subject: string
  html: string
  text?: string
}

export interface EmailData {
  to: string | string[]
  subject: string
  html: string
  text?: string
  from?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
  }>
}

export class EmailService {
  private static readonly FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@designos.app'
  private static readonly FROM_NAME = process.env.RESEND_FROM_NAME || 'DesignOS'

  static async sendEmail(data: EmailData): Promise<{ id: string }> {
    try {
      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: Array.isArray(data.to) ? data.to : [data.to],
        subject: data.subject,
        html: data.html,
        text: data.text,
        replyTo: data.replyTo,
        attachments: data.attachments
      })

      return { id: result.data!.id }
    } catch (error) {
      console.error('Failed to send email:', error)
      throw new Error(`Email sending failed: ${error}`)
    }
  }

  static async sendWelcomeEmail(userEmail: string, userName: string): Promise<{ id: string }> {
    const template = this.getWelcomeTemplate(userName)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendPasswordResetEmail(userEmail: string, resetLink: string): Promise<{ id: string }> {
    const template = this.getPasswordResetTemplate(resetLink)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendSubscriptionUpgradeEmail(
    userEmail: string, 
    userName: string, 
    newPlan: string
  ): Promise<{ id: string }> {
    const template = this.getSubscriptionUpgradeTemplate(userName, newPlan)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendDesignSharedEmail(
    userEmail: string,
    designName: string,
    designUrl: string,
    sharedBy: string
  ): Promise<{ id: string }> {
    const template = this.getDesignSharedTemplate(designName, designUrl, sharedBy)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendCommentMentionEmail(
    userEmail: string,
    userName: string,
    projectName: string,
    commentContent: string,
    projectUrl: string
  ): Promise<{ id: string }> {
    const template = this.getCommentMentionTemplate(
      userName, 
      projectName, 
      commentContent, 
      projectUrl
    )
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendWeeklyDigestEmail(
    userEmail: string,
    userName: string,
    stats: {
      projectsCreated: number
      aiGenerations: number
      teamCollaborations: number
    }
  ): Promise<{ id: string }> {
    const template = this.getWeeklyDigestTemplate(userName, stats)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendExportReadyEmail(
    userEmail: string,
    projectName: string,
    downloadLink: string
  ): Promise<{ id: string }> {
    const template = this.getExportReadyTemplate(projectName, downloadLink)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendTrialEndingEmail(
    userEmail: string,
    userName: string,
    daysLeft: number
  ): Promise<{ id: string }> {
    const template = this.getTrialEndingTemplate(userName, daysLeft)
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  static async sendTeamInvitationEmail(
    userEmail: string,
    inviterName: string,
    organizationName: string,
    invitationLink: string
  ): Promise<{ id: string }> {
    const template = this.getTeamInvitationTemplate(
      inviterName, 
      organizationName, 
      invitationLink
    )
    
    return this.sendEmail({
      to: userEmail,
      ...template
    })
  }

  // Email Templates
  private static getWelcomeTemplate(userName: string): EmailTemplate {
    return {
      subject: 'Welcome to DesignOS! 🎉',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to DesignOS</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to DesignOS!</h1>
              <p>We're excited to have you on board, ${userName}! 🚀</p>
            </div>
            
            <div class="content">
              <h2>What's Next?</h2>
              <p>Now that you're part of DesignOS, you can:</p>
              <ul>
                <li>✨ Generate stunning designs with AI</li>
                <li>👥 Collaborate with your team in real-time</li>
                <li>🚀 Export to React, Vue, HTML, and more</li>
                <li>📊 Track your project analytics</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
                  Start Creating
                </a>
              </div>
              
              <h2>Need Help?</h2>
              <p>Check out our <a href="${process.env.NEXT_PUBLIC_APP_URL}/docs">documentation</a> or <a href="${process.env.NEXT_PUBLIC_APP_URL}/support">contact support</a>.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
              <p style="font-size: 12px;">
                You received this email because you signed up for DesignOS. 
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe">Unsubscribe</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to DesignOS!
        
        Hi ${userName},
        
        We're excited to have you on board! DesignOS is an AI-powered design platform that helps you create stunning designs in minutes.
        
        What you can do:
        - Generate designs with AI
        - Collaborate with your team
        - Export to multiple frameworks
        - Track analytics
        
        Get started: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getPasswordResetTemplate(resetLink: string): EmailTemplate {
    return {
      subject: 'Reset Your DesignOS Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Password</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Reset Your Password</h1>
              <p>Click the button below to reset your password</p>
            </div>
            
            <div class="content">
              <p>We received a request to reset your DesignOS password. Click the button below to proceed:</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetLink}" class="button">
                  Reset Password
                </a>
              </div>
              
              <p><strong>Important:</strong> This link will expire in 1 hour for security reasons.</p>
              
              <p>If you didn't request this password reset, you can safely ignore this email.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Reset Your DesignOS Password
        
        We received a request to reset your password. Click the link below to proceed:
        
        ${resetLink}
        
        This link will expire in 1 hour for security reasons.
        
        If you didn't request this password reset, you can safely ignore this email.
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getSubscriptionUpgradeTemplate(userName: string, newPlan: string): EmailTemplate {
    return {
      subject: `Welcome to DesignOS ${newPlan}! 🎉`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Subscription Upgraded</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to ${newPlan}! 🎉</h1>
              <p>Your subscription has been successfully upgraded</p>
            </div>
            
            <div class="content">
              <h2>Hi ${userName},</h2>
              <p>Congratulations! Your DesignOS subscription has been upgraded to <strong>${newPlan}</strong>.</p>
              
              <h3>What's New in ${newPlan}?</h3>
              <ul>
                <li>✨ More AI generations per month</li>
                <li>🚀 Advanced design features</li>
                <li>👥 Team collaboration tools</li>
                <li>📊 Enhanced analytics</li>
                <li>🎨 Premium design templates</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
                  Explore New Features
                </a>
              </div>
              
              <p>Thank you for choosing DesignOS! We're excited to see what you'll create.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to DesignOS ${newPlan}!
        
        Hi ${userName},
        
        Congratulations! Your subscription has been successfully upgraded to ${newPlan}.
        
        What's new in ${newPlan}:
        - More AI generations per month
        - Advanced design features
        - Team collaboration tools
        - Enhanced analytics
        - Premium design templates
        
        Explore your new features: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard
        
        Thank you for choosing DesignOS!
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getDesignSharedTemplate(
    designName: string,
    designUrl: string,
    sharedBy: string
  ): EmailTemplate {
    return {
      subject: `${sharedBy} shared a design with you: ${designName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Design Shared</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Design Shared! 🎨</h1>
              <p>${sharedBy} wants to share a design with you</p>
            </div>
            
            <div class="content">
              <h2>${sharedBy} shared "${designName}"</h2>
              <p>Check out this amazing design created with DesignOS:</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${designUrl}" class="button">
                  View Design
                </a>
              </div>
              
              <p>You can view, comment, and collaborate on this design using DesignOS.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Design Shared: ${designName}
        
        ${sharedBy} has shared a design with you: "${designName}"
        
        View the design here: ${designUrl}
        
        You can view, comment, and collaborate on this design using DesignOS.
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getCommentMentionTemplate(
    userName: string,
    projectName: string,
    commentContent: string,
    projectUrl: string
  ): EmailTemplate {
    return {
      subject: `${userName} mentioned you in a comment`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Comment Mention</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .comment { background: #f5f5f5; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Comment Mention 💬</h1>
              <p>${userName} mentioned you in a comment</p>
            </div>
            
            <div class="content">
              <h2>In project: ${projectName}</h2>
              
              <div class="comment">
                <p>${commentContent}</p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${projectUrl}" class="button">
                  View Comment
                </a>
              </div>
              
              <p>Reply to the comment to continue the conversation.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        ${userName} mentioned you in a comment
        
        Project: ${projectName}
        
        Comment: "${commentContent}"
        
        View and reply: ${projectUrl}
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getWeeklyDigestTemplate(userName: string, stats: {
    projectsCreated: number
    aiGenerations: number
    teamCollaborations: number
  }): EmailTemplate {
    return {
      subject: 'Your DesignOS Weekly Digest 📊',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Weekly Digest</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 30px 0; }
            .stat { text-align: center; padding: 20px; background: #f8f9fa; border-radius: 8px; }
            .stat-number { font-size: 2em; font-weight: bold; color: #667eea; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Your Weekly Digest 📊</h1>
              <p>Here's what you accomplished this week, ${userName}!</p>
            </div>
            
            <div class="content">
              <div class="stats">
                <div class="stat">
                  <div class="stat-number">${stats.projectsCreated}</div>
                  <div>Projects Created</div>
                </div>
                <div class="stat">
                  <div class="stat-number">${stats.aiGenerations}</div>
                  <div>AI Generations</div>
                </div>
                <div class="stat">
                  <div class="stat-number">${stats.teamCollaborations}</div>
                  <div>Team Collaborations</div>
                </div>
              </div>
              
              <h2>Great work this week!</h2>
              <p>You've been busy creating amazing designs with DesignOS. Keep up the great work!</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
                  View Dashboard
                </a>
              </div>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Your DesignOS Weekly Digest
        
        Hi ${userName},
        
        Here's what you accomplished this week:
        
        📊 Projects Created: ${stats.projectsCreated}
        ✨ AI Generations: ${stats.aiGenerations}
        👥 Team Collaborations: ${stats.teamCollaborations}
        
        Great work this week! Keep up the amazing designs.
        
        View your dashboard: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getExportReadyTemplate(projectName: string, downloadLink: string): EmailTemplate {
    return {
      subject: `Your design "${projectName}" is ready for download! 📥`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Export Ready</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Export Ready! 📥</h1>
              <p>Your design is ready for download</p>
            </div>
            
            <div class="content">
              <h2>Your design "${projectName}" is ready!</h2>
              <p>Your design has been successfully exported and is ready for download.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${downloadLink}" class="button">
                  Download Design
                </a>
              </div>
              
              <p><strong>Note:</strong> The download link will expire in 24 hours for security reasons.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Your design "${projectName}" is ready for download!
        
        Your design has been successfully exported and is ready for download.
        
        Download here: ${downloadLink}
        
        Note: The download link will expire in 24 hours for security reasons.
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getTrialEndingTemplate(userName: string, daysLeft: number): EmailTemplate {
    return {
      subject: `Your DesignOS trial ends in ${daysLeft} days ⏰`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Trial Ending</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Trial Ending Soon ⏰</h1>
              <p>Your DesignOS trial ends in ${daysLeft} days</p>
            </div>
            
            <div class="content">
              <h2>Hi ${userName},</h2>
              <p>Your DesignOS trial will end in <strong>${daysLeft} days</strong>. Don't lose access to your designs and team collaborations!</p>
              
              <h3>What happens when your trial ends?</h3>
              <ul>
                <li>✅ Your designs and projects will be saved</li>
                <li>❌ AI generations will be limited</li>
                <li>❌ Team collaboration features will be disabled</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/billing" class="button">
                  Upgrade Now
                </a>
              </div>
              
              <p>Upgrade to a paid plan to continue enjoying all DesignOS features.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Your DesignOS trial ends in ${daysLeft} days
        
        Hi ${userName},
        
        Your DesignOS trial will end in ${daysLeft} days. Don't lose access to your designs and team collaborations!
        
        What happens when your trial ends:
        ✓ Your designs and projects will be saved
        ✗ AI generations will be limited
        ✗ Team collaboration features will be disabled
        
        Upgrade now: ${process.env.NEXT_PUBLIC_APP_URL}/billing
        
        Best regards,
        The DesignOS Team
      `
    }
  }

  private static getTeamInvitationTemplate(
    inviterName: string,
    organizationName: string,
    invitationLink: string
  ): EmailTemplate {
    return {
      subject: `You're invited to join ${organizationName} on DesignOS! 🎉`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Team Invitation</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 40px 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
            .content { padding: 40px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .footer { text-align: center; padding: 20px 0; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Team Invitation! 👥</h1>
              <p>${inviterName} invited you to join ${organizationName}</p>
            </div>
            
            <div class="content">
              <h2>You're invited to collaborate!</h2>
              <p>${inviterName} has invited you to join the <strong>${organizationName}</strong> team on DesignOS.</p>
              
              <h3>What you'll get:</h3>
              <ul>
                <li>🎨 Collaborate on designs in real-time</li>
                <li>💬 Comment and provide feedback</li>
                <li>📊 Share project analytics</li>
                <li>🚀 Export and publish together</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${invitationLink}" class="button">
                  Accept Invitation
                </a>
              </div>
              
              <p><strong>Note:</strong> This invitation will expire in 7 days.</p>
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The DesignOS Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        You're invited to join ${organizationName} on DesignOS!
        
        ${inviterName} has invited you to join the ${organizationName} team on DesignOS.
        
        What you'll get:
        - Collaborate on designs in real-time
        - Comment and provide feedback
        - Share project analytics
        - Export and publish together
        
        Accept invitation: ${invitationLink}
        
        Note: This invitation will expire in 7 days.
        
        Best regards,
        The DesignOS Team
      `
    }
  }
}

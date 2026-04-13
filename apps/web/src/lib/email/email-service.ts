// Email service utility functions
// This is a placeholder implementation - in production, you'd use a proper email service

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export const sendPasswordResetEmail = async (email: string, resetToken: string): Promise<void> => {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const resetLink = `${baseUrl}/reset-password?token=${resetToken}`
  
  const emailOptions: EmailOptions = {
    to: email,
    subject: 'Reset your DesignOS password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset your DesignOS password</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #0a0a0a;
            color: #ffffff;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            border-radius: 12px;
            border: 1px solid #333;
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #000;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .content h2 {
            color: #fbbf24;
            margin-bottom: 20px;
            font-size: 24px;
          }
          .content p {
            line-height: 1.6;
            margin-bottom: 20px;
            color: #e5e5e5;
          }
          .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            color: #000;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            margin: 30px 0;
            transition: all 0.3s ease;
          }
          .reset-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(251, 191, 36, 0.3);
          }
          .footer {
            background: #1a1a1a;
            padding: 20px 30px;
            text-align: center;
            border-top: 1px solid #333;
          }
          .footer p {
            margin: 0;
            color: #999;
            font-size: 14px;
          }
          .security-note {
            background: rgba(251, 191, 36, 0.1);
            border: 1px solid rgba(251, 191, 36, 0.3);
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .security-note h3 {
            color: #fbbf24;
            margin-top: 0;
            margin-bottom: 10px;
            font-size: 16px;
          }
          .security-note p {
            margin-bottom: 0;
            font-size: 14px;
            color: #ccc;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>DesignOS</h1>
          </div>
          <div class="content">
            <h2>Reset Your Password</h2>
            <p>We received a request to reset the password for your DesignOS account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center;">
              <a href="${resetLink}" class="reset-button">Reset Password</a>
            </div>
            <p>If the button above doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #fbbf24; font-family: monospace;">${resetLink}</p>
            
            <div class="security-note">
              <h3>Security Notice</h3>
              <p>This link will expire in 1 hour for security reasons. If you didn't request this password reset, you can safely ignore this email.</p>
            </div>
          </div>
          <div class="footer">
            <p>© 2025 DesignOS. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Reset your DesignOS password

We received a request to reset the password for your DesignOS account.

Click this link to reset your password: ${resetLink}

This link will expire in 1 hour for security reasons. If you didn't request this password reset, you can safely ignore this email.

© 2025 DesignOS. All rights reserved.
    `
  }

  try {
    // For development, just log the email
    console.log('=== PASSWORD RESET EMAIL ===')
    console.log('To:', emailOptions.to)
    console.log('Subject:', emailOptions.subject)
    console.log('Reset Link:', resetLink)
    console.log('==========================')

    // In production, you would use an email service like Resend:
    // const { data, error } = await resend.emails.send({
    //   from: 'noreply@designos.com',
    //   to: [emailOptions.to],
    //   subject: emailOptions.subject,
    //   html: emailOptions.html,
    //   text: emailOptions.text
    // })
    
    // if (error) {
    //   throw new Error(`Failed to send email: ${error.message}`)
    // }
    
    console.log(`Password reset email sent to ${email}`)
  } catch (error) {
    console.error('Failed to send password reset email:', error)
    throw new Error('Failed to send password reset email')
  }
}

export const sendPasswordResetConfirmationEmail = async (email: string): Promise<void> => {
  const emailOptions: EmailOptions = {
    to: email,
    subject: 'Your DesignOS password has been reset',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Confirmation</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #0a0a0a;
            color: #ffffff;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            border-radius: 12px;
            border: 1px solid #333;
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #000;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .content h2 {
            color: #fbbf24;
            margin-bottom: 20px;
            font-size: 24px;
          }
          .content p {
            line-height: 1.6;
            margin-bottom: 20px;
            color: #e5e5e5;
          }
          .sign-in-button {
            display: inline-block;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            color: #000;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
            transition: all 0.3s ease;
          }
          .sign-in-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(251, 191, 36, 0.3);
          }
          .footer {
            background: #1a1a1a;
            padding: 20px 30px;
            text-align: center;
            border-top: 1px solid #333;
          }
          .footer p {
            margin: 0;
            color: #999;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>DesignOS</h1>
          </div>
          <div class="content">
            <h2>Password Reset Successful</h2>
            <p>Your DesignOS password has been successfully reset.</p>
            <p>You can now sign in to your account with your new password.</p>
            <div style="text-align: center;">
              <a href="${process.env.NEXTAUTH_URL}/sign-in" class="sign-in-button">Sign In</a>
            </div>
            <p>If you didn't reset your password, please contact our support team immediately.</p>
          </div>
          <div class="footer">
            <p>© 2025 DesignOS. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Your DesignOS password has been reset

Your DesignOS password has been successfully reset.

You can now sign in to your account with your new password: ${process.env.NEXTAUTH_URL}/sign-in

If you didn't reset your password, please contact our support team immediately.

© 2025 DesignOS. All rights reserved.
    `
  }

  try {
    // For development, just log the email
    console.log('=== PASSWORD RESET CONFIRMATION EMAIL ===')
    console.log('To:', emailOptions.to)
    console.log('Subject:', emailOptions.subject)
    console.log('===========================================')

    // In production, you would use an email service like Resend
    console.log(`Password reset confirmation email sent to ${email}`)
  } catch (error) {
    console.error('Failed to send password reset confirmation email:', error)
    throw new Error('Failed to send password reset confirmation email')
  }
}

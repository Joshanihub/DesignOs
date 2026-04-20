import { createAdminClient } from '@/utils/supabase/server'

export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'SYSTEM' | 'BILLING' | 'PROJECT' | 'AI_GENERATION' | 'COLLABORATION' | 'SECURITY'

export interface NotificationData {
  title: string
  message: string
  type: NotificationType
  actionUrl?: string
  actionText?: string
  metadata?: Record<string, any>
  expiresAt?: string
}

/**
 * Create a notification for a user
 */
export async function createNotification(
  userId: string,
  data: NotificationData
): Promise<{ success: boolean; error?: string; notification?: any }> {
  try {
    const supabase = createAdminClient()

    const { data: notification, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title: data.title,
        message: data.message,
        type: data.type,
        action_url: data.actionUrl,
        action_text: data.actionText,
        metadata: data.metadata,
        expires_at: data.expiresAt
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create notification:', error)
      return { success: false, error: error.message }
    }

    return { success: true, notification }
  } catch (error) {
    console.error('Error creating notification:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Create multiple notifications for a user
 */
export async function createBulkNotifications(
  userId: string,
  notifications: NotificationData[]
): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const supabase = createAdminClient()

    const notificationRows = notifications.map(notification => ({
      user_id: userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      action_url: notification.actionUrl,
      action_text: notification.actionText,
      metadata: notification.metadata,
      expires_at: notification.expiresAt
    }))

    const { data, error } = await supabase
      .from('notifications')
      .insert(notificationRows)
      .select()

    if (error) {
      console.error('Failed to create bulk notifications:', error)
      return { success: false, error: error.message }
    }

    return { success: true, count: data?.length || 0 }
  } catch (error) {
    console.error('Error creating bulk notifications:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Mark notifications as read
 */
export async function markNotificationsAsRead(
  userId: string,
  notificationIds?: string[] // If not provided, marks all as read
): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const supabase = createAdminClient()

    let query = supabase
      .from('notifications')
      .update({ read: true, updated_at: new Date().toISOString() })
      .eq('user_id', userId)

    if (notificationIds && notificationIds.length > 0) {
      query = query.in('id', notificationIds)
    } else {
      query = query.eq('read', false)
    }

    const { data, error } = await query.select()

    if (error) {
      console.error('Failed to mark notifications as read:', error)
      return { success: false, error: error.message }
    }

    return { success: true, count: data?.length || 0 }
  } catch (error) {
    console.error('Error marking notifications as read:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Delete notifications
 */
export async function deleteNotifications(
  userId: string,
  notificationIds?: string[] // If not provided, deletes all read notifications
): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const supabase = createAdminClient()

    let query = supabase
      .from('notifications')
      .delete()
      .eq('user_id', userId)

    if (notificationIds && notificationIds.length > 0) {
      query = query.in('id', notificationIds)
    } else {
      query = query.eq('read', true)
    }

    const { data, error } = await query.select()

    if (error) {
      console.error('Failed to delete notifications:', error)
      return { success: false, error: error.message }
    }

    return { success: true, count: data?.length || 0 }
  } catch (error) {
    console.error('Error deleting notifications:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Get notification counts for a user
 */
export async function getNotificationCounts(
  userId: string
): Promise<{ success: boolean; error?: string; counts?: { total: number; unread: number; read: number } }> {
  try {
    const supabase = createAdminClient()

    const { data: notifications, error } = await supabase
      .from('notifications')
      .select('read')
      .eq('user_id', userId)

    if (error) {
      console.error('Failed to get notification counts:', error)
      return { success: false, error: error.message }
    }

    const total = notifications?.length || 0
    const unread = notifications?.filter(n => !n.read).length || 0
    const read = total - unread

    return { success: true, counts: { total, unread, read } }
  } catch (error) {
    console.error('Error getting notification counts:', error)
    return { success: false, error: 'Internal server error' }
  }
}

// Predefined notification templates
export const NotificationTemplates = {
  // User onboarding
  welcome: {
    title: 'Welcome to DesignOS!',
    message: 'Your account has been successfully set up. Start creating amazing designs.',
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/ai-generator',
    actionText: 'Start Creating'
  },

  // Project notifications
  projectCreated: (projectName: string) => ({
    title: 'Project Created',
    message: `Your project "${projectName}" has been created successfully.`,
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/projects',
    actionText: 'View Projects'
  }),

  projectExported: (projectName: string, format: string) => ({
    title: 'Project Export Complete',
    message: `Your project "${projectName}" has been successfully exported as ${format}.`,
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/projects',
    actionText: 'View Projects'
  }),

  projectShared: (projectName: string, sharedWith: string) => ({
    title: 'Project Shared',
    message: `Your project "${projectName}" has been shared with ${sharedWith}.`,
    type: 'INFO' as NotificationType,
    actionUrl: '/projects',
    actionText: 'View Projects'
  }),

  // AI Generation notifications
  aiGenerationComplete: (designType: string) => ({
    title: 'AI Generation Complete',
    message: `Your AI-generated ${designType} is ready for review.`,
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/dashboard',
    actionText: 'View Design'
  }),

  aiGenerationFailed: (designType: string) => ({
    title: 'AI Generation Failed',
    message: `Failed to generate ${designType}. Please try again.`,
    type: 'ERROR' as NotificationType,
    actionUrl: '/ai-generator',
    actionText: 'Try Again'
  }),

  // Billing notifications
  billingPaymentSuccess: (amount: string, plan: string) => ({
    title: 'Payment Successful',
    message: `Your payment of ${amount} for the ${plan} plan was successful.`,
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/billing',
    actionText: 'View Billing'
  }),

  billingPaymentFailed: (amount: string) => ({
    title: 'Payment Failed',
    message: `Your payment of ${amount} failed. Please update your payment method.`,
    type: 'ERROR' as NotificationType,
    actionUrl: '/billing',
    actionText: 'Update Payment'
  }),

  billingPlanUpgraded: (newPlan: string) => ({
    title: 'Plan Upgraded',
    message: `You have been successfully upgraded to the ${newPlan} plan.`,
    type: 'SUCCESS' as NotificationType,
    actionUrl: '/billing',
    actionText: 'View Plan'
  }),

  // System notifications
  systemUpdate: (features: string[]) => ({
    title: 'System Update',
    message: `New features have been added: ${features.join(', ')}. Check them out!`,
    type: 'INFO' as NotificationType,
    actionUrl: '/dashboard',
    actionText: 'Explore Features'
  }),

  systemMaintenance: (scheduledTime: string) => ({
    title: 'Scheduled Maintenance',
    message: `System maintenance is scheduled for ${scheduledTime}. Service may be temporarily unavailable.`,
    type: 'WARNING' as NotificationType
  }),

  // Security notifications
  securityNewLogin: (location: string, device: string) => ({
    title: 'New Login Detected',
    message: `A new login was detected from ${location} on ${device}.`,
    type: 'SECURITY' as NotificationType,
    actionUrl: '/settings',
    actionText: 'Review Security'
  }),

  securityPasswordChanged: () => ({
    title: 'Password Changed',
    message: 'Your password has been successfully changed.',
    type: 'SECURITY' as NotificationType,
    actionUrl: '/settings',
    actionText: 'Review Security'
  }),

  // Collaboration notifications
  collaborationInvite: (projectName: string, invitedBy: string) => ({
    title: 'Collaboration Invite',
    message: `${invitedBy} has invited you to collaborate on "${projectName}".`,
    type: 'COLLABORATION' as NotificationType,
    actionUrl: '/projects',
    actionText: 'View Invite'
  }),

  collaborationJoined: (projectName: string, joinedBy: string) => ({
    title: 'New Collaborator',
    message: `${joinedBy} has joined your project "${projectName}".`,
    type: 'COLLABORATION' as NotificationType,
    actionUrl: '/projects',
    actionText: 'View Project'
  }),

  // Storage notifications
  storageWarning: (percentage: number) => ({
    title: 'Storage Warning',
    message: `You are using ${percentage}% of your storage limit. Consider upgrading your plan.`,
    type: 'WARNING' as NotificationType,
    actionUrl: '/billing',
    actionText: 'Upgrade Plan'
  }),

  storageLimitReached: () => ({
    title: 'Storage Limit Reached',
    message: 'You have reached your storage limit. Upgrade your plan to continue creating projects.',
    type: 'ERROR' as NotificationType,
    actionUrl: '/billing',
    actionText: 'Upgrade Now'
  })
}

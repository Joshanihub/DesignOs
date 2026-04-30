import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'

/**
 * GET /api/notifications - Get user's notifications
 */
export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const { searchParams } = new URL(request.url);
    let filter = searchParams.get('filter') || 'all';
    if (filter !== 'all' && filter !== 'read' && filter !== 'unread') {
      filter = 'all';
    }

    const notifications = await SupabaseDB.getNotifications(userId, filter as "all" | "read" | "unread");
    const total = await SupabaseDB.getNotificationCount(userId);
    const unread = await SupabaseDB.getNotificationCount(userId, false);

    return NextResponse.json({
      notifications,
      counts: {
        total,
        unread,
        read: total - unread
      }
    });
  } catch (error) {
    console.error('Error in GET /api/notifications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

/**
 * PUT /api/notifications - Bulk update notifications (e.g. mark all as read)
 */
export const PUT = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    const body = await request.json();
    const { read, ids } = body;

    const result = await SupabaseDB.markNotificationsRead(userId, ids);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
});

/**
 * DELETE /api/notifications - Bulk delete notifications
 */
export const DELETE = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    const { searchParams } = new URL(request.url);
    const idsString = searchParams.get('ids');

    let query = SupabaseDB.db
      .from('notifications')
      .delete()
      .eq('user_id', userId);

    if (idsString) {
      const ids = idsString.split(',');
      query = query.in('id', ids);
    }

    const { error } = await query;
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/notifications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});

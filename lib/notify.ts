import { Notification } from '@/lib/models/Notifications'
import { pusherServer } from '@/lib/pusher'

type NotificationInput = {
  type: string
  title: string
  message: string
  data?: Record<string, unknown>
}

/**
 * Saves a notification and pushes it live to the user.
 * Never throws: the work being notified about is already saved, so a notification problem
 * (e.g. Pusher keys not configured) is logged and must not make that work look failed.
 */
export async function notifyUser(recipientId: string, input: NotificationInput): Promise<void> {
  try {
    const notification = await Notification.create({ recipientId, ...input, read: false })
    await pusherServer.trigger(`private-user-${recipientId}`, 'notification', {
      _id: String(notification._id),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      read: false,
      createdAt: notification.createdAt,
    })
  } catch (error) {
    console.error(`Notification "${input.type}" could not be delivered:`, error)
  }
}

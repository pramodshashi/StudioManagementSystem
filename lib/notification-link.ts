type NotificationLike = {
  type?: string
  message?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any
}

type Area = 'office' | 'editor' | 'photographer'

/** The work area a notification is about, independent of the recipient's other roles. */
function getNotificationArea(n: NotificationLike): Area | null {
  switch (n.type) {
    case 'order_created':
    case 'editor_completed':
    case 'photographer_completed':
      return 'office'
    case 'source_uploaded':
      return 'editor'
    case 'order_assigned': {
      // Notifications saved before data.role existed only name the role in the message.
      const role = n.data?.role ?? /assigned as (editor|photographer)\b/.exec(n.message ?? '')?.[1]
      return role === 'editor' || role === 'photographer' ? role : null
    }
    default:
      return null
  }
}

function getAreaUrl(area: Area, n: NotificationLike, roles: string[]): string | null {
  const { orderId, itemId, itemType } = n.data ?? {}
  if (!orderId) return null

  if (area === 'editor') {
    if (!roles.includes('editor') || !itemId) return null
    return itemType === 'sitting' ? `/editor/item/${itemId}?orderId=${orderId}` : '/editor/editing-queue'
  }
  if (area === 'photographer') {
    if (!roles.includes('photographer')) return null
    return `/photographer/orders/${orderId}${itemId ? `?sittingId=${itemId}` : ''}`
  }
  if (roles.includes('admin')) return `/admin/orders/${orderId}`
  if (roles.includes('receptionist')) return `/receptionist/orders/${orderId}`
  return null
}

/** Where clicking a notification leads: its own area first, then any other area the user can open. */
export function getNotificationUrl(n: NotificationLike, roles: string[]): string | null {
  const area = getNotificationArea(n)
  const candidates: Area[] = [...(area ? [area] : []), 'editor', 'photographer', 'office']
  for (const candidate of candidates) {
    const url = getAreaUrl(candidate, n, roles)
    if (url) return url
  }
  return null
}

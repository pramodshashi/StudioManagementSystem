import { getNotificationUrl } from '@/lib/notification-link'

const data = { orderId: 'O1', itemId: 'S1', itemType: 'sitting' }

describe('getNotificationUrl', () => {
  it('opens the order for completion notices even when the user is also an editor', () => {
    const n = { type: 'editor_completed', data: { ...data, itemType: 'sittings' } }
    expect(getNotificationUrl(n, ['editor', 'receptionist'])).toBe('/receptionist/orders/O1')
    expect(getNotificationUrl(n, ['receptionist', 'admin'])).toBe('/admin/orders/O1')
  })

  it('follows the role an assignment was made for', () => {
    const roles = ['editor', 'photographer']
    expect(getNotificationUrl({ type: 'order_assigned', data: { ...data, role: 'photographer' } }, roles)).toBe('/photographer/orders/O1?sittingId=S1')
    expect(getNotificationUrl({ type: 'order_assigned', data: { ...data, role: 'editor' } }, roles)).toBe('/editor/item/S1?orderId=O1')
  })

  it('reads the role from the message of older assignments', () => {
    const n = { type: 'order_assigned', message: 'You have been assigned as photographer for a sitting item in order O1.', data }
    expect(getNotificationUrl(n, ['editor', 'photographer'])).toBe('/photographer/orders/O1?sittingId=S1')
  })

  it('returns null when there is nothing to open', () => {
    expect(getNotificationUrl({ type: 'source_uploaded', data: { orderId: 'O1' } }, ['editor'])).toBeNull()
    expect(getNotificationUrl({ type: 'order_created' }, ['admin'])).toBeNull()
  })
})

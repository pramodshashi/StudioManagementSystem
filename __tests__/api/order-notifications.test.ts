/** @jest-environment node */
jest.mock('@/lib/db', () => ({ connectDB: jest.fn() }))
jest.mock('@/lib/models/Notifications', () => ({ Notification: { create: jest.fn() } }))
jest.mock('@/lib/models/Client', () => ({ Client: { findOne: jest.fn() } }))
jest.mock('@/lib/models/User', () => ({ User: { find: jest.fn() } }))
jest.mock('@/lib/models/ExtraCopy', () => ({ ExtraCopy: jest.fn() }))
jest.mock('@/lib/models/Framing', () => ({ Framing: jest.fn() }))
jest.mock('@/lib/models/Order', () => ({ Order: jest.fn() }))
jest.mock('@/lib/models/Sitting', () => ({ Sitting: jest.fn() }))
jest.mock('@/lib/models/Media', () => ({ Media: jest.fn() }))

import { POST } from '@/app/api/orders/route'
import { Notification } from '@/lib/models/Notifications'
import { Client } from '@/lib/models/Client'
import { User } from '@/lib/models/User'
import { Order } from '@/lib/models/Order'
import { Sitting } from '@/lib/models/Sitting'
import { Media } from '@/lib/models/Media'

const STAFF = '507f1f77bcf86cd799439011'

// Uses the real Pusher library with no PUSHER_SECRET, as on the live site.
it('creates the whole order when Pusher is not configured', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {})
  const saveSitting = jest.fn()
  const saveMedia = jest.fn()
  ;(Client.findOne as jest.Mock).mockResolvedValue({ _id: 'c1' })
  ;(Order as unknown as jest.Mock).mockImplementation(() => ({ orderId: 'O1', save: jest.fn() }))
  ;(Sitting as unknown as jest.Mock).mockImplementation(() => ({ sittingId: 'S1', save: saveSitting }))
  ;(Media as unknown as jest.Mock).mockImplementation(() => ({ mediaId: 'M1', save: saveMedia }))
  ;(Notification.create as jest.Mock).mockImplementation(async (n) => ({ _id: 'n1', ...n }))
  ;(User.find as jest.Mock).mockReturnValue({ lean: async () => [{ _id: STAFF, firstName: 'A', lastName: 'B', roles: ['admin'] }] })

  const res = await POST(new Request('http://localhost', {
    method: 'POST',
    body: JSON.stringify({
      phone: '0771234567', name: 'New Client', total: 100,
      items: [{ sitting: { amount: '50', photographer: STAFF } }, { media: { amount: '50', editor: STAFF } }],
    }),
  }))

  expect(await res.json()).toMatchObject({ success: true, orderId: 'O1' })
  expect(res.status).toBe(201)
  expect(saveSitting).toHaveBeenCalled()
  expect(saveMedia).toHaveBeenCalled()
  expect(Notification.create).toHaveBeenCalledTimes(3)
  // The Pusher failure really happened and was only logged.
  expect(String(log.mock.calls[0][1])).toContain('"key" argument')
})

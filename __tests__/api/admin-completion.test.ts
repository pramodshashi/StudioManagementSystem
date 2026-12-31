/** @jest-environment node */
jest.mock('@/lib/db', () => ({ connectDB: jest.fn() }))
jest.mock('@/lib/pusher', () => ({ pusherServer: { trigger: jest.fn() } }))
jest.mock('@/lib/models/Sitting', () => ({ Sitting: { findOne: jest.fn(), findOneAndUpdate: jest.fn(), updateOne: jest.fn(), find: jest.fn() } }))
jest.mock('@/lib/models/Framing', () => ({ Framing: { findOneAndUpdate: jest.fn(), find: jest.fn() } }))
jest.mock('@/lib/models/Media', () => ({ Media: { find: jest.fn() } }))
jest.mock('@/lib/models/ExtraCopy', () => ({ ExtraCopy: { find: jest.fn() } }))
jest.mock('@/lib/models/Order', () => ({ Order: { findOne: jest.fn(), findOneAndUpdate: jest.fn() } }))
jest.mock('@/lib/models/User', () => ({ User: {} }))
jest.mock('@/lib/models/Notifications', () => ({ Notification: {} }))
jest.mock('@/lib/rbac/serverGuard', () => ({ requireRole: jest.fn() }))

import { PUT as putItem } from '@/app/api/orders/items/[itemType]/[itemId]/route'
import { PUT as putSitting } from '@/app/api/sittings/[sittingId]/route'
import { POST as savePath } from '@/app/api/photographer/save-storage-path/route'
import { Sitting } from '@/lib/models/Sitting'
import { Framing } from '@/lib/models/Framing'
import { Media } from '@/lib/models/Media'
import { ExtraCopy } from '@/lib/models/ExtraCopy'
import { Order } from '@/lib/models/Order'
import { requireRole } from '@/lib/rbac/serverGuard'
import { isOrderReadyToComplete } from '@/lib/order-item-status'

const mockSitting = Sitting as unknown as Record<string, jest.Mock>
const mockFraming = Framing as unknown as Record<string, jest.Mock>
const mockOrder = Order as unknown as Record<string, jest.Mock>
const mockRequireRole = requireRole as jest.Mock

const req = (body: unknown) => new Request('http://localhost', { method: 'POST', body: JSON.stringify(body) })
const lean = (value: unknown) => ({ lean: async () => value })
const as = (...roles: string[]) => mockRequireRole.mockResolvedValue({ ok: true, session: { sub: 'me', roles } })

beforeEach(() => jest.resetAllMocks())

describe('completing work as an admin', () => {
  it('completes a framing item and then the order', async () => {
    as('admin')
    mockFraming.findOneAndUpdate.mockResolvedValue({ orderId: 'O1', status: 'completed', priority: 'normal' })
    mockSitting.find.mockReturnValue(lean([{ status: 'cancelled' }]))
    ;(Media.find as jest.Mock).mockReturnValue(lean([]))
    ;(ExtraCopy.find as jest.Mock).mockReturnValue(lean([]))
    mockFraming.find.mockReturnValue(lean([{ status: 'completed' }]))
    mockOrder.findOne.mockResolvedValue({ status: 'pending' })

    const res = await putItem(req({ status: 'completed' }), { params: Promise.resolve({ itemType: 'framings', itemId: 'F1' }) })
    expect(res.status).toBe(200)
    expect(mockOrder.findOneAndUpdate).toHaveBeenCalledWith({ orderId: 'O1' }, expect.objectContaining({ status: 'completed' }))
  })

  it('refuses a direct status change without an office role', async () => {
    mockRequireRole.mockResolvedValue({ ok: false, response: new Response(null, { status: 403 }) })
    const res = await putItem(req({ status: 'completed' }), { params: Promise.resolve({ itemType: 'framings', itemId: 'F1' }) })
    expect(res.status).toBe(403)
    expect(mockFraming.findOneAndUpdate).not.toHaveBeenCalled()
  })

  it('saves a sitting whose editor is unchanged without also removing the editor', async () => {
    mockSitting.findOne.mockReturnValue(lean({ editor: 'e1' }))
    mockSitting.findOneAndUpdate.mockResolvedValue({})
    await putSitting(req({ editor: 'e1', status: 'completed' }) as never, { params: Promise.resolve({ sittingId: 'S1' }) } as never)
    expect(mockSitting.findOneAndUpdate.mock.calls[0][1]).toEqual({ $set: { editor: 'e1', status: 'completed' } })
  })

  it('lets admins save the path on any sitting but photographers only on their own', async () => {
    mockSitting.findOne.mockResolvedValue(null)
    as('admin', 'photographer')
    await savePath(req({ sittingId: 'S1', storagePath: 'x' }) as never)
    as('photographer')
    await savePath(req({ sittingId: 'S1', storagePath: 'x' }) as never)
    expect(mockSitting.findOne.mock.calls.map((c) => c[0])).toEqual([{ sittingId: 'S1' }, { sittingId: 'S1', photographer: 'me' }])
  })

  it('ignores cancelled items but needs at least one completed', () => {
    expect(isOrderReadyToComplete([{ status: 'completed' }, { status: 'cancelled' }])).toBe(true)
    expect(isOrderReadyToComplete([{ status: 'completed' }, { status: 'pending' }])).toBe(false)
    expect(isOrderReadyToComplete([{ status: 'cancelled' }])).toBe(false)
  })
})

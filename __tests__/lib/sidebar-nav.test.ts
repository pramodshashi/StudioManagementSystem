import { getSidebarItems } from '@/lib/sidebar-nav'

const items = [
  { title: 'Dashboard', href: '/admin', roles: ['admin'] },
  { title: 'Orders', href: '/admin/orders', roles: ['admin'] },
  { title: 'Dashboard', href: '/receptionist', roles: ['receptionist'] },
  { title: 'Orders', href: '/receptionist/orders', roles: ['receptionist'] },
  { title: 'Dashboard', href: '/editor', roles: ['editor'] },
  { title: 'Editing Queue', href: '/editor/editing-queue', roles: ['editor'] },
]
const summary = (roles: string[]) => getSidebarItems(items, roles).map((i) => `${i.title} ${i.href}`)

describe('getSidebarItems', () => {
  it('leaves a single-role menu unchanged', () => {
    expect(summary(['receptionist'])).toEqual(['Dashboard /receptionist', 'Orders /receptionist/orders'])
  })

  it('lists shared pages once and labels each dashboard for several roles', () => {
    expect(summary(['receptionist', 'editor', 'admin'])).toEqual([
      'Admin Dashboard /admin',
      'Orders /admin/orders',
      'Receptionist Dashboard /receptionist',
      'Editor Dashboard /editor',
      'Editing Queue /editor/editing-queue',
    ])
  })
})

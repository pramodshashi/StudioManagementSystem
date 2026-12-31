import { getSidebarItems } from '@/lib/sidebar-nav'

const items = [
  { title: 'Dashboard', href: '/dashboard', roles: ['admin', 'receptionist', 'editor'] },
  { title: 'Orders', href: '/admin/orders', roles: ['admin'] },
  { title: 'Orders', href: '/receptionist/orders', roles: ['receptionist'] },
  { title: 'Editing Queue', href: '/editor/editing-queue', roles: ['editor'] },
]
const summary = (roles: string[]) => getSidebarItems(items, roles).map((i) => `${i.title} ${i.href}`)

describe('getSidebarItems', () => {
  it('shows only the pages of a single role', () => {
    expect(summary(['receptionist'])).toEqual(['Dashboard /dashboard', 'Orders /receptionist/orders'])
  })

  it('lists the dashboard and shared pages once for several roles', () => {
    expect(summary(['receptionist', 'editor', 'admin'])).toEqual([
      'Dashboard /dashboard',
      'Orders /admin/orders',
      'Editing Queue /editor/editing-queue',
    ])
  })
})

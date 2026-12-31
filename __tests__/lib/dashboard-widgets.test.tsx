import { renderToStaticMarkup } from 'react-dom/server'
import { DashboardWidgets } from '@/components/dashboard/dashboard-widgets'
import { getRedirectPathForRoles } from '@/lib/auth'

jest.mock('jose', () => ({ jwtVerify: jest.fn() }))
jest.mock('@/components/dashboard/admin-widgets', () => ({ AdminWidgets: () => '[admin]' }))
jest.mock('@/components/dashboard/receptionist-widgets', () => ({
  ReceptionistWidgets: ({ showRevenue }: { showRevenue: boolean }) => `[receptionist revenue=${showRevenue}]`,
}))
jest.mock('@/components/dashboard/photographer-widgets', () => ({ PhotographerWidgets: () => '[photographer]' }))
jest.mock('@/components/dashboard/editor-widgets', () => ({ EditorWidgets: () => '[editor]' }))

const shown = (roles: string[]) =>
  renderToStaticMarkup(<DashboardWidgets roles={roles} />).match(/\[[^\]]+\]/g) ?? []

describe('DashboardWidgets', () => {
  it('shows only the widgets of the roles the user has', () => {
    expect(shown(['photographer'])).toEqual(['[photographer]'])
    expect(shown(['photographer', 'admin'])).toEqual(['[admin]', '[photographer]'])
    expect(shown([])).toEqual([])
  })

  it('shows revenue once when the user is both admin and receptionist', () => {
    expect(shown(['receptionist'])).toEqual(['[receptionist revenue=true]'])
    expect(shown(['admin', 'receptionist'])).toEqual(['[admin]', '[receptionist revenue=false]'])
  })

  it('sends every role to the same dashboard after login', () => {
    for (const role of ['admin', 'receptionist', 'photographer', 'editor']) {
      expect(getRedirectPathForRoles([role])).toBe('/dashboard')
    }
  })
})

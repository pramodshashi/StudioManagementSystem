import type { ReactNode } from 'react'
import { AdminWidgets } from './admin-widgets'
import { ReceptionistWidgets } from './receptionist-widgets'
import { PhotographerWidgets } from './photographer-widgets'
import { EditorWidgets } from './editor-widgets'

/** The one dashboard: shows the widgets of every role the user has. */
export function DashboardWidgets({ roles }: { roles: string[] }) {
  const isAdmin = roles.includes('admin')
  const groups: { role: string; title: string; widgets: ReactNode }[] = [
    { role: 'admin', title: 'Studio Overview', widgets: <AdminWidgets /> },
    { role: 'receptionist', title: 'Front Desk', widgets: <ReceptionistWidgets showRevenue={!isAdmin} /> },
    { role: 'photographer', title: 'My Photography', widgets: <PhotographerWidgets /> },
    { role: 'editor', title: 'My Editing', widgets: <EditorWidgets /> },
  ]
  const visible = groups.filter((group) => roles.includes(group.role))

  if (visible.length === 0) {
    return <p className="text-sm text-gray-600">No role is assigned to your account yet. Contact an administrator.</p>
  }

  return (
    <div className="space-y-10 min-w-0">
      {visible.map((group) => (
        <section key={group.role} aria-label={group.title}>
          {visible.length > 1 && <h2 className="mb-4 text-lg font-bold text-gray-900">{group.title}</h2>}
          {group.widgets}
        </section>
      ))}
    </div>
  )
}

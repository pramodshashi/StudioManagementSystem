import { DashboardWidgets } from '@/components/dashboard/dashboard-widgets'
import { requireAuth } from '@/lib/rbac/server-guard'

export default async function DashboardPage() {
  // Current roles from the database, so added or removed roles apply without logging in again.
  const auth = await requireAuth()
  // The pages layout shows the "session expired" view when signed out.
  if (!auth.ok) return null

  return <DashboardWidgets roles={auth.session.roles} />
}

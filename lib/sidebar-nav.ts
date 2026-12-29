type NavItemLike = { title: string; href: string; roles: string[] }

const DASHBOARD = 'Dashboard'

/**
 * Menu items for a user's combined roles, without repeats.
 * Pages shared between roles (same title) are listed once, using the first match in `items`.
 * Each role's dashboard is different, so all are kept and labelled by role when there are several.
 */
export function getSidebarItems<T extends NavItemLike>(items: T[], roles: string[]): T[] {
  const allowed = items.filter((item) => item.roles.some((role) => roles.includes(role)))
  const hasSeveralDashboards = allowed.filter((item) => item.title === DASHBOARD).length > 1
  const seen = new Set<string>()

  return allowed.flatMap((item) => {
    if (item.title === DASHBOARD) {
      if (!hasSeveralDashboards) return [item]
      const role = item.roles[0]
      return [{ ...item, title: `${role.charAt(0).toUpperCase()}${role.slice(1)} ${DASHBOARD}` }]
    }
    if (seen.has(item.title)) return []
    seen.add(item.title)
    return [item]
  })
}

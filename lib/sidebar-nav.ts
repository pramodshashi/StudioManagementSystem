type NavItemLike = { title: string; href: string; roles: string[] }

/**
 * Menu items for a user's combined roles, without repeats.
 * Pages shared between roles (same title) are listed once, using the first match in `items`.
 */
export function getSidebarItems<T extends NavItemLike>(items: T[], roles: string[]): T[] {
  const seen = new Set<string>()

  return items.filter((item) => {
    if (seen.has(item.title) || !item.roles.some((role) => roles.includes(role))) return false
    seen.add(item.title)
    return true
  })
}

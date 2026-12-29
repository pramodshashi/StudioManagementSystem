import { Permission } from './permissions'
import { ROLE_PERMISSIONS, UserRole } from './roles'

export function normalizeRole(role: unknown): UserRole | null {
  if (typeof role !== 'string') return null
  const normalized = role.trim().toLowerCase()
  return (Object.values(UserRole) as string[]).includes(normalized)
    ? (normalized as UserRole)
    : null
}

/** Supports both the new roles[] field and legacy role field. */
export function normalizeRoles(roles: unknown, legacyRole?: unknown): UserRole[] {
  const candidates = Array.isArray(roles) ? [...roles] : roles ? [roles] : []
  if (candidates.length === 0 && legacyRole) candidates.push(legacyRole)
  return [...new Set(candidates.map(normalizeRole).filter((role): role is UserRole => role !== null))]
}

/** MongoDB filter for users holding any of the given roles, including legacy single-role users. */
export function usersWithRoleFilter(...wanted: string[]) {
  const match = { $in: wanted }
  return {
    $or: [
      { roles: match },
      { role: match, roles: { $exists: false } },
      { role: match, roles: { $size: 0 } },
    ],
  }
}

export function getPermissionsForRoles(roles: unknown, legacyRole?: unknown): Permission[] {
  const normalized = normalizeRoles(roles, legacyRole)
  return [...new Set(normalized.flatMap((role) => ROLE_PERMISSIONS[role] ?? []))]
}

export function getPermissionsForRole(role: unknown): Permission[] {
  return getPermissionsForRoles([], role)
}

export function hasPermission(roles: unknown, permission: Permission, legacyRole?: unknown): boolean {
  return Boolean(permission) && getPermissionsForRoles(roles, legacyRole).includes(permission)
}

export function hasAnyPermission(roles: unknown, permissions: Permission[], legacyRole?: unknown): boolean {
  const granted = getPermissionsForRoles(roles, legacyRole)
  return permissions.some((permission) => granted.includes(permission))
}

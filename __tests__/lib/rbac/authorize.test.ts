import { getPermissionsForRoles, hasPermission, normalizeRoles, usersWithRoleFilter } from '@/lib/rbac/authorize'
import { Permission } from '@/lib/rbac/permissions'
import { isRoleAuthorizedForPath } from '@/lib/role-guard'

describe('multi-role authorization', () => {
  it('normalizes legacy single-role users', () => {
    expect(normalizeRoles(undefined, 'photographer')).toEqual(['photographer'])
  })

  it('combines permissions from all assigned roles', () => {
    const permissions = getPermissionsForRoles(['receptionist', 'admin'])
    expect(permissions).toContain(Permission.CREATE_USER)
    expect(permissions).toContain(Permission.CREATE_CLIENT)
    expect(hasPermission(['receptionist', 'admin'], Permission.CREATE_USER)).toBe(true)
  })

  it('allows a user to open each assigned role area', () => {
    expect(isRoleAuthorizedForPath({ pathname: '/editor/editing-queue', roles: ['editor', 'photographer'] })).toBe(true)
    expect(isRoleAuthorizedForPath({ pathname: '/photographer/my-sittings', roles: ['editor', 'photographer'] })).toBe(true)
    expect(isRoleAuthorizedForPath({ pathname: '/admin/user-management', roles: ['editor', 'photographer'] })).toBe(false)
  })

  it('keeps admin superuser access', () => {
    expect(isRoleAuthorizedForPath({ pathname: '/editor/editing-queue', roles: ['admin'] })).toBe(true)
  })

  it('finds users by any assigned role, using the legacy role only when roles is missing or empty', () => {
    expect(usersWithRoleFilter('admin', 'receptionist')).toEqual({
      $or: [
        { roles: { $in: ['admin', 'receptionist'] } },
        { role: { $in: ['admin', 'receptionist'] }, roles: { $exists: false } },
        { role: { $in: ['admin', 'receptionist'] }, roles: { $size: 0 } },
      ],
    })
  })
})

import { jwtVerify } from 'jose'
import { normalizeRoles } from '@/lib/rbac/authorize'
import type { UserRole } from '@/lib/rbac/roles'

export const AUTH_COOKIE_NAME = 'auth_token'

export type AuthTokenPayload = {
  sub: string
  email?: string
  roles: UserRole[]
  /** Legacy claim retained while older clients/integrations are phased out. */
  role?: UserRole | null
  iat?: number
  exp?: number
}

export function getRedirectPathForRoles(roles: unknown, legacyRole?: unknown): string {
  const normalized = normalizeRoles(roles, legacyRole)
  // A deterministic landing page only; this does not limit the other assigned roles.
  if (normalized.some((role) => role === 'admin')) return '/admin'
  if (normalized.some((role) => role === 'receptionist')) return '/receptionist'
  if (normalized.some((role) => role === 'photographer')) return '/photographer'
  if (normalized.some((role) => role === 'editor')) return '/editor'
  return '/'
}

export function getRedirectPathForRole(role: unknown): string {
  return getRedirectPathForRoles([], role)
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload | null> {
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) return null

  try {
    const key = new TextEncoder().encode(jwtSecret)
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    const sub = typeof payload.sub === 'string' ? payload.sub : null
    if (!sub) return null

    const legacyRole = typeof payload.role === 'string' ? payload.role : null
    const roles = normalizeRoles(payload.roles, legacyRole)
    const email = typeof payload.email === 'string' ? payload.email : undefined

    return {
      sub,
      email,
      roles,
      role: roles[0] ?? null,
      iat: typeof payload.iat === 'number' ? payload.iat : undefined,
      exp: typeof payload.exp === 'number' ? payload.exp : undefined,
    }
  } catch {
    return null
  }
}

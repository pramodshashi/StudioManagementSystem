import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

import { AUTH_COOKIE_NAME, type AuthTokenPayload, verifyAuthToken } from '@/lib/auth'
import { Permission } from './permissions'
import { hasPermission, hasAnyPermission, normalizeRoles } from './authorize'
import { connectDB } from '@/lib/db'
import { User } from '@/lib/models/User'

type GuardOk = { ok: true; session: AuthTokenPayload }
type GuardFail = { ok: false; response: NextResponse }

export async function getAuthSessionFromCookies(): Promise<AuthTokenPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  return token ? await verifyAuthToken(token) : null
}

async function getCurrentSession(): Promise<AuthTokenPayload | null> {
  const tokenSession = await getAuthSessionFromCookies()
  if (!tokenSession) return null

  // Read current assignments so removing a role takes effect without waiting for JWT expiry.
  await connectDB()
  const user = await User.findById(tokenSession.sub).select('roles role email').lean()
  if (!user) return null
  const roles = normalizeRoles(user.roles, user.role)
  return { ...tokenSession, email: user.email ?? tokenSession.email, roles, role: roles[0] ?? null }
}

export async function requireAuth(): Promise<GuardOk | GuardFail> {
  const session = await getCurrentSession()
  if (!session) {
    return { ok: false, response: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) }
  }
  return { ok: true, session }
}

export async function requirePermission(permission: Permission): Promise<GuardOk | GuardFail> {
  const auth = await requireAuth()
  if (!auth.ok) return auth
  if (!hasPermission(auth.session.roles, permission)) {
    return { ok: false, response: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) }
  }
  return auth
}

export async function requireAnyPermission(permissions: Permission[]): Promise<GuardOk | GuardFail> {
  const auth = await requireAuth()
  if (!auth.ok) return auth
  if (!hasAnyPermission(auth.session.roles, permissions)) {
    return { ok: false, response: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) }
  }
  return auth
}

export async function requireRole(allowedRoles: string | string[]): Promise<GuardOk | GuardFail> {
  const auth = await requireAuth()
  if (!auth.ok) return auth
  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]
  if (!auth.session.roles.some((role) => role === 'admin' || allowed.includes(role))) {
    return { ok: false, response: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) }
  }
  return auth
}

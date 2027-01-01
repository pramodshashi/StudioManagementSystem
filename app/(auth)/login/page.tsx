import LoginForm from '@/components/login-form'
import { STUDIO_NAME } from '@/lib/brand'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { Suspense } from 'react'
import { AUTH_COOKIE_NAME, getRedirectPathForRoles, verifyAuthToken } from '@/lib/auth'

export default async function Login() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  const session = token ? await verifyAuthToken(token) : null
  if (session) {
    redirect(getRedirectPathForRoles(session.roles, session.role))
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0f1729]">
      {/* Background photo, tinted so the text on top stays readable */}
      <Image src="/assets/login-background.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[#0f1729]/70" aria-hidden />

      {/* Main content */}
      <div className="relative flex items-center justify-center min-h-screen py-10">
        <div className="w-full max-w-md px-4">
          {/* Logo and branding */}
          <div className="text-center mb-8">
            <h1 className="mb-4">
              <Image src="/assets/logo.jpg" alt={STUDIO_NAME} width={176} height={176} priority className="mx-auto rounded-2xl shadow-lg" />
            </h1>
            <p className="text-base text-gray-100">Studio Management System</p>
          </div>

          {/* Login card */}
          <div className="bg-white rounded-xl shadow-[0px_8px_10px_-6px_rgba(0,0,0,0.1),0px_20px_25px_-5px_rgba(0,0,0,0.1)] border border-[rgba(229,231,235,0.5)] p-8">
            {/* Header */}
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-[#0f1729] tracking-[-0.5px] mb-2">Welcome Back</h2>
              <p className="text-sm text-[#6b7280]">Sign in to your account to continue</p>
            </div>

            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-sm text-gray-100">© 2026 {STUDIO_NAME}. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

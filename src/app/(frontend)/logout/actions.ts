'use server'

import config from '@payload-config'
import { logout } from '@payloadcms/next/auth'
import { redirect } from 'next/navigation'

import { LOGIN_PATH } from '@/lib/auth-redirect'

/** Ends the Payload session (clears the httpOnly cookie) and returns to /login. No input → nothing to validate. */
export async function logoutAction(): Promise<void> {
  await logout({ config })
  redirect(LOGIN_PATH)
}

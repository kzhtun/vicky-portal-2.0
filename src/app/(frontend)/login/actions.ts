'use server'

import config from '@payload-config'
import { login } from '@payloadcms/next/auth'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { postLoginPath } from '@/lib/auth-redirect'

const LoginInput = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Enter your email.').pipe(z.email('Enter a valid email.')),
  password: z.string().min(1, 'Enter your password.').max(256),
  next: z.string().max(512).optional(),
})

export type LoginState = {
  /** Form-level message (wrong password, locked account…). */
  error?: string
  fieldErrors?: { email?: string; password?: string }
  /** Echoed back so the email field keeps its value after an error. */
  email?: string
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginInput.safeParse({
    email: formData.get('email') ?? '',
    password: formData.get('password') ?? '',
    next: formData.get('next') || undefined,
  })
  const email = String(formData.get('email') ?? '')

  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors
    return { email, fieldErrors: { email: errors.email?.[0], password: errors.password?.[0] } }
  }

  let destination: string
  try {
    // Payload checks the password, counts failed attempts (locks after 5 for 10 min)
    // and sets the httpOnly `payload-token` cookie.
    const result = await login({
      collection: 'users',
      config,
      email: parsed.data.email,
      password: parsed.data.password,
    })
    destination = postLoginPath(result.user, parsed.data.next)
  } catch (err) {
    const name = err instanceof Error ? err.name : ''
    if (name === 'LockedAuth') {
      return { email, error: 'Too many attempts. Your account is locked for 10 minutes — try again later.' }
    }
    if (name === 'AuthenticationError') {
      return { email, error: 'Email or password is incorrect.' }
    }
    console.error('[login] unexpected error', err)
    return { email, error: 'Something went wrong. Please try again.' }
  }

  // redirect() throws, so it must stay outside the try/catch.
  redirect(destination)
}

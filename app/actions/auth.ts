import { httpClient } from '@/lib/api/http'
import type { User } from '@/lib/types/user'

// These mirror the ezdu-api contract (src/Framework/DTOs/Auth). The API serialises
// with a camelCase policy and no string-enum converter, so `status` arrives as a
// number, not a name.
const LOGIN_STATUS_SUCCESS = 0
const LOGIN_STATUS_EMAIL_VERIFICATION_REQUIRED = 1

/** `UserAuthDto` — returned inside a successful login/google-login response. */
type ApiUserAuth = {
  id: string
  username: string
  name: string
  email: string
  token: string
  refreshToken: string
}

/** `LoginResultDto` — the body of POST /api/auth/login. */
type ApiLoginResult = {
  status: number
  auth: ApiUserAuth | null
  pending: { email: string; name: string } | null
}

/** `UserDto` — the body of GET /api/auth. */
type ApiUser = {
  id: string
  userName: string
  email: string
  emailConfirmed: boolean
  name: string
  createdAt: string
}

// The API models none of the IELTS-specific profile fields, so they keep the
// defaults the UI already expects until a profile endpoint provides them.
const USER_DEFAULTS = {
  avatarUrl: '',
  targetBand: 7,
  currentBand: { overall: 0, listening: 0, reading: 0, writing: 0, speaking: 0 },
  totalStudyHours: 0,
  plan: 'free' as const,
}

function mapAuthUser(u: ApiUserAuth): User {
  return {
    ...USER_DEFAULTS,
    id: String(u.id),
    name: u.name,
    email: u.email,
    joinedAt: '',
    // A successful login is only issued once the address is confirmed; an
    // unverified account comes back as EmailVerificationRequired instead.
    isEmailVerified: true,
  }
}

function mapApiUser(u: ApiUser): User {
  return {
    ...USER_DEFAULTS,
    id: String(u.id),
    name: u.name,
    email: u.email,
    joinedAt: u.createdAt,
    isEmailVerified: u.emailConfirmed,
  }
}

/** The response interceptor in lib/api/http.ts attaches the HTTP status. */
function statusOf(err: unknown): number | undefined {
  return (err as { status?: number })?.status
}

export async function loginAction(
  email: string,
  password: string
): Promise<
  | { ok: true; user: User }
  | { ok: false; error: string; requiresVerification?: true; email?: string }
> {
  try {
    // The API's LoginDto requires `username`; it accepts the email address as the
    // value. Posting `email` fails model validation with a 400 before the
    // credentials are ever checked.
    const { data } = await httpClient.post<ApiLoginResult>('/api/auth/login', {
      username: email,
      password,
    })

    if (data.status === LOGIN_STATUS_EMAIL_VERIFICATION_REQUIRED) {
      return {
        ok: false,
        error: 'Email address is not verified.',
        requiresVerification: true,
        email: data.pending?.email ?? email,
      }
    }

    if (data.status !== LOGIN_STATUS_SUCCESS || !data.auth) {
      return { ok: false, error: 'Invalid email or password.' }
    }

    // The access token is delivered as an HttpOnly `token` cookie by the API, so
    // there is nothing to persist here — `withCredentials` carries it from now on.
    return { ok: true, user: mapAuthUser(data.auth) }
  } catch (err) {
    if (statusOf(err) === 401) {
      return { ok: false, error: 'Invalid email or password.' }
    }
    if (statusOf(err) === 429) {
      return { ok: false, error: 'Too many attempts. Please wait a moment and try again.' }
    }
    return { ok: false, error: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

export async function googleAuthAction(
  idToken: string
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  try {
    const { data } = await httpClient.post<ApiLoginResult>('/api/auth/google-login', { idToken })
    if (data.status !== LOGIN_STATUS_SUCCESS || !data.auth) {
      return { ok: false, error: 'Google sign-in failed.' }
    }
    return { ok: true, user: mapAuthUser(data.auth) }
  } catch {
    return { ok: false, error: 'Google sign-in failed.' }
  }
}

export async function meAction(): Promise<{ ok: true; user: User } | { ok: false }> {
  try {
    const { data } = await httpClient.get<ApiUser>('/api/auth')
    if (!data?.id) return { ok: false }
    return { ok: true, user: mapApiUser(data) }
  } catch {
    return { ok: false }
  }
}

export async function logoutAction(): Promise<void> {
  try {
    // Note: the API exposes logout as GET, not POST.
    await httpClient.get('/api/auth/logout')
  } catch {
    // Ignore — session will expire naturally
  }
}

export async function refreshAction(): Promise<boolean> {
  try {
    await httpClient.post('/api/auth/refresh')
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// NOT YET MIGRATED to the ezdu-api contract.
//
// These were written against a different API and still target routes that do
// not exist on ezdu-api, so they fail regardless of input:
//
//   /api/auth/verify-email        -> actual: POST /api/auth/verify-otp-and-register
//   /api/auth/resend-verification -> actual: POST /api/auth/resend-otp-for-register
//   /api/auth/forgot-password     -> actual: POST /api/auth/send-otp
//   /api/auth/reset-password      -> actual: POST /api/auth/change-password
//
// /api/auth/register does exist, but returns ApiResponse2, not the
// `{ success, data: { token } }` envelope assumed below. Migrating these also
// means moving the UI from emailed-token links to the API's OTP flow, so they
// are left untouched rather than half-converted.
// ---------------------------------------------------------------------------

type LegacyAuthResponse = {
  success: boolean
  data?: { requiresEmailVerification?: boolean; token: { user: ApiUser } | null }
  message?: string
}

export async function registerAction(
  name: string,
  email: string,
  password: string
): Promise<
  | { ok: true; user: User }
  | { ok: true; requiresVerification: true; email: string }
  | { ok: false; error: string }
> {
  try {
    const { data } = await httpClient.post<LegacyAuthResponse>('/api/auth/register', { name, email, password })
    if (!data.success) {
      return { ok: false, error: data.message ?? 'Registration failed.' }
    }
    if (data.data?.requiresEmailVerification) {
      return { ok: true, requiresVerification: true, email }
    }
    if (!data.data?.token) {
      return { ok: false, error: data.message ?? 'Registration failed.' }
    }
    return { ok: true, user: mapApiUser(data.data.token.user) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

export async function verifyEmailAction(
  email: string,
  token: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const { data } = await httpClient.post<{ success: boolean; message?: string }>('/api/auth/verify-email', {
      email,
      token,
    })
    return { ok: data.success, message: data.message ?? 'Email verified successfully.' }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

export async function resendVerificationAction(email: string): Promise<{ ok: boolean; message: string }> {
  try {
    const { data } = await httpClient.post<{ success: boolean; message?: string }>('/api/auth/resend-verification', {
      email,
    })
    return { ok: true, message: data.message ?? 'If an account exists and is not verified, a verification email has been sent.' }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

export async function forgotPasswordAction(email: string): Promise<{ ok: boolean; message: string }> {
  try {
    const { data } = await httpClient.post<{ success: boolean; message?: string }>(
      '/api/auth/forgot-password',
      { email }
    )
    return { ok: true, message: data.message ?? 'If this email exists, a reset link has been sent.' }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

export async function resetPasswordAction(
  email: string,
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const { data } = await httpClient.post<{ success: boolean; message?: string }>(
      '/api/auth/reset-password',
      { email, token, newPassword, confirmPassword }
    )
    return { ok: true, message: data.message ?? 'Password reset successfully. You can now sign in.' }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Unable to connect to server.' }
  }
}

// Cookie configuration shared across Edge and Node.js
export const COOKIE_CONFIG = {
  accessToken: {
    name: 'auth-token',
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 60 * 60, // 1 hour
      path: '/'
    }
  },
  refreshToken: {
    name: 'refresh-token',
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    }
  }
}

// Lightweight JWT decoder for Edge Runtime (No signature verification)
// Downstream API routes MUST still verify the signature using jsonwebtoken.
export function decodeJWTLite(token: string) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    return null
  }
}

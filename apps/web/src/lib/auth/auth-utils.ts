import { NextRequest } from 'next/server'

// Dynamic imports for Node.js modules to avoid Edge Runtime issues
const getAuthModules = async () => {
  if (typeof window !== 'undefined') {
    throw new Error('Auth utilities are server-side only')
  }
  
  const [bcrypt, jwt, crypto] = await Promise.all([
    import('bcryptjs'),
    import('jsonwebtoken'),
    import('crypto')
  ])
  
  return { bcrypt, jwt, crypto }
}

// JWT Configuration
const JWT_CONFIG = {
  accessTokenExpiry: '1h' as const, // Extended from 15m to 1h for better UX
  refreshTokenExpiry: '7d' as const,
  algorithm: 'HS256' as const, // Use RS256 in production with private/public keys
  issuer: 'designos.com',
  audience: 'designos-app'
}

// Password hashing
export const hashPassword = async (password: string): Promise<string> => {
  const { bcrypt } = await getAuthModules()
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const { bcrypt } = await getAuthModules()
  return await bcrypt.compare(password, hash)
}

// JWT token generation
export const generateAccessToken = async (userId: string, email: string): Promise<string> => {
  const { jwt } = await getAuthModules()
  
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not set')
  }
  
  const payload = {
    user_id: userId, // Changed from userId to user_id to match middleware
    email,
    type: 'access',
    iat: Math.floor(Date.now() / 1000)
  }

  const options = {
    expiresIn: JWT_CONFIG.accessTokenExpiry,
    issuer: JWT_CONFIG.issuer,
    audience: JWT_CONFIG.audience,
    algorithm: JWT_CONFIG.algorithm
  }

  return jwt.sign(payload, process.env.JWT_SECRET!, options)
}

export const generateRefreshToken = async (userId: string): Promise<string> => {
  const { jwt } = await getAuthModules()
  
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET environment variable is not set')
  }
  
  const payload = {
    user_id: userId, // Changed from userId to user_id to match middleware
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000)
  }

  const options = {
    expiresIn: JWT_CONFIG.refreshTokenExpiry,
    issuer: JWT_CONFIG.issuer,
    audience: JWT_CONFIG.audience,
    algorithm: JWT_CONFIG.algorithm
  }

  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, options)
}

// JWT token validation
export const validateAccessToken = async (token: string): Promise<any> => {
  try {
    const { jwt } = await getAuthModules()
    return jwt.verify(token, process.env.JWT_SECRET!, {
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      algorithms: [JWT_CONFIG.algorithm]
    })
  } catch (error) {
    throw new Error('Invalid access token')
  }
}

export const validateRefreshToken = async (token: string): Promise<any> => {
  try {
    const { jwt } = await getAuthModules()
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      algorithms: [JWT_CONFIG.algorithm]
    })
  } catch (error) {
    throw new Error('Invalid refresh token')
  }
}

// Token generation for email verification and password reset
export const generateEmailToken = async (): Promise<string> => {
  const { crypto } = await getAuthModules()
  return crypto.randomBytes(32).toString('hex')
}

export const generateSecureToken = async (length: number = 32): Promise<string> => {
  const { crypto } = await getAuthModules()
  return crypto.randomBytes(length).toString('hex')
}

// Device fingerprinting
export const generateDeviceFingerprint = async (userAgent: string, ip: string): Promise<string> => {
  const { crypto } = await getAuthModules()
  const fingerprint = crypto.createHash('sha256')
    .update(`${userAgent}-${ip}-${Date.now()}`)
    .digest('hex')
  return fingerprint.substring(0, 32)
}

// OAuth state generation
export const generateOAuthState = async (): Promise<string> => {
  const { crypto } = await getAuthModules()
  return crypto.randomBytes(16).toString('hex')
}

// PKCE (Proof Key for Code Exchange) generation
export const generatePKCE = async () => {
  const { crypto } = await getAuthModules()
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256')
    .update(codeVerifier)
    .digest('base64url')
  
  return { codeVerifier, codeChallenge }
}

// Rate limiting for authentication attempts
const loginAttempts = new Map<string, { count: number; resetTime: number }>()

export const checkRateLimit = (identifier: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000): { allowed: boolean; remaining: number; resetTime: number } => {
  const now = Date.now()
  const record = loginAttempts.get(identifier)

  if (!record || now > record.resetTime) {
    loginAttempts.set(identifier, { count: 1, resetTime: now + windowMs })
    return { allowed: true, remaining: maxAttempts - 1, resetTime: now + windowMs }
  }

  if (record.count >= maxAttempts) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime }
  }

  record.count++
  return { allowed: true, remaining: maxAttempts - record.count, resetTime: record.resetTime }
}

// Get client IP address for rate limiting
export const getClientIP = (req: NextRequest): string => {
  // Try to get IP from various headers
  const forwardedFor = req.headers.get('x-forwarded-for')
  const realIP = req.headers.get('x-real-ip')
  const cfConnectingIP = req.headers.get('cf-connecting-ip') // Cloudflare
  const xClientIP = req.headers.get('x-client-ip')
  
  return forwardedFor?.split(',')[0]?.trim() || 
         realIP || 
         cfConnectingIP ||
         xClientIP ||
         'unknown'
}

// Alias for checkRateLimit to maintain compatibility
export const checkAuthRateLimit = checkRateLimit

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Password strength validation
export const validatePasswordStrength = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }

  if (password.length > 128) {
    errors.push('Password must be less than 128 characters long')
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number')
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Token hashing for database storage
export const hashToken = async (token: string): Promise<string> => {
  const { crypto } = await getAuthModules()
  return crypto.createHash('sha256').update(token).digest('hex')
}

// Password reset utilities
export const generatePasswordResetToken = async (): Promise<string> => {
  const { crypto } = await getAuthModules()
  return crypto.randomBytes(32).toString('hex')
}

export const generatePasswordResetExpires = (): Date => {
  return new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
}

export const isValidPasswordResetToken = (token: string, expires: Date): boolean => {
  return Boolean(token && expires > new Date())
}

// Encryption for sensitive data (2FA secrets, etc.)
const ENCRYPTION_KEY = process.env.JWT_SECRET?.substring(0, 32) || 'designos-fallback-encryption-key-32'

export const encrypt = async (text: string): Promise<string> => {
  const { crypto } = await getAuthModules()
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
  let encrypted = cipher.update(text)
  encrypted = Buffer.concat([encrypted, cipher.final()])
  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

export const decrypt = async (text: string): Promise<string> => {
  const { crypto } = await getAuthModules()
  const textParts = text.split(':')
  const iv = Buffer.from(textParts.shift()!, 'hex')
  const encryptedText = Buffer.from(textParts.join(':'), 'hex')
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
  let decrypted = decipher.update(encryptedText)
  decrypted = Buffer.concat([decrypted, decipher.final()])
  return decrypted.toString()
}

// Cookie configuration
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

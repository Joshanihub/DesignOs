import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { SignOptions, Algorithm } from 'jsonwebtoken'
import * as crypto from 'crypto'
import { NextRequest } from 'next/server'

// JWT Configuration
const JWT_CONFIG = {
  accessTokenExpiry: '1h' as const, // Extended from 15m to 1h for better UX
  refreshTokenExpiry: '7d' as const,
  algorithm: 'HS256' as Algorithm, // Use RS256 in production with private/public keys
  issuer: 'designos.com',
  audience: 'designos-app'
}

// Password hashing
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash)
}

// JWT token generation
export const generateAccessToken = (userId: string, email: string): string => {
  const payload = {
    user_id: userId, // Changed from userId to user_id to match middleware
    email,
    type: 'access',
    iat: Math.floor(Date.now() / 1000)
  }

  const options: SignOptions = {
    expiresIn: JWT_CONFIG.accessTokenExpiry,
    issuer: JWT_CONFIG.issuer,
    audience: JWT_CONFIG.audience,
    algorithm: JWT_CONFIG.algorithm as Algorithm
  }

  return jwt.sign(payload, process.env.JWT_SECRET!, options)
}

export const generateRefreshToken = (userId: string): string => {
  const payload = {
    user_id: userId, // Changed from userId to user_id to match middleware
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000)
  }

  const options: SignOptions = {
    expiresIn: JWT_CONFIG.refreshTokenExpiry,
    issuer: JWT_CONFIG.issuer,
    audience: JWT_CONFIG.audience,
    algorithm: JWT_CONFIG.algorithm as Algorithm
  }

  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, options)
}

// JWT token validation
export const validateAccessToken = (token: string): any => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!, {
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      algorithms: [JWT_CONFIG.algorithm as jwt.Algorithm]
    })
  } catch (error) {
    throw new Error('Invalid access token')
  }
}

export const validateRefreshToken = (token: string): any => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      algorithms: [JWT_CONFIG.algorithm as jwt.Algorithm]
    })
  } catch (error) {
    throw new Error('Invalid refresh token')
  }
}

// Token generation for email verification and password reset
export const generateEmailToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}

export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex')
}

// Device fingerprinting
export const generateDeviceFingerprint = (userAgent: string, ip: string): string => {
  const fingerprint = crypto.createHash('sha256')
    .update(`${userAgent}-${ip}-${Date.now()}`)
    .digest('hex')
  return fingerprint.substring(0, 32)
}

// OAuth state generation
export const generateOAuthState = (): string => {
  return crypto.randomBytes(16).toString('hex')
}

// PKCE (Proof Key for Code Exchange) generation
export const generatePKCE = () => {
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
export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex')
}

// Password reset utilities
export const generatePasswordResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}

export const generatePasswordResetExpires = (): Date => {
  return new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
}

export const isValidPasswordResetToken = (token: string, expires: Date): boolean => {
  return Boolean(token && expires > new Date())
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

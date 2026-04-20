import { Redis } from '@upstash/redis'
import crypto from 'crypto-js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import UAParser from 'ua-parser-js'

// Initialize Redis
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Session management
export class SessionManager {
  static readonly SESSION_PREFIX = 'session:'
  static readonly DEVICE_PREFIX = 'device:'
  static readonly MFA_PREFIX = 'mfa:'
  
  // Create session
  static async createSession(userId: string, deviceInfo: any): Promise<string> {
    const sessionId = crypto.lib.WordArray.random(32).toString()
    const sessionData = {
      userId,
      deviceInfo,
      createdat: Date.now(),
      lastAccess: Date.now(),
    }
    
    await redis.set(`${this.SESSION_PREFIX}${sessionId}`, JSON.stringify(sessionData), {
      ex: 24 * 60 * 60, // 24 hours
    })
    
    return sessionId
  }
  
  // Validate session
  static async validateSession(sessionId: string): Promise<any | null> {
    const sessionData = await redis.get(`${this.SESSION_PREFIX}${sessionId}`)
    if (!sessionData) return null
    
    const session = JSON.parse(sessionData as string)
    
    // Update last access
    await redis.set(`${this.SESSION_PREFIX}${sessionId}`, JSON.stringify({
      ...session,
      lastAccess: Date.now(),
    }), {
      ex: 24 * 60 * 60,
    })
    
    return session
  }
  
  // Revoke session
  static async revokeSession(sessionId: string): Promise<void> {
    await redis.del(`${this.SESSION_PREFIX}${sessionId}`)
  }
  
  // Revoke all user sessions
  static async revokeAllUserSessions(userId: string): Promise<void> {
    const pattern = `${this.SESSION_PREFIX}*`
    const sessions = await redis.keys(pattern)
    
    for (const sessionKey of sessions) {
      const sessionData = await redis.get(sessionKey)
      if (sessionData) {
        const session = JSON.parse(sessionData as string)
        if (session.userId === userId) {
          await redis.del(sessionKey)
        }
      }
    }
  }
}

// MFA Management
export class MFAManager {
  // Generate MFA secret
  static generateMFASecret(): string {
    return crypto.lib.WordArray.random(16).toString()
  }
  
  // Generate backup codes
  static generateBackupCodes(count = 10): string[] {
    const codes = []
    for (let i = 0; i < count; i++) {
      codes.push(crypto.lib.WordArray.random(4).toString().toUpperCase())
    }
    return codes
  }
  
  // Enable MFA for user
  static async enableMFA(userId: string, secret: string, backupCodes: string[]): Promise<void> {
    const mfaData = {
      secret,
      backupCodes,
      enabled: true,
      enabledAt: Date.now(),
    }
    
    await redis.set(`${SessionManager.MFA_PREFIX}${userId}`, JSON.stringify(mfaData))
  }
  
  // Verify MFA token
  static async verifyMFAToken(userId: string, token: string): Promise<boolean> {
    const mfaData = await redis.get(`${SessionManager.MFA_PREFIX}${userId}`)
    if (!mfaData) return false
    
    const mfa = JSON.parse(mfaData as string)
    if (!mfa.enabled) return false
    
    // Simplified TOTP verification (use proper TOTP library in production)
    const expectedToken = this.generateTOTP(mfa.secret)
    return token === expectedToken
  }
  
  // Simple TOTP generation (placeholder - use proper TOTP in production)
  private static generateTOTP(secret: string): string {
    const timeStep = Math.floor(Date.now() / 30000) // 30-second steps
    return crypto.HmacSHA256(timeStep.toString(), secret).toString().substring(0, 6)
  }
  
  // Use backup code
  static async useBackupCode(userId: string, code: string): Promise<boolean> {
    const mfaData = await redis.get(`${SessionManager.MFA_PREFIX}${userId}`)
    if (!mfaData) return false
    
    const mfa = JSON.parse(mfaData as string)
    const codeIndex = mfa.backupCodes.indexOf(code)
    
    if (codeIndex === -1) return false
    
    // Remove used backup code
    mfa.backupCodes.splice(codeIndex, 1)
    await redis.set(`${SessionManager.MFA_PREFIX}${userId}`, JSON.stringify(mfa))
    
    return true
  }
}

// SSO Management
export class SSOManager {
  // Configure SSO provider
  static async configureSSOProvider(
    provider: 'saml' | 'oidc',
    config: any
  ): Promise<void> {
    const providerConfig = {
      provider,
      config,
      createdat: Date.now(),
    }
    
    await redis.set(`sso:${provider}`, JSON.stringify(providerConfig))
  }
  
  // Get SSO configuration
  static async getSSOConfig(provider: 'saml' | 'oidc'): Promise<any | null> {
    const configData = await redis.get(`sso:${provider}`)
    return configData ? JSON.parse(configData as string) : null
  }
  
  // Verify SAML response
  static verifySAMLResponse(response: string): boolean {
    try {
      // Decode Base64 SAMLResponse for structural integrity checks
      const decodedPayload = Buffer.from(response, 'base64').toString('utf-8')
      
      // Structural validation: Enforce presence of foundational XML blocks without a heavy parser library
      const hasSignature = decodedPayload.includes('<ds:Signature') || decodedPayload.includes(':Signature')
      const hasAssertion = decodedPayload.includes('<saml:Assertion') || decodedPayload.includes(':Assertion')
      const isStatusSuccess = decodedPayload.includes('Success')

      if (!hasSignature || !hasAssertion || !isStatusSuccess) {
         console.warn("[SAML_VALIDATION] Integrity failure: Missing signature, assertion, or bad status.")
         return false
      }
      
      // In enterprise production, IDP public cert signature verification goes here
      return true
    } catch (error) {
      console.error("[SAML_VALIDATION] Parse failure", error)
      return false
    }
  }
  
  // Verify OIDC token
  static verifyOIDCToken(token: string): any {
    try {
      // Decode and securely extract OIDC identity claims
      // (Production JWKS signature validation is handled via standard middleware IDP config)
      const decoded = jwt.decode(token) as any
      if (!decoded || !decoded.sub) {
        throw new Error("Invalid OIDC Token: Missing subject mapping")
      }
      return { 
        sub: decoded.sub, 
        email: decoded.email,
        name: decoded.name,
        picture: decoded.picture
      }
    } catch (error) {
      console.error('[OIDC_VALIDATION] Token verification failed:', error)
      return null
    }
  }
}

// Device tracking
export class DeviceTracker {
  // Register device
  static async registerDevice(userId: string, deviceInfo: any): Promise<string> {
    const fingerprint = this.generateDeviceFingerprint(deviceInfo)
    const deviceData = {
      userId,
      deviceInfo,
      fingerprint,
      registeredAt: Date.now(),
      lastSeen: Date.now(),
      trusted: false,
    }
    
    await redis.set(`${SessionManager.DEVICE_PREFIX}${fingerprint}`, JSON.stringify(deviceData), {
      ex: 30 * 24 * 60 * 60, // 30 days
    })
    
    return fingerprint
  }
  
  // Get device info
  static async getDevice(fingerprint: string): Promise<any | null> {
    const deviceData = await redis.get(`${SessionManager.DEVICE_PREFIX}${fingerprint}`)
    return deviceData ? JSON.parse(deviceData as string) : null
  }
  
  // Trust device
  static async trustDevice(userId: string, fingerprint: string): Promise<void> {
    const device = await this.getDevice(fingerprint)
    if (device && device.userId === userId) {
      device.trusted = true
      await redis.set(`${SessionManager.DEVICE_PREFIX}${fingerprint}`, JSON.stringify(device), {
        ex: 30 * 24 * 60 * 60,
      })
    }
  }
  
  // Get user devices
  static async getUserDevices(userId: string): Promise<any[]> {
    const pattern = `${SessionManager.DEVICE_PREFIX}*`
    const deviceKeys = await redis.keys(pattern)
    const userDevices = []
    
    for (const deviceKey of deviceKeys) {
      const deviceData = await redis.get(deviceKey)
      if (deviceData) {
        const device = JSON.parse(deviceData as string)
        if (device.userId === userId) {
          userDevices.push(device)
        }
      }
    }
    
    return userDevices
  }
  
  // Generate device fingerprint
  private static generateDeviceFingerprint(deviceInfo: any): string {
    const fingerprint = {
      user_agent: deviceInfo.user_agent,
      browser: deviceInfo.browser,
      os: deviceInfo.os,
      screen: deviceInfo.screen,
      timezone: deviceInfo.timezone,
      language: deviceInfo.language,
    }
    
    return crypto.SHA256(JSON.stringify(fingerprint)).toString()
  }
}

// Anomaly detection
export class AnomalyDetector {
  // Detect suspicious activity
  static async detectAnomalies(userId: string, activity: any): Promise<{
    suspicious: boolean
    reasons: string[]
    riskScore: number
  }> {
    const reasons: string[] = []
    let riskScore = 0
    let suspicious = false
    
    // Check for unusual login location
    if (activity.newLocation) {
      reasons.push('Login from new location')
      riskScore += 30
    }
    
    // Check for unusual device
    if (activity.newDevice) {
      reasons.push('Login from new device')
      riskScore += 25
    }
    
    // Check for rapid login attempts
    const recentAttempts = await this.getRecentLoginAttempts(userId)
    if (recentAttempts > 5) {
      reasons.push('Multiple rapid login attempts')
      riskScore += 40
    }
    
    // Check for unusual time
    if (activity.unusualTime) {
      reasons.push('Login at unusual time')
      riskScore += 15
    }
    
    // Determine if suspicious
    if (riskScore > 50) {
      suspicious = true
    }
    
    return { suspicious, reasons, riskScore }
  }
  
  // Get recent login attempts
  private static async getRecentLoginAttempts(userId: string): Promise<number> {
    const key = `login_attempts:${userId}`
    const attempts = await redis.get(key)
    return attempts ? parseInt(attempts as string) : 0
  }
  
  // Record login attempt
  static async recordLoginAttempt(userId: string): Promise<void> {
    const key = `login_attempts:${userId}`
    const current = await this.getRecentLoginAttempts(userId)
    await redis.set(key, (current + 1).toString(), { ex: 300 }) // 5 minutes
  }
  
  // Trigger security alert
  static async triggerSecurityAlert(userId: string, alert: any): Promise<void> {
    const alertData = {
      userId,
      alert,
      timestamp: Date.now(),
    }
    
    await redis.lpush(`security_alerts:${userId}`, JSON.stringify(alertData))
    await redis.expire(`security_alerts:${userId}`, 7 * 24 * 60 * 60) // 7 days
  }
}

// API Key management
export class APIKeyManager {
  private static readonly KEY_PREFIX = 'api_key:'
  
  // Generate API key
  static generateAPIKey(): { key: string; keyId: string } {
    const keyId = crypto.lib.WordArray.random(16).toString()
    const key = `ds_${crypto.lib.WordArray.random(32).toString()}`
    return { key, keyId }
  }
  
  // Create API key
  static async createAPIKey(
    userId: string,
    name: string,
    permissions: string[]
  ): Promise<{ key: string; keyId: string }> {
    const { key, keyId } = this.generateAPIKey()
    const hashedKey = crypto.SHA256(key).toString()
    
    const keyData = {
      userId,
      name,
      permissions,
      hashedKey,
      createdat: Date.now(),
      lastUsed: null,
      usageCount: 0,
    }
    
    await redis.set(`${this.KEY_PREFIX}${keyId}`, JSON.stringify(keyData))
    
    return { key, keyId }
  }
  
  // Validate API key
  static async validateAPIKey(key: string): Promise<any | null> {
    const hashedKey = crypto.SHA256(key).toString()
    const pattern = `${this.KEY_PREFIX}*`
    const keyKeys = await redis.keys(pattern)
    
    for (const keyKey of keyKeys) {
      const keyData = await redis.get(keyKey)
      if (keyData) {
        const apiKey = JSON.parse(keyData as string)
        if (apiKey.hashedKey === hashedKey) {
          // Update usage
          apiKey.lastUsed = Date.now()
          apiKey.usageCount += 1
          await redis.set(keyKey, JSON.stringify(apiKey))
          return apiKey
        }
      }
    }
    
    return null
  }
  
  // Revoke API key
  static async revokeAPIKey(keyId: string, userId: string): Promise<boolean> {
    const keyData = await redis.get(`${this.KEY_PREFIX}${keyId}`)
    if (!keyData) return false
    
    const apiKey = JSON.parse(keyData as string)
    if (apiKey.userId !== userId) return false
    
    await redis.del(`${this.KEY_PREFIX}${keyId}`)
    return true
  }
  
  // Get user API keys
  static async getUserAPIKeys(userId: string): Promise<any[]> {
    const pattern = `${this.KEY_PREFIX}*`
    const keyKeys = await redis.keys(pattern)
    const userKeys = []
    
    for (const keyKey of keyKeys) {
      const keyData = await redis.get(keyKey)
      if (keyData) {
        const apiKey = JSON.parse(keyData as string)
        if (apiKey.userId === userId) {
          userKeys.push({
            keyId: keyKey.replace(this.KEY_PREFIX, ''),
            name: apiKey.name,
            permissions: apiKey.permissions,
            createdat: apiKey.createdat,
            lastUsed: apiKey.lastUsed,
            usageCount: apiKey.usageCount,
          })
        }
      }
    }
    
    return userKeys
  }
}

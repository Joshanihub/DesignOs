import crypto from 'crypto'

// OAuth Provider Configuration
export interface OAuthProvider {
  clientId: string
  clientSecret: string
  scope: string[]
  authUrl: string
  tokenUrl: string
  userInfoUrl: string
  redirectUri: string
}

export const oauthProviders = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    scope: ['email', 'profile'],
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
    redirectUri: `${process.env.NEXTAUTH_URL || 'http://localhost:3001'}/api/auth/callback/google`
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    scope: ['user:email'],
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    redirectUri: `${process.env.NEXTAUTH_URL || 'http://localhost:3001'}/api/auth/callback/github`
  },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID || '',
    clientSecret: generateAppleClientSecret(),
    scope: ['email', 'name'],
    authUrl: 'https://appleid.apple.com/auth/authorize',
    tokenUrl: 'https://appleid.apple.com/auth/token',
    userInfoUrl: '', // Apple provides user info in the token response
    redirectUri: `${process.env.NEXTAUTH_URL || 'http://localhost:3001'}/api/auth/callback/apple`
  }
}

// Apple Sign In requires generating a client secret from a private key
function generateAppleClientSecret(): string {
  const teamId = process.env.APPLE_TEAM_ID
  const clientId = process.env.APPLE_CLIENT_ID
  const keyId = process.env.APPLE_KEY_ID
  const privateKey = process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  // Create JWT for Apple client secret
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    iss: teamId,
    iat: now,
    exp: now + (86400 * 180), // 6 months
    aud: 'https://appleid.apple.com',
    sub: clientId
  }

  // This would require node-jose or similar for proper JWT signing with ES256
  // For now, return a placeholder - you'll need to implement proper Apple JWT signing
  return 'apple-client-secret-placeholder'
}

// Generate OAuth authorization URL
export const generateAuthUrl = (provider: keyof typeof oauthProviders, state: string): string => {
  const config = oauthProviders[provider]
  
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scope.join(' '),
    response_type: 'code',
    state,
    access_type: 'offline', // For Google to get refresh token
    prompt: 'consent' // For Google to ensure consent screen
  })

  // Apple specific parameters
  if (provider === 'apple') {
    params.append('response_mode', 'form_post')
  }

  return `${config.authUrl}?${params.toString()}`
}

// Exchange authorization code for access token
export const exchangeCodeForToken = async (
  provider: keyof typeof oauthProviders, 
  code: string, 
  codeVerifier?: string
): Promise<any> => {
  const config = oauthProviders[provider]
  
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: config.redirectUri
  })

  // Add PKCE verifier if provided
  if (codeVerifier) {
    body.append('code_verifier', codeVerifier)
  }

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json'
    },
    body: body.toString()
  })

  if (!response.ok) {
    throw new Error(`Failed to exchange code for token: ${response.statusText}`)
  }

  return await response.json()
}

// Get user information from provider
export const getUserInfo = async (provider: keyof typeof oauthProviders, accessToken: string): Promise<any> => {
  const config = oauthProviders[provider]
  
  if (!config.userInfoUrl) {
    // Apple provides user info in the token response
    return null
  }

  const response = await fetch(config.userInfoUrl, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`Failed to get user info: ${response.statusText}`)
  }

  return await response.json()
}

// Normalize user data from different providers
export const normalizeUserData = (provider: keyof typeof oauthProviders, data: any, tokenData?: any) => {
  switch (provider) {
    case 'google':
      return {
        email: data.email,
        name: data.name,
        avatar: data.picture,
        provider: 'google',
        providerId: data.id,
        providerEmail: data.email,
        providerData: data
      }
    
    case 'github':
      // GitHub requires separate API call for email if not public
      return {
        email: data.email || `${data.id}+${data.login}@users.noreply.github.com`,
        name: data.name || data.login,
        avatar: data.avatar_url,
        provider: 'github',
        providerId: data.id.toString(),
        providerEmail: data.email,
        providerData: data
      }
    
    case 'apple':
      // Apple provides user info in the token response
      const appleUser = tokenData?.user || {}
      return {
        email: data.email || (appleUser.email ? `${appleUser.email}` : null),
        name: `${appleUser.name?.firstName || ''} ${appleUser.name?.lastName || ''}`.trim() || null,
        avatar: null,
        provider: 'apple',
        providerId: data.sub,
        providerEmail: data.email,
        providerData: { ...data, user: appleUser }
      }
    
    default:
      throw new Error(`Unsupported provider: ${provider}`)
  }
}

// Generate secure state parameter for OAuth
export const generateOAuthState = (): string => {
  return crypto.randomBytes(16).toString('hex')
}

// Generate PKCE (Proof Key for Code Exchange) for enhanced security
export const generatePKCE = () => {
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256')
    .update(codeVerifier)
    .digest('base64url')
  
  return { codeVerifier, codeChallenge }
}

// Verify OAuth state to prevent CSRF
export const verifyOAuthState = (state: string, storedState: string): boolean => {
  if (!state || !storedState) {
    return false
  }
  
  // Use constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(state, 'utf8'),
    Buffer.from(storedState, 'utf8')
  )
}

// Store OAuth state in session/database (implementation depends on your session management)
export const storeOAuthState = (state: string, provider: string): void => {
  // This should be implemented based on your session storage
  // Could be Redis, database, or memory store for development
  console.log(`Storing OAuth state ${state} for provider ${provider}`)
}

// Retrieve and remove OAuth state
export const consumeOAuthState = (state: string): { provider: string } | null => {
  // This should be implemented based on your session storage
  // Should return the provider and remove the state
  console.log(`Consuming OAuth state ${state}`)
  return { provider: 'google' } // Placeholder
}

// Validate OAuth configuration
export const validateOAuthConfig = (provider: keyof typeof oauthProviders): boolean => {
  const config = oauthProviders[provider]
  
  if (!config.clientId || !config.redirectUri) {
    return false
  }

  // Apple has different requirements
  if (provider === 'apple') {
    return !!(process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID && process.env.APPLE_PRIVATE_KEY)
  }

  return !!config.clientSecret
}

// Get available OAuth providers
export const getAvailableProviders = (): string[] => {
  return Object.keys(oauthProviders).filter(provider => 
    validateOAuthConfig(provider as keyof typeof oauthProviders)
  )
}

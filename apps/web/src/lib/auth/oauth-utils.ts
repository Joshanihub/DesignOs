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
    redirectUri: process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/callback/google`
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    scope: ['user:email'],
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    redirectUri: process.env.GITHUB_REDIRECT_URI || `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/callback/github`
  },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID || '',
    clientSecret: '', // Will be generated when needed
    scope: ['email', 'name'],
    authUrl: 'https://appleid.apple.com/auth/authorize',
    tokenUrl: 'https://appleid.apple.com/auth/token',
    userInfoUrl: '', // Apple provides user info in token response
    redirectUri: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/callback/apple`
  }
}

// Apple Sign In requires generating a client secret from a private key
function generateAppleClientSecret(): string {
  const teamId = process.env.APPLE_TEAM_ID
  const clientId = process.env.APPLE_CLIENT_ID
  const keyId = process.env.APPLE_KEY_ID
  const privateKey = process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!teamId || !clientId || !keyId || !privateKey) {
    console.warn('Apple Sign In credentials not properly configured')
    return ''
  }

  try {
    // Create JWT for Apple client secret
    const now = Math.floor(Date.now() / 1000)
    const payload = {
      iss: teamId,
      iat: now,
      exp: now + (86400 * 180), // 6 months
      aud: 'https://appleid.apple.com',
      sub: clientId
    }

    // For now, return a base64 encoded payload as placeholder
    // In production, you should use a proper JWT library like 'jose' or 'jsonwebtoken'
    // with ES256 algorithm for Apple Sign In
    const header = {
      alg: 'ES256',
      kid: keyId,
      typ: 'JWT'
    }
    
    return Buffer.from(JSON.stringify({ header, payload })).toString('base64')
  } catch (error) {
    console.error('Failed to generate Apple client secret:', error)
    return ''
  }
}

// Generate OAuth authorization URL
export const generateAuthUrl = (provider: keyof typeof oauthProviders, state: string, codeChallenge?: string): string => {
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

  // Add PKCE code challenge if provided
  if (codeChallenge) {
    params.append('code_challenge', codeChallenge)
    params.append('code_challenge_method', 'S256')
  }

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
  
  // Generate Apple client secret only when Apple is used
  let clientSecret = config.clientSecret
  if (provider === 'apple' && !clientSecret) {
    clientSecret = generateAppleClientSecret()
  }
  
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: clientSecret,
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
    const errorText = await response.text()
    console.error('Token exchange failed:', {
      status: response.status,
      statusText: response.statusText,
      errorBody: errorText,
      requestBody: body.toString(),
      tokenUrl: config.tokenUrl
    })
    throw new Error(`Failed to exchange code for token: ${response.statusText} - ${errorText}`)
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
        provideremail: data.email,
        providerdata: data
      }
    
    case 'github':
      // GitHub requires separate API call for email if not public
      return {
        email: data.email || `${data.id}+${data.login}@users.noreply.github.com`,
        name: data.name || data.login,
        avatar: data.avatar_url,
        provider: 'github',
        providerId: data.id.toString(),
        provideremail: data.email,
        providerdata: data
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
        provideremail: data.email,
        providerdata: { ...data, user: appleUser }
      }
    
    default:
      throw new Error(`Unsupported provider: ${provider}`)
  }
}

// Generate secure state parameter for OAuth
export const generateOAuthState = async (): Promise<string> => {
  const crypto = await import('crypto')
  return crypto.randomBytes(16).toString('hex')
}

// Generate PKCE (Proof Key for Code Exchange) for enhanced security
export const generatePKCE = async () => {
  const crypto = await import('crypto')
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256')
    .update(codeVerifier)
    .digest('base64url')
  
  return { codeVerifier, codeChallenge }
}

// Verify OAuth state to prevent CSRF
export const verifyOAuthState = (state: string, storedState: string): boolean => {
  console.log('=== verifyOAuthState Debug ===')
  console.log('Input state:', state)
  console.log('Input storedState:', storedState)
  console.log('State length:', state?.length)
  console.log('StoredState length:', storedState?.length)
  
  if (!state || !storedState) {
    console.error('State verification failed: Missing state or storedState')
    console.error('- state is null/undefined:', !state)
    console.error('- storedState is null/undefined:', !storedState)
    return false
  }
  
  // Handle OAuth callback where Google returns full state
  // Extract just the state part if it contains provider info
  const receivedStatePart = state.split('|')[0]
  const storedStatePart = storedState.split('|')[0]
  
  console.log('Extracted state parts:')
  console.log('- receivedStatePart:', receivedStatePart)
  console.log('- storedStatePart:', storedStatePart)
  
  try {
    // Use constant-time comparison to prevent timing attacks
    const stateBuffer = Buffer.from(receivedStatePart, 'utf8')
    const storedStateBuffer = Buffer.from(storedStatePart, 'utf8')
    
    console.log('State buffer length:', stateBuffer.length)
    console.log('StoredState buffer length:', storedStateBuffer.length)
    console.log('Buffers equal:', crypto.timingSafeEqual(stateBuffer, storedStateBuffer))
    
    return crypto.timingSafeEqual(stateBuffer, storedStateBuffer)
  } catch (error) {
    console.error('Error during state verification:', error)
    return false
  }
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

  // Apple is disabled for now
  if (provider === 'apple') {
    return false // Disabled until properly configured
  }

  return !!config.clientSecret
}

// Get available OAuth providers
export const getAvailableProviders = (): string[] => {
  return Object.keys(oauthProviders).filter(provider => 
    validateOAuthConfig(provider as keyof typeof oauthProviders)
  )
}

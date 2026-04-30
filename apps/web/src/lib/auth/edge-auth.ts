/**
 * Edge Runtime Compatible Authentication
 * Uses Web Crypto API instead of Node.js crypto modules
 */

import { NextRequest } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// Web Crypto API JWT validation (Edge Runtime compatible)
function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return atob(base64);
}

export async function validateAccessTokenEdge(token: string): Promise<any> {
  try {
    // Split token into parts
    const parts = token.split('.')
    if (parts.length !== 3) {
      throw new Error('Invalid token format')
    }

    // Decode header and payload
    const header = JSON.parse(base64UrlDecode(parts[0]))
    const payload = JSON.parse(base64UrlDecode(parts[1]))

    // Get JWT secret from environment
    const secret = process.env.JWT_SECRET!
    if (!secret) {
      throw new Error('JWT_SECRET not configured')
    }

    // Create HMAC key
    const encoder = new TextEncoder()
    const keyData = encoder.encode(secret)
    const key = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    // Verify signature
    const signature = Uint8Array.from(base64UrlDecode(parts[2]), c => c.charCodeAt(0))
    const data = encoder.encode(`${parts[0]}.${parts[1]}`)
    
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      signature,
      data
    )

    if (!isValid) {
      throw new Error('Invalid signature')
    }

    // Check expiration
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      throw new Error('Token expired')
    }

    // Check issuer and audience
    if (payload.iss !== 'designos.com') {
      throw new Error('Invalid issuer')
    }

    if (payload.aud !== 'designos-app') {
      throw new Error('Invalid audience')
    }

    return payload
  } catch (error) {
    throw new Error('Invalid access token')
  }
}

// Edge Runtime compatible authenticated user fetch
export async function getAuthenticatedUserEdge(request: NextRequest): Promise<{
  user: any | null
  error?: string
  statusCode?: number
}> {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    if (!token) {
      return {
        user: null,
        error: 'No authentication token provided',
        statusCode: 401
      }
    }

    // Validate token using Edge Runtime compatible method
    const decoded = await validateAccessTokenEdge(token)

    // Get user from database using admin client
    const supabase = createAdminClient()
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        email,
        name,
        plan,
        hascompletedonboarding,
        emailverified,
        ai_generations_used,
        ai_generations_limit,
        authprovider,
        created_at,
        updated_at
      `)
      .or(`id.eq.${decoded.user_id},uuid.eq.${decoded.user_id}`)
      .single()

    if (userError || !user) {
      console.error('Database error in unified auth:', userError)
      return {
        user: null,
        error: 'User not found',
        statusCode: 404
      }
    }

    // Normalize user data
    const normalizedUser = {
      id: user.id,
      uuid: user.uuid,
      email: user.email,
      name: user.name,
      plan: user.plan,
      hasCompletedOnboarding: user.hascompletedonboarding,
      emailVerified: user.emailverified,
      aiGenerationsUsed: user.ai_generations_used,
      aiGenerationsLimit: user.ai_generations_limit,
      authProvider: user.authprovider,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }

    return { user: normalizedUser }
    
  } catch (error) {
    console.error('Authentication error:', error)
    return {
      user: null,
      error: 'Session expired or invalid',
      statusCode: 401
    }
  }
}

// Edge Runtime compatible encrypt function
export const encrypt = async (text: string): Promise<string> => {
  const iv = crypto.getRandomValues(new Uint8Array(16))
  
  // Import encryption key
  const encoder = new TextEncoder()
  const keyData = encoder.encode(process.env.JWT_SECRET?.substring(0, 32) || 'designos-fallback-encryption-key-32')
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-CBC' },
    false,
    ['encrypt']
  )
  
  // Encrypt
  const textData = encoder.encode(text)
  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-CBC',
      iv: iv
    },
    key,
    textData
  )
  
  return Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('') + ':' + 
         Array.from(new Uint8Array(encrypted)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// Edge Runtime compatible decrypt function
export const decrypt = async (text: string): Promise<string> => {
  const textParts = text.split(':')
  const iv = new Uint8Array(Buffer.from(textParts.shift()!, 'hex'))
  const encryptedText = new Uint8Array(Buffer.from(textParts.join(':'), 'hex'))
  
  // Import encryption key
  const encoder = new TextEncoder()
  const keyData = encoder.encode(process.env.ENCRYPTION_KEY!)
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-CBC' },
    false,
    ['decrypt']
  )
  
  // Decrypt
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-CBC',
      iv: iv
    },
    key,
    encryptedText
  )
  
  return new TextDecoder().decode(decrypted)
}

// Get client IP address for rate limiting (Edge Runtime compatible)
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

// Edge Runtime compatible withAuth wrapper
export function withAuthEdge<T extends any[]>(
  handler: (request: NextRequest, user: any, ...args: T) => Promise<Response>,
  options: {
    requireAuth?: boolean
  } = {}
) {
  return async (request: NextRequest, ...args: T): Promise<Response> => {
    const { requireAuth = true } = options

    // Skip authentication if not required
    if (!requireAuth) {
      return handler(request, null as any, ...args)
    }

    // Authenticate request
    const authResult = await getAuthenticatedUserEdge(request)
    
    if (!authResult.user) {
      return new Response(
        JSON.stringify({ error: authResult.error }),
        { 
          status: authResult.statusCode || 401,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    // Call the original handler with authenticated user
    return handler(request, authResult.user, ...args)
  }
}

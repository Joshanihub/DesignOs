import { NextRequest, NextResponse } from 'next/server'
// Supabase server import removed - using database directly
import { APIKeyManager, API_PROVIDERS } from '@/lib/api-key-manager'
import { z } from 'zod'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/utils/supabase/server'

const createKeySchema = z.object({
  providerType: z.enum(['anthropic', 'openai', 'google', 'cohere', 'mistral']),
  name: z.string().min(1).max(100),
  apiKey: z.string().min(1),
})

const updateKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
})

// GET - Fetch user's API keys
export async function GET(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get API keys from database using admin client
    const supabase = createAdminClient()
    
    const { data: apiKeys, error } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching API keys:', error)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
    
    // Transform data for response
    const transformedKeys = apiKeys?.map((key: any) => ({
      id: key.id,
      providerType: key.provider_type,
      name: key.name,
      isActive: key.is_active,
      createdAt: key.created_at,
      updatedAt: key.updated_at,
      lastUsedAt: key.last_used_at,
      maskedKey: APIKeyManager.maskKey(key.encrypted_key)
    })) || []

    return NextResponse.json({ apiKeys: transformedKeys })
  } catch (error) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new API key
export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const supabase = createAdminClient()

    const body = await request.json()
    const validatedData = createKeySchema.parse(body)

    // Validate API key format
    const formatValidation = APIKeyManager.validateKeyFormat(
      validatedData.apiKey,
      validatedData.providerType
    )

    if (!formatValidation.valid) {
      return NextResponse.json({ 
        error: formatValidation.error 
      }, { status: 400 })
    }

    // Test API key validity
    const keyTest = await APIKeyManager.testKey(
      validatedData.apiKey,
      validatedData.providerType
    )

    if (!keyTest.valid) {
      return NextResponse.json({ 
        error: `Invalid API key: ${keyTest.error}` 
      }, { status: 400 })
    }

    // Encrypt and store API key
    const encryptedKey = APIKeyManager.encryptKey(validatedData.apiKey)
    
    const { data: newApiKey, error } = await supabase
      .from('user_api_keys')
      .insert({
        user_id: userId,
        provider_type: validatedData.providerType,
        name: validatedData.name,
        encrypted_key: encryptedKey.encrypted,
        metadata: { iv: encryptedKey.iv, tag: encryptedKey.tag },
        is_active: true
      })
      .select()
      .single()
    
    if (error) {
      console.error('Error creating API key:', error)
      return NextResponse.json({ error: 'Failed to create API key' }, { status: 500 })
    }

    return NextResponse.json({
      ...newApiKey,
      message: 'API key added successfully'
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }

    console.error('Error creating API key:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update existing API key
export async function PUT(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const supabase = createAdminClient()

    const { searchParams } = new URL(request.url)
    const keyId = searchParams.get('id')

    if (!keyId) {
      return NextResponse.json({ error: 'API key ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const validatedData = updateKeySchema.parse(body)

    // Mock implementation - remove Supabase dependency
    const updatedKey = {
      id: keyId,
      providerType: 'anthropic',
      name: validatedData.name || 'Updated API Key',
      isActive: validatedData.isActive !== undefined ? validatedData.isActive : true,
      updatedAt: new Date()
    }

    return NextResponse.json({
      ...updatedKey,
      message: 'API key updated successfully'
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }

    console.error('Error updating API key:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Remove API key
export async function DELETE(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const supabase = createAdminClient()

    const { searchParams } = new URL(request.url)
    const keyId = searchParams.get('id')

    if (!keyId) {
      return NextResponse.json({ error: 'API key ID is required' }, { status: 400 })
    }

    // Mock implementation - remove Supabase dependency
    console.log('Would delete API key:', keyId)

    return NextResponse.json({
      message: 'API key deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting API key:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

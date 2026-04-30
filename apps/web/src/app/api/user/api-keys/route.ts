import { NextRequest, NextResponse } from 'next/server'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'
import { SupabaseDB } from '@/lib/database/supabase-db'
import { z } from 'zod'

// Schema for API key creation
const CreateAPIKeySchema = z.object({
  providerType: z.string(),
  name: z.string().min(1, 'Name is required'),
  apiKey: z.string().min(1, 'API key is required'),
  customProviderName: z.string().optional(),
  customProviderEndpoint: z.string().url().or(z.literal('')).optional(),
  customProviderModels: z.string().optional(),
})

// POST /api/user/api-keys - Add new API key
export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  try {
    const body = await request.json()
    const validatedData = CreateAPIKeySchema.parse(body)
    
    // Check if user already has a key for this provider using Supabase
    const { data: existingKey } = await SupabaseDB.db
      .from('user_api_keys')
      .select('id')
      .eq('user_id', user.id)
      .eq('provider_type', validatedData.providerType)
      .eq('is_active', true)
      .single()
    
    if (existingKey) {
      await SupabaseDB.db
        .from('user_api_keys')
        .delete()
        .eq('id', existingKey.id)
    }
    
    // Create masked version of API key for storage
    const maskedKey = validatedData.apiKey.length > 8 
      ? validatedData.apiKey.substring(0, 8) + '...' 
      : validatedData.apiKey
    
    // Store API key in database using Supabase
    const result = await SupabaseDB.createAPIKey(user.id, {
      providerType: validatedData.providerType,
      name: validatedData.name,
      apiKey: validatedData.apiKey,
      customProviderName: validatedData.customProviderName,
      customProviderEndpoint: validatedData.customProviderEndpoint,
      customProviderModels: validatedData.customProviderModels,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }

    const apiKey = result.data
    
    return NextResponse.json({
      success: true,
      message: 'API key added successfully',
      apiKey: {
        id: apiKey.id,
        providerType: apiKey.provider_type,
        name: apiKey.name,
        keyHash: apiKey.key_hash,
        isActive: apiKey.is_active,
        createdAt: apiKey.created_at,
        customProviderName: apiKey.custom_provider_name,
        customProviderEndpoint: apiKey.custom_provider_endpoint,
        customProviderModels: apiKey.custom_provider_models,
      }
    })
  } catch (error) {
    console.error('Error adding API key:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.issues },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to add API key' },
      { status: 500 }
    )
  }
})

// GET /api/user/api-keys - Get user's API keys
export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  try {
    const apiKeys = await SupabaseDB.getUserAPIKeys(user.id)
    
    const mappedKeys = apiKeys.map((key: any) => ({
      id: key.id,
      providerType: key.provider_type,
      name: key.name,
      keyHash: key.key_hash,
      isActive: key.is_active,
      createdAt: key.created_at,
      updatedAt: key.updated_at,
      lastUsedAt: key.last_used_at,
      customProviderName: key.custom_provider_name,
      customProviderEndpoint: key.custom_provider_endpoint,
      customProviderModels: key.custom_provider_models,
    }))

    return NextResponse.json({
      success: true,
      apiKeys: mappedKeys
    })
  } catch (error) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json(
      { error: 'Failed to fetch API keys' },
      { status: 500 }
    )
  }
})

// DELETE /api/user/api-keys/[id] - Delete API key
export const DELETE = withAuthRefresh(async (
  request: NextRequest, 
  { user }: { user: AuthenticatedUser }
) => {
  try {
    const id = request.nextUrl.searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'API key ID is required' },
        { status: 400 }
      )
    }
    
    // Delete the API key
    const result = await SupabaseDB.deleteAPIKey(id, user.id)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'API key deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting API key:', error)
    return NextResponse.json(
      { error: 'Failed to delete API key' },
      { status: 500 }
    )
  }
})

// PUT /api/user/api-keys/[id] - Update API key
export const PUT = withAuthRefresh(async (
  request: NextRequest, 
  { user }: { user: AuthenticatedUser }
) => {
  try {
    const id = request.nextUrl.searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'API key ID is required' },
        { status: 400 }
      )
    }
    const body = await request.json()
    const { name, isActive } = body
    
    // Update the API key
    const result = await SupabaseDB.updateAPIKey(id, user.id, {
      name,
      isActive
    })
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 404 }
      )
    }
    
    const updatedKey = result.data
    
    return NextResponse.json({
      success: true,
      message: 'API key updated successfully',
      apiKey: {
        id: updatedKey.id,
        providerType: updatedKey.provider_type,
        name: updatedKey.name,
        keyHash: updatedKey.key_hash,
        isActive: updatedKey.is_active,
        createdAt: updatedKey.created_at,
        updatedAt: updatedKey.updated_at,
        lastUsedAt: updatedKey.last_used_at,
        customProviderName: updatedKey.custom_provider_name,
        customProviderEndpoint: updatedKey.custom_provider_endpoint,
        customProviderModels: updatedKey.custom_provider_models,
      }
    })
  } catch (error) {
    console.error('Error updating API key:', error)
    return NextResponse.json(
      { error: 'Failed to update API key' },
      { status: 500 }
    )
  }
})

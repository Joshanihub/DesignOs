import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { APIKeyManager, API_PROVIDERS } from '@/lib/api-key-manager';
import { z } from 'zod';

const createKeySchema = z.object({
  providerType: z.enum(['anthropic', 'openai', 'google', 'cohere', 'mistral']),
  name: z.string().min(1).max(100),
  apiKey: z.string().min(1),
});

const updateKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
});

// GET - Fetch user's API keys
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();
    
    const { data: apiKeys } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', user.id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Return masked keys for security
    const maskedKeys = (apiKeys || []).map(key => ({
      id: key.id,
      providerType: key.provider_type,
      name: key.name,
      isActive: key.is_active,
      createdAt: key.created_at,
      updatedAt: key.updated_at,
      lastUsedAt: key.last_used_at,
      maskedKey: APIKeyManager.maskKey(key.encrypted_key.substring(0, 20) + '...')
    }));

    return NextResponse.json({ apiKeys: maskedKeys });
  } catch (error) {
    console.error('Error fetching API keys:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create new API key
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createKeySchema.parse(body);

    // Get user from database
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Validate API key format
    const formatValidation = APIKeyManager.validateKeyFormat(
      validatedData.apiKey,
      validatedData.providerType
    );

    if (!formatValidation.valid) {
      return NextResponse.json({ 
        error: formatValidation.error 
      }, { status: 400 });
    }

    // Test API key validity
    const keyTest = await APIKeyManager.testKey(
      validatedData.apiKey,
      validatedData.providerType
    );

    if (!keyTest.valid) {
      return NextResponse.json({ 
        error: `Invalid API key: ${keyTest.error}` 
      }, { status: 400 });
    }

    // Check if key already exists
    const keyHash = APIKeyManager.hashKey(validatedData.apiKey);
    const { data: existingKey } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', user.id)
      .eq('key_hash', keyHash)
      .single();

    if (existingKey) {
      return NextResponse.json({ 
        error: 'This API key is already added to your account' 
      }, { status: 409 });
    }

    // Encrypt and store the key
    const encrypted = APIKeyManager.encryptKey(validatedData.apiKey);

    const { data: apiKey } = await supabase
      .from('user_api_keys')
      .insert({
        user_id: user.id,
        provider_id: validatedData.providerType,
        provider_type: validatedData.providerType,
        name: validatedData.name,
        key_hash: keyHash,
        encrypted_key: encrypted.encrypted,
        metadata: JSON.stringify({
          iv: encrypted.iv,
          tag: encrypted.tag,
          testedModel: keyTest.model,
          providerInfo: APIKeyManager.getProviderInfo(validatedData.providerType)
        })
      })
      .select()
      .single();

    // Log the action
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'api_key_created',
        resource_type: 'api_key',
        resource_id: apiKey.id,
        details: {
          providerType: validatedData.providerType,
          name: validatedData.name
        },
        ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        user_agent: request.headers.get('user-agent') || 'unknown'
      });

    return NextResponse.json({
      id: apiKey.id,
      providerType: apiKey.provider_type,
      name: apiKey.name,
      isActive: apiKey.is_active,
      createdAt: apiKey.created_at,
      message: 'API key added successfully'
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 });
    }

    console.error('Error creating API key:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update existing API key
export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const keyId = searchParams.get('id');

    if (!keyId) {
      return NextResponse.json({ error: 'API key ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const validatedData = updateKeySchema.parse(body);

    // Get user from database
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find and update the key
    const { data: apiKey } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('id', keyId)
      .eq('user_id', user.id)
      .single();

    if (!apiKey) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 });
    }

    const { data: updatedKey } = await supabase
      .from('user_api_keys')
      .update({
        ...(validatedData.name && { name: validatedData.name }),
        ...(validatedData.isActive !== undefined && { is_active: validatedData.isActive })
      })
      .eq('id', keyId)
      .select()
      .single();

    // Log the action
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'api_key_updated',
        resource_type: 'api_key',
        resource_id: keyId,
        details: {
          changes: validatedData
        },
        ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        user_agent: request.headers.get('user-agent') || 'unknown'
      });

    return NextResponse.json({
      id: updatedKey.id,
      providerType: updatedKey.provider_type,
      name: updatedKey.name,
      isActive: updatedKey.is_active,
      updatedAt: updatedKey.updated_at,
      message: 'API key updated successfully'
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 });
    }

    console.error('Error updating API key:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Remove API key
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const keyId = searchParams.get('id');

    if (!keyId) {
      return NextResponse.json({ error: 'API key ID is required' }, { status: 400 });
    }

    // Get user from database
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find and delete the key
    const { data: apiKey } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('id', keyId)
      .eq('user_id', user.id)
      .single();

    if (!apiKey) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 });
    }

    await supabase
      .from('user_api_keys')
      .delete()
      .eq('id', keyId);

    // Log the action
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'api_key_deleted',
        resource_type: 'api_key',
        resource_id: keyId,
        details: {
          providerType: apiKey.provider_type,
          name: apiKey.name
        },
        ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        user_agent: request.headers.get('user-agent') || 'unknown'
      });

    return NextResponse.json({
      message: 'API key deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting API key:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

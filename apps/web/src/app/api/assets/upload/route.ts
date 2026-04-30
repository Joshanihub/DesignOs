import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { createAdminClient } from '@/utils/supabase/server'
import { requireAuth } from '@/lib/auth/server-auth'

// Security Configuration
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']

// Magic Numbers Validation
const MAGIC_NUMBERS: Record<string, number[]> = {
  'image/png': [0x89, 0x50, 0x4E, 0x47],
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/webp': [0x52, 0x49, 0x46, 0x46] // RIFF (WebP is part of RIFF)
}

function validateMagicNumbers(buffer: Buffer, mimeType: string): boolean {
  // SVG check (text based)
  if (mimeType === 'image/svg+xml') {
    const content = buffer.toString('utf8').toLowerCase()
    return content.includes('<svg') || content.includes('<?xml')
  }

  const magic = MAGIC_NUMBERS[mimeType]
  if (!magic) return false

  for (let i = 0; i < magic.length; i++) {
    if (buffer[i] !== magic[i]) return false
  }
  return true
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const { userId } = await requireAuth(request)
    
    // 2. Parse Multipart Form
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // 3. Security Validations
    
    // Size Check
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 5MB limit' }, { status: 400 })
    }

    // Mime Type Check (Header)
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Content Validation (Magic Numbers)
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    if (!validateMagicNumbers(buffer, file.type)) {
      return NextResponse.json({ error: 'Security validation failed: File content does not match signature' }, { status: 400 })
    }

    // 4. Randomized Unique Filename (Prevent Directory Traversal)
    const extension = file.name.split('.').pop()?.toLowerCase() || 'bin'
    const fileName = `${uuidv4()}.${extension}`
    const filePath = `${userId}/${fileName}`

    // 5. Upload to Supabase Storage
    const supabase = createAdminClient()
    const { data, error } = await supabase.storage
      .from('assets')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      })

    if (error) {
      console.error('Supabase Upload Error:', error)
      return NextResponse.json({ error: 'Failed to upload to storage' }, { status: 500 })
    }

    // 6. Get Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('assets')
      .getPublicUrl(filePath)

    return NextResponse.json({ 
      url: publicUrl,
      name: file.name,
      size: file.size,
      type: file.type
    })

  } catch (error: any) {
    console.error('Upload API Error:', error)
    return NextResponse.json({ 
      error: error.message || 'Internal server error' 
    }, { status: error.message === 'Authentication required' ? 401 : 500 })
  }
}

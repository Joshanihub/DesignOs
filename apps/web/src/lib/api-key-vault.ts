import { createCipheriv, createHash, randomBytes } from 'crypto'

import type { UserAPIKey } from '@prisma/client'

const ENCRYPTION_ENV_VAR = 'ENCRYPTION_KEY'
const IV_LENGTH = 12

function getEncryptionKey(): Buffer {
  const configuredSecret = process.env[ENCRYPTION_ENV_VAR]

  if (!configuredSecret || configuredSecret.trim().length < 32) {
    throw new Error(`${ENCRYPTION_ENV_VAR} is not configured`)
  }

  return createHash('sha256').update(configuredSecret).digest()
}

export function encryptApiKey(apiKey: string): string {
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv)

  const encrypted = Buffer.concat([cipher.update(apiKey, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`
}

export function hashApiKey(apiKey: string): string {
  return createHash('sha256').update(apiKey).digest('hex')
}

export function maskApiKey(apiKey: string): string {
  if (apiKey.length <= 8) {
    return apiKey
  }

  return `${apiKey.slice(0, 4)}${'*'.repeat(apiKey.length - 8)}${apiKey.slice(-4)}`
}

export function serializeUserApiKey(key: UserAPIKey) {
  const metadata =
    key.metadata && typeof key.metadata === 'object' && !Array.isArray(key.metadata)
      ? (key.metadata as Record<string, unknown>)
      : null

  return {
    id: key.id,
    name: key.name,
    providerId: key.providerId,
    providerType: key.providerType,
    isActive: key.isActive,
    createdAt: key.createdAt,
    updatedAt: key.updatedAt,
    lastUsedAt: key.lastUsedAt,
    maskedKey:
      typeof metadata?.keyPreview === 'string'
        ? metadata.keyPreview
        : maskApiKey(key.encryptedKey),
    metadata: key.metadata,
  }
}

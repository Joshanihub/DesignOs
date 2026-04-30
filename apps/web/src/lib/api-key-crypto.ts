import crypto from 'crypto';
import { createHash, randomBytes } from 'crypto';

// ── Encryption key ─────────────────────────────────────────────────────────
// Must be a stable 64-char hex string (= 32 bytes) set in .env.local as
// API_KEY_ENCRYPTION_KEY. If it changes between server restarts, previously
// encrypted user API keys will become unreadable. Never use a random fallback.
const RAW_KEY = process.env.API_KEY_ENCRYPTION_KEY;
const ALGORITHM = 'aes-256-gcm';

export class APIKeyCrypto {
  private static _encryptionKey: Buffer | null = null;

  private static get encryptionKey(): Buffer {
    if (this._encryptionKey) return this._encryptionKey;

    if (!RAW_KEY || RAW_KEY.length !== 64) {
      // If we are building, don't crash, just return a dummy key or throw only if used
      if (process.env.NEXT_PHASE === 'phase-production-build') {
        return Buffer.alloc(32);
      }
      
      throw new Error(
        '[APIKeyCrypto] API_KEY_ENCRYPTION_KEY is missing or wrong length in .env.local. ' +
        'It must be exactly 64 hex characters (32 bytes). ' +
        'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
      );
    }

    this._encryptionKey = Buffer.from(RAW_KEY, 'hex');
    return this._encryptionKey;
  }

  // Encrypt API key for storage
  static encryptKey(key: string): { encrypted: string; iv: string; tag: string } {
    const iv = randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, this.encryptionKey, iv);
    
    let encrypted = cipher.update(key, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  }

  // Decrypt API key for use
  static decryptKey(encryptedKey: string, iv: string, tag: string): string {
    const decipher = crypto.createDecipheriv(ALGORITHM, this.encryptionKey, Buffer.from(iv, 'hex'));
    decipher.setAuthTag(Buffer.from(tag, 'hex'));
    
    let decrypted = decipher.update(encryptedKey, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  // Create hash for key lookup
  static hashKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }

  // Check if key matches stored hash
  static keyMatchesHash(key: string, storedHash: string): boolean {
    return this.hashKey(key) === storedHash;
  }
}

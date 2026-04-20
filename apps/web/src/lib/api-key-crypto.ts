import crypto from 'crypto';
import { createHash, randomBytes } from 'crypto';

const ENCRYPTION_KEY = process.env.API_KEY_ENCRYPTION_KEY || randomBytes(32).toString('hex');
const ALGORITHM = 'aes-256-gcm';

export class APIKeyCrypto {
  private static encryptionKey = Buffer.from(ENCRYPTION_KEY, 'hex');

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

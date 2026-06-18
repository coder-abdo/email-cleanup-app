import crypto from 'node:crypto'

/**
 * Derives a 32-byte key from the ENCRYPTION_KEY environment variable.
 * Fallback to standard scrypt key derivation in development for convenience.
 */
function getEncryptionKey(): Buffer {
  const config = useRuntimeConfig()
  const secret = config.encryptionKey
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('ENCRYPTION_KEY environment variable is required in production!')
    }
    // Development fallback: stable derived key from fallback string
    return crypto.scryptSync('dev-fallback-secret-phrase-for-email-tracker', 'neglected-email-salt', 32)
  }

  // If key is a 64-character hex-encoded string (32 bytes), parse it directly
  if (secret.length === 64) {
    try {
      return Buffer.from(secret, 'hex')
    } catch {
      // Fallback below
    }
  }

  // Otherwise, run scrypt to derive a 32-byte key
  return crypto.scryptSync(secret, 'neglected-email-salt', 32)
}

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 12 // AES-256-GCM uses 12-byte IV for optimal performance and safety

/**
 * Encrypt plain text using AES-256-GCM.
 * Output format: iv:encrypted_text:auth_tag
 */
export function encrypt(text: string): string {
  if (!text) return text
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)

  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')

  const authTag = cipher.getAuthTag().toString('hex')

  return `${iv.toString('hex')}:${encrypted}:${authTag}`
}

/**
 * Decrypt ciphertext using AES-256-GCM.
 * Falls back to returning input text directly if the input does not match the encrypted format (for legacy compatibility).
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText) return encryptedText

  const parts = encryptedText.split(':')
  if (parts.length !== 3) {
    // Return as-is if it's legacy unencrypted plaintext
    return encryptedText
  }

  const ivHex = parts[0]
  const encryptedHex = parts[1]
  const authTagHex = parts[2]

  if (!ivHex || !encryptedHex || !authTagHex) {
    return encryptedText
  }

  const key = getEncryptionKey()
  const iv = Buffer.from(ivHex, 'hex')
  const authTag = Buffer.from(authTagHex, 'hex')

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(authTag)

  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8')
  decrypted += decipher.final('utf8')

  return decrypted
}

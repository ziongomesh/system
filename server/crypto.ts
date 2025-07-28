import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'datasystem_default_key_32_chars!!';
const IV_LENGTH = 16; // For AES, this is always 16

export function encryptIP(ip: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipher('aes-256-cbc', ENCRYPTION_KEY);
    let encrypted = cipher.update(ip, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Error encrypting IP:', error);
    return 'encrypted_ip';
  }
}

export function decryptIP(encryptedIP: string): string {
  try {
    const [ivHex, encrypted] = encryptedIP.split(':');
    const decipher = crypto.createDecipher('aes-256-cbc', ENCRYPTION_KEY);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Error decrypting IP:', error);
    return 'unknown';
  }
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}
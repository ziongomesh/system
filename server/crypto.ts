import crypto from 'crypto';

// Garantir que a chave tenha exatamente 32 bytes para AES-256
const ENCRYPTION_KEY = (process.env.ENCRYPTION_KEY || 'data-system-default-key-32-chars').padEnd(32, '0').slice(0, 32);
const IV_LENGTH = 16; // For AES, this is always 16

export function encryptIP(ip: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(ip, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Erro ao criptografar IP:', error);
    return ip; // Retorna IP original em caso de erro
  }
}

export function decryptIP(encryptedIP: string): string {
  try {
    const textParts = encryptedIP.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = textParts.join(':');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Erro ao descriptografar IP:', error);
    return encryptedIP; // Retorna IP criptografado em caso de erro
  }
}
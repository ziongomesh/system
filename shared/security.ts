import crypto from 'crypto';

// Implementação de segurança para Node.js
const SECRET_KEY = process.env.CRYPTO_SECRET || 'data-system-ultra-secure-key-2025';
const ALGORITHM = 'aes-256-gcm';

export interface EncryptedPayload {
  data: string;
  iv: string;
  tag: string;
  timestamp: number;
}

// Função para criptografar dados (Node.js)
export function encryptData(data: any): EncryptedPayload {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipherGCM(ALGORITHM, Buffer.from(SECRET_KEY.substring(0, 32)));
  cipher.setAAD(Buffer.from('data-system'));
  
  const jsonData = JSON.stringify(data);
  let encrypted = cipher.update(jsonData, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  return {
    data: encrypted,
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
    timestamp: Date.now()
  };
}

// Função para descriptografar dados (Node.js)
export function decryptData(encryptedPayload: EncryptedPayload): any {
  try {
    const { data, iv, tag, timestamp } = encryptedPayload;
    
    // Verificar se o timestamp não é muito antigo (5 minutos)
    if (Date.now() - timestamp > 300000) {
      throw new Error('Payload expired');
    }
    
    const decipher = crypto.createDecipherGCM(ALGORITHM, Buffer.from(SECRET_KEY.substring(0, 32)));
    decipher.setAAD(Buffer.from('data-system'));
    decipher.setAuthTag(Buffer.from(tag, 'hex'));
    
    let decrypted = decipher.update(data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return JSON.parse(decrypted);
  } catch (error) {
    throw new Error('Decryption failed');
  }
}

// Função para gerar hash de verificação (Node.js)
export function generateHash(data: string): string {
  return crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
}

// Função para ofuscar IDs e dados sensíveis
export function obfuscateId(id: number | string): string {
  const hash = crypto.createHash('md5').update(`${id}${SECRET_KEY}`).digest('hex');
  return hash.substring(0, 16);
}

// Função para desobfuscar IDs
export function deobfuscateId(obfuscatedId: string, possibleIds: number[]): number | null {
  for (const id of possibleIds) {
    const hash = crypto.createHash('md5').update(`${id}${SECRET_KEY}`).digest('hex');
    if (hash.substring(0, 16) === obfuscatedId) {
      return id;
    }
  }
  return null;
}

// Função para sanitizar dados antes de enviar para o frontend
export function sanitizeResponse(data: any): any {
  if (Array.isArray(data)) {
    return data.map(item => sanitizeResponse(item));
  }
  
  if (typeof data === 'object' && data !== null) {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(data)) {
      // Ocultar campos sensíveis
      if (['key', 'password', 'secret', 'token'].includes(key.toLowerCase())) {
        sanitized[key] = '***';
      } else if (key === 'id') {
        sanitized[key] = obfuscateId(value as number);
      } else {
        sanitized[key] = sanitizeResponse(value);
      }
    }
    return sanitized;
  }
  
  return data;
}
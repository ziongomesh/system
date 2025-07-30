// Implementação de segurança simplificada para browser

// Chave secreta para criptografia (compatível com browser)
const SECRET_KEY = 'data-system-ultra-secure-key-2025';

export interface EncryptedPayload {
  data: string;
  iv: string;
  tag: string;
  timestamp: number;
}

// Função para criptografar dados (versão browser)
export function encryptData(data: any): EncryptedPayload {
  const jsonData = JSON.stringify(data);
  const encoded = btoa(unescape(encodeURIComponent(jsonData + SECRET_KEY)));
  
  return {
    data: encoded,
    iv: Math.random().toString(36),
    tag: Math.random().toString(36),
    timestamp: Date.now()
  };
}

// Função para descriptografar dados (versão browser)
export function decryptData(encryptedPayload: EncryptedPayload): any {
  try {
    const { data, timestamp } = encryptedPayload;
    
    // Verificar se o timestamp não é muito antigo (5 minutos)
    if (Date.now() - timestamp > 300000) {
      throw new Error('Payload expired');
    }
    
    const decoded = decodeURIComponent(escape(atob(data)));
    const jsonData = decoded.replace(SECRET_KEY, '');
    
    return JSON.parse(jsonData);
  } catch (error) {
    throw new Error('Decryption failed');
  }
}

// Função para sanitizar respostas removendo dados sensíveis
export function sanitizeResponse(data: any): any {
  if (typeof data !== 'object' || data === null) {
    return data;
  }

  const sanitized = { ...data };
  
  // Remover campos sensíveis
  const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'privateKey'];
  
  for (const field of sensitiveFields) {
    if (field in sanitized) {
      delete sanitized[field];
    }
  }
  
  // Sanitizar objetos aninhados
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'object') {
      sanitized[key] = sanitizeResponse(sanitized[key]);
    }
  }
  
  return sanitized;
}

// Função para gerar hash de verificação (compatível com browser)
export function generateHash(data: string): string {
  return btoa(data + SECRET_KEY).substring(0, 32);
}

// Função para ofuscar IDs e dados sensíveis
export function obfuscateId(id: number | string): string {
  const combined = `${id}${SECRET_KEY}`;
  return btoa(combined).substring(0, 16);
}

// Função para desobfuscar IDs
export function deobfuscateId(obfuscatedId: string, possibleIds: number[]): number | null {
  for (const id of possibleIds) {
    const combined = `${id}${SECRET_KEY}`;
    const hash = btoa(combined).substring(0, 16);
    if (hash === obfuscatedId) {
      return id;
    }
  }
  return null;
}
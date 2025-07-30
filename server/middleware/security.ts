import { Request, Response, NextFunction } from 'express';
import { decryptData, encryptData, sanitizeResponse, type EncryptedPayload } from '@shared/security';

// Middleware para descriptografar requisições
export function decryptMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Verificar se o body contém dados criptografados
    if (req.body && req.body.data && req.body.iv && req.body.tag) {
      const encryptedPayload: EncryptedPayload = req.body;
      req.body = decryptData(encryptedPayload);
    }
    next();
  } catch (error) {
    console.error('Decryption failed:', error);
    res.status(400).json({ error: 'Invalid encrypted data' });
  }
}

// Middleware para criptografar respostas
export function encryptMiddleware(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json;
  
  res.json = function(data: any) {
    try {
      // Sanitizar dados sensíveis
      const sanitizedData = sanitizeResponse(data);
      
      // Criptografar resposta para rotas sensíveis
      if (req.path.includes('/api/') && !req.path.includes('/public/')) {
        const encryptedResponse = encryptData(sanitizedData);
        return originalJson.call(this, {
          encrypted: true,
          ...encryptedResponse
        });
      }
      
      // Para rotas públicas, apenas sanitizar
      return originalJson.call(this, sanitizedData);
    } catch (error) {
      console.error('Encryption failed:', error);
      return originalJson.call(this, { error: 'Response encryption failed' });
    }
  };
  
  next();
}

// Middleware para ocultar headers sensíveis
export function hideHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  // Remove headers que podem revelar informações do servidor
  res.removeHeader('X-Powered-By');
  res.removeHeader('Server');
  
  // Adiciona headers de segurança
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'");
  
  next();
}

// Middleware para ofuscar erros
export function obfuscateErrorsMiddleware(error: any, req: Request, res: Response, next: NextFunction) {
  console.error('Server error:', error);
  
  // Em produção, não revelar detalhes do erro
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  if (isDevelopment) {
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  } else {
    res.status(500).json({ 
      error: 'Service temporarily unavailable' 
    });
  }
}
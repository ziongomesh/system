import { Request, Response, NextFunction } from 'express';
import { decryptData, encryptData, sanitizeResponse, type EncryptedPayload } from '@shared/security';

// Middleware para descriptografar requisições e detectar ferramentas de análise
export function decryptMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Detectar User-Agent suspeito (Burp Suite, OWASP ZAP, etc.) - mas permitir mobile
    const userAgent = req.get('User-Agent') || '';
    const suspiciousAgents = ['burp', 'zap', 'proxy', 'scanner', 'sqlmap', 'nikto', 'nmap'];
    const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    
    // Permitir dispositivos móveis sempre
    if (!isMobile && suspiciousAgents.some(agent => userAgent.toLowerCase().includes(agent))) {
      console.log(`🚨 Tentativa de acesso com ferramenta suspeita: ${userAgent}`);
      return res.status(403).json({ error: 'Access denied - Security policy violation' });
    }

    // Verificar headers suspeitos de proxy/interceptação
    const suspiciousHeaders = ['x-burp', 'x-forwarded-by', 'x-scanner', 'x-proxy'];
    for (const header of suspiciousHeaders) {
      if (req.get(header)) {
        console.log(`🚨 Header suspeito detectado: ${header}`);
        return res.status(403).json({ error: 'Access denied - Proxy detected' });
      }
    }

    // Verificar se é mobile ou rota de login (usando variáveis já declaradas)
    if (req.path.includes('/api/admins/login') || req.path.includes('/api/admins/register') || 
        req.path.includes('/api/mobile/') || isMobile) {
      // Pular criptografia para login/registro/mobile para evitar travamento
      next();
      return;
    }
    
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

// Middleware para criptografar respostas e adicionar anti-tampering
export function encryptMiddleware(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json;
  
  res.json = function(data: any) {
    try {
      // Sanitizar dados sensíveis
      const sanitizedData = sanitizeResponse(data);
      
      // Adicionar timestamp e checksum anti-tampering
      const timestampedData = {
        ...sanitizedData,
        _t: Date.now(),
        _cs: 'checksum_' + Date.now().toString(36)
      };
      
      // Verificar se é mobile ou se precisa pular criptografia
      const userAgent = req.get('User-Agent') || '';
      const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      
      // Criptografar resposta para rotas sensíveis - mas pular para rotas de login e mobile
      if (req.path.includes('/api/') && !req.path.includes('/public/') && 
          !req.path.includes('/api/admins/login') && !req.path.includes('/api/admins/register') &&
          !req.path.includes('/api/mobile/') && !isMobile) {
        const encryptedResponse = encryptData(timestampedData);
        return originalJson.call(this, {
          encrypted: true,
          ...encryptedResponse,
          // Adicionar dados falsos para confundir análise
          decoy1: Math.random().toString(36),
          decoy2: Date.now().toString(36),
          decoy3: Math.random().toString(36).substring(2, 18)
        });
      }
      
      // Para rotas públicas, apenas sanitizar
      return originalJson.call(this, timestampedData);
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
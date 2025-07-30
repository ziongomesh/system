import { Request, Response, NextFunction } from 'express';

// Sistema de rate limiting avançado
interface RateLimitStore {
  [key: string]: {
    requests: number;
    resetTime: number;
    blocked: boolean;
  };
}

const rateLimitStore: RateLimitStore = {};

// Configurações de rate limiting por rota
const rateLimitConfig = {
  '/api/login': { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5 tentativas por 15 min
  '/api/cnh-registrations': { maxRequests: 3, windowMs: 60 * 1000 }, // 3 CNHs por minuto
  '/api/admin': { maxRequests: 10, windowMs: 60 * 1000 }, // 10 req/min para admin
  'default': { maxRequests: 30, windowMs: 60 * 1000 } // 30 req/min padrão
};

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
  const route = req.path;
  const userAgent = req.get('User-Agent') || '';
  const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  
  // Determinar configuração de rate limit baseada no dispositivo
  const config = isMobile 
    ? { maxRequests: 100, windowMs: 60 * 1000 } // Mobile: 100 req/min
    : (rateLimitConfig[route as keyof typeof rateLimitConfig] || rateLimitConfig.default);
  
  const key = `${clientIp}:${route}`;
  const now = Date.now();
  
  // Inicializar ou resetar contador se janela expirou
  if (!rateLimitStore[key] || now > rateLimitStore[key].resetTime) {
    rateLimitStore[key] = {
      requests: 1,
      resetTime: now + config.windowMs,
      blocked: false
    };
    return next();
  }
  
  const store = rateLimitStore[key];
  store.requests++;
  
  // Verificar se excedeu limite
  if (store.requests > config.maxRequests) {
    store.blocked = true;
    console.log(`🚨 Rate limit excedido para IP ${clientIp} na rota ${route}`);
    
    // Bloquear temporariamente (dobrar tempo de bloqueio a cada excesso)
    const blockTime = config.windowMs * Math.pow(2, Math.floor(store.requests / config.maxRequests));
    store.resetTime = now + blockTime;
    
    return res.status(429).json({
      error: 'Too many requests',
      retryAfter: Math.ceil(blockTime / 1000)
    });
  }
  
  // Adicionar headers informativos
  res.set({
    'X-RateLimit-Limit': config.maxRequests.toString(),
    'X-RateLimit-Remaining': Math.max(0, config.maxRequests - store.requests).toString(),
    'X-RateLimit-Reset': Math.ceil(store.resetTime / 1000).toString()
  });
  
  next();
}

// Middleware para detectar padrões de ataque automatizado
export function antiAutomationMiddleware(req: Request, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
  const userAgent = req.get('User-Agent') || '';
  const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  
  // Permitir todos os dispositivos móveis sem restrições
  if (isMobile) {
    return next();
  }
  
  // Detectar padrões suspeitos apenas para desktop
  const suspiciousPatterns = [
    /python-requests/i,
    /curl/i,
    /wget/i,
    /postman/i,
    /insomnia/i,
    /^$/,  // User-Agent vazio
    /.{200,}/, // User-Agent muito longo
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(userAgent));
  
  if (isSuspicious) {
    console.log(`🚨 Padrão de automação detectado - IP: ${clientIp}, UA: ${userAgent}`);
    
    // Adicionar delay progressivo para requisições automatizadas
    const delay = Math.random() * 2000 + 1000; // 1-3 segundos de delay
    setTimeout(() => {
      res.status(403).json({
        error: 'Automated requests not allowed',
        message: 'Please use a web browser to access this service'
      });
    }, delay);
    return;
  }
  
  next();
}
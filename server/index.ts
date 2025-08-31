import dotenv from 'dotenv';
// Load environment variables from .env file
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { config } from "./config";
import { storage } from "./storage";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Cookie parser middleware
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  
  if (cookieHeader) {
    cookieHeader.split(';').forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) {
        req.cookies[name] = decodeURIComponent(value);
      }
    });
  }
  
  next();
});

// Removed request logging middleware to keep console clean

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Use configured port and host - force IPv4 for Windows compatibility
  server.listen(config.server.port, config.server.host, () => {
    log(`serving on port ${config.server.port}`);
    
    // Iniciar limpeza automática de RGs expirados
    startRgCleanupJob();
  });
})();

// Job periódico para limpeza de RGs expirados
function startRgCleanupJob() {
  console.log('🕒 Iniciando job de limpeza automática de RGs expirados...');
  
  // Executar limpeza imediatamente na inicialização
  performCleanup();
  
  // Executar limpeza a cada 24 horas (86400000 ms)
  setInterval(performCleanup, 24 * 60 * 60 * 1000);
  
  console.log('✅ Job de limpeza configurado para executar a cada 24 horas');
}

async function performCleanup() {
  try {
    console.log('🧹 Executando limpeza automática de RGs expirados...');
    
    const result = await storage.cleanupExpiredRgs();
    
    if (result.deletedCount > 0) {
      console.log(`🗑️ Limpeza concluída: ${result.deletedCount} RGs expirados removidos`);
      
      // Log dos RGs removidos
      result.deletedItems.forEach(rg => {
        console.log(`   - Removido: ${rg.nomeCompleto} (CPF: ${rg.cpf}) - Expirado em: ${rg.expiresAt}`);
      });
    } else {
      console.log('✅ Limpeza concluída: Nenhum RG expirado encontrado');
    }
    
    // Verificar RGs próximos do vencimento
    const expiringRgs = await storage.getExpiringRgs(7);
    if (expiringRgs.length > 0) {
      console.log(`⚠️ Aviso: ${expiringRgs.length} RGs expirarão nos próximos 7 dias:`);
      expiringRgs.forEach(rg => {
        console.log(`   - ${rg.nomeCompleto} (CPF: ${rg.cpf}) - Expira em: ${rg.expiresAt}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro durante limpeza automática de RGs:', error);
  }
}

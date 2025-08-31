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
    
    // Iniciar limpeza automática de documentos expirados
    startDocumentCleanupJob();
  });
})();

// Job periódico para limpeza de documentos expirados (CNH, Carteira, RG Digital)
function startDocumentCleanupJob() {
  console.log('🕒 Iniciando job de limpeza automática de documentos expirados...');
  
  // Executar limpeza imediatamente na inicialização
  performFullCleanup();
  
  // Executar limpeza a cada 24 horas (86400000 ms)
  setInterval(performFullCleanup, 24 * 60 * 60 * 1000);
  
  console.log('✅ Job de limpeza configurado para executar a cada 24 horas');
}

async function performFullCleanup() {
  console.log('🧹 Executando limpeza automática de TODOS os documentos expirados...');
  
  let totalDeleted = 0;
  
  try {
    // 1. Limpeza de CNH Digital
    console.log('📋 Limpando CNHs expirados...');
    const cnhResult = await storage.cleanupExpiredCnhRegistrations();
    totalDeleted += cnhResult.deletedCount;
    
    if (cnhResult.deletedCount > 0) {
      console.log(`🗑️ CNHs removidos: ${cnhResult.deletedCount}`);
      cnhResult.deletedItems.forEach(cnh => {
        console.log(`   - CNH: ${cnh.nome} (CPF: ${cnh.cpf}) - Expirado em: ${cnh.expiresAt}`);
      });
    } else {
      console.log('✅ Nenhum CNH expirado encontrado');
    }
    
    // 2. Limpeza de Carteira de Estudante
    console.log('🎓 Limpando Carteiras de Estudante expiradas...');
    const carteiraResult = await storage.cleanupExpiredCarteiraEstudante();
    totalDeleted += carteiraResult.deletedCount;
    
    if (carteiraResult.deletedCount > 0) {
      console.log(`🗑️ Carteiras removidas: ${carteiraResult.deletedCount}`);
      carteiraResult.deletedItems.forEach(carteira => {
        console.log(`   - Carteira: ${carteira.nomeCompleto} (CPF: ${carteira.cpf}) - Expirado em: ${carteira.expiresAt}`);
      });
    } else {
      console.log('✅ Nenhuma Carteira de Estudante expirada encontrada');
    }
    
    // 3. Limpeza de RG Digital  
    console.log('🪪 Limpando RGs Digitais expirados...');
    const rgResult = await storage.cleanupExpiredRgs();
    totalDeleted += rgResult.deletedCount;
    
    if (rgResult.deletedCount > 0) {
      console.log(`🗑️ RGs removidos: ${rgResult.deletedCount}`);
      rgResult.deletedItems.forEach(rg => {
        console.log(`   - RG: ${rg.nomeCompleto} (CPF: ${rg.cpf}) - Expirado em: ${rg.expiresAt}`);
      });
    } else {
      console.log('✅ Nenhum RG Digital expirado encontrado');
    }
    
    // Resumo final
    console.log(`🏁 LIMPEZA CONCLUÍDA: ${totalDeleted} documentos expirados removidos no total`);
    
    // Verificar documentos próximos do vencimento (próximos 7 dias)
    const expiringCnhs = await storage.getExpiringCnhRegistrations(7);
    const expiringCarteiras = await storage.getExpiringCarteiraEstudante(7);
    const expiringRgs = await storage.getExpiringRgs(7);
    
    const totalExpiring = expiringCnhs.length + expiringCarteiras.length + expiringRgs.length;
    
    if (totalExpiring > 0) {
      console.log(`⚠️ AVISO: ${totalExpiring} documentos expirarão nos próximos 7 dias:`);
      
      if (expiringCnhs.length > 0) {
        console.log(`   📋 CNHs: ${expiringCnhs.length}`);
        expiringCnhs.forEach(cnh => console.log(`      - ${cnh.nome} (${cnh.cpf}) - ${cnh.expiresAt}`));
      }
      
      if (expiringCarteiras.length > 0) {
        console.log(`   🎓 Carteiras: ${expiringCarteiras.length}`);
        expiringCarteiras.forEach(carteira => console.log(`      - ${carteira.nomeCompleto} (${carteira.cpf}) - ${carteira.expiresAt}`));
      }
      
      if (expiringRgs.length > 0) {
        console.log(`   🪪 RGs: ${expiringRgs.length}`);
        expiringRgs.forEach(rg => console.log(`      - ${rg.nomeCompleto} (${rg.cpf}) - ${rg.expiresAt}`));
      }
    } else {
      console.log('✅ Nenhum documento expirará nos próximos 7 dias');
    }
    
  } catch (error) {
    console.error('❌ Erro durante limpeza automática de documentos:', error);
  }
}

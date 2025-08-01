import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from 'ws';
import { storage } from "./storage";
import { db } from "./db";
import { admins, usuarios } from "../shared/schema";
import { isNotNull, eq } from "drizzle-orm";
import { insertUsuarioSchema, insertAdminSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import QRCode from "qrcode";
import crypto from 'crypto';
import { config } from './config';
import { encryptIP } from './crypto';
import { generateCnhPdfFinal, type CnhPdfData } from './pdf-final-generator';
import { generateCompleteCnhPdf, type CnhCompleteData } from './cnh-complete-generator';
import { hashPassword, verifyPassword, generateSessionToken, validatePassword, generateRandomKey } from './auth';

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "public", "uploads");
const basesDir = path.join(process.cwd(), "public", "bases");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
if (!fs.existsSync(basesDir)) {
  fs.mkdirSync(basesDir, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for CNH images
  },
  fileFilter: (req, file, cb) => {
    console.log('Multer - Processing file:', file.fieldname, file.originalname, file.mimetype);
    
    // Allow CNH matrices and regular images
    if (file.fieldname === 'cnhFinalEditada' || 
        file.fieldname === 'cnhMeio' || 
        file.fieldname === 'cnhVerso' ||
        file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }
    
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Helper function to generate random 8-digit password with unique digits
function generateRandomPassword(): string {
  // Gerar 8 números únicos (0-9)
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const selectedDigits = [];
  
  // Embaralhar e pegar 8 números únicos
  for (let i = 0; i < 8; i++) {
    const randomIndex = Math.floor(Math.random() * digits.length);
    selectedDigits.push(digits[randomIndex]);
    digits.splice(randomIndex, 1); // Remove o número selecionado
  }
  
  return selectedDigits.join('');
}

// Function to generate QR Code
async function generateQRCodeForUser(userId: number, cpfClean: string): Promise<string> {
  try {
    const qrCodeUrl = `${config.domain.qrBaseUrl}/conta.gov/app/informacoes_usuario.php?id=${userId}`;
    const qrCodePath = `uploads/${cpfClean}qrimg5.png`;
    const fullPath = path.join(process.cwd(), "public", qrCodePath);
    
    // Generate QR Code and save as PNG
    await QRCode.toFile(fullPath, qrCodeUrl, {
      type: 'png',
      width: 400,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    console.log(`✓ QR Code generated and saved: ${qrCodePath}`);
    return qrCodePath;
  } catch (error) {
    console.error('Error generating QR Code:', error);
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", express.static(uploadDir));
  
  // Serve preview files from previews directory
  const previewsDir = path.join(process.cwd(), "public", "previews");
  app.use("/previews", express.static(previewsDir, {
    setHeaders: (res, path) => {
      if (path.endsWith('.png')) {
        res.setHeader('Content-Type', 'image/png');
      }
    }
  }));
  
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { nome, email, password } = req.body;
      
      // Validate password requirements
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) {
        return res.status(400).json({ error: passwordValidation.message });
      }
      
      // Check if email already exists
      const existingAdmin = await storage.getAdminByEmail(email);
      if (existingAdmin) {
        return res.status(400).json({ error: "Email já está em uso" });
      }
      
      // Hash password and generate key
      const hashedPassword = await hashPassword(password);
      const key = generateRandomKey();
      
      // Create admin
      const newAdmin = await storage.createAdmin({
        nome,
        email,
        key,
        password: hashedPassword,
        rank: "revendedor"
      });
      
      res.status(201).json({
        message: "Conta criada com sucesso",
        admin: {
          id: newAdmin.id,
          nome: newAdmin.nome,
          email: newAdmin.email,
          rank: newAdmin.rank
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Simple middleware to check session
  const requireAuth = async (req: any, res: any, next: any) => {
    try {
      const sessionToken = req.headers.authorization?.replace('Bearer ', '') || 
                          req.session?.sessionToken ||
                          req.cookies?.sessionToken;
      
      if (!sessionToken) {
        return res.status(401).json({ error: "Token de sessão necessário" });
      }
      
      const admin = await storage.getAdminBySessionToken(sessionToken);
      if (!admin) {
        return res.status(401).json({ error: "Sessão inválida" });
      }
      
      req.admin = admin;
      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      res.status(500).json({ error: "Erro de autenticação" });
    }
  };

  // Auth status route
  app.get("/api/auth/status", async (req, res) => {
    try {
      const sessionToken = req.headers.authorization?.replace('Bearer ', '') || 
                          req.session?.sessionToken ||
                          req.cookies?.sessionToken;
      
      if (!sessionToken) {
        return res.status(401).json({ error: "Não autenticado" });
      }
      
      const admin = await storage.getAdminBySessionToken(sessionToken);
      if (!admin) {
        return res.status(401).json({ error: "Sessão inválida" });
      }
      
      // Return admin data without sensitive info
      const { password, sessionToken: token, ...safeAdmin } = admin;
      res.json(safeAdmin);
    } catch (error) {
      console.error("Auth status error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Find admin by email
      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }
      
      // Verify password
      const isValidPassword = await verifyPassword(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }
      
      // Generate session token
      const sessionToken = generateSessionToken();
      const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
      
      // Update admin session
      await storage.updateAdminSessionToken(admin.id, sessionToken, clientIP);
      
      res.json({
        message: "Login realizado com sucesso",
        sessionToken,
        admin: {
          id: admin.id,
          nome: admin.nome,
          email: admin.email,
          key: admin.key,
          creditos: admin.creditos,
          rank: admin.rank,
          profilePhoto: admin.profilePhoto
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      const sessionToken = req.headers.authorization?.replace('Bearer ', '') || 
                          req.session?.sessionToken ||
                          req.cookies?.sessionToken;
      if (sessionToken) {
        const admin = await storage.getAdminBySessionToken(sessionToken);
        if (admin) {
          await storage.updateAdminSessionToken(admin.id, null);
        }
      }
      // Clear cookie
      res.clearCookie('sessionToken');
      res.json({ message: "Logout realizado com sucesso" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Statistics and rankings routes
  app.get("/api/stats/dashboard", async (req, res) => {
    try {
      const totalCnh = await storage.getTotalCnhCount();
      const topRanking = await storage.getCnhRanking();
      
      res.json({
        totalCnh,
        topRanking: topRanking.slice(0, 10) // Top 10
      });
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ error: "Erro ao carregar estatísticas" });
    }
  });

  // Get fresh admin data (for credit updates)
  app.get("/api/admin/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const admin = await storage.getAdmin(parseInt(id));
      
      if (!admin) {
        return res.status(404).json({ error: "Admin não encontrado" });
      }
      
      // Return admin data without sensitive info
      const { password, sessionToken, ...safeAdmin } = admin;
      res.json(safeAdmin);
    } catch (error) {
      console.error("Get admin error:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Change admin password
  app.post("/api/admins/:id/change-password", requireAuth, async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const { newPassword } = req.body;

      if (!newPassword) {
        return res.status(400).json({ error: "Nova senha é obrigatória" });
      }

      // Validate password format (letters, numbers, special chars)
      if (!/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(newPassword)) {
        return res.status(400).json({ 
          error: "A senha deve ter pelo menos 8 caracteres com letras, números e caracteres especiais" 
        });
      }

      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);

      // Update admin password
      const success = await storage.updateAdminPassword(adminId, hashedPassword);
      
      if (!success) {
        return res.status(404).json({ error: "Admin não encontrado" });
      }

      console.log(`✅ Password updated for admin ID: ${adminId}`);
      res.json({ message: "Senha alterada com sucesso" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "Erro ao alterar senha" });
    }
  });

  app.get("/api/ranking/cnh", async (req, res) => {
    try {
      const ranking = await storage.getCnhRanking();
      res.json(ranking);
    } catch (error) {
      console.error("CNH ranking error:", error);
      res.status(500).json({ error: "Erro ao carregar ranking" });
    }
  });

  app.get("/api/stats/top-services", async (req, res) => {
    try {
      const topServices = await storage.getTopServices();
      res.json(topServices);
    } catch (error) {
      console.error("Top services error:", error);
      res.status(500).json({ error: "Erro ao carregar top serviços" });
    }
  });

  // Weekly top services with CNH at 100%
  app.get("/api/top-services/weekly", async (req, res) => {
    try {
      // Since other services are offline, show only CNH services at 100%
      const weeklyServices = [
        {
          serviceName: 'cnh_2024',
          serviceType: 'cnh_digital',
          weeklyCount: 100,
          displayName: 'CNH 2024',
          lastUsed: new Date().toISOString(),
          percentage: 100
        }
      ];
      
      res.json(weeklyServices);
    } catch (error) {
      console.error("Weekly services error:", error);
      res.status(500).json({ error: "Erro ao carregar serviços semanais" });
    }
  });

  // Top revendedores route
  app.get("/api/top-revendedores", async (req, res) => {
    try {
      const topRevendedores = await storage.getTopRevendedores();
      res.json(topRevendedores);
    } catch (error) {
      console.error("Top revendedores error:", error);
      res.status(500).json({ error: "Erro ao carregar top revendedores" });
    }
  });

  app.get("/api/history/services", async (req, res) => {
    try {
      const history = await storage.getServiceUsageHistory();
      res.json(history);
    } catch (error) {
      console.error("Service history error:", error);
      res.status(500).json({ error: "Erro ao carregar histórico" });
    }
  });

  // Repository access validation
  app.get("/api/validate-repository-access", async (req, res) => {
    try {
      const sessionToken = req.headers.authorization?.replace('Bearer ', '');
      if (!sessionToken) {
        return res.status(401).json({ error: "Token de sessão requerido" });
      }
      
      const admin = await storage.getAdminBySessionToken(sessionToken);
      if (!admin) {
        return res.status(401).json({ error: "Sessão inválida" });
      }
      
      // Check access: must have credits OR created CNHs, and correct rank
      const allowedRanks = ['dono', 'admin', 'revendedor'];
      const hasCredits = admin.creditos > 0;
      
      // Count CNHs created by this admin
      const cnhCount = await db.execute(`
        SELECT COUNT(*) as count FROM usuarios WHERE created_by = ${admin.id}
      `);
      const hasCnhs = parseInt(cnhCount.rows[0]?.count || '0') > 0;
      
      const hasAccess = allowedRanks.includes(admin.rank) && (hasCredits || hasCnhs);
      
      res.json({
        hasAccess,
        reason: !hasAccess ? "Você precisa ter créditos ou CNHs criadas para acessar o repositório" : null,
        admin: {
          creditos: admin.creditos,
          cnhCount: parseInt(cnhCount.rows[0]?.count || '0'),
          rank: admin.rank
        }
      });
    } catch (error) {
      console.error("Repository access validation error:", error);
      res.status(500).json({ error: "Erro ao validar acesso" });
    }
  });

  // Service usage tracking
  app.post("/api/service-usage", async (req, res) => {
    try {
      const { adminId, serviceName, adminName, serviceType } = req.body;
      
      if (!adminId || !serviceName || !adminName || !serviceType) {
        return res.status(400).json({ error: "adminId, serviceName, adminName e serviceType são obrigatórios" });
      }
      
      const usage = await storage.createServiceUsage({ 
        adminId: Number(adminId), 
        serviceName: String(serviceName),
        adminName: String(adminName),
        serviceType: String(serviceType)
      });
      res.status(201).json(usage);
    } catch (error) {
      console.error("Service usage tracking error:", error);
      res.status(500).json({ error: "Erro ao registrar uso do serviço" });
    }
  });

  // List files in uploads directory
  app.get("/api/uploads", (req, res) => {
    try {
      const files = fs.readdirSync(uploadDir);
      const imageFiles = files.filter(file => 
        /\.(jpg|jpeg|png|gif)$/i.test(file)
      ).map(file => ({
        name: file,
        url: `/uploads/${file}`,
        fullUrl: `http://127.0.0.1:5000/uploads/${file}`
      }));
      
      res.json({ files: imageFiles, total: imageFiles.length });
    } catch (error) {
      res.status(500).json({ error: "Erro ao listar arquivos" });
    }
  });
  
  // Serve images from public/images with correct MIME types
  app.use("/images", express.static(path.join(process.cwd(), "public", "images"), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.png')) {
        res.setHeader('Content-Type', 'image/png');
      } else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
        res.setHeader('Content-Type', 'image/jpeg');
      } else if (filePath.endsWith('.svg')) {
        res.setHeader('Content-Type', 'image/svg+xml');
      }
    }
  }));

  // Get CNH registration by ID
  app.get("/api/cnh/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const registration = await storage.getCnhRegistrationById(id);
      
      if (!registration) {
        return res.status(404).json({ message: "CNH registration not found" });
      }
      
      res.json(registration);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Preview CNH registration (generates matrices without saving to database)
  app.post("/api/cnh-registrations/preview", requireAuth, upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🔍 Generating CNH preview...');
      
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const cpf = req.body.cpf || '00000000000';
      const cpfClean = cpf.replace(/[^\d]/g, '');
      const timestamp = Date.now();
      
      // Temporary file naming for preview
      const previewId = `preview_${timestamp}_${cpfClean}`;
      
      // Create previews directory if it doesn't exist
      const previewsDir = path.join(process.cwd(), "public", "previews");
      if (!fs.existsSync(previewsDir)) {
        fs.mkdirSync(previewsDir, { recursive: true });
      }
      
      // Handle photo upload for preview - save in previews folder
      let fotoPath = null;
      if (files?.foto?.[0]) {
        fotoPath = `previews/${previewId}_foto.png`;
        const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
        fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
        console.log('✓ Preview photo saved:', fotoPath);
      }
      
      // Handle signature upload for preview - save in previews folder
      let assinaturaPath = null;
      if (files?.assinatura?.[0]) {
        assinaturaPath = `previews/${previewId}_assinatura.png`;
        const assinaturaFullPath = path.join(process.cwd(), "public", assinaturaPath);
        fs.writeFileSync(assinaturaFullPath, files.assinatura[0].buffer);
        console.log('✓ Preview signature saved:', assinaturaPath);
      }
      
      // Função para limpar arquivos temporários antigos (mais de 1 hora)
      const cleanOldPreviewFiles = () => {
        try {
          // Limpar apenas fotos e assinaturas antigas em uploads
          const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
          const files = fs.readdirSync(uploadsDir);
          const oneHourAgo = Date.now() - (60 * 60 * 1000);
          
          files.forEach(file => {
            if (file.startsWith('preview_') && (file.includes('_foto.') || file.includes('_assinatura.'))) {
              const filePath = path.join(uploadsDir, file);
              const stats = fs.statSync(filePath);
              if (stats.mtime.getTime() < oneHourAgo) {
                fs.unlinkSync(filePath);
                console.log(`🧹 Removed old preview file: ${file}`);
              }
            }
          });

          // Limpar matrizes preview antigas em uploads também
          files.forEach(file => {
            if (file.startsWith('preview_') && (file.includes('_limpa1.') || file.includes('_limpa2.') || file.includes('_limpa3.'))) {
              const filePath = path.join(uploadsDir, file);
              const stats = fs.statSync(filePath);
              if (stats.mtime.getTime() < oneHourAgo) {
                fs.unlinkSync(filePath);
                console.log(`🧹 Removed old preview matrix: ${file}`);
              }
            }
          });
        } catch (error) {
          console.log('Clean up warning:', (error as Error).message);
        }
      };

      // Executar limpeza automática
      cleanOldPreviewFiles();

      // Função para gerar MRZ corretamente - padrão FELIPE<<DA<<SILVA<<<<
      const generateMRZ = (nomeCompleto: string) => {
        if (!nomeCompleto) return 'FELIPE<<DA<<SILVA<<<<';
        
        // Limpar e dividir o nome - remover acentos
        const nomes = nomeCompleto.toUpperCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') // remover acentos
          .replace(/[^A-Z\s]/g, '') // manter apenas letras e espaços
          .split(' ')
          .filter(nome => nome.length > 0);
        
        if (nomes.length === 0) return 'FELIPE<<DA<<SILVA<<<<';
        
        // Formato MRZ correto: 
        // FELIPE DA SILVA → FELIPE<<DA<<SILVA<<<<
        // FELIPE DA SILVA MONTEIRO → FELIPE<<DA<<SILVA<<MONTEIRO<<<<
        // Entre nomes: << (duplo), Final: <<<< (quádruplo)
        const mrzName = nomes.join('<<');
        return mrzName + '<<<<';
      };
      
      // Generate real CNH matrices with actual templates
      
      const cnhData = {
        nome: req.body.nome || 'Nome Exemplo',
        dataNascimento: req.body.dataNascimento || '01/01/1990',
        categoria: req.body.categoria || 'B',
        dataEmissao: req.body.dataEmissao || new Date().toLocaleDateString('pt-BR'),
        dataValidade: req.body.dataValidade || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR'),
        numeroRegistro: req.body.numeroRegistro || '12345678901',
        rg: req.body.rg || '1234567 SSP/SP',
        cpf: cpfClean,
        nomePai: req.body.nomePai || req.body.pai || '',
        nomeMae: req.body.nomeMae || req.body.mae || '',
        observacoes: req.body.observacoes || req.body.obs || '',
        cidadeEstado: req.body.cidadeEstado || 'SÃO PAULO, SP',
        estadoPorExtenso: req.body.estadoPorExtenso || 'SÃO PAULO',
        uf: req.body.uf || 'SP',
        codigoSeguranca: req.body.codigoSeguranca || req.body.codigo_seguranca || '61400962388',
        renach: req.body.renach || 'SP007210567',
        espelho: req.body.espelho || '2185186246',
        matrizFinal: req.body.matrizFinal || generateMRZ(req.body.nome || 'FELIPE DA SILVA'),
        hab: req.body.hab || req.body.dataPrimeiraHab || req.body.primeiraHab || '15/10/2018', // Data da primeira habilitação
        docIdentidade: req.body.docIdentidade || req.body.rg || '1234567 SSP/SP'
      };
      
      // Debug font parameter
      console.log('🔍 Using Asul font natively (font selection removed)');
      const fontFamily = 'Asul'; // Always use Asul
      
      // Generate the three matrices (LIMPA1, LIMPA2, LIMPA3) - preview em previews
      const matrixPaths = {
        limpa1: `previews/${previewId}_limpa1.png`,
        limpa2: `previews/${previewId}_limpa2.png`,
        limpa3: `previews/${previewId}_limpa3.png`
      };
      
      // Template paths
      const templateLimpa1 = path.join(process.cwd(), 'public', 'images', 'limpa1.png');
      const templateLimpa2 = path.join(process.cwd(), 'public', 'images', 'limpa2.png');
      const templateLimpa3 = path.join(process.cwd(), 'public', 'images', 'limpa3.png');
      
      // Generate CNH with data overlay using Sharp (server-side)
      const generateCnhMatrix = async (templatePath: string, outputPath: string, matrixType: string) => {
        try {
          // Check if template exists
          if (!fs.existsSync(templatePath)) {
            console.log(`⚠️ Template not found: ${templatePath}, creating placeholder`);
            // Create a colored CNH-like placeholder
            const color = matrixType === 'LIMPA1' ? { r: 70, g: 130, b: 180 } : 
                         matrixType === 'LIMPA2' ? { r: 34, g: 139, b: 34 } : 
                         { r: 138, g: 43, b: 226 };
            
            await sharp({
              create: {
                width: 1011,
                height: 740,
                channels: 4,
                background: { ...color, alpha: 1 }
              }
            })
            .png()
            .toFile(outputPath);
            return;
          }
          
          // Start with template as base
          const compositeImages = [];
          
          // Add photo and signature ONLY for LIMPA1
          if (matrixType === 'LIMPA1') {
            // Add photo if provided
            if (fotoPath && fs.existsSync(path.join(process.cwd(), "public", fotoPath))) {
              const photoBuffer = await sharp(path.join(process.cwd(), "public", fotoPath))
                .resize(258, 345)
                .png()
                .toBuffer();
                
              compositeImages.push({
                input: photoBuffer,
                top: 280,
                left: 179
              });
            }
            
            // Add signature if provided
            if (assinaturaPath && fs.existsSync(path.join(process.cwd(), "public", assinaturaPath))) {
              const signatureBuffer = await sharp(path.join(process.cwd(), "public", assinaturaPath))
                .resize(243, 60)
                .png()
                .toBuffer();
                
              compositeImages.push({
                input: signatureBuffer,
                top: 637,
                left: 186
              });
            }
          }

          // Create text overlays using SVG
          const textOverlays = [];
          
          // Função de formatação de data para DD/MM/AAAA
          const formatDateToBrazilian = (dateStr: string) => {
            if (!dateStr) return '';
            if (dateStr.includes('/')) return dateStr;
            if (dateStr.includes('-')) {
              const parts = dateStr.split('-');
              if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
              }
            }
            return dateStr;
          };

          // Função de formatação de CPF
          const formatCPF = (cpf: string) => {
            if (!cpf) return '';
            const numbers = cpf.replace(/\D/g, '');
            if (numbers.length === 11) {
              return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
            }
            return cpf;
          };

          // LIMPA1: Configuração baseada no código CnhData fornecido
          if (matrixType === 'LIMPA1') {
            // Fonte Asul OFICIAL - sans-serif humanista barroca (Mariela Monsalve, 2010)
            const fontFamily = 'AsulOficial';
            console.log('🎨 LIMPA1 usando fonte Asul OFICIAL');
            
            // Nome (x: 190, y: 230) - usando Asul Bold sempre
            if (cnhData.nome) {
              textOverlays.push(`<text x="190" y="230" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.nome}</text>`);
            }
            
            // Data de Nascimento (x: 470, y: 290)
            if (cnhData.dataNascimento) {
              const nascimentoFormatado = formatDateToBrazilian(cnhData.dataNascimento);
              textOverlays.push(`<text x="470" y="290" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${nascimentoFormatado}</text>`);
            }
            
            // Primeira Habilitação (x: 830, y: 230)
            if (cnhData.hab) {
              const primeiraHabFormatada = formatDateToBrazilian(cnhData.hab);
              textOverlays.push(`<text x="830" y="230" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${primeiraHabFormatada}</text>`);
            }
            
            // Data de Emissão (x: 470, y: 350)
            if (cnhData.dataEmissao) {
              const dataEmissaoFormatada = formatDateToBrazilian(cnhData.dataEmissao);
              textOverlays.push(`<text x="470" y="350" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataEmissaoFormatada}</text>`);
            }
            
            // Data de Validade (x: 650, y: 350) - cor vermelha
            if (cnhData.dataValidade) {
              const dataValidadeFormatada = formatDateToBrazilian(cnhData.dataValidade);
              textOverlays.push(`<text x="650" y="350" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="red" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataValidadeFormatada}</text>`);
            }
            
            // RG (x: 470, y: 410)
            if (cnhData.rg) {
              textOverlays.push(`<text x="470" y="410" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.rg}</text>`);
            }
            
            // CPF formatado (x: 470, y: 470)
            if (cnhData.cpf) {
              const cpfFormatado = formatCPF(cnhData.cpf);
              textOverlays.push(`<text x="470" y="470" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cpfFormatado}</text>`);
            }
            
            // Número do Registro (x: 680, y: 470) - cor vermelha
            if (cnhData.numeroRegistro) {
              textOverlays.push(`<text x="680" y="470" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="red" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.numeroRegistro}</text>`);
            }
            
            // Categoria (x: 870, y: 470) - cor vermelha
            if (cnhData.categoria) {
              textOverlays.push(`<text x="870" y="470" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="red" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.categoria}</text>`);
            }
            
            // Nacionalidade (x: 470, y: 530)
            textOverlays.push(`<text x="470" y="530" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">BRASILEIRO(A)</text>`);
            
            // Nome do Pai (x: 470, y: 590)
            if (cnhData.nomePai) {
              textOverlays.push(`<text x="470" y="590" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.nomePai}</text>`);
            }
            
            // Nome da Mãe (x: 470, y: 650)
            if (cnhData.nomeMae) {
              textOverlays.push(`<text x="470" y="650" font-family="AsulOficial, Asul, Arial" font-size="20" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${cnhData.nomeMae}</text>`);
            }
            
            // Espelho da CNH rotacionado vertical (x: 130, y: 690)
            if (cnhData.espelho) {
              textOverlays.push(`<text x="130" y="690" font-family="AsulOficial, Asul, Arial" font-size="60" font-weight="700" fill="black" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;" transform="rotate(-90 130 690)">${cnhData.espelho}</text>`);
            }
            
          } else if (matrixType === 'LIMPA2') {
            // LIMPA2: Fonte Asul OFICIAL - sans-serif humanista barroca
            const fontFamily = 'AsulOficial';
            console.log('🎨 LIMPA2 usando fonte Asul OFICIAL');
            
            // Sempre usar a data de validade formatada para todas as categorias
            const dataFormatada = formatDateToBrazilian(cnhData.dataValidade) || '10/11/2020';
            
            // Campos de data das categorias - lado esquerdo (coordenadas do código original)
            if (cnhData.categoria?.includes('ACC')) {
              textOverlays.push(`<text x="310" y="75" font-family="AsulOficial, Asul, Arial" font-size="14" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('A')) {
              textOverlays.push(`<text x="310" y="105" font-family="AsulOficial, Asul, Arial" font-size="14" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('A1')) {
              textOverlays.push(`<text x="310" y="140" font-family="AsulOficial, Asul, Arial" font-size="14" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('B')) {
              textOverlays.push(`<text x="310" y="172" font-family="AsulOficial, Asul, Arial" font-size="14" font-weight="700" fill="#000000" style="font-family: AsulOficial, Asul, Arial; font-weight: 700;">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('B1')) {
              textOverlays.push(`<text x="310" y="213" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('C')) {
              textOverlays.push(`<text x="310" y="248" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('C1')) {
              textOverlays.push(`<text x="310" y="281" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            
            // Campos de data das categorias - lado direito (coordenadas do código original)
            if (cnhData.categoria?.includes('D')) {
              textOverlays.push(`<text x="725" y="70" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('D1')) {
              textOverlays.push(`<text x="725" y="110" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('BE')) {
              textOverlays.push(`<text x="725" y="145" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('CE')) {
              textOverlays.push(`<text x="725" y="180" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('C1E')) {
              textOverlays.push(`<text x="725" y="213" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('DE')) {
              textOverlays.push(`<text x="725" y="248" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('D1E')) {
              textOverlays.push(`<text x="725" y="281" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            
            // Observações (x: 179, y: 340)
            if (cnhData.observacoes) {
              textOverlays.push(`<text x="179" y="340" font-family="${fontFamily}" font-size="15" font-weight="bold" fill="#000000">${cnhData.observacoes}</text>`);
            }
            
            // Local de emissão (x: 185, y: 580)
            if (cnhData.cidadeEstado) {
              textOverlays.push(`<text x="185" y="580" font-family="${fontFamily}" font-size="22" font-weight="bold" fill="#000000">${cnhData.cidadeEstado}</text>`);
            }
            
            // Código de segurança (x: 780, y: 580)
            if (cnhData.codigoSeguranca) {
              textOverlays.push(`<text x="780" y="580" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cnhData.codigoSeguranca}</text>`);
            }
            
            // RENACH (x: 780, y: 600)
            if (cnhData.renach) {
              textOverlays.push(`<text x="780" y="600" font-family="${fontFamily}" font-size="19" font-weight="bold" fill="#000000">${cnhData.renach}</text>`);
            }
            
            // Estado por extenso (x: 390, y: 670)
            if (cnhData.estadoPorExtenso) {
              textOverlays.push(`<text x="390" y="670" font-family="${fontFamily}" font-size="40" font-weight="bold" fill="#000000">${cnhData.estadoPorExtenso}</text>`);
            }
            
            // Espelho da CNH rotacionado vertical (x: 130, y: 690)
            if (cnhData.espelho) {
              textOverlays.push(`<text x="130" y="690" font-family="${fontFamily}" font-size="60" font-weight="bold" fill="#000000" transform="rotate(-90 130 690)">${cnhData.espelho}</text>`);
            }
            
          } else if (matrixType === 'LIMPA3') {
            // LIMPA3: Fonte Asul OFICIAL - sans-serif humanista barroca
            const fontFamily = 'AsulOficial';
            console.log('🎨 LIMPA3 usando fonte Asul OFICIAL');
            
            // Usar matrizFinal que já foi gerada pela função generateMRZ
            let mrzText = cnhData.matrizFinal;
            
            // Usar CDATA para evitar problemas de parsing XML
            const mrzTextEscaped = `<![CDATA[${mrzText}]]>`;
            
            // Posição MRZ conforme especificado (x: 127, y: 545)
            if (mrzTextEscaped) {
              textOverlays.push(`<text x="127" y="545" font-family="${fontFamily}" font-size="32" font-weight="bold" fill="#373435">${mrzTextEscaped}</text>`);
            }
          }
          
          // Add text overlay as SVG if we have any text (for all matrices)
          if (textOverlays.length > 0) {
            const fontFamily = 'Asul'; // Always use Asul font
            
            // Add font definitions to SVG with base64 embedded fonts for server-side rendering
            const fontDefs = await (async () => {
              try {
                const asulPath = path.join(process.cwd(), 'public/fonts/Asul-Regular.ttf');
                const customPath = path.join(process.cwd(), 'public/fonts/custom-cnh.ttf');
                const courierPath = path.join(process.cwd(), 'public/fonts/Courier-New.ttf');
                
                let fontStyles = '';
                
                // USAR fonte Asul oficial - sans-serif humanista barroca por Mariela Monsalve (2010)
                // Buscar nos arquivos mais recentes do usuário primeiro
                const asulAttachedPaths = [
                  path.join(process.cwd(), 'attached_assets/Asul-Bold_1754083199890.ttf'),
                  path.join(process.cwd(), 'attached_assets/Asul_1754021871464.ttf'),
                  path.join(process.cwd(), 'attached_assets/Asul_1754015826893.ttf'),
                  path.join(process.cwd(), 'attached_assets/Asul_1754013963133.ttf')
                ];
                
                const asulLocalPaths = [
                  path.join(process.cwd(), 'public/fonts/Asul-Bold-NEW.ttf'),
                  path.join(process.cwd(), 'public/fonts/Asul-Bold.ttf'),
                  path.join(process.cwd(), 'public/fonts/Asul-Regular.ttf'),
                  asulPath
                ];
                
                let asulRegularData = null;
                let asulBoldData = null;
                let regularSource = '';
                let boldSource = '';
                
                // Primeiro: tentar arquivos attached_assets (mais recentes)
                for (let testPath of asulAttachedPaths) {
                  if (fs.existsSync(testPath)) {
                    if (testPath.includes('Bold') && !asulBoldData) {
                      asulBoldData = fs.readFileSync(testPath);
                      boldSource = testPath;
                    } else if (!testPath.includes('Bold') && !asulRegularData) {
                      asulRegularData = fs.readFileSync(testPath);
                      regularSource = testPath;
                    }
                  }
                }
                
                // Fallback: usar arquivos locais se necessário
                if (!asulRegularData) {
                  for (let testPath of asulLocalPaths.filter(p => !p.includes('Bold'))) {
                    if (fs.existsSync(testPath)) {
                      asulRegularData = fs.readFileSync(testPath);
                      regularSource = testPath;
                      break;
                    }
                  }
                }
                
                if (!asulBoldData) {
                  for (let testPath of asulLocalPaths.filter(p => p.includes('Bold'))) {
                    if (fs.existsSync(testPath)) {
                      asulBoldData = fs.readFileSync(testPath);
                      boldSource = testPath;
                      break;
                    }
                  }
                }
                
                if (asulRegularData && asulBoldData) {
                  const asulRegularBase64 = asulRegularData.toString('base64');
                  const asulBoldBase64 = asulBoldData.toString('base64');
                  
                  fontStyles += `
                    @font-face {
                      font-family: 'AsulOficial';
                      src: url('data:font/truetype;base64,${asulRegularBase64}') format('truetype');
                      font-weight: 400;
                      font-style: normal;
                      font-display: block;
                      font-feature-settings: "kern" 1, "liga" 1;
                    }
                    @font-face {
                      font-family: 'AsulOficial';
                      src: url('data:font/truetype;base64,${asulBoldBase64}') format('truetype');
                      font-weight: 700;
                      font-style: normal;
                      font-display: block;
                      font-feature-settings: "kern" 1, "liga" 1;
                    }
`;
                  console.log('🎨 ✅ FONTE ASUL OFICIAL CARREGADA');
                  console.log('📁 Regular:', regularSource);
                  console.log('📁 Bold:', boldSource);
                } else {
                  console.log('⚠️ Arquivos Asul não encontrados');
                }
                
                // Fallback para Google Fonts se arquivos locais não existirem
                if (!fs.existsSync(asulPath)) {
                  // Fallback para Google Fonts local se arquivo não existir
                  const googleFontPath = path.join(process.cwd(), 'public/fonts/Asul-Google.woff2');
                  if (fs.existsSync(googleFontPath)) {
                    const googleFont = fs.readFileSync(googleFontPath);
                    const googleBase64 = googleFont.toString('base64');
                    fontStyles += `
                      @font-face {
                        font-family: 'Asul';
                        src: url('data:font/woff2;base64,${googleBase64}') format('woff2');
                        font-weight: normal;
                        font-style: normal;
                        font-display: swap;
                      }`;
                    console.log('🎨 Fonte Asul carregada via Google Fonts local');
                  } else {
                    // Ultimate fallback para fonte sistema
                    fontStyles += `
                      @font-face {
                        font-family: 'Asul';
                        src: local('Arial'), local('Helvetica');
                        font-weight: normal;
                        font-style: normal;
                      }`;
                    console.log('🎨 Fonte Asul usando fallback sistema (Arial/Helvetica)');
                  }
                }
                
                if (fs.existsSync(courierPath)) {
                  const courierFont = fs.readFileSync(courierPath);
                  const courierBase64 = courierFont.toString('base64');
                  fontStyles += `
                    @font-face {
                      font-family: 'Courier New';
                      src: url('data:font/truetype;base64,${courierBase64}') format('truetype');
                      font-weight: normal;
                      font-style: normal;
                    }`;
                  console.log('🎨 Fonte Courier carregada via base64');
                }
                
                return `
                  <defs>
                    <style type="text/css"><![CDATA[${fontStyles}]]></style>
                  </defs>`;
              } catch (error) {
                console.log('Font loading error:', error);
                return '<defs></defs>';
              }
            })();
            
            const textSvg = `<svg width="1011" height="740" xmlns="http://www.w3.org/2000/svg">
              ${fontDefs}
              <rect width="1011" height="740" fill="transparent"/>
              ${textOverlays.join('\n              ')}
            </svg>`;
            
            // Add SVG directly (Sharp supports SVG input)
            compositeImages.push({
              input: Buffer.from(textSvg),
              top: 0,
              left: 0
            });
          }
          
          // Composite all images onto template
          let result = sharp(templatePath);
          
          if (compositeImages.length > 0) {
            result = result.composite(compositeImages);
          }
          
          // Save the final matrix
          await result.png().toFile(outputPath);
          console.log(`✓ Generated ${matrixType}:`, outputPath);
          
        } catch (error) {
          console.error(`Error generating ${matrixType}:`, error);
          
          // Special handling for LIMPA3 - método ultra-simples
          if (matrixType === 'LIMPA3') {
            console.log(`Creating LIMPA3 with ultra-simple method`);
            
            try {
              // Método 1: Apenas copiar template se existe
              if (fs.existsSync(templatePath)) {
                await sharp(templatePath)
                  .resize(1011, 740, { fit: 'fill' })
                  .png()
                  .toFile(outputPath);
                console.log(`✓ Generated ${matrixType} - template only:`, outputPath);
              } else {
                // Método 2: Criar imagem simples
                await sharp({
                  create: {
                    width: 1011,
                    height: 740,
                    channels: 3,
                    background: { r: 240, g: 240, b: 240 }
                  }
                })
                .png()
                .toFile(outputPath);
                console.log(`✓ Generated ${matrixType} - simple background:`, outputPath);
              }
              
              // Se chegou aqui, sucesso - tentar adicionar MRZ em segundo momento
              const mrzText = cnhData.matrizFinal;
              if (mrzText) {
                try {
                  // Usar CDATA para evitar problemas de parsing XML
                  const cleanMrzText = `<![CDATA[${mrzText.substring(0, 50)}]]>`;
                  
                  const fontFamily = 'Courier New'; // For MRZ use Courier New
                  
                  const textBuffer = Buffer.from(`<svg width="1011" height="740" xmlns="http://www.w3.org/2000/svg">
                    <text x="127" y="545" font-family="${fontFamily}" font-size="32" font-weight="bold" fill="#373435">${cleanMrzText}</text>
                  </svg>`);
                  
                  // Temporário para adicionar texto
                  const tempFile = outputPath.replace('.png', '_final.png');
                  await sharp(outputPath)
                    .composite([{ input: textBuffer, top: 0, left: 0 }])
                    .png()
                    .toFile(tempFile);
                  
                  // Substituir arquivo original
                  fs.renameSync(tempFile, outputPath);
                  console.log(`✓ Added MRZ to ${matrixType}:`, mrzText);
                } catch (textError) {
                  console.log(`MRZ text failed, but template created:`, (textError as Error).message);
                }
              }
              
              return;
            } catch (limpa3Error) {
              console.error(`All LIMPA3 methods failed:`, (limpa3Error as Error).message);
              // Criar arquivo roxo para debug
              await sharp({
                create: {
                  width: 1011,
                  height: 740,
                  channels: 3,
                  background: { r: 138, g: 43, b: 226 }
                }
              }).png().toFile(outputPath);
              console.log(`✓ Generated ${matrixType} - debug purple:`, outputPath);
              return;
            }
          }
          
          // Final fallback for other matrices
          if (matrixType !== 'LIMPA3' && fs.existsSync(templatePath)) {
            // Just copy the template for other matrices as fallback
            await sharp(templatePath).png().toFile(outputPath);
            console.log(`✓ Generated ${matrixType} as template fallback:`, outputPath);
            return;
          }
          
          // Final fallback: create a colored placeholder
          const color = matrixType === 'LIMPA1' ? { r: 70, g: 130, b: 180 } : 
                       matrixType === 'LIMPA2' ? { r: 34, g: 139, b: 34 } : 
                       { r: 138, g: 43, b: 226 };
                       
          await sharp({
            create: {
              width: 1011,
              height: 740,
              channels: 4,
              background: { ...color, alpha: 1 }
            }
          })
          .png()
          .toFile(outputPath);
        }
      };
      
      // Generate all three matrices - salva na pasta temp para preview
      await Promise.all([
        generateCnhMatrix(templateLimpa1, path.join(process.cwd(), "public", matrixPaths.limpa1), 'LIMPA1'),
        generateCnhMatrix(templateLimpa2, path.join(process.cwd(), "public", matrixPaths.limpa2), 'LIMPA2'),
        generateCnhMatrix(templateLimpa3, path.join(process.cwd(), "public", matrixPaths.limpa3), 'LIMPA3')
      ]);
      
      console.log('✓ Preview matrices generated');
      
      // Clean up preview matrix files after 30 minutes
      setTimeout(() => {
        [matrixPaths.limpa1, matrixPaths.limpa2, matrixPaths.limpa3].forEach(filePath => {
          if (filePath) {
            const fullPath = path.join(process.cwd(), "public", filePath);
            if (fs.existsSync(fullPath)) {
              fs.unlinkSync(fullPath);
              console.log('🗑️ Cleaned up preview matrix:', filePath);
            }
          }
        });
      }, 30 * 60 * 1000);
      
      res.json({
        success: true,
        previewUrl: `/previews/${previewId}`,
        matrices: matrixPaths,
        message: 'Preview gerado com sucesso'
      });
      
    } catch (error) {
      console.error('Error generating preview:', error);
      res.status(500).json({ 
        error: 'Erro ao gerar preview da CNH',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Create new CNH registration
  app.post("/api/cnh", requireAuth, upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 },
    { name: 'cnhFinalEditada', maxCount: 1 },
    { name: 'cnhMeio', maxCount: 1 },
    { name: 'cnhVerso', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🔗 Testing database connection before processing...');
      
      // Test database connection first
      try {
        const testCount = await storage.getTotalCnhCount();
        console.log('✅ Database connection OK, total records:', testCount);
      } catch (dbError) {
        console.error('❌ Database connection FAILED:', dbError);
        console.error('Database config:', {
          type: config.database.type,
          hostname: config.database.hostname,
          user: config.database.user,
          database: config.database.database,
          port: config.database.port
        });
        return res.status(500).json({ 
          error: 'Database connection failed', 
          details: dbError instanceof Error ? dbError.message : String(dbError) 
        });
      }
      
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Make photo optional for now (user might submit without files)
      console.log('Files received:', files);
      console.log('Raw form data - pai:', req.body.pai, 'mae:', req.body.mae, 'obs:', req.body.obs, 'font:', req.body.font);
      console.log('Files check - foto:', !!files?.foto?.[0]);
      console.log('Files object keys:', Object.keys(files || {}));
      console.log('🎨 Using Asul font natively');
      
      // Create test file to verify upload works
      if (!files || Object.keys(files).length === 0) {
        console.log('NO FILES RECEIVED - Creating test photo path');
        // If no file uploaded, create a test path to verify the system works
        const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
        const testFotoPath = `uploads/${cpfClean}img4.png`;
        console.log('TEST: Would save photo to:', testFotoPath);
      }

      // Helper function to extract date from "DD/MM/YYYY, CITY, STATE" format or "DD/MM/YYYY"
      const extractDateFromNascimento = (nascimento: string): string | null => {
        if (!nascimento) return null;
        const parts = nascimento.split(',');
        const datePart = parts[0]?.trim();
        if (!datePart) return null;
        
        // Convert DD/MM/YYYY to YYYY-MM-DD for SQL storage
        const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = datePart.match(dateRegex);
        if (match) {
          const [, day, month, year] = match;
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return null;
      };

      // Helper function to convert date format DD/MM/YYYY to YYYY-MM-DD
      const convertDateFormat = (dateStr: string): string => {
        if (!dateStr) return '';
        
        const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = dateStr.match(dateRegex);
        if (match) {
          const [, day, month, year] = match;
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return dateStr; // Return as is if not in DD/MM/YYYY format
      };

      // Remove campos que não existem na tabela
      const { localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto, ...bodyWithoutInvalidFields } = req.body;
      
      // Clean data conforme estrutura da tabela
      const cleanedData = {
        cpf: req.body.cpf.replace(/\D/g, ''),
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.genero || req.body.sexo || 'M', // Mapear genero para sexo
        senha: req.body.senha || 'temp123', // Senha temporária se não fornecida
        categoria: req.body.categoria,
        dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
        dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
        numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
        numeroRegistro: req.body.numeroRegistro,
        nomePai: req.body.espelho, // espelho vai para nome_pai
        nomeMae: req.body.localEmissao, // local de emissão vai para nome_mae
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento), // apenas a data
        docIdentidade: req.body.docIdentidade,
        pai: req.body.pai, // Nome do pai
        mae: req.body.mae, // Nome da mãe
        obs: req.body.obs, // Observações
        hab: convertDateFormat(req.body.hab) || req.body.hab, // Data da primeira habilitação
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
      };

      // Skip validation for now and proceed with creating the CNH registration
      console.log('✓ Skipping validation, proceeding with CNH creation...');
      
      // Debug: verificar se chegaram as matrizes do frontend
      console.log('🔍 Debug - Files received:');
      console.log('- cnhFinalEditada:', !!files?.cnhFinalEditada?.[0], files?.cnhFinalEditada?.[0]?.size);
      console.log('- cnhMeio:', !!files?.cnhMeio?.[0], files?.cnhMeio?.[0]?.size);
      console.log('- cnhVerso:', !!files?.cnhVerso?.[0], files?.cnhVerso?.[0]?.size);

      // PRIMEIRO: Processar as matrizes ANTES de verificar CPF existente
      const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
      
      // Process CNH matrices first (antes da verificação de CPF)
      if (!files?.cnhFinalEditada?.[0] || !files?.cnhMeio?.[0] || !files?.cnhVerso?.[0]) {
        console.log('❌ ERRO: Matrizes não foram recebidas do frontend');
        return res.status(400).json({ message: "Gere o preview antes de criar a CNH" });
      }



      // Copiar matrizes do preview para uploads com nomes corretos
      let foto1Path = null; // cpfimg1
      let foto2Path = null; // cpfimg2
      let foto3Path = null; // cpfimg3

      // Buscar o último preview gerado para esse CPF
      const previewDir = path.join(process.cwd(), "public", "previews");
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      
      try {
        const previewFiles = fs.readdirSync(previewDir);
        const cpfPreviewFiles = previewFiles.filter(file => file.includes(cpfClean));
        
        if (cpfPreviewFiles.length > 0) {
          // Encontrar o preview mais recente
          const latestPreview = cpfPreviewFiles
            .filter(file => file.includes('limpa1'))
            .sort()
            .pop();
          
          if (latestPreview) {
            const previewId = latestPreview.split('_')[1]; // Extrair ID do preview
            
            // Copiar LIMPA1
            const limpa1Source = path.join(previewDir, `preview_${previewId}_${cpfClean}_limpa1.png`);
            const limpa1Dest = path.join(uploadsDir, `${cpfClean}img1.png`);
            if (fs.existsSync(limpa1Source)) {
              fs.copyFileSync(limpa1Source, limpa1Dest);
              foto1Path = `uploads/${cpfClean}img1.png`;
              console.log('✓ LIMPA1 copiado:', foto1Path);
            }
            
            // Copiar LIMPA2
            const limpa2Source = path.join(previewDir, `preview_${previewId}_${cpfClean}_limpa2.png`);
            const limpa2Dest = path.join(uploadsDir, `${cpfClean}img2.png`);
            if (fs.existsSync(limpa2Source)) {
              fs.copyFileSync(limpa2Source, limpa2Dest);
              foto2Path = `uploads/${cpfClean}img2.png`;
              console.log('✓ LIMPA2 copiado:', foto2Path);
            }
            
            // Copiar LIMPA3
            const limpa3Source = path.join(previewDir, `preview_${previewId}_${cpfClean}_limpa3.png`);
            const limpa3Dest = path.join(uploadsDir, `${cpfClean}img3.png`);
            if (fs.existsSync(limpa3Source)) {
              fs.copyFileSync(limpa3Source, limpa3Dest);
              foto3Path = `uploads/${cpfClean}img3.png`;
              console.log('✓ LIMPA3 copiado:', foto3Path);
            }
          }
        }
      } catch (error) {
        console.error('Erro ao copiar matrizes do preview:', error);
      }

      // Processar foto principal (cpfimg4)
      let foto4Path = null;
      if (files?.foto?.[0]) {
        foto4Path = `uploads/${cpfClean}img4.png`;
        const fotoFullPath = path.join(process.cwd(), "public", foto4Path);
        fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
        console.log('✓ Foto principal saved as cpfimg4:', foto4Path);
      }

      // AGORA verificar se CPF já existe
      const existingRegistration = await storage.getCnhRegistrationByCpf(cleanedData.cpf);
      if (existingRegistration) {
        console.log('✓ CPF encontrado, substituindo registro existente...');
        
        // Atualizar dados completos incluindo as matrizes processadas
        const updatedData = { 
          ...cleanedData,
          cpf: cpfClean,
          sexo: req.body.genero || req.body.sexo || 'M',
          dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
          dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
          dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
          hab: convertDateFormat(req.body.hab) || req.body.hab,
          pai: req.body.pai,
          mae: req.body.mae,
          obs: req.body.obs,
          nomeMae: req.body.localEmissao,
          nomePai: req.body.espelho,
          numeroHabilitacao: req.body.numeroRegistro,
          foto: foto4Path,     // Foto principal
          foto1: foto1Path,    // cpfimg1 - LIMPA1
          foto2: foto2Path,    // cpfimg2 - LIMPA2
          foto3: foto3Path,    // cpfimg3 - LIMPA3
          codigo_seguranca: req.body.codigo_seguranca,
          renach: req.body.renach,
        };
        
        // Gerar QR Code
        const qrCodePath = await generateQRCodeForUser(existingRegistration.id, cpfClean);
        (updatedData as any).qrcode = qrCodePath || null;
        
        // Atualizar registro no banco
        const updated = await storage.updateCnhRegistration(existingRegistration.id, updatedData);
        
        // Gerar PDF simples
        try {
          const pdfData: CnhPdfData = {
            cpf: cpfClean,
            nome: req.body.nome || '',
            uf: req.body.uf || 'SP',
            dataNascimento: req.body.dataNascimento || '',
            dataEmissao: req.body.dataEmissao || '',
            dataValidade: req.body.dataValidade || '',
            docIdentidade: req.body.docIdentidade || '',
            numeroRegistro: req.body.numeroRegistro || '',
            categoria: req.body.categoria || '',
            pai: req.body.pai || '',
            mae: req.body.mae || '',
            foto1Path: path.join(process.cwd(), 'public', foto1Path || ''),
            foto2Path: path.join(process.cwd(), 'public', foto2Path || ''),
            foto3Path: path.join(process.cwd(), 'public', foto3Path || ''),
            qrcodePath: path.join(process.cwd(), 'public', qrCodePath || '')
          };

          const pdfPath = await generateCnhPdfFinal(pdfData);
          console.log('✓ PDF final gerado com template:', pdfPath);
        } catch (pdfError) {
          console.error('Erro ao gerar PDF:', pdfError);
        }
        
        // GERAR PDF COMPLETO com base.png + matrizes
        try {
          console.log('🔧 Gerando PDF completo com base.png + matrizes + QR...');
          const primeiroNome = req.body.nome.split(' ')[0].toUpperCase();
          const completePdfResult = await generateCompleteCnhPdf({
            cpf: cpfClean,
            foto1Path: foto1Path || '',    // cpfimg1
            foto2Path: foto2Path || '',    // cpfimg2  
            foto3Path: foto3Path || '',    // cpfimg3
            qrcodePath: qrCodePath || ''   // cpfqrimg5
          });
          console.log(`✅ PDF completo CNH_DIGITAL_${primeiroNome}.pdf gerado com sucesso!`);
        } catch (error) {
          console.error('Erro ao gerar PDF completo:', error);
        }
        
        return res.json({
          ...updated,
          qrcode: qrCodePath || null,
          pdf: `uploads/${cpfClean}.pdf`,
          senha: req.body.senha || generateRandomPassword()
        });
      }

      // Verificar créditos do admin ANTES de criar CNH
      let createdBy = null;
      let adminCreator = null;
      try {
        const sessionToken = req.headers.authorization?.replace('Bearer ', '');
        console.log('🔍 Session token recebido:', sessionToken ? 'Sim' : 'Não');
        
        if (sessionToken) {
          const admin = await storage.getAdminBySessionToken(sessionToken);
          console.log('🔍 Admin encontrado:', admin ? admin.nome : 'Nenhum');
          
          if (admin) {
            createdBy = admin.id;
            adminCreator = admin;
            console.log('✓ CNH criada por admin:', admin.nome, 'ID:', admin.id, 'Créditos:', admin.creditos);
            
            // Verificar se admin tem créditos suficientes
            if (admin.creditos <= 0) {
              return res.status(400).json({ message: "Créditos insuficientes para criar CNH" });
            }
          } else {
            console.log('⚠️ Admin não encontrado com token:', sessionToken);
          }
        } else {
          console.log('⚠️ Nenhum token de autorização fornecido');
        }
      } catch (error) {
        console.log('❌ Erro ao verificar admin:', error);
      }

      // Continuar criação normal para CPF novo
      const finalRegistrationData = {
        cpf: cpfClean,
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.genero || req.body.sexo || 'M',
        categoria: req.body.categoria,
        dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
        dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
        numeroRegistro: req.body.numeroRegistro,
        numeroHabilitacao: req.body.numeroRegistro,
        foto: foto4Path || undefined,
        foto1: foto1Path || undefined,
        foto2: foto2Path || undefined,
        foto3: foto3Path || undefined,
        pai: req.body.pai || "nada",
        mae: req.body.mae || "nada",
        nomePai: req.body.espelho,
        renach: req.body.renach,
        createdBy: createdBy
      };

      console.log("Final registration data to save:", JSON.stringify(finalRegistrationData, null, 2));
      console.log("Photo paths - foto:", foto4Path, "foto1:", foto1Path, "foto2:", foto2Path, "foto3:", foto3Path);

      // Create expiration date (45 days from now)
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 45);
      const expirationDateString = expirationDate.toISOString().split('T')[0];
      console.log("Creating CNH with expiration date:", expirationDateString);

      // Create the registration with expiration
      const newRegistration = await storage.createCnhRegistration({
        ...finalRegistrationData,
        dataExpiracao: expirationDateString,
        senha: req.body.senha || generateRandomPassword()
      });

      console.log("Storage - Created registration:", {
        id: newRegistration.id,
        nome: newRegistration.nome,
        cpf: newRegistration.cpf
      });

      // Generate QR Code
      const qrCodePath = await generateQRCodeForUser(newRegistration.id, cpfClean);
      
      // Update registration with QR code path
      await storage.updateCnhRegistration(newRegistration.id, { qrcode: qrCodePath });

      // Generate PDF simples
      try {
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: req.body.nome || '',
          uf: req.body.uf || 'SP',
          dataNascimento: req.body.dataNascimento || '',
          dataEmissao: req.body.dataEmissao || '',
          dataValidade: req.body.dataValidade || '',
          docIdentidade: req.body.docIdentidade || '',
          numeroRegistro: req.body.numeroRegistro || '',
          categoria: req.body.categoria || '',
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          foto1Path: path.join(process.cwd(), 'public', foto1Path || ''),
          foto2Path: path.join(process.cwd(), 'public', foto2Path || ''),
          foto3Path: path.join(process.cwd(), 'public', foto3Path || ''),
          qrcodePath: path.join(process.cwd(), 'public', qrCodePath || '')
        };

        const pdfPath = await generateCnhPdfFinal(pdfData);
        console.log('✓ PDF final gerado com template:', pdfPath);
      } catch (pdfError) {
        console.error('Erro ao gerar PDF:', pdfError);
      }
      
      // GERAR PDF COMPLETO com base.png + matrizes
      try {
        console.log('🔧 Gerando PDF completo com base.png + matrizes + QR...');
        const primeiroNome = req.body.nome.split(' ')[0].toUpperCase();
        const completePdfResult = await generateCompleteCnhPdf({
          cpf: cpfClean,
          foto1Path: foto1Path || '',    // cpfimg1
          foto2Path: foto2Path || '',    // cpfimg2  
          foto3Path: foto3Path || '',    // cpfimg3
          qrcodePath: qrCodePath || ''   // cpfqrimg5
        });
        console.log(`✅ PDF completo CNH_DIGITAL_${primeiroNome}.pdf gerado com sucesso!`);
      } catch (error) {
        console.error('Erro ao gerar PDF completo:', error);
      }

      // Descontar 1 crédito do admin após criação da CNH
      if (adminCreator) {
        try {
          await storage.updateAdmin(adminCreator.id, {
            creditos: adminCreator.creditos - 1
          });
          console.log('✓ 1 crédito descontado do admin:', adminCreator.nome, 'Saldo anterior:', adminCreator.creditos, 'Novo saldo:', adminCreator.creditos - 1);
        } catch (error) {
          console.log('⚠️ Erro ao descontar crédito:', error);
        }
      }

      // Send WebSocket notification
      if ((global as any).broadcastToClients) {
        (global as any).broadcastToClients('cnh_created', {
          id: newRegistration.id,
          cpf: newRegistration.cpf,
          nome: newRegistration.nome
        });
      }

      res.status(201).json({
        message: "CNH registration created successfully",
        id: newRegistration.id,
        cpf: newRegistration.cpf,
        nome: newRegistration.nome,
        qrcode: qrCodePath,
        pdf: `uploads/${cpfClean}.pdf`,
        senha: req.body.senha || generateRandomPassword()
      });
    } catch (error) {
      console.error("Error in CNH creation:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Route to fetch a CNH registration by ID
  app.get("/api/cnh-detail/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const registration = await storage.getCnhRegistrationById(id);
      
      if (!registration) {
        return res.status(404).json({ error: "CNH registration not found" });
      }
      
      res.json(registration);
    } catch (error) {
      console.error('Error fetching CNH registration:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Route to edit existing CNH registration
  app.put("/api/cnh/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updatedRegistration = await storage.updateCnhRegistration(id, req.body);
      res.json(updatedRegistration);
    } catch (error) {
      console.error("Error updating CNH registration:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('🔗 WebSocket client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log('📨 WebSocket message received:', data);
        
        // Handle different message types
        if (data.type === 'subscribe') {
          // Client is subscribing to updates
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('🔌 WebSocket client disconnected');
    });
  });

  // Global function to broadcast updates to all connected clients
  (global as any).broadcastUpdate = (type: string, data: any) => {
    const message = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Export broadcast function for use in other modules
  (global as any).broadcastToClients = (global as any).broadcastUpdate;
  
  return httpServer;
}

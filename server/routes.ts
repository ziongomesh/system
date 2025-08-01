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
      const sessionToken = req.headers.authorization?.replace('Bearer ', '');
      if (sessionToken) {
        const admin = await storage.getAdminBySessionToken(sessionToken);
        if (admin) {
          await storage.updateAdminSessionToken(admin.id, null);
        }
      }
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
      const { adminId, serviceName } = req.body;
      
      if (!adminId || !serviceName) {
        return res.status(400).json({ error: "adminId e serviceName são obrigatórios" });
      }
      
      const usage = await storage.createServiceUsage({ adminId, serviceName });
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
      const registration = await storage.getCnhRegistration(id);
      
      if (!registration) {
        return res.status(404).json({ message: "CNH registration not found" });
      }
      
      res.json(registration);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Preview CNH registration (generates matrices without saving to database)
  app.post("/api/cnh-registrations/preview", upload.fields([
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
          console.log('Clean up warning:', error.message);
        }
      };

      // Executar limpeza automática
      cleanOldPreviewFiles();

      // Função para gerar MRZ corretamente - padrão FELIPE<<DA<<SILVA<<<<
      const generateMRZ = (nomeCompleto) => {
        if (!nomeCompleto) return 'FELIPE<<DA<<SILVA<<<<';
        
        // Limpar e dividir o nome - remover acentos
        const nomes = nomeCompleto.toUpperCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') // remover acentos
          .replace(/[^A-Z\s]/g, '') // manter apenas letras e espaços
          .split(' ')
          .filter(nome => nome.length > 0);
        
        if (nomes.length === 0) return 'FELIPE<<DA<<SILVA<<<<';
        
        // Formato MRZ correto: SEMPRE << (dois) depois de cada palavra + <<<< (quatro) no final
        // FELIPE DA SILVA → FELIPE<<DA<<SILVA<<<<
        // FELIPE DA SILVA MONTEIRO → FELIPE<<DA<<SILVA<<MONTEIRO<<<<
        let mrz = '';
        for (let i = 0; i < nomes.length; i++) {
          mrz += nomes[i] + '<<';
        }
        // Adicionar << extras para completar 4 no final
        mrz += '<<';
        return mrz;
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
          const formatDateToBrazilian = (dateStr) => {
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
          const formatCPF = (cpf) => {
            if (!cpf) return '';
            const numbers = cpf.replace(/\D/g, '');
            if (numbers.length === 11) {
              return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
            }
            return cpf;
          };

          // LIMPA1: Configuração baseada no código CnhData fornecido
          if (matrixType === 'LIMPA1') {
            // Usar fonte Asul como especificado
            const fontFamily = 'Asul, Arial, sans-serif';
            
            // Nome (x: 190, y: 230)
            if (cnhData.nome) {
              textOverlays.push(`<text x="190" y="230" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cnhData.nome}</text>`);
            }
            
            // Data de Nascimento (x: 470, y: 290)
            if (cnhData.dataNascimento) {
              const nascimentoFormatado = formatDateToBrazilian(cnhData.dataNascimento);
              textOverlays.push(`<text x="470" y="290" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${nascimentoFormatado}</text>`);
            }
            
            // Primeira Habilitação (x: 830, y: 230)
            if (cnhData.hab) {
              const primeiraHabFormatada = formatDateToBrazilian(cnhData.hab);
              textOverlays.push(`<text x="830" y="230" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${primeiraHabFormatada}</text>`);
            }
            
            // Data de Emissão (x: 470, y: 350)
            if (cnhData.dataEmissao) {
              const dataEmissaoFormatada = formatDateToBrazilian(cnhData.dataEmissao);
              textOverlays.push(`<text x="470" y="350" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${dataEmissaoFormatada}</text>`);
            }
            
            // Data de Validade (x: 650, y: 350) - cor vermelha
            if (cnhData.dataValidade) {
              const dataValidadeFormatada = formatDateToBrazilian(cnhData.dataValidade);
              textOverlays.push(`<text x="650" y="350" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="red">${dataValidadeFormatada}</text>`);
            }
            
            // RG (x: 470, y: 410)
            if (cnhData.rg) {
              textOverlays.push(`<text x="470" y="410" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cnhData.rg}</text>`);
            }
            
            // CPF formatado (x: 470, y: 470)
            if (cnhData.cpf) {
              const cpfFormatado = formatCPF(cnhData.cpf);
              textOverlays.push(`<text x="470" y="470" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cpfFormatado}</text>`);
            }
            
            // Número do Registro (x: 680, y: 470) - cor vermelha
            if (cnhData.numeroRegistro) {
              textOverlays.push(`<text x="680" y="470" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="red">${cnhData.numeroRegistro}</text>`);
            }
            
            // Categoria (x: 870, y: 470) - cor vermelha
            if (cnhData.categoria) {
              textOverlays.push(`<text x="870" y="470" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="red">${cnhData.categoria}</text>`);
            }
            
            // Nacionalidade (x: 470, y: 530)
            textOverlays.push(`<text x="470" y="530" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">BRASILEIRO(A)</text>`);
            
            // Nome do Pai (x: 470, y: 590)
            if (cnhData.nomePai) {
              textOverlays.push(`<text x="470" y="590" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cnhData.nomePai}</text>`);
            }
            
            // Nome da Mãe (x: 470, y: 650)
            if (cnhData.nomeMae) {
              textOverlays.push(`<text x="470" y="650" font-family="${fontFamily}" font-size="20" font-weight="bold" fill="#000000">${cnhData.nomeMae}</text>`);
            }
            
            // Espelho da CNH rotacionado vertical (x: 130, y: 690)
            if (cnhData.espelho) {
              textOverlays.push(`<text x="130" y="690" font-family="${fontFamily}" font-size="60" font-weight="bold" fill="black" transform="rotate(-90 130 690)">${cnhData.espelho}</text>`);
            }
            
          } else if (matrixType === 'LIMPA2') {
            // LIMPA2: Configuração baseada no código CnhMeioData fornecido
            const fontFamily = 'Asul, Arial, sans-serif';
            
            // Sempre usar a data de validade formatada para todas as categorias
            const dataFormatada = formatDateToBrazilian(cnhData.dataValidade) || '10/11/2020';
            
            // Campos de data das categorias - lado esquerdo (coordenadas do código original)
            if (cnhData.categoria?.includes('ACC')) {
              textOverlays.push(`<text x="310" y="75" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('A')) {
              textOverlays.push(`<text x="310" y="105" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('A1')) {
              textOverlays.push(`<text x="310" y="140" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
            }
            if (cnhData.categoria?.includes('B')) {
              textOverlays.push(`<text x="310" y="172" font-family="${fontFamily}" font-size="14" font-weight="bold" fill="#000000">${dataFormatada}</text>`);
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
            // LIMPA3: Configuração baseada no código CnhVersoData fornecido - apenas MRZ
            
            // Usar matrizFinal que já foi gerada pela função generateMRZ
            let mrzText = cnhData.matrizFinal;
            
            // Usar CDATA para evitar problemas de parsing XML
            const mrzTextEscaped = `<![CDATA[${mrzText}]]>`;
            
            // Posição MRZ conforme especificado (x: 127, y: 545)
            if (mrzTextEscaped) {
              textOverlays.push(`<text x="127" y="545" font-family="Asul, monospace" font-size="32" font-weight="bold" fill="#373435">${mrzTextEscaped}</text>`);
            }
          }
          
          // Add text overlay as SVG if we have any text (for all matrices)
          if (textOverlays.length > 0) {
            const textSvg = `<svg width="1011" height="740" xmlns="http://www.w3.org/2000/svg">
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
                  
                  const textBuffer = Buffer.from(`<svg width="1011" height="740" xmlns="http://www.w3.org/2000/svg">
                    <text x="127" y="545" font-family="monospace" font-size="32" font-weight="bold" fill="#373435">${cleanMrzText}</text>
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
                  console.log(`MRZ text failed, but template created:`, textError.message);
                }
              }
              
              return;
            } catch (limpa3Error) {
              console.error(`All LIMPA3 methods failed:`, limpa3Error.message);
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
  app.post("/api/cnh", upload.fields([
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
      console.log('Raw form data - pai:', req.body.pai, 'mae:', req.body.mae, 'obs:', req.body.obs);
      console.log('Files check - foto:', !!files?.foto?.[0]);
      console.log('Files object keys:', Object.keys(files || {}));
      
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

      // Verificar se os arquivos são realmente PNG
      const convertHtmlToPng = async (buffer: Buffer, outputPath: string) => {
        const data = buffer.toString();
        
        if (data.startsWith('<!DOCTYPE html>') || data.startsWith('<html')) {
          // É HTML, precisa extrair a imagem
          const base64Match = data.match(/data:image\/png;base64,([^"']+)/);
          if (base64Match) {
            const imageBuffer = Buffer.from(base64Match[1], 'base64');
            await sharp(imageBuffer).png().toFile(outputPath);
            return imageBuffer;
          } else {
            throw new Error('Não foi possível extrair a imagem do HTML');
          }
        } else {
          // É um arquivo de imagem direto
          await sharp(buffer).png().toFile(outputPath);
          return buffer;
        }
      };

      // Salvar as 3 matrizes: cpfimg1, cpfimg2, cpfimg3
      let foto1Path = null; // cpfimg1
      let foto2Path = null; // cpfimg2
      let foto3Path = null; // cpfimg3

      if (files?.cnhFinalEditada?.[0]) {
        const cnhFinalPath = `uploads/${cpfClean}img1.png`; // cpfimg1
        const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhFinalEditada[0].buffer, fullPath);
          
          foto1Path = cnhFinalPath;
          console.log('✓ cpfimg1 (LIMPA1) saved:', cnhFinalPath);
        } catch (error) {
          console.error('Error converting LIMPA1:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA1" });
        }
      }
      
      if (files?.cnhMeio?.[0]) {
        const cnhMeioPath = `uploads/${cpfClean}img2.png`; // cpfimg2
        const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhMeio[0].buffer, fullPath);
          
          foto2Path = cnhMeioPath;
          console.log('✓ cpfimg2 (LIMPA2) saved:', cnhMeioPath);
        } catch (error) {
          console.error('Error converting LIMPA2:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA2" });
        }
      }
      
      if (files?.cnhVerso?.[0]) {
        const cnhVersoPath = `uploads/${cpfClean}img3.png`; // cpfimg3
        const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhVerso[0].buffer, fullPath);
          
          foto3Path = cnhVersoPath;
          console.log('✓ cpfimg3 (LIMPA3) saved:', cnhVersoPath);
        } catch (error) {
          console.error('Error converting LIMPA3:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA3" });
        }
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
        // Update existing registration instead of throwing error
        const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
        const updatedData = { 
          ...cleanedData,
          cpf: cpfClean, // Save CPF without special characters
          dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
          dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
          dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
          hab: convertDateFormat(req.body.hab) || req.body.hab, // Data da primeira habilitação
          pai: req.body.pai, // Nome do pai
          mae: req.body.mae, // Nome da mãe
          obs: req.body.obs, // Observações
          nomeMae: req.body.localEmissao, // local de emissão vai para nome_mae
          nomePai: req.body.espelho, // espelho vai para nome_pai
          numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
          foto1: `uploads/${cpfClean}img1.png`, // Matriz final
          foto2: `uploads/${cpfClean}img2.png`, // Matriz 2
          foto3: `uploads/${cpfClean}img3.png`, // Matriz 3
          codigo_seguranca: req.body.codigo_seguranca,
          renach: req.body.renach,
        };
        // Adicionar foto se enviada
        if (files?.foto?.[0]) {
          const fotoPath = `uploads/${cpfClean}img4.png`;
          const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
          fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
          updatedData.foto1 = fotoPath; // diretório da foto vai para campo foto1
        }
        
        // Generate/Update QR Code for existing registration
        const qrCodePath = await generateQRCodeForUser(existingRegistration.id, cpfClean);
        updatedData.qrcodePath = qrCodePath;
        
        const updated = await storage.updateCnhRegistration(existingRegistration.id, updatedData);
        
        // Generate PDF for updated registration
        try {
          const pdfData: CnhPdfData = {
            cpf: cpfClean,
            nome: req.body.nome,
            uf: req.body.uf || 'SP',
            dataNascimento: req.body.dataNascimento || '',
            dataEmissao: req.body.dataEmissao,
            dataValidade: req.body.dataValidade,
            docIdentidade: req.body.docIdentidade,
            numeroRegistro: req.body.numeroRegistro,
            categoria: req.body.categoria,
            pai: req.body.pai || '',
            mae: req.body.mae || '',
            // Usar versões originais sem rotação para PDF no update também
            foto1Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`),
            foto2Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`),
            foto3Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`),
            qrcodePath: path.join(process.cwd(), 'public', qrCodePath)
          };

          const pdfPath = await generateCnhPdfFinal(pdfData);
          console.log('✓ PDF CNH atualizado com sucesso:', pdfPath);
        } catch (pdfError) {
          console.error('Erro ao gerar PDF atualizado:', pdfError);
        }
        
        return res.json({
          ...updated,
          qrcode: qrCodePath,
          pdf: `uploads/${cpfClean}.pdf`
        });
      }

      // Move uploaded photo to permanent location with CPF-based naming
      let fotoPath = null;
      let foto1Path = null; // cpfimg1
      let foto2Path = null; // cpfimg2
      let foto3Path = null; // cpfimg3
      let foto4Path = null; // cpfimg4 (foto principal)
      
      console.log('🔧 Processando arquivos de matriz...');
      
      // Process CNH matrices first (antes da foto principal)
      if (!files?.cnhFinalEditada?.[0] || !files?.cnhMeio?.[0] || !files?.cnhVerso?.[0]) {
        console.log('❌ ERRO: Matrizes não foram recebidas do frontend');
        return res.status(400).json({ message: "Gere o preview antes de criar a CNH" });
      }
      
      const cpfClean = req.body.cpf.replace(/[^\d]/g, ''); // Remove formatting from CPF
      
      // Check if photo was pre-uploaded, if not handle it now
      const preUploadedPhotoPath = `uploads/${cpfClean}img4.png`;
      const preUploadedPhotoFullPath = path.join(process.cwd(), "public", preUploadedPhotoPath);
      
      if (fs.existsSync(preUploadedPhotoFullPath)) {
        // Photo was pre-uploaded, use that path
        fotoPath = preUploadedPhotoPath;
        foto4Path = preUploadedPhotoPath;
        console.log('✓ Using pre-uploaded photo:', fotoPath);
      } else if (files && files.foto && files.foto[0]) {
        // Handle new upload using buffer with correct naming: cpfimg4
        fotoPath = `uploads/${cpfClean}img4.png`;
        foto4Path = fotoPath;
        const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
        fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
        console.log('✓ Foto principal saved as cpfimg4:', fotoPath);
      }
      
      // Generate physical matriz files with correct naming: cpfimg1, cpfimg2, cpfimg3
      // Initialize matriz paths (will be updated if files are provided)
      foto1Path = `uploads/${cpfClean}img1.png`; // cpfimg1 - CNH Final Editada
      foto2Path = `uploads/${cpfClean}img2.png`; // cpfimg2 - CNH Meio
      foto3Path = `uploads/${cpfClean}img3.png`; // cpfimg3 - CNH Verso
      
      // Save CNH matrices from frontend canvas data with 90° rotation (clockwise)
      const rotateImage270Right = async (inputPath: string, outputPath: string) => {
        try {
          await sharp(inputPath)
            .rotate(90) // 90 degrees clockwise 
            .png()
            .toFile(outputPath);
          
          // Remove the original temporary file
          fs.unlinkSync(inputPath);
          console.log('✓ Image rotated 90° and saved:', outputPath);
        } catch (error) {
          console.log('✗ Error rotating image:', error);
          // Fallback: just copy the file without rotation
          if (fs.existsSync(inputPath)) {
            fs.copyFileSync(inputPath, outputPath);
            fs.unlinkSync(inputPath);
          }
        }
      };
      
      // Validação de campos obrigatórios antes de processar
      const requiredFields = ['nome', 'cpf', 'uf', 'genero', 'dataNascimento', 'numeroRegistro', 'categoria', 'dataValidade', 'dataEmissao'];
      const missingFields = requiredFields.filter(field => !req.body[field] || req.body[field].trim() === '');
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: `Campos obrigatórios não preenchidos: ${missingFields.join(', ')}` 
        });
      }

      if (!files?.foto?.[0]) {
        return res.status(400).json({ message: "Foto é obrigatória" });
      }

      // Verificar se os arquivos são realmente PNG
      const convertHtmlToPng = async (buffer: Buffer, outputPath: string) => {
        const data = buffer.toString();
        
        if (data.startsWith('<!DOCTYPE html>') || data.startsWith('<html')) {
          // É HTML, precisa extrair a imagem
          const base64Match = data.match(/data:image\/png;base64,([^"']+)/);
          if (base64Match) {
            const imageBuffer = Buffer.from(base64Match[1], 'base64');
            await sharp(imageBuffer).png().toFile(outputPath);
            return imageBuffer;
          } else {
            throw new Error('Não foi possível extrair a imagem do HTML');
          }
        } else {
          // É um arquivo de imagem direto
          await sharp(buffer).png().toFile(outputPath);
          return buffer;
        }
      };

      if (files?.cnhFinalEditada?.[0]) {
        const cnhFinalPath = `uploads/${cpfClean}img1.png`; // cpfimg1
        const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhFinalEditada[0].buffer, fullPath);
          
          foto1Path = cnhFinalPath;
          console.log('✓ cpfimg1 (LIMPA1) saved:', cnhFinalPath);
        } catch (error) {
          console.error('Error converting LIMPA1:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA1" });
        }
      }
      
      if (files?.cnhMeio?.[0]) {
        const cnhMeioPath = `uploads/${cpfClean}img2.png`; // cpfimg2
        const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhMeio[0].buffer, fullPath);
          
          foto2Path = cnhMeioPath;
          console.log('✓ cpfimg2 (LIMPA2) saved:', cnhMeioPath);
        } catch (error) {
          console.error('Error converting LIMPA2:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA2" });
        }
      }
      
      if (files?.cnhVerso?.[0]) {
        const cnhVersoPath = `uploads/${cpfClean}img3.png`; // cpfimg3
        const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
        
        try {
          const imageBuffer = await convertHtmlToPng(files.cnhVerso[0].buffer, fullPath);
          
          foto3Path = cnhVersoPath;
          console.log('✓ cpfimg3 (LIMPA3) saved:', cnhVersoPath);
        } catch (error) {
          console.error('Error converting LIMPA3:', error);
          return res.status(400).json({ message: "Erro ao processar matriz LIMPA3" });
        }
      }

      // Extract date from "DD/MM/YYYY, CITY, STATE" format and convert to SQL date format
      const dataNascimentoFormatted = extractDateFromNascimento(req.body.dataNascimento);
      
      // Create the registration with proper field mapping
      const registrationData = {
        cpf: cpfClean, // Save CPF without special characters
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.genero || req.body.sexo || 'M',
        senha: req.body.senha,
        categoria: req.body.categoria,
        dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
        dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
        dataNascimento: dataNascimentoFormatted, // Use formatted date for SQL
        docIdentidade: req.body.docIdentidade,
        numeroRegistro: req.body.numeroRegistro,
        numeroHabilitacao: req.body.numeroRegistro || req.body.numeroHabilitacao || '',
        hab: convertDateFormat(req.body.hab) || req.body.hab, // Data da primeira habilitação
        // Save photo directories
        foto: fotoPath || undefined,
        foto1: foto1Path, // Matriz final
        foto2: foto2Path, // Matriz 2
        foto3: foto3Path, // Matriz 3
        // Direct mapping for pai, mae, obs
        pai: req.body.pai || 'nada', // Nome do pai
        mae: req.body.mae || 'nada', // Nome da mãe
        obs: req.body.obs, // Observações
        // Specific field mappings
        nomePai: req.body.espelho, // Nº do espelho da CNH
        nomeMae: req.body.localEmissao, // Cidade / Estado da CNH
        // Add new fields
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
      };
      
      // Get admin ID from session for created_by field
      let createdBy = null;
      let adminCreator = null;
      try {
        const sessionToken = req.headers.authorization?.replace('Bearer ', '');
        if (sessionToken) {
          const admin = await storage.getAdminBySessionToken(sessionToken);
          if (admin) {
            createdBy = admin.id;
            adminCreator = admin;
            console.log('Routes - CNH created by admin:', admin.nome, 'ID:', admin.id, 'Credits:', admin.creditos);
          }
        }
      } catch (error) {
        console.log('Routes - Could not determine creator admin:', error instanceof Error ? error.message : String(error));
      }

      // Add created_by to registration data
      const finalRegistrationData = {
        ...registrationData,
        createdBy
      };

      console.log('Final registration data to save:', JSON.stringify(finalRegistrationData, null, 2));
      console.log('Photo paths - foto:', fotoPath, 'foto1:', foto1Path, 'foto2:', foto2Path, 'foto3:', foto3Path);

      // Verificar se admin tem créditos suficientes
      if (adminCreator && adminCreator.creditos <= 0) {
        return res.status(400).json({ message: "Créditos insuficientes para criar CNH" });
      }

      const registration = await storage.createCnhRegistration(finalRegistrationData);
      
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
      
      // Generate QR Code after user is created (so we have the ID)
      const qrCodePath = await generateQRCodeForUser(registration.id, cpfClean);
      
      // Update registration with QR Code path
      await storage.updateCnhRegistration(registration.id, { qrcode: qrCodePath });
      
      // Track service usage for CNH 2024
      try {
        await storage.createServiceUsage({
          adminId: createdBy || 1,
          adminName: 'System',
          serviceName: 'CNH Digital 2024',
          serviceType: 'cnh_digital',
          metadata: JSON.stringify({ cpf: cpfClean, nome: req.body.nome })
        });
      } catch (serviceError) {
        console.log('Warning: Could not create service usage record:', serviceError);
      }

      // Broadcast CNH creation update via WebSocket
      if ((global as any).broadcastUpdate) {
        (global as any).broadcastUpdate('cnh_created', { 
          id: registration.id, 
          cpf: cpfClean, 
          nome: req.body.nome 
        });
      }

      // Generate PDF with all CNH data
      try {
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: req.body.nome,
          dataNascimento: req.body.dataNascimento || (typeof registration.dataNascimento === 'string' ? registration.dataNascimento : registration.dataNascimento?.toISOString().split('T')[0]) || '',
          dataEmissao: req.body.dataEmissao,
          dataValidade: req.body.dataValidade,
          docIdentidade: req.body.docIdentidade,
          numeroRegistro: req.body.numeroRegistro,
          categoria: req.body.categoria,
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          // uf: req.body.uf, // Remove this field as it doesn't exist in CnhPdfData
          // Usar versões originais sem rotação para PDF
          foto1Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`),
          foto2Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`),
          foto3Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`),
          qrcodePath: path.join(process.cwd(), 'public', qrCodePath)
        };

        const pdfPath = await generateCnhPdfFinal(pdfData);
        console.log('✓ PDF CNH gerado com sucesso:', pdfPath);

        // Generate complete CNH PDF with base.png + positioned matrices + QR Code
        const completeData: CnhCompleteData = {
          cpf: cpfClean,
          foto1Path: `uploads/${cpfClean}img1.png`, // cpfimg1 - matriz1
          foto2Path: `uploads/${cpfClean}img2.png`, // cpfimg2 - matriz2  
          foto3Path: `uploads/${cpfClean}img3.png`, // cpfimg3 - matriz3
          qrcodePath: `uploads/${cpfClean}qrimg5.png` // cpfqrimg5 - QR Code específico do usuário
        };

        const primeiroNome = req.body.nome.split(' ')[0].toUpperCase();
        const nomeArquivoPdf = `CNH_DIGITAL_${primeiroNome}.pdf`;
        console.log('🔧 Gerando PDF completo com base.png + matrizes + QR...');
        const completePdfPath = await generateCompleteCnhPdf(completeData, nomeArquivoPdf);
        console.log('✅ PDF completo CNH_DIGITAL_' + primeiroNome + '.pdf gerado com sucesso!');
      } catch (pdfError) {
        console.error('❌ ERRO CRÍTICO ao gerar PDF:', pdfError);
        console.error('❌ Stack trace completo:', pdfError instanceof Error ? pdfError.stack : String(pdfError));
        // Continue sem bloquear o processo se houver erro no PDF
      }

      // Generate PDF name in correct format - only first name
      const primeiroNome = req.body.nome.split(' ')[0].toUpperCase();
      const nomeArquivoPdf = `CNH_DIGITAL_${primeiroNome}.pdf`;
      
      res.status(201).json({
        message: "CNH registration created successfully",
        id: registration.id,
        qrcode: qrCodePath,
        pdf: `uploads/${nomeArquivoPdf}`,
        completePdf: `uploads/${nomeArquivoPdf}`,
        senha: registration.codigo_seguranca || '12345678'
      });
    } catch (error) {
      console.error("Error creating CNH registration:", error);
      res.status(500).json({ 
        error: "Erro ao criar CNH", 
        details: error instanceof Error ? error.message : String(error),
        message: "Internal server error" 
      });
    }
  });

  // Pre-upload photo endpoint
  app.post("/api/upload-photo", upload.single('foto'), async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const cpf = req.body.cpf || 'temp';
      const cpfClean = cpf.replace(/[^\d]/g, '');
      const photoPath = `uploads/${cpfClean}img4.png`;
      
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      // Save file using buffer (memoryStorage)
      const fullPath = path.join(process.cwd(), "public", photoPath);
      fs.writeFileSync(fullPath, file.buffer);
      
      console.log('✓ Photo pre-uploaded and saved:', photoPath);
      
      res.json({
        message: "Photo uploaded successfully",
        path: photoPath,
        filename: `${cpfClean}img4.png`
      });
    } catch (error) {
      console.error("Error uploading photo:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Pre-upload signature endpoint
  app.post("/api/upload-signature", upload.single('assinatura'), async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const cpf = req.body.cpf || 'temp';
      const cpfClean = cpf.replace(/[^\d]/g, '');
      const signaturePath = `uploads/${cpfClean}signature.png`;
      
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      // Save file using buffer (memoryStorage)
      const fullPath = path.join(process.cwd(), "public", signaturePath);
      fs.writeFileSync(fullPath, file.buffer);
      
      console.log('✓ Signature pre-uploaded and saved:', signaturePath);
      
      res.json({
        message: "Signature uploaded successfully",
        path: signaturePath,
        filename: `${cpfClean}signature.png`
      });
    } catch (error) {
      console.error("Error uploading signature:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get recent noticias
  app.get("/api/noticias", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const noticias = await storage.getRecentNoticias(limit);
      res.json(noticias);
    } catch (error) {
      console.error("Error fetching noticias:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin routes
  app.get("/api/admins", async (req, res) => {
    try {
      const admins = await storage.getAllAdmins();
      res.json(admins);
    } catch (error) {
      console.error("Error fetching admins:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Rota para obter usuários online (com sessionToken ativo)
  app.get("/api/admins/online", async (req, res) => {
    try {
      // Buscar diretamente da base de dados com query simples
      const result = await db.select().from(admins).where(isNotNull(admins.sessionToken));
      res.json(result);
    } catch (error) {
      console.error("Error fetching online admins:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Rota para atualizar perfil com foto
  app.post("/api/admins/:id/profile", upload.single('photo'), async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const updates: any = {};

      // Check if it's a photo upload (photo field) or key update (key field)
      if (req.file && req.file.buffer) {
        // Salvar foto com nome baseado no ID do admin
        const filename = `admin_${adminId}_${Date.now()}.${req.file.originalname.split('.').pop()}`;
        const filepath = path.join('./public/uploads', filename);
        await fs.promises.writeFile(filepath, req.file.buffer);
        updates.profilePhoto = filename;
      }

      if (req.body.key) {
        // Validar se a key só contém números
        if (!/^\d+$/.test(req.body.key)) {
          return res.status(400).json({ message: "A chave deve conter apenas números" });
        }
        
        // Verificar se a chave já existe
        const existingAdmin = await storage.getAdminByKey(req.body.key);
        if (existingAdmin && existingAdmin.id !== adminId) {
          return res.status(400).json({ message: "Esta chave já está em uso" });
        }
        
        updates.key = req.body.key;
      }

      const updatedAdmin = await storage.updateAdmin(adminId, updates);
      if (!updatedAdmin) {
        return res.status(404).json({ message: "Usuário não encontrado" });
      }

      res.json({ 
        message: "Perfil atualizado com sucesso",
        admin: updatedAdmin
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Decrementar créditos do admin
  app.post("/api/admins/:id/spend-credit", async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      console.log('=== CREDIT DEDUCTION ===');
      console.log('Admin ID:', adminId);
      
      const admin = await storage.getAdmin(adminId);
      console.log('Admin found:', admin ? `${admin.nome} (${admin.creditos} créditos)` : 'null');
      
      if (!admin) {
        console.log('✗ Admin not found');
        return res.status(404).json({ message: "Admin not found" });
      }
      
      if (admin.creditos <= 0) {
        console.log('✗ Insufficient credits:', admin.creditos);
        return res.status(400).json({ message: "Insufficient credits" });
      }
      
      const updatedAdmin = await storage.updateAdmin(adminId, {
        creditos: admin.creditos - 1
      });
      
      console.log('✓ Credit deducted successfully. New balance:', updatedAdmin?.creditos);
      res.json(updatedAdmin);
    } catch (error) {
      console.error("✗ Error spending credit:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/stats/total-cnh", async (req, res) => {
    try {
      const total = await storage.getTotalCnhCount();
      res.json({ total });
    } catch (error) {
      console.error("Error fetching CNH total:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admins/:id", async (req, res) => {
    try {
      const admin = await storage.getAdmin(parseInt(req.params.id));
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }
      res.json(admin);
    } catch (error) {
      console.error("Error fetching admin:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin registration endpoint
  app.post("/api/admins/register", async (req, res) => {
    try {
      const { nome, email, key } = req.body;
      
      if (!nome || !email || !key) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios" });
      }

      // Validar senha numérica
      if (!/^\d+$/.test(key)) {
        return res.status(400).json({ message: "A senha deve conter apenas números" });
      }

      // Verificar se email já existe
      const existingAdminByEmail = await storage.getAdminByEmail(email);
      if (existingAdminByEmail) {
        return res.status(400).json({ message: "Email já está em uso" });
      }

      // Verificar se key já existe
      const existingAdminByKey = await storage.getAdminByKey(key);
      if (existingAdminByKey) {
        return res.status(400).json({ message: "Senha já está em uso" });
      }

      // Criar novo usuário
      const newAdmin = await storage.createAdmin({
        nome,
        email,
        key,
        creditos: 0,
        rank: "revendedor"
      });

      res.json({ message: "Usuário cadastrado com sucesso!", admin: newAdmin });
    } catch (error) {
      console.error("Error during admin registration:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admins/login", async (req, res) => {
    try {
      const { key } = req.body;
      
      if (!key) {
        return res.status(400).json({ message: "Chave é obrigatória" });
      }



      const admin = await storage.getAdminByKey(key);
      if (!admin) {
        return res.status(401).json({ message: "Invalid key" });
      }

      // Gerar token de sessão e atualizar lastActive
      const sessionToken = crypto.randomBytes(32).toString('hex');
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const encryptedIP = encryptIP(ipAddress);
      
      const updatedAdmin = await storage.updateAdmin(admin.id, {
        sessionToken,
        lastActive: new Date(),
        ipAddress: encryptedIP
      });

      console.log(`[LOGIN] ${admin.nome} (${admin.rank}) entrou no sistema - Token: ${sessionToken}`);

      res.json({ 
        message: "Login successful", 
        admin: updatedAdmin || admin 
      });
    } catch (error) {
      console.error("Error during admin login:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout route - remove sessionToken
  app.post("/api/admins/logout", async (req, res) => {
    try {
      const { adminId } = req.body;
      
      if (!adminId) {
        return res.status(400).json({ message: "Admin ID é obrigatório" });
      }

      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ message: "Admin não encontrado" });
      }

      // Remove sessionToken to mark as offline
      await storage.updateAdmin(adminId, {
        sessionToken: null,
        lastActive: new Date()
      });

      console.log(`[LOGOUT] ${admin.nome} (${admin.rank}) saiu do sistema`);

      res.json({ message: "Logout successful" });
    } catch (error) {
      console.error("Error during admin logout:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admins", async (req, res) => {
    try {
      const validationResult = insertAdminSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: validationResult.error.errors 
        });
      }

      const admin = await storage.createAdmin(validationResult.data);
      res.status(201).json({ message: "Admin created successfully", admin });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Change password endpoint
  app.post("/api/admins/:id/change-password", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }

      const admin = await storage.getAdmin(id);
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      // Check current password (comparing with the key field for now, since that's what's being used as password)
      if (admin.key !== currentPassword) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      // Update the password (storing in key field for compatibility)
      const updatedAdmin = await storage.updateAdmin(id, { key: newPassword });
      if (!updatedAdmin) {
        return res.status(500).json({ message: "Failed to update password" });
      }

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/admins/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      console.log('Updating admin:', id, 'with updates:', updates);

      const admin = await storage.updateAdmin(id, updates);
      if (!admin) {
        console.log('Admin not found after update');
        return res.status(404).json({ message: "Admin not found" });
      }

      console.log('Admin updated successfully:', admin);
      res.json({ message: "Admin updated successfully", admin });
    } catch (error) {
      console.error("Error updating admin:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get all CNH registrations for CNH Criadas page with admin info
  app.get("/api/cnh-criadas", async (req, res) => {
    try {
      // Using the view that includes admin info
      const result = await db.execute('SELECT * FROM v_cnh_criadas ORDER BY created_at DESC LIMIT 50');
      const registrations = result.rows || [];
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching CNH registrations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Test route to check database connection
  app.get("/api/test-db", async (req, res) => {
    try {
      console.log('Routes - Testing database connection');
      const results = await db.select().from(usuarios).limit(5);
      console.log('Routes - Test query results length:', results.length);
      res.json({ 
        message: "Database connected", 
        count: results.length,
        sample: results.length > 0 ? { id: results[0].id, nome: results[0].nome } : null
      });
    } catch (error) {
      console.error("Routes - Database test error:", error);
      res.status(500).json({ message: "Database error", error: error.message });
    }
  });

  // Get CNH by ID for editing - simplified approach
  app.get("/api/cnh/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log('Routes - Getting CNH by ID:', id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID parameter" });
      }
      
      // First test if table is accessible
      console.log('Routes - Testing table access');
      const allCount = await db.select().from(usuarios).limit(1);
      console.log('Routes - Table accessible, testing specific ID');
      
      // Direct SQL approach - bypass ORM issues
      console.log('Routes - Executing direct SQL for ID:', id);
      const result = await db.execute(`SELECT * FROM usuarios WHERE id = ${id} LIMIT 1`);
      console.log('Routes - Direct SQL result rows:', result.rows?.length || 0);
      
      if (!result.rows || result.rows.length === 0) {
        return res.status(404).json({ message: "CNH registration not found" });
      }
      
      const rawData = result.rows[0] as any;
      console.log('Routes - Found registration via SQL:', rawData.nome, 'CPF:', rawData.cpf);
      
      // Return raw data with snake_case column names converted
      const registration = {
        id: rawData.id,
        cpf: rawData.cpf,
        nome: rawData.nome,
        uf: rawData.uf,
        sexo: rawData.sexo,
        senha: rawData.senha,
        categoria: rawData.categoria,
        dataValidade: rawData.data_validade,
        dataEmissao: rawData.data_emissao,
        numeroHabilitacao: rawData.numero_habilitacao,
        numeroRegistro: rawData.numero_registro,
        nomePai: rawData.nome_pai,
        nomeMae: rawData.nome_mae,
        dataNascimento: rawData.data_nascimento,
        docIdentidade: rawData.doc_identidade,
        pai: rawData.pai,
        mae: rawData.mae,
        obs: rawData.obs,
        hab: rawData.hab,
        codigo_seguranca: rawData.codigo_seguranca,
        renach: rawData.renach,
        foto: rawData.foto,
        qrcode: rawData.qrcode,
        createdAt: rawData.created_at,
        createdBy: rawData.created_by,
        foto1: rawData.foto1,
        foto2: rawData.foto2,
        foto3: rawData.foto3,
        estadoPorExtenso: rawData.estadoporextenso,
        matrizFinal: rawData.matrizfinal
      };
      
      res.json(registration);
    } catch (error) {
      console.error("Routes - Error in CNH query:", error);
      res.status(500).json({ 
        message: "Internal server error", 
        error: error.message
      });
    }
  });

  // Update CNH registration
  app.put("/api/cnh/:id", upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 },
    { name: 'cnhFinal', maxCount: 1 },
    { name: 'cnhMeio', maxCount: 1 },
    { name: 'cnhVerso', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Get existing registration
      const existingRegistration = await storage.getCnhRegistrationById(id);
      if (!existingRegistration) {
        return res.status(404).json({ message: "CNH not found" });
      }

      const cpfClean = existingRegistration.cpf.replace(/[^\d]/g, '');
      
      // Handle file uploads if provided
      let fotoPath = existingRegistration.foto;
      let foto1Path = existingRegistration.foto1;
      let foto2Path = existingRegistration.foto2;
      let foto3Path = existingRegistration.foto3;

      // Upload new photo if provided
      if (files?.foto?.[0]) {
        const newFotoPath = `uploads/${cpfClean}img4.png`;
        const fullPath = path.join(process.cwd(), "public", newFotoPath);
        fs.writeFileSync(fullPath, files.foto[0].buffer);
        fotoPath = newFotoPath;
        console.log('✓ New photo uploaded:', newFotoPath);
      }

      // Upload new signature if provided (save as assinatura)
      if (files?.assinatura?.[0]) {
        const assinaturaPath = `uploads/${cpfClean}signature.png`;
        const fullPath = path.join(process.cwd(), "public", assinaturaPath);
        fs.writeFileSync(fullPath, files.assinatura[0].buffer);
        console.log('✓ New signature uploaded:', assinaturaPath);
      }

      // Helper function for 90-degree rotation (used only for display, not PDF)
      const rotateImage270Right = async (inputPath: string, outputPath: string): Promise<void> => {
        await sharp(inputPath).rotate(90).png().toFile(outputPath);
      };

      // Prepare updated data  
      const updatedData = {
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        categoria: req.body.categoria,
        dataValidade: req.body.dataValidade,
        dataEmissao: req.body.dataEmissao,
        numeroHabilitacao: req.body.numeroHabilitacao,
        numeroRegistro: req.body.numeroRegistro,
        pai: req.body.nomePai || req.body.pai,
        mae: req.body.nomeMae || req.body.mae,
        dataNascimento: req.body.dataNascimento,
        docIdentidade: req.body.docIdentidade,
        nomePai: req.body.espelho || req.body.nomePai,
        nomeMae: req.body.localEmissao || req.body.nomeMae,
        estadoPorExtenso: req.body.estadoExtenso,
        matrizFinal: req.body.matrizFinal,
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
        hab: req.body.hab,
        obs: req.body.obs,
        foto: fotoPath,
        foto1: foto1Path,
        foto2: foto2Path,
        foto3: foto3Path
      };

      // Update the registration
      const updated = await storage.updateCnhRegistration(id, updatedData);
      if (!updated) {
        return res.status(404).json({ message: "Failed to update CNH" });
      }

      // Generate new PDF after update
      try {
        const pdfData: CnhCompleteData = {
          cpf: cpfClean,
          nome: updated.nome,
          uf: updated.uf,
          sexo: updated.sexo,
          categoria: updated.categoria,
          dataValidade: updated.dataValidade,
          dataEmissao: updated.dataEmissao,
          numeroHabilitacao: updated.numeroHabilitacao,
          numeroRegistro: updated.numeroRegistro,
          pai: updated.pai,
          mae: updated.mae,
          dataNascimento: updated.dataNascimento,
          docIdentidade: updated.docIdentidade,
          localEmissao: updated.nomeMae,
          espelho: updated.nomePai,
          codigo_seguranca: updated.codigo_seguranca,
          renach: updated.renach,
          hab: updated.hab,
          obs: updated.obs,
          estadoPorExtenso: updated.estadoPorExtenso,
          matrizFinal: updated.matrizFinal
        };

        const pdfPath = await generateCompleteCnhPdf(pdfData);
        console.log('✓ PDF regenerated after CNH update:', pdfPath);

        res.json({ 
          message: "CNH atualizada com sucesso",
          registration: updated,
          pdfPath
        });
      } catch (pdfError) {
        console.error('Error generating PDF after update:', pdfError);
        res.json({ 
          message: "CNH atualizada, mas erro ao gerar PDF",
          registration: updated
        });
      }
    } catch (error) {
      console.error("Error updating CNH:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Handle CNH matrix uploads if provided - legacy endpoint
  app.post("/api/cnh-matrix-upload", upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 },
    { name: 'cnhFinal', maxCount: 1 },
    { name: 'cnhMeio', maxCount: 1 },
    { name: 'cnhVerso', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const cpfClean = req.body.cpf?.replace(/[^\d]/g, '');
      
      if (!cpfClean) {
        return res.status(400).json({ message: "CPF is required" });
      }
      
      let responses = [];

      // Handle CNH matrix uploads if provided
      if (files?.cnhFinal?.[0]) {
        const cnhFinalPath = `uploads/${cpfClean}img1.png`;
        const cnhFinalPathOriginal = `uploads/${cpfClean}img1_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
        const originalPath = path.join(process.cwd(), "public", cnhFinalPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhFinal[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_final_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhFinal[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        foto1Path = cnhFinalPath;
        console.log('✓ CNH Final updated with 90° rotation:', cnhFinalPath);
      }

      if (files?.cnhMeio?.[0]) {
        const cnhMeioPath = `uploads/${cpfClean}img2.png`;
        const cnhMeioPathOriginal = `uploads/${cpfClean}img2_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
        const originalPath = path.join(process.cwd(), "public", cnhMeioPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhMeio[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_meio_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhMeio[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        foto2Path = cnhMeioPath;
        console.log('✓ CNH Meio updated with 90° rotation:', cnhMeioPath);
      }

      if (files?.cnhVerso?.[0]) {
        const cnhVersoPath = `uploads/${cpfClean}img3.png`;
        const cnhVersoPathOriginal = `uploads/${cpfClean}img3_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
        const originalPath = path.join(process.cwd(), "public", cnhVersoPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhVerso[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_verso_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhVerso[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        foto3Path = cnhVersoPath;
        console.log('✓ CNH Verso updated with 90° rotation:', cnhVersoPath);
      }

      // Extract date from "DD/MM/YYYY, CITY, STATE" format
      const extractDateFromNascimento = (nascimentoText: string): string => {
        if (!nascimentoText) return '';
        const match = nascimentoText.match(/(\d{2}\/\d{2}\/\d{4})/);
        return match ? match[1] : nascimentoText;
      };

      // Convert date format helper
      const convertDateFormat = (dateStr: string): string => {
        if (!dateStr) return '';
        if (dateStr.includes('/')) {
          const [day, month, year] = dateStr.split('/');
          return `${year}-${month}-${day}`;
        }
        return dateStr;
      };

      const dataNascimentoFormatted = extractDateFromNascimento(req.body.dataNascimento);

      // Update registration data
      const updateData = {
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        senha: req.body.senha,
        categoria: req.body.categoria,
        dataValidade: convertDateFormat(req.body.dataValidade) || req.body.dataValidade,
        dataEmissao: convertDateFormat(req.body.dataEmissao) || req.body.dataEmissao,
        dataNascimento: dataNascimentoFormatted,
        docIdentidade: req.body.docIdentidade,
        numeroRegistro: req.body.numeroRegistro,
        numeroHabilitacao: req.body.numeroRegistro || req.body.numeroHabilitacao || '',
        hab: convertDateFormat(req.body.hab) || req.body.hab,
        foto: fotoPath,
        foto1: foto1Path,
        foto2: foto2Path,
        foto3: foto3Path,
        pai: req.body.pai,
        mae: req.body.mae,
        obs: req.body.obs,
        nomePai: req.body.espelho,
        nomeMae: req.body.localEmissao,
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
      };

      const updatedRegistration = await storage.updateCnhRegistration(id, updateData);
      
      // Regenerate PDF after update
      try {
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: req.body.nome,
          dataNascimento: req.body.dataNascimento || updatedRegistration.dataNascimento?.toISOString().split('T')[0] || '',
          dataEmissao: req.body.dataEmissao,
          dataValidade: req.body.dataValidade,
          docIdentidade: req.body.docIdentidade,
          numeroRegistro: req.body.numeroRegistro,
          categoria: req.body.categoria,
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          uf: req.body.uf,
          foto1Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`),
          foto2Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`),
          foto3Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`),
          qrCodePath: path.join(process.cwd(), 'public', `uploads/${cpfClean}qrimg5.png`)
        };

        const firstName = req.body.nome.split(' ')[0];
        const pdfFilename = `CNH_DIGITAL_${firstName}_COMPLETA.pdf`;
        const pdfOutputPath = path.join(process.cwd(), 'public', 'uploads', pdfFilename);
        
        await generateCnhPdfFinal(pdfData, pdfOutputPath);
        console.log('✓ PDF regenerated after CNH update:', pdfFilename);
      } catch (pdfError) {
        console.error('Error regenerating PDF:', pdfError);
      }

      res.json({ 
        message: "CNH updated successfully", 
        registration: updatedRegistration 
      });
    } catch (error) {
      console.error("Error updating CNH:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Download Complete PDF endpoint
  app.get("/api/download-pdf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf.replace(/[^\d]/g, '');
      
      // Get user data to find the PDF name
      const registration = await storage.getCnhRegistration(cpf);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      // Extract first name for PDF naming
      const firstName = registration.nome.split(' ')[0];
      const pdfName = `CNH_DIGITAL_${firstName}_COMPLETA.pdf`;
      const pdfPath = path.join(process.cwd(), "public", "uploads", pdfName);
      
      console.log(`Looking for PDF: ${pdfPath}`);
      
      if (fs.existsSync(pdfPath)) {
        res.download(pdfPath, pdfName, (err) => {
          if (err) {
            console.error("Error downloading PDF:", err);
            res.status(500).json({ message: "Error downloading PDF" });
          }
        });
      } else {
        // Fallback: try with CPF name
        const fallbackPath = path.join(process.cwd(), "public", "uploads", `${cpf}_completa.pdf`);
        if (fs.existsSync(fallbackPath)) {
          res.download(fallbackPath, `CNH_${cpf}_completa.pdf`, (err) => {
            if (err) {
              console.error("Error downloading PDF:", err);
              res.status(500).json({ message: "Error downloading PDF" });
            }
          });
        } else {
          console.log(`PDF not found at: ${pdfPath} or ${fallbackPath}`);
          res.status(404).json({ message: "PDF file not found" });
        }
      }
    } catch (error) {
      console.error("Error in download PDF:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create PIX payment endpoint
  app.post("/api/create-pix-payment", async (req, res) => {
    try {
      const { amount, credits, adminId, adminName } = req.body;
      
      if (!amount || !credits || !adminId || !adminName) {
        return res.status(400).json({ error: "Dados incompletos" });
      }

      // Validate VizzionPay credentials
      const publicKey = process.env.VIZZIONPAY_PUBLIC_KEY;
      const privateKey = process.env.VIZZIONPAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        return res.status(500).json({ error: "Credenciais VizzionPay não configuradas" });
      }

      // Generate unique identifier
      const identifier = `DATA_SYSTEM_${adminId}_${Date.now()}`;
      
      // Prepare VizzionPay request
      const pixRequest = {
        identifier: identifier,
        amount: amount,
        client: {
          name: adminName,
          email: `admin${adminId}@datasystem.com`,
          phone: "(11) 99999-9999",
          document: "123.456.789-00"
        },
        products: [
          {
            id: "credits_recharge",
            name: `Recarga de ${credits} créditos`,
            quantity: 1,
            price: amount
          }
        ],
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 24h from now
        metadata: {
          adminId: adminId.toString(),
          credits: credits.toString(),
          system: "DATA_SYSTEM"
        },
        callbackUrl: `${config.domain.url}/api/vizzionpay-webhook`
      };

      console.log('🔄 Creating PIX payment with VizzionPay:', {
        identifier,
        amount,
        credits,
        adminId
      });

      // Make request to VizzionPay
      const vizzionResponse = await fetch('https://app.vizzionpay.com/api/v1/gateway/pix/receive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-public-key': publicKey,
          'x-secret-key': privateKey,
        },
        body: JSON.stringify(pixRequest),
      });

      if (!vizzionResponse.ok) {
        const errorData = await vizzionResponse.text();
        console.error('❌ VizzionPay error:', errorData);
        throw new Error(`VizzionPay error: ${vizzionResponse.status}`);
      }

      const pixData = await vizzionResponse.json();
      console.log('✅ PIX payment created successfully:', pixData.transactionId);

      // Save payment to database
      await storage.createPixPayment({
        adminId,
        adminName,
        transactionId: pixData.transactionId,
        amount: amount,
        credits: credits,
        status: 'PENDING'
      });

      res.json(pixData);
    } catch (error) {
      console.error('❌ Error creating PIX payment:', error);
      res.status(500).json({ error: "Erro ao criar pagamento PIX" });
    }
  });

  // VizzionPay webhook endpoint
  app.post("/api/vizzionpay-webhook", async (req, res) => {
    try {
      console.log('📨 VizzionPay webhook received:', req.body);
      
      const { status, metadata, transactionId } = req.body;
      
      if (status === 'PAID' || status === 'OK') {
        const adminId = parseInt(metadata?.adminId);
        const credits = parseInt(metadata?.credits);
        
        if (adminId && credits) {
          // Update admin credits in database
          const result = await storage.updateAdminCredits(adminId, credits);
          console.log('✅ Credits added successfully:', { adminId, credits, result });
        }
      }
      
      res.status(200).json({ received: true });
    } catch (error) {
      console.error('❌ Webhook error:', error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Check payment status endpoint
  app.get("/api/check-payment-status/:transactionId", async (req, res) => {
    try {
      const { transactionId } = req.params;
      
      const publicKey = process.env.VIZZIONPAY_PUBLIC_KEY;
      const privateKey = process.env.VIZZIONPAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        return res.status(500).json({ error: "Credenciais VizzionPay não configuradas" });
      }

      console.log('🔍 Verificando status do pagamento:', transactionId);

      // Check payment status with VizzionPay
      const vizzionResponse = await fetch(`https://app.vizzionpay.com/api/v1/gateway/pix/receive/${transactionId}`, {
        method: 'GET',
        headers: {
          'x-public-key': publicKey,
          'x-secret-key': privateKey,
        },
      });

      if (!vizzionResponse.ok) {
        console.error('❌ VizzionPay status check error:', vizzionResponse.status);
        
        // Fallback: Check if payment exists in database and process manually
        const payment = await storage.getPixPaymentByTransactionId(transactionId);
        if (payment && payment.status === 'PAID') {
          console.log('✅ Payment already processed in database');
          
          // Check if credits were already added
          const admin = await storage.getAdmin(payment.adminId);
          if (admin) {
            console.log('💰 Payment confirmed via database fallback');
            return res.json({
              status: 'PAID',
              transactionId: transactionId
            });
          }
        }
        
        return res.status(500).json({ error: "Erro ao verificar status do pagamento" });
      }

      const paymentData = await vizzionResponse.json();
      console.log('📊 Status do pagamento:', paymentData.status);

      // Update payment status in database and add credits
      if (paymentData.status === 'PAID' || paymentData.status === 'OK') {
        console.log('✅ Payment confirmed, processing credits...');
        
        // Update payment status
        await storage.updatePixPaymentStatus(transactionId, 'PAID');
        
        // Get payment details to add credits
        const payment = await storage.getPixPaymentByTransactionId(transactionId);
        if (payment && payment.status === 'PAID') {
          console.log('💰 Adding credits to admin:', {
            adminId: payment.adminId,
            credits: payment.credits
          });
          
          // Add credits to admin
          await storage.updateAdminCredits(payment.adminId, payment.credits);
          console.log('✅ Credits added successfully');
          
          // Broadcast credit update via WebSocket
          if (global.broadcastUpdate) {
            global.broadcastUpdate('credit_updated', { 
              adminId: payment.adminId, 
              credits: payment.credits 
            });
          }
        }
      }

      res.json({
        status: paymentData.status,
        transactionId: transactionId
      });
    } catch (error) {
      console.error('❌ Error checking payment status:', error);
      res.status(500).json({ error: "Erro ao verificar status do pagamento" });
    }
  });

  // Get PIX payments history for an admin
  app.get("/api/pix-payments/:adminId", async (req, res) => {
    try {
      const { adminId } = req.params;
      const payments = await storage.getPixPaymentsByAdmin(parseInt(adminId));
      res.json(payments);
    } catch (error) {
      console.error('❌ Error fetching PIX payments:', error);
      res.status(500).json({ error: "Erro ao buscar histórico de pagamentos" });
    }
  });

  // Top Services endpoints
  app.get("/api/top-services/weekly", async (req, res) => {
    try {
      const weeklyServices = await storage.getWeeklyTopServices();
      res.json(weeklyServices);
    } catch (error) {
      console.error('❌ Error fetching weekly top services:', error);
      res.status(500).json({ error: "Erro ao buscar top serviços semanais" });
    }
  });

  app.get("/api/top-revendedores", async (req, res) => {
    try {
      const topRevendedores = await storage.getTopRevendedores();
      res.json(topRevendedores);
    } catch (error) {
      console.error('❌ Error fetching top revendedores:', error);
      res.status(500).json({ error: "Erro ao buscar top revendedores" });
    }
  });

  app.get("/api/service-usage/history", async (req, res) => {
    try {
      const history = await storage.getServiceUsageHistory();
      res.json(history);
    } catch (error) {
      console.error('❌ Error fetching service usage history:', error);
      res.status(500).json({ error: "Erro ao buscar histórico de uso" });
    }
  });

  // Update CNH registration
  app.put("/api/cnh-registrations/:id", upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const { id } = req.params;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Prepare update data
      const updateData: any = { ...req.body };
      
      // Handle file uploads if provided
      if (files?.foto?.[0]) {
        const fotoBuffer = files.foto[0].buffer;
        const fotoFilename = `${req.body.cpf}img4.png`;
        const fotoPath = path.join('public', 'uploads', fotoFilename);
        
        await fs.writeFile(fotoPath, fotoBuffer);
        updateData.foto = fotoFilename;
      }
      
      if (files?.assinatura?.[0]) {
        const assinaturaBuffer = files.assinatura[0].buffer;
        const assinaturaFilename = `${req.body.cpf}assinatura.png`;
        const assinaturaPath = path.join('public', 'uploads', assinaturaFilename);
        
        await fs.writeFile(assinaturaPath, assinaturaBuffer);
        updateData.assinatura = assinaturaFilename;
      }
      
      // Update registration in database
      const updatedRegistration = await storage.updateCnhRegistration(parseInt(id), updateData);
      
      if (!updatedRegistration) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }
      
      // Track service usage for editing
      await storage.createServiceUsage({
        adminId: req.session?.adminId || 1,
        adminName: req.session?.adminName || 'Unknown',
        serviceName: 'CNH Digital Editada',
        serviceType: 'cnh_digital',
        metadata: JSON.stringify({ cpf: req.body.cpf, nome: req.body.nome })
      });
      
      // Broadcast update via WebSocket
      if (global.broadcastUpdate) {
        global.broadcastUpdate('cnh_updated', { 
          id: updatedRegistration.id, 
          cpf: req.body.cpf, 
          nome: req.body.nome 
        });
      }
      
      res.json(updatedRegistration);
    } catch (error) {
      console.error('Error updating CNH registration:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Generate PDF for existing CNH
  app.post("/api/generate-pdf/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const registration = await storage.getCnhRegistrationById(parseInt(id));
      
      if (!registration) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }
      
      // Generate new PDF with proper naming
      const nomeLimpo = registration.nome.replace(/\s+/g, '_').toUpperCase();
      const pdfFilename = `CNH_DIGITAL_${nomeLimpo}.pdf`;
      const pdfPath = await generateCompletePDF(registration, pdfFilename);
      
      res.json({
        success: true,
        pdfUrl: `/uploads/${pdfFilename}`,
        message: "PDF gerado com sucesso"
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({ error: "Erro ao gerar PDF" });
    }
  });

  // Get single CNH registration
  app.get("/api/cnh-registrations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const registration = await storage.getCnhRegistrationById(parseInt(id));
      
      if (!registration) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }
      
      res.json(registration);
    } catch (error) {
      console.error('Error fetching CNH registration:', error);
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
          ws.isAlive = true;
          ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));
        }
      } catch (error) {
        console.error('❌ WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('🔌 WebSocket client disconnected');
    });
    
    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
    });
  });
  
  // Broadcast function for data updates
  global.broadcastUpdate = (type: string, data: any) => {
    const message = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };
  
  return httpServer;
}

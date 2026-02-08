import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from 'ws';
import { storage } from "./storage";
import { db } from "./db";
import { admins } from "../shared/schema";
import { isNotNull } from "drizzle-orm";
import { insertCnhRegistrationSchema, insertAdminSchema, insertCarteiraEstudanteSchema } from "@shared/schema";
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



// Função para sanitizar dados do admin - remove informações sensíveis
const sanitizeAdminData = (admin: any) => {
  if (!admin) return null;
  
  return {
    id: admin.id,
    nome: admin.nome,
    email: admin.email,
    creditos: admin.creditos || 0,
    rank: admin.rank,
    profilePhoto: admin.profilePhoto,
    isOnline: !!admin.sessionToken
    // Dados sensíveis removidos: password, createdAt, lastActive, key, sessionToken, ipAddress
  };
};

// Função especial para login - inclui sessionToken mas oculta dados sensíveis
const sanitizeAdminDataForLogin = (admin: any) => {
  if (!admin) return null;
  
  const result = {
    id: admin.id, // Necessário para funcionalidades do frontend
    nome: admin.nome,
    email: admin.email,
    creditos: admin.creditos || 0,
    rank: admin.rank,
    profilePhoto: admin.profilePhoto,
    sessionToken: admin.sessionToken, // CRÍTICO: Token para autenticação
    isOnline: !!admin.sessionToken
    // Dados sensíveis removidos: password, createdAt, lastActive
  };
  
  return result;
};

// Função para sanitizar dados de CNH - remove informações sensíveis
const sanitizeCnhData = (cnh: any) => {
  if (!cnh) return null;
  
  // Retornar apenas dados mínimos necessários para listagem
  return {
    id: cnh.id, // ADICIONAR ID
    cpf: cnh.cpf,
    nome: cnh.nome,
    senha: cnh.senha, // MANTER SENHA PARA HISTÓRICO
    foto1: cnh.foto1,
	data_expiracao: cnh.data_expiracao,
    createdAt: cnh.createdAt
    // Todos os outros campos removidos por segurança
  };
};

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

// Configure multer for carteira de estudante uploads
const uploadCarteiraEstudante = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for profile images
  },
  fileFilter: (req, file, cb) => {
    console.log('=== CARTEIRA ESTUDANTE MULTER FILTER ===');
    console.log('Original filename:', file.originalname);
    console.log('Mimetype:', file.mimetype);
    console.log('Fieldname:', file.fieldname);
    
    // Accept both PNG and JPG images
    if (file.mimetype === 'image/png' || file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
      cb(null, true);
    } else {
      console.log('File rejected - only PNG and JPG allowed');
      cb(new Error('Apenas arquivos PNG e JPG são permitidos'), false);
    }
  }
});

// Helper function to convert DD/MM/YYYY string to Date object
const convertDateStringToDate = (dateString: string): Date | null => {
  if (!dateString || typeof dateString !== 'string') return null;
  
  // Clean the date string and remove any extra spaces
  const cleanDate = dateString.trim();
  
  // Check if it's already in YYYY-MM-DD format (ISO format)
  if (/^\d{4}-\d{2}-\d{2}/.test(cleanDate)) {
    return new Date(cleanDate); // ❌ PROBLEMA: Isso causa ajuste de timezone
  }
  
  // Check for DD/MM/YYYY format
  const parts = cleanDate.split('/');
  if (parts.length !== 3) return null;
  
  const day = parseInt(parts[0]);
  const month = parseInt(parts[1]) - 1; // JavaScript months are 0-based
  const year = parseInt(parts[2]);
  
  // Validate the parsed values
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  if (day < 1 || day > 31 || month < 0 || month > 11 || year < 1900) return null;
  
  return new Date(year, month, day); // ❌ PROBLEMA: Outra criação de Date
};

// Helper function to extract date from "DD/MM/YYYY, CITY, STATE" format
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

// Convert DD/MM/YYYY to YYYY-MM-DD format for SQL
const convertDateFormat = (dateStr: string): string | null => {
  if (!dateStr) return null;
  const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateStr.match(dateRegex);
  if (match) {
    const [, day, month, year] = match;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return dateStr; // Return original if no match
};

// Convert date to SQL format and return Date object
const convertDateToSQLFormat = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  const converted = convertDateFormat(dateStr);
  return converted ? new Date(converted) : null;
};

// Extract city and state from "DD/MM/YYYY, CITY, STATE" format
const extractCityStateFromNascimento = (nascimento: string): string => {
  if (!nascimento) return '';
  const parts = nascimento.split(',');
  if (parts.length >= 3) {
    const city = parts[1]?.trim() || '';
    const state = parts[2]?.trim() || '';
    return `${city}, ${state}`;
  } else if (parts.length === 2) {
    return parts[1]?.trim() || '';
  }
  return '';
};

// Function to generate unique 8-digit password
async function generateUniquePassword(): Promise<string> {
  const generatePassword = (): string => {
    const digits = '0123456789';
    let password = '';
    const usedDigits = new Set<string>();
    
    for (let i = 0; i < 8; i++) {
      let digit;
      do {
        digit = digits[Math.floor(Math.random() * digits.length)];
      } while (usedDigits.has(digit) && usedDigits.size < 10);
      
      if (usedDigits.size < 10) {
        usedDigits.add(digit);
      }
      password += digit;
    }
    return password;
  };

  let attempts = 0;
  const maxAttempts = 50;
  
  while (attempts < maxAttempts) {
    const password = generatePassword();
    
    // Check if password already exists in database
    try {
      const existing = await storage.getUsuarioBySenha(password);
      if (!existing) {
        return password;
      }
    } catch (error) {
      // If method doesn't exist, just return the password
      return password;
    }
    
    attempts++;
  }
  
  throw new Error('Unable to generate unique password after multiple attempts');
}

// Function to generate QR Code
async function generateQRCodeForUser(userId: number, cpfClean: string): Promise<string> {
  try {
    const qrCodeUrl = `${config.domain.qrBaseUrl}/conta.gov/app/informacoes_usuario.php?id=${userId}`;
    const qrCodePath = `uploads/${cpfClean}qrimg5.png`;
    const fullPath = path.join(process.cwd(), "public", qrCodePath);
    
    console.log('🎯 Generating QR Code for CNH:');
    console.log('   - User ID:', userId);
    console.log('   - CPF:', cpfClean);
    console.log('   - QR URL:', qrCodeUrl);
    console.log('   - QR Path:', qrCodePath);
    console.log('   - Full Path:', fullPath);
    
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
    
    console.log('✅ QR Code generated successfully for CNH');
    console.log('✅ File exists after generation:', fs.existsSync(fullPath));
    
    return qrCodePath;
  } catch (error) {
    console.error('❌ QR Code generation failed:', error);
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", express.static(uploadDir));
  
  // Serve attached assets (like model images)
  app.use("/attached_assets", express.static(path.join(process.cwd(), "attached_assets")));
  
  // API endpoint to list uploaded files
  app.get("/api/uploads", (req, res) => {
    try {
      const files = fs.readdirSync(uploadDir);
      const imageFiles = files.filter(file => 
        /\.(jpg|jpeg|png|gif|pdf)$/i.test(file)
      ).map(file => ({
        name: file,
        url: `/uploads/${file}`,
        fullUrl: `${req.protocol}://${req.get('host')}/uploads/${file}`
      }));
      
      res.json({ files: imageFiles, total: imageFiles.length });
    } catch (error) {
      res.status(500).json({ error: "Erro ao listar arquivos" });
    }
  });

  // API endpoint to serve individual files with proper headers
  app.get("/api/uploads/:filename", (req, res) => {
    try {
      const { filename } = req.params;

      if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        return res.status(400).json({ error: "Nome de arquivo inválido" });
      }

      const filePath = path.join(uploadDir, filename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Arquivo não encontrado" });
      }

      if (!/\.(jpg|jpeg|png|gif|pdf)$/i.test(filename)) {
        return res.status(400).json({ error: "Tipo de arquivo não suportado" });
      }

      console.log('📁 Servindo arquivo:', filename);

      const ext = path.extname(filename).toLowerCase();
      const contentType = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.pdf': 'application/pdf'
      }[ext] || 'application/octet-stream';

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Access-Control-Allow-Origin', '*');

      res.sendFile(filePath);

    } catch (error) {
      console.error('❌ Erro ao servir arquivo:', error);
      res.status(500).json({ error: "Erro ao servir arquivo" });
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

  // Get CNH registration by ID - COM AUTORIZAÇÃO
  app.get("/api/cnh/:id", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      // Validar se admin está autenticado
      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const id = parseInt(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const registration = await storage.getCnhRegistration(id);
      
      if (!registration) {
        return res.status(404).json({ message: "CNH registration not found" });
      }

      // VERIFICAR SE ADMIN TEM ACESSO A ESTA CNH (apenas quem criou)
      if (registration.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }
      
      // Remover dados sensíveis
      const { senha, ...sanitizedRegistration } = registration;
      res.json(sanitizedRegistration);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create new CNH registration
// Create new CNH registration
app.post("/api/cnh", upload.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'cnhFinalEditada', maxCount: 1 },
  { name: 'cnhMeio', maxCount: 1 },
  { name: 'cnhVerso', maxCount: 1 }
]), async (req, res) => {
  try {
    // Test database connection first
    try {
      const testCount = await storage.getTotalCnhCount();
    } catch (dbError) {
      return res.status(500).json({ 
        error: 'Database connection failed'
      });
    }
    
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    // Make photo optional for now (user might submit without files)
    // Create test file to verify upload works
    // Corrigir as linhas 38-44:
    if (!files || Object.keys(files).length === 0) {
      // If no file uploaded, create a test path to verify the system works
      const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
      const testFotoPath = `uploads/${cpfClean}img4.png`;
      // ❌ REMOVER O "return" SOLTO
      // return; // ❌ ESTE É O PROBLEMA
      // ✅ Em vez disso, apenas continue a execução
      console.log('No files uploaded, using test path:', testFotoPath);
    }
    // Remove campos que não existem na tabela
    const { localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto, ...bodyWithoutInvalidFields } = req.body;
    
    // VALIDAÇÃO DE AUTORIZAÇÃO OBRIGATÓRIA
    let sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ error: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ error: "Token inválido ou expirado" });
    }

    // Verificar se é auto-save (não cobra crédito)
    const isAutoSave = req.body.autoSave === 'true';
    console.log('=== CNH CREATION REQUEST ===');
    console.log('Is auto-save:', isAutoSave);
    
    const adminId = currentAdmin.id;
    
    // ✅ VERIFICAÇÃO DE CPF DUPLICADO - AGORA RETORNA ERRO EM VEZ DE FAZER UPDATE
    const cpf = req.body.cpf?.replace(/\D/g, '');
    
    if (!cpf || cpf.length !== 11) {
      return res.status(400).json({ 
        error: "CPF inválido",
        details: "CPF deve conter 11 dígitos" 
      });
    }
    
    // Verificar se CPF já existe no banco
    const existingRegistration = await storage.getCnhRegistrationByCpf(cpf);
    if (existingRegistration) {
      console.log('⚠️ CPF já cadastrado detectado:', cpf);
      
      // Criar um URL para redirecionar ao registro específico
      const cnhId = existingRegistration.id;
      const existingAdminId = existingRegistration.adminId;
      
      // Verificar qual admin está tentando criar
      const isOwner = currentAdmin.id === existingAdminId || currentAdmin.rank === 'dono';
      
      return res.status(409).json({
        error: "CPF já cadastrado",
        message: `Já existe uma CNH cadastrada com o CPF ${req.body.cpf}`,
        details: {
          cnhId: cnhId,
          existingCnh: {
            id: existingRegistration.id,
            nome: existingRegistration.nome,
            cpf: existingRegistration.cpf,
            dataEmissao: existingRegistration.dataEmissao,
            dataValidade: existingRegistration.dataValidade,
            categoria: existingRegistration.categoria,
            adminId: existingRegistration.adminId,
            createdAt: existingRegistration.createdAt
          },
          redirectUrl: `/admin/cnhs-criadas?highlight=${cnhId}&cpf=${cpf}`,
          actions: {
            canView: true,
            canEdit: isOwner,
            canDelete: isOwner
          },
          adminInfo: {
            currentAdminId: currentAdmin.id,
            isOwner: isOwner
          }
        }
      });
    }
    
    // Se não existe, continuar com a criação normal
    console.log('✓ CPF não encontrado no banco, prosseguindo com criação');
    
    // Generate unique password automatically
    const uniquePassword = await generateUniquePassword();
    // Password generated successfully

    // Clean data conforme estrutura da tabela
    const cleanedData = {
      cpf: req.body.cpf.replace(/\D/g, ''),
      nome: req.body.nome,
      uf: req.body.uf,
      sexo: req.body.sexo,
      senha: uniquePassword, // Auto-generated unique password
      categoria: req.body.categoria,
      dataValidade: convertDateStringToDate(req.body.dataValidade),
      dataEmissao: convertDateStringToDate(req.body.dataEmissao),
      numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
      numeroRegistro: req.body.numeroRegistro,
      nomePai: req.body.espelho, // espelho vai para nome_pai
      nomeMae: localEmissao, // local de emissão vai para nome_mae
      dataNascimento: convertDateStringToDate(extractDateFromNascimento(req.body.dataNascimento)), // apenas a data
      hab: convertDateStringToDate(req.body.hab), // Data da primeira habilitação
      docIdentidade: req.body.docIdentidade,
      pai: req.body.pai, // Nome do pai
      mae: req.body.mae, // Nome da mãe
      obs: req.body.obs, // Observações
      codigo_seguranca: req.body.codigo_seguranca,
      renach: req.body.renach,
      adminId: adminId, // Track which admin created this CNH
    };

    // Validate the request body
    const validationResult = insertCnhRegistrationSchema.safeParse(cleanedData);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: validationResult.error.errors 
      });
    }

    // Move uploaded photo to permanent location with CPF-based naming
    let fotoPath = null;
    let foto1Path = null; // Matriz final
    let foto2Path = null; // Matriz 2
    let foto3Path = null; // Matriz 3
    
    const cpfClean = req.body.cpf.replace(/[^\d]/g, ''); // Remove formatting from CPF
    
    // Check if photo was pre-uploaded, if not handle it now
    const preUploadedPhotoPath = `uploads/${cpfClean}img4.png`;
    const preUploadedPhotoFullPath = path.join(process.cwd(), "public", preUploadedPhotoPath);
    
    if (fs.existsSync(preUploadedPhotoFullPath)) {
      // Photo was pre-uploaded, use that path
      fotoPath = preUploadedPhotoPath;
      console.log('✓ Using pre-uploaded photo:', fotoPath);
    } else if (files && files.foto && files.foto[0]) {
      // Handle new upload using buffer
      fotoPath = `uploads/${cpfClean}img4.png`;
      const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
      fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
      console.log('✓ Foto principal saved:', fotoPath);
    }
    
    // Generate physical matriz files
    // Initialize matriz paths (will be updated if files are provided)
    foto1Path = `uploads/${cpfClean}img1.png`; // CNH Final Editada
    foto2Path = `uploads/${cpfClean}img2.png`; // CNH Meio
    foto3Path = `uploads/${cpfClean}img3.png`; // CNH Verso
    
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
    
    if (files?.cnhFinalEditada?.[0]) {
      const cnhFinalPath = `uploads/${cpfClean}img1.png`;
      const cnhFinalPathOriginal = `uploads/${cpfClean}img1_original.png`;
      const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
      const originalPath = path.join(process.cwd(), "public", cnhFinalPathOriginal);
      
      // Salvar original sem rotação para PDF PRIMEIRO (usando buffer)
      fs.writeFileSync(originalPath, files.cnhFinalEditada[0].buffer);
      // Criar arquivo temporário para rotacionar
      const tempPath = path.join(process.cwd(), 'temp', `temp_final_${Date.now()}.png`);
      fs.mkdirSync(path.dirname(tempPath), { recursive: true });
      fs.writeFileSync(tempPath, files.cnhFinalEditada[0].buffer);
      await rotateImage270Right(tempPath, fullPath);
      
      foto1Path = cnhFinalPath;
      console.log('✓ CNH Final original saved (0°):', cnhFinalPathOriginal);
      console.log('✓ CNH Final Editada saved with 90° rotation:', cnhFinalPath);
    }
    
    if (files?.cnhMeio?.[0]) {
      const cnhMeioPath = `uploads/${cpfClean}img2.png`;
      const cnhMeioPathOriginal = `uploads/${cpfClean}img2_original.png`;
      const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
      const originalPath = path.join(process.cwd(), "public", cnhMeioPathOriginal);
      
      // Salvar original sem rotação para PDF PRIMEIRO (usando buffer)
      fs.writeFileSync(originalPath, files.cnhMeio[0].buffer);
      // Criar arquivo temporário para rotacionar
      const tempPath = path.join(process.cwd(), 'temp', `temp_meio_${Date.now()}.png`);
      fs.mkdirSync(path.dirname(tempPath), { recursive: true });
      fs.writeFileSync(tempPath, files.cnhMeio[0].buffer);
      await rotateImage270Right(tempPath, fullPath);
      
      foto2Path = cnhMeioPath;
      console.log('✓ CNH Meio original saved (0°):', cnhMeioPathOriginal);
      console.log('✓ CNH Meio saved with 90° rotation:', cnhMeioPath);
    }
    
    if (files?.cnhVerso?.[0]) {
      const cnhVersoPath = `uploads/${cpfClean}img3.png`;
      const cnhVersoPathOriginal = `uploads/${cpfClean}img3_original.png`;
      const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
      const originalPath = path.join(process.cwd(), "public", cnhVersoPathOriginal);
      
      // Salvar original sem rotação para PDF PRIMEIRO (usando buffer)
      fs.writeFileSync(originalPath, files.cnhVerso[0].buffer);
      // Criar arquivo temporário para rotacionar
      const tempPath = path.join(process.cwd(), 'temp', `temp_verso_${Date.now()}.png`);
      fs.mkdirSync(path.dirname(tempPath), { recursive: true });
      fs.writeFileSync(tempPath, files.cnhVerso[0].buffer);
      await rotateImage270Right(tempPath, fullPath);
      
      foto3Path = cnhVersoPath;
      console.log('✓ CNH Verso original saved (0°):', cnhVersoPathOriginal);
      console.log('✓ CNH Verso saved with 90° rotation:', cnhVersoPath);
    }

    // Extract date from "DD/MM/YYYY, CITY, STATE" format and convert to SQL date format
    const dataNascimentoFormatted = extractDateFromNascimento(req.body.dataNascimento);
    
    // Calculate expiration date (45 days from now)
    const now = new Date();
    const expirationDate = new Date(now.getTime() + (45 * 24 * 60 * 60 * 1000));
    const dataExpiracao = expirationDate.toISOString().split('T')[0]; // Format: YYYY-MM-DD

    // Create the registration with proper field mapping
    const registrationData = {
      cpf: cpfClean, // Save CPF without special characters
      nome: req.body.nome,
      uf: req.body.uf,
      sexo: req.body.sexo,
      senha: uniquePassword, // Use generated password
      categoria: req.body.categoria,
      dataValidade: convertDateFormat(req.body.dataValidade),
      dataEmissao: convertDateFormat(req.body.dataEmissao),
      dataNascimento: dataNascimentoFormatted, // Use formatted date for SQL
      docIdentidade: req.body.docIdentidade,
      numeroRegistro: req.body.numeroRegistro,
      numeroHabilitacao: req.body.numeroRegistro || req.body.numeroHabilitacao || '',
      hab: convertDateFormat(req.body.hab), // Data da primeira habilitação
      // Save photo directories
      foto: fotoPath,
      foto1: foto1Path, // Matriz final
      foto2: foto2Path, // Matriz 2
      foto3: foto3Path, // Matriz 3
      // Direct mapping for pai, mae, obs
      pai: req.body.pai, // Nome do pai
      mae: req.body.mae, // Nome da mãe
      obs: req.body.obs, // Observações
      // Specific field mappings
      nomePai: req.body.espelho, // Nº do espelho da CNH
      nomeMae: req.body.localEmissao, // Cidade / Estado da CNH
      // Add new fields
      codigo_seguranca: req.body.codigo_seguranca,
      renach: req.body.renach,
      // Expiration date
      dataExpiracao: dataExpiracao,
      // CRITICAL: Associate CNH with current admin
      adminId: currentAdmin.id,
    };
    
    // Registration data prepared for saving

    const registration = await storage.createCnhRegistration(registrationData);
    
    // Generate QR Code after user is created (so we have the ID)
    const qrCodePath = await generateQRCodeForUser(registration.id, cpfClean);
    console.log('✓ QR Code path for new registration:', qrCodePath);
    const fullQrPath = path.join(process.cwd(), 'public', qrCodePath);
    console.log('✓ Full QR Code path:', fullQrPath);
    console.log('✓ QR Code exists:', fs.existsSync(fullQrPath));
    
    // Update registration with QR Code path
    await storage.updateCnhRegistration(registration.id, { qrcode: qrCodePath });

    // Generate PDF with all CNH data
    try {
      const pdfData: CnhPdfData = {
        cpf: cpfClean,
        nome: req.body.nome,
        dataNascimento: req.body.dataNascimento || registration.dataNascimento?.toISOString().split('T')[0] || '',
        dataEmissao: req.body.dataEmissao,
        dataValidade: req.body.dataValidade,
        docIdentidade: req.body.docIdentidade,
        numeroRegistro: req.body.numeroRegistro,
        categoria: req.body.categoria,
        pai: req.body.pai || '',
        mae: req.body.mae || '',
        uf: req.body.uf,
        // Usar versões originais sem rotação para PDF
        foto1Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`),
        foto2Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`),
        foto3Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`),
        qrcodePath: path.join(process.cwd(), 'public', qrCodePath)
      };

      const pdfPath = await generateCnhPdfFinal(pdfData);
      console.log('✓ PDF CNH gerado com sucesso:', pdfPath);

      // Generate complete CNH PDF with positioning
      const completeData: CnhCompleteData = {
        cpf: cpfClean,
        nome: req.body.nome, // Nome para o arquivo PDF
        foto1Path: `uploads/${cpfClean}img1.png`, // limpa1
        foto2Path: `uploads/${cpfClean}img2.png`, // parte2  
        foto3Path: `uploads/${cpfClean}img3.png`, // parte3
        qrcodePath: `uploads/${cpfClean}qrimg5.png` // QR Code correto para CNH (não qrimg6 que é carteira de estudante)
      };

      const completePdfPath = await generateCompleteCnhPdf(completeData);
      console.log('✓ PDF completo CNH gerado com sucesso:', completePdfPath);
    } catch (pdfError) {
      console.error('Erro ao gerar PDF:', pdfError);
      // Continue sem bloquear o processo se houver erro no PDF
    }

    // Get first name only for filename
    const firstName = req.body.nome.split(' ')[0];
    const sanitizedNome = firstName.replace(/[^a-zA-Z0-9]/g, '');
    
    res.status(201).json({
      message: "CNH registration created successfully",
      id: registration.id,
      senha: uniquePassword, // Return generated password
      nome: req.body.nome,
      cpf: cpfClean,
      qrcode: qrCodePath,
      pdf: `uploads/CNH_DIGITAL_${cpfClean}.pdf`,
      completePdf: `uploads/CNH_DIGITAL_${cpfClean}.pdf`,
      dataExpiracao: dataExpiracao
    });
  } catch (error) {
    console.error("Error creating CNH registration:", error);
    res.status(500).json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

  // Download PDF route - COM AUTORIZAÇÃO E VALIDAÇÃO COMPLETA
  app.get("/api/download-pdf/:cpf", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO OBRIGATÓRIA
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const cpf = req.params.cpf?.replace(/\D/g, ''); // Remove formatting from CPF
      
      // VALIDAR CPF
      if (!cpf || cpf.length !== 11) {
        return res.status(400).json({ message: "CPF inválido" });
      }
      
      // Look up the user by CPF to get the name
      const user = await storage.getUsuarioByCpf(cpf);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // VERIFICAR SE ADMIN TEM ACESSO A ESTA CNH (apenas quem criou ou dono)
      if (user.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado a esta CNH" });
      }
      
      // APENAS BUSCAR ARQUIVO SEGURO COM BASE NO CPF (evita path traversal)
      const sanitizedCpf = cpf.replace(/[^0-9]/g, ''); // Extra sanitization
      const safePdfPath = path.join(process.cwd(), "public", "uploads", `CNH_DIGITAL_${sanitizedCpf}.pdf`);
      
      // VALIDAÇÃO DE CAMINHO SEGURO (Path Traversal Protection)
      const normalizedPath = path.normalize(safePdfPath);
      const uploadsDir = path.normalize(path.join(process.cwd(), "public", "uploads"));
      if (!normalizedPath.startsWith(uploadsDir)) {
        return res.status(403).json({ message: "Caminho de arquivo inválido" });
      }
      
      // Verificar se arquivo existe
      let pdfPath = null;
      if (fs.existsSync(safePdfPath)) {
        pdfPath = safePdfPath;
      }
      
      if (!pdfPath) {
        return res.status(404).json({ message: "Arquivo PDF não encontrado" });
      }
      
      // VALIDAÇÃO ADICIONAL DO ARQUIVO
      const fileStats = fs.statSync(pdfPath);
      if (fileStats.size === 0) {
        return res.status(404).json({ message: "Arquivo PDF corrompido" });
      }

      // Usar apenas primeiro nome sanitizado para download
      const firstName = user.nome.split(' ')[0];
      const downloadFilename = `${firstName.replace(/[^a-zA-Z0-9]/g, '')}.pdf`;
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
      res.setHeader('Content-Length', fileStats.size.toString());
      
      const fileStream = fs.createReadStream(pdfPath);
      fileStream.on('error', () => {
        res.status(500).json({ message: "Erro ao ler arquivo" });
      });
      fileStream.pipe(res);
    } catch (error) {
      console.error("❌ Error downloading PDF:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Pre-upload photo endpoint - COM AUTORIZAÇÃO E VALIDAÇÃO
  app.post("/api/upload-photo", upload.single('foto'), async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      console.log('Upload-photo - Token recebido:', sessionToken ? 'PRESENTE' : 'AUSENTE');
      
      if (!sessionToken) {
        console.log('Upload-photo - ERROR: Token não fornecido');
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      console.log('Upload-photo - Admin encontrado:', currentAdmin ? `ID: ${currentAdmin.id}` : 'NÃO ENCONTRADO');
      
      if (!currentAdmin) {
        console.log('Upload-photo - ERROR: Token inválido ou admin não encontrado');
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // VALIDAÇÃO RIGOROSA DO ARQUIVO
      const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({ message: "Tipo de arquivo não permitido" });
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        return res.status(400).json({ message: "Arquivo muito grande" });
      }
      
      const cpf = req.body.cpf || 'temp';
      const cpfClean = cpf.replace(/[^\d]/g, '');
      
      // VALIDAR CPF
      if (!cpfClean || cpfClean.length !== 11) {
        return res.status(400).json({ message: "CPF inválido" });
      }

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

  // Pre-upload signature endpoint - COM AUTORIZAÇÃO E VALIDAÇÃO
  app.post("/api/upload-signature", upload.single('assinatura'), async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      console.log('Upload-signature - Token recebido:', sessionToken ? 'PRESENTE' : 'AUSENTE');
      
      if (!sessionToken) {
        console.log('Upload-signature - ERROR: Token não fornecido');
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      console.log('Upload-signature - Admin encontrado:', currentAdmin ? `ID: ${currentAdmin.id}` : 'NÃO ENCONTRADO');
      
      if (!currentAdmin) {
        console.log('Upload-signature - ERROR: Token inválido ou admin não encontrado');
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // VALIDAÇÃO RIGOROSA DO ARQUIVO
      const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({ message: "Tipo de arquivo não permitido" });
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        return res.status(400).json({ message: "Arquivo muito grande" });
      }
      
      const cpf = req.body.cpf || 'temp';
      const cpfClean = cpf.replace(/[^\d]/g, '');
      
      // VALIDAR CPF
      if (!cpfClean || cpfClean.length !== 11) {
        return res.status(400).json({ message: "CPF inválido" });
      }

      const signaturePath = `uploads/${cpfClean}assinatura.png`;
      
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
        filename: `${cpfClean}assinatura.png`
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

  // Admin routes - COM AUTORIZAÇÃO OBRIGATÓRIA
  app.get("/api/admins", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      // APENAS DONOS PODEM VER LISTA COMPLETA DE ADMINS
      if (currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const admins = await storage.getAllAdmins();
      const sanitizedAdmins = admins.map(sanitizeAdminData);
      res.json(sanitizedAdmins);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

	// Get CNHs created by specific admin - VERSÃO MUITO SEGURA
app.get("/api/admins/:adminId/cnhs", async (req, res) => {
  try {
    console.log('🔍 Buscando CNHs para admin:', req.params.adminId);
    
    // VALIDAÇÃO DE AUTORIZAÇÃO
    let sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ message: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ message: "Token inválido ou expirado" });
    }

    const adminId = parseInt(req.params.adminId);
    
    if (!adminId || adminId <= 0 || isNaN(adminId)) {
      return res.status(400).json({ message: "Admin ID inválido" });
    }

    if (currentAdmin.id !== adminId && currentAdmin.rank !== 'dono') {
      return res.status(403).json({ message: "Acesso negado" });
    }

    // Buscar CNHs com tratamento de erro
    let cnhs = [];
    try {
      cnhs = await storage.getCnhsByAdmin(adminId);
      console.log(`📊 Total de CNHs encontradas: ${cnhs?.length || 0}`);
    } catch (dbError) {
      console.error('❌ Erro ao buscar CNHs no banco:', dbError);
      return res.status(500).json({ message: "Erro no banco de dados" });
    }

    // Se não houver CNHs, retornar array vazio
    if (!cnhs || !Array.isArray(cnhs)) {
      console.log('ℹ️ Nenhuma CNH encontrada ou dados inválidos');
      return res.json([]);
    }

    // Processar cada CNH individualmente com try/catch
    const formattedCnhs = [];
    
    for (const cnh of cnhs) {
      try {
        // Validar dados mínimos
        if (!cnh || typeof cnh !== 'object') {
          console.warn('⚠️ CNH inválida encontrada:', cnh);
          continue;
        }

        const formattedCnh = {
          id: Number(cnh.id) || 0,
          cpf: String(cnh.cpf || ''),
          nome: String(cnh.nome || 'Nome não informado'),
          senha: String(cnh.senha || ''), // ADICIONADO A SENHA AQUI
          foto1: cnh.foto1 || null,
          categoria: cnh.categoria || '',
          dataEmissao: cnh.dataEmissao || '',
          dataValidade: cnh.dataValidade || '',
          data_expiracao: cnh.data_expiracao ? new Date(cnh.createdAt).toISOString() : new Date().toISOString(),
          createdAt: cnh.createdAt ? new Date(cnh.createdAt).toISOString() : new Date().toISOString(),
          updatedAt: cnh.updatedAt ? new Date(cnh.updatedAt).toISOString() : new Date().toISOString(),
        };

        formattedCnhs.push(formattedCnh);
        
      } catch (cnhError) {
        console.error('❌ Erro ao processar CNH individual:', cnhError);
        console.log('CNH problemática:', cnh);
        // Continuar processando outras CNHs
        continue;
      }
    }

    console.log(`✅ CNHs formatadas para retorno: ${formattedCnhs.length}`);
    res.json(formattedCnhs);
    
  } catch (error) {
    console.error('❌ Erro geral no endpoint /api/admins/:adminId/cnhs:', error);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
});

  // ROTA EXCLUIR RG DIGITAL
  app.delete("/api/rg-digital/:id", async (req, res) => {
    try {
      console.log('🗑️  Tentando excluir RG Digital:', req.params.id);
      
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const id = parseInt(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const rg = await storage.getRgDigital(id);
      if (!rg) {
        return res.status(404).json({ message: "RG Digital não encontrado" });
      }

      // VERIFICAR SE ADMIN TEM ACESSO A ESTE RG
      if (rg.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      // Excluir RG Digital
      await storage.deleteRgDigital(id);

      console.log(`✅ RG Digital ${id} excluído com sucesso por admin ${currentAdmin.id}`);
      res.json({ message: "RG Digital excluído com sucesso" });
      
    } catch (error) {
      console.error("❌ Error deleting RG Digital:", error);
      res.status(500).json({ 
        message: "Erro ao excluir RG Digital",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });

    // rota excluir cart estudante
    // Excluir Carteira de Estudante - NOVA ROTA
app.delete("/api/carteira-estudante/:id", async (req, res) => {
  try {
    console.log('🗑️  Tentando excluir Carteira de Estudante:', req.params.id);
    
    // VALIDAÇÃO DE AUTORIZAÇÃO
    let sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ message: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ message: "Token inválido ou expirado" });
    }

    const id = parseInt(req.params.id);
    if (!id || id <= 0 || isNaN(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const carteira = await storage.getCarteiraEstudante(id);
    if (!carteira) {
      return res.status(404).json({ message: "Carteira de Estudante não encontrada" });
    }

    // VERIFICAR SE ADMIN TEM ACESSO A ESTA CARTEIRA
    if (carteira.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
      return res.status(403).json({ message: "Acesso negado" });
    }

    // Excluir Carteira de Estudante
    await storage.deleteCarteiraEstudante(id);

    console.log(`✅ Carteira de Estudante ${id} excluída com sucesso por admin ${currentAdmin.id}`);
    res.json({ message: "Carteira de Estudante excluída com sucesso" });
    
  } catch (error) {
    console.error("❌ Error deleting Carteira de Estudante:", error);
    res.status(500).json({ 
      message: "Erro ao excluir Carteira de Estudante",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

    // Excluir RG Digital - NOVA ROTA
  app.delete("/api/rg-digital/:id", async (req, res) => {
    try {
      console.log('🗑️  Tentando excluir RG Digital:', req.params.id);
      
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const id = parseInt(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const rg = await storage.getRgDigital(id);
      if (!rg) {
        return res.status(404).json({ message: "RG Digital não encontrado" });
      }

      // VERIFICAR SE ADMIN TEM ACESSO A ESTE RG
      if (rg.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      // Excluir RG Digital
      await storage.deleteRgDigital(id);

      console.log(`✅ RG Digital ${id} excluído com sucesso por admin ${currentAdmin.id}`);
      res.json({ message: "RG Digital excluído com sucesso" });
      
    } catch (error) {
      console.error("❌ Error deleting RG Digital:", error);
      res.status(500).json({ 
        message: "Erro ao excluir RG Digital",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });

	// ROTA EXCLUIR CNH
app.delete("/api/cnhs/:id", async (req, res) => {
  try {
    console.log('🗑️  Tentando excluir CNH:', req.params.id);
    
    // VALIDAÇÃO DE AUTORIZAÇÃO
    let sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ message: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ message: "Token inválido ou expirado" });
    }

    const id = parseInt(req.params.id);
    if (!id || id <= 0 || isNaN(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const cnh = await storage.getCnhRegistration(id);
    if (!cnh) {
      return res.status(404).json({ message: "CNH não encontrada" });
    }

    // VERIFICAR SE ADMIN TEM ACESSO A ESTA CNH
    if (cnh.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
      return res.status(403).json({ message: "Acesso negado" });
    }

    // Excluir CNH usando a função correta
    await storage.deleteCnhRegistration(id);

    console.log(`✅ CNH ${id} excluída com sucesso por admin ${currentAdmin.id}`);
    
    // RESPOSTA DE SUCESSO COM MENSAGEM PARA ALERTA
    res.json({ 
      success: true,
      message: "✅ CNH excluída com sucesso!",
      deletedId: id
    });
    
  } catch (error) {
    console.error("❌ Error deleting CNH:", error);
    res.status(500).json({ 
      success: false,
      message: "❌ Erro ao excluir CNH",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

	// ... resto do código ...

  // Rota para obter usuários online - COM AUTORIZAÇÃO
  app.get("/api/admins/online", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      // Buscar diretamente da base de dados com query simples
      const result = await db.select().from(admins).where(isNotNull(admins.sessionToken));
      const sanitizedResult = result.map(sanitizeAdminData);
      res.json(sanitizedResult);
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Rota para atualizar perfil com foto - COM AUTORIZAÇÃO E VALIDAÇÃO RIGOROSA
  app.post("/api/admins/:id/profile", upload.single('photo'), async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const adminId = parseInt(req.params.id);
      
      // VALIDAR PARÂMETROS
      if (!adminId || adminId <= 0 || isNaN(adminId)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      // APENAS PODE ALTERAR PRÓPRIO PERFIL OU SE FOR DONO
      if (currentAdmin.id !== adminId && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const updates: any = {};

      // VALIDAÇÃO RIGOROSA DE UPLOAD DE FOTO
      if (req.file && req.file.buffer) {
        // Validar tipo de arquivo
        const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedMimeTypes.includes(req.file.mimetype)) {
          return res.status(400).json({ message: "Tipo de arquivo não permitido para foto de perfil" });
        }

        // Validar tamanho (máximo 2MB)
        if (req.file.size > 2 * 1024 * 1024) {
          return res.status(400).json({ message: "Foto muito grande (máximo 2MB)" });
        }

        // Validar extensão do arquivo
        const allowedExtensions = ['jpg', 'jpeg', 'png'];
        const fileExtension = req.file.originalname.split('.').pop()?.toLowerCase();
        if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
          return res.status(400).json({ message: "Extensão de arquivo não permitida" });
        }

        // Gerar nome seguro do arquivo
        const safeFilename = `admin_${adminId}_${Date.now()}.${fileExtension}`;
        const filepath = path.join('./public/uploads', safeFilename);
        
        // VALIDAÇÃO DE CAMINHO (Path Traversal Protection)
        const normalizedPath = path.normalize(filepath);
        const uploadsDir = path.normalize('./public/uploads');
        if (!normalizedPath.startsWith(uploadsDir)) {
          return res.status(403).json({ message: "Caminho de arquivo inválido" });
        }

        await fs.promises.writeFile(filepath, req.file.buffer);
        updates.profilePhoto = safeFilename;
      }

      // VALIDAÇÃO DA CHAVE (SENHA)
      if (req.body.key) {
        // Validar se a key só contém números e tem tamanho adequado
        if (!/^\d{6,}$/.test(req.body.key)) {
          return res.status(400).json({ message: "A chave deve conter apenas números e ter pelo menos 6 dígitos" });
        }
        
        // Verificar se a chave já existe
        const existingAdmin = await storage.getAdminByKey(req.body.key);
        if (existingAdmin && existingAdmin.id !== adminId) {
          return res.status(400).json({ message: "Esta chave já está em uso" });
        }
        
        updates.key = req.body.key;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "Nenhuma atualização fornecida" });
      }

      const updatedAdmin = await storage.updateAdmin(adminId, updates);
      if (!updatedAdmin) {
        return res.status(404).json({ message: "Usuário não encontrado" });
      }

      res.json({ 
        message: "Perfil atualizado com sucesso",
        admin: sanitizeAdminData(updatedAdmin)
      });
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Cache para evitar cobrança dupla de créditos
  const creditProcessing = new Map<number, boolean>();
  
  // Decrementar créditos do admin - COM AUTORIZAÇÃO
  // Decrementar créditos do admin - COM AUTORIZAÇÃO
app.post("/api/admins/:id/spend-credit", async (req, res) => {
  try {
    console.log('🚨 SPEND-CREDIT ENDPOINT CALLED 🚨');
    console.log('Request IP:', req.ip);
    console.log('Admin ID param:', req.params.id);
    console.log('User-Action header:', req.headers['x-user-action']);
    console.log('CPF from body:', req.body?.cpf);
    
    // PROTEÇÃO: Verificar se é uma ação intencional do usuário
    if (req.headers['x-user-action'] !== 'explicit-cnh-creation') {
      console.log('🚫 BLOCKED: Credit charge without explicit user action');
      return res.status(403).json({ message: "Ação não autorizada" });
    }
    
    // VALIDAÇÃO DE AUTORIZAÇÃO
    let sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ message: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ message: "Token inválido ou expirado" });
    }

    const adminId = parseInt(req.params.id);
    
    // VALIDAR PARÂMETROS
    if (!adminId || adminId <= 0 || isNaN(adminId)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    // ⚠️ PROTEÇÃO CONTRA COBRANÇA DUPLA ⚠️
    if (creditProcessing.get(adminId)) {
      console.log('🚫 BLOCKED: Credit already being processed for admin', adminId);
      return res.status(400).json({ message: "Crédito já está sendo processado" });
    }
    
    // Marcar que está processando crédito
    creditProcessing.set(adminId, true);
    
    // Limpar depois de 5 segundos
    setTimeout(() => {
      creditProcessing.delete(adminId);
    }, 5000);

    // APENAS PODE GASTAR PRÓPRIOS CRÉDITOS OU SE FOR DONO
    if (currentAdmin.id !== adminId && currentAdmin.rank !== 'dono') {
      creditProcessing.delete(adminId);
      return res.status(403).json({ message: "Acesso negado" });
    }
    
    // ✅ VERIFICAÇÃO DE CPF DUPLICADO - NÃO COBRA CRÉDITO SE JÁ EXISTIR
    const cpf = req.body?.cpf?.replace(/\D/g, '');
    if (cpf && cpf.length === 11) {
      const existingRegistration = await storage.getCnhRegistrationByCpf(cpf);
      if (existingRegistration) {
        console.log('⚠️ CPF já cadastrado detectado:', cpf);
        
        const existingAdminId = existingRegistration.adminId;
        const isOwner = currentAdmin.id === existingAdminId;
        
        // Se for o mesmo admin, não cobra crédito
        if (isOwner) {
          console.log('✅ CPF já cadastrado pelo mesmo admin - NÃO COBRANDO CRÉDITO');
          creditProcessing.delete(adminId);
          
          return res.json({
            success: true,
            message: "CPF já cadastrado anteriormente - crédito não cobrado",
            creditos: currentAdmin.creditos, // Retorna saldo atual (sem dedução)
            isExisting: true,
            details: {
              existingId: existingRegistration.id,
              nome: existingRegistration.nome,
              cpf: existingRegistration.cpf
            }
          });
        }
        // Se for outro admin, continua cobrando (cria novo registro)
      }
    }
    
    const admin = await storage.getAdmin(adminId);
    
    if (!admin) {
      creditProcessing.delete(adminId);
      return res.status(404).json({ message: "Admin não encontrado" });
    }
    
    if (admin.creditos <= 0) {
      creditProcessing.delete(adminId);
      return res.status(400).json({ message: "Créditos insuficientes" });
    }
    
    const updatedAdmin = await storage.updateAdmin(adminId, {
      creditos: admin.creditos - 1
    });
    
    // Limpar flag de processamento
    creditProcessing.delete(adminId);
    
    res.json({
      success: true,
      message: "Crédito deduzido com sucesso",
      creditos: updatedAdmin.creditos,
      isExisting: false
    });
  } catch (error) {
    const adminId = parseInt(req.params.id);
    if (adminId) {
      creditProcessing.delete(adminId);
    }
    console.error('❌ Error in spend-credit:', error);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
});

  // Estatísticas de CNH por admin - COM AUTORIZAÇÃO
// app.get("/api/stats/total-cnh", async (req, res) => {
//   try {
//     // VALIDAÇÃO DE AUTORIZAÇÃO
//     let sessionToken = req.cookies?.sessionToken;
//     if (!sessionToken) {
//       return res.status(401).json({ message: "Token de autorização necessário" });
//     }
//
//     const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
//     if (!currentAdmin) {
//       return res.status(401).json({ message: "Token inválido ou expirado" });
//     }
//
//     const adminId = req.query.adminId;
//     
//     if (!adminId) {
//       return res.status(400).json({ message: "Admin ID é obrigatório" });
//     }
//
//     const requestedAdminId = parseInt(adminId as string);
//     
//     // VALIDAR PARÂMETROS
//     if (!requestedAdminId || requestedAdminId <= 0 || isNaN(requestedAdminId)) {
//       return res.status(400).json({ message: "Admin ID inválido" });
//     }
//
//     // APENAS PODE VER PRÓPRIAS ESTATÍSTICAS OU SE FOR DONO
//     if (currentAdmin.id !== requestedAdminId && currentAdmin.rank !== 'dono') {
//       return res.status(403).json({ message: "Acesso negado" });
//     }
//     
//     const total = await storage.getCnhCountByAdmin(requestedAdminId);
//     res.json({ total });
//   } catch (error) {
//     res.status(500).json({ message: "Erro interno do servidor" });
//   }
// });
//
// // Get CNHs created by specific admin
// app.get("/api/admins/:adminId/cnhs", async (req, res) => {
//   try {
//     const adminId = parseInt(req.params.adminId);
//     const cnhs = await storage.getCnhsByAdmin(adminId);
//     const sanitizedCnhs = cnhs.map(sanitizeCnhData);
//     res.json(sanitizedCnhs);
//   } catch (error) {
//     console.error("Error getting CNHs by admin:", error);
//     res.status(500).json({ error: "Failed to get CNHs by admin" });
//   }
// });
//
// // Get full CNH data for editing - COM AUTORIZAÇÃO
// app.get('/api/cnhs/:cnhId', async (req, res) => {
//   try {
//     // VALIDAÇÃO DE AUTORIZAÇÃO
//     let sessionToken = req.cookies?.sessionToken;
//     if (!sessionToken) {
//       return res.status(401).json({ error: "Token de autorização necessário" });
//     }
//
//     const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
//     if (!currentAdmin) {
//       return res.status(401).json({ error: "Token inválido ou expirado" });
//     }
//
//     const cnhId = parseInt(req.params.cnhId);
//     const cnh = await storage.getCnhRegistration(cnhId);
//     if (!cnh) {
//       return res.status(404).json({ error: 'CNH not found' });
//     }
//     
//     // VERIFICAR SE ADMIN TEM ACESSO A ESTA CNH
//     if (cnh.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
//       return res.status(403).json({ error: "Acesso negado a esta CNH" });
//     }
//     
//     // CNH autorizada - retornar dados completos para edição
//     res.json(cnh);
//   } catch (error) {
//     // Error fetching CNH
//     res.status(500).json({ error: 'Failed to fetch CNH' });
//   }
// });

  // Update existing CNH
  app.put('/api/cnhs/:cnhId', upload.any(), async (req, res) => {
    try {
      const cnhId = parseInt(req.params.cnhId);
      // Updating CNH
      
      const existingCnh = await storage.getCnhRegistration(cnhId);
      if (!existingCnh) {
        return res.status(404).json({ error: 'CNH not found' });
      }

      // Parse form data
      const files = req.files as Express.Multer.File[];
      const filesObject: Record<string, Express.Multer.File[]> = {};
      
      if (files) {
        files.forEach(file => {
          if (!filesObject[file.fieldname]) {
            filesObject[file.fieldname] = [];
          }
          filesObject[file.fieldname].push(file);
        });
      }

      // EDIÇÃO INTELIGENTE: Merge de dados - mantém existentes se novos estão vazios
      console.log(`[CNH UPDATE] Fazendo merge inteligente de dados`);
      console.log(`[CNH UPDATE] Dados recebidos:`, JSON.stringify(req.body, null, 2));
      
      const updatedData = {
        cpf: existingCnh.cpf, // CPF não pode ser alterado
        nome: req.body.nome || existingCnh.nome,
        uf: req.body.uf || existingCnh.uf,
        sexo: req.body.sexo || existingCnh.sexo,
        categoria: req.body.categoria || existingCnh.categoria,
        dataValidade: req.body.dataValidade ? convertDateFormat(req.body.dataValidade) : existingCnh.dataValidade,
        dataEmissao: req.body.dataEmissao ? convertDateFormat(req.body.dataEmissao) : existingCnh.dataEmissao,
        numeroRegistro: req.body.numeroRegistro || existingCnh.numeroRegistro,
        docIdentidade: req.body.docIdentidade || existingCnh.docIdentidade,
        pai: req.body.pai || existingCnh.pai || '',
        mae: req.body.mae || existingCnh.mae || '',
        obs: req.body.obs || existingCnh.obs,
        dataNascimento: req.body.dataNascimento ? extractDateFromNascimento(req.body.dataNascimento) : existingCnh.dataNascimento,
        // Extract birth place from dataNascimento and merge with localEmissao if needed
        hab: req.body.hab ? convertDateToSQLFormat(req.body.hab) : existingCnh.hab,
        nomeMae: req.body.localEmissao || (req.body.dataNascimento ? extractCityStateFromNascimento(req.body.dataNascimento) : existingCnh.nomeMae), // local de emissão ou local de nascimento
        nomePai: req.body.espelho || existingCnh.nomePai, // número do espelho
        numeroHabilitacao: req.body.numeroRegistro || existingCnh.numeroHabilitacao,
        codigo_seguranca: req.body.codigo_seguranca || existingCnh.codigo_seguranca,
        renach: req.body.renach || existingCnh.renach,
        adminId: existingCnh.adminId // Manter admin original
      };
      
      console.log(`[CNH UPDATE] Dados após merge:`, JSON.stringify(updatedData, null, 2));

      // Handle new photo upload if provided
      const cpfClean = existingCnh.cpf.replace(/[^\d]/g, '');
      let photoUpdated = false;
      if (filesObject?.foto?.[0]) {
        const fotoPath = `uploads/${cpfClean}img4.png`;
        const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
        fs.writeFileSync(fotoFullPath, filesObject.foto[0].buffer);
        console.log('✓ Nova foto salva:', fotoPath);
        
        // Atualizar o campo foto no banco de dados
        updatedData.foto = fotoPath;
        photoUpdated = true;
      }

      // Handle matrix images from canvas data
      if (req.body.matrizFinal && req.body.matrizFinal.includes(',')) {
        try {
          const matrizFinalBuffer = Buffer.from(req.body.matrizFinal.split(',')[1], 'base64');
          const matrizFinalPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1.png`);
          fs.writeFileSync(matrizFinalPath, matrizFinalBuffer);
          
          // Também salvar versão original sem rotação para PDF
          const matrizFinalOriginalPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`);
          fs.writeFileSync(matrizFinalOriginalPath, matrizFinalBuffer);
          
          updatedData.foto1 = `uploads/${cpfClean}img1.png`;
          console.log('✓ Matriz Final atualizada:', updatedData.foto1);
        } catch (error) {
          console.error('❌ Erro ao processar matrizFinal:', error);
        }
      }

      if (req.body.matrizMeio && req.body.matrizMeio.includes(',')) {
        try {
          const matrizMeioBuffer = Buffer.from(req.body.matrizMeio.split(',')[1], 'base64');
          const matrizMeioPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img2.png`);
          fs.writeFileSync(matrizMeioPath, matrizMeioBuffer);
          
          const matrizMeioOriginalPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`);
          fs.writeFileSync(matrizMeioOriginalPath, matrizMeioBuffer);
          
          updatedData.foto2 = `uploads/${cpfClean}img2.png`;
          console.log('✓ Matriz Meio atualizada:', updatedData.foto2);
        } catch (error) {
          console.error('❌ Erro ao processar matrizMeio:', error);
        }
      }

      if (req.body.matrizVerso && req.body.matrizVerso.includes(',')) {
        try {
          const matrizVersoBuffer = Buffer.from(req.body.matrizVerso.split(',')[1], 'base64');
          const matrizVersoPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img3.png`);
          fs.writeFileSync(matrizVersoPath, matrizVersoBuffer);
          
          const matrizVersoOriginalPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`);
          fs.writeFileSync(matrizVersoOriginalPath, matrizVersoBuffer);
          
          updatedData.foto3 = `uploads/${cpfClean}img3.png`;
          console.log('✓ Matriz Verso atualizada:', updatedData.foto3);
        } catch (error) {
          console.error('❌ Erro ao processar matrizVerso:', error);
        }
      }

      // If photo was updated, copy the new photo to img1 to force immediate visual update
      if (photoUpdated) {
        console.log('🔄 Nova foto detectada - Atualizando matriz principal...');
        
        try {
          const newPhotoPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img4.png`);
          const matrixPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1.png`);
          
          // Verificar se a nova foto existe
          if (fs.existsSync(newPhotoPath)) {
            // Criar backup da matriz atual
            const backupPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_backup.png`);
            if (fs.existsSync(matrixPath)) {
              fs.copyFileSync(matrixPath, backupPath);
            }
            
            // Temporariamente usar a nova foto como matriz principal para visualização imediata
            fs.copyFileSync(newPhotoPath, matrixPath);
            console.log('✓ Matriz principal atualizada temporariamente com nova foto');
            
            // Marcar que precisa regenerar as matrizes completas com template
            updatedData.needsRegeneration = true;
          }
          
        } catch (error) {
          console.error('❌ Erro ao atualizar matriz:', error);
        }
      }
      
      // Update CNH in database
      const updated = await storage.updateCnhRegistration(cnhId, updatedData);

      // Generate new QR Code
      const qrCodePath = await generateQRCodeForUser(cnhId, cpfClean);
      console.log('✓ QR Code path for CNH update:', qrCodePath);
      const fullQrPath = path.join(process.cwd(), 'public', qrCodePath);
      console.log('✓ Full QR Code path:', fullQrPath);
      console.log('✓ QR Code exists:', fs.existsSync(fullQrPath));

      // Forçar regeneração completa da CNH com dados atualizados
      console.log('🔧 Starting complete CNH generation...');
      try {
        const completeData: CnhCompleteData = {
          cpf: cpfClean,
          nome: updatedData.nome || req.body.nome,
          foto1Path: `uploads/${cpfClean}img1.png`,
          foto2Path: `uploads/${cpfClean}img2.png`,
          foto3Path: `uploads/${cpfClean}img3.png`,
          qrcodePath: qrCodePath
        };

        // Forçar regeneração das matrizes antes da geração do PDF
        if (photoUpdated) {
          console.log('🔄 Regenerando todas as matrizes com nova foto...');
          // A nova foto já foi copiada para img1, agora regenerar completo
        }
        
        const pdfPath = await generateCompleteCnhPdf(completeData);
        console.log('✅ Complete CNH PNG generated:', `uploads/${cpfClean}_completa.png`);
        console.log('✅ Complete CNH PDF generated:', pdfPath);
        console.log(`✓ PDF CNH atualizado com sucesso: ${pdfPath}`);
      } catch (pdfError) {
        console.error('Erro ao gerar PDF atualizado:', pdfError);
      }

      console.log(`[CNH UPDATE] CNH ${cnhId} atualizada com sucesso`);
      res.json({
        ...updated,
        qrcode: qrCodePath,
        pdf: `uploads/${cpfClean}.pdf`
      });
    } catch (error) {
      // Error updating CNH
      res.status(500).json({ error: 'Failed to update CNH' });
    }
  });

  // Generate PDF for existing CNH
  app.post('/api/cnhs/:cnhId/generate-pdf', async (req, res) => {
    try {
      const cnhId = parseInt(req.params.cnhId);
      console.log(`[PDF GENERATE] Gerando PDF para CNH ${cnhId}`);
      
      const cnh = await storage.getCnhRegistration(cnhId);
      if (!cnh) {
        return res.status(404).json({ error: 'CNH not found' });
      }

      const cpfClean = cnh.cpf.replace(/[^\d]/g, '');
      
      // Check if required images exist
      const foto1Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`);
      const foto2Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`);
      const foto3Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`);
      const qrCodePath = path.join(process.cwd(), 'public', `uploads/${cpfClean}qrimg6.png`);

      if (!fs.existsSync(foto1Path) || !fs.existsSync(foto2Path) || !fs.existsSync(foto3Path)) {
        return res.status(400).json({ error: 'CNH images not found - cannot generate PDF' });
      }

      // Generate PDF
      const pdfData: CnhPdfData = {
        cpf: cpfClean,
        nome: cnh.nome,
        dataNascimento: cnh.dataNascimento ? cnh.dataNascimento.toISOString().split('T')[0] : '',
        dataEmissao: cnh.dataEmissao || '',
        dataValidade: cnh.dataValidade || '',
        docIdentidade: cnh.docIdentidade || '',
        numeroRegistro: cnh.numeroRegistro || '',
        categoria: cnh.categoria || '',
        pai: cnh.pai || '',
        mae: cnh.mae || '',
        uf: cnh.uf || '',
        foto1Path,
        foto2Path,
        foto3Path,
        qrcodePath
      };

      const pdfPath = await generateCnhPdfFinal(pdfData);
      console.log('✓ PDF gerado com sucesso:', pdfPath);

      res.json({ 
        success: true, 
        pdf: `uploads/${cpfClean}.pdf`,
        message: 'PDF gerado com sucesso' 
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({ error: 'Failed to generate PDF' });
    }
  });

  // REMOVIDO: Endpoint sem autorização - usar o endpoint com autorização abaixo

  // Admin registration endpoint
  app.post("/api/admins/register", async (req, res) => {
    try {
      const { nome, email, password } = req.body;
      
      if (!nome || !email || !password) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios" });
      }

      // Validar formato de email
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Email inválido" });
      }

      // Validar senha forte
      if (password.length < 8) {
        return res.status(400).json({ message: "Senha deve ter pelo menos 8 caracteres" });
      }
      if (!/(?=.*[a-z])/.test(password)) {
        return res.status(400).json({ message: "Senha deve conter pelo menos uma letra minúscula" });
      }
      if (!/(?=.*[A-Z])/.test(password)) {
        return res.status(400).json({ message: "Senha deve conter pelo menos uma letra maiúscula" });
      }
      if (!/(?=.*\d)/.test(password)) {
        return res.status(400).json({ message: "Senha deve conter pelo menos um número" });
      }
      if (!/(?=.*[@$!%*?&])/.test(password)) {
        return res.status(400).json({ message: "Senha deve conter pelo menos um caractere especial (@$!%*?&)" });
      }

      // Verificar se email já existe
      const existingAdminByEmail = await storage.getAdminByEmail(email);
      if (existingAdminByEmail) {
        return res.status(400).json({ message: "Email já está em uso" });
      }

      // Criar novo usuário com cargo revendedor
      const newAdmin = await storage.createAdmin({
        nome,
        email,
        key: password, // Usar password no campo key para compatibilidade
        password: password
      });

      res.json({ message: "Usuário cadastrado com sucesso!", admin: sanitizeAdminData(newAdmin) });
    } catch (error) {
      console.error("Error during admin registration:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admins/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      // Login attempt received
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
      }

      // Buscar admin por email
      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }

      // Verificar senha (campo key armazena a senha)
      if (admin.key !== password) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }

      // Gerar token de sessão e atualizar lastActive
      const sessionToken = crypto.randomBytes(32).toString('hex');
      // Session token generated successfully
      
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const encryptedIP = encryptIP(ipAddress);
      
      const updatedAdmin = await storage.updateAdmin(admin.id, {
        sessionToken,
        lastActive: new Date(),
        ipAddress: encryptedIP
      });

      // Login updated successfully

      // Login direto bem-sucedido - SEM PIN
      const responseData = sanitizeAdminDataForLogin(updatedAdmin || admin);
      // Login response data sanitized

      // Set secure httpOnly cookie with session token
      if (!responseData || !responseData.sessionToken) {
        return res.status(500).json({ message: "Erro ao processar login" });
      }
      
      res.cookie('sessionToken', responseData.sessionToken, {
        httpOnly: true,
        secure: false, // Deve ser true em produção com HTTPS
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });
      
      // Inclui sessionToken na resposta para verificação no frontend
      res.json({ 
        message: "Login successful", 
        admin: {
          id: responseData.id,
          nome: responseData.nome,
          email: responseData.email,
          creditos: responseData.creditos,
          rank: responseData.rank,
          profilePhoto: responseData.profilePhoto,
          sessionToken: responseData.sessionToken, // Necessário para verificação no frontend
          isOnline: responseData.isOnline
        }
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

      // Admin logout successful

      res.json({ message: "Logout successful" });
    } catch (error) {
      // Error during logout
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Change password endpoint
  app.post("/api/admins/change-password", async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Senha atual e nova senha são obrigatórias" });
      }

      // Para simplificar, usar adminId do localStorage no frontend
      const adminString = req.headers['admin'];
      if (!adminString) {
        return res.status(401).json({ message: "Dados de admin não encontrados" });
      }

      let admin;
      try {
        admin = JSON.parse(adminString as string);
      } catch {
        return res.status(401).json({ message: "Dados de admin inválidos" });
      }

      // Buscar admin atualizado do banco
      const currentAdmin = await storage.getAdmin(admin.id);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Admin não encontrado" });
      }

      // Verificar senha atual
      if (currentAdmin.key !== currentPassword) {
        return res.status(400).json({ message: "Senha atual incorreta" });
      }

      // Validar nova senha forte
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Nova senha deve ter pelo menos 8 caracteres" });
      }
      if (!/(?=.*[a-z])/.test(newPassword)) {
        return res.status(400).json({ message: "Nova senha deve conter pelo menos uma letra minúscula" });
      }
      if (!/(?=.*[A-Z])/.test(newPassword)) {
        return res.status(400).json({ message: "Nova senha deve conter pelo menos uma letra maiúscula" });
      }
      if (!/(?=.*\d)/.test(newPassword)) {
        return res.status(400).json({ message: "Nova senha deve conter pelo menos um número" });
      }
      if (!/(?=.*[@$!%*?&])/.test(newPassword)) {
        return res.status(400).json({ message: "Nova senha deve conter pelo menos um caractere especial (@$!%*?&)" });
      }

      // Verificar se nova senha é diferente da atual
      if (currentPassword === newPassword) {
        return res.status(400).json({ message: "A nova senha deve ser diferente da senha atual" });
      }

      // Atualizar senha
      const updatedAdmin = await storage.updateAdmin(currentAdmin.id, {
        key: newPassword
      });

      // Password change successful

      res.json({ message: "Senha alterada com sucesso!", admin: sanitizeAdminData(updatedAdmin) });
    } catch (error) {
      // Error during password change
      res.status(500).json({ message: "Internal server error" });
    }
  });

  
  // Verificar se CPF já existe
  app.get("/api/check-cpf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf.replace(/\D/g, '');
      
      if (!cpf || cpf.length !== 11) {
        return res.status(400).json({ error: "CPF inválido" });
      }
      
      // Buscar CNH pelo CPF
      const cnh = await storage.getCnhRegistrationByCpf(cpf);
      
      if (cnh) {
        return res.json({
          exists: true,
          cnhId: cnh.id,
          nome: cnh.nome,
          cpf: cnh.cpf,
          dataEmissao: cnh.dataEmissao,
          dataValidade: cnh.dataValidade,
          categoria: cnh.categoria,
          adminId: cnh.adminId,
          createdAt: cnh.createdAt
        });
      }
      
      return res.json({ exists: false });
      
    } catch (error) {
      console.error('Erro ao verificar CPF:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Rota para buscar dados atualizados de um admin específico - COM AUTORIZAÇÃO
  app.get("/api/admins/:id", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Não foi possível localizar, relogue.." });
      }

      const { id } = req.params;
      const adminId = parseInt(id);
      
      if (isNaN(adminId) || adminId <= 0) {
        return res.status(400).json({ message: "ID inválido" });
      }

      // APENAS PODE VER PRÓPRIOS DADOS OU SE FOR DONO
      if (currentAdmin.id !== adminId && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }
      
      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ message: "Admin não encontrado" });
      }
      
      res.json(sanitizeAdminData(admin));
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // REMOVIDO: Endpoint de criação de admin desabilitado por segurança
  // A criação de novos administradores deve ser feita diretamente no banco de dados
  // para evitar criação não autorizada de contas administrativas

  // Change password endpoint - COM AUTORIZAÇÃO E VALIDAÇÃO
  app.post("/api/admins/:id/change-password", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const id = parseInt(req.params.id);
      const { currentPassword, newPassword } = req.body;

      // VALIDAR PARÂMETROS
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Senha atual e nova senha são obrigatórias" });
      }

      // VALIDAR FORÇA DA NOVA SENHA
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Nova senha deve ter pelo menos 6 caracteres" });
      }

      // APENAS PODE ALTERAR PRÓPRIA SENHA OU SE FOR DONO
      if (currentAdmin.id !== id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const admin = await storage.getAdmin(id);
      if (!admin) {
        return res.status(404).json({ message: "Admin não encontrado" });
      }

      // Verificar senha atual (apenas se não for dono alterando senha de outro)
      if (currentAdmin.id === id && admin.key !== currentPassword) {
        return res.status(401).json({ message: "Senha atual incorreta" });
      }

      // Atualizar senha
      const updatedAdmin = await storage.updateAdmin(id, { key: newPassword });
      if (!updatedAdmin) {
        return res.status(500).json({ message: "Falha ao atualizar senha" });
      }

      res.json({ message: "Senha alterada com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Update admin endpoint - COM AUTORIZAÇÃO E VALIDAÇÃO RIGOROSA
  app.patch("/api/admins/:id", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ message: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      const id = parseInt(req.params.id);
      const updates = req.body;

      // VALIDAR PARÂMETROS
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      // APENAS DONO PODE ATUALIZAR OUTROS ADMINS
      if (currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Apenas donos podem atualizar dados de administradores" });
      }

      // VALIDAR E SANITIZAR CAMPOS PERMITIDOS
      const allowedFields = ['nome', 'email', 'creditos', 'rank'];
      const sanitizedUpdates: any = {};
      
      for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key)) {
          // Validação específica por campo
          if (key === 'email' && value && typeof value === 'string') {
            if (!value.includes('@')) {
              return res.status(400).json({ message: "Email inválido" });
            }
            sanitizedUpdates[key] = value.toLowerCase().trim();
          } else if (key === 'creditos' && typeof value === 'number') {
            if (value < 0 || value > 999999) {
              return res.status(400).json({ message: "Valor de créditos inválido" });
            }
            sanitizedUpdates[key] = value;
          } else if (key === 'rank' && typeof value === 'string') {
            const validRanks = ['dono', 'admin', 'revendedor'];
            if (!validRanks.includes(value)) {
              return res.status(400).json({ message: "Rank inválido" });
            }
            sanitizedUpdates[key] = value;
          } else if (key === 'nome' && typeof value === 'string') {
            sanitizedUpdates[key] = value.trim().substring(0, 100);
          }
        }
      }

      if (Object.keys(sanitizedUpdates).length === 0) {
        return res.status(400).json({ message: "Nenhum campo válido para atualizar" });
      }

      const admin = await storage.updateAdmin(id, sanitizedUpdates);
      if (!admin) {
        return res.status(404).json({ message: "Admin não encontrado" });
      }

      res.json({ message: "Admin atualizado com sucesso", admin: sanitizeAdminData(admin) });
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });



  app.post("/api/create-pix-payment", async (req, res) => {
    try {
      console.log('=== PIX PAYMENT REQUEST ===');
      console.log('Request body:', JSON.stringify(req.body, null, 2));
      
      const { amount, credits, adminId, adminName } = req.body;
      
      if (!amount || !credits || !adminId || !adminName || 
          typeof amount !== 'number' || typeof credits !== 'number' || 
          typeof adminId !== 'number' || typeof adminName !== 'string') {
        return res.status(400).json({ error: "Dados incompletos ou inválidos" });
      }

      if (amount <= 0 || amount > 10000 || credits <= 0 || credits > 250) {
        return res.status(400).json({ error: "Valores fora dos limites permitidos" });
      }

      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(400).json({ error: "Admin não encontrado" });
      }

      const sanitizedAdminName = adminName.replace(/[<>\"'&]/g, '').trim().substring(0, 50);

      const publicKey = process.env.VIZZIONPAY_PUBLIC_KEY;
      const privateKey = process.env.VIZZIONPAY_PRIVATE_KEY;
      

      const identifier = `DATA_SISTEMAS_${adminId}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      
      const amountSplit = Math.round(amount * 0.05 * 100) / 100;
      
      const pixRequest = {
        identifier: identifier,
        amount: Math.round(amount * 100) / 100,
        client: {
          name: sanitizedAdminName,
          email: `admin${adminId}@datasystem.com`,
          phone: "(83) 99415-9822",
          document: "05916691378"
        },
        splits: [
          {
            producerId: 'cmd80ujse00klosducwe52nkw',
            amount: amountSplit
          }
        ],
        callbackUrl: `${config.domain.url}/api/vizzionpay-webhook`
      };

      console.log('VizzionPay request:', JSON.stringify(pixRequest, null, 2));
      console.log('Making request to VizzionPay...');
      
      const baseUrl = 'https://app.vizzionpay.com';
      const pixKey = process.env.VIZZIONPAY_PIX_KEY;
      
      console.log('Using VizzionPay URL: https://app.vizzionpay.com/api/v1/gateway/pix/receive');
      console.log('Headers being sent:', {
        'Content-Type': 'application/json',
        'Authorization': pixKey ? 'Bearer [HIDDEN]' : 'NOT_SET',
        'x-public-key': publicKey ? '[HIDDEN]' : 'NOT_SET',
        'x-secret-key': privateKey ? '[HIDDEN]' : 'NOT_SET'
      });
      
      const vizzionResponse = await fetch('https://app.vizzionpay.com/api/v1/gateway/pix/receive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-public-key': publicKey,
          'x-secret-key': privateKey,
        },
        body: JSON.stringify(pixRequest),
      });
      
      console.log('VizzionPay response status:', vizzionResponse.status);
      console.log('VizzionPay response headers:', Object.fromEntries(vizzionResponse.headers.entries()));

      if (!vizzionResponse.ok) {
        const errorData = await vizzionResponse.text();
        console.error('VizzionPay error response:', errorData);

        throw new Error(`VizzionPay error: ${vizzionResponse.status} - ${errorData}`);
      }

      const pixData = await vizzionResponse.json();
      
      // Exibir a resposta completa da VizzionPay no console
      console.log('📨 VizzionPay response received:', JSON.stringify(pixData, null, 2));

      if (!pixData.transactionId || typeof pixData.transactionId !== 'string') {
        throw new Error('Invalid VizzionPay response');
      }

      const filteredPixData = {
        transactionId: pixData.transactionId,
        qrCode: pixData.pix?.code || pixData.qrCode || pixData.copyPaste,
        qrCodeBase64: pixData.pix?.base64 || pixData.qrCodeBase64,
        copyPaste: pixData.pix?.code || pixData.copyPaste || pixData.qrCode,
        amount: amount,
        dueDate: pixData.dueDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: "PENDING"
      };

      await storage.createPixPayment({
        adminId: parseInt(adminId.toString()),
        adminName: sanitizedAdminName,
        transactionId: pixData.transactionId, // Usar o transactionId retornado pela VizzionPay
        amount: Math.round(amount * 100) / 100,
        credits: parseInt(credits.toString()),
        status: 'PENDING'
      });
      
      console.log('✅ Pagamento PIX salvo no banco de dados com transactionId:', pixData.transactionId);

      res.json(filteredPixData);
    } catch (error) {
      console.error('PIX Payment Error:', error);
      console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({ error: "Erro ao criar pagamento PIX", details: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post("/api/vizzionpay-webhook", async (req, res) => {
    try {
      console.log('📨 VizzionPay webhook received:', JSON.stringify(req.body, null, 2));
      
      const { event, token, transaction } = req.body;
      
      // Validate webhook token if configured (enhanced security from old code)
      const expectedToken = process.env.VIZZIONPAY_WEBHOOK_TOKEN;
      if (expectedToken) {
        if (token !== expectedToken) {
          console.error("❌ Token do webhook inválido:", { received: token, expected: "[HIDDEN]" });
          return res.status(401).json({ error: "Token do webhook inválido" });
        }
        console.log("✅ Token do webhook validado com sucesso");
      }
      
      if (!transaction || !transaction.id) {
        console.error("❌ Dados da transação não encontrados no webhook");
        return res.status(400).json({ error: "Dados da transação não encontrados" });
      }
      
      const transactionId = transaction.id; // Usar identifier em vez de id
      const status = transaction.status;
      
      const payment = await storage.getPixPaymentByTransactionId(transactionId);
      if (!payment) {
        console.error("❌ Pagamento não encontrado no banco de dados:", transactionId);
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }
      
      if (status === "COMPLETED") {
        console.log("✅ Pagamento confirmado, processando...");
        
        if (payment.status === "PAID") {
          console.log("⚠️ Pagamento já foi processado anteriormente");
          return res.status(200).json({ received: true, message: "Pagamento já processado" });
        }
        
        await storage.updatePixPaymentStatus(transactionId, "PAID");
        // Log silenciado para console limpo
        
        const adminId = payment.adminId;
        const credits = payment.credits;
        
        // Log silenciado para console limpo
        const result = await storage.updateAdminCredits(adminId, credits);
        // Log silenciado para console limpo
        
      } else if (status === "PENDING") {
        // Log silenciado para console limpo
      } else {
        // Log silenciado para console limpo
      }
      
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("❌ Webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Check payment status endpoint
  app.get("/api/check-payment-status/:transactionId", async (req, res) => {
    try {
      const { transactionId } = req.params;
      
      // Log silenciado para console limpo

      const payment = await storage.getPixPaymentByTransactionId(transactionId);
      if (!payment) {
        console.error("❌ Pagamento não encontrado no banco de dados:", transactionId);
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }
      
      // Log silenciado para console limpo
      
      if (payment.status === "PAID") {
        // Log silenciado para console limpo
        return res.json({
          status: "PAID",
          transactionId: payment.transactionId,
          amount: payment.amount,
          credits: payment.credits,
          createdAt: payment.createdAt,
          message: "Pagamento confirmado"
        });
      }

      // Return current pending status
      res.json({
        status: payment.status,
        transactionId: payment.transactionId,
        amount: payment.amount,
        credits: payment.credits,
        createdAt: payment.createdAt,
        message: "Pagamento pendente"
      });
    } catch (error) {
      console.error("❌ Erro ao verificar status:", error);
      res.status(500).json({ error: "Erro ao verificar status do pagamento" });
    }
  });

  // Get PIX payment history for admin - COM AUTORIZAÇÃO
app.get("/api/pix-payments", async (req, res) => {
  try {
    const sessionToken = req.cookies?.sessionToken;
    if (!sessionToken) {
      return res.status(401).json({ error: "Token de autorização necessário" });
    }

    const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
    if (!currentAdmin) {
      return res.status(401).json({ error: "Token inválido ou expirado" });
    }

    // Buscar somente os pagamentos do admin logado
    const payments = await storage.getPixPaymentsByAdminId(currentAdmin.id);

    const sanitizedPayments = payments.map(payment => ({
      id: payment.id,
      amount: payment.amount,
      credits: payment.credits,
      status: payment.status,
      createdAt: payment.createdAt,
      paidAt: payment.paidAt
    }));

    res.json(sanitizedPayments);
  } catch (error) {
    console.error("❌ PIX PAYMENTS ERROR:", error);
    res.status(500).json({ error: "Erro ao buscar histórico de pagamentos PIX" });
  }
});



  // Endpoint para atualizar matriz CNH - COM AUTORIZAÇÃO E VALIDAÇÃO
  app.post("/api/update-matrix/:cpf", async (req, res) => {
    try {
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ error: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ error: "Token inválido ou expirado" });
      }

      const cpf = req.params.cpf.replace(/\D/g, '');
      
      // VALIDAR CPF
      if (!cpf || cpf.length !== 11) {
        return res.status(400).json({ error: "CPF inválido" });
      }

      // VERIFICAR SE ADMIN TEM ACESSO A ESTA CNH
      const cnhRecord = await storage.getCnhRegistrationByCpf(cpf);
      if (!cnhRecord) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }

      if (cnhRecord.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Acesso negado a esta CNH" });
      }
      
      // VALIDAÇÃO SEGURA DE CAMINHOS (Path Traversal Protection)
      const sanitizedCpf = cpf.replace(/[^0-9]/g, '');
      const newPhotoPath = path.join(process.cwd(), 'public', `uploads/${sanitizedCpf}img4.png`);
      const matrixPath = path.join(process.cwd(), 'public', `uploads/${sanitizedCpf}img1.png`);
      
      // Verificar se paths estão dentro do diretório permitido
      const uploadsDir = path.normalize(path.join(process.cwd(), 'public', 'uploads'));
      if (!path.normalize(newPhotoPath).startsWith(uploadsDir) || 
          !path.normalize(matrixPath).startsWith(uploadsDir)) {
        return res.status(403).json({ error: "Caminho de arquivo inválido" });
      }
      
      // Verificar se nova foto existe
      if (!fs.existsSync(newPhotoPath)) {
        return res.status(404).json({ error: 'Nova foto não encontrada' });
      }
      
      // Copiar nova foto para matriz principal
      fs.copyFileSync(newPhotoPath, matrixPath);
      
      res.json({ success: true, message: 'Matriz atualizada com sucesso' });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao atualizar matriz' });
    }
  });

  // Criar pagamento PIX
  app.post("/api/create-pix-payment", async (req, res) => {
    try {
      const { amount, credits, adminId, adminName } = req.body;
      
      if (!amount || !credits || !adminId || !adminName) {
        return res.status(400).json({ error: "Dados incompletos" });
      }

      const publicKey = process.env.VIZZIONPAY_PUBLIC_KEY;
      const privateKey = process.env.VIZZIONPAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        console.log('⚠️ Credenciais VizzionPay não configuradas, usando modo simulação');
        
        // Modo de simulação quando não há credenciais
        const mockTransactionId = `MOCK_${adminId}_${Date.now()}`;
        
        await storage.createPixPayment({
          adminId,
          adminName,
          transactionId: mockTransactionId,
          amount: amount,
          credits: credits,
          status: 'PENDING'
        });

        // Simular confirmação automática após 5 segundos
        setTimeout(async () => {
          try {
            await storage.updatePixPaymentStatus(mockTransactionId, 'PAID');
            await storage.updateAdminCredits(adminId, credits);
            console.log(`✅ Pagamento PIX mock confirmado automaticamente: ${mockTransactionId}`);
          } catch (error) {
            console.error('Erro na confirmação automática:', error);
          }
        }, 5000);

        // Gerar QR Code base64 mock mais realista
        const qrCodeBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZAAAAGQCAYAAACAvzbMAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAABBeSURBVHhe7Z1RbN1EEseddNr/9V9/9V9vqr/+6qtu1V999Vdf9VVf9VVfdd/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV/1VV+ckEhZcwAADsMAAA7DAcdvqGQAABBeSUR';

        const pixCode = `00020126580014BR.GOV.BCB.PIX0136mock-pix-code-${mockTransactionId}5204000053039865802BR5925DATA SISTEMAS6009SAO PAULO62070503***6304ABCD`;
        
        return res.json({
          transactionId: mockTransactionId,
          qrCode: pixCode,
          qrCodeImage: null // Será gerado no frontend com a biblioteca qrcode
        });
      }

      const identifier = `DATA_SISTEMAS_${adminId}_${Date.now()}`;
      
      const pixRequest = {
        identifier: identifier,
        amount: amount,
        client: {
          name: adminName,
          email: `suporte${adminId}@datasystem.com`,
          phone: "(31) 93295-7205",
          document: "053.706.768-01"
        },
        products: [
          {
            id: "credits_recharge",
            name: `Recarga de ${credits} créditos`,
            quantity: 1,
            price: amount
          }
        ],
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        metadata: {
          adminId: adminId.toString(),
          credits: credits.toString(),
          system: "DATA_SISTEMAS"
        },
        callbackUrl: `${config.domain.url}/api/vizzionpay-webhook`
      };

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

      // Filtrar dados sensíveis antes de enviar para o cliente
      const filteredPixData = {
        transactionId: pixData.transactionId,
        qrCode: pixData.pix.code,
        qrCodeImage: pixData.pix.base64,
      };

      await storage.createPixPayment({
        adminId,
        adminName,
        transactionId: filteredPixData.transactionId,
        amount: amount,
        credits: credits,
        status: 'PENDING'
      });

      res.json(filteredPixData);
    } catch (error) {
      console.error('❌ Error creating PIX payment:', error);
      res.status(500).json({ error: "Erro ao criar pagamento PIX" });
    }
  });

  // Webhook VizzionPay
  app.post("/api/vizzionpay-webhook", async (req, res) => {
    try {
      console.log('📨 VizzionPay webhook received:', JSON.stringify(req.body, null, 2));
      
      const { event, token, transaction } = req.body;
      
      const expectedToken = process.env.VIZZIONPAY_WEBHOOK_TOKEN;
      if (!expectedToken) {
        console.error('❌ VIZZIONPAY_WEBHOOK_TOKEN não configurado');
        return res.status(500).json({ error: "Token do webhook não configurado" });
      }
      
      if (token !== expectedToken) {
        console.error('❌ Token do webhook inválido:', { received: token, expected: expectedToken });
        return res.status(401).json({ error: "Token do webhook inválido" });
      }
      
      console.log('✅ Token do webhook validado com sucesso');
      
      if (!transaction || !transaction.id) {
        console.error('❌ Dados da transação não encontrados no webhook');
        return res.status(400).json({ error: "Dados da transação não encontrados" });
      }
      
      const transactionId = transaction.id;
      const status = transaction.status;
      
      const payment = await storage.getPixPayment(transactionId);
      if (!payment) {
        console.error('❌ Pagamento não encontrado:', transactionId);
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }

      if (status === 'COMPLETED' && payment.status !== 'PAID') {
        await storage.updatePixPaymentStatus(transactionId, 'PAID');
        await storage.updateAdminCredits(payment.adminId, payment.credits);
        console.log(`✅ Pagamento confirmado via webhook: ${transactionId} - ${payment.credits} créditos adicionados`);
      }

      res.json({ status: 'success' });
    } catch (error) {
      console.error('❌ Error processing webhook:', error);
      res.status(500).json({ error: "Erro no processamento do webhook" });
    }
  });



  // ENDPOINT ESPECIAL: Confirmar pagamento PIX mock manualmente (apenas desenvolvimento)
  app.post("/api/simulate-pix-confirmation/:transactionId", async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ error: "Endpoint apenas para desenvolvimento" });
      }

      const { transactionId } = req.params;
      
      if (!transactionId.startsWith('MOCK_')) {
        return res.status(400).json({ error: "Apenas pagamentos mock podem ser confirmados assim" });
      }

      // Buscar pagamento
      const payment = await storage.getPixPayment(transactionId);
      if (!payment) {
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }

      if (payment.status === 'PAID') {
        return res.status(400).json({ error: "Pagamento já confirmado" });
      }

      // Confirmar pagamento e adicionar créditos
      await storage.updatePixPaymentStatus(transactionId, 'PAID');
      await storage.updateAdminCredits(payment.adminId, payment.credits);
      
      console.log(`✅ Pagamento PIX mock confirmado manualmente: ${transactionId}`);
      console.log(`→ ${payment.credits} créditos adicionados ao admin ${payment.adminId}`);

      res.json({
        success: true,
        message: "Pagamento PIX simulado confirmado",
        transactionId,
        credits: payment.credits
      });

    } catch (error) {
      console.error("Erro ao confirmar PIX mock:", error);
      res.status(500).json({ error: "Erro interno" });
    }
  });

  // ==================== CARTEIRA DE ESTUDANTE ROUTES ====================

// Criar carteira de estudante - VERSÃO CORRIGIDA
app.post("/api/carteira-estudante", uploadCarteiraEstudante.single('perfilImagem'), async (req, res) => {
  try {
    console.log('=== CRIAR CARTEIRA DE ESTUDANTE ===');
    console.log('Dados recebidos:', req.body);
    
    const adminId = parseInt(req.body.adminId);
    if (!adminId) {
      return res.status(400).json({ error: "ID do admin é obrigatório" });
    }
    
    // Processar dataNascimento - manter como YYYY-MM-DD no banco
    let dataNascimento = req.body.dataNascimento;
    
    // Se estiver no formato DD/MM/YYYY, converter para YYYY-MM-DD
    if (dataNascimento && dataNascimento.includes('/')) {
      const [day, month, year] = dataNascimento.split('/');
      dataNascimento = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    
    console.log('Data de nascimento processada:', dataNascimento);
    
    // Criar objeto para validação
    const carteiraData = {
      nome: req.body.nome,
      cpf: req.body.cpf.replace(/\D/g, ''),
      rg: req.body.rg,
      // ⚠️ NÃO converter para Date aqui - use new Date() apenas para validação do Zod
      dataNascimento: dataNascimento, // Mantém como string
      faculdade: req.body.faculdade,
      graduacao: req.body.graduacao,
      adminId: adminId
    };
    
    // Se o schema exige Date, converter temporariamente apenas para validação
    const validatedData = insertCarteiraEstudanteSchema.parse({
      ...carteiraData,
      // Converter para Date apenas para validação
      dataNascimento: new Date(dataNascimento + 'T00:00:00Z') // Força UTC
    });
    
    // Mas depois voltar para string para salvar no banco
    const finalData = {
      ...validatedData,
      dataNascimento: dataNascimento, // Volta para string YYYY-MM-DD
      senha: Math.floor(100000 + Math.random() * 900000).toString()
    };
    
    // Processar upload de imagem se fornecido
    if (req.file) {
      const cpfLimpo = carteiraData.cpf;
      const imageName = `${cpfLimpo}img6.png`;
      const imagePath = path.join(uploadDir, imageName);
      
      try {
        // Processar e salvar imagem
        await sharp(req.file.buffer)
          .resize(400, 400, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          })
          .png({ quality: 90 })
          .toFile(imagePath);
        
        finalData.perfilImagem = imageName;
        console.log(`✓ Imagem de perfil salva: ${imageName}`);
      } catch (imageError) {
        console.error('Erro ao processar imagem:', imageError);
        return res.status(500).json({ error: "Erro ao processar imagem" });
      }
    }
    
    // Gerar QR Code para a carteira de estudante
    const cpfLimpo = carteiraData.cpf;
    const qrCodeName = `${cpfLimpo}qrimg6.png`;
    const qrCodePath = path.join(uploadDir, qrCodeName);
    
    try {
      // URL do QR code para carteira de estudante
      const qrCodeUrl = `https://abafe-certificado.info/qrcode.php?cpf=${cpfLimpo}`;
      
      await QRCode.toFile(qrCodePath, qrCodeUrl, {
        type: 'png',
        width: 400,
        margin: 1,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      console.log(`✓ QR Code da carteira gerado: ${qrCodeName}`);
    } catch (qrError) {
      console.error('Erro ao gerar QR code:', qrError);
      // Continue sem o QR code se der erro
    }
    
    // Deduzir 1 crédito do admin antes de criar a carteira
    await storage.deductAdminCredits(adminId, 1);
    
    // Salvar no banco
    const carteiraCriada = await storage.createCarteiraEstudante(finalData);
    
    console.log('✓ Carteira de estudante criada:', carteiraCriada.id);
    console.log('✅ Data de nascimento salva:', carteiraCriada.dataNascimento);
    
    res.status(201).json({
      id: carteiraCriada.id,
      nome: carteiraCriada.nome,
      cpf: carteiraCriada.cpf,
      senha: carteiraCriada.senha,
      faculdade: carteiraCriada.faculdade,
      graduacao: carteiraCriada.graduacao,
      dataNascimento: carteiraCriada.dataNascimento, // Incluir na resposta
      message: "Carteira de estudante criada com sucesso!"
    });
    
  } catch (error) {
    console.error('Erro ao criar carteira de estudante:', error);
    res.status(500).json({ 
      error: "Erro interno do servidor",
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

  // Editar carteira de estudante
  app.put("/api/carteira-estudante/:cpf", uploadCarteiraEstudante.single('perfilImagem'), async (req, res) => {
    try {
      console.log('=== EDITAR CARTEIRA DE ESTUDANTE ===');
      console.log('CPF:', req.params.cpf);
      console.log('Dados recebidos:', req.body);
      console.log('Arquivo:', req.file);
      
      const cpf = req.params.cpf.replace(/\D/g, '');
      const adminId = parseInt(req.body.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }
      
      // Verificar se carteira existe
      const carteiraExistente = await storage.getCarteiraEstudanteByCpf(cpf);
      if (!carteiraExistente) {
        return res.status(404).json({ error: "Carteira de estudante não encontrada" });
      }
      
      // Verificar se admin tem permissão (só pode editar suas próprias carteiras)
      if (carteiraExistente.adminId !== adminId) {
        return res.status(403).json({ error: "Você não tem permissão para editar esta carteira" });
      }
      
      const updateData: any = {
        nome: req.body.nome,
        rg: req.body.rg,
        dataNascimento: convertDateStringToDate(req.body.dataNascimento),
        faculdade: req.body.faculdade,
        graduacao: req.body.graduacao,
      };
      
      // Processar upload de nova imagem se fornecido
      if (req.file) {
        const imageName = `${cpf}img6.png`;
        const imagePath = path.join(uploadDir, imageName);
        
        try {
          // Remover imagem antiga se existir
          if (carteiraExistente.perfilImagem && fs.existsSync(path.join(uploadDir, carteiraExistente.perfilImagem))) {
            fs.unlinkSync(path.join(uploadDir, carteiraExistente.perfilImagem));
          }
          
          // Processar e salvar nova imagem
          await sharp(req.file.buffer)
            .resize(400, 400, {
              fit: 'inside',
              withoutEnlargement: true,
              background: { r: 255, g: 255, b: 255, alpha: 1 }
            })
            .png({ quality: 90 })
            .toFile(imagePath);
          
          updateData.perfilImagem = imageName;
          console.log(`✓ Nova imagem de perfil salva: ${imageName}`);
        } catch (imageError) {
          console.error('Erro ao processar nova imagem:', imageError);
          return res.status(500).json({ error: "Erro ao processar nova imagem" });
        }
      }
      
      // Atualizar no banco
      const carteiraAtualizada = await storage.updateCarteiraEstudante(cpf, updateData);
      
      console.log('✓ Carteira de estudante atualizada:', carteiraAtualizada.id);
      
      res.json({
        id: carteiraAtualizada.id,
        nome: carteiraAtualizada.nome,
        cpf: carteiraAtualizada.cpf,
        rg: carteiraAtualizada.rg,
        faculdade: carteiraAtualizada.faculdade,
        graduacao: carteiraAtualizada.graduacao,
        message: "Carteira de estudante atualizada com sucesso!"
      });
      
    } catch (error) {
      console.error('Erro ao editar carteira de estudante:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  // Buscar carteiras de estudante por admin
  app.get("/api/carteira-estudante/:adminId", async (req, res) => {
    try {
      const adminId = parseInt(req.params.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin inválido" });
      }
      
      const carteiras = await storage.getCarteirasEstudanteByAdmin(adminId);
      res.json(carteiras);
      
    } catch (error) {
      console.error('Erro ao buscar carteiras de estudante:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // === RG DIGITAL ROUTES ===

  // Configuração de multer para RG Digital
  const uploadRgDigital = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Tipo de arquivo não permitido. Use apenas JPG, JPEG ou PNG.'));
      }
    }
  });

  // Criar RG Digital
  app.post("/api/rg-digital", uploadRgDigital.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🎯 Criando RG Digital...');
      console.log('Dados recebidos:', req.body);
      
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const adminId = parseInt(req.body.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }

      // Validar dados obrigatórios
      if (!req.body.cpf || !req.body.nomeCompleto) {
        return res.status(400).json({ error: "CPF e nome completo são obrigatórios" });
      }

      const cpfLimpo = req.body.cpf.replace(/\D/g, '');
      
      // Verificar se CPF já existe
      const rgExistente = await storage.getRgDigitalByCpf(cpfLimpo);
      if (rgExistente) {
        return res.status(400).json({ error: "CPF já cadastrado" });
      }

      // Verificar se admin tem créditos
      const admin = await storage.getAdmin(adminId);
      if (!admin || admin.creditos < 1) {
        return res.status(400).json({ error: "Créditos insuficientes" });
      }

      // Processar foto
      let fotoPath = null;
      if (files?.foto?.[0]) {
        const fotoName = `${cpfLimpo}_foto.png`;
        const fotoFullPath = path.join(uploadDir, fotoName);
        
        await sharp(files.foto[0].buffer)
          .resize(400, 400, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          })
          .png({ quality: 90 })
          .toFile(fotoFullPath);
        
        fotoPath = fotoName;
        console.log('✓ Foto do RG salva:', fotoName);
      }

      // Processar assinatura
      let assinaturaPath = null;
      if (files?.assinatura?.[0]) {
        const assinaturaName = `${cpfLimpo}_assinatura.png`;
        const assinaturaFullPath = path.join(uploadDir, assinaturaName);
        
        await sharp(files.assinatura[0].buffer)
          .resize(300, 100, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 0 }
          })
          .png({ quality: 90 })
          .toFile(assinaturaFullPath);
        
        assinaturaPath = assinaturaName;
        console.log('✓ Assinatura do RG salva:', assinaturaName);
      }

      // Gerar senha automática
      const senha = Math.random().toString().slice(2, 10);

      // Calcular data de expiração (45 dias)
      const dataExpiracao = new Date();
      dataExpiracao.setDate(dataExpiracao.getDate() + 45);

      // ========= GERAR QR CODE, MATRIZES E PDF =========
      console.log('🔧 Gerando QR Code para RG Digital...');
      const { gerarQRCode, gerarImagensRG, gerarPDFcomBackground } = await import('./rgDigitalUtils');
      
      // Gerar QR Code
      const qrCodePath = await gerarQRCode(cpfLimpo, senha);
      console.log('✓ QR Code gerado:', qrCodePath);

      // Preparar dados para geração das matrizes
      const dadosRG = {
        cpf: cpfLimpo,
        nomeCompleto: req.body.nomeCompleto,
        nomeSocial: req.body.nomeSocial || '',
        dataNascimento: req.body.dataNascimento,
        naturalidade: req.body.naturalidade,
        genero: req.body.genero,
        nacionalidade: req.body.nacionalidade,
        dataEmissao: req.body.dataEmissao,
        validade: req.body.validade,
        uf: req.body.uf,
        local: req.body.local,
        orgaoExpedidor: req.body.orgaoExpedidor,
        pai: req.body.pai || '',
        mae: req.body.mae || '',
        fotoPerfilPath: fotoPath ? path.join(uploadDir, fotoPath) : undefined
      };

      // Gerar matrizes (frente e verso)
      console.log('🔧 Gerando matrizes do RG Digital...');
      const { matriz1Path, matriz2Path } = await gerarImagensRG(
        dadosRG, 
        qrCodePath, 
        fotoPath ? path.join(uploadDir, fotoPath) : undefined,
        assinaturaPath ? path.join(uploadDir, assinaturaPath) : undefined
      );
      console.log('✓ Matrizes geradas:', { matriz1Path, matriz2Path });

      // Gerar PDF
      console.log('🔧 Gerando PDF do RG Digital...');
      const pdfPath = path.join(uploadDir, `RG_DIGITAL_${cpfLimpo}.pdf`);
      await gerarPDFcomBackground(cpfLimpo, qrCodePath, pdfPath, dadosRG, assinaturaPath ? path.join(uploadDir, assinaturaPath) : undefined);
      console.log('✓ PDF gerado:', pdfPath);

      // Extrair apenas os nomes dos arquivos para salvar no banco
      const matriz1Name = path.basename(matriz1Path);
      const matriz2Name = path.basename(matriz2Path);
      const qrCodeName = path.basename(qrCodePath);
      const pdfName = path.basename(pdfPath);

      const rgData = {
        ...req.body,
        cpf: cpfLimpo,
        senha: senha,
        foto: fotoPath,
        assinatura: assinaturaPath,
        qrCode: qrCodeName,
        matriz1: matriz1Name,
        matriz2: matriz2Name,
        pdf: pdfName,
        adminId: adminId,
        expiresAt: dataExpiracao,
      };

      // Deduzir crédito
      await storage.deductAdminCredits(adminId, 1);

      // Criar RG
      const rgCriado = await storage.createRgDigital(rgData);

      res.status(201).json({
        id: rgCriado.id,
        cpf: rgCriado.cpf,
        nomeCompleto: rgCriado.nomeCompleto,
        senha: rgCriado.senha,
        message: "RG Digital criado com sucesso!"
      });

    } catch (error) {
      console.error('Erro ao criar RG Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Atualizar RG Digital
  app.put("/api/rg-digital/:cpf", uploadRgDigital.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🎯 Atualizando RG Digital...');
      const cpf = req.params.cpf.replace(/\D/g, '');
      const adminId = parseInt(req.body.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }

      // Verificar se RG existe
      const rgExistente = await storage.getRgDigitalByCpf(cpf);
      if (!rgExistente) {
        return res.status(404).json({ error: "RG Digital não encontrado" });
      }

      // Verificar permissão
      if (rgExistente.adminId !== adminId) {
        return res.status(403).json({ error: "Você não tem permissão para editar este RG" });
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const updateData: any = { ...req.body };
      delete updateData.adminId;

      // Processar nova foto se fornecida
      if (files?.foto?.[0]) {
        const fotoName = `${cpf}_foto.png`;
        const fotoFullPath = path.join(uploadDir, fotoName);
        
        // Remover foto antiga
        if (rgExistente.foto && fs.existsSync(path.join(uploadDir, rgExistente.foto))) {
          fs.unlinkSync(path.join(uploadDir, rgExistente.foto));
        }
        
        await sharp(files.foto[0].buffer)
          .resize(400, 400, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          })
          .png({ quality: 90 })
          .toFile(fotoFullPath);
        
        updateData.foto = fotoName;
        console.log('✓ Nova foto do RG salva:', fotoName);
      }

      // Processar nova assinatura se fornecida
      if (files?.assinatura?.[0]) {
        const assinaturaName = `${cpf}_assinatura.png`;
        const assinaturaFullPath = path.join(uploadDir, assinaturaName);
        
        // Remover assinatura antiga
        if (rgExistente.assinatura && fs.existsSync(path.join(uploadDir, rgExistente.assinatura))) {
          fs.unlinkSync(path.join(uploadDir, rgExistente.assinatura));
        }
        
        await sharp(files.assinatura[0].buffer)
          .resize(300, 100, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 0 }
          })
          .png({ quality: 90 })
          .toFile(assinaturaFullPath);
        
        updateData.assinatura = assinaturaName;
        console.log('✓ Nova assinatura do RG salva:', assinaturaName);
      }

      // Atualizar RG
      const rgAtualizado = await storage.updateRgDigital(cpf, updateData);

      res.json({
        id: rgAtualizado.id,
        cpf: rgAtualizado.cpf,
        nomeCompleto: rgAtualizado.nomeCompleto,
        message: "RG Digital atualizado com sucesso!"
      });

    } catch (error) {
      console.error('Erro ao atualizar RG Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Buscar RGs Digital por admin
  app.get("/api/rg-digital/:adminId", async (req, res) => {
    try {
      const adminId = parseInt(req.params.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin inválido" });
      }

      const rgs = await storage.getRgsDigitaisByAdmin(adminId);
      res.json(rgs);

    } catch (error) {
      console.error('Erro ao buscar RGs Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Buscar RG Digital específico por CPF
  app.get("/api/rg-digital/cpf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf.replace(/\D/g, '');
      const rg = await storage.getRgDigitalByCpf(cpf);
      
      if (!rg) {
        return res.status(404).json({ error: "RG Digital não encontrado" });
      }

      res.json(rg);

    } catch (error) {
      console.error('Erro ao buscar RG Digital por CPF:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

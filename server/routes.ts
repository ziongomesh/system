import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from 'ws';
import { storage } from "./storage";
import { db } from "./db";
import { admins } from "../shared/schema";
import { isNotNull } from "drizzle-orm";
import { insertCnhRegistrationSchema, insertAdminSchema, insertCarteiraEstudanteSchema, insertRgDigitalSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import QRCode from "qrcode";
import crypto from 'crypto';
import bcrypt from 'bcrypt';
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
    cpf: cnh.cpf,
    nome: cnh.nome,
    foto1: cnh.foto1,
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
    
    // Accept only PNG images
    if (file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      console.log('File rejected - only PNG allowed');
      cb(new Error('Apenas arquivos PNG são permitidos'), false);
    }
  }
});

// Configure multer for RG Digital uploads
const uploadRgDigital = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log('=== RG DIGITAL MULTER FILTER ===');
    console.log('Original filename:', file.originalname);
    console.log('Mimetype:', file.mimetype);
    console.log('Fieldname:', file.fieldname);
    
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      console.log('File rejected - only images allowed');
      cb(new Error('Apenas arquivos de imagem são permitidos'), false);
    }
  }
});

// Function to generate unique 8-digit password for RG Digital
async function generateUniqueRgPassword(): Promise<string> {
  const generatePassword = (): string => {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
  };

  let attempts = 0;
  const maxAttempts = 50;
  
  while (attempts < maxAttempts) {
    const password = generatePassword();
    
    try {
      const existing = await storage.getRgDigitalBySenha(password);
      if (!existing) {
        return password;
      }
    } catch (error) {
      // If method doesn't exist, just return the password
      return password;
    }
    
    attempts++;
  }
  
  throw new Error('Unable to generate unique RG password after multiple attempts');
}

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

  // ==================== RG DIGITAL ROUTES (ADICIONADO) ====================
  
  // Criar RG Digital
  app.post("/api/rg-digital", uploadRgDigital.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🎯 Criando RG Digital...');
      console.log('Dados recebidos:', req.body);
      
      const adminId = parseInt(req.body.adminId);
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }

      // Verificar se CPF já existe
      const cpfClean = req.body.cpf.replace(/\D/g, '');
      const rgExistente = await storage.getRgDigitalByCpf(cpfClean);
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
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (files?.foto?.[0]) {
        fotoPath = `${cpfClean}_foto.png`;
        const fotoFullPath = path.join(uploadDir, fotoPath);
        
        await sharp(files.foto[0].buffer)
          .resize(300, 400, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          })
          .png({ quality: 90 })
          .toFile(fotoFullPath);
        
        console.log('✓ Foto do RG salva:', fotoPath);
      }

      // Processar assinatura
      let assinaturaPath = null;
      if (files?.assinatura?.[0]) {
        assinaturaPath = `${cpfClean}_assinatura.png`;
        const assinaturaFullPath = path.join(uploadDir, assinaturaPath);
        
        await sharp(files.assinatura[0].buffer)
          .resize(200, 100, {
            fit: 'inside',
            withoutEnlargement: true,
            background: { r: 255, g: 255, b: 255, alpha: 0 }
          })
          .png({ quality: 90 })
          .toFile(assinaturaFullPath);
        
        console.log('✓ Assinatura do RG salva:', assinaturaPath);
      }

      // Gerar senha única de 8 dígitos
      const senha = await generateUniqueRgPassword();

      // Converter datas
      const dataNascimento = convertDateFormat(req.body.dataNascimento);
      const dataEmissao = convertDateFormat(req.body.dataEmissao);
      const validade = convertDateFormat(req.body.validade);

      // Preparar dados do RG
      const rgData = {
        nomeCompleto: req.body.nomeCompleto,
        nomeSocial: req.body.nomeSocial || '',
        cpf: cpfClean,
        dataNascimento,
        naturalidade: req.body.naturalidade,
        genero: req.body.genero,
        nacionalidade: req.body.nacionalidade || 'BRA',
        validade,
        uf: req.body.uf,
        dataEmissao,
        local: req.body.local,
        orgaoExpedidor: req.body.orgaoExpedidor,
        pai: req.body.pai || '',
        mae: req.body.mae || '',
        adminId,
        senha,
        foto: fotoPath,
        assinatura: assinaturaPath,
        expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) // 45 dias
      };

      // Deduzir crédito do admin
      await storage.deductAdminCredits(adminId, 1);

      // Salvar RG Digital no banco
      const rgCriado = await storage.createRgDigital(rgData);

      res.status(201).json({
        cpf: rgCriado.cpf,
        senha: rgCriado.senha,
        message: "RG Digital criado com sucesso!"
      });

    } catch (error) {
      console.error('Erro ao criar RG Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Editar RG Digital
  app.put("/api/rg-digital/:cpf", uploadRgDigital.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('🔄 Editando RG Digital...');
      const cpf = req.params.cpf.replace(/\D/g, '');
      
      const rgExistente = await storage.getRgDigitalByCpf(cpf);
      if (!rgExistente) {
        return res.status(404).json({ error: "RG Digital não encontrado" });
      }

      const adminId = parseInt(req.body.adminId);
      if (rgExistente.adminId !== adminId) {
        return res.status(403).json({ error: "Acesso negado" });
      }

      // Processar arquivos se fornecidos
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const updateData: any = {
        nomeCompleto: req.body.nomeCompleto,
        nomeSocial: req.body.nomeSocial,
        dataNascimento: convertDateFormat(req.body.dataNascimento),
        naturalidade: req.body.naturalidade,
        genero: req.body.genero,
        nacionalidade: req.body.nacionalidade,
        validade: convertDateFormat(req.body.validade),
        uf: req.body.uf,
        dataEmissao: convertDateFormat(req.body.dataEmissao),
        local: req.body.local,
        orgaoExpedidor: req.body.orgaoExpedidor,
        pai: req.body.pai,
        mae: req.body.mae
      };

      if (files?.foto?.[0]) {
        const fotoPath = `${cpf}_foto.png`;
        const fotoFullPath = path.join(uploadDir, fotoPath);
        
        await sharp(files.foto[0].buffer)
          .resize(300, 400, { fit: 'inside' })
          .png({ quality: 90 })
          .toFile(fotoFullPath);
        
        updateData.foto = fotoPath;
      }

      if (files?.assinatura?.[0]) {
        const assinaturaPath = `${cpf}_assinatura.png`;
        const assinaturaFullPath = path.join(uploadDir, assinaturaPath);
        
        await sharp(files.assinatura[0].buffer)
          .resize(200, 100, { fit: 'inside' })
          .png({ quality: 90 })
          .toFile(assinaturaFullPath);
        
        updateData.assinatura = assinaturaPath;
      }

      const rgAtualizado = await storage.updateRgDigital(cpf, updateData);
      
      res.json({
        message: "RG Digital atualizado com sucesso!",
        rg: rgAtualizado
      });

    } catch (error) {
      console.error('Erro ao editar RG Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Buscar RGs Digital por admin
  app.get("/api/rg-digital/admin/:adminId", async (req, res) => {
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

  // Buscar RG Digital por CPF
  app.get("/api/rg-digital/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf.replace(/\D/g, '');
      const rg = await storage.getRgDigitalByCpf(cpf);
      
      if (!rg) {
        return res.status(404).json({ error: "RG Digital não encontrado" });
      }

      res.json(rg);

    } catch (error) {
      console.error('Erro ao buscar RG Digital:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ==================== CNH ROUTES (EXISTENTE) ====================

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
      if (!files || Object.keys(files).length === 0) {
        // If no file uploaded, create a test path to verify the system works
        const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
        const testFotoPath = `uploads/${cpfClean}img4.png`;
      }

      // Remove campos que não existem na tabela
      const { localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto, ...bodyWithoutInvalidFields } = req.body;
      
      // Generate unique password automatically
      const uniquePassword = await generateUniquePassword();
      // Password generated successfully
      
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
      
      // ⚠️ REMOVIDA VERIFICAÇÃO DUPLICADA DE CRÉDITOS ⚠️
      // A verificação de créditos agora é feita APENAS no endpoint spend-credit
      // Caso contrário, haveria dupla verificação e o usuário perderia créditos sem criar CNH

      const adminId = currentAdmin.id;
      
      // Clean data conforme estrutura da tabela
      const cleanedData = {
        cpf: req.body.cpf.replace(/\D/g, ''),
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        senha: uniquePassword, // Auto-generated unique password
        categoria: req.body.categoria,
        dataValidade: req.body.dataValidade,
        dataEmissao: req.body.dataEmissao,
        numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
        numeroRegistro: req.body.numeroRegistro,
        nomePai: req.body.espelho, // espelho vai para nome_pai
        nomeMae: localEmissao, // local de emissão vai para nome_mae
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento), // apenas a data
        docIdentidade: req.body.docIdentidade,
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

      // Check if CPF already exists
      const existingRegistration = await storage.getCnhRegistrationByCpf(cleanedData.cpf);
      if (existingRegistration) {
        // Update existing registration instead of throwing error
        const updatedData = { 
          ...cleanedData,
          cpf: req.body.cpf.replace(/[^\d]/g, ''), // Save CPF without special characters
          dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
          hab: req.body.hab, // Data da primeira habilitação
          pai: req.body.pai, // Nome do pai
          mae: req.body.mae, // Nome da mãe
          obs: req.body.obs, // Observações
          nomeMae: req.body.localEmissao, // local de emissão vai para nome_mae
          nomePai: req.body.espelho, // espelho vai para nome_pai
          numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
          foto1: `uploads/${req.body.cpf.replace(/[^\d]/g, '')}img1.png`, // Matriz final
          foto2: `uploads/${req.body.cpf.replace(/[^\d]/g, '')}img2.png`, // Matriz 2
          foto3: `uploads/${req.body.cpf.replace(/[^\d]/g, '')}img3.png`, // Matriz 3
          codigo_seguranca: req.body.codigo_seguranca,
          renach: req.body.renach,
          adminId: adminId, // Track which admin created this CNH
        };
        if (files?.foto?.[0]) {
          const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
          const fotoPath = `uploads/${cpfClean}img4.png`;
          const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
          fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
          // Note: 'foto' field doesn't exist in new schema, using foto1 instead
          updatedData.foto1 = fotoPath; // Save main photo path
        }
        
        // Generate/Update QR Code for existing registration
        const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
        const qrCodePath = await generateQRCodeForUser(existingRegistration.id, cpfClean);
        console.log('✓ QR Code path for update:', qrCodePath);
        const fullQrPath = path.join(process.cwd(), 'public', qrCodePath);
        console.log('✓ Full QR Code path:', fullQrPath);
        console.log('✓ QR Code exists:', fs.existsSync(fullQrPath));
        // Note: 'qrcode' field doesn't exist in new schema, using separate storage
        // QR code will be stored in uploads directory
        
        const updated = await storage.updateCnhRegistration(existingRegistration.id, updatedData);
        
        // Generate PDF for updated registration
        try {
          const pdfData: CnhPdfData = {
            cpf: cpfClean,
            nome: req.body.nome,
            dataNascimento: req.body.dataNascimento || updated?.dataNascimento?.toISOString().split('T')[0] || '',
            dataEmissao: req.body.dataEmissao,
            dataValidade: req.body.dataValidade,
            docIdentidade: req.body.docIdentidade,
            numeroRegistro: req.body.numeroRegistro,
            categoria: req.body.categoria,
            pai: req.body.pai || '',
            mae: req.body.mae || '',
            uf: req.body.uf,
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
      
      // Enhanced data for database insertion
      const enhancedData = {
        ...cleanedData,
        cpf: req.body.cpf.replace(/[^\d]/g, ''), // Save CPF without special characters
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
        hab: req.body.hab, // Data da primeira habilitação
        pai: req.body.pai, // Nome do pai
        mae: req.body.mae, // Nome da mãe
        obs: req.body.obs, // Observações
        nomeMae: req.body.localEmissao, // local de emissão vai para nome_mae
        nomePai: req.body.espelho, // espelho vai para nome_pai
        numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
        foto1: foto1Path, // Matriz final
        foto2: foto2Path, // Matriz 2
        foto3: foto3Path, // Matriz 3
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
        adminId: adminId, // Track which admin created this CNH
      };

      // Create the registration using the storage interface
      const registration = await storage.createCnhRegistration(enhancedData);
      console.log('✓ CNH registration created in database with ID:', registration.id);

      // Generate QR Code for new registration
      const qrCodePath = await generateQRCodeForUser(registration.id, cpfClean);
      console.log('✓ QR Code path for new registration:', qrCodePath);
      const fullQrPath = path.join(process.cwd(), 'public', qrCodePath);
      console.log('✓ Full QR Code path:', fullQrPath);
      console.log('✓ QR Code exists:', fs.existsSync(fullQrPath));

      // Generate PDF for new registration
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
      } catch (pdfError) {
        console.error('Erro ao gerar PDF:', pdfError);
      }

      // Return essential data only (not full registration)
      res.json({
        id: registration.id,
        cpf: registration.cpf,
        nome: registration.nome,
        senha: registration.senha, // Include password for user display
        qrcode: qrCodePath,
        pdf: `uploads/${cpfClean}.pdf`
      });

    } catch (error) {
      console.error('=== CNH CREATION ERROR ===');
      console.error('Error details:', error);
      console.error('Error type:', typeof error);
      console.error('Error constructor:', error?.constructor?.name);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
      
      if (error instanceof Error) {
        res.status(500).json({ 
          error: "Erro ao criar CNH",
          details: error.message,
          type: error.constructor.name
        });
      } else {
        res.status(500).json({ 
          error: "Erro desconhecido ao criar CNH",
          details: String(error)
        });
      }
    }
  });

  // ==================== RESTO DAS ROTAS EXISTENTES ====================

  // Lista todas as registrações CNH por admin - COM AUTORIZAÇÃO
  app.get("/api/cnh/by-admin/:adminId", async (req, res) => {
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

      const adminId = parseInt(req.params.adminId);
      
      // Verificar se o admin pode acessar esses dados
      if (currentAdmin.id !== adminId && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Acesso negado" });
      }

      const registrations = await storage.getCnhsByAdmin(adminId);
      
      // Sanitizar dados para remover informações sensíveis
      const sanitizedRegistrations = registrations.map(sanitizeCnhData);
      
      res.json(sanitizedRegistrations);
    } catch (error) {
      console.error("Erro ao buscar CNHs por admin:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // Buscar CNH por CPF - COM AUTORIZAÇÃO
  app.get("/api/cnh/by-cpf/:cpf", async (req, res) => {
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

      const cpf = req.params.cpf.replace(/[^\d]/g, ''); // Clean CPF
      if (!cpf || cpf.length !== 11) {
        return res.status(400).json({ error: "CPF inválido" });
      }

      const registration = await storage.getCnhRegistrationByCpf(cpf);
      
      if (!registration) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }

      // Verificar se admin tem acesso a esta CNH
      if (registration.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Acesso negado" });
      }

      // Retornar dados completos para edição (sem senha por segurança)
      const { senha, ...safeData } = registration;
      res.json(safeData);
      
    } catch (error) {
      console.error("Erro ao buscar CNH por CPF:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // Atualizar registro CNH existente
  app.put("/api/cnh/:cpf", upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'cnhFinalEditada', maxCount: 1 },
    { name: 'cnhMeio', maxCount: 1 },
    { name: 'cnhVerso', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('=== CNH UPDATE REQUEST ===');
      console.log('CPF:', req.params.cpf);
      console.log('Body keys:', Object.keys(req.body));
      
      // VALIDAÇÃO DE AUTORIZAÇÃO
      let sessionToken = req.cookies?.sessionToken;
      if (!sessionToken) {
        return res.status(401).json({ error: "Token de autorização necessário" });
      }

      const currentAdmin = await storage.getAdminBySessionToken(sessionToken);
      if (!currentAdmin) {
        return res.status(401).json({ error: "Token inválido ou expirado" });
      }
      
      const cpfClean = req.params.cpf.replace(/[^\d]/g, '');
      
      // Verificar se a CNH existe
      const existingCnh = await storage.getCnhRegistrationByCpf(cpfClean);
      if (!existingCnh) {
        return res.status(404).json({ error: "CNH não encontrada" });
      }
      
      // Verificar se admin tem permissão para editar
      if (existingCnh.adminId !== currentAdmin.id && currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Acesso negado" });
      }
      
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const { localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto, ...bodyWithoutInvalidFields } = req.body;
      
      // Enhanced data for database update
      const updatedData = {
        cpf: cpfClean,
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        categoria: req.body.categoria,
        dataValidade: req.body.dataValidade,
        dataEmissao: req.body.dataEmissao,
        numeroHabilitacao: req.body.numeroRegistro,
        numeroRegistro: req.body.numeroRegistro,
        nomePai: req.body.espelho,
        nomeMae: req.body.localEmissao,
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
        docIdentidade: req.body.docIdentidade,
        hab: req.body.hab,
        pai: req.body.pai,
        mae: req.body.mae,
        obs: req.body.obs,
        codigo_seguranca: req.body.codigo_seguranca,
        renach: req.body.renach,
        adminId: currentAdmin.id, // Manter o admin atual
      };
      
      // Handle file uploads if present
      if (files?.foto?.[0]) {
        const fotoPath = `uploads/${cpfClean}img4.png`;
        const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
        fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
        console.log('✓ Updated main photo:', fotoPath);
      }
      
      // Save CNH matrices from frontend canvas data with 90° rotation
      const rotateImage270Right = async (inputPath: string, outputPath: string) => {
        try {
          await sharp(inputPath)
            .rotate(90)
            .png()
            .toFile(outputPath);
          fs.unlinkSync(inputPath);
          console.log('✓ Image rotated 90° and updated:', outputPath);
        } catch (error) {
          console.log('✗ Error rotating image:', error);
          if (fs.existsSync(inputPath)) {
            fs.copyFileSync(inputPath, outputPath);
            fs.unlinkSync(inputPath);
          }
        }
      };
      
      // Update foto1 if provided
      if (files?.cnhFinalEditada?.[0]) {
        const cnhFinalPath = `uploads/${cpfClean}img1.png`;
        const cnhFinalPathOriginal = `uploads/${cpfClean}img1_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
        const originalPath = path.join(process.cwd(), "public", cnhFinalPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhFinalEditada[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_final_update_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhFinalEditada[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        updatedData.foto1 = cnhFinalPath;
        console.log('✓ Updated CNH Final:', cnhFinalPath);
      }
      
      // Update foto2 if provided
      if (files?.cnhMeio?.[0]) {
        const cnhMeioPath = `uploads/${cpfClean}img2.png`;
        const cnhMeioPathOriginal = `uploads/${cpfClean}img2_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
        const originalPath = path.join(process.cwd(), "public", cnhMeioPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhMeio[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_meio_update_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhMeio[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        updatedData.foto2 = cnhMeioPath;
        console.log('✓ Updated CNH Meio:', cnhMeioPath);
      }
      
      // Update foto3 if provided
      if (files?.cnhVerso?.[0]) {
        const cnhVersoPath = `uploads/${cpfClean}img3.png`;
        const cnhVersoPathOriginal = `uploads/${cpfClean}img3_original.png`;
        const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
        const originalPath = path.join(process.cwd(), "public", cnhVersoPathOriginal);
        
        fs.writeFileSync(originalPath, files.cnhVerso[0].buffer);
        const tempPath = path.join(process.cwd(), 'temp', `temp_verso_update_${Date.now()}.png`);
        fs.mkdirSync(path.dirname(tempPath), { recursive: true });
        fs.writeFileSync(tempPath, files.cnhVerso[0].buffer);
        await rotateImage270Right(tempPath, fullPath);
        
        updatedData.foto3 = cnhVersoPath;
        console.log('✓ Updated CNH Verso:', cnhVersoPath);
      }
      
      // Update the registration
      const updated = await storage.updateCnhRegistration(existingCnh.id, updatedData);
      
      if (!updated) {
        return res.status(500).json({ error: "Falha ao atualizar CNH" });
      }
      
      // Regenerate QR Code
      const qrCodePath = await generateQRCodeForUser(updated.id, cpfClean);
      
      // Regenerate PDF
      try {
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: req.body.nome,
          dataNascimento: req.body.dataNascimento || updated.dataNascimento?.toISOString().split('T')[0] || '',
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
          qrcodePath: path.join(process.cwd(), 'public', qrCodePath)
        };

        const pdfPath = await generateCnhPdfFinal(pdfData);
        console.log('✓ PDF CNH updated successfully:', pdfPath);
      } catch (pdfError) {
        console.error('Error updating PDF:', pdfError);
      }
      
      res.json({
        message: "CNH atualizada com sucesso",
        id: updated.id,
        cpf: updated.cpf,
        nome: updated.nome,
        qrcode: qrCodePath,
        pdf: `uploads/${cpfClean}.pdf`
      });
      
    } catch (error) {
      console.error('Error updating CNH:', error);
      res.status(500).json({ 
        error: "Erro ao atualizar CNH",
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  // Atualizar foto - Endpoint separado
  app.post("/api/cnh/upload-photo/:cpf", upload.single('foto'), async (req, res) => {
    try {
      console.log('=== PHOTO UPLOAD REQUEST ===');
      const cpfClean = req.params.cpf.replace(/[^\d]/g, '');
      
      if (!req.file) {
        return res.status(400).json({ error: "Nenhuma foto enviada" });
      }

      // Save photo with CPF-based naming
      const fotoPath = `uploads/${cpfClean}img4.png`;
      const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
      
      // Write file directly from buffer
      fs.writeFileSync(fotoFullPath, req.file.buffer);
      console.log('✓ Photo uploaded successfully:', fotoPath);
      console.log('✓ File size:', fs.statSync(fotoFullPath).size, 'bytes');

      res.json({ 
        success: true, 
        path: fotoPath,
        size: fs.statSync(fotoFullPath).size
      });
      
    } catch (error) {
      console.error('Photo upload error:', error);
      res.status(500).json({ error: "Erro ao fazer upload da foto" });
    }
  });

  // Adicionar endpoint para download de PDF via nome
  app.get("/api/download-pdf/:identifier", (req, res) => {
    try {
      const identifier = req.params.identifier;
      
      // Tentar localizar o arquivo baseado no identificador
      let pdfPath = '';
      
      // Se o identificador contém apenas números, trate como CPF
      if (/^\d+$/.test(identifier)) {
        const cpfClean = identifier;
        pdfPath = path.join(uploadDir, `CNH_DIGITAL_${cpfClean}.pdf`);
      } else {
        // Senão, procurar pelo nome
        const files = fs.readdirSync(uploadDir);
        const pdfFile = files.find(file => {
          const fileName = path.parse(file).name.toLowerCase();
          const searchTerm = identifier.toLowerCase().replace(/\s+/g, '');
          return fileName.includes(searchTerm) && file.endsWith('.pdf');
        });
        
        if (pdfFile) {
          pdfPath = path.join(uploadDir, pdfFile);
        }
      }
      
      // Verificar se arquivo existe
      if (!pdfPath || !fs.existsSync(pdfPath)) {
        return res.status(404).json({ error: "PDF não encontrado" });
      }
      
      // Definir headers apropriados
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${path.basename(pdfPath)}"`);
      
      // Enviar arquivo
      res.sendFile(pdfPath);
      
    } catch (error) {
      console.error('Erro no download do PDF:', error);
      res.status(500).json({ error: "Erro ao fazer download do PDF" });
    }
  });

  // Add new upload endpoint with improved error handling
  app.post("/api/upload-photo", upload.single('foto'), (req, res) => {
    try {
      console.log('=== DIRECT PHOTO UPLOAD ===');
      
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      if (!req.body.cpf) {
        return res.status(400).json({ error: "CPF is required" });
      }

      // Clean CPF and validate
      const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
      if (cpfClean.length !== 11) {
        return res.status(400).json({ error: "Invalid CPF format" });
      }

      // Generate filename based on CPF
      const filename = `${cpfClean}img4.png`;
      const filepath = path.join(uploadDir, filename);
      
      console.log('📸 Uploading photo for CPF:', cpfClean);
      console.log('📁 Target file path:', filepath);
      console.log('📊 File buffer size:', req.file.buffer.length);
      
      // Write file to disk
      fs.writeFileSync(filepath, req.file.buffer);
      
      // Verify file was written successfully
      const stats = fs.statSync(filepath);
      console.log('✓ Photo saved successfully');
      console.log('✓ File size on disk:', stats.size, 'bytes');
      console.log('✓ File path:', filename);

      res.json({
        message: "Photo uploaded successfully",
        filename: filename,
        size: stats.size
      });

    } catch (error) {
      console.error('❌ Photo upload failed:', error);
      res.status(500).json({ 
        error: "Upload failed", 
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Authentication endpoints
  app.post("/api/login", express.json(), async (req, res) => {
    try {
      console.log('=== LOGIN ATTEMPT ===');
      console.log('Email received:', req.body.email);
      
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
      }

      // Find admin by email
      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        console.log('❌ Admin not found for email:', email);
        return res.status(401).json({ message: "Credenciais inválidas" });
      }

      // Verify password using bcrypt
      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        console.log('❌ Invalid password for admin:', admin.id);
        return res.status(401).json({ message: "Credenciais inválidas" });
      }

      console.log('✓ Login successful for admin:', admin.id);

      // Generate session token
      const sessionToken = crypto.randomBytes(32).toString('hex');
      
      // Encrypt and store IP address
      const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
      const encryptedIP = encryptIP(clientIP);
      
      // Update admin session
      const updatedAdmin = await storage.updateAdminSession(admin.id, sessionToken, encryptedIP);
      
      if (!updatedAdmin) {
        return res.status(500).json({ message: "Erro ao criar sessão" });
      }

      // Set session cookie
      res.cookie('sessionToken', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'lax'
      });

      // Return sanitized admin data with session token for frontend
      const sanitizedAdmin = sanitizeAdminDataForLogin(updatedAdmin);
      
      res.json({
        message: "Login successful",
        admin: sanitizedAdmin
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", async (req, res) => {
    try {
      const sessionToken = req.cookies?.sessionToken;
      
      if (sessionToken) {
        // Clear admin session in database
        const admin = await storage.getAdminBySessionToken(sessionToken);
        if (admin) {
          await storage.clearAdminSession(admin.id);
        }
      }
      
      // Clear session cookie
      res.clearCookie('sessionToken');
      res.json({ message: "Logout successful" });
      
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ message: "Erro ao fazer logout" });
    }
  });

  // Get current admin info
  app.get("/api/me", async (req, res) => {
    try {
      const sessionToken = req.cookies?.sessionToken;
      
      if (!sessionToken) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const admin = await storage.getAdminBySessionToken(sessionToken);
      if (!admin) {
        return res.status(401).json({ message: "Sessão inválida" });
      }

      // Return sanitized admin data
      const sanitizedAdmin = sanitizeAdminData(admin);
      res.json(sanitizedAdmin);
      
    } catch (error) {
      console.error('Me endpoint error:', error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Lista todos os admins (apenas para donos) - COM AUTORIZAÇÃO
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

      // Verificar se é dono
      if (currentAdmin.rank !== 'dono') {
        return res.status(403).json({ message: "Acesso negado: apenas donos podem listar administradores" });
      }

      const allAdmins = await storage.getAllAdmins();
      
      // Sanitizar dados antes de enviar
      const sanitizedAdmins = allAdmins.map(sanitizeAdminData);
      
      res.json(sanitizedAdmins);
    } catch (error) {
      console.error("Erro ao buscar administradores:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Endpoint para adicionar créditos (apenas para donos) - COM AUTORIZAÇÃO
  app.post("/api/add-credits", express.json(), async (req, res) => {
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

      // Verificar se é dono
      if (currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Apenas donos podem adicionar créditos" });
      }

      const { adminId, credits } = req.body;
      
      if (!adminId || !credits || credits <= 0) {
        return res.status(400).json({ error: "ID do admin e quantidade de créditos são obrigatórios" });
      }

      const updatedAdmin = await storage.updateAdminCredits(adminId, credits);
      
      if (!updatedAdmin) {
        return res.status(404).json({ error: "Admin não encontrado" });
      }

      res.json({ 
        message: `${credits} créditos adicionados com sucesso`,
        newBalance: updatedAdmin.creditos 
      });
      
    } catch (error) {
      console.error("Erro ao adicionar créditos:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Endpoint para gastar 1 crédito ao criar CNH - COM AUTORIZAÇÃO
  app.post("/api/spend-credit", express.json(), async (req, res) => {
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

      // Verificar se admin tem créditos suficientes
      if (currentAdmin.creditos < 1) {
        return res.status(400).json({ 
          error: "Créditos insuficientes", 
          currentCredits: currentAdmin.creditos 
        });
      }

      // Deduzir 1 crédito
      const updatedAdmin = await storage.deductAdminCredits(currentAdmin.id, 1);
      
      if (!updatedAdmin) {
        return res.status(500).json({ error: "Erro ao deduzir crédito" });
      }

      res.json({ 
        message: "Crédito deduzido com sucesso",
        remainingCredits: updatedAdmin.creditos 
      });
      
    } catch (error) {
      console.error("Erro ao gastar crédito:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Endpoint para criar novo admin (apenas para donos) - COM AUTORIZAÇÃO
  app.post("/api/create-admin", express.json(), async (req, res) => {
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

      // Verificar se é dono
      if (currentAdmin.rank !== 'dono') {
        return res.status(403).json({ error: "Apenas donos podem criar administradores" });
      }

      const validationResult = insertAdminSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validationResult.error.errors 
        });
      }

      // Verificar se email já existe
      const existingAdmin = await storage.getAdminByEmail(req.body.email);
      if (existingAdmin) {
        return res.status(400).json({ error: "Email já está em uso" });
      }

      const newAdmin = await storage.createAdmin(validationResult.data);
      
      // Retornar dados sanitizados
      const sanitizedAdmin = sanitizeAdminData(newAdmin);
      
      res.status(201).json({
        message: "Administrador criado com sucesso",
        admin: sanitizedAdmin
      });
      
    } catch (error) {
      console.error("Erro ao criar administrador:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Upload profile photo endpoint - COM AUTORIZAÇÃO
  app.post("/api/upload-profile-photo", upload.single('profilePhoto'), async (req, res) => {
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

      if (!req.file) {
        return res.status(400).json({ error: "Nenhuma imagem enviada" });
      }

      // Generate unique filename
      const filename = `admin_${currentAdmin.id}_${Date.now()}.jpeg`;
      const filepath = path.join(uploadDir, filename);
      
      // Process and save image
      await sharp(req.file.buffer)
        .resize(200, 200, {
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ quality: 85 })
        .toFile(filepath);

      // Update admin profile photo in database
      const updatedAdmin = await storage.updateAdmin(currentAdmin.id, { 
        profilePhoto: filename 
      });

      if (!updatedAdmin) {
        return res.status(500).json({ error: "Erro ao atualizar foto do perfil" });
      }

      res.json({
        message: "Foto do perfil atualizada com sucesso",
        profilePhoto: filename
      });

    } catch (error) {
      console.error("Erro no upload da foto do perfil:", error);
      res.status(500).json({ error: "Erro ao fazer upload da foto" });
    }
  });

  // Change password endpoint - COM AUTORIZAÇÃO
  app.post("/api/change-password", express.json(), async (req, res) => {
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

      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Senha atual e nova senha são obrigatórias" });
      }

      // Verify current password
      if (currentAdmin.password !== currentPassword) {
        return res.status(401).json({ error: "Senha atual incorreta" });
      }

      // Update password
      const updatedAdmin = await storage.updateAdmin(currentAdmin.id, { 
        password: newPassword 
      });

      if (!updatedAdmin) {
        return res.status(500).json({ error: "Erro ao atualizar senha" });
      }

      res.json({ message: "Senha alterada com sucesso" });

    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Endpoint to serve attached assets
  app.use("/attached_assets", express.static(path.join(process.cwd(), "attached_assets")));

  // PIX payment routes
  app.post("/api/create-pix-payment", express.json(), async (req, res) => {
    try {
      console.log('=== CRIAR PAGAMENTO PIX ===');
      console.log('Dados recebidos:', req.body);
      
      const { adminId, amount, credits } = req.body;
      
      // Validação de entrada
      if (!adminId || !amount || !credits) {
        return res.status(400).json({ error: "AdminId, valor e créditos são obrigatórios" });
      }
      
      // Validações de segurança
      if (typeof adminId !== 'number' || adminId <= 0) {
        return res.status(400).json({ error: "AdminId deve ser um número positivo" });
      }
      
      if (typeof amount !== 'number' || amount <= 0 || amount > 10000) {
        return res.status(400).json({ error: "Valor deve estar entre R$ 0,01 e R$ 10.000,00" });
      }
      
      if (typeof credits !== 'number' || credits <= 0 || credits > 500) {
        return res.status(400).json({ error: "Créditos devem estar entre 1 e 500" });
      }

      // Verificar se admin existe
      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ error: "Admin não encontrado" });
      }

      // Generate unique transaction ID
      const transactionId = crypto.randomBytes(16).toString('hex');
      
      // Criar pagamento no banco de dados
      const pixPayment = await storage.createPixPayment({
        transactionId,
        adminId,
        amount,
        credits,
        status: 'PENDING'
      });

      console.log('✓ Pagamento PIX criado:', pixPayment.id);

      // Verificar se credenciais VizzionPay estão configuradas
      const vizzionUsername = process.env.VIZZION_USERNAME;
      const vizzionPassword = process.env.VIZZION_PASSWORD;
      
      if (!vizzionUsername || !vizzionPassword) {
        console.log('⚠️  Credenciais VizzionPay não configuradas, usando modo de desenvolvimento');
        
        // Retornar resposta simulada
        res.json({
          transactionId,
          qrCode: `00020126360014BR.GOV.BCB.PIX0114+5511999999999020400005303986540${amount.toFixed(2)}5802BR5925EMPRESA FICTICIA LTDA6009SAO PAULO62070503***6304ABCD`,
          pixKey: '+5511999999999',
          amount: amount,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutos
          mockPayment: true,
          message: 'Pagamento criado em modo de desenvolvimento. Use o botão "Simular Pagamento" para confirmar.'
        });
        return;
      }

      try {
        // Tentar integração com VizzionPay
        const vizzionResponse = await fetch('https://api.vizzionpay.com.br/api/v2/pix/charge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${Buffer.from(`${vizzionUsername}:${vizzionPassword}`).toString('base64')}`
          },
          body: JSON.stringify({
            amount: amount * 100, // Converter para centavos
            description: `Recarga de ${credits} créditos`,
            external_id: transactionId,
            callback_url: `${process.env.DOMAIN_URL}/api/vizzionpay-webhook`
          })
        });

        if (!vizzionResponse.ok) {
          throw new Error(`VizzionPay API error: ${vizzionResponse.status}`);
        }

        const vizzionData = await vizzionResponse.json();
        
        res.json({
          transactionId,
          qrCode: vizzionData.pix.qr_code,
          pixKey: vizzionData.pix.pix_key,
          amount: amount,
          status: 'PENDING',
          expiresAt: vizzionData.pix.expires_at,
          vizzionId: vizzionData.id
        });

      } catch (vizzionError) {
        console.log('⚠️  Erro na integração VizzionPay, usando modo de desenvolvimento:', vizzionError.message);
        
        // Fallback para modo de desenvolvimento
        res.json({
          transactionId,
          qrCode: `00020126360014BR.GOV.BCB.PIX0114+5511999999999020400005303986540${amount.toFixed(2)}5802BR5925EMPRESA FICTICIA LTDA6009SAO PAULO62070503***6304ABCD`,
          pixKey: '+5511999999999',
          amount: amount,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          mockPayment: true,
          message: 'Integração VizzionPay indisponível. Usando modo de desenvolvimento.'
        });
      }

    } catch (error) {
      console.error("Erro ao criar pagamento PIX:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/check-payment-status/:transactionId", async (req, res) => {
    try {
      const { transactionId } = req.params;
      
      console.log('🔍 Verificando status do pagamento:', transactionId);
      
      // Buscar pagamento no banco de dados
      const payment = await storage.getPixPaymentByTransactionId(transactionId);
      if (!payment) {
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }

      // Se já está pago, retornar status
      if (payment.status === 'PAID') {
        return res.json({
          status: 'PAID',
          transactionId,
          credits: payment.credits,
          message: 'Pagamento já confirmado'
        });
      }

      // Verificar credenciais VizzionPay
      const vizzionUsername = process.env.VIZZION_USERNAME;
      const vizzionPassword = process.env.VIZZION_PASSWORD;
      
      if (!vizzionUsername || !vizzionPassword) {
        console.log('⚠️  Modo de desenvolvimento - credenciais VizzionPay não configuradas');
        return res.json({
          status: 'PENDING',
          transactionId,
          mockPayment: true,
          message: 'Use o botão "Simular Pagamento" para confirmar o pagamento em modo de desenvolvimento'
        });
      }

      try {
        // Consultar status na VizzionPay
        const vizzionResponse = await fetch(`https://api.vizzionpay.com.br/api/v2/charges/${transactionId}`, {
          headers: {
            'Authorization': `Basic ${Buffer.from(`${vizzionUsername}:${vizzionPassword}`).toString('base64')}`
          }
        });

        if (!vizzionResponse.ok) {
          throw new Error(`VizzionPay API error: ${vizzionResponse.status}`);
        }

        const vizzionData = await vizzionResponse.json();
        
        if (vizzionData.status === 'paid') {
          // Atualizar status no banco e adicionar créditos
          await storage.updatePixPaymentStatus(transactionId, 'PAID');
          await storage.updateAdminCredits(payment.adminId, payment.credits);
          
          console.log(`✅ Pagamento confirmado via VizzionPay: ${transactionId}`);
          console.log(`→ ${payment.credits} créditos adicionados ao admin ${payment.adminId}`);
          
          return res.json({
            status: 'PAID',
            transactionId,
            credits: payment.credits,
            message: 'Pagamento confirmado!'
          });
        }

      } catch (vizzionError) {
        console.log('⚠️  Erro ao consultar VizzionPay, usando fallback:', vizzionError.message);
      }

      // Status ainda pendente
      res.json({
        status: 'PENDING',
        transactionId,
        message: 'Pagamento ainda pendente'
      });

    } catch (error) {
      console.error("Erro ao verificar status do pagamento:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/vizzionpay-webhook", express.json(), async (req, res) => {
    try {
      console.log('🔔 Webhook VizzionPay recebido:', req.body);
      
      const { external_id, status } = req.body;
      
      if (!external_id) {
        return res.status(400).json({ error: "external_id é obrigatório" });
      }

      if (status === 'paid') {
        // Buscar pagamento
        const payment = await storage.getPixPaymentByTransactionId(external_id);
        if (!payment) {
          return res.status(404).json({ error: "Pagamento não encontrado" });
        }

        if (payment.status !== 'PAID') {
          // Confirmar pagamento e adicionar créditos
          await storage.updatePixPaymentStatus(external_id, 'PAID');
          await storage.updateAdminCredits(payment.adminId, payment.credits);
          
          console.log(`✅ Pagamento confirmado via webhook: ${external_id}`);
          console.log(`→ ${payment.credits} créditos adicionados ao admin ${payment.adminId}`);
        }
      }

      res.json({ success: true });

    } catch (error) {
      console.error("Erro no webhook VizzionPay:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/pix-payments/:adminId", async (req, res) => {
    try {
      const adminId = parseInt(req.params.adminId);
      
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }

      const payments = await storage.getPixPaymentsByAdmin(adminId);
      
      // Remover dados sensíveis
      const sanitizedPayments = payments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        credits: payment.credits,
        status: payment.status,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt
        // transactionId e adminId removidos por segurança
      }));

      res.json(sanitizedPayments);

    } catch (error) {
      console.error("Erro ao buscar pagamentos PIX:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Endpoint para simular confirmação de pagamento PIX (apenas para desenvolvimento)
  app.post("/api/mock-confirm-pix/:transactionId", async (req, res) => {
    try {
      console.log('🧪 Simulando confirmação de pagamento PIX:', req.params.transactionId);
      
      const { transactionId } = req.params;
      
      // Buscar pagamento
      const payment = await storage.getPixPaymentByTransactionId(transactionId);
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

  // Criar carteira de estudante
  app.post("/api/carteira-estudante", uploadCarteiraEstudante.single('perfilImagem'), async (req, res) => {
    try {
      console.log('=== CRIAR CARTEIRA DE ESTUDANTE ===');
      console.log('Dados recebidos:', req.body);
      console.log('Arquivo:', req.file);
      
      const adminId = parseInt(req.body.adminId);
      if (!adminId) {
        return res.status(400).json({ error: "ID do admin é obrigatório" });
      }
      
      // Verificar se admin tem créditos suficientes
      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ error: "Admin não encontrado" });
      }
      
      if (admin.creditos < 1) {
        return res.status(400).json({ error: "Créditos insuficientes. Você precisa de 1 crédito para criar uma carteira de estudante." });
      }
      
      const carteiraData = {
        nome: req.body.nome,
        cpf: req.body.cpf.replace(/\D/g, ''), // Remove formatação do CPF
        rg: req.body.rg,
        dataNascimento: req.body.dataNascimento,
        faculdade: req.body.faculdade,
        graduacao: req.body.graduacao,
        adminId: adminId
      };
      
      // Validar dados
      const validatedData = insertCarteiraEstudanteSchema.parse(carteiraData);
      
      // Gerar senha aleatória de 6 dígitos
      const senha = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Preparar dados finais
      let finalData: any = {
        ...validatedData,
        senha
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
        const qrCodeUrl = `https://qrcode-certificado-abafedigital.info/auth/qrcode/index.php?cpf=${cpfLimpo}`;
        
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
      
      res.status(201).json({
        id: carteiraCriada.id,
        nome: carteiraCriada.nome,
        cpf: carteiraCriada.cpf,
        senha: carteiraCriada.senha,
        faculdade: carteiraCriada.faculdade,
        graduacao: carteiraCriada.graduacao,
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
        dataNascimento: req.body.dataNascimento,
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

  const httpServer = createServer(app);
  return httpServer;
}
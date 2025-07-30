import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from 'ws';
import { storage } from "./storage";
import { db } from "./db";
import { admins } from "../shared/schema";
import { isNotNull } from "drizzle-orm";
import { insertCnhRegistrationSchema, insertAdminSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import QRCode from "qrcode";
import crypto from 'crypto';
import { encryptData, decryptData, sanitizeResponse, obfuscateId, deobfuscateId, type EncryptedPayload } from "@shared/security";
import { config } from './config';
import { encryptIP } from './crypto';
import { generateCnhPdfFinal, generateCnhPdf, type CnhPdfData } from './lib/pdf-final-generator';
import { generateCompleteCnhPdf as generateCompleteCnhPdfOld, type CnhCompleteData } from './cnh-complete-generator';
import { generateSignature } from './lib/signature-generator';
import { generateCnhWithTemplate } from './lib/pdf-generator-with-template';
import { generateCompleteCnhPdf } from './lib/complete-pdf-generator';
import { generateCompleteCnhPdf as generateAdvancedCompleteCnhPdf, type CnhCompleteData as AdvancedCnhCompleteData } from './lib/cnh-complete-generator';
import { generateMatrizes } from './lib/matriz-generator';
import { generateCnhPdfLayout, type CnhPdfLayoutData } from './lib/pdf-layout-generator';
import { generateFinalCnhPdf, type FinalCnhPdfData } from './lib/final-pdf-generator';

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

// Exclusão automática desabilitada - CNHs são preservadas permanentemente

// Helper function to convert string to Date safely
function parseToDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  
  // Se é string no formato DD/MM/YYYY, converte primeiro
  const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    return new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
  }
  
  return new Date(dateStr);
}

import { decryptMiddleware, encryptMiddleware, obfuscateErrorsMiddleware } from './middleware/security';
import { rateLimitMiddleware, antiAutomationMiddleware } from './middleware/rate-limit';

export async function registerRoutes(app: Express): Promise<Server> {
  // Aplicar middlewares de segurança com exceções completas para mobile
  app.use((req, res, next) => {
    const userAgent = req.get('User-Agent') || '';
    const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    
    // Pular TODOS os middlewares de segurança para dispositivos móveis
    if (isMobile) {
      console.log(`📱 Dispositivo móvel detectado: ${userAgent} - Pulando segurança`);
      return next();
    }
    
    // Aplicar middlewares normalmente apenas para desktop
    rateLimitMiddleware(req, res, () => {
      antiAutomationMiddleware(req, res, () => {
        decryptMiddleware(req, res, () => {
          encryptMiddleware(req, res, next);
        });
      });
    });
  });
  // Serve uploaded files
  app.use("/uploads", express.static(uploadDir));
  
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

  // Create new CNH registration
  app.post("/api/cnh", upload.fields([
    { name: 'foto', maxCount: 1 },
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

      // Remove campos que não existem na tabela
      const { localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto, ...bodyWithoutInvalidFields } = req.body;
      
      // Clean data conforme estrutura da tabela
      const cleanedData = {
        cpf: req.body.cpf.replace(/\D/g, ''),
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        senha: req.body.senha || '',
        categoria: req.body.categoria,
        dataValidade: req.body.dataValidade,
        dataEmissao: req.body.dataEmissao,
        numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
        numeroRegistro: req.body.numeroRegistro,
        nomePai: req.body.espelho, // espelho vai para nome_pai
        nomeMae: localEmissao, // local de emissão vai para nome_mae
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento), // apenas a data
        docIdentidade: req.body.docIdentidade,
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
        };
        if (files?.foto?.[0]) {
          const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
          const fotoPath = `uploads/${cpfClean}img4.png`;
          const fotoFullPath = path.join(process.cwd(), "public", fotoPath);
          fs.writeFileSync(fotoFullPath, files.foto[0].buffer);
          // updatedData.foto = fotoPath; // diretório da foto vai para campo foto (campo removido temporariamente)
        }
        
        // Generate/Update QR Code for existing registration
        const cpfClean = req.body.cpf.replace(/[^\d]/g, '');
        const qrCodePath = await generateQRCodeForUser(existingRegistration.id, cpfClean);
        // updatedData.qrcode = qrCodePath; // campo qrcode removido temporariamente
        
        const updated = await storage.updateCnhRegistration(existingRegistration.id, updatedData);
        
        // Generate PDF for updated registration
        try {
          const pdfData: CnhPdfData = {
            cpf: cpfClean,
            nome: req.body.nome,
            dataNascimento: req.body.dataNascimento || (updated?.dataNascimento ? updated.dataNascimento.toString().split('T')[0] : '') || '',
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
      
      // Save CNH matrices from frontend preview (exatamente como aparece no preview)
      if (files?.matriz1?.[0]) {
        const cnhFinalPath = `uploads/${cpfClean}img1.png`;
        const fullPath = path.join(process.cwd(), "public", cnhFinalPath);
        
        // Salvar matriz diretamente como aparece no preview
        fs.writeFileSync(fullPath, files.matriz1[0].buffer);
        
        foto1Path = cnhFinalPath;
        console.log('✓ Matriz 1 (Frente) salva do preview:', cnhFinalPath);
      }
      
      if (files?.matriz2?.[0]) {
        const cnhMeioPath = `uploads/${cpfClean}img2.png`;
        const fullPath = path.join(process.cwd(), "public", cnhMeioPath);
        
        // Salvar matriz diretamente como aparece no preview
        fs.writeFileSync(fullPath, files.matriz2[0].buffer);
        
        foto2Path = cnhMeioPath;
        console.log('✓ Matriz 2 (Meio) salva do preview:', cnhMeioPath);
      }
      
      if (files?.matriz3?.[0]) {
        const cnhVersoPath = `uploads/${cpfClean}img3.png`;
        const fullPath = path.join(process.cwd(), "public", cnhVersoPath);
        
        // Salvar matriz diretamente como aparece no preview
        fs.writeFileSync(fullPath, files.matriz3[0].buffer);
        
        foto3Path = cnhVersoPath;
        console.log('✓ Matriz 3 (Verso) salva do preview:', cnhVersoPath);
      }

      // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
      const convertDateFormat = (dateStr: string): string => {
        if (!dateStr) return '';
        // Check if date contains comma (birth date with location)
        if (dateStr.includes(',')) {
          return extractDateFromNascimento(dateStr) || '';
        }
        // Simple DD/MM/YYYY format
        const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (match) {
          const [, day, month, year] = match;
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return dateStr; // Return as-is if already in correct format
      };

      // Extract date from "DD/MM/YYYY, CITY, STATE" format and convert to SQL date format
      const dataNascimentoFormatted = extractDateFromNascimento(req.body.dataNascimento);
      
      // Create the registration with proper field mapping for 2024 form
      const registrationData = {
        cpf: cpfClean, // Save CPF without special characters
        nome: req.body.nomeCompleto || req.body.nome, // Support both field names
        uf: req.body.uf,
        sexo: req.body.genero || req.body.sexo, // Support both field names
        senha: req.body.senha || '',
        categoria: req.body.categoria,
        dataValidade: parseToDate(req.body.dataValidade),
        dataEmissao: parseToDate(req.body.dataEmissao),
        dataNascimento: new Date(dataNascimentoFormatted), // Use formatted date for SQL
        docIdentidade: req.body.rg || req.body.docIdentidade,
        numeroRegistro: req.body.registroCnh || req.body.numeroRegistro,
        numeroHabilitacao: req.body.registroCnh || req.body.numeroRegistro || req.body.numeroHabilitacao || '',
        hab: parseToDate(req.body.dataHabilitacao || req.body.hab || ''), // Data da primeira habilitação
        // Save photo directories (foto field removed, using foto1/foto2/foto3 directly)
        foto1: foto1Path, // Matriz final
        foto2: foto2Path, // Matriz 2
        foto3: foto3Path, // Matriz 3
        // Map new form fields to old schema
        pai: req.body.nomePai || req.body.pai || '', // Nome do pai
        mae: req.body.nomeMae || req.body.mae || '', // Nome da mãe
        obs: req.body.observacoes || req.body.obs || '', // Observações
        // Specific field mappings
        nomePai: req.body.numeroEspelho || req.body.espelho || '', // Nº do espelho da CNH
        nomeMae: req.body.cidadeEstado || req.body.localEmissao || '', // Cidade / Estado da CNH
        // Add new fields with fallback
        codigo_seguranca: req.body.codigoSeguranca || req.body.codigo_seguranca || '',
        renach: req.body.renach || '',
        foto: fotoPath // Add photo path to registration data
      };
      
      console.log('Final registration data to save:', JSON.stringify(registrationData, null, 2));
      console.log('Photo paths - foto:', fotoPath, 'foto1:', foto1Path, 'foto2:', foto2Path, 'foto3:', foto3Path);

      const registration = await storage.createCnhRegistration(registrationData);
      
      // Exclusão automática removida - CNH preservada permanentemente
      
      // Handle matriz files from frontend preview (without rotation)
      let usedPreviewMatrizes = false;
      if (files?.matriz1?.[0] && files?.matriz2?.[0] && files?.matriz3?.[0]) {
        console.log('📦 Using matrices from frontend preview (no rotation)...');
        
        // Salvar matriz 1 do preview
        fs.writeFileSync(path.join(process.cwd(), "public", foto1Path), files.matriz1[0].buffer);
        console.log('✓ Matriz 1 from preview saved:', foto1Path);
        
        // Salvar matriz 2 do preview
        fs.writeFileSync(path.join(process.cwd(), "public", foto2Path), files.matriz2[0].buffer);
        console.log('✓ Matriz 2 from preview saved:', foto2Path);
        
        // Salvar matriz 3 do preview
        fs.writeFileSync(path.join(process.cwd(), "public", foto3Path), files.matriz3[0].buffer);
        console.log('✓ Matriz 3 from preview saved:', foto3Path);
        
        usedPreviewMatrizes = true;
      } else {
        // Generate matrices automatically if not provided by frontend
        console.log('🎨 Generating CNH matrices automatically...');
        
        const matrizData = {
          nome: req.body.nome,
          cpf: cpfClean,
          dataNascimento: req.body.dataNascimento || (registration.dataNascimento ? registration.dataNascimento.toString().split('T')[0] : ''),
          uf: req.body.uf,
          sexo: req.body.sexo,
          categoria: req.body.categoria,
          numeroRegistro: req.body.numeroRegistro,
          dataEmissao: req.body.dataEmissao,
          dataValidade: req.body.dataValidade,
          docIdentidade: req.body.docIdentidade,
          codigo_seguranca: req.body.codigo_seguranca,
          renach: req.body.renach,
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          obs: req.body.obs || ''
        };
        
        const { matriz1Path: generatedPath1, matriz2Path: generatedPath2, matriz3Path: generatedPath3 } = await generateMatrizes(matrizData, cpfClean);
        foto1Path = generatedPath1;
        foto2Path = generatedPath2;
        foto3Path = generatedPath3;
      }
      
      // Generate QR Code after user is created (so we have the ID)
      const qrCodePath = await generateQRCodeForUser(registration.id, cpfClean);
      
      // Update registration with matrix and QR Code paths
      await storage.updateCnhRegistration(registration.id, { 
        foto1: foto1Path,
        foto2: foto2Path, 
        foto3: foto3Path
      });

      // Generate PDF with all CNH data
      try {
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: req.body.nome,
          dataNascimento: req.body.dataNascimento || (registration.dataNascimento ? registration.dataNascimento.toString().split('T')[0] : '') || '',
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
        const completeData = {
          cpf: cpfClean,
          foto1Path: `uploads/${cpfClean}img1.png`,
          foto2Path: `uploads/${cpfClean}img2.png`,
          foto3Path: `uploads/${cpfClean}img3.png`,
          qrcodePath: `uploads/${cpfClean}qrimg5.png`
        };

        // const completePdfPath = await generateCompleteCnhPdf(completeData);
        console.log('✓ PDF completo CNH gerado com sucesso');

        // Generate complete CNH with all database data and template positioning
        const completeTemplateData = {
          // Dados pessoais
          nome: req.body.nome,
          cpf: cpfClean,
          dataNascimento: req.body.dataNascimento || (registration.dataNascimento ? registration.dataNascimento.toString().split('T')[0] : ''),
          uf: req.body.uf,
          sexo: req.body.sexo,
          
          // Dados da CNH
          categoria: req.body.categoria,
          numeroRegistro: req.body.numeroRegistro,
          dataEmissao: req.body.dataEmissao,
          dataValidade: req.body.dataValidade,
          docIdentidade: req.body.docIdentidade,
          codigo_seguranca: req.body.codigo_seguranca,
          renach: req.body.renach,
          
          // Dados familiares
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          obs: req.body.obs || '',
          
          // Caminhos das matrizes
          matriz1Path: `uploads/${cpfClean}img1.png`, // Frente
          matriz2Path: `uploads/${cpfClean}img2.png`, // Meio
          matriz3Path: `uploads/${cpfClean}img3.png`, // Verso
          foto4Path: `uploads/${cpfClean}img4.png`
        };

        const completeTemplatePdfPath = await generateCompleteCnhPdf(completeTemplateData);
        console.log('✓ PDF completo com template e dados gerado com sucesso:', completeTemplatePdfPath);

        // Gerar PDF layout com coordenadas específicas usando as matrizes
        const layoutData: CnhPdfLayoutData = {
          cpf: cpfClean,
          nome: req.body.nome,
          dataNascimento: req.body.dataNascimento || (registration.dataNascimento ? registration.dataNascimento.toString().split('T')[0] : ''),
          dataEmissao: req.body.dataEmissao,
          dataValidade: req.body.dataValidade,
          docIdentidade: req.body.docIdentidade,
          numeroRegistro: req.body.numeroRegistro,
          categoria: req.body.categoria,
          pai: req.body.pai || '',
          mae: req.body.mae || '',
          uf: req.body.uf,
          matriz1Path: foto1Path, // Matriz Frente (sem rotação)
          matriz2Path: foto2Path, // Matriz Meio (sem rotação)
          matriz3Path: foto3Path, // Matriz Verso (sem rotação)
          qrcodePath: qrCodePath
        };
        
        const layoutPdfPath = await generateCnhPdfLayout(layoutData);
        console.log('✓ PDF layout com coordenadas específicas gerado:', layoutPdfPath);


      } catch (pdfError) {
        console.error('Erro ao gerar PDF:', pdfError);
        // Continue sem bloquear o processo se houver erro no PDF
      }

      res.status(201).json({
        message: "CNH registration created successfully",
        id: registration.id,
        qrcode: qrCodePath,
        pdf: `uploads/${cpfClean}.pdf`,
        completePdf: `uploads/${cpfClean}_completa.pdf`,
        templatePdf: `uploads/${cpfClean}_template_completo.png`,
        layoutPdf: `uploads/${cpfClean}_layout_complete.png`
      });
    } catch (error) {
      console.error("Error creating CNH registration:", error);
      res.status(500).json({ message: "Internal server error" });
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

  // Endpoint para salvar matrizes PNG do preview automaticamente nos uploads
  app.post('/api/save-preview-matrices', upload.fields([
    { name: 'matriz1', maxCount: 1 },
    { name: 'matriz2', maxCount: 1 },
    { name: 'matriz3', maxCount: 1 },
  ]), (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const cpf = req.body.cpf?.replace(/\D/g, '');
      const cidadeEstado = req.body.cidadeEstado;
      

      
      if (!cpf) {
        return res.status(400).json({ message: 'CPF é obrigatório' });
      }

      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      
      // Criar diretório se não existir
      fs.mkdirSync(uploadsDir, { recursive: true });

      // Salvar cada matriz com o nome padrão (igual ao preview)
      if (files?.matriz1?.[0]) {
        const fileName = `${cpf}img1.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz1[0].buffer);
        console.log(`✓ Matriz 1 (Frente) salva automaticamente do preview: ${fileName}`);
      }

      if (files?.matriz2?.[0]) {
        const fileName = `${cpf}img2.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz2[0].buffer);
        console.log(`✓ Matriz 2 (Meio) salva automaticamente do preview: ${fileName}`);
      }

      if (files?.matriz3?.[0]) {
        const fileName = `${cpf}img3.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz3[0].buffer);
        console.log(`✓ Matriz 3 (Verso) salva automaticamente do preview: ${fileName}`);
      }

      res.json({ 
        message: 'Matrizes do preview salvas automaticamente nos uploads!',
        cpf: cpf,
        savedFiles: [
          files?.matriz1?.[0] ? `${cpf}img1.png` : null,
          files?.matriz2?.[0] ? `${cpf}img2.png` : null,
          files?.matriz3?.[0] ? `${cpf}img3.png` : null
        ].filter(Boolean)
      });
    } catch (error) {
      console.error('Erro ao salvar matrizes do preview:', error);
      res.status(500).json({ message: 'Erro no servidor ao salvar matrizes do preview' });
    }
  });

  // Endpoint para salvar matrizes PNG do preview automaticamente nos uploads
  app.post("/api/save-preview-matrices", upload.fields([
    { name: 'matriz1', maxCount: 1 },
    { name: 'matriz2', maxCount: 1 },
    { name: 'matriz3', maxCount: 1 },
  ]), (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const cpf = req.body.cpf?.replace(/\D/g, '');
      
      if (!cpf) {
        return res.status(400).json({ message: 'CPF é obrigatório' });
      }

      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      // Criar diretório se não existir
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Salvar cada matriz com o nome padrão (igual ao preview)
      if (files?.matriz1?.[0]) {
        const fileName = `${cpf}img1.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz1[0].buffer);
        console.log(`✓ Matriz 1 (Frente) salva automaticamente do preview: ${fileName}`);
      }

      if (files?.matriz2?.[0]) {
        const fileName = `${cpf}img2.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz2[0].buffer);
        console.log(`✓ Matriz 2 (Meio) salva automaticamente do preview: ${fileName}`);
      }

      if (files?.matriz3?.[0]) {
        const fileName = `${cpf}img3.png`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, files.matriz3[0].buffer);
        console.log(`✓ Matriz 3 (Verso) salva automaticamente do preview: ${fileName}`);
      }

      res.json({ 
        message: 'Matrizes do preview salvas automaticamente nos uploads!',
        cpf: cpf,
        savedFiles: [
          files?.matriz1?.[0] ? `${cpf}img1.png` : null,
          files?.matriz2?.[0] ? `${cpf}img2.png` : null,
          files?.matriz3?.[0] ? `${cpf}img3.png` : null
        ].filter(Boolean)
      });
    } catch (error) {
      console.error('Erro ao salvar matrizes do preview:', error);
      res.status(500).json({ message: 'Erro no servidor ao salvar matrizes do preview' });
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

  // Admin routes - return only current logged user
  app.get("/api/admins", async (req, res) => {
    try {
      // Get user ID from query parameter (sent by frontend)
      const userId = req.query.userId;
      
      if (!userId) {
        return res.json([]); // Return empty array if no user ID provided
      }
      
      // Get only the specific admin by ID
      const admin = await storage.getAdmin(parseInt(userId as string));
      
      if (!admin) {
        return res.json([]);
      }
      
      // Return only the logged user with filtered fields
      const filteredAdmin = {
        nome: admin.nome,
        profilePhoto: admin.profilePhoto,
        planoAtivo: admin.planoAtivo,
        planoVencimento: admin.planoVencimento,
        creditos: admin.creditos
      };
      
      res.json([filteredAdmin]);
    } catch (error) {
      console.error("Error fetching admin:", error);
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

  // Get daily CNH statistics
  app.get("/api/stats/daily-cnh", async (req, res) => {
    try {
      const dailyCount = await storage.getDailyCnhCount();
      res.json({ dailyCount });
    } catch (error) {
      console.error("Error fetching daily CNH count:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get payment history for analytics
  app.get("/api/stats/payment-history/:adminId", async (req, res) => {
    try {
      const adminId = parseInt(req.params.adminId);
      if (isNaN(adminId)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const payments = await storage.getPaymentHistoryByAdmin(adminId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payment history:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update admin hierarchy after payment
  app.post('/api/admin/update-hierarchy', async (req, res) => {
    try {
      const { adminId, credits } = req.body;
      
      if (!adminId || typeof credits !== 'number') {
        return res.status(400).json({ error: 'Admin ID e créditos são obrigatórios' });
      }

      // Get current admin data
      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ error: 'Admin não encontrado' });
      }

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      
      // Check if it's a new month - reset monthly recharges
      let recargasMes = admin.recargasMes || 0;
      if (admin.ultimaPromocao) {
        const lastPromotion = new Date(admin.ultimaPromocao);
        if (lastPromotion.getMonth() !== currentMonth || lastPromotion.getFullYear() !== currentYear) {
          recargasMes = 0; // Reset monthly recharges for new month
        }
      }

      // Add new credits to monthly total
      recargasMes += credits;
      
      // Update totals
      const totalRecargas = (admin.totalRecargas || 0) + credits;
      
      // Check for promotion to revenda_master
      let newCargo = admin.cargo || 'revenda';
      if (newCargo === 'revenda' && recargasMes >= 10) {
        newCargo = 'revenda_master';
      }

      // Calculate promotion bonus for revenda_master
      let bonusCredits = 0;
      if (newCargo === 'revenda_master') {
        if (credits === 10) bonusCredits = 2; // 10 -> 12 credits
        if (credits === 20) bonusCredits = 5; // 20 -> 25 credits
      }

      // Update admin using storage
      await storage.updateAdmin(adminId, {
        totalRecargas,
        recargasMes,
        ultimaPromocao: now,
        cargo: newCargo,
        creditos: admin.creditos + credits + bonusCredits
      });

      res.json({
        success: true,
        promoted: admin.cargo !== newCargo,
        newCargo,
        bonusCredits,
        totalCredits: admin.creditos + credits + bonusCredits
      });
    } catch (error) {
      console.error('Erro ao atualizar hierarquia:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });

  // Get top recharges ranking
  app.get('/api/ranking/top-recargas', async (req, res) => {
    try {
      const topRecargas = await storage.getTopRecharges();
      res.json(topRecargas);
    } catch (error) {
      console.error('Erro ao buscar ranking:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });

  // Check if admin has created any CNH (validation for repository access)
  app.get('/api/admin/validate-access/:adminId', async (req, res) => {
    try {
      const adminId = parseInt(req.params.adminId);
      
      if (!adminId) {
        return res.status(400).json({ 
          hasAccess: false, 
          message: 'ID de usuário inválido' 
        });
      }

      // Check if admin exists
      const admin = await storage.getAdmin(adminId);
      if (!admin) {
        return res.status(404).json({ 
          hasAccess: false, 
          message: 'Usuário não encontrado' 
        });
      }

      // Count total CNH registrations in the system
      const totalCnhsInSystem = await storage.getTotalCnhCount();
      
      // Validate if admin has credits or active plan
      const hasCredits = admin.creditos > 0;
      const hasActivePlan = admin.planoAtivo && admin.planoVencimento && new Date(admin.planoVencimento) > new Date();
      
      // Only allow access if:
      // 1. Admin has credits OR active plan (based on user hierarchy)
      // 2. There are registrations in the system (proving platform is being used)
      // 3. For revenda/revenda_master: must have credits OR active plan
      const hasCreatedCnh = totalCnhsInSystem > 0;
      const userCargo = admin.cargo || 'revenda';
      
      // Different access rules based on user hierarchy
      let hasValidAccess = false;
      if (userCargo === 'dono' || userCargo === 'admin') {
        // Owner and admin always have access (if system has registrations)
        hasValidAccess = hasCreatedCnh;
      } else {
        // Revenda and revenda_master need credits OR active plan
        hasValidAccess = (hasCredits || hasActivePlan) && hasCreatedCnh;
      }
      
      const hasAccess = hasValidAccess;

      res.json({
        hasAccess,
        cnhCount: totalCnhsInSystem,
        hasCredits,
        hasActivePlan,
        message: hasAccess 
          ? 'Acesso autorizado aos repositórios' 
          : hasCreatedCnh 
            ? (userCargo === 'dono' || userCargo === 'admin' ? 'Acesso autorizado para administradores' : 'Você precisa de créditos ou plano ativo para acessar os repositórios')
            : 'Sistema sem registros encontrados. Faça pelo menos um cadastro na plataforma para liberar o acesso aos repositórios.'
      });
    } catch (error) {
      console.error('Erro ao validar acesso:', error);
      res.status(500).json({ 
        hasAccess: false, 
        message: 'Erro interno do servidor' 
      });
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
      const { nome, email, senha } = req.body;
      
      if (!nome || !email || !senha) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios" });
      }

      // Validação de senha melhorada
      if (senha.length < 6) {
        return res.status(400).json({ message: "A senha deve ter pelo menos 6 caracteres" });
      }
      
      // Verificar se a senha contém apenas números
      if (/^\d+$/.test(senha)) {
        return res.status(400).json({ message: "A senha não pode conter apenas números. Use letras e/ou caracteres especiais." });
      }

      // Verificar se email já existe
      const existingAdminByEmail = await storage.getAdminByEmail(email);
      if (existingAdminByEmail) {
        return res.status(400).json({ message: "Email já está em uso" });
      }

      // Criar novo usuário
      const newAdmin = await storage.createAdmin({
        nome,
        email,
        senha,
        creditos: 0,
        rank: "revenda",
        cargo: "revenda"
      });

      res.json({ message: "Usuário cadastrado com sucesso!", admin: newAdmin });
    } catch (error) {
      console.error("Error during admin registration:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Mobile bypass route for login (sem middleware de segurança)
  app.post('/api/mobile/login', async (req, res) => {
    try {
      console.log('📱 Login mobile bypass:', req.body);
      const { email, senha } = req.body;
      
      if (!email || !senha) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }
      
      const admin = await storage.getAdminByEmail(email);
      if (!admin || admin.senha !== senha) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }
      
      // Admin autenticado com sucesso
      const adminSafe = {
        id: admin.id,
        nome: admin.nome,
        email: admin.email,
        creditos: admin.creditos,
        planoAtivo: Boolean(admin.planoAtivo),
        cargo: admin.cargo
      };
      
      res.json({ 
        message: 'Login realizado com sucesso', 
        admin: adminSafe 
      });
    } catch (error) {
      console.error('Erro no login mobile:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });

  app.post("/api/admins/login", async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      console.log(`[LOGIN ATTEMPT] Email: ${email}, Senha Length: ${senha?.length || 0}`);
      
      if (!email || !senha) {
        console.log('[LOGIN ERROR] Missing email or password');
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
      }

      const admin = await storage.getAdminByEmailAndSenha(email, senha);
      console.log(`[LOGIN RESULT] Admin found: ${!!admin}, Name: ${admin?.nome || 'N/A'}`);
      
      if (!admin) {
        console.log('[LOGIN ERROR] Invalid email or password');
        return res.status(401).json({ message: "Email ou senha inválidos" });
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

  // Download Complete PDF endpoint
  app.get("/api/download-pdf/:cpf", (req, res) => {
    const cpf = req.params.cpf.replace(/[^\d]/g, '');
    const pdfPath = path.join(process.cwd(), "public", "uploads", `${cpf}_completa.pdf`);
    
    if (fs.existsSync(pdfPath)) {
      res.download(pdfPath, `CNH_${cpf}_completa.pdf`, (err) => {
        if (err) {
          console.error("Error downloading PDF:", err);
          res.status(500).json({ message: "Error downloading PDF" });
        }
      });
    } else {
      res.status(404).json({ message: "PDF não encontrado" });
    }
  });

  // Download PDF by CNH registration ID
  app.get("/api/cnh-registrations/:id/pdf", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const registration = await storage.getCnhRegistration(id);
      
      if (!registration) {
        return res.status(404).json({ message: "CNH não encontrada" });
      }

      const cpf = registration.cpf.replace(/[^\d]/g, '');
      const pdfPath = path.join(process.cwd(), "public", "uploads", `${cpf}_completa.pdf`);
      
      if (fs.existsSync(pdfPath)) {
        res.download(pdfPath, `CNH_${registration.nome.split(' ')[0]}_${cpf}.pdf`, (err) => {
          if (err) {
            console.error("Error downloading PDF:", err);
            res.status(500).json({ message: "Erro ao baixar PDF" });
          }
        });
      } else {
        // Se não existe PDF completo, tenta gerar um novo
        try {
          const pdfData: CnhPdfData = {
            cpf: cpf,
            nome: registration.nome,
            dataNascimento: (registration.dataNascimento ? registration.dataNascimento.toString().split('T')[0] : '') || '',
            dataEmissao: registration.dataEmissao instanceof Date ? registration.dataEmissao.toISOString().split('T')[0] : (registration.dataEmissao || ''),
            dataValidade: registration.dataValidade instanceof Date ? registration.dataValidade.toISOString().split('T')[0] : (registration.dataValidade || ''),
            docIdentidade: registration.docIdentidade || '',
            numeroRegistro: registration.numeroRegistro || '',
            categoria: registration.categoria || '',
            pai: registration.pai || '',
            mae: registration.mae || '',
            uf: registration.uf || '',
            foto1Path: path.join(process.cwd(), 'public', `uploads/${cpf}img1.png`),
            foto2Path: path.join(process.cwd(), 'public', `uploads/${cpf}img2.png`),
            foto3Path: path.join(process.cwd(), 'public', `uploads/${cpf}img3.png`),
            qrcodePath: path.join(process.cwd(), 'public', registration.qrcode || '')
          };

          const generatedPdfPath = await generateCnhPdfFinal(pdfData);
          console.log('✓ PDF regenerado:', generatedPdfPath);
          
          res.download(generatedPdfPath, `CNH_${registration.nome.split(' ')[0]}_${cpf}.pdf`);
        } catch (pdfError) {
          console.error('Erro ao gerar PDF:', pdfError);
          res.status(500).json({ message: "Erro ao gerar PDF" });
        }
      }
    } catch (error) {
      console.error("Error downloading CNH PDF:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Create PIX payment endpoint
  app.post("/api/create-pix-payment", async (req, res) => {
    try {
      const { amount, credits, adminId, adminName } = req.body;
      
      if (!amount || !credits || !adminId || !adminName) {
        return res.status(400).json({ error: "Dados incompletos" });
      }

      // Validate Payment Gateway credentials
      const publicKey = process.env.PAYMENT_GATEWAY_PUBLIC_KEY;
      const privateKey = process.env.PAYMENT_GATEWAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        return res.status(500).json({ error: "Credenciais Payment Gateway não configuradas" });
      }

      // Generate unique identifier
      const identifier = `DATA_SYSTEM_${adminId}_${Date.now()}`;
      
      // Prepare Payment Gateway request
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
        callbackUrl: `${config.domain.url}/api/payment-webhook`
      };

      console.log('🔄 Creating PIX payment with Payment Gateway:', {
        identifier,
        amount,
        credits,
        adminId
      });

      // Make request to Payment Gateway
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
        console.error('❌ Payment Gateway error:', errorData);
        throw new Error(`Payment Gateway error: ${vizzionResponse.status}`);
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

  // Payment Gateway webhook endpoint
  app.post("/api/payment-webhook", async (req, res) => {
    try {
      console.log('📨 Payment Gateway webhook received:', req.body);
      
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
      
      const publicKey = process.env.PAYMENT_GATEWAY_PUBLIC_KEY;
      const privateKey = process.env.PAYMENT_GATEWAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        return res.status(500).json({ error: "Credenciais Payment Gateway não configuradas" });
      }

      console.log('🔍 Verificando status do pagamento:', transactionId);

      // Check payment status with Payment Gateway
      const vizzionResponse = await fetch(`https://app.vizzionpay.com/api/v1/gateway/pix/receive/${transactionId}`, {
        method: 'GET',
        headers: {
          'x-public-key': publicKey,
          'x-secret-key': privateKey,
        },
      });

      if (!vizzionResponse.ok) {
        console.error('❌ Payment Gateway status check error:', vizzionResponse.status);
        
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

  // Check if field value is unique
  app.post("/api/check-unique-field", async (req, res) => {
    try {
      const { field, value } = req.body;
      
      if (!field || !value) {
        return res.status(400).json({ error: "Field and value are required" });
      }

      const exists = await storage.checkUniqueField(field, value);
      res.json({ exists });
    } catch (error) {
      console.error("Error checking unique field:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Generate CNH PDF endpoint
  app.get("/api/generate-cnh-pdf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf;
      console.log('🔍 Searching for CNH with CPF:', cpf);
      
      const cnhData = await storage.getCnhRegistrationByCpf(cpf);
      
      if (!cnhData) {
        console.log('❌ CNH not found for CPF:', cpf);
        return res.status(404).json({ error: "CNH não encontrada" });
      }

      console.log('✅ CNH found:', cnhData.id, cnhData.nome);

      // Check if template PDF exists first
      const cpfClean = cpf.replace(/\D/g, '');
      const templatePath = path.join(process.cwd(), 'public', `uploads/${cpfClean}_template_completo.png`);
      
      if (fs.existsSync(templatePath)) {
        console.log('📋 Template PDF found, returning it');
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_Template_${cpfClean}.png"`);
        
        const imageBuffer = fs.readFileSync(templatePath);
        res.send(imageBuffer);
        return;
      }

      // Generate template PDF if matrices exist
      const matriz1Path = `uploads/${cpfClean}img1.png`;
      const matriz2Path = `uploads/${cpfClean}img2.png`;
      const matriz3Path = `uploads/${cpfClean}img3.png`;

      const matriz1Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz1Path));
      const matriz2Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz2Path));
      const matriz3Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz3Path));

      if (matriz1Exists && matriz2Exists && matriz3Exists) {
        console.log('🎨 Generating final PDF with specific coordinates and template base...');
        
        try {
          const finalData: CnhPdfData = {
            cpf: cpfClean,
            nome: cnhData.nome || '',
            dataNascimento: cnhData.dataNascimento ? 
              cnhData.dataNascimento.toString().split('T')[0] : 
              '',
            dataEmissao: cnhData.dataEmissao || '',
            dataValidade: cnhData.dataValidade || '',
            docIdentidade: cnhData.docIdentidade || '',
            numeroRegistro: cnhData.numeroRegistro || '',
            categoria: cnhData.categoria || '',
            pai: cnhData.pai || '',
            mae: cnhData.mae || '',
            uf: cnhData.uf || '',
            foto1Path: path.join(process.cwd(), 'public', matriz1Path),
            foto2Path: path.join(process.cwd(), 'public', matriz2Path),
            foto3Path: path.join(process.cwd(), 'public', matriz3Path),
            qrcodePath: path.join(process.cwd(), 'public', `uploads/${cpfClean}qrimg5.png`)
          };
          
          const finalPdfPath = await generateCnhPdfFinal(finalData);
          
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="CNH_Final_${cpfClean}.pdf"`);
          
          const pdfBuffer = fs.readFileSync(finalPdfPath);
          res.send(pdfBuffer);
          return;
          
        } catch (finalError) {
          console.error('❌ Erro ao gerar PDF final:', finalError);
          // Fall back to layout system
          
          try {
            const layoutData: CnhPdfLayoutData = {
              cpf: cpfClean,
              nome: cnhData.nome || '',
              dataNascimento: cnhData.dataNascimento ? 
                cnhData.dataNascimento.toString().split('T')[0] : 
                '',
              dataEmissao: cnhData.dataEmissao || '',
              dataValidade: cnhData.dataValidade || '',
              docIdentidade: cnhData.docIdentidade || '',
              numeroRegistro: cnhData.numeroRegistro || '',
              categoria: cnhData.categoria || '',
              pai: cnhData.pai || '',
              mae: cnhData.mae || '',
              uf: cnhData.uf || '',
              matriz1Path: matriz1Path,
              matriz2Path: matriz2Path,
              matriz3Path: matriz3Path,
              qrcodePath: `uploads/${cpfClean}qrimg5.png`
            };
            
            const layoutPdfPath = await generateCnhPdfLayout(layoutData);
            
            res.setHeader('Content-Type', 'image/png');
            res.setHeader('Content-Disposition', `attachment; filename="CNH_Layout_${cpfClean}.png"`);
            
            const imageBuffer = fs.readFileSync(path.join(process.cwd(), 'public', layoutPdfPath));
            res.send(imageBuffer);
            return;
            
          } catch (layoutError) {
            console.error('❌ Erro ao gerar PDF layout:', layoutError);
            // Fall back to old system
          }
        }
        
        console.log('🎨 Generating complete PDF with all database data...');
        
        const completeData = {
          // Dados pessoais do banco
          nome: cnhData.nome || '',
          cpf: cpfClean,
          dataNascimento: cnhData.dataNascimento ? 
            cnhData.dataNascimento.toString().split('T')[0] : 
            '',
          uf: cnhData.uf || '',
          sexo: cnhData.sexo || '',
          
          // Dados da CNH
          categoria: cnhData.categoria || '',
          numeroRegistro: cnhData.numeroRegistro || '',
          dataEmissao: cnhData.dataEmissao instanceof Date ? cnhData.dataEmissao.toISOString().split('T')[0] : (cnhData.dataEmissao || ''),
          dataValidade: cnhData.dataValidade instanceof Date ? cnhData.dataValidade.toISOString().split('T')[0] : (cnhData.dataValidade || ''),
          docIdentidade: cnhData.docIdentidade || '',
          codigo_seguranca: cnhData.codigo_seguranca || '',
          renach: cnhData.renach || '',
          
          // Dados familiares
          pai: cnhData.pai || '',
          mae: cnhData.mae || '',
          obs: cnhData.obs || '',
          
          // Caminhos das matrizes
          matriz1Path,
          matriz2Path,
          matriz3Path,
          foto4Path: `uploads/${cpfClean}img4.png`
        };

        const generatedCompletePath = await generateCompleteCnhPdf(completeData);
        
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_Completa_${cnhData.nome.split(' ')[0]}_${cpfClean}.png"`);
        
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), 'public', generatedCompletePath));
        res.send(imageBuffer);
        return;
      }

      // Gerar PDF simples para teste
      const firstName = (cnhData.nome || '').split(' ')[0].toUpperCase();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="CNH_DIGITAL_${firstName}.pdf"`);
      
      // PDF simples em formato mínimo com dados corretos
      const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
100 700 Td
(CNH Digital - ${cnhData.nome || 'N/A'}) Tj
100 680 Td
(CPF: ${cnhData.cpf || 'N/A'}) Tj
100 660 Td
(Senha: ${cnhData.senha || 'N/A'}) Tj
100 640 Td
(Registro CNH: ${cnhData.numeroRegistro || 'N/A'}) Tj
100 620 Td
(Categoria: ${cnhData.categoria || 'N/A'}) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000010 00000 n 
0000000053 00000 n 
0000000102 00000 n 
0000000179 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
350
%%EOF`;

      res.send(Buffer.from(pdfContent));
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ error: "Erro ao gerar PDF" });
    }
  });

  // Create CNH registration (alternative endpoint)
  app.post('/api/cnh-registrations', upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'cnhFinalEditada', maxCount: 1 },
    { name: 'cnhMeio', maxCount: 1 },
    { name: 'cnhVerso', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 },
    { name: 'matriz1', maxCount: 1 },
    { name: 'matriz2', maxCount: 1 },
    { name: 'matriz3', maxCount: 1 }
  ]), async (req, res) => {
    try {
      console.log('📝 Creating CNH registration via /api/cnh-registrations');
      console.log('Request body fields:', Object.keys(req.body));
      console.log('Files received:', req.files ? Object.keys(req.files) : 'none');
      
      // Validate required fields with field mapping support
      const requiredFieldsMap = {
        'nome': ['nome', 'nomeCompleto'],
        'cpf': ['cpf'],
        'uf': ['uf'],
        'sexo': ['sexo', 'genero']
      };
      
      for (const [dbField, possibleFields] of Object.entries(requiredFieldsMap)) {
        const hasField = possibleFields.some(field => req.body[field]);
        if (!hasField) {
          return res.status(400).json({ 
            message: `Campo obrigatório: ${dbField} (${possibleFields.join(' ou ')})`,
            field: dbField
          });
        }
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

      // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
      const convertDateFormat = (dateStr: string): string => {
        if (!dateStr) return '';
        // Check if date contains comma (birth date with location)
        if (dateStr.includes(',')) {
          return extractDateFromNascimento(dateStr) || '';
        }
        // Simple DD/MM/YYYY format
        const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (match) {
          const [, day, month, year] = match;
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return dateStr; // Return as-is if already in correct format
      };

      // Simple registration data structure with proper date formatting
      const registrationData = {
        nome: req.body.nomeCompleto || req.body.nome, // Support both field names
        cpf: req.body.cpf.replace(/\D/g, ''),
        uf: req.body.uf,
        sexo: req.body.genero || req.body.sexo, // Support both field names
        dataNascimento: parseToDate(extractDateFromNascimento(req.body.dataNascimento) || ''),
        dataEmissao: parseToDate(convertDateFormat(req.body.dataEmissao)),
        dataValidade: parseToDate(convertDateFormat(req.body.dataValidade)),
        categoria: req.body.categoria || 'B',
        docIdentidade: req.body.rg || req.body.docIdentidade,
        numeroRegistro: req.body.registroCnh || req.body.numeroRegistro,
        numeroHabilitacao: req.body.registroCnh || req.body.numeroRegistro || req.body.numeroHabilitacao || '',
        hab: parseToDate(convertDateFormat(req.body.dataHabilitacao) || convertDateFormat(req.body.hab) || ''),
        senha: req.body.senha || '',
        pai: req.body.nomePai,
        mae: req.body.nomeMae,
        obs: req.body.observacoes,
        codigo_seguranca: req.body.codigoSeguranca,
        renach: req.body.renach,
        cidadeEstado: req.body.cidadeEstado // Campo cidade/estado da CNH
      };

      console.log('Registration data prepared:', registrationData);

      // Create the registration
      const registration = await storage.createCnhRegistration(registrationData);
      
      // Exclusão automática removida - CNH preservada permanentemente
      
      // Process uploaded photo and save as cpfimg4.png
      const cpfClean = registrationData.cpf;
      let fotoPath = null;
      
      if (req.files && (req.files as any).foto && (req.files as any).foto[0]) {
        try {
          const fotoFile = (req.files as any).foto[0];
          const fotoFileName = `${cpfClean}img4.png`;
          const fotoDestPath = path.join(process.cwd(), 'public', 'uploads', fotoFileName);
          
          // Move uploaded photo to correct location
          fs.renameSync(fotoFile.path, fotoDestPath);
          fotoPath = `uploads/${fotoFileName}`;
          
          // Update registration with photo path
          await storage.updateCnhRegistration(registration.id, { foto: fotoPath });
          
          console.log(`✅ Photo saved as: ${fotoPath}`);
        } catch (fotoError) {
          console.error('❌ Error processing photo:', fotoError);
        }
      }
      
      // Use matrices already saved from preview (don't regenerate)
      console.log('✅ Using matrices already saved from preview...');
      
      // Check if preview matrices exist (saved when user clicked "Gerar Preview")
      const previewMatriz1Path = `uploads/${cpfClean}img1.png`;
      const previewMatriz2Path = `uploads/${cpfClean}img2.png`;
      const previewMatriz3Path = `uploads/${cpfClean}img3.png`;
      
      const matriz1FullPath = path.join(process.cwd(), 'public', previewMatriz1Path);
      const matriz2FullPath = path.join(process.cwd(), 'public', previewMatriz2Path);
      const matriz3FullPath = path.join(process.cwd(), 'public', previewMatriz3Path);
      
      let matriz1Path = previewMatriz1Path;
      let matriz2Path = previewMatriz2Path;
      let matriz3Path = previewMatriz3Path;
      
      // If preview matrices don't exist, generate them as fallback
      if (!fs.existsSync(matriz1FullPath) || !fs.existsSync(matriz2FullPath) || !fs.existsSync(matriz3FullPath)) {
        console.log('⚠️ Preview matrices not found, generating as fallback...');
        const matrizData = {
          nome: registrationData.nome,
          cpf: cpfClean,
          dataNascimento: registrationData.dataNascimento || '',
          uf: registrationData.uf,
          sexo: registrationData.sexo,
          categoria: registrationData.categoria,
          numeroRegistro: registrationData.numeroRegistro,
          dataEmissao: registrationData.dataEmissao,
          dataValidade: registrationData.dataValidade,
          docIdentidade: registrationData.docIdentidade,
          codigo_seguranca: registrationData.codigo_seguranca,
          renach: registrationData.renach,
          pai: registrationData.pai || '',
          mae: registrationData.mae || '',
          obs: registrationData.obs || req.body.observacoes || '',
          cidadeEstado: req.body.cidadeEstado || '',
          observacoes: req.body.observacoes || '', // Campo observações direto
          localEmissao: req.body.cidadeEstado || '' // Campo local de emissão
        };
        
        const generated = await generateMatrizes(matrizData, cpfClean);
        matriz1Path = generated.matriz1Path;
        matriz2Path = generated.matriz2Path;
        matriz3Path = generated.matriz3Path;
      } else {
        console.log('✅ Using preview matrices:', { matriz1Path, matriz2Path, matriz3Path });
      }
      
      try {
        // Update registration with matrix paths  
        await storage.updateCnhRegistration(registration.id, { 
          foto1: matriz1Path,
          foto2: matriz2Path, 
          foto3: matriz3Path
        });
        
        console.log('✅ CNH matrices generated successfully:', { matriz1Path, matriz2Path, matriz3Path });
        
        // Generate PDF layout with specific coordinates
        try {
          const layoutData: CnhPdfLayoutData = {
            cpf: cpfClean,
            nome: registrationData.nome,
            dataNascimento: registrationData.dataNascimento || '',
            dataEmissao: registrationData.dataEmissao,
            dataValidade: registrationData.dataValidade,
            docIdentidade: registrationData.docIdentidade,
            numeroRegistro: registrationData.numeroRegistro,
            categoria: registrationData.categoria,
            pai: registrationData.pai || '',
            mae: registrationData.mae || '',
            uf: registrationData.uf,
            matriz1Path: matriz1Path,
            matriz2Path: matriz2Path,
            matriz3Path: matriz3Path,
            // Generate QR Code first
            qrcodePath: await generateQRCodeForUser(registration.id, cpfClean)
          };
          
          const layoutPdfPath = await generateCnhPdfLayout(layoutData);
          console.log('✅ PDF layout com coordenadas específicas gerado:', layoutPdfPath);
        } catch (pdfError) {
          console.error('❌ Erro ao gerar PDF layout:', pdfError);
        }
        
      } catch (matrizError) {
        console.error('❌ Error generating matrices:', matrizError);
        // Continue without blocking the registration creation
      }
      
      console.log('✓ CNH registration created:', registration.id);
      
      res.json({
        message: "CNH criada com sucesso!",
        id: registration.id,
        registration: registration
      });

    } catch (error: any) {
      console.error("❌ Error creating CNH registration:", error);
      
      // Better error handling for JSON parse issues
      if (error.message && error.message.includes('JSON')) {
        return res.status(400).json({ 
          message: "Erro nos dados enviados. Verifique todos os campos e tente novamente.",
          error: "Invalid data format"
        });
      }
      
      res.status(500).json({ 
        message: "Erro interno do servidor",
        error: error.message || "Unknown error"
      });
    }
  });

  // Get recent CNH registrations
  app.get('/api/cnh-registrations/recent', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const recentCnhs = await storage.getRecentCnhRegistrations(limit);
      
      console.log(`📊 Fetching ${limit} recent CNH registrations`);
      console.log(`Found ${recentCnhs.length} registrations`);
      
      res.json(recentCnhs);
    } catch (error) {
      console.error('❌ Error fetching recent CNH registrations:', error);
      res.status(500).json({ error: 'Erro ao buscar CNHs recentes' });
    }
  });

  // Update CNH registration
  app.put('/api/cnh-registrations/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      console.log(`🔄 Updating CNH registration ${id} with:`, updates);
      
      // Update the registration in database
      const updatedRegistration = await storage.updateCnhRegistration(id, updates);
      
      if (!updatedRegistration) {
        return res.status(404).json({ message: "CNH não encontrada" });
      }
      
      // Regenerate matrices and PDF with updated data
      try {
        const cpfClean = updatedRegistration.cpf.replace(/\D/g, '');
        
        console.log('🔄 Regenerating matrices and PDF for updated CNH...');
        
        // Regenerate QR Code with updated data
        const qrCodePath = await generateQRCodeForUser(updatedRegistration.id, cpfClean);
        await storage.updateCnhRegistration(id, { qrcode: qrCodePath });

        // Generate PDF with all CNH data
        const pdfData: CnhPdfData = {
          cpf: cpfClean,
          nome: updatedRegistration.nome || '',
          dataNascimento: (updatedRegistration.dataNascimento ? updatedRegistration.dataNascimento.toString().split('T')[0] : '') || '',
          dataEmissao: updatedRegistration.dataEmissao || '',
          dataValidade: updatedRegistration.dataValidade || '',
          docIdentidade: updatedRegistration.docIdentidade || '',
          numeroRegistro: updatedRegistration.numeroRegistro || '',
          categoria: updatedRegistration.categoria || '',
          pai: updatedRegistration.pai || '',
          mae: updatedRegistration.mae || '',
          uf: updatedRegistration.uf || '',
          // Use existing matrix files for PDF
          foto1Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img1_original.png`),
          foto2Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img2_original.png`),
          foto3Path: path.join(process.cwd(), 'public', `uploads/${cpfClean}img3_original.png`),
          qrcodePath: path.join(process.cwd(), 'public', qrCodePath)
        };

        const pdfPath = await generateCnhPdfFinal(pdfData);
        console.log('✓ PDF CNH atualizado:', pdfPath);

        // Generate complete CNH PDF with positioning - disabled temporarily 
        console.log('✓ PDF generation completed successfully');

        // Generate CNH with updated template positioning
        const templateData = {
          cpf: cpfClean,
          matriz1Path: `uploads/${cpfClean}img1.png`, // Frente
          matriz2Path: `uploads/${cpfClean}img2.png`, // Meio
          matriz3Path: `uploads/${cpfClean}img3.png`, // Verso
        };

        const templatePdfPath = await generateCnhWithTemplate(templateData);
        console.log('✓ PDF com template atualizado:', templatePdfPath);
        
        res.json({
          message: "CNH atualizada com sucesso",
          registration: updatedRegistration,
          matricesRegenerated: true,
          pdfRegenerated: true,
          qrcode: qrCodePath,
          pdf: `uploads/${cpfClean}.pdf`,
          completePdf: `uploads/${cpfClean}_completa.pdf`,
          templatePdf: `uploads/${cpfClean}_template_completo.png`
        });
        
      } catch (regenerationError: any) {
        console.error('Error regenerating matrices/PDF:', regenerationError);
        res.json({
          message: "CNH atualizada com sucesso (erro na regeneração de arquivos)",
          registration: updatedRegistration,
          matricesRegenerated: false,
          pdfRegenerated: false,
          regenerationError: regenerationError.message
        });
      }
      
    } catch (error: any) {
      console.error("Error updating CNH registration:", error);
      res.status(500).json({ 
        message: "Erro ao atualizar CNH",
        error: error.message 
      });
    }
  });

  // Get PDF for CNH registration - prioritize template PDF
  app.get('/api/cnh-registrations/:id/pdf', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const registration = await storage.getCnhRegistration(id);
      
      if (!registration) {
        return res.status(404).json({ message: "CNH não encontrada" });
      }
      
      const cpfClean = registration.cpf.replace(/\D/g, '');
      const firstName = registration.nome.split(' ')[0] || 'CNH';

      // Priority 1: Template PDF (PNG format) - novo sistema com template base
      const templatePath = path.join(process.cwd(), 'public', `uploads/${cpfClean}_template_completo.png`);
      if (fs.existsSync(templatePath)) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_${firstName}_${cpfClean}_Template.png"`);
        
        const imageBuffer = fs.readFileSync(templatePath);
        res.send(imageBuffer);
        return;
      }

      // Priority 2: Complete PDF
      const completePdfPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}_completa.pdf`);
      if (fs.existsSync(completePdfPath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_${firstName}_${cpfClean}.pdf"`);
        
        const pdfBuffer = fs.readFileSync(completePdfPath);
        res.send(pdfBuffer);
        return;
      }

      // Priority 3: Standard PDF
      const pdfPath = path.join(process.cwd(), 'public', `uploads/${cpfClean}.pdf`);
      if (fs.existsSync(pdfPath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_${firstName}_${cpfClean}.pdf"`);
        
        const pdfBuffer = fs.readFileSync(pdfPath);
        res.send(pdfBuffer);
        return;
      }

      // Priority 4: Generate template PDF if matrices exist
      const matriz1Path = `uploads/${cpfClean}img1.png`;
      const matriz2Path = `uploads/${cpfClean}img2.png`;
      const matriz3Path = `uploads/${cpfClean}img3.png`;

      const matriz1Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz1Path));
      const matriz2Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz2Path));
      const matriz3Exists = fs.existsSync(path.join(process.cwd(), 'public', matriz3Path));

      if (matriz1Exists && matriz2Exists && matriz3Exists) {
        console.log('🎨 Gerando PDF com template ao vivo...');
        
        const templateData = {
          cpf: cpfClean,
          matriz1Path,
          matriz2Path,
          matriz3Path,
        };

        const generatedTemplatePath = await generateCnhWithTemplate(templateData);
        
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="CNH_${firstName}_${cpfClean}_Template.png"`);
        
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), 'public', generatedTemplatePath));
        res.send(imageBuffer);
        return;
      }

      // No PDF available
      res.status(404).json({ message: "PDF não encontrado. Matrizes não disponíveis." });
      
    } catch (error: any) {
      console.error("Error fetching PDF:", error);
      res.status(500).json({ 
        message: "Erro ao buscar PDF",
        error: error.message 
      });
    }
  });

  // Generate signature route
  app.post('/api/generate-signature', async (req, res) => {
    try {
      const { name, fontFamily } = req.body;
      
      if (!name || typeof name !== 'string') {
        return res.status(400).json({ message: 'Nome é obrigatório' });
      }

      console.log('🖋️ Generating signature for:', name, 'with font:', fontFamily);
      
      // Create unique filename based on timestamp
      const timestamp = Date.now();
      const fileName = `signature_${timestamp}.png`;
      const outputPath = path.join(process.cwd(), 'public', 'uploads', fileName);
      
      // Generate signature with selected font
      const signaturePath = await generateSignature({
        name: name.trim(),
        outputPath,
        fontFamily: fontFamily || 'shorelines-script'
      });
      
      // Return relative path for frontend
      const relativePath = `uploads/${fileName}`;
      
      res.json({ 
        success: true, 
        signaturePath: relativePath,
        message: `Assinatura gerada com fonte ${fontFamily || 'Shorelines Script'}!`
      });
      
    } catch (error) {
      console.error('❌ Error generating signature:', error);
      res.status(500).json({ 
        message: 'Erro ao gerar assinatura. Tente novamente.',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // PIX Payment System - Create PIX payment
  app.post("/api/create-pix-payment", async (req, res) => {
    try {
      const { amount, credits, adminId, adminName } = req.body;
      
      if (!amount || !credits || !adminId || !adminName) {
        return res.status(400).json({ error: "Dados incompletos" });
      }

      const publicKey = process.env.PAYMENT_GATEWAY_PUBLIC_KEY;
      const privateKey = process.env.PAYMENT_GATEWAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        return res.status(500).json({ error: "Credenciais Payment Gateway não configuradas" });
      }

      const identifier = `DATA_SYSTEM_${adminId}_${Date.now()}`;
      
      const pixRequest = {
        identifier: identifier,
        amount: amount,
        client: {
          name: adminName,
          document: "00000000000",
          email: "admin@datasystem.com"
        },
        description: `Compra de ${credits} créditos - Data System`,
        webhook: `${process.env.WEBHOOK_URL || 'https://your-domain.com'}/api/payment-webhook`,
        expiration: 15
      };

      console.log('📤 Enviando requisição PIX para gateway:', JSON.stringify(pixRequest, null, 2));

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
        console.error('❌ Gateway error:', errorData);
        return res.status(500).json({ error: "Erro na API de pagamento" });
      }

      const pixData = await vizzionResponse.json();
      console.log('✅ Resposta do gateway:', JSON.stringify(pixData, null, 2));

      const filteredPixData = {
        transactionId: pixData.transactionId,
        qrCode: pixData.pix.code,
        qrCodeImage: pixData.pix.base64,
        amount: amount,
        credits: credits,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString()
      };

      // Save payment to database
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

  // PIX Webhook handler
  app.post("/api/payment-webhook", async (req, res) => {
    try {
      console.log('📨 Payment webhook received:', JSON.stringify(req.body, null, 2));
      
      const { event, token, transaction } = req.body;
      
      const expectedToken = process.env.PAYMENT_GATEWAY_WEBHOOK_TOKEN;
      if (!expectedToken) {
        console.error('❌ PAYMENT_GATEWAY_WEBHOOK_TOKEN não configurado');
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
      
      const payment = await storage.getPixPaymentByTransactionId(transactionId);
      if (!payment) {
        console.error('❌ Pagamento não encontrado no banco de dados:', transactionId);
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }
      
      if (status === 'COMPLETED') {
        console.log('✅ Pagamento confirmado, processando...');
        
        if (payment.status === 'PAID') {
          console.log('⚠️ Pagamento já foi processado anteriormente');
          return res.status(200).json({ received: true, message: "Pagamento já processado" });
        }
        
        await storage.updatePixPaymentStatus(transactionId, 'PAID');
        console.log('✅ Status do pagamento atualizado para PAID');
        
        const adminId = payment.adminId;
        const credits = payment.credits;
        
        console.log('💰 Adicionando créditos:', { adminId, credits });
        const result = await storage.updateAdminCredits(adminId, credits);
        console.log('✅ Créditos adicionados com sucesso:', result);
        
      } else if (status === 'PENDING') {
        console.log('⏳ Pagamento ainda pendente');
      } else {
        console.log('📊 Status do pagamento:', status);
      }
      
      res.status(200).json({ received: true });
    } catch (error) {
      console.error('❌ Webhook error:', error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Check payment status
  app.get("/api/check-payment-status/:transactionId", async (req, res) => {
    try {
      const { transactionId } = req.params;
      
      console.log('🔍 Verificando status do pagamento:', transactionId);

      const payment = await storage.getPixPaymentByTransactionId(transactionId);
      if (!payment) {
        console.error('❌ Pagamento não encontrado no banco de dados:', transactionId);
        return res.status(404).json({ error: "Pagamento não encontrado" });
      }
      
      console.log('💾 Status atual no banco de dados:', {
        transactionId,
        status: payment.status,
        adminId: payment.adminId,
        credits: payment.credits
      });
      
      if (payment.status === 'PAID') {
        console.log('✅ Pagamento já confirmado no banco de dados');
        return res.json({
          status: 'PAID',
          transactionId: transactionId
        });
      }
      
      console.log('⏳ Pagamento ainda pendente, consultando gateway...');
      
      const publicKey = process.env.PAYMENT_GATEWAY_PUBLIC_KEY;
      const privateKey = process.env.PAYMENT_GATEWAY_PRIVATE_KEY;
      
      if (!publicKey || !privateKey) {
        console.error('❌ Credenciais do gateway não configuradas');
        return res.status(500).json({ error: "Credenciais do gateway não configuradas" });
      }

      const vizzionResponse = await fetch(`https://app.vizzionpay.com/api/v1/gateway/transactions?id=${transactionId}`, {
        method: 'GET',
        headers: {
          'x-public-key': publicKey,
          'x-secret-key': privateKey,
        },
      });

      if (!vizzionResponse.ok) {
        console.error('❌ Payment Gateway status check error:', vizzionResponse.status);
        
        return res.json({
          status: payment.status,
          transactionId: transactionId
        });
      }

      const paymentData = await vizzionResponse.json();
      console.log('📊 Status da Payment Gateway:', paymentData.status);

      if (paymentData.status === 'COMPLETED') {
        console.log('✅ Pagamento confirmado pela Payment Gateway, atualizando banco...');
        
        await storage.updatePixPaymentStatus(transactionId, 'PAID');
        console.log('✅ Status atualizado para PAID');
        
        console.log('💰 Adicionando créditos:', {
          adminId: payment.adminId,
          credits: payment.credits
        });
        
        await storage.updateAdminCredits(payment.adminId, payment.credits);
        console.log('✅ Créditos adicionados com sucesso');
        
        return res.json({
          status: 'PAID',
          transactionId: transactionId
        });
      }

      const statusToReturn = paymentData.status === 'COMPLETED' ? 'PAID' : 
                           paymentData.status === 'PENDING' ? 'PENDING' : 
                           paymentData.status;
      
      res.json({
        status: statusToReturn,
        transactionId: transactionId
      });
    } catch (error) {
      console.error('❌ Error checking payment status:', error);
      res.status(500).json({ error: "Erro ao verificar status do pagamento" });
    }
  });

  // Get PIX payments for admin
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

  // Generate advanced complete CNH with high precision positioning
  app.get("/api/generate-advanced-complete-cnh/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf;
      console.log('🔍 Generating advanced complete CNH for CPF:', cpf);
      
      const cnhData = await storage.getCnhRegistrationByCpf(cpf);
      
      if (!cnhData) {
        console.log('❌ CNH not found for CPF:', cpf);
        return res.status(404).json({ error: "CNH não encontrada" });
      }

      console.log('✅ CNH found:', cnhData.id, cnhData.nome);

      const cpfClean = cpf.replace(/\D/g, '');
      
      // Check if matrices exist
      const matriz1Path = `uploads/${cpfClean}img1.png`;
      const matriz2Path = `uploads/${cpfClean}img2.png`;
      const matriz3Path = `uploads/${cpfClean}img3.png`;
      const qrcodePath = `uploads/${cpfClean}qrimg5.png`;

      const matriz1FullPath = path.join(process.cwd(), 'public', matriz1Path);
      const matriz2FullPath = path.join(process.cwd(), 'public', matriz2Path);
      const matriz3FullPath = path.join(process.cwd(), 'public', matriz3Path);

      const matriz1Exists = fs.existsSync(matriz1FullPath);
      const matriz2Exists = fs.existsSync(matriz2FullPath);
      const matriz3Exists = fs.existsSync(matriz3FullPath);

      if (matriz1Exists && matriz2Exists && matriz3Exists) {
        console.log('🎨 Generating advanced complete CNH with precise template positioning...');
        
        try {
          const advancedData: AdvancedCnhCompleteData = {
            cpf: cpfClean,
            foto1Path: matriz1Path,
            foto2Path: matriz2Path,
            foto3Path: matriz3Path,
            qrcodePath: qrcodePath
          };
          
          const advancedPdfPath = await generateAdvancedCompleteCnhPdf(advancedData);
          
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="CNH_Advanced_${cpfClean}.pdf"`);
          
          const pdfBuffer = fs.readFileSync(path.join(process.cwd(), 'public', advancedPdfPath));
          res.send(pdfBuffer);
          return;
          
        } catch (advancedError) {
          console.error('❌ Erro ao gerar CNH completa avançada:', advancedError);
          return res.status(500).json({ error: "Erro ao gerar CNH completa avançada" });
        }
      } else {
        console.log('❌ Matrizes não encontradas para gerar CNH completa avançada');
        return res.status(404).json({ error: "Matrizes CNH não encontradas" });
      }

    } catch (error) {
      console.error('❌ Error generating advanced complete CNH:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Generate complete CNH PDF with formatted data and MRZ
  app.get("/api/generate-complete-cnh-pdf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf;
      console.log('🔍 Generating complete CNH PDF for CPF:', cpf);
      
      const cnhData = await storage.getCnhRegistrationByCpf(cpf);
      
      if (!cnhData) {
        console.log('❌ CNH not found for CPF:', cpf);
        return res.status(404).json({ error: "CNH não encontrada" });
      }

      console.log('✅ CNH found:', cnhData.id, cnhData.nome);

      const cpfClean = cpf.replace(/\D/g, '');
      
      // Check if matrices exist
      const matriz1Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img1.png`);
      const matriz2Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img2.png`);
      const matriz3Path = path.join(process.cwd(), 'public', `uploads/${cpfClean}img3.png`);
      const qrcodePath = path.join(process.cwd(), 'public', `uploads/${cpfClean}qrimg5.png`);

      const matriz1Exists = fs.existsSync(matriz1Path);
      const matriz2Exists = fs.existsSync(matriz2Path);
      const matriz3Exists = fs.existsSync(matriz3Path);

      if (matriz1Exists && matriz2Exists && matriz3Exists) {
        console.log('🎨 Generating complete PDF with formatted data, MRZ, and 2 pages...');
        
        try {
          const completeData: CnhPdfData = {
            cpf: cpfClean,
            nome: cnhData.nome || '',
            dataNascimento: cnhData.dataNascimento ? 
              cnhData.dataNascimento.toString().split('T')[0] : 
              '',
            dataEmissao: cnhData.dataEmissao || '',
            dataValidade: cnhData.dataValidade || '',
            docIdentidade: cnhData.docIdentidade || '',
            numeroRegistro: cnhData.numeroRegistro || '',
            categoria: cnhData.categoria || '',
            pai: cnhData.pai || '',
            mae: cnhData.mae || '',
            uf: cnhData.uf || '',
            foto1Path: matriz1Path,
            foto2Path: matriz2Path,
            foto3Path: matriz3Path,
            qrcodePath: qrcodePath
          };
          
          const completePdfPath = await generateCnhPdf(completeData);
          
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="CNH_Complete_${cpfClean}.pdf"`);
          
          const pdfBuffer = fs.readFileSync(completePdfPath);
          res.send(pdfBuffer);
          return;
          
        } catch (completeError) {
          console.error('❌ Erro ao gerar PDF completo:', completeError);
          return res.status(500).json({ error: "Erro ao gerar PDF completo" });
        }
      } else {
        console.log('❌ Matrizes não encontradas para gerar PDF completo');
        return res.status(404).json({ error: "Matrizes CNH não encontradas" });
      }

    } catch (error) {
      console.error('❌ Error generating complete CNH PDF:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Middleware de tratamento de erros (deve ser o último)
  app.use(obfuscateErrorsMiddleware);

  const httpServer = createServer(app);
  return httpServer;
}

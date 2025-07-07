import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCnhRegistrationSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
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

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", express.static(uploadDir));
  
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
    { name: 'foto', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Make photo optional for now (user might submit without files)
      console.log('Files received:', files);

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
        senha: req.body.senha,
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
          nomeMae: localEmissao, // local de emissão vai para nome_mae
          nomePai: req.body.espelho, // espelho vai para nome_pai
          numeroHabilitacao: req.body.numeroRegistro, // registro vai para numero_habilitacao
        };
        if (files?.foto?.[0]) {
          const fotoPath = `uploads/${Date.now()}_foto_${files.foto[0].originalname}`;
          fs.renameSync(files.foto[0].path, path.join(process.cwd(), "public", fotoPath));
          updatedData.foto = fotoPath; // diretório da foto vai para campo foto
        }
        
        const updated = await storage.updateCnhRegistration(existingRegistration.id, updatedData);
        return res.json(updated);
      }

      // Move uploaded photo to permanent location (if exists) - foto salva diretório
      let fotoPath = null;
      if (files && files.foto && files.foto[0]) {
        fotoPath = `uploads/${Date.now()}_foto_${files.foto[0].originalname}`;
        fs.renameSync(files.foto[0].path, path.join(process.cwd(), "public", fotoPath));
      }

      // Create the registration
      const registration = await storage.createCnhRegistration({
        ...validationResult.data,
        foto: fotoPath || undefined, // diretório da foto vai para campo foto
        // foto1, foto2, foto3 stay blank
      });

      res.status(201).json({
        message: "CNH registration created successfully",
        id: registration.id,
      });
    } catch (error) {
      console.error("Error creating CNH registration:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

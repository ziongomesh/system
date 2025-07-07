import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCnhRegistrationSchema, insertAdminSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";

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
    { name: 'foto', maxCount: 1 },
    { name: 'foto1', maxCount: 1 },
    { name: 'foto2', maxCount: 1 },
    { name: 'foto3', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Make photo optional for now (user might submit without files)
      console.log('Files received:', files);
      console.log('Raw form data - pai:', req.body.pai, 'mae:', req.body.mae, 'obs:', req.body.obs);
      console.log('Files check - foto:', !!files?.foto?.[0], 'foto1:', !!files?.foto1?.[0], 'foto2:', !!files?.foto2?.[0], 'foto3:', !!files?.foto3?.[0]);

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

      // Move uploaded photos to permanent location with CPF-based naming
      let fotoPath = null;
      let foto1Path = null;
      let foto2Path = null; 
      let foto3Path = null;
      
      const cpfClean = req.body.cpf.replace(/[^\d]/g, ''); // Remove formatting from CPF
      
      if (files && files.foto && files.foto[0]) {
        fotoPath = `uploads/${cpfClean}img4.png`;
        fs.renameSync(files.foto[0].path, path.join(process.cwd(), "public", fotoPath));
      }
      
      // Process matriz photos (foto1, foto2, foto3) with 270-degree rotation
      if (files && files.foto1 && files.foto1[0]) {
        foto1Path = `uploads/${cpfClean}img1.png`;
        await sharp(files.foto1[0].path)
          .rotate(270)
          .png()
          .toFile(path.join(process.cwd(), "public", foto1Path));
        fs.unlinkSync(files.foto1[0].path); // Remove temp file
      }
      
      if (files && files.foto2 && files.foto2[0]) {
        foto2Path = `uploads/${cpfClean}img2.png`;
        await sharp(files.foto2[0].path)
          .rotate(270)
          .png()
          .toFile(path.join(process.cwd(), "public", foto2Path));
        fs.unlinkSync(files.foto2[0].path); // Remove temp file
      }
      
      if (files && files.foto3 && files.foto3[0]) {
        foto3Path = `uploads/${cpfClean}img3.png`;
        await sharp(files.foto3[0].path)
          .rotate(270)
          .png()
          .toFile(path.join(process.cwd(), "public", foto3Path));
        fs.unlinkSync(files.foto3[0].path); // Remove temp file
      }

      // Extract date from "DD/MM/YYYY, CITY, STATE" format and convert to SQL date format
      const dataNascimentoFormatted = extractDateFromNascimento(req.body.dataNascimento);
      
      // Create the registration with proper field mapping
      const registrationData = {
        cpf: req.body.cpf,
        nome: req.body.nome,
        uf: req.body.uf,
        sexo: req.body.sexo,
        senha: req.body.senha,
        categoria: req.body.categoria,
        dataValidade: req.body.dataValidade,
        dataEmissao: req.body.dataEmissao,
        dataNascimento: dataNascimentoFormatted, // Use formatted date for SQL
        docIdentidade: req.body.docIdentidade,
        numeroRegistro: req.body.numeroRegistro,
        numeroHabilitacao: req.body.numeroRegistro || req.body.numeroHabilitacao || '',
        hab: req.body.hab, // Data da primeira habilitação
        // Save photo directories
        foto: fotoPath,
        foto1: foto1Path,
        foto2: foto2Path,
        foto3: foto3Path,
        // Direct mapping for pai, mae, obs
        pai: req.body.pai, // Nome do pai
        mae: req.body.mae, // Nome da mãe
        obs: req.body.obs, // Observações
        // Specific field mappings
        nomePai: req.body.espelho, // Nº do espelho da CNH
        nomeMae: req.body.localEmissao, // Cidade / Estado da CNH
      };
      
      console.log('Final registration data to save:', JSON.stringify(registrationData, null, 2));
      console.log('Photo paths - foto:', fotoPath, 'foto1:', foto1Path, 'foto2:', foto2Path, 'foto3:', foto3Path);

      const registration = await storage.createCnhRegistration(registrationData);

      res.status(201).json({
        message: "CNH registration created successfully",
        id: registration.id,
      });
    } catch (error) {
      console.error("Error creating CNH registration:", error);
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

  // Decrementar créditos do admin
  app.post("/api/admins/:id/spend-credit", async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const admin = await storage.getAdmin(adminId);
      
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }
      
      if (admin.creditos <= 0) {
        return res.status(400).json({ message: "Insufficient credits" });
      }
      
      const updatedAdmin = await storage.updateAdmin(adminId, {
        creditos: admin.creditos - 1
      });
      
      res.json(updatedAdmin);
    } catch (error) {
      console.error("Error spending credit:", error);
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

  app.post("/api/admins/login", async (req, res) => {
    try {
      const { key } = req.body;
      if (!key) {
        return res.status(400).json({ message: "Key is required" });
      }

      const admin = await storage.getAdminByKey(key);
      if (!admin) {
        return res.status(401).json({ message: "Invalid key" });
      }

      res.json({ message: "Login successful", admin });
    } catch (error) {
      console.error("Error during admin login:", error);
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

  app.patch("/api/admins/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;

      const admin = await storage.updateAdmin(id, updates);
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      res.json({ message: "Admin updated successfully", admin });
    } catch (error) {
      console.error("Error updating admin:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

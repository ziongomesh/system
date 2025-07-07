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
    { name: 'foto', maxCount: 1 },
    { name: 'assinatura', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Validate required files
      if (!files.foto || !files.assinatura) {
        return res.status(400).json({ 
          message: "Both photo and signature files are required" 
        });
      }

      // Helper function to extract date from "DD/MM/YYYY, CITY, STATE" format
      const extractDateFromNascimento = (nascimento: string): string | null => {
        if (!nascimento) return null;
        const parts = nascimento.split(',');
        const datePart = parts[0]?.trim();
        if (!datePart) return null;
        
        // Convert DD/MM/YYYY to YYYY-MM-DD
        const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = datePart.match(dateRegex);
        if (match) {
          const [, day, month, year] = match;
          return `${year}-${month}-${day}`;
        }
        return null;
      };

      // Clean data and extract date from nascimento
      const cleanedData = {
        ...req.body,
        cpf: req.body.cpf.replace(/\D/g, ''),
        dataNascimento: extractDateFromNascimento(req.body.dataNascimento),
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
        return res.status(409).json({ 
          message: "CPF already registered" 
        });
      }

      // Move uploaded files to permanent location
      const fotoPath = `uploads/${Date.now()}_foto_${files.foto[0].originalname}`;
      const assinaturaPath = `uploads/${Date.now()}_assinatura_${files.assinatura[0].originalname}`;
      
      fs.renameSync(files.foto[0].path, path.join(process.cwd(), "public", fotoPath));
      fs.renameSync(files.assinatura[0].path, path.join(process.cwd(), "public", assinaturaPath));

      // Create the registration
      const registration = await storage.createCnhRegistration({
        ...validationResult.data,
        foto: fotoPath,
        foto1: assinaturaPath, // Store signature in foto1 field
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

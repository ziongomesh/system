import { pgTable, text, serial, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const usuarios = pgTable("usuarios", {
  id: serial("id").primaryKey(),
  cpf: text("cpf").notNull().unique(),
  nome: text("nome").notNull(),
  uf: text("uf").notNull(),
  sexo: text("sexo").notNull(),
  senha: text("senha").notNull(),
  categoria: text("categoria").notNull(),
  dataValidade: date("data_validade").notNull(),
  dataEmissao: date("data_emissao").notNull(),
  numeroHabilitacao: text("numero_habilitacao"), // Salva o registro da CNH
  numeroRegistro: text("numero_registro"),
  nomePai: text("nome_pai"), // Nº do espelho da CNH
  nomeMae: text("nome_mae"), // Cidade / Estado da CNH
  dataNascimento: date("data_nascimento"),
  docIdentidade: text("doc_identidade"),
  pai: text("pai"), // Nome do pai
  mae: text("mae"), // Nome da mãe
  obs: text("obs"), // Observações
  hab: date("hab"), // Data da primeira habilitação
  codigo_seguranca: text("codigo_seguranca"), // Código de segurança
  renach: text("renach"), // RENACH
  senha_cnh: text("senha_cnh"), // Senha de 8 dígitos da CNH
  foto: text("foto"), // Diretório da foto principal (CPFimg4.png)
  qrcode: text("qrcode"), // Diretório do QR Code (CPFqrimg5.png)
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: integer("created_by"), // ID do admin que criou a CNH
  foto1: text("foto1"), // Diretório da matriz final (CPFimg1.png)
  foto2: text("foto2"), // Diretório da matriz 2 (CPFimg2.png)
  foto3: text("foto3"), // Diretório da matriz 3 (CPFimg3.png)
  estadoPorExtenso: text("estadoporextenso"), // Estado por extenso
  matrizFinal: text("matrizfinal"), // Matriz final (MRZ)
  dataExpiracao: date("data_expiracao"), // Data de expiração da CNH (45 dias após criação)
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  key: text("key").notNull().unique(),
  password: text("password").notNull(), // Password with numbers and special characters
  creditos: integer("creditos").notNull().default(0),
  rank: text("rank").default("revendedor").notNull(), // "dono", "admin", "revendedor"
  sessionToken: text("session_token"), // Token único de sessão
  lastActive: timestamp("last_active").defaultNow(), // Última atividade
  ipAddress: text("ip_address"), // IP da sessão ativa
  profilePhoto: text("profile_photo"), // Caminho da foto de perfil
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
  qrcode: true,
}).extend({
  // Permitir campos opcionais para upload
  foto: z.string().optional(),
  foto1: z.string().optional(),
  foto2: z.string().optional(),
  foto3: z.string().optional(),
  qrcode: z.string().optional(),
  dataExpiracao: z.string().optional(),
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
});

export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type Usuario = typeof usuarios.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;

// Keep backward compatibility
export const noticias = pgTable("noticias", {
  id: serial("id").primaryKey(),
  titulo: text("titulo").notNull(),
  informacao: text("informacao").notNull(),
  dataPost: timestamp("data_post").defaultNow().notNull(),
});

export const insertNoticiaSchema = createInsertSchema(noticias).omit({
  id: true,
  dataPost: true,
});

export type InsertNoticia = z.infer<typeof insertNoticiaSchema>;
export type Noticia = typeof noticias.$inferSelect;

// Tabela para histórico de recargas PIX
export const pixPayments = pgTable("pix_payments", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  adminName: text("admin_name").notNull(),
  transactionId: text("transaction_id").notNull().unique(),
  amount: integer("amount").notNull(),
  credits: integer("credits").notNull(),
  status: text("status").notNull().default("PENDING"), // PENDING, PAID, FAILED
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const insertPixPaymentSchema = createInsertSchema(pixPayments).omit({
  id: true,
  createdAt: true,
});

export type InsertPixPayment = z.infer<typeof insertPixPaymentSchema>;
export type PixPayment = typeof pixPayments.$inferSelect;

// Service usage tracking table - enhanced for weekly statistics
export const serviceUsage = pgTable("service_usage", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  adminName: text("admin_name").notNull(), // Nome do admin para ranking
  serviceName: text("service_name").notNull(), // 'CNH Digital 2022', 'CNH Digital 2024', 'CNH Digital 2025', 'Bot SMS', 'Bot Email'
  serviceType: text("service_type").notNull(), // 'cnh_digital', 'ferramentas', 'carteira_estudante'
  usedAt: timestamp("used_at").defaultNow().notNull(),
  metadata: text("metadata"), // JSON string with extra data like CPF, nome, etc.
});

export const insertServiceUsageSchema = createInsertSchema(serviceUsage).omit({
  id: true,
  usedAt: true,
});

export type InsertServiceUsage = z.infer<typeof insertServiceUsageSchema>;
export type ServiceUsage = typeof serviceUsage.$inferSelect;

export const cnhRegistrations = usuarios;
export const insertCnhRegistrationSchema = insertUsuarioSchema;
export type InsertCnhRegistration = InsertUsuario;
export type CnhRegistration = Usuario;

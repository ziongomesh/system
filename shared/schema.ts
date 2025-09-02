import { pgTable, text, varchar, serial, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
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
  pai: text("pai"), // Nome do pai (opcional)
  mae: text("mae"), // Nome da mãe (opcional)
  obs: text("obs"), // Observações
  hab: date("hab"), // Data da primeira habilitação
  codigo_seguranca: text("codigo_seguranca"), // Código de segurança
  renach: text("renach"), // RENACH
  foto: text("foto"), // Diretório da foto principal (CPFimg4.png)
  qrcode: text("qrcode"), // Diretório do QR Code (CPFqrimg6.png)
  createdAt: timestamp("created_at").defaultNow(),
  foto1: text("foto1"), // Diretório da matriz final (CPFimg1.png)
  foto2: text("foto2"), // Diretório da matriz 2 (CPFimg2.png)
  foto3: text("foto3"), // Diretório da matriz 3 (CPFimg3.png)
  adminId: integer("admin_id").notNull(), // ID do admin que criou esta CNH
  expiresAt: timestamp("expires_at").notNull(), // Data de expiração (45 dias após criação)
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  key: text("key").notNull().unique(),
  password: text("password").default("123456"), // Default password

  creditos: integer("creditos").notNull().default(0),
  rank: text("rank").default("usuario").notNull(), // "dono", "admin", "revendedor" ou "usuario"
  sessionToken: text("session_token"), // Token único de sessão
  lastActive: timestamp("last_active").defaultNow(), // Última atividade
  ipAddress: text("ip_address"), // IP da sessão ativa
  profilePhoto: text("profile_photo"), // Caminho da foto de perfil
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
  expiresAt: true, // Data de expiração será calculada automaticamente
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
  senha: true, // Senha será gerada automaticamente
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
  sessionToken: true,
  lastActive: true,
  ipAddress: true,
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

// Tabela para carteiras de estudante
export const carteiraEstudante = pgTable("carteira_estudante", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  cpf: text("cpf").notNull().unique(),
  senha: text("senha").notNull(),
  rg: text("rg").notNull(),
  dataNascimento: date("data_nascimento").notNull(),
  faculdade: text("faculdade").notNull(),
  graduacao: text("graduacao").notNull(),
  perfilImagem: text("perfil_imagem"), // Caminho da imagem de perfil
  adminId: integer("admin_id").notNull(), // ID do admin que criou esta carteira
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(), // Data de expiração (45 dias após criação)
});

export const insertCarteiraEstudanteSchema = createInsertSchema(carteiraEstudante).omit({
  id: true,
  createdAt: true,
  expiresAt: true, // Data de expiração será calculada automaticamente
  perfilImagem: true,
  senha: true, // Senha será gerada automaticamente
});

export type InsertCarteiraEstudante = z.infer<typeof insertCarteiraEstudanteSchema>;
export type CarteiraEstudante = typeof carteiraEstudante.$inferSelect;

// Tabela para RG Digital (baseado no SQL fornecido)
export const rgDigital = pgTable("rgs", {
  id: serial("id").primaryKey(),
  nomeCompleto: varchar("nomeCompleto", { length: 100 }),
  nomeSocial: varchar("nomeSocial", { length: 100 }),
  cpf: varchar("cpf", { length: 20 }),
  dataNascimento: date("dataNascimento"),
  naturalidade: varchar("naturalidade", { length: 100 }),
  genero: varchar("genero", { length: 10 }),
  nacionalidade: varchar("nacionalidade", { length: 50 }),
  validade: date("validade"),
  uf: varchar("uf", { length: 2 }),
  dataEmissao: date("data_emissao").notNull().defaultNow(),
  local: varchar("local", { length: 255 }),
  orgaoExpedidor: varchar("orgao_expedidor", { length: 255 }),
  pai: varchar("pai", { length: 255 }),
  mae: varchar("mae", { length: 255 }),
  senha: varchar("senha", { length: 8 }),
  foto: varchar("foto", { length: 255 }), // Nome do arquivo da foto
  assinatura: varchar("assinatura", { length: 255 }), // Nome do arquivo da assinatura
  qrCode: varchar("qr_code", { length: 255 }), // Nome do arquivo do QR Code
  matriz1: varchar("matriz1", { length: 255 }), // Nome do arquivo da matriz frente
  matriz2: varchar("matriz2", { length: 255 }), // Nome do arquivo da matriz verso
  pdf: varchar("pdf", { length: 255 }), // Nome do arquivo PDF
  adminId: integer("admin_id").notNull(), // ID do admin que criou este RG
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(), // Data de expiração (45 dias após criação)
});

export const insertRgDigitalSchema = createInsertSchema(rgDigital).omit({
  id: true,
  createdAt: true,
  expiresAt: true, // Data de expiração será calculada automaticamente
  senha: true, // Senha será gerada automaticamente
  foto: true, // Foto será processada separadamente
  assinatura: true, // Assinatura será processada separadamente
  qrCode: true, // QR Code será gerado automaticamente
  matriz1: true, // Matriz 1 será gerada automaticamente
  matriz2: true, // Matriz 2 será gerada automaticamente
  pdf: true, // PDF será gerado automaticamente
});

export type InsertRgDigital = z.infer<typeof insertRgDigitalSchema>;
export type RgDigital = typeof rgDigital.$inferSelect;

export const cnhRegistrations = usuarios;
export const insertCnhRegistrationSchema = insertUsuarioSchema;
export type InsertCnhRegistration = InsertUsuario;
export type CnhRegistration = Usuario;

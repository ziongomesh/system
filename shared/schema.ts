import { mysqlTable, text, varchar, int, date, timestamp } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const usuarios = mysqlTable("usuarios", {
  id: int("id").primaryKey().autoincrement(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  nome: varchar("nome", { length: 255 }).notNull(),
  uf: varchar("uf", { length: 2 }).notNull(),
  sexo: varchar("sexo", { length: 1 }).notNull(),
  senha: varchar("senha", { length: 255 }).notNull(),
  categoria: varchar("categoria", { length: 10 }).notNull(),
  dataValidade: date("data_validade").notNull(),
  dataEmissao: date("data_emissao").notNull(),
  numeroHabilitacao: varchar("numero_habilitacao", { length: 20 }), // Salva o registro da CNH
  numeroRegistro: varchar("numero_registro", { length: 20 }),
  nomePai: varchar("nome_pai", { length: 255 }), // Nº do espelho da CNH
  nomeMae: varchar("nome_mae", { length: 255 }), // Cidade / Estado da CNH
  dataNascimento: date("data_nascimento"),
  docIdentidade: varchar("doc_identidade", { length: 100 }),
  pai: text("pai"), // Nome do pai (opcional)
  mae: text("mae"), // Nome da mãe (opcional)
  obs: text("obs"), // Observações
  hab: date("hab"), // Data da primeira habilitação
  codigo_seguranca: varchar("codigo_seguranca", { length: 50 }), // Código de segurança
  renach: varchar("renach", { length: 50 }), // RENACH
  foto: text("foto"), // Diretório da foto principal (CPFimg4.png)
  qrcode: text("qrcode"), // Diretório do QR Code (CPFqrimg6.png)
  createdAt: timestamp("created_at").defaultNow(),
  foto1: text("foto1"), // Diretório da matriz final (CPFimg1.png)
  foto2: text("foto2"), // Diretório da matriz 2 (CPFimg2.png)
  foto3: text("foto3"), // Diretório da matriz 3 (CPFimg3.png)
  adminId: int("admin_id"), // ID do admin que criou esta CNH
  dataExpiracao: date("data_expiracao"), // Data de expiração
});

import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";

export const admins = mysqlTable("admins", {
  id: int("id").primaryKey().autoincrement(),

  nome: varchar("nome", { length: 255 }).notNull(),

  email: varchar("email", { length: 255 })
    .notNull()
    .unique(),

  key: varchar("key", { length: 255 })
    .notNull()
    .unique(),

  password: varchar("password", { length: 255 })
    .default("123456"), // senha padrão (trocar no primeiro login)

  creditos: int("creditos")
    .notNull()
    .default(0),

  rank: varchar("rank", { length: 50 })
    .notNull()
    .default("revendedor"),
  // cargos: "dono" | "admin" | "master" | "revendedor" | "usuario"

  sessionToken: text("session_token"), // token único da sessão ativa

  lastActive: timestamp("last_active")
    .defaultNow(), // última atividade

  ipAddress: text("ip_address"), // IP da sessão ativa

  profilePhoto: text("profile_photo"), // caminho ou URL da foto de perfil

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});


export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
  dataExpiracao: true, // Data de expiração será calculada automaticamente
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
  senha: true, // Senha será gerada automaticamente
  qrcode: true, // QR Code será gerado automaticamente
  adminId: true, // Admin ID será definido pelo servidor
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
export const noticias = mysqlTable("noticias", {
  id: int("id").primaryKey().autoincrement(),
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
export const pixPayments = mysqlTable("pix_payments", {
  id: int("id").primaryKey().autoincrement(),
  adminId: int("admin_id").notNull(),
  adminName: text("admin_name").notNull(),
  transactionId: text("transaction_id").notNull().unique(),
  amount: int("amount").notNull(),
  credits: int("credits").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("PENDING"), // PENDING, PAID, FAILED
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
export const carteiraEstudante = mysqlTable("carteira_estudante", {
  id: int("id").primaryKey().autoincrement(),
  nome: text("nome").notNull(),
  cpf: text("cpf").notNull().unique(),
  senha: text("senha").notNull(),
  rg: text("rg").notNull(),
  dataNascimento: date("data_nascimento").notNull(), // <-- DATE no banco
  faculdade: text("faculdade").notNull(),
  graduacao: text("graduacao").notNull(),
  perfilImagem: text("perfil_imagem"), // Caminho da imagem de perfil
  adminId: int("admin_id").notNull(), // ID do admin que criou esta carteira
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema original que cria um Date
export const insertCarteiraEstudanteSchema = createInsertSchema(carteiraEstudante).omit({
  id: true,
  createdAt: true,
  perfilImagem: true,
  senha: true, // Senha será gerada automaticamente
});

// ⭐ ADICIONE ESTE NOVO SCHEMA PARA A API ⭐
export const carteiraEstudanteApiSchema = insertCarteiraEstudanteSchema.extend({
  dataNascimento: z.string(), // Aceita string da API
}).omit({}).extend({
  adminId: z.number(), // Garantir que adminId é número
  perfilImagem: z.string().optional(), // Adicionar opcionalmente
});

// Ou se preferir manter compatibilidade com Date:
export const carteiraEstudanteDateSchema = insertCarteiraEstudanteSchema.extend({
  dataNascimento: z.union([z.string(), z.date()]).transform((val) => {
    // Se for string, converter para Date
    if (typeof val === 'string') {
      return new Date(val + 'T00:00:00Z'); // Força UTC
    }
    return val;
  }),
});

export type InsertCarteiraEstudante = z.infer<typeof insertCarteiraEstudanteSchema>;
export type CarteiraEstudante = typeof carteiraEstudante.$inferSelect;

// Tabela para service usage
export const serviceUsage = mysqlTable("service_usage", {
  id: int("id").primaryKey().autoincrement(),
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  ipAddress: varchar("ip_address", { length: 45 }).notNull(),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
  adminId: int("admin_id"),
  responseTime: int("response_time"),
  statusCode: int("status_code"),
});

export const insertServiceUsageSchema = createInsertSchema(serviceUsage).omit({
  id: true,
  timestamp: true,
});

export type InsertServiceUsage = z.infer<typeof insertServiceUsageSchema>;
export type ServiceUsage = typeof serviceUsage.$inferSelect;

// Tabela para RG Digital
export const rgs = mysqlTable("rgs", {
  id: int("id").primaryKey().autoincrement(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  nomeCompleto: varchar("nome_completo", { length: 255 }).notNull(),
  nomeSocial: varchar("nome_social", { length: 255 }),
  dataNascimento: date("data_nascimento").notNull(),
  naturalidade: varchar("naturalidade", { length: 100 }).notNull(),
  genero: varchar("genero", { length: 20 }).notNull(), // MASCULINO, FEMININO
  nacionalidade: varchar("nacionalidade", { length: 10 }).default("BRA").notNull(),
  validade: date("validade").notNull(),
  uf: varchar("uf", { length: 2 }).notNull(),
  dataEmissao: date("data_emissao").notNull(),
  local: varchar("local", { length: 100 }).notNull(),
  orgaoExpedidor: varchar("orgao_expedidor", { length: 50 }).notNull(),
  pai: varchar("pai", { length: 255 }),
  mae: varchar("mae", { length: 255 }),
  senha: varchar("senha", { length: 255 }).notNull(),
  foto: text("foto"), // Caminho da foto
  assinatura: text("assinatura"), // Caminho da assinatura
  qrcode: text("qrcode"), // Caminho do QR Code
  adminId: int("admin_id").notNull(), // ID do admin que criou
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRgDigitalSchema = createInsertSchema(rgs).omit({
  id: true,
  createdAt: true,
  senha: true, // Senha será gerada automaticamente
  foto: true,
  assinatura: true,
  qrcode: true,
  adminId: true, // Admin ID será definido pelo servidor
});

export type InsertRgDigital = z.infer<typeof insertRgDigitalSchema>;
export type RgDigital = typeof rgs.$inferSelect;

export const cnhRegistrations = usuarios;
export const insertCnhRegistrationSchema = insertUsuarioSchema;
export type InsertCnhRegistration = InsertUsuario;
export type CnhRegistration = Usuario;

import { pgTable, text, serial, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { mysqlTable, varchar as mysqlVarchar, text as mysqlText, int as mysqlInt, datetime as mysqlDatetime, timestamp as mysqlTimestamp } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const usuarios = pgTable("usuarios", {
  id: serial("id").primaryKey(),
  cpf: text("cpf").notNull().unique(),
  nome: text("nome").notNull(),
  uf: text("uf").notNull(),
  sexo: text("sexo").notNull(),
  senha: text("senha"),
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
  foto: text("foto"), // Diretório da foto principal (CPFimg4.png)
  qrcode: text("qrcode"), // Diretório do QR Code (CPFqrimg5.png)
  createdAt: timestamp("created_at").defaultNow(),
  foto1: text("foto1"), // Diretório da matriz final (CPFimg1.png)
  foto2: text("foto2"), // Diretório da matriz 2 (CPFimg2.png)
  foto3: text("foto3"), // Diretório da matriz 3 (CPFimg3.png)
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  senha: text("senha").notNull(),
  key: text("key"), // Manter para compatibilidade, mas opcional
  creditos: integer("creditos").notNull().default(0),
  rank: text("rank").default("usuario"),
  sessionToken: text("session_token"),
  lastActive: timestamp("last_active"),
  ipAddress: text("ip_address"),
  profilePhoto: text("profile_photo"),
  planoAtivo: text("plano_ativo"), // Nome do plano ativo
  planoVencimento: timestamp("plano_vencimento"), // Data de vencimento do plano
  // Sistema de hierarquia e gamificação
  cargo: text("cargo").default("revenda"), // dono, admin, revenda_master, revenda
  totalRecargas: integer("total_recargas").default(0), // Total de créditos recarregados
  recargasMes: integer("recargas_mes").default(0), // Recargas do mês atual
  ultimaPromocao: timestamp("ultima_promocao"), // Data da última promoção
  metaDiaria: integer("meta_diaria").default(0), // Meta diária atual
  metasCumpridas: integer("metas_cumpridas").default(0), // Total de metas cumpridas
  bonusProximo: integer("bonus_proximo").default(0), // Créditos bônus para próxima recarga
});

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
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

// PIX payments table
export const pixPayments = pgTable("pix_payments", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  adminName: text("admin_name").notNull(),
  transactionId: text("transaction_id").notNull().unique(),
  amount: integer("amount").notNull(),
  credits: integer("credits").notNull(),
  status: text("status").notNull().default("PENDING"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPixPaymentSchema = createInsertSchema(pixPayments).omit({
  id: true,
  createdAt: true,
});

export type InsertPixPayment = z.infer<typeof insertPixPaymentSchema>;
export type PixPayment = typeof pixPayments.$inferSelect;

// ===== MYSQL TABLES =====

// Tabela de usuários CNH - MySQL
export const cnhRegistrations = mysqlTable("cnh_registrations", {
  id: mysqlInt("id").primaryKey().autoincrement(),
  cpf: mysqlVarchar("cpf", { length: 14 }).notNull().unique(),
  nome: mysqlVarchar("nome", { length: 255 }).notNull(),
  uf: mysqlVarchar("uf", { length: 2 }).notNull(),
  sexo: mysqlVarchar("sexo", { length: 1 }).notNull(),
  senha: mysqlVarchar("senha", { length: 255 }),
  categoria: mysqlVarchar("categoria", { length: 10 }).notNull(),
  dataValidade: mysqlDatetime("data_validade").notNull(),
  dataEmissao: mysqlDatetime("data_emissao").notNull(),
  numeroHabilitacao: mysqlVarchar("numero_habilitacao", { length: 20 }),
  numeroRegistro: mysqlVarchar("numero_registro", { length: 20 }),
  nomePai: mysqlVarchar("nome_pai", { length: 255 }),
  nomeMae: mysqlVarchar("nome_mae", { length: 255 }),
  dataNascimento: mysqlDatetime("data_nascimento"),
  docIdentidade: mysqlVarchar("doc_identidade", { length: 50 }),
  pai: mysqlVarchar("pai", { length: 255 }),
  mae: mysqlVarchar("mae", { length: 255 }),
  obs: mysqlText("obs"),
  hab: mysqlDatetime("hab"),
  codigo_seguranca: mysqlVarchar("codigo_seguranca", { length: 20 }),
  renach: mysqlVarchar("renach", { length: 20 }),
  foto: mysqlVarchar("foto", { length: 255 }),
  qrcode: mysqlVarchar("qrcode", { length: 255 }),
  createdAt: mysqlTimestamp("created_at").defaultNow(),
  foto1: mysqlVarchar("foto1", { length: 255 }),
  foto2: mysqlVarchar("foto2", { length: 255 }),
  foto3: mysqlVarchar("foto3", { length: 255 }),
  cidadeEstado: mysqlVarchar("cidade_estado", { length: 100 }), // Campo cidade/estado da CNH
});

// Tabela de admins - MySQL 
export const adminsMysql = mysqlTable("admins", {
  id: mysqlInt("id").primaryKey().autoincrement(),
  nome: mysqlVarchar("nome", { length: 255 }).notNull(),
  email: mysqlVarchar("email", { length: 255 }).notNull().unique(),
  senha: mysqlVarchar("senha", { length: 255 }).notNull(),
  key: mysqlVarchar("key", { length: 255 }),
  creditos: mysqlInt("creditos").notNull().default(0),
  rank: mysqlVarchar("rank", { length: 50 }).default("usuario"),
  sessionToken: mysqlVarchar("session_token", { length: 255 }),
  lastActive: mysqlTimestamp("last_active"),
  ipAddress: mysqlVarchar("ip_address", { length: 45 }),
  profilePhoto: mysqlVarchar("profile_photo", { length: 255 }),
  planoAtivo: mysqlVarchar("plano_ativo", { length: 50 }),
  planoVencimento: mysqlTimestamp("plano_vencimento"),
});

export type CnhRegistration = typeof cnhRegistrations.$inferSelect;
export type InsertCnhRegistration = typeof cnhRegistrations.$inferInsert;
export type AdminMysql = typeof adminsMysql.$inferSelect;
export type InsertAdminMysql = typeof adminsMysql.$inferInsert;


// MySQL schema exports
export const insertCnhRegistrationSchema = createInsertSchema(cnhRegistrations).omit({
  id: true,
  createdAt: true,
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
});

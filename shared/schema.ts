import { pgTable, text, serial, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const usuarios = pgTable("usuarios", {
  id: serial("id").primaryKey(),
  cpf: text("cpf").notNull().unique(),
  nome: text("nome").notNull(),
  uf: text("uf").notNull(),
  sexo: text("sexo").notNull(), // M or F
  senha: text("senha").notNull(),
  categoria: text("categoria").notNull(),
  dataValidade: date("data_validade").notNull(),
  dataEmissao: date("data_emissao").notNull(),
  numeroHabilitacao: text("numero_habilitacao"),
  numeroRegistro: text("numero_registro"),
  nomePai: text("nome_pai"),
  nomeMae: text("nome_mae"),
  dataNascimento: date("data_nascimento"), // Only date part saved to SQL
  docIdentidade: text("doc_identidade"),
  foto: text("foto"), // For uploaded photo path
  pai: text("pai").notNull(),
  mae: text("mae").notNull(),
  obs: text("obs").notNull(),
  hab: date("hab"), // Primeira habilitação como data sem hora
  localEmissao: text("local_emissao"),
  nascimentoCompleto: text("nascimento_completo"), // Full birth text for CNH generation
  numeroRenach: text("numero_renach"),
  estadoExtenso: text("estado_extenso"),
  createdAt: timestamp("created_at").defaultNow(),
  foto1: text("foto1"),
  foto2: text("foto2"),
  foto3: text("foto3"),
});

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
  foto: true,
  foto1: true,
  foto2: true,
  foto3: true,
});

export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type Usuario = typeof usuarios.$inferSelect;

// Keep backward compatibility
export const cnhRegistrations = usuarios;
export const insertCnhRegistrationSchema = insertUsuarioSchema;
export type InsertCnhRegistration = InsertUsuario;
export type CnhRegistration = Usuario;

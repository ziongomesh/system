import { pgTable, text, serial, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const cnhRegistrations = pgTable("cnh_registrations", {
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
  dataNascimento: date("data_nascimento"),
  docIdentidade: text("doc_identidade"),
  pai: text("pai").notNull(),
  mae: text("mae").notNull(),
  obs: text("obs").notNull(),
  hab: text("hab"),
  espelho: text("espelho"),
  fotoPath: text("foto_path"),
  assinaturaPath: text("assinatura_path"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCnhRegistrationSchema = createInsertSchema(cnhRegistrations).omit({
  id: true,
  createdAt: true,
  fotoPath: true,
  assinaturaPath: true,
});

export type InsertCnhRegistration = z.infer<typeof insertCnhRegistrationSchema>;
export type CnhRegistration = typeof cnhRegistrations.$inferSelect;

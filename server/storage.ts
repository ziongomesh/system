import { usuarios, type CnhRegistration, type InsertCnhRegistration } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getCnhRegistration(id: number): Promise<CnhRegistration | undefined> {
    const [registration] = await db.select().from(usuarios).where(eq(usuarios.id, id));
    return registration || undefined;
  }

  async getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined> {
    const [registration] = await db.select().from(usuarios).where(eq(usuarios.cpf, cpf));
    return registration || undefined;
  }

  async createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration> {
    const [created] = await db
      .insert(usuarios)
      .values(registration)
      .returning();
    return created;
  }

  async updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined> {
    const [updated] = await db
      .update(usuarios)
      .set(updates)
      .where(eq(usuarios.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();

import { usuarios, admins, type CnhRegistration, type InsertCnhRegistration, type Admin, type InsertAdmin } from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
  getTotalCnhCount(): Promise<number>;
  // Admin methods
  getAdmin(id: number): Promise<Admin | undefined>;
  getAdminByKey(key: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined>;
  getAllAdmins(): Promise<Admin[]>;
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

  async getTotalCnhCount(): Promise<number> {
    const result = await db.select({ maxId: sql<number>`COALESCE(MAX(id), 0)` }).from(usuarios);
    return Number(result[0].maxId) || 0;
  }

  // Admin methods
  async getAdmin(id: number): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin || undefined;
  }

  async getAdminByKey(key: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.key, key));
    return admin || undefined;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const [created] = await db
      .insert(admins)
      .values(admin)
      .returning();
    return created;
  }

  async updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined> {
    const [updated] = await db
      .update(admins)
      .set(updates)
      .where(eq(admins.id, id))
      .returning();
    return updated || undefined;
  }

  async getAllAdmins(): Promise<Admin[]> {
    return await db.select().from(admins);
  }
}

export const storage = new DatabaseStorage();

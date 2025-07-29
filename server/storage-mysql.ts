import { eq, desc, and } from "drizzle-orm";
import { mysqlDb } from "./db-mysql";
import { cnhRegistrations, adminsMysql, type CnhRegistration, type InsertCnhRegistration, type AdminMysql, type InsertAdminMysql } from "@shared/schema";

export interface IMySQLStorage {
  // CNH Operations
  createCnhRegistration(data: InsertCnhRegistration): Promise<CnhRegistration>;
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  updateCnhRegistration(id: number, data: Partial<InsertCnhRegistration>): Promise<CnhRegistration>;
  deleteCnhRegistration(id: number): Promise<void>;
  getRecentCnhRegistrations(limit?: number): Promise<CnhRegistration[]>;
  
  // Admin Operations
  createAdmin(data: InsertAdminMysql): Promise<AdminMysql>;
  getAdmin(id: number): Promise<AdminMysql | undefined>;
  getAdminByEmail(email: string): Promise<AdminMysql | undefined>;
  getAdminByKey(key: string): Promise<AdminMysql | undefined>;
  getAdminByToken(token: string): Promise<AdminMysql | undefined>;
  updateAdmin(id: number, data: Partial<InsertAdminMysql>): Promise<AdminMysql>;
  updateAdminCredits(id: number, credits: number): Promise<void>;
}

export class MySQLStorage implements IMySQLStorage {
  // CNH Operations
  async createCnhRegistration(data: InsertCnhRegistration): Promise<CnhRegistration> {
    console.log('MySQL Storage - Creating CNH registration:', data.cpf);
    
    try {
      // Verificar se CPF já existe
      const existing = await this.getCnhRegistrationByCpf(data.cpf);
      if (existing) {
        console.log('MySQL Storage - CNH with CPF exists, updating...');
        return await this.updateCnhRegistration(existing.id, data);
      }
      
      const [result] = await mysqlDb.insert(cnhRegistrations).values(data);
      
      // MySQL retorna insertId
      const newId = (result as any).insertId;
      const created = await this.getCnhRegistration(newId);
      
      if (!created) {
        throw new Error('Failed to retrieve created CNH registration');
      }
      
      console.log('MySQL Storage - CNH registration created:', created.id);
      return created;
    } catch (error) {
      console.error('MySQL Storage - Error creating CNH:', error);
      throw error;
    }
  }

  async getCnhRegistration(id: number): Promise<CnhRegistration | undefined> {
    const [result] = await mysqlDb.select().from(cnhRegistrations).where(eq(cnhRegistrations.id, id));
    return result;
  }

  async getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined> {
    const [result] = await mysqlDb.select().from(cnhRegistrations).where(eq(cnhRegistrations.cpf, cpf));
    return result;
  }

  async updateCnhRegistration(id: number, data: Partial<InsertCnhRegistration>): Promise<CnhRegistration> {
    console.log('MySQL Storage - Updating CNH registration:', id);
    
    await mysqlDb.update(cnhRegistrations).set(data).where(eq(cnhRegistrations.id, id));
    
    const updated = await this.getCnhRegistration(id);
    if (!updated) {
      throw new Error('Failed to retrieve updated CNH registration');
    }
    
    console.log('MySQL Storage - CNH registration updated:', updated.id);
    return updated;
  }

  async deleteCnhRegistration(id: number): Promise<void> {
    await mysqlDb.delete(cnhRegistrations).where(eq(cnhRegistrations.id, id));
  }

  async getRecentCnhRegistrations(limit: number = 10): Promise<CnhRegistration[]> {
    return await mysqlDb.select().from(cnhRegistrations)
      .orderBy(desc(cnhRegistrations.createdAt))
      .limit(limit);
  }

  // Admin Operations
  async createAdmin(data: InsertAdminMysql): Promise<AdminMysql> {
    const [result] = await mysqlDb.insert(adminsMysql).values(data);
    
    const newId = (result as any).insertId;
    const created = await this.getAdmin(newId);
    
    if (!created) {
      throw new Error('Failed to retrieve created admin');
    }
    
    return created;
  }

  async getAdmin(id: number): Promise<AdminMysql | undefined> {
    const [result] = await mysqlDb.select().from(adminsMysql).where(eq(adminsMysql.id, id));
    return result;
  }

  async getAdminByEmail(email: string): Promise<AdminMysql | undefined> {
    const [result] = await mysqlDb.select().from(adminsMysql).where(eq(adminsMysql.email, email));
    return result;
  }

  async getAdminByKey(key: string): Promise<AdminMysql | undefined> {
    const [result] = await mysqlDb.select().from(adminsMysql).where(eq(adminsMysql.key, key));
    return result;
  }

  async getAdminByToken(token: string): Promise<AdminMysql | undefined> {
    const [result] = await mysqlDb.select().from(adminsMysql).where(eq(adminsMysql.sessionToken, token));
    return result;
  }

  async updateAdmin(id: number, data: Partial<InsertAdminMysql>): Promise<AdminMysql> {
    await mysqlDb.update(adminsMysql).set(data).where(eq(adminsMysql.id, id));
    
    const updated = await this.getAdmin(id);
    if (!updated) {
      throw new Error('Failed to retrieve updated admin');
    }
    
    return updated;
  }

  async updateAdminCredits(id: number, credits: number): Promise<void> {
    await mysqlDb.update(adminsMysql).set({ creditos: credits }).where(eq(adminsMysql.id, id));
  }
}

export const mysqlStorage = new MySQLStorage();
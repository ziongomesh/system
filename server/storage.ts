import { usuarios, admins, noticias, pixPayments, type CnhRegistration, type InsertCnhRegistration, type Admin, type InsertAdmin, type Noticia, type PixPayment, type InsertPixPayment } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
  deleteCnhRegistration(id: number): Promise<boolean>;
  getTotalCnhCount(): Promise<number>;
  getDailyCnhCount(): Promise<number>;
  getRecentCnhRegistrations(limit?: number): Promise<CnhRegistration[]>;
  checkUniqueField(field: string, value: string): Promise<boolean>;
  // Admin methods
  getAdmin(id: number): Promise<Admin | undefined>;
  getAdminByKey(key: string): Promise<Admin | undefined>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  getAdminByEmailAndSenha(email: string, senha: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined>;
  updateAdminCredits(adminId: number, credits: number): Promise<Admin | undefined>;
  getAllAdmins(): Promise<Admin[]>;
  // Notícias methods
  getRecentNoticias(limit?: number): Promise<Noticia[]>;
  // PIX payment methods
  createPixPayment(payment: InsertPixPayment): Promise<PixPayment>;
  getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined>;
  updatePixPaymentStatus(transactionId: string, status: string): Promise<PixPayment | undefined>;
  getPixPaymentsByAdmin(adminId: number): Promise<PixPayment[]>;
  getPaymentHistoryByAdmin(adminId: number): Promise<PixPayment[]>;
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

  async createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string; foto2?: string; foto3?: string; pai?: string; mae?: string; obs?: string; qrcode?: string; codigo_seguranca?: string; renach?: string }): Promise<CnhRegistration> {
    console.log('Storage - Saving registration data:', JSON.stringify(registration, null, 2));
    
    // Check if CPF already exists
    const existingRegistration = await this.getCnhRegistrationByCpf(registration.cpf);
    
    if (existingRegistration) {
      // Update existing registration
      console.log('Storage - Updating existing registration for CPF:', registration.cpf);
      const updatedRegistration = await this.updateCnhRegistration(existingRegistration.id, registration);
      console.log('Storage - Updated registration:', JSON.stringify(updatedRegistration, null, 2));
      return updatedRegistration!;
    } else {
      // MySQL doesn't support returning(), so we insert and then select
      await db
        .insert(usuarios)
        .values(registration);
      
      // Get the created record by CPF
      const [created] = await db
        .select()
        .from(usuarios)
        .where(eq(usuarios.cpf, registration.cpf));
        
      console.log('Storage - Created registration:', JSON.stringify(created, null, 2));
      return created;
    }
  }

  async updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined> {
    // MySQL doesn't support returning(), so we update and then select
    await db
      .update(usuarios)
      .set(updates)
      .where(eq(usuarios.id, id));
    
    // Get the updated record
    const [updated] = await db
      .select()
      .from(usuarios)
      .where(eq(usuarios.id, id));
    
    return updated || undefined;
  }

  async deleteCnhRegistration(id: number): Promise<boolean> {
    try {
      await db
        .delete(usuarios)
        .where(eq(usuarios.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting CNH registration:', error);
      return false;
    }
  }

  async getTotalCnhCount(): Promise<number> {
    const result = await db.select({ maxId: sql<number>`COALESCE(MAX(id), 0)` }).from(usuarios);
    return Number(result[0].maxId) || 0;
  }

  async getDailyCnhCount(): Promise<number> {
    // Get count of CNHs created today
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(usuarios)
      .where(sql`${usuarios.createdAt} >= ${startOfDay.toISOString()} AND ${usuarios.createdAt} < ${endOfDay.toISOString()}`);
    
    return result[0]?.count || 0;
  }

  async getRecentCnhRegistrations(limit: number = 10): Promise<CnhRegistration[]> {
    const registrations = await db
      .select()
      .from(usuarios)
      .orderBy(desc(usuarios.createdAt))
      .limit(limit);
    return registrations;
  }

  async checkUniqueField(field: string, value: string): Promise<boolean> {
    try {
      const fieldMap: { [key: string]: any } = {
        'registroCnh': usuarios.numeroRegistro,
        'numeroEspelho': usuarios.nomePai,
        'codigoSeguranca': usuarios.codigo_seguranca,
        'renach': usuarios.renach,
        'senha': usuarios.senha
      };

      if (!fieldMap[field]) {
        return false; // Campo não existe
      }

      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(usuarios)
        .where(eq(fieldMap[field], value));

      return (result[0]?.count || 0) > 0; // Retorna true se existe
    } catch (error) {
      console.error('Erro ao verificar campo único:', error);
      return false;
    }
  }

  // Admin methods
  async getAdmin(id: number): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin || undefined;
  }

  async getAdminByKey(key: string): Promise<Admin | undefined> {
    if (!key) return undefined;
    const [admin] = await db.select().from(admins).where(eq(admins.key, key));
    return admin || undefined;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    // MySQL doesn't support returning(), so we insert and then select
    await db
      .insert(admins)
      .values(admin);
    
    // Get the created record by email (unique field)
    const [created] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, admin.email));
    
    return created;
  }

  async updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined> {
    // MySQL doesn't support returning(), so we update and then select
    await db
      .update(admins)
      .set(updates)
      .where(eq(admins.id, id));
    
    // Get the updated record
    const [updated] = await db
      .select()
      .from(admins)
      .where(eq(admins.id, id));
    
    return updated || undefined;
  }

  async getAllAdmins(): Promise<Admin[]> {
    return await db.select().from(admins);
  }

  async getRecentNoticias(limit: number = 5): Promise<Noticia[]> {
    return await db.select().from(noticias).orderBy(desc(noticias.dataPost)).limit(limit);
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    return admin || undefined;
  }

  async getAdminByEmailAndSenha(email: string, senha: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    if (admin && admin.senha === senha) {
      return admin;
    }
    return undefined;
  }

  async updateAdminCredits(adminId: number, credits: number): Promise<Admin | undefined> {
    // Get current admin to add credits to existing balance
    const admin = await this.getAdmin(adminId);
    if (!admin) return undefined;

    const newBalance = admin.creditos + credits;
    return await this.updateAdmin(adminId, { creditos: newBalance });
  }

  // PIX payment methods
  async createPixPayment(payment: InsertPixPayment): Promise<PixPayment> {
    await db.insert(pixPayments).values(payment);
    
    // Get the created record by transaction ID
    const [created] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, payment.transactionId));
    
    return created;
  }

  async getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined> {
    const [payment] = await db.select().from(pixPayments).where(eq(pixPayments.transactionId, transactionId));
    return payment || undefined;
  }

  async updatePixPaymentStatus(transactionId: string, status: string): Promise<PixPayment | undefined> {
    await db
      .update(pixPayments)
      .set({ status })
      .where(eq(pixPayments.transactionId, transactionId));
    
    return await this.getPixPaymentByTransactionId(transactionId);
  }

  async getPixPaymentsByAdmin(adminId: number): Promise<PixPayment[]> {
    return await db.select().from(pixPayments).where(eq(pixPayments.adminId, adminId)).orderBy(desc(pixPayments.createdAt));
  }

  async getPaymentHistoryByAdmin(adminId: number): Promise<PixPayment[]> {
    return await db.select().from(pixPayments)
      .where(eq(pixPayments.adminId, adminId))
      .orderBy(desc(pixPayments.createdAt));
  }

  // Hierarchy methods for gamification system
  async getTopRecharges(): Promise<Array<{nome: string, totalRecargas: number, cargo: string}>> {
    const result = await db.select({
      nome: admins.nome,
      totalRecargas: admins.totalRecargas,
      cargo: admins.cargo
    })
    .from(admins)
    .orderBy(desc(admins.totalRecargas))
    .limit(10);
    
    return result.map(r => ({
      nome: r.nome,
      totalRecargas: r.totalRecargas || 0,
      cargo: r.cargo || 'revenda'
    }));
  }

  // Get total CNH count for system validation
  async getTotalCnhCount(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(usuarios);
    
    return result[0]?.count || 0;
  }

  // Get CNH count by admin for access validation (legacy method)
  async getCnhCountByAdmin(adminId: number): Promise<number> {
    return await this.getTotalCnhCount();
  }
}

export const storage = new DatabaseStorage();

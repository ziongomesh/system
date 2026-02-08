import { usuarios, admins, noticias, pixPayments, carteiraEstudante, serviceUsage, rgs, type CnhRegistration, type InsertCnhRegistration, type Admin, type InsertAdmin, type Noticia, type PixPayment, type InsertPixPayment, type CarteiraEstudante, type InsertCarteiraEstudante, type ServiceUsage, type InsertServiceUsage, type RgDigital, type InsertRgDigital } from "@shared/schema";
import { db } from "./db";
import fs from 'fs';
import path from 'path';
import { eq, sql, desc, isNotNull } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
  getTotalCnhCount(): Promise<number>;
  getCnhCountByAdmin(adminId: number): Promise<number>;
  getCnhsByAdmin(adminId: number): Promise<CnhRegistration[]>;
  
  // Delete methods
  deleteCnhRegistration(id: number): Promise<void>;
  deleteCnhRegistrationByCpf(cpf: string): Promise<void>;
  
  // Admin methods
  getAdmin(id: number): Promise<Admin | undefined>;
  getAdminByKey(key: string): Promise<Admin | undefined>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined>;
  updateAdminCredits(id: number, creditsToAdd: number): Promise<Admin | undefined>;
  deductAdminCredits(id: number, creditsToDeduct: number): Promise<Admin | undefined>;
  getAllAdmins(): Promise<Admin[]>;
  
  // Notícias methods
  getRecentNoticias(limit?: number): Promise<Noticia[]>;
  
  // PIX payments methods
  createPixPayment(payment: InsertPixPayment): Promise<PixPayment>;
  getPixPaymentsByAdmin(adminId: number): Promise<PixPayment[]>;
  updatePixPaymentStatus(transactionId: string, status: string): Promise<PixPayment | undefined>;
  getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined>;
  
  // Carteira de Estudante methods
  createCarteiraEstudante(carteira: InsertCarteiraEstudante & { perfilImagem?: string }): Promise<CarteiraEstudante>;
  updateCarteiraEstudante(cpf: string, carteira: Partial<InsertCarteiraEstudante> & { perfilImagem?: string }): Promise<CarteiraEstudante>;
  getCarteiraEstudanteByCpf(cpf: string): Promise<CarteiraEstudante | undefined>;
  getCarteirasEstudanteByAdmin(adminId: number): Promise<CarteiraEstudante[]>;
  getCarteiraEstudante(id: number): Promise<CarteiraEstudante | undefined>;
  deleteCarteiraEstudante(id: number): Promise<void>;
  
  // Service usage methods
  logServiceUsage(usage: InsertServiceUsage): Promise<ServiceUsage>;
  getServiceUsageStats(adminId?: number): Promise<ServiceUsage[]>;
  
  // Cleanup methods for all services
  cleanupExpiredCnhRegistrations(): Promise<{ deletedCount: number; deletedItems: CnhRegistration[] }>;
  cleanupExpiredCarteiraEstudante(): Promise<{ deletedCount: number; deletedItems: CarteiraEstudante[] }>;
  getExpiringCnhRegistrations(daysBeforeExpiration?: number): Promise<CnhRegistration[]>;
  getExpiringCarteiraEstudante(daysBeforeExpiration?: number): Promise<CarteiraEstudante[]>;

  // RG Digital methods
  createRgDigital(rgData: InsertRgDigital & { foto?: string; assinatura?: string; qrcode?: string; senha?: string; adminId: number }): Promise<RgDigital>;
  getRgDigital(id: number): Promise<RgDigital | undefined>;
  getRgDigitalByCpf(cpf: string): Promise<RgDigital | undefined>;
  updateRgDigital(cpf: string, updateData: Partial<RgDigital>): Promise<RgDigital | undefined>;
  getRgsDigitaisByAdmin(adminId: number): Promise<RgDigital[]>;
  deleteRgDigital(id: number): Promise<void>;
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

  async getUsuarioByCpf(cpf: string): Promise<CnhRegistration | undefined> {
    const [registration] = await db.select().from(usuarios).where(eq(usuarios.cpf, cpf));
    return registration || undefined;
  }

  // RG Digital methods
  async getRgDigital(id: number): Promise<RgDigital | undefined> {
    const [rg] = await db.select().from(rgs).where(eq(rgs.id, id));
    return rg || undefined;
  }

  async deleteRgDigital(id: number): Promise<void> {
    try {
      console.log('🗑️ Storage - Excluindo RG Digital ID:', id);
      
      const rg = await this.getRgDigital(id);
      if (!rg) {
        throw new Error('RG Digital não encontrado');
      }

      try {
        const cpfClean = rg.cpf.replace(/\D/g, '');
        const filesToDelete = [
          `uploads/${cpfClean}_foto.png`,
          `uploads/${cpfClean}_assinatura.png`,
          `uploads/${cpfClean}_qrcode.png`,
          `uploads/${cpfClean}_matriz1.png`,
          `uploads/${cpfClean}_matriz2.png`,
          `uploads/RG_DIGITAL_${cpfClean}.pdf`
        ];

        for (const filePath of filesToDelete) {
          const fullPath = path.join(process.cwd(), 'public', filePath);
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`🗑️ Arquivo RG excluído: ${filePath}`);
          }
        }
      } catch (fileError) {
        console.warn('⚠️ Aviso: Erro ao excluir arquivos físicos do RG:', fileError);
      }

      await db.delete(rgs).where(eq(rgs.id, id));
      console.log(`✅ Storage - RG Digital ${id} excluído com sucesso`);
    } catch (error) {
      console.error('❌ Storage - Erro ao excluir RG Digital:', error);
      throw error;
    }
  }

  // Carteira de Estudante methods
  async getCarteiraEstudante(id: number): Promise<CarteiraEstudante | undefined> {
    const [carteira] = await db.select().from(carteiraEstudante).where(eq(carteiraEstudante.id, id));
    return carteira || undefined;
  }

  async deleteCarteiraEstudante(id: number): Promise<void> {
    try {
      console.log('🗑️ Storage - Excluindo Carteira de Estudante ID:', id);
      
      const carteira = await this.getCarteiraEstudante(id);
      if (!carteira) {
        throw new Error('Carteira de Estudante não encontrada');
      }

      try {
        const cpfClean = carteira.cpf.replace(/\D/g, '');
        const filesToDelete = [
          `uploads/${cpfClean}img6.png`, // Foto de perfil
          `uploads/${cpfClean}qrimg6.png`, // QR Code
        ];

        for (const filePath of filesToDelete) {
          const fullPath = path.join(process.cwd(), 'public', filePath);
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`🗑️ Arquivo Carteira Estudante excluído: ${filePath}`);
          }
        }
      } catch (fileError) {
        console.warn('⚠️ Aviso: Erro ao excluir arquivos físicos da Carteira de Estudante:', fileError);
      }

      await db.delete(carteiraEstudante).where(eq(carteiraEstudante.id, id));
      console.log(`✅ Storage - Carteira de Estudante ${id} excluída com sucesso`);
    } catch (error) {
      console.error('❌ Storage - Erro ao excluir Carteira de Estudante:', error);
      throw error;
    }
  }

  async deleteCnhRegistration(id: number): Promise<void> {
    try {
      console.log('🗑️ Storage - Excluindo CNH ID:', id);
      
      const cnh = await this.getCnhRegistration(id);
      if (!cnh) {
        throw new Error('CNH não encontrada');
      }

      try {
        const cpfClean = cnh.cpf.replace(/\D/g, '');
        const filesToDelete = [
          `uploads/${cpfClean}img1.png`,
          `uploads/${cpfClean}img2.png`,
          `uploads/${cpfClean}img3.png`,
          `uploads/${cpfClean}img4.png`,
          `uploads/${cpfClean}img1_original.png`,
          `uploads/${cpfClean}img2_original.png`,
          `uploads/${cpfClean}img3_original.png`,
          `uploads/${cpfClean}assinatura.png`,
          `uploads/${cpfClean}qrimg5.png`,
          `uploads/${cpfClean}_completa.png`,
          `uploads/CNH_DIGITAL_${cpfClean}.pdf`
        ];

        for (const filePath of filesToDelete) {
          const fullPath = path.join(process.cwd(), 'public', filePath);
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`🗑️ Arquivo excluído: ${filePath}`);
          }
        }
      } catch (fileError) {
        console.warn('⚠️ Aviso: Erro ao excluir arquivos físicos:', fileError);
      }

      await db.delete(usuarios).where(eq(usuarios.id, id));
      console.log(`✅ Storage - CNH ${id} excluída com sucesso`);
    } catch (error) {
      console.error('❌ Storage - Erro ao excluir CNH:', error);
      throw error;
    }
  }

  async deleteCnhRegistrationByCpf(cpf: string): Promise<void> {
    try {
      console.log('🗑️ Storage - Excluindo CNH por CPF:', cpf);
      
      const cnh = await this.getCnhRegistrationByCpf(cpf);
      if (!cnh) {
        throw new Error('CNH não encontrada');
      }

      await db.delete(usuarios).where(eq(usuarios.cpf, cpf));
      console.log(`✅ Storage - CNH com CPF ${cpf} excluída com sucesso`);
    } catch (error) {
      console.error('❌ Storage - Erro ao excluir CNH por CPF:', error);
      throw error;
    }
  }

  async createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string; foto2?: string; foto3?: string; pai?: string; mae?: string; obs?: string; qrcode?: string; codigo_seguranca?: string; renach?: string }): Promise<CnhRegistration> {
    console.log('Storage - Saving registration data:', JSON.stringify(registration, null, 2));
    
    const existingRegistration = await this.getCnhRegistrationByCpf(registration.cpf);
    
    if (existingRegistration) {
      console.log('Storage - Updating existing registration for CPF:', registration.cpf);
      const updatedRegistration = await this.updateCnhRegistration(existingRegistration.id, registration);
      console.log('Storage - Updated registration:', JSON.stringify(updatedRegistration, null, 2));
      return updatedRegistration!;
    } else {
      const dataExpiracao = new Date();
      dataExpiracao.setDate(dataExpiracao.getDate() + 45);
      
      const registrationWithExpiration = {
        ...registration,
        dataExpiracao
      };
      
      await db.insert(usuarios).values(registrationWithExpiration);
      
      const [created] = await db
        .select()
        .from(usuarios)
        .where(eq(usuarios.cpf, registration.cpf));
        
      console.log('Storage - Created registration:', JSON.stringify(created, null, 2));
      return created;
    }
  }

  async updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined> {
    await db.update(usuarios).set(updates).where(eq(usuarios.id, id));
    
    const [updated] = await db.select().from(usuarios).where(eq(usuarios.id, id));
    
    return updated || undefined;
  }

  async getTotalCnhCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`COUNT(*)` }).from(usuarios);
    return Number(result[0].count) || 0;
  }

  async getCnhCountByAdmin(adminId: number): Promise<number> {
    const result = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(usuarios)
      .where(eq(usuarios.adminId, adminId));
    return Number(result[0].count) || 0;
  }

  async getCnhsByAdmin(adminId: number): Promise<CnhRegistration[]> {
    const registrations = await db
      .select()
      .from(usuarios)
      .where(eq(usuarios.adminId, adminId))
      .orderBy(desc(usuarios.createdAt));
    
    return registrations;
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
    await db.insert(admins).values({
      ...admin,
      rank: "revendedor",
      creditos: 0
    });
    
    const [created] = await db
      .select()
      .from(admins)
      .where(eq(admins.key, admin.key));
    
    return created;
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      throw new Error('Invalid email format');
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email.toLowerCase().trim()));
    
    return admin || undefined;
  }

  async getAdminBySessionToken(sessionToken: string): Promise<Admin | undefined> {
    if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length < 32) {
      console.log('Storage - Token inválido ou muito curto');
      return undefined;
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.sessionToken, sessionToken));
    
    return admin || undefined;
  }

  async updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined> {
    await db.update(admins).set(updates).where(eq(admins.id, id));
    
    const [updated] = await db.select().from(admins).where(eq(admins.id, id));
    
    return updated || undefined;
  }

  async updateAdminCredits(id: number, creditsToAdd: number): Promise<Admin | undefined> {
    if (!id || !creditsToAdd || typeof id !== 'number' || typeof creditsToAdd !== 'number') {
      throw new Error('Invalid parameters for updateAdminCredits');
    }

    if (id <= 0 || creditsToAdd <= 0 || creditsToAdd > 250) {
      throw new Error('Credits or adminId out of valid range');
    }
    
    const currentAdmin = await this.getAdmin(id);
    if (!currentAdmin) {
      throw new Error('Admin not found');
    }

    const newCredits = currentAdmin.creditos + creditsToAdd;
    if (newCredits > 999999) {
      throw new Error('Credits would exceed maximum limit');
    }
    
    await db.update(admins).set({ creditos: newCredits }).where(eq(admins.id, id));
    
    const [updated] = await db.select().from(admins).where(eq(admins.id, id));
    
    return updated || undefined;
  }

  async deductAdminCredits(id: number, creditsToDeduct: number): Promise<Admin | undefined> {
    if (!id || !creditsToDeduct || typeof id !== 'number' || typeof creditsToDeduct !== 'number') {
      throw new Error('Invalid parameters for deductAdminCredits');
    }

    if (id <= 0 || creditsToDeduct <= 0) {
      throw new Error('Credits or adminId out of valid range');
    }
    
    const currentAdmin = await this.getAdmin(id);
    if (!currentAdmin) {
      throw new Error('Admin not found');
    }

    if (currentAdmin.creditos < creditsToDeduct) {
      throw new Error('Insufficient credits');
    }
    
    const newCredits = currentAdmin.creditos - creditsToDeduct;
    
    await db.update(admins).set({ creditos: newCredits }).where(eq(admins.id, id));
    
    const [updated] = await db.select().from(admins).where(eq(admins.id, id));
    
    return updated || undefined;
  }

  async getAllAdmins(): Promise<Admin[]> {
    return await db.select().from(admins);
  }

  async getOnlineAdmins(): Promise<Admin[]> {
    try {
      return await db.select().from(admins)
        .where(isNotNull(admins.sessionToken))
        .orderBy(desc(admins.creditos));
    } catch (error) {
      console.error('Error in getOnlineAdmins:', error);
      return [];
    }
  }

  async getRecentNoticias(limit: number = 5): Promise<Noticia[]> {
    return await db.select().from(noticias).orderBy(desc(noticias.dataPost)).limit(limit);
  }

  async createPixPayment(payment: InsertPixPayment): Promise<PixPayment> {
    if (!payment.adminId || !payment.adminName || !payment.transactionId || !payment.amount || !payment.credits) {
      throw new Error('Missing required payment data');
    }

    if (typeof payment.adminId !== 'number' || payment.adminId <= 0 ||
        typeof payment.amount !== 'number' || payment.amount <= 0 || payment.amount > 10000 ||
        typeof payment.credits !== 'number' || payment.credits <= 0 || payment.credits > 250 ||
        typeof payment.adminName !== 'string' || payment.adminName.length > 50 ||
        typeof payment.transactionId !== 'string' || payment.transactionId.length > 100) {
      throw new Error('Invalid payment data ranges or types');
    }

    const existing = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, payment.transactionId));
    
    if (existing.length > 0) {
      throw new Error('Transaction ID already exists');
    }

    await db.insert(pixPayments).values(payment);
    
    const [created] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, payment.transactionId));
    
    return created;
  }

  async getPixPaymentsByAdmin(adminId: number): Promise<PixPayment[]> {
    const payments = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.adminId, adminId))
      .orderBy(desc(pixPayments.createdAt));
    return payments;
  }

  async updatePixPaymentStatus(transactionId: string, status: string): Promise<PixPayment | undefined> {
    if (!transactionId || !status || typeof transactionId !== 'string' || typeof status !== 'string') {
      throw new Error('Invalid parameters for updatePixPaymentStatus');
    }

    const sanitizedTransactionId = transactionId.replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 100);
    const sanitizedStatus = status.replace(/[^A-Z_]/g, '').substring(0, 20);

    if (!sanitizedTransactionId || !sanitizedStatus) {
      throw new Error('Invalid sanitized parameters');
    }

    const updateData: any = { status: sanitizedStatus };
    if (sanitizedStatus === 'PAID') {
      updateData.paidAt = new Date();
    }

    await db
      .update(pixPayments)
      .set(updateData)
      .where(eq(pixPayments.transactionId, sanitizedTransactionId));

    const [updated] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, sanitizedTransactionId));

    return updated;
  }

  async getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined> {
    const [payment] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, transactionId));
    return payment;
  }

  async getPixPaymentsByAdminId(adminId: number): Promise<PixPayment[]> {
    return await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.adminId, adminId))
      .orderBy(desc(pixPayments.createdAt));
  }

  // Carteira de Estudante methods
  async createCarteiraEstudante(carteira: InsertCarteiraEstudante & { perfilImagem?: string; senha?: string }): Promise<CarteiraEstudante> {
    console.log('Storage - Salvando carteira de estudante:', JSON.stringify(carteira, null, 2));
    
    const existingCarteira = await this.getCarteiraEstudanteByCpf(carteira.cpf);
    
    if (existingCarteira) {
      throw new Error('Já existe uma carteira de estudante com este CPF');
    }

    const senha = carteira.senha || Math.floor(100000 + Math.random() * 900000).toString();
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 45);
    
    const carteiraData = {
      ...carteira,
      senha,
      expiresAt,
      perfilImagem: carteira.perfilImagem || null
    };
    
    await db.insert(carteiraEstudante).values(carteiraData);
    
    const [created] = await db
      .select()
      .from(carteiraEstudante)
      .where(eq(carteiraEstudante.cpf, carteira.cpf));
        
    console.log('Storage - Carteira de estudante criada:', JSON.stringify(created, null, 2));
    return created;
  }

  async getCarteiraEstudanteByCpf(cpf: string): Promise<CarteiraEstudante | undefined> {
    const [carteira] = await db.select().from(carteiraEstudante).where(eq(carteiraEstudante.cpf, cpf));
    return carteira || undefined;
  }

  async getCarteirasEstudanteByAdmin(adminId: number): Promise<CarteiraEstudante[]> {
    const carteiras = await db
      .select()
      .from(carteiraEstudante)
      .where(eq(carteiraEstudante.adminId, adminId))
      .orderBy(desc(carteiraEstudante.createdAt));
    
    return carteiras;
  }

  async updateCarteiraEstudante(cpf: string, updateData: Partial<InsertCarteiraEstudante> & { perfilImagem?: string }): Promise<CarteiraEstudante> {
    console.log('Storage - Atualizando carteira de estudante:', { cpf, updateData });
    
    await db
      .update(carteiraEstudante)
      .set(updateData)
      .where(eq(carteiraEstudante.cpf, cpf));
    
    const updated = await db
      .select()
      .from(carteiraEstudante)
      .where(eq(carteiraEstudante.cpf, cpf))
      .limit(1);
    
    if (!updated || updated.length === 0) {
      throw new Error('Carteira de estudante não encontrada para atualização');
    }
    
    console.log('Storage - Carteira de estudante atualizada:', JSON.stringify(updated[0], null, 2));
    return updated[0];
  }

  // Service usage methods
  async logServiceUsage(usage: InsertServiceUsage): Promise<ServiceUsage> {
    await db.insert(serviceUsage).values(usage);
    
    const [created] = await db
      .select()
      .from(serviceUsage)
      .where(eq(serviceUsage.endpoint, usage.endpoint))
      .orderBy(desc(serviceUsage.timestamp))
      .limit(1);
    
    return created;
  }

  async getServiceUsageStats(adminId?: number): Promise<ServiceUsage[]> {
    let query = db.select().from(serviceUsage);
    
    if (adminId) {
      query = query.where(eq(serviceUsage.adminId, adminId));
    }
    
    return await query.orderBy(desc(serviceUsage.timestamp)).limit(100);
  }

  // CNH cleanup methods
  async cleanupExpiredCnhRegistrations(): Promise<{ deletedCount: number; deletedItems: CnhRegistration[] }> {
    console.log('🗑️ Storage - Iniciando limpeza de CNHs expirados...');
    
    try {
      const expiredCnhs = await db
        .select()
        .from(usuarios)
        .where(sql`${usuarios.dataExpiracao} < CURDATE()`);
      
      if (expiredCnhs.length === 0) {
        console.log('✅ Storage - Nenhum CNH expirado encontrado');
        return { deletedCount: 0, deletedItems: [] };
      }
      
      console.log(`🗑️ Storage - Encontrados ${expiredCnhs.length} CNHs expirados:`, 
        expiredCnhs.map((cnh: CnhRegistration) => ({ cpf: cnh.cpf, nome: cnh.nome, dataExpiracao: cnh.dataExpiracao }))
      );
      
      await db.delete(usuarios).where(sql`${usuarios.dataExpiracao} < CURDATE()`);
      
      console.log(`✅ Storage - ${expiredCnhs.length} CNHs expirados removidos com sucesso`);
      
      return {
        deletedCount: expiredCnhs.length,
        deletedItems: expiredCnhs
      };
      
    } catch (error) {
      console.error('❌ Storage - Erro ao limpar CNHs expirados:', error);
      throw error;
    }
  }

  async getExpiringCnhRegistrations(daysBeforeExpiration: number = 7): Promise<CnhRegistration[]> {
    const expiringCnhs = await db
      .select()
      .from(usuarios)
      .where(sql`${usuarios.dataExpiracao} BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ${sql.raw(daysBeforeExpiration.toString())} DAY)`)
      .orderBy(usuarios.dataExpiracao);
    
    return expiringCnhs;
  }

  // Carteira Estudante cleanup methods
  async cleanupExpiredCarteiraEstudante(): Promise<{ deletedCount: number; deletedItems: CarteiraEstudante[] }> {
    console.log('🗑️ Storage - Iniciando limpeza de Carteiras de Estudante expiradas...');
    
    try {
      const expiredCarteiras = await db
        .select()
        .from(carteiraEstudante)
        .where(sql`${carteiraEstudante.createdAt} < DATE_SUB(CURDATE(), INTERVAL 45 DAY)`);
      
      if (expiredCarteiras.length === 0) {
        console.log('✅ Storage - Nenhuma Carteira de Estudante expirada encontrada');
        return { deletedCount: 0, deletedItems: [] };
      }
      
      console.log(`🗑️ Storage - Encontradas ${expiredCarteiras.length} Carteiras de Estudante expiradas:`, 
        expiredCarteiras.map((carteira: CarteiraEstudante) => ({ cpf: carteira.cpf, nome: carteira.nome, createdAt: carteira.createdAt }))
      );
      
      await db.delete(carteiraEstudante).where(sql`${carteiraEstudante.createdAt} < DATE_SUB(CURDATE(), INTERVAL 45 DAY)`);
      
      console.log(`✅ Storage - ${expiredCarteiras.length} Carteiras de Estudante expiradas removidas com sucesso`);
      
      return {
        deletedCount: expiredCarteiras.length,
        deletedItems: expiredCarteiras
      };
      
    } catch (error) {
      console.error('❌ Storage - Erro ao limpar Carteiras de Estudante expiradas:', error);
      throw error;
    }
  }

  async getExpiringCarteiraEstudante(daysBeforeExpiration: number = 7): Promise<CarteiraEstudante[]> {
    const expiringCarteiras = await db
      .select()
      .from(carteiraEstudante)
      .where(sql`${carteiraEstudante.createdAt} BETWEEN DATE_SUB(CURDATE(), INTERVAL 45 DAY) AND DATE_SUB(DATE_ADD(CURDATE(), INTERVAL ${sql.raw(daysBeforeExpiration.toString())} DAY), INTERVAL 45 DAY)`)
      .orderBy(carteiraEstudante.createdAt);
    
    return expiringCarteiras;
  }

  // RG Digital methods
  async createRgDigital(rgData: InsertRgDigital & { foto?: string; assinatura?: string; qrcode?: string; senha?: string; adminId: number }): Promise<RgDigital> {
    console.log('Storage - Salvando RG Digital:', JSON.stringify(rgData, null, 2));
    
    const existingRg = await this.getRgDigitalByCpf(rgData.cpf);
    
    if (existingRg) {
      throw new Error('Já existe um RG Digital com este CPF');
    }

    const senha = rgData.senha || Math.floor(10000000 + Math.random() * 90000000).toString();
    
    const rgDataWithPassword = {
      ...rgData,
      senha,
      foto: rgData.foto || null,
      assinatura: rgData.assinatura || null,
      qrcode: rgData.qrcode || null
    };
    
    await db.insert(rgs).values(rgDataWithPassword);
    
    const [created] = await db
      .select()
      .from(rgs)
      .where(eq(rgs.cpf, rgData.cpf));
        
    console.log('Storage - RG Digital criado:', JSON.stringify(created, null, 2));
    return created;
  }

  async getRgDigitalByCpf(cpf: string): Promise<RgDigital | undefined> {
    const [rg] = await db.select().from(rgs).where(eq(rgs.cpf, cpf));
    return rg || undefined;
  }

  async updateRgDigital(cpf: string, updateData: Partial<RgDigital>): Promise<RgDigital | undefined> {
    console.log('Storage - Atualizando RG Digital:', cpf, JSON.stringify(updateData, null, 2));
    
    await db.update(rgs).set(updateData).where(eq(rgs.cpf, cpf));

    const [updated] = await db.select().from(rgs).where(eq(rgs.cpf, cpf));
        
    console.log('Storage - RG Digital atualizado:', JSON.stringify(updated, null, 2));
    return updated || undefined;
  }

  async getRgsDigitaisByAdmin(adminId: number): Promise<RgDigital[]> {
    const rgDigitais = await db
      .select()
      .from(rgs)
      .where(eq(rgs.adminId, adminId))
      .orderBy(desc(rgs.createdAt));
    return rgDigitais;
  }
}

export const storage = new DatabaseStorage();
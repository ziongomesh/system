import { usuarios, admins, noticias, pixPayments, carteiraEstudante, rgDigital, type CnhRegistration, type InsertCnhRegistration, type Admin, type InsertAdmin, type Noticia, type PixPayment, type InsertPixPayment, type CarteiraEstudante, type InsertCarteiraEstudante, type RgDigital, type InsertRgDigital } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, isNotNull } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(id: number): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
  getTotalCnhCount(): Promise<number>;
  getCnhCountByAdmin(adminId: number): Promise<number>;
  getCnhsByAdmin(adminId: number): Promise<CnhRegistration[]>;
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
  // RG Digital methods
  createRgDigital(rg: InsertRgDigital & { senha: string; foto?: string | null; assinatura?: string | null }): Promise<RgDigital>;
  cleanupExpiredRgs(): Promise<{ deletedCount: number; deletedItems: RgDigital[] }>;
  getExpiringRgs(daysBeforeExpiration?: number): Promise<RgDigital[]>;
  updateRgDigital(cpf: string, rg: Partial<InsertRgDigital>): Promise<RgDigital>;
  getRgDigitalByCpf(cpf: string): Promise<RgDigital | undefined>;
  getRgsDigitaisByAdmin(adminId: number): Promise<RgDigital[]>;
  // Cleanup methods for all services
  cleanupExpiredCnhRegistrations(): Promise<{ deletedCount: number; deletedItems: CnhRegistration[] }>;
  cleanupExpiredCarteiraEstudante(): Promise<{ deletedCount: number; deletedItems: CarteiraEstudante[] }>;
  getExpiringCnhRegistrations(daysBeforeExpiration?: number): Promise<CnhRegistration[]>;
  getExpiringCarteiraEstudante(daysBeforeExpiration?: number): Promise<CarteiraEstudante[]>;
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
      // Calculate expiration date (45 days from now)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 45);
      
      const registrationWithExpiration = {
        ...registration,
        expiresAt
      };
      
      // MySQL doesn't support returning(), so we insert and then select
      await db
        .insert(usuarios)
        .values(registrationWithExpiration);
      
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
    // MySQL doesn't support returning(), so we insert and then select
    await db
      .insert(admins)
      .values({
        ...admin,
        rank: "revendedor", // Novos usuários sempre começam como "revendedor"
        creditos: 0 // Novos usuários começam com 0 créditos
      });
    
    // Get the created record by key
    const [created] = await db
      .select()
      .from(admins)
      .where(eq(admins.key, admin.key));
    
    return created;
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    // Validate email input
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
    // Validate session token input
    console.log('Storage - Buscando admin por token. Token length:', sessionToken?.length || 0);
    
    if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length < 32) {
      console.log('Storage - Token inválido ou muito curto');
      return undefined;
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.sessionToken, sessionToken));
    
    console.log('Storage - Admin encontrado via token:', admin ? `ID: ${admin.id}, Email: ${admin.email}` : 'NENHUM');
    
    return admin || undefined;
  }

  async updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined> {
    console.log('Storage - updating admin session for ID:', id);
    
    // Update the admin record
    await db
      .update(admins)
      .set(updates)
      .where(eq(admins.id, id));
    
    // Get the updated record
    const [updated] = await db
      .select()
      .from(admins)
      .where(eq(admins.id, id));
    
    console.log('Storage - admin session updated successfully');
    
    return updated || undefined;
  }

  async updateAdminCredits(id: number, creditsToAdd: number): Promise<Admin | undefined> {
    // Validate inputs
    if (!id || !creditsToAdd || typeof id !== 'number' || typeof creditsToAdd !== 'number') {
      throw new Error('Invalid parameters for updateAdminCredits');
    }

    // Validate ranges
    if (id <= 0 || creditsToAdd <= 0 || creditsToAdd > 250) {
      throw new Error('Credits or adminId out of valid range');
    }
    
    // Get current admin data
    const currentAdmin = await this.getAdmin(id);
    if (!currentAdmin) {
      throw new Error('Admin not found');
    }

    // Prevent integer overflow
    const newCredits = currentAdmin.creditos + creditsToAdd;
    if (newCredits > 999999) {
      throw new Error('Credits would exceed maximum limit');
    }
    
    // Update credits
    await db
      .update(admins)
      .set({ creditos: newCredits })
      .where(eq(admins.id, id));
    
    // Get the updated record
    const [updated] = await db
      .select()
      .from(admins)
      .where(eq(admins.id, id));
    
    return updated || undefined;
  }

  // Função específica para descontar créditos
  async deductAdminCredits(id: number, creditsToDeduct: number): Promise<Admin | undefined> {
    // Validate inputs
    if (!id || !creditsToDeduct || typeof id !== 'number' || typeof creditsToDeduct !== 'number') {
      throw new Error('Invalid parameters for deductAdminCredits');
    }

    // Validate ranges
    if (id <= 0 || creditsToDeduct <= 0) {
      throw new Error('Credits or adminId out of valid range');
    }
    
    // Get current admin data
    const currentAdmin = await this.getAdmin(id);
    if (!currentAdmin) {
      throw new Error('Admin not found');
    }

    // Check if admin has enough credits
    if (currentAdmin.creditos < creditsToDeduct) {
      throw new Error('Insufficient credits');
    }
    
    // Calculate new credits
    const newCredits = currentAdmin.creditos - creditsToDeduct;
    
    // Update credits
    await db
      .update(admins)
      .set({ creditos: newCredits })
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

  async getOnlineAdmins(): Promise<Admin[]> {
    try {
      // Consideramos usuários online se tiveram sessionToken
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
    // Validate payment data
    if (!payment.adminId || !payment.adminName || !payment.transactionId || !payment.amount || !payment.credits) {
      throw new Error('Missing required payment data');
    }

    // Additional validation for data types and ranges
    if (typeof payment.adminId !== 'number' || payment.adminId <= 0 ||
        typeof payment.amount !== 'number' || payment.amount <= 0 || payment.amount > 10000 ||
        typeof payment.credits !== 'number' || payment.credits <= 0 || payment.credits > 250 ||
        typeof payment.adminName !== 'string' || payment.adminName.length > 50 ||
        typeof payment.transactionId !== 'string' || payment.transactionId.length > 100) {
      throw new Error('Invalid payment data ranges or types');
    }

    // Check for duplicate transactionId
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
    // Validate inputs
    if (!transactionId || !status || typeof transactionId !== 'string' || typeof status !== 'string') {
      throw new Error('Invalid parameters for updatePixPaymentStatus');
    }

    // Sanitize inputs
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
    
    // Verificar se CPF já existe
    const existingCarteira = await this.getCarteiraEstudanteByCpf(carteira.cpf);
    
    if (existingCarteira) {
      throw new Error('Já existe uma carteira de estudante com este CPF');
    }

    // Gerar senha aleatória de 6 dígitos se não fornecida
    const senha = carteira.senha || Math.floor(100000 + Math.random() * 900000).toString();
    
    // Calculate expiration date (45 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 45);
    
    const carteiraData = {
      ...carteira,
      senha,
      expiresAt,
      perfilImagem: carteira.perfilImagem || null
    };
    
    await db.insert(carteiraEstudante).values(carteiraData);
    
    // Buscar o registro criado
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
    
    // Fazer update primeiro
    await db
      .update(carteiraEstudante)
      .set(updateData)
      .where(eq(carteiraEstudante.cpf, cpf));
    
    // Buscar o registro atualizado (compatível com MySQL e PostgreSQL)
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

  // RG Digital methods
  async createRgDigital(rg: InsertRgDigital & { senha: string; foto?: string | null; assinatura?: string | null }): Promise<RgDigital> {
    console.log('Storage - Salvando RG Digital:', JSON.stringify(rg, null, 2));
    
    // Verificar se CPF já existe
    const existingRg = await this.getRgDigitalByCpf(rg.cpf || '');
    
    if (existingRg) {
      throw new Error('Já existe um RG Digital com este CPF');
    }
    
    // Calcular data de expiração: 45 dias a partir de agora
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (45 * 24 * 60 * 60 * 1000)); // 45 dias em millisegundos
    
    await db.insert(rgDigital).values({
      ...rg,
      expiresAt
    });
    
    // Buscar o registro criado
    const [created] = await db
      .select()
      .from(rgDigital)
      .where(eq(rgDigital.cpf, rg.cpf || ""));
        
    console.log('Storage - RG Digital criado:', JSON.stringify(created, null, 2));
    return created;
  }

  async getRgDigitalByCpf(cpf: string): Promise<RgDigital | undefined> {
    const [rg] = await db.select().from(rgDigital).where(eq(rgDigital.cpf, cpf));
    return rg || undefined;
  }

  async getRgsDigitaisByAdmin(adminId: number): Promise<RgDigital[]> {
    const rgs = await db
      .select()
      .from(rgDigital)
      .where(eq(rgDigital.adminId, adminId))
      .orderBy(desc(rgDigital.createdAt));
    
    return rgs;
  }

  async updateRgDigital(cpf: string, updateData: Partial<InsertRgDigital>): Promise<RgDigital> {
    console.log('Storage - Atualizando RG Digital:', { cpf, updateData });
    
    // Fazer update primeiro
    await db
      .update(rgDigital)
      .set(updateData)
      .where(eq(rgDigital.cpf, cpf));
    
    // Buscar o registro atualizado (compatível com MySQL e PostgreSQL)
    const updated = await db
      .select()
      .from(rgDigital)
      .where(eq(rgDigital.cpf, cpf))
      .limit(1);
    
    if (!updated || updated.length === 0) {
      throw new Error('RG Digital não encontrado para atualização');
    }
    
    console.log('Storage - RG Digital atualizado:', JSON.stringify(updated[0], null, 2));
    return updated[0];
  }

  // Função para limpar RGs digitais expirados
  async cleanupExpiredRgs(): Promise<{ deletedCount: number; deletedItems: RgDigital[] }> {
    console.log('🗑️ Storage - Iniciando limpeza de RGs expirados...');
    
    try {
      // Primeiro, buscar os RGs expirados para log
      const expiredRgs = await db
        .select()
        .from(rgDigital)
        .where(sql`${rgDigital.expiresAt} < NOW()`);
      
      if (expiredRgs.length === 0) {
        console.log('✅ Storage - Nenhum RG expirado encontrado');
        return { deletedCount: 0, deletedItems: [] };
      }
      
      console.log(`🗑️ Storage - Encontrados ${expiredRgs.length} RGs expirados:`, 
        expiredRgs.map((rg: RgDigital) => ({ cpf: rg.cpf, nome: rg.nomeCompleto, expiresAt: rg.expiresAt }))
      );
      
      // Deletar os RGs expirados
      const deleteResult = await db
        .delete(rgDigital)
        .where(sql`${rgDigital.expiresAt} < NOW()`)
        .returning();
      
      console.log(`✅ Storage - ${deleteResult.length} RGs expirados removidos com sucesso`);
      
      return {
        deletedCount: deleteResult.length,
        deletedItems: expiredRgs
      };
      
    } catch (error) {
      console.error('❌ Storage - Erro ao limpar RGs expirados:', error);
      throw error;
    }
  }

  // Função para verificar RGs que estão próximos do vencimento (últimos 7 dias)
  async getExpiringRgs(daysBeforeExpiration: number = 7): Promise<RgDigital[]> {
    const expiringRgs = await db
      .select()
      .from(rgDigital)
      .where(sql`${rgDigital.expiresAt} BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL ${sql.raw(daysBeforeExpiration.toString())} DAY)`)
      .orderBy(rgDigital.expiresAt);
    
    return expiringRgs;
  }

  // CNH cleanup methods
  async cleanupExpiredCnhRegistrations(): Promise<{ deletedCount: number; deletedItems: CnhRegistration[] }> {
    console.log('🗑️ Storage - Iniciando limpeza de CNHs expirados...');
    
    try {
      // Primeiro, buscar os CNHs expirados para log
      const expiredCnhs = await db
        .select()
        .from(usuarios)
        .where(sql`${usuarios.expiresAt} < NOW()`);
      
      if (expiredCnhs.length === 0) {
        console.log('✅ Storage - Nenhum CNH expirado encontrado');
        return { deletedCount: 0, deletedItems: [] };
      }
      
      console.log(`🗑️ Storage - Encontrados ${expiredCnhs.length} CNHs expirados:`, 
        expiredCnhs.map((cnh: CnhRegistration) => ({ cpf: cnh.cpf, nome: cnh.nome, expiresAt: cnh.expiresAt }))
      );
      
      // Deletar os CNHs expirados
      const deleteResult = await db
        .delete(usuarios)
        .where(sql`${usuarios.expiresAt} < NOW()`)
        .returning();
      
      console.log(`✅ Storage - ${deleteResult.length} CNHs expirados removidos com sucesso`);
      
      return {
        deletedCount: deleteResult.length,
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
      .where(sql`${usuarios.expiresAt} BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL ${sql.raw(daysBeforeExpiration.toString())} DAY)`)
      .orderBy(usuarios.expiresAt);
    
    return expiringCnhs;
  }

  // Carteira Estudante cleanup methods
  async cleanupExpiredCarteiraEstudante(): Promise<{ deletedCount: number; deletedItems: CarteiraEstudante[] }> {
    console.log('🗑️ Storage - Iniciando limpeza de Carteiras de Estudante expiradas...');
    
    try {
      // Primeiro, buscar as Carteiras expiradas para log
      const expiredCarteiras = await db
        .select()
        .from(carteiraEstudante)
        .where(sql`${carteiraEstudante.expiresAt} < NOW()`);
      
      if (expiredCarteiras.length === 0) {
        console.log('✅ Storage - Nenhuma Carteira de Estudante expirada encontrada');
        return { deletedCount: 0, deletedItems: [] };
      }
      
      console.log(`🗑️ Storage - Encontradas ${expiredCarteiras.length} Carteiras de Estudante expiradas:`, 
        expiredCarteiras.map((carteira: CarteiraEstudante) => ({ cpf: carteira.cpf, nome: carteira.nome, expiresAt: carteira.expiresAt }))
      );
      
      // Deletar as Carteiras expiradas
      const deleteResult = await db
        .delete(carteiraEstudante)
        .where(sql`${carteiraEstudante.expiresAt} < NOW()`)
        .returning();
      
      console.log(`✅ Storage - ${deleteResult.length} Carteiras de Estudante expiradas removidas com sucesso`);
      
      return {
        deletedCount: deleteResult.length,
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
      .where(sql`${carteiraEstudante.expiresAt} BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL ${sql.raw(daysBeforeExpiration.toString())} DAY)`)
      .orderBy(carteiraEstudante.expiresAt);
    
    return expiringCarteiras;
  }
}

export const storage = new DatabaseStorage();

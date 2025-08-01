import { usuarios, admins, noticias, pixPayments, serviceUsage, type CnhRegistration, type InsertCnhRegistration, type Usuario, type Admin, type InsertAdmin, type Noticia, type PixPayment, type InsertPixPayment, type ServiceUsage, type InsertServiceUsage } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, isNotNull } from "drizzle-orm";

export interface IStorage {
  getCnhRegistration(cpf: string): Promise<CnhRegistration | undefined>;
  getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined>;
  createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string }): Promise<CnhRegistration>;
  updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined>;
  getTotalCnhCount(): Promise<number>;
  // Admin methods
  getAdmin(id: number): Promise<Admin | undefined>;
  getAdminByKey(key: string): Promise<Admin | undefined>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined>;
  updateAdminCredits(id: number, creditsToAdd: number): Promise<Admin | undefined>;
  getAllAdmins(): Promise<Admin[]>;
  // CNH methods
  getAllCnhRegistrations(): Promise<CnhRegistration[]>;
  getCnhRegistrationById(id: number): Promise<CnhRegistration | undefined>;
  // Notícias methods
  getRecentNoticias(limit?: number): Promise<Noticia[]>;
  // PIX payments methods
  createPixPayment(payment: InsertPixPayment): Promise<PixPayment>;
  getPixPaymentsByAdmin(adminId: number): Promise<PixPayment[]>;
  updatePixPaymentStatus(transactionId: string, status: string): Promise<PixPayment | undefined>;
  getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined>;
  // Service usage methods
  createServiceUsage(usage: InsertServiceUsage): Promise<ServiceUsage>;
  getServiceUsageHistory(): Promise<ServiceUsage[]>;
  getTopServices(): Promise<any[]>;
  getWeeklyTopServices(): Promise<any[]>;
  getTopRevendedores(): Promise<any[]>;
  // Rankings
  getCnhRanking(): Promise<any[]>;
  // Admin authentication
  getAdminBySessionToken(sessionToken: string): Promise<Admin | undefined>;
  updateAdminSessionToken(id: number, sessionToken: string | null, ipAddress?: string): Promise<Admin | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getCnhRegistration(cpf: string): Promise<CnhRegistration | undefined> {
    const [registration] = await db.select().from(usuarios).where(eq(usuarios.cpf, cpf));
    return registration || undefined;
  }

  async getCnhRegistrationByCpf(cpf: string): Promise<CnhRegistration | undefined> {
    const [registration] = await db.select().from(usuarios).where(eq(usuarios.cpf, cpf));
    return registration || undefined;
  }

  async createCnhRegistration(registration: InsertCnhRegistration & { foto?: string; foto1?: string; foto2?: string; foto3?: string; pai?: string; mae?: string; obs?: string; qrcode?: string; codigo_seguranca?: string; renach?: string }): Promise<CnhRegistration> {
    // Calculate expiration date (45 days from now)
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 45);
    
    const registrationWithExpiration = {
      ...registration,
      dataExpiracao: expirationDate.toISOString().split('T')[0] // Convert to YYYY-MM-DD format
    };
    
    console.log('Creating CNH with expiration date:', registrationWithExpiration.dataExpiracao);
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

  async getCnhRegistrationById(id: number): Promise<CnhRegistration | undefined> {
    console.log('Storage - Getting CNH registration by ID:', id);
    try {
      // Using direct SQL execution for reliability
      const result = await db.execute(`SELECT * FROM usuarios WHERE id = ${id} LIMIT 1`);
      console.log('Storage - SQL query executed, rows count:', result.rows?.length || 0);
      
      if (!result.rows || result.rows.length === 0) {
        console.log('Storage - No registration found for ID:', id);
        return undefined;
      }
      
      const row = result.rows[0] as any;
      console.log('Storage - Found registration:', {
        id: row.id,
        nome: row.nome,
        cpf: row.cpf
      });
      
      // Convert row data to match our schema
      const registration: CnhRegistration = {
        id: row.id,
        cpf: row.cpf,
        nome: row.nome,
        uf: row.uf,
        sexo: row.sexo,
        senha: row.senha,
        categoria: row.categoria,
        dataValidade: row.data_validade,
        dataEmissao: row.data_emissao,
        numeroHabilitacao: row.numero_habilitacao,
        numeroRegistro: row.numero_registro,
        nomePai: row.nome_pai,
        nomeMae: row.nome_mae,
        dataNascimento: row.data_nascimento,
        docIdentidade: row.doc_identidade,
        pai: row.pai,
        mae: row.mae,
        obs: row.obs,
        hab: row.hab,
        codigo_seguranca: row.codigo_seguranca,
        renach: row.renach,
        foto: row.foto,
        qrcode: row.qrcode,
        createdAt: row.created_at,
        createdBy: row.created_by,
        foto1: row.foto1,
        foto2: row.foto2,
        foto3: row.foto3,
        estadoPorExtenso: row.estadoporextenso,
        matrizFinal: row.matrizfinal,
        dataExpiracao: row.data_expiracao
      };
      
      return registration;
    } catch (error) {
      console.error('Storage - Error in getCnhRegistrationById:', error);
      return undefined;
    }
  }

  async updateCnhRegistration(id: number, updates: Partial<CnhRegistration>): Promise<CnhRegistration | undefined> {
    console.log('Storage - Updating CNH registration:', id, updates);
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
    try {
      const result = await db.execute("SELECT COUNT(*) as count FROM usuarios");
      return parseInt(result.rows[0]?.count || '0');
    } catch (error) {
      console.error('Error in getTotalCnhCount:', error);
      return 0;
    }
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
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email));
    
    return admin || undefined;
  }

  async updateAdmin(id: number, updates: Partial<Admin>): Promise<Admin | undefined> {
    console.log('Storage - updating admin:', id, 'with:', updates);
    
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
    
    console.log('Storage - updated admin result:', updated);
    
    return updated || undefined;
  }

  async updateAdminCredits(id: number, creditsToAdd: number): Promise<Admin | undefined> {
    console.log('Storage - adding credits:', creditsToAdd, 'to admin:', id);
    
    // Get current admin data
    const currentAdmin = await this.getAdmin(id);
    if (!currentAdmin) {
      console.log('Admin not found:', id);
      return undefined;
    }
    
    const newCredits = currentAdmin.creditos + creditsToAdd;
    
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
    
    console.log('Storage - credits updated:', { oldCredits: currentAdmin.creditos, newCredits, result: updated });
    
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
    const updateData: any = { status };
    if (status === 'PAID') {
      updateData.paidAt = new Date();
    }

    await db
      .update(pixPayments)
      .set(updateData)
      .where(eq(pixPayments.transactionId, transactionId));

    const [updated] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, transactionId));

    return updated;
  }

  async getPixPaymentByTransactionId(transactionId: string): Promise<PixPayment | undefined> {
    const [payment] = await db
      .select()
      .from(pixPayments)
      .where(eq(pixPayments.transactionId, transactionId));
    return payment;
  }

  // Service usage methods
  async createServiceUsage(usage: InsertServiceUsage): Promise<ServiceUsage> {
    const [created] = await db.insert(serviceUsage).values(usage).returning();
    return created;
  }

  async getServiceUsageHistory(): Promise<any[]> {
    try {
      const result = await db.execute(`
        SELECT 
          s.id,
          s.admin_id as adminId,
          s.service_name as serviceName,
          s.used_at as usedAt,
          a.nome as adminName,
          a.rank as adminRank,
          a.profile_photo as profilePhoto
        FROM service_usage s
        LEFT JOIN admins a ON s.admin_id = a.id
        ORDER BY s.used_at DESC
        LIMIT 50
      `);
      
      return result.rows.map((row: any) => ({
        id: parseInt(row.id),
        adminId: parseInt(row.adminId),
        serviceName: row.serviceName,
        displayName: this.getServiceDisplayName(row.serviceName),
        usedAt: row.usedAt,
        adminName: row.adminName,
        adminRank: row.adminRank,
        profilePhoto: row.profilePhoto
      }));
    } catch (error) {
      console.error('Error in getServiceUsageHistory:', error);
      return [];
    }
  }

  async getTopServices(): Promise<any[]> {
    try {
      const result = await db.execute(`
        SELECT 
          service_name as serviceName,
          COUNT(*) as usageCount,
          ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM service_usage), 2) as percentage
        FROM service_usage 
        GROUP BY service_name 
        ORDER BY usageCount DESC
        LIMIT 10
      `);
      
      const services = result.rows.map((row: any) => ({
        serviceName: row.serviceName,
        displayName: this.getServiceDisplayName(row.serviceName),
        usageCount: parseInt(row.usageCount || 0),
        percentage: parseFloat(row.percentage || 0)
      }));
      
      return services;
    } catch (error) {
      console.error('Error in getTopServices:', error);
      return [];
    }
  }

  private getServiceDisplayName(serviceName: string): string {
    const displayNames: { [key: string]: string } = {
      'cnh_2022': 'CNH 2022',
      'cnh_2024': 'CNH 2024', 
      'cnh_2025': 'CNH 2025',
      'carteira_estudante': 'Carteira de Estudante'
    };
    return displayNames[serviceName] || serviceName;
  }

  async getCnhRanking(): Promise<any[]> {
    try {
      const result = await db.execute(`
        SELECT 
          a.id,
          a.nome,
          a.rank,
          a.profile_photo as profilePhoto,
          COALESCE(COUNT(u.id), 0) as cnhCount
        FROM admins a
        LEFT JOIN usuarios u ON a.id = u.created_by
        GROUP BY a.id, a.nome, a.rank, a.profile_photo
        HAVING COALESCE(COUNT(u.id), 0) > 0
        ORDER BY cnhCount DESC, a.nome ASC
      `);
      
      return result.rows.map((row: any, index: number) => ({
        id: parseInt(row.id),
        nome: row.nome,
        rank: row.rank,
        cnhCount: parseInt(row.cnhCount || 0),
        profilePhoto: row.profilePhoto,
        position: index + 1
      }));
    } catch (error) {
      console.error('Error in getCnhRanking:', error);
      return [];
    }
  }

  async getAdminBySessionToken(sessionToken: string): Promise<Admin | undefined> {
    console.log('🔍 Storage - buscando admin com token:', sessionToken);
    
    const [admin] = await db.select().from(admins).where(eq(admins.sessionToken, sessionToken));
    
    console.log('🔍 Storage - admin encontrado:', admin ? `${admin.nome} (ID: ${admin.id})` : 'Nenhum');
    
    return admin || undefined;
  }

  async updateAdminSessionToken(id: number, sessionToken: string | null, ipAddress?: string): Promise<Admin | undefined> {
    const updateData: any = { 
      sessionToken, 
      lastActive: new Date() 
    };
    
    if (ipAddress) {
      updateData.ipAddress = ipAddress;
    }

    const [updated] = await db.update(admins)
      .set(updateData)
      .where(eq(admins.id, id))
      .returning();
    
    return updated || undefined;
  }

  // Service usage methods implementation
  async createServiceUsage(usage: InsertServiceUsage): Promise<ServiceUsage> {
    const [newUsage] = await db.insert(serviceUsage).values(usage).returning();
    return newUsage;
  }

  async getServiceUsageHistory(): Promise<ServiceUsage[]> {
    return await db.select().from(serviceUsage).orderBy(desc(serviceUsage.usedAt));
  }

  async getWeeklyTopServices(): Promise<any[]> {
    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const result = await db.execute(sql`
        SELECT 
          service_name as serviceName,
          service_type as serviceType,
          COUNT(*) as weeklyCount,
          MAX(used_at) as lastUsed
        FROM service_usage 
        WHERE used_at >= ${oneWeekAgo}
        GROUP BY service_name, service_type
        ORDER BY weeklyCount DESC
        LIMIT 10
      `);

      return result.rows.map((row: any) => ({
        serviceName: row.servicename,
        serviceType: row.servicetype,
        weeklyCount: parseInt(row.weeklycount || 0),
        lastUsed: row.lastused,
        displayName: this.getServiceDisplayName(row.servicename)
      }));
    } catch (error) {
      console.error('Error in getWeeklyTopServices:', error);
      return [];
    }
  }

  async getTopRevendedores(): Promise<any[]> {
    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const result = await db.execute(sql`
        SELECT 
          admin_id as adminId,
          admin_name as adminName,
          COUNT(*) as totalServices,
          COUNT(CASE WHEN used_at >= ${oneWeekAgo} THEN 1 END) as weeklyServices
        FROM service_usage 
        GROUP BY admin_id, admin_name
        ORDER BY weeklyServices DESC, totalServices DESC
        LIMIT 10
      `);

      return result.rows.map((row: any, index: number) => ({
        adminId: parseInt(row.adminid),
        adminName: row.adminname,
        totalServices: parseInt(row.totalservices || 0),
        weeklyServices: parseInt(row.weeklyservices || 0),
        position: index + 1
      }));
    } catch (error) {
      console.error('Error in getTopRevendedores:', error);
      return [];
    }
  }

  async getAllCnhRegistrations(): Promise<CnhRegistration[]> {
    return await db.select().from(usuarios).orderBy(desc(usuarios.createdAt));
  }

  async updateCnhRegistration(id: number, data: Partial<CnhRegistration>): Promise<CnhRegistration | null> {
    try {
      console.log('Storage - Updating CNH registration:', id, data);
      
      // Convert our data format to SQL format
      const sqlData: any = {};
      
      if (data.nome) sqlData.nome = data.nome;
      if (data.cpf) sqlData.cpf = data.cpf;
      if (data.uf) sqlData.uf = data.uf;
      if (data.sexo) sqlData.sexo = data.sexo;
      if (data.categoria) sqlData.categoria = data.categoria;
      if (data.dataValidade) sqlData.data_validade = data.dataValidade;
      if (data.dataEmissao) sqlData.data_emissao = data.dataEmissao;
      if (data.numeroRegistro) sqlData.numero_registro = data.numeroRegistro;
      if (data.dataNascimento) sqlData.data_nascimento = data.dataNascimento;
      if (data.docIdentidade) sqlData.doc_identidade = data.docIdentidade;
      if (data.pai) sqlData.pai = data.pai;
      if (data.mae) sqlData.mae = data.mae;
      if (data.obs) sqlData.obs = data.obs;
      if (data.hab) sqlData.hab = data.hab;
      if (data.codigo_seguranca) sqlData.codigo_seguranca = data.codigo_seguranca;
      if (data.renach) sqlData.renach = data.renach;
      if (data.foto) sqlData.foto = data.foto;
      if (data.qrcode) sqlData.qrcode = data.qrcode;
      if (data.foto1) sqlData.foto1 = data.foto1;
      if (data.foto2) sqlData.foto2 = data.foto2;
      if (data.foto3) sqlData.foto3 = data.foto3;
      
      // Create SET clause
      const setClause = Object.keys(sqlData).map(key => `${key} = '${sqlData[key]}'`).join(', ');
      
      if (setClause) {
        await db.execute(`UPDATE usuarios SET ${setClause} WHERE id = ${id}`);
      }
      
      // Return updated record
      return this.getCnhRegistrationById(id);
    } catch (error) {
      console.error('Storage - Error updating CNH registration:', error);
      return null;
    }
  }
}

export const storage = new DatabaseStorage();

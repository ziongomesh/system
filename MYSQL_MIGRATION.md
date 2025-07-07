# Migração para MySQL - Guia Completo

## Instalação de Dependências para MySQL

```bash
# Adicionar suporte ao MySQL
npm install mysql2 drizzle-orm
```

## Configuração do Schema para MySQL

Edite `shared/schema.ts` para compatibilidade com MySQL:

```typescript
import { mysqlTable, varchar, text, timestamp, int, boolean } from 'drizzle-orm/mysql-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Tabela de usuários (CNH registrations)
export const usuarios = mysqlTable("usuarios", {
  id: int("id").primaryKey().autoincrement(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  nome: varchar("nome", { length: 255 }).notNull(),
  uf: varchar("uf", { length: 2 }).notNull(),
  sexo: varchar("sexo", { length: 1 }).notNull(),
  senha: varchar("senha", { length: 255 }).notNull(),
  categoria: varchar("categoria", { length: 10 }).notNull(),
  dataValidade: varchar("dataValidade", { length: 10 }).notNull(),
  dataEmissao: varchar("dataEmissao", { length: 10 }).notNull(),
  numeroHabilitacao: varchar("numeroHabilitacao", { length: 50 }).notNull(),
  numeroRegistro: varchar("numeroRegistro", { length: 50 }).notNull(),
  nomePai: varchar("nomePai", { length: 255 }).notNull(),
  nomeMae: varchar("nomeMae", { length: 255 }).notNull(),
  dataNascimento: varchar("dataNascimento", { length: 10 }).notNull(),
  docIdentidade: varchar("docIdentidade", { length: 50 }).notNull(),
  pai: varchar("pai", { length: 255 }),
  mae: varchar("mae", { length: 255 }),
  obs: text("obs"),
  hab: varchar("hab", { length: 10 }),
  foto: varchar("foto", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow(),
  foto1: varchar("foto1", { length: 500 }),
  foto2: varchar("foto2", { length: 500 }),
  foto3: varchar("foto3", { length: 500 }),
});

// Tabela de admins
export const admins = mysqlTable("admins", {
  id: int("id").primaryKey().autoincrement(),
  nome: varchar("nome", { length: 255 }).notNull(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  creditos: int("creditos").default(0),
  rank: int("rank").default(1),
  createdAt: timestamp("createdAt").defaultNow(),
});

// Tabela de notícias
export const noticias = mysqlTable("noticias", {
  id: int("id").primaryKey().autoincrement(),
  titulo: varchar("titulo", { length: 500 }).notNull(),
  informacao: text("informacao").notNull(),
  dataPost: timestamp("dataPost").defaultNow(),
});

// Schemas de validação (mantém os mesmos)
export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  createdAt: true,
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
});

export const insertNoticiaSchema = createInsertSchema(noticias).omit({
  id: true,
  dataPost: true,
});

// Tipos (mantém os mesmos)
export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type Usuario = typeof usuarios.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;
export type InsertNoticia = z.infer<typeof insertNoticiaSchema>;
export type Noticia = typeof noticias.$inferSelect;

// Aliases para compatibilidade
export const cnhRegistrations = usuarios;
export const insertCnhRegistrationSchema = insertUsuarioSchema;
export type InsertCnhRegistration = InsertUsuario;
export type CnhRegistration = Usuario;
```

## Configuração do Drizzle para MySQL

Edite `drizzle.config.ts`:

```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'mysql',
  schema: './shared/schema.ts',
  out: './drizzle',
  dbCredentials: {
    host: process.env.DB_HOSTNAME || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'cnh_system',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
});
```

## Configuração da Conexão MySQL

Edite `server/db.ts`:

```typescript
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from "@shared/schema";
import { getDatabaseUrl, validateConfig, logConfig, config } from './config';

// Validate configuration before connecting
const configValidation = validateConfig();
if (!configValidation.valid) {
  console.error('❌ Database configuration errors:');
  configValidation.errors.forEach(error => console.error(`  - ${error}`));
  throw new Error('Invalid database configuration. Please check your environment variables.');
}

// Log configuration (without sensitive data)
logConfig();

// Create MySQL connection
const connection = mysql.createPool({
  host: config.database.hostname,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
  port: config.database.port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const db = drizzle(connection, { schema });
export { connection as pool };
```

## Arquivo .env para MySQL

```env
# Database Configuration
DB_TYPE=mysql
DB_HOSTNAME=localhost
DB_USER=cnh_user
DB_PASSWORD=sua_senha_segura
DB_DATABASE=cnh_system
DB_PORT=3306
DB_SSL=false

# Server Configuration
SERVER_PORT=5000
SERVER_HOST=localhost
NODE_ENV=development
```

## Comandos para Executar

```bash
# 1. Instalar dependências
npm install mysql2

# 2. Gerar migrações
npm run db:push

# 3. Executar o sistema
npm run dev
```

## Script SQL para Criar Tabelas Manualmente (se necessário)

```sql
-- Criar database
CREATE DATABASE cnh_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cnh_system;

-- Tabela usuarios
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cpf VARCHAR(14) NOT NULL UNIQUE,
  nome VARCHAR(255) NOT NULL,
  uf VARCHAR(2) NOT NULL,
  sexo VARCHAR(1) NOT NULL,
  senha VARCHAR(255) NOT NULL,
  categoria VARCHAR(10) NOT NULL,
  dataValidade VARCHAR(10) NOT NULL,
  dataEmissao VARCHAR(10) NOT NULL,
  numeroHabilitacao VARCHAR(50) NOT NULL,
  numeroRegistro VARCHAR(50) NOT NULL,
  nomePai VARCHAR(255) NOT NULL,
  nomeMae VARCHAR(255) NOT NULL,
  dataNascimento VARCHAR(10) NOT NULL,
  docIdentidade VARCHAR(50) NOT NULL,
  pai VARCHAR(255),
  mae VARCHAR(255),
  obs TEXT,
  hab VARCHAR(10),
  foto VARCHAR(500),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  foto1 VARCHAR(500),
  foto2 VARCHAR(500),
  foto3 VARCHAR(500)
);

-- Tabela admins
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  `key` VARCHAR(255) NOT NULL UNIQUE,
  creditos INT DEFAULT 0,
  rank INT DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela noticias
CREATE TABLE noticias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(500) NOT NULL,
  informacao TEXT NOT NULL,
  dataPost TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir admin padrão
INSERT INTO admins (nome, `key`, creditos, rank) VALUES ('Admin', '123456', 1000, 1);

-- Inserir notícia de exemplo
INSERT INTO noticias (titulo, informacao) VALUES 
('Sistema Migrado para MySQL', 'O sistema foi migrado com sucesso para MySQL. Todas as funcionalidades estão operacionais.');
```

## Verificação da Migração

1. Verifique se as tabelas foram criadas:
```sql
SHOW TABLES;
DESCRIBE usuarios;
```

2. Teste a conexão:
```bash
# O sistema deve mostrar:
# 📋 Configuration loaded:
#   Database Type: MYSQL
#   Database: cnh_user@localhost:3306/cnh_system
```

3. Acesse o sistema em http://localhost:5000

## Solução de Problemas

### Erro "Table doesn't exist"
```bash
# Execute:
npm run db:push
```

### Erro de charset
```sql
-- No MySQL:
ALTER DATABASE cnh_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Erro de conexão
- Verifique se o MySQL está rodando no XAMPP
- Confirme as credenciais no arquivo .env
- Teste no phpMyAdmin se consegue acessar o banco
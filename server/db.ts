import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import ws from "ws";
import * as schema from "@shared/schema";
import { getDatabaseUrl, validateConfig, logConfig, config } from './config';

neonConfig.webSocketConstructor = ws;

// Validate configuration before connecting
const configValidation = validateConfig();
if (!configValidation.valid) {
  console.error('❌ Database configuration errors:');
  configValidation.errors.forEach(error => console.error(`  - ${error}`));
  throw new Error('Invalid database configuration. Please check your environment variables.');
}

// Get database URL from configuration
const databaseUrl = getDatabaseUrl();
if (!databaseUrl) {
  throw new Error(
    "Database URL could not be generated. Please check your configuration.",
  );
}

// Log configuration (without sensitive data)
logConfig();

// Create database connection based on type
let db: any;
let pool: any;

// Use PostgreSQL in Replit environment (DATABASE_URL is available)
console.log('🔧 Using PostgreSQL connection in Replit');
console.log('Environment DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('Config database type detected:', config.database.type);

// Only use MySQL if explicitly forced AND no DATABASE_URL is available
const forceMysqlConnection = process.env.DB_TYPE === 'mysql' && !process.env.DATABASE_URL;

if (forceMysqlConnection) {
  // MySQL connection - use direct .env values
  const mysqlConfig: any = {
    host: process.env.DB_HOSTNAME || 'localhost',
    user: process.env.DB_USER || 'ventura',
    password: process.env.DB_PASSWORD || 'Al061176aa!@@',
    database: process.env.DB_DATABASE || 'cnh',
    port: parseInt(process.env.DB_PORT || '3306'),
    connectTimeout: 30000,
    acquireTimeout: 30000,
    timeout: 30000,
  };
  
  // Only add SSL if it's explicitly enabled
  if (config.database.ssl) {
    mysqlConfig.ssl = {};
  }
  
  console.log('🔗 Connecting to MySQL:', {
    host: mysqlConfig.host,
    port: mysqlConfig.port,
    user: mysqlConfig.user,
    database: mysqlConfig.database
  });
  
  pool = mysql.createPool(mysqlConfig);
  db = drizzleMysql(pool, { schema, mode: 'default' });
  
  // Test connection immediately (using IIFE to avoid top-level await)
  (async () => {
    try {
      const connection = await pool.getConnection();
      console.log('✅ MySQL connection test successful');
      connection.release();
    } catch (connectionError) {
      console.error('❌ MySQL connection test failed:', connectionError);
    }
  })();
} else {
  // PostgreSQL connection (padrão)
  pool = new Pool({ connectionString: databaseUrl });
  db = drizzle({ client: pool, schema });
}

export { db, pool };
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

if (config.database.type === 'mysql') {
  // MySQL connection
  const mysqlConfig: any = {
    host: config.database.hostname,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
    port: config.database.port,
  };
  
  // Only add SSL if it's explicitly enabled
  if (config.database.ssl) {
    mysqlConfig.ssl = {};
  }
  
  pool = mysql.createPool(mysqlConfig);
  db = drizzleMysql(pool, { schema, mode: 'default' });
} else {
  // PostgreSQL connection (padrão)
  pool = new Pool({ connectionString: databaseUrl });
  db = drizzle({ client: pool, schema });
}

export { db, pool };
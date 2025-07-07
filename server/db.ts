import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { getDatabaseUrl, validateConfig, logConfig } from './config';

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

export const pool = new Pool({ connectionString: databaseUrl });
export const db = drizzle({ client: pool, schema });
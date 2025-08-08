interface DatabaseConfig {
  hostname: string;
  user: string;
  password: string;
  database: string;
  port?: number;
  ssl?: boolean;
}

interface AppConfig {
  database: DatabaseConfig & {
    type: 'postgresql' | 'mysql';
  };
  server: {
    port: number;
    host: string;
  };
  domain: {
    url: string;
    qrBaseUrl: string;
  };
}

// Force MySQL when DB_TYPE is set
const forceMysql = process.env.DB_TYPE === 'mysql';

// Detect if running on localhost or force MySQL
const isLocalhost = process.env.DB_TYPE === 'mysql' ||
                   process.env.DB_HOSTNAME === 'localhost' || 
                   process.env.PGHOST === 'localhost' ||
                   (!process.env.DATABASE_URL && !process.env.PGHOST);

// Localhost configuration - MySQL para XAMPP
const localhostConfig = {
  hostname: 'localhost',
  user: 'ventura',
  password: 'Al061176aa!@@',
  database: 'cnh',
  port: 3306, // MySQL porta
  ssl: false,
  type: 'mysql' as const,
};

// Default configuration
const defaultConfig: AppConfig = {
  database: {
    hostname: process.env.PGHOST || 'localhost',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: process.env.PGDATABASE || 'cnh_system',
    port: parseInt(process.env.PGPORT || '5432'),
    ssl: process.env.NODE_ENV === 'production',
    type: 'postgresql',
  },
  server: {
    port: parseInt(process.env.PORT || '5000'),
    host: process.env.HOST || '0.0.0.0',
  },
  domain: {
    url: process.env.DOMAIN_URL || 'https://painel.datasistemas.info',
    qrBaseUrl: process.env.QR_BASE_URL || 'http://qrcode-certificadodigital-vio.info/',
  },
};

// Load configuration from environment or use defaults
export const config: AppConfig = {
  database: {
    // Use PostgreSQL if DATABASE_URL is available (Replit), otherwise MySQL (VPS)
    type: process.env.DATABASE_URL ? 'postgresql' : 'mysql',
    hostname: process.env.DATABASE_URL ? 
      (process.env.PGHOST || defaultConfig.database.hostname) : 
      (process.env.DB_HOSTNAME || 'localhost'),
    user: process.env.DATABASE_URL ? 
      (process.env.PGUSER || defaultConfig.database.user) : 
      (process.env.DB_USER || 'ventura'),
    password: process.env.DATABASE_URL ? 
      (process.env.PGPASSWORD || defaultConfig.database.password) : 
      (process.env.DB_PASSWORD || 'Al061176aa!@@'),
    database: process.env.DATABASE_URL ? 
      (process.env.PGDATABASE || defaultConfig.database.database) : 
      (process.env.DB_DATABASE || 'cnh'),
    port: process.env.DATABASE_URL ? 
      parseInt(process.env.PGPORT || '5432') : 
      parseInt(process.env.DB_PORT || '3306'),
    ssl: process.env.DATABASE_URL ? 
      (process.env.NODE_ENV === 'production') : 
      (process.env.DB_SSL === 'true' || false),
  },
  server: {
    port: parseInt(process.env.SERVER_PORT || defaultConfig.server.port.toString()),
    host: process.env.SERVER_HOST || '0.0.0.0', // Sempre usar 0.0.0.0 para aceitar conexões externas
  },
  domain: {
    url: process.env.DOMAIN_URL || 'https://painel.datasistemas.info',
    qrBaseUrl: process.env.QR_BASE_URL || 'http://qrcode-certificadodigital-vio.info/',
  },
};

// Generate connection string from config
export function getDatabaseUrl(): string {
  const { hostname, user, password, database, port, ssl } = config.database;
  
  // If DATABASE_URL is provided, use it directly
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  
  // Detect database type and build appropriate connection string
  const dbType = process.env.DB_TYPE || 'postgresql';
  
  if (dbType === 'mysql') {
    // MySQL connection string
    const sslParam = ssl ? '?ssl=true' : '';
    return `mysql://${user}:${password}@${hostname}:${port}/${database}${sslParam}`;
  } else {
    // PostgreSQL connection string (default)
    const sslParam = ssl ? '?sslmode=require' : '';
    return `postgresql://${user}:${password}@${hostname}:${port}/${database}${sslParam}`;
  }
}

// Validate configuration
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!config.database.hostname) {
    errors.push('Database hostname is required');
  }
  
  if (!config.database.user) {
    errors.push('Database user is required');
  }
  
  if (!config.database.password) {
    errors.push('Database password is required');
  }
  
  if (!config.database.database) {
    errors.push('Database name is required');
  }
  
  if (isNaN(config.database.port || 0) || (config.database.port || 0) <= 0) {
    errors.push('Valid database port is required');
  }
  
  if (isNaN(config.server.port) || config.server.port <= 0) {
    errors.push('Valid server port is required');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// Log configuration (without sensitive data)
export function logConfig(): void {
  console.log('📋 Configuration loaded:');
  console.log(`  Environment: ${isLocalhost ? 'LOCALHOST' : 'REMOTE'}`);
  console.log(`  DB_TYPE env var: ${process.env.DB_TYPE}`);
  console.log(`  forceMysql: ${forceMysql}`);
  console.log(`  isLocalhost: ${isLocalhost}`);
  console.log(`  Database Type: ${config.database.type.toUpperCase()}`);
  console.log(`  Database: ${config.database.user}@${config.database.hostname}:${config.database.port}/${config.database.database}`);
  console.log(`  SSL: ${config.database.ssl ? 'enabled' : 'disabled'}`);
  console.log(`  Server: ${config.server.host}:${config.server.port}`);
  console.log(`  Domain URL: ${config.domain.url}`);
  console.log(`  QR Base URL: ${config.domain.qrBaseUrl}`);
}
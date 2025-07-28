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
  },
  server: {
    port: parseInt(process.env.PORT || '5000'),
    host: process.env.HOST || '0.0.0.0',
  },
  domain: {
    url: process.env.DOMAIN_URL || 'https://localhost',
    qrBaseUrl: process.env.QR_BASE_URL || 'https://localhost',
  },
};

// Load configuration from environment or use defaults
export const config: AppConfig = {
  database: {
    type: (process.env.DB_TYPE as 'postgresql' | 'mysql') || (isLocalhost ? localhostConfig.type : 'postgresql'),
    hostname: process.env.DB_HOSTNAME || (isLocalhost ? localhostConfig.hostname : defaultConfig.database.hostname),
    user: process.env.DB_USER || (isLocalhost ? localhostConfig.user : defaultConfig.database.user),
    password: process.env.DB_PASSWORD || (isLocalhost ? localhostConfig.password : defaultConfig.database.password),
    database: process.env.DB_DATABASE || (isLocalhost ? localhostConfig.database : defaultConfig.database.database),
    port: parseInt(process.env.DB_PORT || (isLocalhost ? localhostConfig.port.toString() : (process.env.DB_TYPE === 'mysql' ? '3306' : defaultConfig.database.port.toString()))),
    ssl: process.env.DB_SSL === 'true' || (isLocalhost ? localhostConfig.ssl : defaultConfig.database.ssl),
  },
  server: {
    port: parseInt(process.env.SERVER_PORT || defaultConfig.server.port.toString()),
    host: process.env.SERVER_HOST || (isLocalhost ? '127.0.0.1' : defaultConfig.server.host),
  },
  domain: {
    url: process.env.DOMAIN_URL || (isLocalhost ? 'http://127.0.0.1:5000' : defaultConfig.domain.url),
    qrBaseUrl: process.env.QR_BASE_URL || (isLocalhost ? 'https://localhost' : defaultConfig.domain.qrBaseUrl),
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
  
  if (isNaN(config.database.port) || config.database.port <= 0) {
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
  console.log(`  Database Type: ${config.database.type.toUpperCase()}`);
  console.log(`  Database: ${config.database.user}@${config.database.hostname}:${config.database.port}/${config.database.database}`);
  console.log(`  SSL: ${config.database.ssl ? 'enabled' : 'disabled'}`);
  console.log(`  Server: ${config.server.host}:${config.server.port}`);
}
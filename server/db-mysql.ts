import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import * as schema from "@shared/schema";

// Configuração MySQL
const mysqlConfig = {
  host: process.env.DB_HOSTNAME || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'cnh_system',
  port: parseInt(process.env.DB_PORT || '3306'),
  ssl: false
};

console.log('📋 MySQL Configuration:', {
  host: mysqlConfig.host,
  user: mysqlConfig.user,
  database: mysqlConfig.database,
  port: mysqlConfig.port
});

// Criar conexão MySQL
export const mysqlConnection = mysql.createConnection(mysqlConfig);

// Criar instância do Drizzle para MySQL
export const mysqlDb = drizzle(mysqlConnection, { schema, mode: 'default' });

// Função para inicializar conexão MySQL
export async function initMySQLConnection() {
  try {
    await mysqlConnection.connect();
    console.log('✅ MySQL connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MySQL connection failed:', error);
    return false;
  }
}
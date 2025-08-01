import bcrypt from 'bcrypt';
import crypto from 'crypto';

// Hash password with bcrypt
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// Generate session token
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Validate password requirements (letters, numbers and special characters)
export function validatePassword(password: string): { valid: boolean; message: string } {
  if (password.length < 8) {
    return { valid: false, message: "Senha deve ter pelo menos 8 caracteres" };
  }
  
  if (!/(?=.*[a-zA-Z])/.test(password)) {
    return { valid: false, message: "Senha deve conter pelo menos uma letra" };
  }
  
  if (!/(?=.*[0-9])/.test(password)) {
    return { valid: false, message: "Senha deve conter pelo menos um número" };
  }
  
  if (!/(?=.*[!@#$%^&*])/.test(password)) {
    return { valid: false, message: "Senha deve conter pelo menos um caractere especial (!@#$%^&*)" };
  }
  
  return { valid: true, message: "Senha válida" };
}

// Generate random key for admin
export function generateRandomKey(): string {
  return Math.floor(Math.random() * 900000000 + 100000000).toString(); // 9 digit number
}
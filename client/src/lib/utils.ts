import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ========================================
// AUTOMAÇÕES CNH - GERADORES AUTOMÁTICOS
// ========================================

// Converter nome completo para formato MRZ (Machine Readable Zone)
export function generateMRZ(fullName: string): string {
  if (!fullName || fullName.trim() === '') return '';
  
  // Remove acentos e caracteres especiais, converte para maiúscula
  const cleanName = fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .trim();
  
  // Separa por espaços e junta com << (formato MRZ)
  const nameParts = cleanName.split(/\s+/).filter(part => part.length > 0);
  const mrzName = nameParts.join('<<');
  
  // Adiciona padding final com < se necessário (formato padrão MRZ)
  return mrzName + '<'.repeat(Math.max(0, 4 - (mrzName.length % 4)));
}

// Mapear UF para estado por extenso
export function getStateFullName(uf: string): string {
  const stateMap: { [key: string]: string } = {
    'AC': 'ACRE',
    'AL': 'ALAGOAS', 
    'AP': 'AMAPÁ',
    'AM': 'AMAZONAS',
    'BA': 'BAHIA',
    'CE': 'CEARÁ',
    'DF': 'DISTRITO FEDERAL',
    'ES': 'ESPÍRITO SANTO',
    'GO': 'GOIÁS',
    'MA': 'MARANHÃO',
    'MT': 'MATO GROSSO',
    'MS': 'MATO GROSSO DO SUL',
    'MG': 'MINAS GERAIS',
    'PA': 'PARÁ',
    'PB': 'PARAÍBA',
    'PR': 'PARANÁ',
    'PE': 'PERNAMBUCO',
    'PI': 'PIAUÍ',
    'RJ': 'RIO DE JANEIRO',
    'RN': 'RIO GRANDE DO NORTE',
    'RS': 'RIO GRANDE DO SUL',
    'RO': 'RONDÔNIA',
    'RR': 'RORAIMA',
    'SC': 'SANTA CATARINA',
    'SP': 'SÃO PAULO',
    'SE': 'SERGIPE',
    'TO': 'TOCANTINS'
  };
  
  return stateMap[uf] || '';
}

// Gerar número aleatório do espelho da CNH (9 dígitos)
export function generateEspelhoNumber(): string {
  // Formato: 123456789 (9 dígitos)
  return Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
}

// Gerar RENACH com UF + números aleatórios
export function generateRenach(uf: string): string {
  if (!uf) return '';
  
  // Formato: UF + 9 dígitos (ex: RJ123456789)
  const numbers = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return `${uf}${numbers}`;
}

// Gerar registro da CNH (11 dígitos)
export function generateRegistroCNH(): string {
  // Formato: 12345678901 (11 dígitos)
  return Array.from({ length: 11 }, () => Math.floor(Math.random() * 10)).join('');
}

// Gerar código de segurança (11 dígitos apenas números)
export function generateCodigoSeguranca(): string {
  // Formato: 12345678901 (11 dígitos apenas números)
  return Array.from({ length: 11 }, () => Math.floor(Math.random() * 10)).join('');
}

// Gerar senha aleatória de 8 dígitos
export function generateRandomPassword(): string {
  // Formato: 12345678 (8 dígitos)
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
}

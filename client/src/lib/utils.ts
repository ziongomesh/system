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
  
  // Formato correto: FELIPE<<DA<<SILVA<<<<
  // Entre nomes: << (duplo)
  // Final: <<<< (quádruplo)
  const mrzName = nameParts.join('<<');
  
  // Adiciona padding final com 4 chevrons <<<<
  return mrzName + '<<<<';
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

// Gerar registro da CNH (11 dígitos sempre iniciando com 0)
export function generateRegistroCNH(): string {
  // Formato: 01234567890 (11 dígitos sempre começando com 0)
  const remainingDigits = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
  return `0${remainingDigits}`;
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

// Mapear UF para cidade principal e formato de RG
export function getCityByState(uf: string): string {
  const cityMap: { [key: string]: string } = {
    'AC': 'RIO BRANCO, AC',
    'AL': 'MACEIÓ, AL',
    'AP': 'MACAPÁ, AP',
    'AM': 'MANAUS, AM',
    'BA': 'SALVADOR, BA',
    'CE': 'FORTALEZA, CE',
    'DF': 'BRASÍLIA, DF',
    'ES': 'VITÓRIA, ES',
    'GO': 'GOIÂNIA, GO',
    'MA': 'SÃO LUÍS, MA',
    'MT': 'CUIABÁ, MT',
    'MS': 'CAMPO GRANDE, MS',
    'MG': 'BELO HORIZONTE, MG',
    'PA': 'BELÉM, PA',
    'PB': 'JOÃO PESSOA, PB',
    'PR': 'CURITIBA, PR',
    'PE': 'RECIFE, PE',
    'PI': 'TERESINA, PI',
    'RJ': 'RIO DE JANEIRO, RJ',
    'RN': 'NATAL, RN',
    'RS': 'PORTO ALEGRE, RS',
    'RO': 'PORTO VELHO, RO',
    'RR': 'BOA VISTA, RR',
    'SC': 'FLORIANÓPOLIS, SC',
    'SP': 'SÃO PAULO, SP',
    'SE': 'ARACAJU, SE',
    'TO': 'PALMAS, TO'
  };
  
  return cityMap[uf] || '';
}

// Gerar RG por estado com formato específico
export function generateRGByState(uf: string): string {
  const rgFormats: { [key: string]: () => string } = {
    'SP': () => {
      // SP: XX.XXX.XXX-X SSP/SP
      const numbers = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
      const digit = Math.floor(Math.random() * 10);
      return `${numbers.slice(0,2)}.${numbers.slice(2,5)}.${numbers.slice(5,8)}-${digit} SSP/SP`;
    },
    'RJ': () => {
      // RJ: XXXXXXX-X DETRAN/RJ (Rio de Janeiro usa DETRAN)
      const numbers = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join('');
      const digit = Math.floor(Math.random() * 10);
      return `${numbers}-${digit} DETRAN/RJ`;
    },
    'MG': () => {
      // MG: XX.XXX.XXX SSP/MG
      const numbers = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
      return `${numbers.slice(0,2)}.${numbers.slice(2,5)}.${numbers.slice(5,8)} SSP/MG`;
    },
    'RS': () => {
      // RS: XXXXXXXXXX SSP/RS
      const numbers = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
      return `${numbers} SSP/RS`;
    },
    'PR': () => {
      // PR: XX.XXX.XXX-X SSP/PR
      const numbers = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
      const digit = Math.floor(Math.random() * 10);
      return `${numbers.slice(0,2)}.${numbers.slice(2,5)}.${numbers.slice(5,8)}-${digit} SSP/PR`;
    },
    'BA': () => {
      // BA: XXXXXX-XX SSP/BA
      const numbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
      const digits = Array.from({ length: 2 }, () => Math.floor(Math.random() * 10)).join('');
      return `${numbers}-${digits} SSP/BA`;
    },
    'PE': () => {
      // PE: XXXXXXXX SSP/PE
      const numbers = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
      return `${numbers} SSP/PE`;
    }
  };
  
  // Se o estado tem formato específico, usa; senão usa formato genérico com SSP/UF
  if (rgFormats[uf]) {
    return rgFormats[uf]();
  } else {
    // Formato genérico: XXXXXXXX SSP/UF
    const numbers = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
    return `${numbers} SSP/${uf}`;
  }
}

// Função removida para evitar duplicação - já existe no final do arquivo

// Função para gerar datas automáticas para pessoas com 50+ anos
export function generateDatesFor50Plus() {
  // 1ª habilitação: qualquer dia/mês entre 2008-2015
  const firstLicenseYear = Math.floor(Math.random() * (2015 - 2008 + 1)) + 2008;
  const firstLicenseMonth = Math.floor(Math.random() * 12) + 1;
  const firstLicenseDay = Math.floor(Math.random() * 28) + 1;
  const firstLicenseDate = `${firstLicenseDay.toString().padStart(2, '0')}/${firstLicenseMonth.toString().padStart(2, '0')}/${firstLicenseYear}`;
  
  // Emissão: dia 12, mês 04, ano 2023
  const emissionDate = "12/04/2023";
  
  // Validade: dia 13, mês 04, ano 2028 (5 anos após emissão)
  const validityDate = "13/04/2028";
  
  return {
    hab: firstLicenseDate,
    dataEmissao: emissionDate,
    dataValidade: validityDate
  };
}

// Função para gerar datas para pessoas jovens (menos de 50 anos) - 10 anos de validade
export function generateDatesForYoung() {
  // 1ª habilitação: qualquer dia/mês entre 2023-2033
  const firstLicenseYear = Math.floor(Math.random() * (2033 - 2023 + 1)) + 2023;
  const firstLicenseMonth = Math.floor(Math.random() * 12) + 1;
  const firstLicenseDay = Math.floor(Math.random() * 28) + 1;
  const firstLicenseDate = `${firstLicenseDay.toString().padStart(2, '0')}/${firstLicenseMonth.toString().padStart(2, '0')}/${firstLicenseYear}`;
  
  // Emissão: dia 12, mês 04, ano 2023
  const emissionDate = "12/04/2023";
  
  // Validade: dia 13, mês 04, ano 2033 (10 anos após emissão)
  const validityDate = "13/04/2033";
  
  return {
    hab: firstLicenseDate,
    dataEmissao: emissionDate,
    dataValidade: validityDate
  };
}

// Função para verificar se uma pessoa é idosa baseado no penúltimo dígito do CPF ou na idade
export function checkIfElderly(cpf: string, birthDate?: string): boolean {
  try {
    // Primeiro tenta verificar pela data de nascimento se fornecida
    if (birthDate) {
      const age = calculateAgeFromBirthDate(birthDate);
      if (age !== null) {
        return age >= 50; // Considera idoso se tem 50+ anos
      }
    }
    
    // Se não conseguiu pela idade, tenta pelo CPF
    const cleanCpf = cpf.replace(/[^\d]/g, '');
    if (cleanCpf.length !== 11) return false;
    
    // Pega o penúltimo dígito (posição 9, índice 8)
    const penultimateDigit = parseInt(cleanCpf[8]);
    
    // Se for 7 ou menos = idoso, se for 8 ou 9 = jovem
    return penultimateDigit <= 7;
  } catch (error) {
    return false;
  }
}

// Função para calcular idade a partir da data de nascimento
export function calculateAgeFromBirthDate(birthDateString: string): number | null {
  try {
    // Extrair apenas a data da string "DD/MM/YYYY, CIDADE, ESTADO" ou "DD/MM/YYYY"
    const datePart = birthDateString.split(',')[0]?.trim();
    if (!datePart) return null;
    
    const [day, month, year] = datePart.split('/');
    const birthYear = parseInt(year);
    const birthMonth = parseInt(month);
    const birthDay = parseInt(day);
    
    if (isNaN(birthYear) || isNaN(birthMonth) || isNaN(birthDay)) return null;
    
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // getMonth() returns 0-11
    const currentDay = today.getDate();
    
    let age = currentYear - birthYear;
    
    // Ajusta a idade se ainda não fez aniversário este ano
    if (currentMonth < birthMonth || (currentMonth === birthMonth && currentDay < birthDay)) {
      age--;
    }
    
    return age;
  } catch (error) {
    return null;
  }
}

// Função para verificar se uma pessoa tem 76+ anos baseado na data de nascimento
export function checkIfOver76(birthDateString: string): boolean {
  try {
    // Extrair apenas a data da string "DD/MM/YYYY, CIDADE, ESTADO"
    const datePart = birthDateString.split(',')[0]?.trim();
    if (!datePart) return false;
    
    const [day, month, year] = datePart.split('/');
    const birthYear = parseInt(year);
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;
    
    return age >= 76;
  } catch (error) {
    return false;
  }
}

// Função para verificar se uma pessoa tem 50+ anos baseado na data de nascimento (mantida para compatibilidade)
export function checkIfOver50(birthDateString: string): boolean {
  try {
    // Extrair apenas a data da string "DD/MM/YYYY, CIDADE, ESTADO"
    const datePart = birthDateString.split(',')[0]?.trim();
    if (!datePart) return false;
    
    const [day, month, year] = datePart.split('/');
    const birthYear = parseInt(year);
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;
    
    return age >= 50;
  } catch (error) {
    return false;
  }
}

import { createCanvas, loadImage, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// Registrar fonte personalizada
try {
  const fontPath = path.join(process.cwd(), 'attached_assets', 'courier_1753744605484.ttf');
  if (fs.existsSync(fontPath)) {
    registerFont(fontPath, { family: 'CourierCustom' });
  }
} catch (error) {
  console.log('Fonte personalizada não encontrada, usando padrão');
}

interface CnhData {
  nome: string;
  cpf: string;
  dataNascimento: string;
  uf: string;
  sexo: string;
  categoria: string;
  numeroRegistro: string;
  dataEmissao: string;
  dataValidade: string;
  docIdentidade: string;
  codigo_seguranca: string;
  renach: string;
  pai: string;
  mae: string;
  obs: string;
  cidadeEstado?: string; // Campo cidade/estado da CNH
}

export async function generateMatrizes(data: CnhData, cpfClean: string): Promise<{
  matriz1Path: string;
  matriz2Path: string; 
  matriz3Path: string;
}> {
  try {
    console.log('🎨 Gerando matrizes CNH para CPF:', cpfClean);

    // Gerar Matriz 1 (Frente)
    const matriz1Path = await generateMatriz1(data, cpfClean);
    
    // Gerar Matriz 2 (Meio)  
    const matriz2Path = await generateMatriz2(data, cpfClean);
    
    // Gerar Matriz 3 (Verso)
    const matriz3Path = await generateMatriz3(data, cpfClean);

    console.log('✅ Todas as matrizes geradas com sucesso');
    
    return {
      matriz1Path,
      matriz2Path,
      matriz3Path
    };
  } catch (error) {
    console.error('❌ Erro ao gerar matrizes:', error);
    throw error;
  }
}

// Matriz 1 - Frente da CNH
async function generateMatriz1(data: CnhData, cpfClean: string): Promise<string> {
  const canvas = createCanvas(1011, 740);
  const ctx = canvas.getContext('2d');
  
  // Carregar base limpa1.png
  const limpa1Path = path.join(process.cwd(), 'public', 'bases', 'limpa1.png');
  if (fs.existsSync(limpa1Path)) {
    const limpa1 = await loadImage(limpa1Path);
    ctx.drawImage(limpa1, 0, 0, 1011, 740);
  } else {
    // Fallback - fundo base da CNH
    ctx.fillStyle = '#E8F4FD';
    ctx.fillRect(0, 0, 1011, 740);
  }
  
  // Configurar fonte igual ao preview
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  ctx.textAlign = 'left';
  
  // Cabeçalho
  ctx.font = 'bold 28px CourierCustom, "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CARTEIRA NACIONAL DE HABILITAÇÃO', 505, 50);
  
  ctx.font = '20px CourierCustom, "Courier New", monospace';
  ctx.fillText('REPÚBLICA FEDERATIVA DO BRASIL', 505, 80);
  
  // Dados principais
  ctx.font = '18px CourierCustom, "Courier New", monospace';
  ctx.textAlign = 'left';
  
  let yPos = 150;
  const lineHeight = 35;
  
  const fields = [
    `NOME: ${data.nome}`,
    `CPF: ${formatCpf(data.cpf)}`,
    `DATA NASCIMENTO: ${formatDate(data.dataNascimento)}`,
    `UF: ${data.uf}  SEXO: ${data.sexo}`,
    `CATEGORIA: ${data.categoria}`,
    `Nº REGISTRO: ${data.numeroRegistro}`,
    `DATA EMISSÃO: ${formatDate(data.dataEmissao)}`,
    `DATA VALIDADE: ${formatDate(data.dataValidade)}`,
    `DOC. IDENTIDADE: ${data.docIdentidade}`,
  ];
  
  for (const field of fields) {
    ctx.fillText(field, 50, yPos);
    yPos += lineHeight;
  }
  
  // Salvar arquivo (sem rotação - igual ao preview)
  const outputPath = `uploads/${cpfClean}img1.png`;
  const buffer = canvas.toBuffer('image/png');
  
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 1 (Frente) gerada:', outputPath);
  return outputPath;
}

// Matriz 2 - Meio da CNH  
async function generateMatriz2(data: CnhData, cpfClean: string): Promise<string> {
  const canvas = createCanvas(1011, 740);
  const ctx = canvas.getContext('2d');
  
  // Carregar base limpa2.png
  const limpa2Path = path.join(process.cwd(), 'public', 'bases', 'limpa2.png');
  if (fs.existsSync(limpa2Path)) {
    const limpa2 = await loadImage(limpa2Path);
    ctx.drawImage(limpa2, 0, 0, 1011, 740);
  } else {
    // Fallback - fundo base da CNH
    ctx.fillStyle = '#E8F4FD';
    ctx.fillRect(0, 0, 1011, 740);
  }
  
  // Configurar fonte igual ao preview
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  // Código de segurança e RENACH nas coordenadas específicas
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.fillText(data.renach || '', 780, 600);
  
  // Observações na posição específica (x=185, y=360) - do input "observacoes"
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  const observacoes = (data as any).observacoes || data.obs || '';
  console.log('🔍 Observações para matriz 2:', observacoes);
  ctx.fillText(observacoes, 185, 360);
  
  // Cidade/Estado da CNH na posição específica (x=185, y=580) - do input "cidadeEstado" 
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  
  // Debug: verificar todos os campos disponíveis
  console.log('🔍 DEBUG - Todos os dados recebidos:', JSON.stringify(data, null, 2));
  
  const cidadeEstado = data.cidadeEstado || (data as any).localEmissao || 
                      (data.uf === 'PB' ? 'JOÃO PESSOA, PB' : 
                       data.uf === 'SP' ? 'SÃO PAULO, SP' :
                       data.uf === 'RJ' ? 'RIO DE JANEIRO, RJ' :
                       data.uf === 'MG' ? 'BELO HORIZONTE, MG' :
                       `CAPITAL, ${data.uf || 'XX'}`);
  console.log('🔍 Matriz - Cidade/Estado FINAL para matriz 2:', cidadeEstado);
  console.log('🔍 Matriz - Posição: x=185, y=580');
  
  if (cidadeEstado && cidadeEstado.trim()) {
    ctx.fillText(cidadeEstado, 185, 580);
    console.log('✅ Matriz - Texto LOCAL inserido na matriz 2');
  } else {
    console.log('❌ Matriz - Cidade/Estado vazio, não inserindo texto');
  }
  
  // Salvar arquivo (sem rotação - igual ao preview)
  const outputPath = `uploads/${cpfClean}img2.png`;
  const buffer = canvas.toBuffer('image/png');
  
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 2 (Meio) gerada:', outputPath);
  return outputPath;
}

// Matriz 3 - Verso da CNH
async function generateMatriz3(data: CnhData, cpfClean: string): Promise<string> {
  const canvas = createCanvas(1011, 740);
  const ctx = canvas.getContext('2d');
  
  // Fundo base
  ctx.fillStyle = '#E8F4FD';
  ctx.fillRect(0, 0, 1011, 740);
  
  // Configurar fonte igual às outras matrizes (1 e 2)
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  // Informações do verso
  let yPos = 100;
  const lineHeight = 35;
  
  const fields = [
    'VERSO DA CARTEIRA NACIONAL DE HABILITAÇÃO',
    '',
    `VÁLIDA ATÉ: ${formatDate(data.dataValidade)}`,
    `CATEGORIA: ${data.categoria}`,
    '',
    'INFORMAÇÕES COMPLEMENTARES:',
    `• ${data.obs || 'Nenhuma observação especial'}`,
    '',
    'CÓDIGO DE BARRAS E INFORMAÇÕES DE SEGURANÇA',
    `CPF: ${formatCpf(data.cpf)}`,
    `REGISTRO: ${data.numeroRegistro}`,
  ];
  
  for (const field of fields) {
    if (field.startsWith('VERSO DA CARTEIRA')) {
      ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
    } else if (field.startsWith('INFORMAÇÕES COMPLEMENTARES')) {
      ctx.font = 'bold 16px CourierCustom, "Courier New", monospace';
    } else {
      ctx.font = '16px CourierCustom, "Courier New", monospace';
    }
    
    ctx.fillText(field, 50, yPos);
    yPos += lineHeight;
  }
  
  // Salvar arquivo (sem rotação - igual ao preview)
  const outputPath = `uploads/${cpfClean}img3.png`;
  const buffer = canvas.toBuffer('image/png');
  
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 3 (Verso) gerada:', outputPath);
  return outputPath;
}

function formatCpf(cpf: string): string {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  
  if (dateStr.includes('/')) return dateStr;
  
  if (dateStr.includes('-')) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  
  return dateStr;
}
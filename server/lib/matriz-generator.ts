import { createCanvas, loadImage, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// Função para registrar fonte personalizada dinamicamente
function registerCustomFont(fontName: string = 'custom'): string {
  const fontMap: Record<string, { file: string; family: string }> = {
    'alinea-incise': { file: 'alinea-incise.ttf', family: 'AlineaIncise' },
    'courier-view': { file: 'courier-view.ttf', family: 'CourierView' },
    'asul': { file: 'asul.ttf', family: 'Asul' },
    'shorelines-script': { file: 'shorelines-script-bold.otf', family: 'ShorelinesScript' },
    'custom': { file: 'custom.ttf', family: 'CustomFont' }
  };

  const selectedFont = fontMap[fontName] || fontMap['custom'];
  
  try {
    const fontPath = path.join(process.cwd(), 'public', 'fonts', selectedFont.file);
    if (fs.existsSync(fontPath)) {
      registerFont(fontPath, { family: selectedFont.family });
      console.log(`✓ Fonte ${selectedFont.family} carregada:`, fontPath);
      return selectedFont.family;
    } else {
      console.log(`⚠️ Fonte ${selectedFont.file} não encontrada, usando fonte padrão`);
      return 'Arial, sans-serif';
    }
  } catch (error) {
    console.log(`❌ Erro ao carregar fonte ${selectedFont.family}:`, error);
    return 'Arial, sans-serif';
  }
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
  fontePersonalizada?: string;
}

export async function generateMatrizes(data: CnhData, cpfClean: string): Promise<{
  matriz1Path: string;
  matriz2Path: string; 
  matriz3Path: string;
}> {
  try {
    console.log('🎨 Gerando matrizes CNH para CPF:', cpfClean);
    
    // Registrar fonte selecionada
    const fontFamily = registerCustomFont(data.fontePersonalizada);
    console.log(`📝 Usando fonte: ${fontFamily}`);

    // Gerar Matriz 1 (Frente)
    const matriz1Path = await generateMatriz1(data, cpfClean, fontFamily);
    
    // Gerar Matriz 2 (Meio)  
    const matriz2Path = await generateMatriz2(data, cpfClean, fontFamily);
    
    // Gerar Matriz 3 (Verso)
    const matriz3Path = await generateMatriz3(data, cpfClean, fontFamily);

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
async function generateMatriz1(data: CnhData, cpfClean: string, fontFamily: string): Promise<string> {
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
  
  // Configurar fonte personalizada
  ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  // Cabeçalho
  ctx.font = `bold 28px ${fontFamily}, "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('CARTEIRA NACIONAL DE HABILITAÇÃO', 505, 50);
  
  ctx.font = `20px ${fontFamily}, "Courier New", monospace`;
  ctx.fillText('REPÚBLICA FEDERATIVA DO BRASIL', 505, 80);
  
  // Dados principais
  ctx.font = `18px ${fontFamily}, "Courier New", monospace`;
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
async function generateMatriz2(data: CnhData, cpfClean: string, fontFamily: string): Promise<string> {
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
  
  // Configurar fonte personalizada
  ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  // Código de segurança e RENACH nas coordenadas específicas
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.fillText(data.renach || '', 780, 600);
  
  // Observações na posição específica (x=185, y=360) - do input "observacoes"
  ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
  const observacoes = (data as any).observacoes || data.obs || '';
  console.log('🔍 Observações para matriz 2:', observacoes);
  ctx.fillText(observacoes, 185, 360);
  
  // ========== CAMPO LOCAL PERMANENTE BACKEND MATRIZ ==========
  // Cidade/Estado da CNH na posição específica (x=185, y=580) - do input "cidadeEstado" 
  ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
  
  const cidadeEstadoMatriz = data.cidadeEstado || (data as any).localEmissao || (data as any).local || '';
  console.log('🔍 Matriz Backend - cidadeEstado:', cidadeEstadoMatriz);
  
  if (cidadeEstadoMatriz && cidadeEstadoMatriz.trim() !== '') {
    ctx.fillText(cidadeEstadoMatriz, 185, 580);
    console.log('✅ Matriz - Texto LOCAL inserido na matriz 2');
  } else {
    console.log('❌ Matriz - Cidade/Estado vazio, não inserindo texto');
  }
  // ========== FIM CAMPO LOCAL BACKEND MATRIZ ==========
  
  // Salvar arquivo (sem rotação - igual ao preview)
  const outputPath = `uploads/${cpfClean}img2.png`;
  const buffer = canvas.toBuffer('image/png');
  
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 2 (Meio) gerada:', outputPath);
  return outputPath;
}

// Matriz 3 - Verso da CNH
async function generateMatriz3(data: CnhData, cpfClean: string, fontFamily: string): Promise<string> {
  const canvas = createCanvas(1011, 740);
  const ctx = canvas.getContext('2d');
  
  // Fundo base
  ctx.fillStyle = '#E8F4FD';
  ctx.fillRect(0, 0, 1011, 740);
  
  // Configurar fonte personalizada igual às outras matrizes (1 e 2)
  ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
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
      ctx.font = `bold 20px ${fontFamily}, "Courier New", monospace`;
    } else if (field.startsWith('INFORMAÇÕES COMPLEMENTARES')) {
      ctx.font = `bold 16px ${fontFamily}, "Courier New", monospace`;
    } else {
      ctx.font = `16px ${fontFamily}, "Courier New", monospace`;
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
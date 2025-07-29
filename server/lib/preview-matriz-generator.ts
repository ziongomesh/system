import { createCanvas, loadImage, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';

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
  hab: string;
}

// Configurações iguais ao preview do formulário
const CNH_CONFIG = {
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    nascimento: { x: 470, y: 290, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    data_validade: { x: 650, y: 350, font: 'bold 20px CourierCustom, "Courier New", monospace', color: 'red' },
    rg: { x: 470, y: 410, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    cpf: { x: 470, y: 470, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    registro: { x: 680, y: 470, font: 'bold 20px CourierCustom, "Courier New", monospace', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px CourierCustom, "Courier New", monospace', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px CourierCustom, "Courier New", monospace', color: '#000000' },
  }
};

// Helper para formatar datas
function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.includes('/')) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

// Gerar Matriz 1 (Frente) - Igual ao preview
export async function generateMatriz1Preview(data: CnhData): Promise<string> {
  const canvas = createCanvas(CNH_CONFIG.width, CNH_CONFIG.height);
  const ctx = canvas.getContext('2d');
  
  // Carregar base limpa1.png
  const limpa1Path = path.join(process.cwd(), 'public', 'bases', 'limpa1.png');
  if (fs.existsSync(limpa1Path)) {
    const limpa1 = await loadImage(limpa1Path);
    ctx.drawImage(limpa1, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
  }
  
  // Configurar fonte e estilo
  ctx.textAlign = 'left';
  
  // Nome
  ctx.font = CNH_CONFIG.fields.nome.font;
  ctx.fillStyle = CNH_CONFIG.fields.nome.color;
  ctx.fillText(data.nome || '', CNH_CONFIG.fields.nome.x, CNH_CONFIG.fields.nome.y);
  
  // Data de nascimento
  ctx.font = CNH_CONFIG.fields.nascimento.font;
  ctx.fillStyle = CNH_CONFIG.fields.nascimento.color;
  ctx.fillText(formatDateToBrazilian(data.dataNascimento) || '', CNH_CONFIG.fields.nascimento.x, CNH_CONFIG.fields.nascimento.y);
  
  // Primeira habilitação
  ctx.font = CNH_CONFIG.fields.primeiraHab.font;
  ctx.fillStyle = CNH_CONFIG.fields.primeiraHab.color;
  ctx.fillText(formatDateToBrazilian(data.hab) || '', CNH_CONFIG.fields.primeiraHab.x, CNH_CONFIG.fields.primeiraHab.y);
  
  // Data de emissão
  ctx.font = CNH_CONFIG.fields.data_emissao.font;
  ctx.fillStyle = CNH_CONFIG.fields.data_emissao.color;
  ctx.fillText(formatDateToBrazilian(data.dataEmissao) || '', CNH_CONFIG.fields.data_emissao.x, CNH_CONFIG.fields.data_emissao.y);
  
  // Data de validade (vermelho)
  ctx.font = CNH_CONFIG.fields.data_validade.font;
  ctx.fillStyle = CNH_CONFIG.fields.data_validade.color;
  ctx.fillText(formatDateToBrazilian(data.dataValidade) || '', CNH_CONFIG.fields.data_validade.x, CNH_CONFIG.fields.data_validade.y);
  
  // RG/Doc identidade
  ctx.font = CNH_CONFIG.fields.rg.font;
  ctx.fillStyle = CNH_CONFIG.fields.rg.color;
  ctx.fillText(data.docIdentidade || '', CNH_CONFIG.fields.rg.x, CNH_CONFIG.fields.rg.y);
  
  // CPF
  ctx.font = CNH_CONFIG.fields.cpf.font;
  ctx.fillStyle = CNH_CONFIG.fields.cpf.color;
  ctx.fillText(data.cpf || '', CNH_CONFIG.fields.cpf.x, CNH_CONFIG.fields.cpf.y);
  
  // Registro (vermelho)
  ctx.font = CNH_CONFIG.fields.registro.font;
  ctx.fillStyle = CNH_CONFIG.fields.registro.color;
  ctx.fillText(data.numeroRegistro || '', CNH_CONFIG.fields.registro.x, CNH_CONFIG.fields.registro.y);
  
  // Categoria (vermelho)
  ctx.font = CNH_CONFIG.fields.categoria.font;
  ctx.fillStyle = CNH_CONFIG.fields.categoria.color;
  ctx.fillText(data.categoria || '', CNH_CONFIG.fields.categoria.x, CNH_CONFIG.fields.categoria.y);
  
  // Nacionalidade
  ctx.font = CNH_CONFIG.fields.nacionalidade.font;
  ctx.fillStyle = CNH_CONFIG.fields.nacionalidade.color;
  ctx.fillText('BRASILEIRA', CNH_CONFIG.fields.nacionalidade.x, CNH_CONFIG.fields.nacionalidade.y);
  
  // Pai
  ctx.font = CNH_CONFIG.fields.filiacaoPai.font;
  ctx.fillStyle = CNH_CONFIG.fields.filiacaoPai.color;
  ctx.fillText(data.pai || '', CNH_CONFIG.fields.filiacaoPai.x, CNH_CONFIG.fields.filiacaoPai.y);
  
  // Mãe
  ctx.font = CNH_CONFIG.fields.filiacaoMae.font;
  ctx.fillStyle = CNH_CONFIG.fields.filiacaoMae.color;
  ctx.fillText(data.mae || '', CNH_CONFIG.fields.filiacaoMae.x, CNH_CONFIG.fields.filiacaoMae.y);
  
  // Salvar no uploads (igual ao preview)
  const cpfClean = data.cpf.replace(/\D/g, '');
  const outputPath = `uploads/${cpfClean}img1.png`;
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 1 (Frente) gerada igual ao preview:', outputPath);
  return outputPath;
}

// Gerar Matriz 2 (Meio) - Igual ao preview
export async function generateMatriz2Preview(data: CnhData): Promise<string> {
  const canvas = createCanvas(CNH_CONFIG.width, CNH_CONFIG.height);
  const ctx = canvas.getContext('2d');
  
  // Carregar base limpa2.png
  const limpa2Path = path.join(process.cwd(), 'public', 'bases', 'limpa2.png');
  if (fs.existsSync(limpa2Path)) {
    const limpa2 = await loadImage(limpa2Path);
    ctx.drawImage(limpa2, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
  }
  
  // Configurar fonte
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  
  // Código de segurança e RENACH nas coordenadas específicas
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.fillText(data.renach || '', 780, 600);
  
  // Observações na posição específica (x=185, y=360) - do input "observacoes"
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  const observacoes = (data as any).observacoes || data.obs || '';
  console.log('🔍 Preview - Observações para matriz 2:', observacoes);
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
  console.log('🔍 Preview - Cidade/Estado FINAL para matriz 2:', cidadeEstado);
  console.log('🔍 Preview - Posição: x=185, y=580');
  
  if (cidadeEstado && cidadeEstado.trim()) {
    ctx.fillText(cidadeEstado, 185, 580);
    console.log('✅ Preview - Texto LOCAL inserido na matriz 2');
  } else {
    console.log('❌ Preview - Cidade/Estado vazio, não inserindo texto');
  }
  
  // Salvar no uploads (igual ao preview)
  const cpfClean = data.cpf.replace(/\D/g, '');
  const outputPath = `uploads/${cpfClean}img2.png`;
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 2 (Meio) gerada igual ao preview:', outputPath);
  return outputPath;
}

// Gerar Matriz 3 (Verso) - Igual ao preview
export async function generateMatriz3Preview(data: CnhData): Promise<string> {
  const canvas = createCanvas(CNH_CONFIG.width, CNH_CONFIG.height);
  const ctx = canvas.getContext('2d');
  
  // Carregar base limpa3.png
  const limpa3Path = path.join(process.cwd(), 'public', 'bases', 'limpa3.png');
  if (fs.existsSync(limpa3Path)) {
    const limpa3 = await loadImage(limpa3Path);
    ctx.drawImage(limpa3, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
  }
  
  // Configurar fonte
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  
  // Observações no verso
  if (data.obs) {
    ctx.fillText(data.obs, 50, 100);
  }
  
  // Salvar no uploads (igual ao preview)
  const cpfClean = data.cpf.replace(/\D/g, '');
  const outputPath = `uploads/${cpfClean}img3.png`;
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(process.cwd(), 'public', outputPath), buffer);
  
  console.log('✓ Matriz 3 (Verso) gerada igual ao preview:', outputPath);
  return outputPath;
}

// Função principal para gerar todas as matrizes iguais ao preview
export async function generateAllMatrizesPreview(data: CnhData): Promise<{
  matriz1Path: string;
  matriz2Path: string;
  matriz3Path: string;
}> {
  console.log('🎨 Gerando matrizes iguais ao preview para CPF:', data.cpf);
  
  const matriz1Path = await generateMatriz1Preview(data);
  const matriz2Path = await generateMatriz2Preview(data);
  const matriz3Path = await generateMatriz3Preview(data);
  
  console.log('✅ Todas as matrizes geradas iguais ao preview');
  
  return {
    matriz1Path,
    matriz2Path,
    matriz3Path
  };
}
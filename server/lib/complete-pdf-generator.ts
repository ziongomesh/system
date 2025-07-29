import { createCanvas, loadImage, Canvas, CanvasRenderingContext2D, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';

interface CnhCompleteData {
  // Dados pessoais
  nome: string;
  cpf: string;
  dataNascimento: string;
  uf: string;
  sexo: string;
  
  // Dados da CNH
  categoria: string;
  numeroRegistro: string;
  dataEmissao: string;
  dataValidade: string;
  docIdentidade: string;
  codigo_seguranca: string;
  renach: string;
  
  // Dados familiares
  pai: string;
  mae: string;
  obs: string;
  
  // Caminhos das matrizes
  matriz1Path: string; // Frente
  matriz2Path: string; // Meio
  matriz3Path: string; // Verso
  foto4Path?: string;  // Foto do usuário
}

// Configurações do template
const TEMPLATE_CONFIG = {
  width: 1654,
  height: 2339,
  matriz1: { x: 125, y: 247, width: 1011, height: 740 },
  matriz2: { x: 122, y: 1012, width: 1011, height: 740 },
  matriz3: { x: 122, y: 1780, width: 1011, height: 740 }
};

// Registrar fonte personalizada se disponível
try {
  const fontPath = path.join(process.cwd(), 'attached_assets', 'courier_1753744605484.ttf');
  if (fs.existsSync(fontPath)) {
    registerFont(fontPath, { family: 'CourierCustom' });
    console.log('✓ Fonte personalizada carregada');
  }
} catch (error) {
  console.log('⚠️ Fonte personalizada não encontrada, usando padrão');
}

export async function generateCompleteCnhPdf(data: CnhCompleteData): Promise<string> {
  try {
    console.log('🎨 Gerando PDF completo com todos os dados...');
    
    // Criar canvas
    const canvas = createCanvas(TEMPLATE_CONFIG.width, TEMPLATE_CONFIG.height);
    const ctx = canvas.getContext('2d');
    
    // Fundo branco
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, TEMPLATE_CONFIG.width, TEMPLATE_CONFIG.height);
    
    // Carregar template base se existir
    const templatePath = path.join(process.cwd(), 'public', 'templates', 'base_pdf.png');
    if (fs.existsSync(templatePath)) {
      const templateImage = await loadImage(templatePath);
      ctx.drawImage(templateImage, 0, 0, TEMPLATE_CONFIG.width, TEMPLATE_CONFIG.height);
      console.log('✓ Template base aplicado');
    } else {
      // Criar cabeçalho simples se não tiver template
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 48px CourierCustom, "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CNH Digital - ${data.nome}`, TEMPLATE_CONFIG.width / 2, 100);
      
      // Adicionar informações básicas
      ctx.font = '24px CourierCustom, "Courier New", monospace';
      ctx.textAlign = 'left';
      let yPos = 150;
      
      const info = [
        `CPF: ${data.cpf}`,
        `Data Nascimento: ${formatDate(data.dataNascimento)}`,
        `UF: ${data.uf} | Sexo: ${data.sexo}`,
        `Categoria: ${data.categoria}`,
        `Nº Registro: ${data.numeroRegistro}`,
        `Data Emissão: ${formatDate(data.dataEmissao)}`,
        `Data Validade: ${formatDate(data.dataValidade)}`,
        `Doc. Identidade: ${data.docIdentidade}`,
        `Código Segurança: ${data.codigo_seguranca}`,
        `RENACH: ${data.renach}`,
        `Pai: ${data.pai}`,
        `Mãe: ${data.mae}`,
        `Observações: ${data.obs}`
      ];
      
      for (const line of info) {
        ctx.fillText(line, 50, yPos);
        yPos += 35;
      }
    }
    
    // Usar templates limpos e posicionar dados
    await drawCleanTemplateWithData(ctx, data, TEMPLATE_CONFIG.matriz1, 'limpa1_1751868531834.png', 1);
    await drawCleanTemplateWithData(ctx, data, TEMPLATE_CONFIG.matriz2, 'limpa2_1751872821294.png', 2);
    await drawCleanTemplateWithData(ctx, data, TEMPLATE_CONFIG.matriz3, 'limpa3_1751875828697.png', 3);
    
    // Salvar arquivo
    const cpfClean = data.cpf.replace(/\D/g, '');
    const outputPath = `uploads/${cpfClean}_completo_template.png`;
    const fullOutputPath = path.join(process.cwd(), 'public', outputPath);
    
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(fullOutputPath, buffer);
    
    console.log('✅ PDF completo gerado:', outputPath);
    return outputPath;
    
  } catch (error) {
    console.error('❌ Erro ao gerar PDF completo:', error);
    throw error;
  }
}

async function drawCleanTemplateWithData(
  ctx: CanvasRenderingContext2D,
  data: CnhCompleteData,
  position: { x: number; y: number; width: number; height: number },
  templateFileName: string,
  matrizNumber: number
) {
  try {
    // Carregar template limpo
    const templatePath = path.join(process.cwd(), 'attached_assets', templateFileName);
    if (fs.existsSync(templatePath)) {
      const templateImage = await loadImage(templatePath);
      ctx.drawImage(templateImage, position.x, position.y, position.width, position.height);
      console.log(`✓ Template limpo ${matrizNumber} carregado`);
      
      // Posicionar dados específicos para cada matriz
      await positionDataOnTemplate(ctx, data, position, matrizNumber);
      
    } else {
      console.warn(`⚠️ Template limpo ${matrizNumber} não encontrado:`, templatePath);
      // Desenhar placeholder
      ctx.strokeStyle = '#CCCCCC';
      ctx.lineWidth = 2;
      ctx.strokeRect(position.x, position.y, position.width, position.height);
    }
  } catch (error) {
    console.error(`❌ Erro ao carregar template limpo ${matrizNumber}:`, error);
  }
}

async function positionDataOnTemplate(
  ctx: CanvasRenderingContext2D,
  data: CnhCompleteData, 
  position: { x: number; y: number; width: number; height: number },
  matrizNumber: number
) {
  // Configurar fonte
  ctx.font = '20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  const baseX = position.x;
  const baseY = position.y;
  
  if (matrizNumber === 1) {
    // Matriz 1 - Frente (dados principais)
    ctx.fillText(data.nome, baseX + 200, baseY + 120); // Nome
    ctx.fillText(data.cpf, baseX + 200, baseY + 160); // CPF
    ctx.fillText(formatDate(data.dataNascimento), baseX + 200, baseY + 200); // Data nascimento
    ctx.fillText(data.uf, baseX + 200, baseY + 240); // UF
    ctx.fillText(data.sexo, baseX + 300, baseY + 240); // Sexo
    ctx.fillText(data.categoria, baseX + 200, baseY + 280); // Categoria
    ctx.fillText(data.numeroRegistro, baseX + 200, baseY + 320); // Registro
    ctx.fillText(formatDate(data.dataEmissao), baseX + 200, baseY + 360); // Data emissão
    ctx.fillText(formatDate(data.dataValidade), baseX + 200, baseY + 400); // Data validade
    ctx.fillText(data.docIdentidade, baseX + 200, baseY + 440); // Doc identidade
    
  } else if (matrizNumber === 2) {
    // Matriz 2 - Meio (dados complementares)
    ctx.fillText(data.codigo_seguranca, baseX + 780, baseY + 580); // Código segurança
    ctx.fillText(data.renach, baseX + 780, baseY + 600); // RENACH
    ctx.fillText(data.pai, baseX + 200, baseY + 500); // Pai
    ctx.fillText(data.mae, baseX + 200, baseY + 540); // Mãe
    ctx.fillText(data.obs, baseX + 200, baseY + 580); // Observações
    
  } else if (matrizNumber === 3) {
    // Matriz 3 - Verso (informações do verso)
    ctx.fillText(formatDate(data.dataValidade), baseX + 200, baseY + 120); // Data validade
    ctx.fillText(data.categoria, baseX + 200, baseY + 160); // Categoria
    ctx.fillText(data.cpf, baseX + 200, baseY + 650); // CPF no verso
    ctx.fillText(data.numeroRegistro, baseX + 200, baseY + 690); // Registro no verso
  }
  
  console.log(`✓ Dados posicionados na matriz ${matrizNumber}`);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  
  // Se já está no formato DD/MM/YYYY, retorna como está
  if (dateStr.includes('/')) return dateStr;
  
  // Converte de YYYY-MM-DD para DD/MM/YYYY
  if (dateStr.includes('-')) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  
  return dateStr;
}
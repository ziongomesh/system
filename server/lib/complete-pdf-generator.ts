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
    
    // Usar matrizes geradas (img1, img2, img3) com rotação 0° 
    await drawMatrizWithRotation(ctx, data, TEMPLATE_CONFIG.matriz1, data.matriz1Path, 1);
    await drawMatrizWithRotation(ctx, data, TEMPLATE_CONFIG.matriz2, data.matriz2Path, 2);
    await drawMatrizWithRotation(ctx, data, TEMPLATE_CONFIG.matriz3, data.matriz3Path, 3);
    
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

async function drawMatrizWithRotation(
  ctx: CanvasRenderingContext2D,
  data: CnhCompleteData,
  position: { x: number; y: number; width: number; height: number },
  matrizPath: string,
  matrizNumber: number
) {
  try {
    // Carregar matriz gerada (img1, img2 ou img3)
    const fullMatrizPath = path.join(process.cwd(), 'public', matrizPath);
    
    if (fs.existsSync(fullMatrizPath)) {
      const matrizImage = await loadImage(fullMatrizPath);
      
      // Salvar contexto atual
      ctx.save();
      
      // As matrizes foram salvas com rotação de 90°, então precisamos rotacionar -90° para voltar a 0°
      const centerX = position.x + position.width / 2;
      const centerY = position.y + position.height / 2;
      
      // Mover para o centro da posição
      ctx.translate(centerX, centerY);
      
      // Rotacionar -90° para corrigir a rotação das matrizes salvas
      ctx.rotate(-Math.PI / 2);
      
      // Desenhar a matriz (ajustar dimensões pois após rotação width/height ficam trocados)
      ctx.drawImage(
        matrizImage, 
        -position.height / 2, 
        -position.width / 2, 
        position.height, 
        position.width
      );
      
      // Restaurar contexto
      ctx.restore();
      
      console.log(`✓ Matriz ${matrizNumber} posicionada com rotação 0°`);
      
    } else {
      console.warn(`⚠️ Matriz ${matrizNumber} não encontrada:`, fullMatrizPath);
      // Desenhar placeholder
      ctx.strokeStyle = '#CCCCCC';
      ctx.lineWidth = 2;
      ctx.strokeRect(position.x, position.y, position.width, position.height);
      
      ctx.fillStyle = '#999999';
      ctx.font = '24px CourierCustom, "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Matriz ${matrizNumber} não encontrada`,
        position.x + position.width / 2,
        position.y + position.height / 2
      );
    }
  } catch (error) {
    console.error(`❌ Erro ao carregar matriz ${matrizNumber}:`, error);
  }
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
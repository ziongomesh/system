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

// Coordenadas específicas para posicionamento dos campos nas matrizes
const FIELD_POSITIONS = {
  matriz1: {
    nome: { x: 190, y: 230 },
    nascimento: { x: 470, y: 290 },
    primeiraHab: { x: 830, y: 230 },
    data_emissao: { x: 470, y: 350 },
    data_validade: { x: 650, y: 350 },
    rg: { x: 470, y: 410 },
    cpf: { x: 470, y: 470 },
    registro: { x: 680, y: 470 },
    categoria: { x: 870, y: 470 },
    nacionalidade: { x: 470, y: 530 },
    filiacaoPai: { x: 470, y: 590 },
    filiacaoMae: { x: 470, y: 650 }
  },
  matriz2: {
    codigo_seguranca: { x: 780, y: 580 },
    renach: { x: 780, y: 600 },
    pai: { x: 200, y: 500 },
    mae: { x: 200, y: 540 },
    obs: { x: 200, y: 580 }
  },
  matriz3: {
    data_validade: { x: 200, y: 120 },
    categoria: { x: 200, y: 160 },
    cpf: { x: 200, y: 650 },
    registro: { x: 200, y: 690 }
  }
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
      
      // Agora posicionar os dados usando as coordenadas específicas
      await positionDataWithSpecificCoordinates(ctx, data, position, matrizNumber);
      
      console.log(`✓ Matriz ${matrizNumber} posicionada com rotação 0° e dados nas coordenadas específicas`);
      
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

async function positionDataWithSpecificCoordinates(
  ctx: CanvasRenderingContext2D,
  data: CnhCompleteData,
  position: { x: number; y: number; width: number; height: number },
  matrizNumber: number
) {
  // Configurar fonte conforme as especificações originais
  ctx.font = 'bold 20px CourierCustom, "Courier New", monospace';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  
  const baseX = position.x;
  const baseY = position.y;
  
  if (matrizNumber === 1) {
    // Matriz 1 - usar coordenadas específicas da matriz1
    const pos = FIELD_POSITIONS.matriz1;
    
    ctx.fillText(data.nome, baseX + pos.nome.x, baseY + pos.nome.y);
    ctx.fillText(formatDate(data.dataNascimento), baseX + pos.nascimento.x, baseY + pos.nascimento.y);
    ctx.fillText(formatDate(data.dataEmissao), baseX + pos.data_emissao.x, baseY + pos.data_emissao.y);
    
    // Data de validade em vermelho
    ctx.fillStyle = 'red';
    ctx.fillText(formatDate(data.dataValidade), baseX + pos.data_validade.x, baseY + pos.data_validade.y);
    ctx.fillStyle = '#000000';
    
    ctx.fillText(data.docIdentidade, baseX + pos.rg.x, baseY + pos.rg.y);
    ctx.fillText(data.cpf, baseX + pos.cpf.x, baseY + pos.cpf.y);
    
    // Registro em vermelho
    ctx.fillStyle = 'red';
    ctx.fillText(data.numeroRegistro, baseX + pos.registro.x, baseY + pos.registro.y);
    
    // Categoria em vermelho  
    ctx.fillText(data.categoria, baseX + pos.categoria.x, baseY + pos.categoria.y);
    ctx.fillStyle = '#000000';
    
    ctx.fillText('BRASILEIRA', baseX + pos.nacionalidade.x, baseY + pos.nacionalidade.y);
    ctx.fillText(data.pai, baseX + pos.filiacaoPai.x, baseY + pos.filiacaoPai.y);
    ctx.fillText(data.mae, baseX + pos.filiacaoMae.x, baseY + pos.filiacaoMae.y);
    
  } else if (matrizNumber === 2) {
    // Matriz 2 - usar coordenadas específicas da matriz2
    const pos = FIELD_POSITIONS.matriz2;
    
    ctx.fillText(data.codigo_seguranca, baseX + pos.codigo_seguranca.x, baseY + pos.codigo_seguranca.y);
    ctx.fillText(data.renach, baseX + pos.renach.x, baseY + pos.renach.y);
    ctx.fillText(data.pai, baseX + pos.pai.x, baseY + pos.pai.y);
    ctx.fillText(data.mae, baseX + pos.mae.x, baseY + pos.mae.y);
    ctx.fillText(data.obs, baseX + pos.obs.x, baseY + pos.obs.y);
    
  } else if (matrizNumber === 3) {
    // Matriz 3 - usar coordenadas específicas da matriz3
    const pos = FIELD_POSITIONS.matriz3;
    
    ctx.fillText(formatDate(data.dataValidade), baseX + pos.data_validade.x, baseY + pos.data_validade.y);
    ctx.fillText(data.categoria, baseX + pos.categoria.x, baseY + pos.categoria.y);
    ctx.fillText(data.cpf, baseX + pos.cpf.x, baseY + pos.cpf.y);
    ctx.fillText(data.numeroRegistro, baseX + pos.registro.x, baseY + pos.registro.y);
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
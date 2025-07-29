import { createCanvas, loadImage, Canvas, CanvasRenderingContext2D } from 'canvas';
import fs from 'fs';
import path from 'path';

interface CnhTemplateData {
  cpf: string;
  matriz1Path: string; // uploads/CPFimg1.png - Frente da CNH
  matriz2Path: string; // uploads/CPFimg2.png - Meio da CNH  
  matriz3Path: string; // uploads/CPFimg3.png - Verso da CNH
}

// Configurações das posições das matrizes no template
const TEMPLATE_CONFIG = {
  width: 1654, // Largura do template base
  height: 2339, // Altura do template base
  matriz1: {
    x: 125,
    y: 247,
    width: 1011,
    height: 740
  },
  matriz2: {
    x: 122,
    y: 1012,
    width: 1011,
    height: 740
  },
  matriz3: {
    x: 122,
    y: 1780,
    width: 1011,
    height: 740
  }
};

export async function generateCnhWithTemplate(data: CnhTemplateData): Promise<string> {
  try {
    console.log('🎨 Iniciando geração do PDF com template...');
    
    // Criar canvas com as dimensões do template
    const canvas = createCanvas(TEMPLATE_CONFIG.width, TEMPLATE_CONFIG.height);
    const ctx = canvas.getContext('2d');
    
    // Carregar template base
    const templatePath = path.join(process.cwd(), 'public', 'templates', 'base_pdf.png');
    if (!fs.existsSync(templatePath)) {
      throw new Error('Template base não encontrado');
    }
    
    const templateImage = await loadImage(templatePath);
    ctx.drawImage(templateImage, 0, 0, TEMPLATE_CONFIG.width, TEMPLATE_CONFIG.height);
    
    console.log('✓ Template base carregado');
    
    // Carregar e posicionar Matriz 1 (Frente)
    const matriz1FullPath = path.join(process.cwd(), 'public', data.matriz1Path);
    if (fs.existsSync(matriz1FullPath)) {
      const matriz1Image = await loadImage(matriz1FullPath);
      ctx.drawImage(
        matriz1Image, 
        TEMPLATE_CONFIG.matriz1.x, 
        TEMPLATE_CONFIG.matriz1.y, 
        TEMPLATE_CONFIG.matriz1.width, 
        TEMPLATE_CONFIG.matriz1.height
      );
      console.log('✓ Matriz 1 (Frente) posicionada');
    } else {
      console.warn('⚠️ Matriz 1 não encontrada:', matriz1FullPath);
    }
    
    // Carregar e posicionar Matriz 2 (Meio)
    const matriz2FullPath = path.join(process.cwd(), 'public', data.matriz2Path);
    if (fs.existsSync(matriz2FullPath)) {
      const matriz2Image = await loadImage(matriz2FullPath);
      ctx.drawImage(
        matriz2Image, 
        TEMPLATE_CONFIG.matriz2.x, 
        TEMPLATE_CONFIG.matriz2.y, 
        TEMPLATE_CONFIG.matriz2.width, 
        TEMPLATE_CONFIG.matriz2.height
      );
      console.log('✓ Matriz 2 (Meio) posicionada');
    } else {
      console.warn('⚠️ Matriz 2 não encontrada:', matriz2FullPath);
    }
    
    // Carregar e posicionar Matriz 3 (Verso)
    const matriz3FullPath = path.join(process.cwd(), 'public', data.matriz3Path);
    if (fs.existsSync(matriz3FullPath)) {
      const matriz3Image = await loadImage(matriz3FullPath);
      ctx.drawImage(
        matriz3Image, 
        TEMPLATE_CONFIG.matriz3.x, 
        TEMPLATE_CONFIG.matriz3.y, 
        TEMPLATE_CONFIG.matriz3.width, 
        TEMPLATE_CONFIG.matriz3.height
      );
      console.log('✓ Matriz 3 (Verso) posicionada');
    } else {
      console.warn('⚠️ Matriz 3 não encontrada:', matriz3FullPath);
    }
    
    // Salvar como PNG
    const outputPath = `uploads/${data.cpf}_template_completo.png`;
    const fullOutputPath = path.join(process.cwd(), 'public', outputPath);
    
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(fullOutputPath, buffer);
    
    console.log(`✅ PDF com template gerado: ${outputPath}`);
    return outputPath;
    
  } catch (error) {
    console.error('❌ Erro ao gerar PDF com template:', error);
    throw error;
  }
}
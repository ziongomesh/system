import { createCanvas, loadImage } from 'canvas';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

export interface FinalCnhPdfData {
  cpf: string;
  nome: string;
  dataNascimento: string;
  dataEmissao: string;
  dataValidade: string;
  docIdentidade: string;
  numeroRegistro: string;
  categoria: string;
  pai: string;
  mae: string;
  uf: string;
  matriz1Path: string;
  matriz2Path: string;
  matriz3Path: string;
  qrcodePath: string;
}

// Função para converter mm para pontos PDF (1 mm = 2.834645669 pt)
function mmToPt(mm: number): number {
  return mm * 2.834645669;
}

export async function generateFinalCnhPdf(data: FinalCnhPdfData): Promise<string> {
  try {
    console.log('🎨 Gerando PDF final com template base e coordenadas específicas...');
    
    // Criar PDF A4 (210x297mm)
    const doc = new PDFDocument({ 
      size: 'A4',
      margin: 0
    });
    
    const outputPath = `uploads/${data.cpf}_cnh_final.pdf`;
    const fullOutputPath = path.join(process.cwd(), 'public', outputPath);
    const stream = fs.createWriteStream(fullOutputPath);
    doc.pipe(stream);
    
    // ===== INSERIR TEMPLATE BASE COMO BACKGROUND =====
    const templateBasePath = path.join(process.cwd(), 'public', 'bases', 'template_base.png');
    console.log('🔍 Procurando template base em:', templateBasePath);
    
    if (fs.existsSync(templateBasePath)) {
      try {
        // Inserir template base ocupando toda a página A4
        doc.image(templateBasePath, 0, 0, {
          width: mmToPt(210),  // Largura A4 em pontos
          height: mmToPt(297)  // Altura A4 em pontos
        });
        console.log('✓ Template base inserido como background');
      } catch (error) {
        console.error('❌ Erro ao inserir template base:', error);
      }
    } else {
      console.warn('⚠️ Template base não encontrado:', templateBasePath);
    }
    
    // ===== COORDENADAS ESPECÍFICAS FORNECIDAS =====
    
    // Matriz 1 - x 56,647 mm y 247,806 mm
    const matriz1X = mmToPt(56.647);
    const matriz1Y = mmToPt(247.806);
    
    // Matriz 2 (Meio) - x 57,849 mm y 183,441 mm  
    const matriz2X = mmToPt(57.849);
    const matriz2Y = mmToPt(183.441);
    
    // Matriz 3 (Verso) - x 57,14 mm y 118,547 mm
    const matriz3X = mmToPt(57.14);
    const matriz3Y = mmToPt(118.547);
    
    // QR Code - x 155,017 mm y 231,788 mm - tamanho 77,192 mm
    const qrX = mmToPt(155.017);
    const qrY = mmToPt(231.788);
    const qrSize = mmToPt(77.192);
    
    // Tamanho padrão das matrizes CNH (estimado)
    const matrizWidth = mmToPt(85);   // Largura da matriz
    const matrizHeight = mmToPt(54);  // Altura da matriz
    
    // ===== INSERIR MATRIZ 1 (rotacionar -90° para mostrar 0°) =====
    const matriz1FullPath = path.join(process.cwd(), 'public', data.matriz1Path);
    console.log('🔍 Procurando Matriz 1 em:', matriz1FullPath);
    if (fs.existsSync(matriz1FullPath)) {
      try {
        // Rotacionar matriz -90° para mostrar em orientação normal (matriz foi salva em 90°)
        const rotatedMatriz1 = await sharp(matriz1FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz1, matriz1X, matriz1Y, {
          width: matrizWidth,
          height: matrizHeight
        });
        console.log(`✓ Matriz 1 inserida (rotação -90°): x=${matriz1X.toFixed(2)}pt, y=${matriz1Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 1:', error);
      }
    } else {
      console.warn('⚠️ Matriz 1 não encontrada:', matriz1FullPath);
    }
    
    // ===== INSERIR MATRIZ 2 (rotacionar -90° para mostrar 0°) =====
    const matriz2FullPath = path.join(process.cwd(), 'public', data.matriz2Path);
    console.log('🔍 Procurando Matriz 2 em:', matriz2FullPath);
    if (fs.existsSync(matriz2FullPath)) {
      try {
        // Rotacionar matriz -90° para mostrar em orientação normal (matriz foi salva em 90°)
        const rotatedMatriz2 = await sharp(matriz2FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz2, matriz2X, matriz2Y, {
          width: matrizWidth,
          height: matrizHeight
        });
        console.log(`✓ Matriz 2 inserida (rotação -90°): x=${matriz2X.toFixed(2)}pt, y=${matriz2Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 2:', error);
      }
    } else {
      console.warn('⚠️ Matriz 2 não encontrada:', matriz2FullPath);
    }
    
    // ===== INSERIR MATRIZ 3 (rotacionar -90° para mostrar 0°) =====
    const matriz3FullPath = path.join(process.cwd(), 'public', data.matriz3Path);
    console.log('🔍 Procurando Matriz 3 em:', matriz3FullPath);
    if (fs.existsSync(matriz3FullPath)) {
      try {
        // Rotacionar matriz -90° para mostrar em orientação normal (matriz foi salva em 90°)
        const rotatedMatriz3 = await sharp(matriz3FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz3, matriz3X, matriz3Y, {
          width: matrizWidth,
          height: matrizHeight
        });
        console.log(`✓ Matriz 3 inserida (rotação -90°): x=${matriz3X.toFixed(2)}pt, y=${matriz3Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 3:', error);
      }
    } else {
      console.warn('⚠️ Matriz 3 não encontrada:', matriz3FullPath);
    }
    
    // ===== INSERIR QR CODE =====
    const qrFullPath = path.join(process.cwd(), 'public', data.qrcodePath);
    console.log('🔍 Procurando QR Code em:', qrFullPath);
    if (fs.existsSync(qrFullPath)) {
      try {
        doc.image(qrFullPath, qrX, qrY, {
          width: qrSize,
          height: qrSize
        });
        console.log(`✓ QR Code inserido: x=${qrX.toFixed(2)}pt, y=${qrY.toFixed(2)}pt, tamanho=${qrSize.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir QR Code:', error);
      }
    } else {
      console.warn('⚠️ QR Code não encontrado:', qrFullPath);
    }
    
    // Finalizar PDF
    doc.end();
    
    // Aguardar conclusão
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
    
    console.log(`✅ PDF final gerado: ${outputPath}`);
    return outputPath;
    
  } catch (error) {
    console.error('❌ Erro ao gerar PDF final:', error);
    throw error;
  }
}
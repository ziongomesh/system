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
    const templateBasePath = path.join(process.cwd(), 'public', 'bases', 'base.png');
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
    
    // Matriz 1 (FRENTE) - posição específica conforme coordenadas fornecidas (117px, 246px)
    // Convertendo pixels para pontos: 117px ≈ 41.29mm, 246px ≈ 86.76mm
    const matriz1X = mmToPt(41.29);  // 117px convertido para mm
    const matriz1Y = mmToPt(86.76);  // 246px convertido para mm
    
    // Matriz 2 (MEIO) - posição específica conforme coordenadas fornecidas (117px, 1010px)
    // Convertendo pixels para pontos: 117px ≈ 41.29mm, 1010px ≈ 356.19mm
    const matriz2X = mmToPt(41.29);  // 117px convertido para mm
    const matriz2Y = mmToPt(356.19); // 1010px convertido para mm
    
    // Matriz 3 (VERSO) - posição específica conforme coordenadas fornecidas (117px, 1774px)
    // Convertendo pixels para pontos: 117px ≈ 41.29mm, 1774px ≈ 625.38mm
    const matriz3X = mmToPt(41.29);  // 117px convertido para mm
    const matriz3Y = mmToPt(625.38); // 1774px convertido para mm
    
    // QR Code - posição específica conforme coordenadas fornecidas (1379px, 397px)
    // Convertendo pixels para pontos: 1379px ≈ 486.20mm, 397px ≈ 140.06mm
    const qrX = mmToPt(486.20);  // 1379px convertido para mm
    const qrY = mmToPt(140.06);  // 397px convertido para mm
    const qrSize = mmToPt(77.192);
    
    // As matrizes serão inseridas no tamanho original (sem redimensionamento forçado)
    // As coordenadas posicionam a imagem PNG completa (img1, img2, img3) inteira
    
    // ===== INSERIR MATRIZ 1 (rotacionar de 90° para 0°) =====
    const matriz1FullPath = path.join(process.cwd(), 'public', data.matriz1Path);
    console.log('🔍 Procurando Matriz 1 em:', matriz1FullPath);
    if (fs.existsSync(matriz1FullPath)) {
      try {
        // Rotacionar matriz de 90° para 0° e inserir na posição especificada
        const rotatedMatriz1Buffer = await sharp(matriz1FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz1Buffer, matriz1X, matriz1Y);
        console.log(`✓ Matriz 1 (rotacionada -90°) inserida: x=${matriz1X.toFixed(2)}pt, y=${matriz1Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 1:', error);
      }
    } else {
      console.warn('⚠️ Matriz 1 não encontrada:', matriz1FullPath);
    }
    
    // ===== INSERIR MATRIZ 2 (rotacionar de 90° para 0°) =====
    const matriz2FullPath = path.join(process.cwd(), 'public', data.matriz2Path);
    console.log('🔍 Procurando Matriz 2 em:', matriz2FullPath);
    if (fs.existsSync(matriz2FullPath)) {
      try {
        // Rotacionar matriz de 90° para 0° e inserir na posição especificada
        const rotatedMatriz2Buffer = await sharp(matriz2FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz2Buffer, matriz2X, matriz2Y);
        console.log(`✓ Matriz 2 (rotacionada -90°) inserida: x=${matriz2X.toFixed(2)}pt, y=${matriz2Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 2:', error);
      }
    } else {
      console.warn('⚠️ Matriz 2 não encontrada:', matriz2FullPath);
    }
    
    // ===== INSERIR MATRIZ 3 (rotacionar de 90° para 0°) =====
    const matriz3FullPath = path.join(process.cwd(), 'public', data.matriz3Path);
    console.log('🔍 Procurando Matriz 3 em:', matriz3FullPath);
    if (fs.existsSync(matriz3FullPath)) {
      try {
        // Rotacionar matriz de 90° para 0° e inserir na posição especificada
        const rotatedMatriz3Buffer = await sharp(matriz3FullPath)
          .rotate(-90)
          .png()
          .toBuffer();
        
        doc.image(rotatedMatriz3Buffer, matriz3X, matriz3Y);
        console.log(`✓ Matriz 3 (rotacionada -90°) inserida: x=${matriz3X.toFixed(2)}pt, y=${matriz3Y.toFixed(2)}pt`);
      } catch (error) {
        console.error('❌ Erro ao inserir matriz 3:', error);
      }
    } else {
      console.warn('⚠️ Matriz 3 não encontrada:', matriz3FullPath);
    }
    
    // ===== INSERIR QR CODE (CPFqrimg5.png) =====
    const qrCodePath = `uploads/${data.cpf}qrimg5.png`;
    const qrFullPath = path.join(process.cwd(), 'public', qrCodePath);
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
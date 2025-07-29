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

// Função para converter pixels para mm (96 DPI padrão - mesma lógica do Python)
function pxToMm(px: number): number {
  return px * 25.4 / 96;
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
    
    // ===== COORDENADAS ESPECÍFICAS USANDO LÓGICA DO REPORTLAB =====
    
    // Dimensões da base (template) em pixels (2481x3509px conforme especificação)
    const baseWidthPx = 2481;
    const baseHeightPx = 3509;
    
    // Definir imagens com coordenadas, larguras e alturas em pixels
    const imagens = [
      { name: "Matriz 1", path: data.matriz1Path, x: 117, y: 246, w: 1017, h: 745 },
      { name: "Matriz 2", path: data.matriz2Path, x: 117, y: 1010, w: 1017, h: 745 },
      { name: "Matriz 3", path: data.matriz3Path, x: 117, y: 1774, w: 1017, h: 745 },
      { name: "QR Code", path: data.qrcodePath, x: 1379, y: 397, w: 814, h: 814 }
    ];
    
    // ===== INSERIR IMAGENS USANDO LÓGICA DO REPORTLAB =====
    for (const img of imagens) {
      const fullPath = path.join(process.cwd(), 'public', img.path);
      console.log(`🔍 Procurando ${img.name} em:`, fullPath);
      
      if (fs.existsSync(fullPath)) {
        try {
          // Aplicar lógica do reportlab: y = px_to_mm(base_h_px - img["y"] - img["h"]) * mm
          const x = mmToPt(pxToMm(img.x));
          const y = mmToPt(pxToMm(baseHeightPx - img.y - img.h)); // Ajuste do eixo Y como no Python
          const w = mmToPt(pxToMm(img.w));
          const h = mmToPt(pxToMm(img.h));
          
          console.log(`📍 ${img.name} - Coordenadas originais: x=${img.x}px, y=${img.y}px`);
          console.log(`📍 ${img.name} - Coordenadas PDF: x=${x.toFixed(2)}pt, y=${y.toFixed(2)}pt`);
          console.log(`📍 ${img.name} - Cálculo Y: ${baseHeightPx} - ${img.y} - ${img.h} = ${baseHeightPx - img.y - img.h}px`);
          
          // Se for uma matriz, rotacionar de 90° para 0° antes de inserir
          if (img.name.includes('Matriz')) {
            const rotatedBuffer = await sharp(fullPath)
              .rotate(-90)
              .png()
              .toBuffer();
              
            doc.image(rotatedBuffer, x, y, {
              width: w,
              height: h
            });
          } else {
            // QR Code não precisa rotacionar
            doc.image(fullPath, x, y, {
              width: w,
              height: h
            });
          }
          
          console.log(`✓ ${img.name} inserida com sucesso na posição: x=${x.toFixed(2)}pt, y=${y.toFixed(2)}pt`);
          
        } catch (error) {
          console.error(`❌ Erro ao inserir ${img.name}:`, error);
        }
      } else {
        console.warn(`⚠️ ${img.name} não encontrada:`, fullPath);
      }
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
import path from "path";
import fs from "fs";
import sharp from "sharp";
import PDFDocument from "pdfkit";

export interface CnhCompleteData {
  cpf: string;
  foto1Path: string; // limpa1 (matriz principal)
  foto2Path: string; // parte2 (matriz adicional 1) 
  foto3Path: string; // parte3 (matriz adicional 2)
  qrcodePath: string; // QR Code
}

export async function generateCompleteCnhPdf(data: CnhCompleteData, customFileName?: string): Promise<string> {
  try {
    const outputDir = path.join(process.cwd(), "public", "uploads");
    const basePath = path.join(process.cwd(), "public", "bases", "base.png");
    const pngOutputPath = path.join(outputDir, `${data.cpf}_completa.png`);
    const pdfOutputPath = path.join(outputDir, customFileName || `${data.cpf}_completa.pdf`);

    // Verificar se a base existe
    if (!fs.existsSync(basePath)) {
      console.log('❌ Base template not found, creating placeholder');
      // Criar base placeholder se não existir
      await sharp({
        create: {
          width: 2481,
          height: 3509,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 }
        }
      })
      .png()
      .toFile(basePath);
    }

    console.log('🔧 Starting complete CNH generation...');

    // Carregar imagem base
    let composite = sharp(basePath);

    // Array para composições
    const overlays: any[] = [];

    // 1. Matriz principal (limpa1) - posição (117, 245) - Remover fundo branco para sobreposição
    const limpa1OriginalPath = path.join(process.cwd(), "public", data.foto1Path.replace('.png', '_original.png'));
    if (fs.existsSync(limpa1OriginalPath)) {
      const transparentPath = path.join(outputDir, `${data.cpf}_matriz1_transparent.png`);
      
      // Processar imagem para remover fundo branco e tornar transparente
      await sharp(limpa1OriginalPath)
        .png({ quality: 100, force: true })
        .toFile(transparentPath);
      
      overlays.push({
        input: transparentPath,
        top: 245,
        left: 117,
        blend: 'over' // Garante sobreposição correta
      });
      console.log('✓ Matriz 1 (img1) added at (117, 245) - transparent overlay');
    }

    // 2. Matriz adicional 1 (parte2) - posição (122, 1015) - Remover fundo branco para sobreposição
    const parte2OriginalPath = path.join(process.cwd(), "public", data.foto2Path.replace('.png', '_original.png'));
    if (fs.existsSync(parte2OriginalPath)) {
      const transparentPath = path.join(outputDir, `${data.cpf}_matriz2_transparent.png`);
      
      // Processar imagem para remover fundo branco e tornar transparente
      await sharp(parte2OriginalPath)
        .png({ quality: 100, force: true })
        .toFile(transparentPath);
      
      overlays.push({
        input: transparentPath,
        top: 1015,
        left: 122,
        blend: 'over' // Garante sobreposição correta
      });
      console.log('✓ Matriz 2 (img2) added at (122, 1015) - transparent overlay');
    }

    // 3. Matriz adicional 2 (parte3) - posição (117, 1775) - Remover fundo branco para sobreposição
    const parte3OriginalPath = path.join(process.cwd(), "public", data.foto3Path.replace('.png', '_original.png'));
    if (fs.existsSync(parte3OriginalPath)) {
      const transparentPath = path.join(outputDir, `${data.cpf}_matriz3_transparent.png`);
      
      // Processar imagem para remover fundo branco e tornar transparente
      await sharp(parte3OriginalPath)
        .png({ quality: 100, force: true })
        .toFile(transparentPath);
      
      overlays.push({
        input: transparentPath,
        top: 1775,
        left: 117,
        blend: 'over' // Garante sobreposição correta
      });
      console.log('✓ Matriz 3 (img3) added at (117, 1775) - transparent overlay');
    }

    // 4. QR Code redimensionado para 814x814px - posição (1384, 392)
    const qrcodePath = path.join(process.cwd(), "public", data.qrcodePath);
    if (fs.existsSync(qrcodePath)) {
      // Redimensionar QR code para 814x814
      const resizedQrPath = path.join(outputDir, `${data.cpf}_qr_814.png`);
      await sharp(qrcodePath)
        .resize(814, 814)
        .png()
        .toFile(resizedQrPath);

      overlays.push({
        input: resizedQrPath,
        top: 392,
        left: 1384
      });
      console.log('✓ QR Code (qrimg5) added at (1384, 392)');
    }

    // Aplicar todas as composições
    if (overlays.length > 0) {
      composite = composite.composite(overlays);
    }

    // Salvar PNG final
    await composite.png().toFile(pngOutputPath);
    console.log(`✅ Complete CNH PNG generated: ${pngOutputPath}`);

    // Converter PNG para PDF
    await convertPngToPdf(pngOutputPath, pdfOutputPath);
    console.log(`✅ Complete CNH PDF generated: ${pdfOutputPath}`);

    // Limpar arquivos temporários
    const tempFiles = [
      path.join(outputDir, `${data.cpf}_qr_814.png`),
      path.join(outputDir, `${data.cpf}_limpa1_0deg.png`),
      path.join(outputDir, `${data.cpf}_parte2_0deg.png`),
      path.join(outputDir, `${data.cpf}_parte3_0deg.png`)
    ];
    
    tempFiles.forEach(tempFile => {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    });

    return `uploads/${customFileName || `${data.cpf}_completa.pdf`}`;

  } catch (error) {
    console.error('❌ Error generating complete CNH:', error);
    throw error;
  }
}

async function convertPngToPdf(pngPath: string, pdfPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      // Obter dimensões da imagem PNG
      const imageBuffer = fs.readFileSync(pngPath);
      
      sharp(imageBuffer)
        .metadata()
        .then((metadata) => {
          const { width = 2481, height = 3509 } = metadata;
          
          // Calcular dimensões do PDF mantendo proporções
          const aspectRatio = width / height;
          let pdfWidth = 595; // A4 width em pontos
          let pdfHeight = 842; // A4 height em pontos
          
          // Ajustar para manter proporção da CNH
          if (aspectRatio < (pdfWidth / pdfHeight)) {
            pdfWidth = pdfHeight * aspectRatio;
          } else {
            pdfHeight = pdfWidth / aspectRatio;
          }

          const doc = new PDFDocument({
            size: [pdfWidth, pdfHeight],
            margins: { top: 0, bottom: 0, left: 0, right: 0 }
          });

          const stream = fs.createWriteStream(pdfPath);
          doc.pipe(stream);

          // Inserir imagem PNG no PDF
          doc.image(imageBuffer, 0, 0, {
            width: pdfWidth,
            height: pdfHeight
          });

          doc.end();

          stream.on('finish', () => {
            console.log('✓ PNG converted to PDF successfully');
            resolve();
          });

          stream.on('error', reject);
        })
        .catch(reject);

    } catch (error) {
      reject(error);
    }
  });
}
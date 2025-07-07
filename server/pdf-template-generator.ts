import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface CnhPdfData {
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
  foto1Path: string; // Matriz CNH Final
  foto2Path: string; // Matriz CNH Meio  
  foto3Path: string; // Matriz CNH Verso
  qrcodePath: string; // QR Code
}

// Converter milímetros para pontos PDF (1mm = 2.834645669 pontos)
function mmToPt(mm: number): number {
  return mm * 2.834645669;
}

export async function generateCnhPdfWithTemplate(data: CnhPdfData): Promise<string> {
  const outputPath = path.join(process.cwd(), 'public', 'uploads', `${data.cpf}.pdf`);
  const templatePath = path.join(process.cwd(), 'public', 'uploads', 'template_base.pdf');
  
  return new Promise(async (resolve, reject) => {
    try {
      // Verificar se o template existe
      if (!fs.existsSync(templatePath)) {
        console.log('Template não encontrado, gerando PDF simples...');
        return generateSimplePdf(data, outputPath, resolve, reject);
      }

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 0, bottom: 0, left: 0, right: 0 }
      });

      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // ===== POSICIONAMENTO DAS MATRIZES =====
      // Coordenadas convertidas de mm para pontos PDF

      // Matriz 1 (Final) - x 56,647 mm y 247,806 mm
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

      // ===== INSERIR MATRIZ 1 (FINAL) - SEM ROTAÇÃO =====
      if (fs.existsSync(data.foto1Path)) {
        try {
          doc.image(data.foto1Path, matriz1X, matriz1Y, {
            width: mmToPt(85), // Largura fixa em mm convertido
            height: mmToPt(55) // Altura fixa em mm convertido
          });
          console.log(`✓ Matriz 1 inserida em: x=${matriz1X.toFixed(2)}, y=${matriz1Y.toFixed(2)}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 1:', error);
        }
      }

      // ===== INSERIR MATRIZ 2 (MEIO) - SEM ROTAÇÃO =====
      if (fs.existsSync(data.foto2Path)) {
        try {
          doc.image(data.foto2Path, matriz2X, matriz2Y, {
            width: mmToPt(85),
            height: mmToPt(55)
          });
          console.log(`✓ Matriz 2 inserida em: x=${matriz2X.toFixed(2)}, y=${matriz2Y.toFixed(2)}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 2:', error);
        }
      }

      // ===== INSERIR MATRIZ 3 (VERSO) - SEM ROTAÇÃO =====
      if (fs.existsSync(data.foto3Path)) {
        try {
          doc.image(data.foto3Path, matriz3X, matriz3Y, {
            width: mmToPt(85),
            height: mmToPt(55)
          });
          console.log(`✓ Matriz 3 inserida em: x=${matriz3X.toFixed(2)}, y=${matriz3Y.toFixed(2)}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 3:', error);
        }
      }

      // ===== INSERIR QR CODE =====
      if (fs.existsSync(data.qrcodePath)) {
        try {
          doc.image(data.qrcodePath, qrX, qrY, {
            width: qrSize,
            height: qrSize
          });
          console.log(`✓ QR Code inserido em: x=${qrX.toFixed(2)}, y=${qrY.toFixed(2)}, tamanho=${qrSize.toFixed(2)}`);
        } catch (error) {
          console.log('Erro ao inserir QR code:', error);
        }
      }

      // Finalizar PDF
      doc.end();

      stream.on('finish', () => {
        console.log(`✓ PDF com template gerado: ${outputPath}`);
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        console.error('Erro ao gerar PDF com template:', error);
        reject(error);
      });

    } catch (error) {
      console.error('Erro na geração do PDF com template:', error);
      reject(error);
    }
  });
}

// Função fallback para gerar PDF simples sem template
function generateSimplePdf(data: CnhPdfData, outputPath: string, resolve: any, reject: any) {
  const doc = new PDFDocument({ size: 'A4' });
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // Título
  doc.fontSize(16).font('Helvetica-Bold')
     .text('CNH DIGITAL - CARTEIRA NACIONAL DE HABILITAÇÃO', 50, 50, { align: 'center' });

  // Dados pessoais
  doc.fontSize(12).font('Helvetica-Bold')
     .text(data.nome.toUpperCase(), 50, 120);

  doc.fontSize(10).font('Helvetica')
     .text(`CPF: ${formatCpf(data.cpf)}`, 50, 150)
     .text(`Categoria: ${data.categoria}`, 50, 170)
     .text(`UF: ${data.uf}`, 50, 190)
     .text(`Validade: ${formatDateToBrazilian(data.dataValidade)}`, 50, 210);

  // Inserir imagens se existirem
  let yPosition = 250;

  if (fs.existsSync(data.foto1Path)) {
    doc.image(data.foto1Path, 50, yPosition, { fit: [200, 120] });
    yPosition += 140;
  }

  if (fs.existsSync(data.foto2Path)) {
    doc.image(data.foto2Path, 50, yPosition, { fit: [200, 120] });
    yPosition += 140;
  }

  if (fs.existsSync(data.foto3Path)) {
    doc.image(data.foto3Path, 50, yPosition, { fit: [200, 120] });
    yPosition += 140;
  }

  if (fs.existsSync(data.qrcodePath)) {
    doc.image(data.qrcodePath, 350, 250, { fit: [100, 100] });
  }

  doc.end();

  stream.on('finish', () => {
    console.log(`✓ PDF simples gerado: ${outputPath}`);
    resolve(outputPath);
  });

  stream.on('error', reject);
}

function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR');
}

function formatCpf(cpf: string): string {
  if (!cpf || cpf.length !== 11) return cpf;
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
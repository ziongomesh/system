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

export async function generateCnhPdfFinal(data: CnhPdfData): Promise<string> {
  const outputPath = path.join(process.cwd(), 'public', 'uploads', `${data.cpf}.pdf`);
  const templatePath = path.join(process.cwd(), 'public', 'uploads', 'cnh_template_base.png');
  
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 0, bottom: 0, left: 0, right: 0 }
      });

      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // ===== INSERIR TEMPLATE BASE =====
      if (fs.existsSync(templatePath)) {
        try {
          // Inserir a imagem base que cobre toda a página
          doc.image(templatePath, 0, 0, {
            fit: [595, 842], // Tamanho A4 em pontos
            align: 'center',
            valign: 'center'
          });
          console.log('✓ Template base inserido');
        } catch (error) {
          console.log('Erro ao inserir template base:', error);
        }
      }

      // ===== COORDENADAS BASEADAS NAS IMAGENS =====
      // Baseado na análise visual das suas imagens:
      
      // QR Code - lado direito, posição média vertical
      const qrX = 420;     // Lado direito
      const qrY = 400;     // Meio da página
      const qrSize = 120;  // Tamanho do QR code

      // Matriz 3 (VERSO) - bem no topo
      const matriz3X = 70;   // Lado esquerdo
      const matriz3Y = 80;   // Bem no topo

      // Matriz 2 (MEIO) - meio superior 
      const matriz2X = 70;   
      const matriz2Y = 200;  // Abaixo da matriz 3

      // Matriz 1 (FINAL) - meio inferior
      const matriz1X = 70;   
      const matriz1Y = 320;  // Abaixo da matriz 2

      // Tamanho padrão das matrizes CNH
      const matrizWidth = 240;  // Largura da matriz
      const matrizHeight = 150; // Altura da matriz

      // ===== INSERIR MATRIZ 3 (VERSO) - TOPO =====
      if (fs.existsSync(data.foto3Path)) {
        try {
          doc.image(data.foto3Path, matriz3X, matriz3Y, {
            width: matrizWidth,
            height: matrizHeight
          });
          console.log(`✓ Matriz 3 (VERSO) inserida no topo: x=${matriz3X}, y=${matriz3Y}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 3:', error);
        }
      }

      // ===== INSERIR MATRIZ 2 (MEIO) - MEIO SUPERIOR =====
      if (fs.existsSync(data.foto2Path)) {
        try {
          doc.image(data.foto2Path, matriz2X, matriz2Y, {
            width: matrizWidth,
            height: matrizHeight
          });
          console.log(`✓ Matriz 2 (MEIO) inserida no meio superior: x=${matriz2X}, y=${matriz2Y}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 2:', error);
        }
      }

      // ===== INSERIR MATRIZ 1 (FINAL) - MEIO INFERIOR =====
      if (fs.existsSync(data.foto1Path)) {
        try {
          doc.image(data.foto1Path, matriz1X, matriz1Y, {
            width: matrizWidth,
            height: matrizHeight
          });
          console.log(`✓ Matriz 1 (FINAL) inserida no meio inferior: x=${matriz1X}, y=${matriz1Y}`);
        } catch (error) {
          console.log('Erro ao inserir matriz 1:', error);
        }
      }

      // ===== INSERIR QR CODE - LADO DIREITO =====
      if (fs.existsSync(data.qrcodePath)) {
        try {
          doc.image(data.qrcodePath, qrX, qrY, {
            width: qrSize,
            height: qrSize
          });
          console.log(`✓ QR Code inserido no lado direito: x=${qrX}, y=${qrY}, tamanho=${qrSize}`);
        } catch (error) {
          console.log('Erro ao inserir QR code:', error);
        }
      }

      // ===== ADICIONAR INFORMAÇÕES BÁSICAS (opcional) =====
      // Você pode descomentar se quiser adicionar textos sobre o template
      /*
      doc.fontSize(8)
         .fillColor('black')
         .text(`CPF: ${formatCpf(data.cpf)}`, 350, 500)
         .text(`Nome: ${data.nome}`, 350, 515)
         .text(`Categoria: ${data.categoria}`, 350, 530)
         .text(`UF: ${data.uf}`, 350, 545);
      */

      // Finalizar PDF
      doc.end();

      stream.on('finish', () => {
        console.log(`✓ PDF final gerado com template: ${outputPath}`);
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        console.error('Erro ao gerar PDF final:', error);
        reject(error);
      });

    } catch (error) {
      console.error('Erro na geração do PDF final:', error);
      reject(error);
    }
  });
}

function formatCpf(cpf: string): string {
  if (!cpf || cpf.length !== 11) return cpf;
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
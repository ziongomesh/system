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

export async function generateCnhPdf(data: CnhPdfData): Promise<string> {
  // Extrair primeiro nome para o arquivo PDF
  const firstName = data.nome.split(' ')[0].toUpperCase();
  const pdfFileName = `CNH_DIGITAL_${firstName}.pdf`;
  const outputPath = path.join(process.cwd(), 'public', 'uploads', pdfFileName);
  
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50,
        }
      });

      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Título do documento
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('CNH DIGITAL - CARTEIRA NACIONAL DE HABILITAÇÃO', 50, 50, { align: 'center' });

      doc.moveDown(2);

      // ===== PRIMEIRA SEÇÃO: DADOS PESSOAIS =====
      const startY = 120;
      
      // Nome completo
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text(data.nome.toUpperCase(), 50, startY);

      // Data de emissão (canto direito)
      doc.text(formatDateToBrazilian(data.dataEmissao), 450, startY);

      // Data de nascimento com localização
      doc.fontSize(10)
         .font('Helvetica')
         .text(formatDateToBrazilian(data.dataNascimento), 200, startY + 25);

      // Datas de validade
      doc.text(formatDateToBrazilian(data.dataEmissao), 200, startY + 50);
      doc.text(formatDateToBrazilian(data.dataValidade), 300, startY + 50);

      // Documento de identidade
      doc.text(`${data.docIdentidade} SSP`, 200, startY + 75);

      // CPF e Registro
      doc.text(formatCpf(data.cpf), 200, startY + 100);
      doc.text(data.numeroRegistro, 350, startY + 100);

      // Categoria
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text(data.categoria, 450, startY + 100);

      // Número de registro (repetido)
      doc.fontSize(10)
         .font('Helvetica')
         .text(data.numeroRegistro, 50, startY + 125);

      // Nacionalidade
      doc.text('BRASILEIRO', 200, startY + 150);

      // Filiação
      doc.text(data.pai.toUpperCase(), 200, startY + 175);
      doc.text(data.mae.toUpperCase(), 200, startY + 200);

      // ===== SEGUNDA SEÇÃO: MATRIZ CNH FINAL =====
      doc.moveDown(3);
      
      // Inserir matriz CNH Final (foto1)
      if (fs.existsSync(data.foto1Path)) {
        try {
          doc.image(data.foto1Path, 50, startY + 250, { 
            fit: [400, 250],
            align: 'center',
            valign: 'center'
          });
        } catch (error) {
          console.log('Erro ao processar matriz 1:', error);
        }
      }

      // ===== TERCEIRA SEÇÃO: MATRIZ CNH MEIO =====
      if (fs.existsSync(data.foto2Path)) {
        try {
          doc.image(data.foto2Path, 50, startY + 520, { 
            fit: [400, 250],
            align: 'center',
            valign: 'center'
          });
        } catch (error) {
          console.log('Erro ao processar matriz 2:', error);
        }
      }

      // ===== NOVA PÁGINA PARA VERSO E QR CODE =====
      doc.addPage();

      // ===== QUARTA SEÇÃO: MATRIZ CNH VERSO =====
      if (fs.existsSync(data.foto3Path)) {
        try {
          doc.image(data.foto3Path, 50, 100, { 
            fit: [400, 250],
            align: 'center',
            valign: 'center'
          });
        } catch (error) {
          console.log('Erro ao processar matriz 3:', error);
        }
      }

      // ===== QUINTA SEÇÃO: QR CODE =====
      if (fs.existsSync(data.qrcodePath)) {
        try {
          doc.image(data.qrcodePath, 350, 370, { 
            fit: [150, 150],
            align: 'center',
            valign: 'center'
          });
        } catch (error) {
          console.log('Erro ao processar QR code:', error);
        }
      }

      // ===== INFORMAÇÕES ADICIONAIS =====
      doc.fontSize(10)
         .font('Helvetica')
         .text(`CPF: ${formatCpf(data.cpf)}`, 50, 370);
      
      doc.text(`UF: ${data.uf}`, 50, 390);
      
      doc.text(`Categoria: ${data.categoria}`, 50, 410);
      
      doc.text(`Validade: ${formatDateToBrazilian(data.dataValidade)}`, 50, 430);

      // ===== CÓDIGO MRZ (Machine Readable Zone) =====
      doc.fontSize(8)
         .font('Courier')
         .text('I<BRA' + data.numeroRegistro.slice(0, 10) + '<032<<<<<<<<<<<', 50, 550);
      
      const birthYear = data.dataNascimento.slice(2, 4);
      const birthMonth = data.dataNascimento.slice(5, 7);
      const birthDay = data.dataNascimento.slice(8, 10);
      const validYear = data.dataValidade.slice(2, 4);
      const validMonth = data.dataValidade.slice(5, 7);
      const validDay = data.dataValidade.slice(8, 10);
      
      doc.text(birthYear + birthMonth + birthDay + 'F' + validYear + validMonth + validDay + 'BRA<<<<<<<<<<4<', 50, 565);
      
      // Nome formatado para MRZ
      const nomeFormatted = data.nome.toUpperCase().replace(/\s+/g, '<');
      doc.text(nomeFormatted + '<'.repeat(Math.max(0, 30 - nomeFormatted.length)), 50, 580);

      // Finalizar PDF
      doc.end();

      stream.on('finish', () => {
        console.log(`✓ PDF gerado com sucesso: ${outputPath}`);
        resolve(`uploads/${pdfFileName}`);
      });

      stream.on('error', (error) => {
        console.error('Erro ao gerar PDF:', error);
        reject(error);
      });

    } catch (error) {
      console.error('Erro na geração do PDF:', error);
      reject(error);
    }
  });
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
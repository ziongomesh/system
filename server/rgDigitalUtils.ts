import { createCanvas, loadImage, registerFont } from 'canvas';
import * as fs from 'fs';
import * as path from 'path';
import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';

// Registrar fontes
try {
  registerFont(path.join(process.cwd(), 'public/fonts/tahoma.ttf'), { family: 'Tahoma' });
  registerFont(path.join(process.cwd(), 'public/fonts/notosans.ttf'), { family: 'NotoSansSymbols' });
  console.log('✅ Fontes registradas com sucesso');
} catch (error) {
  console.warn('⚠️ Erro ao registrar fontes:', error);
}

function dataHojeBR(): string {
  const d = new Date();
  return d.toLocaleDateString('pt-BR');
}

// Data atual
const hoje = new Date();
const dia = String(hoje.getDate()).padStart(2, '0');
const mes = String(hoje.getMonth() + 1).padStart(2, '0'); // mês começa em 0
const ano = hoje.getFullYear();

const dataAtualFormatada = `${dia}/${mes}/${ano}`;


// Função para formatar CPF
export function formatCPF(cpf: string): string {
  cpf = cpf.replace(/\D/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// Função para obter nome completo do estado
export function textoEstado(uf: string): string {
  const estados: { [key: string]: string } = {
    AC: 'Estado do Acre',
    AL: 'Estado de Alagoas',
    AP: 'Estado do Amapá',
    AM: 'Estado do Amazonas',
    BA: 'Estado da Bahia',
    CE: 'Estado do Ceará',
    DF: 'Distrito Federal',
    ES: 'Estado do Espírito Santo',
    GO: 'Estado de Goiás',
    MA: 'Estado do Maranhão',
    MT: 'Estado do Mato Grosso',
    MS: 'Estado do Mato Grosso do Sul',
    MG: 'Estado de Minas Gerais',
    PA: 'Estado do Pará',
    PB: 'Estado da Paraíba',
    PR: 'Estado do Paraná',
    PE: 'Estado de Pernambuco',
    PI: 'Estado do Piauí',
    RJ: 'Estado do Rio de Janeiro',
    RN: 'Estado do Rio Grande do Norte',
    RS: 'Estado do Rio Grande do Sul',
    RO: 'Estado de Rondônia',
    RR: 'Estado de Roraima',
    SC: 'Estado de Santa Catarina',
    SP: 'Estado de São Paulo',
    SE: 'Estado de Sergipe',
    TO: 'Estado do Tocantins',
  };
  return estados[uf.toUpperCase()] || `Estado de ${uf.toUpperCase()}`;
}

// Função para formatar nome no padrão MRZ
export function formatarNomeMRZ(nome: string): string {
  const nomeLimpo = nome.normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "") // Remove acentos
                        .toUpperCase()
                        .replace(/[^A-Z\s]/g, '') // Remove símbolos
                        .trim()
                        .replace(/\s+/g, '<');

  const nomeFormatado = `D<${nomeLimpo}<<<<<`;
  return nomeFormatado.slice(0, 44); // MRZ padrão: 44 caracteres por linha
}

// Interface para dados do RG
export interface RgDigitalData {
  padrao: string;
  nomeCompleto: string;
  nomeSocial?: string;
  cpf: string;
  dataNascimento: string;
  naturalidade: string;
  genero: string;
  nacionalidade: string;
  validade: string;
  uf: string;
  dataEmissao: string;
  local?: string;
  orgaoExpedidor?: string;
  pai?: string;
  mae?: string;
  senha: string;
  fotoPerfilPath?: string;
}

// Função para gerar QR Code
export async function gerarQRCode(cpf: string, senha: string): Promise<string> {
  const cpfNumerico = cpf.replace(/\D/g, '');
  
  // Garantir que a pasta uploads existe
  const uploadsDir = path.join(process.cwd(), 'public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  const linkQR = `https://govbr.consulta-rgdigital-vio.info/qr/index.php?cpf=${cpfNumerico}`;
  const qrCodePath = path.join(process.cwd(), 'public/uploads', `${cpfNumerico}qrcode.png`);
  
  await QRCode.toFile(qrCodePath, linkQR, {
    color: {
      dark: '#000000',
      light: '#ffffff'
    },
    width: 608,
    margin: 1,
    type: 'png'
  });
  
  return qrCodePath;
}

// Função para gerar as imagens do RG (frente e verso)
export async function gerarImagensRG(dados: RgDigitalData, qrCodePath: string, fotoPath?: string, assinaturaPath?: string): Promise<{ matriz1Path: string; matriz2Path: string }> {
  const cpfNumerico = dados.cpf.replace(/\D/g, '');
  
  // Garantir que a pasta uploads existe
  const uploadsDir = path.join(process.cwd(), 'public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // --- Gerar imagem da frente (matriz.png) ---
  const imagemBase = await loadImage(path.join(process.cwd(), 'public/templates/matriz.png'));
  const largura = imagemBase.width;
  const altura = imagemBase.height;

  const canvas = createCanvas(largura, altura);
  const ctx = canvas.getContext('2d');

  // Alta qualidade 
  ctx.patternQuality = 'best';
  ctx.quality = 'best';
  ctx.textDrawingMode = 'path';
  
  ctx.drawImage(imagemBase, 0, 0, largura, altura);

  // Estado em cinza centralizado (FUNCIONANDO!)
  ctx.font = '21px Tahoma';
  ctx.fillStyle = '#4A4A4D'; // Cinza oficial
  ctx.textAlign = 'center';
  ctx.fillText(textoEstado(dados.uf), largura / 2, 150);
  ctx.fillText('Secretaria de Segurança Pública da Unidade de Federação', largura / 2, 175);

  // Foto do perfil (EXATAMENTE como seu código Node.js)
  if (fotoPath && fs.existsSync(fotoPath)) {
    const foto = await loadImage(fotoPath);
    ctx.drawImage(foto, 159, 287, 241, 299);
  } else {
    ctx.fillStyle = '#F0F0F0';
    ctx.fillRect(130, 250, 270, 340);
    ctx.strokeStyle = '#AAAAAA';
    ctx.lineWidth = 2;
    ctx.strokeRect(130, 250, 270, 340);
  }

  // DEPOIS - Textos na frente em preto (EXATAMENTE como seu código Node.js)
  ctx.textAlign = 'left';
  ctx.font = '21px NotoSansSymbols';
  ctx.fillStyle = '#000000';

  ctx.fillText(dados.nomeSocial || '', 436, 365);
  ctx.fillText(dados.nomeCompleto, 436, 275);
  ctx.fillText(formatCPF(dados.cpf), 436, 455);
  ctx.fillText(dados.dataNascimento.split('-').reverse().join('/'), 436, 515);
  ctx.fillText(dados.naturalidade, 436, 575);
  ctx.fillText(dados.genero, 829, 455);
  ctx.fillText(dados.nacionalidade, 829, 515);
  ctx.fillText(dados.validade.split('-').reverse().join('/'), 829, 575);

  // Assinatura (EXATAMENTE como seu código Node.js)
  if (assinaturaPath && fs.existsSync(assinaturaPath)) {
    const assinatura = await loadImage(assinaturaPath);
    const escala = Math.min(279 / assinatura.width, 52 / assinatura.height);
    ctx.drawImage(assinatura, 491, 640, assinatura.width * escala, assinatura.height * escala);
  }

  // --- Gerar imagem do verso (matriz2.png) ---
  const imagemBase2 = await loadImage(path.join(process.cwd(), 'public/templates/matriz2.png'));
  const canvas2 = createCanvas(imagemBase2.width, imagemBase2.height);
  const ctx2 = canvas2.getContext('2d');

  ctx2.drawImage(imagemBase2, 0, 0, imagemBase2.width, imagemBase2.height);

  // QR Code no verso
  const qrImage = await loadImage(qrCodePath);
  ctx2.drawImage(qrImage, 54, 127, 282, 282); // Posição e tamanho corretos

  // Dados no verso
  ctx2.font = '21px Tahoma';
  ctx2.fillStyle = '#000000';
  ctx2.textAlign = 'left';

  ctx2.fillText(dados.pai || '', 338.89, 170);
  ctx2.fillText(dados.mae || '', 338.89, 230);
  ctx2.fillText(dados.orgaoExpedidor || '', 338.89, 328);
  ctx2.fillText(dados.local || '', 338.89, 432);

  const dataEmissaoFormatada = dados.dataEmissao.split('-').reverse().join('/');
  ctx2.fillText(dataEmissaoFormatada, 728, 432);

  // Salvar as imagens geradas na pasta uploads
  const matriz1Path = path.join(process.cwd(), 'public/uploads', `${cpfNumerico}matriz.png`);
  const matriz2Path = path.join(process.cwd(), 'public/uploads', `${cpfNumerico}matriz2.png`);

  const buffer1 = canvas.toBuffer('image/png');
  fs.writeFileSync(matriz1Path, buffer1);

  const buffer2 = canvas2.toBuffer('image/png');
  fs.writeFileSync(matriz2Path, buffer2);

  console.log(`✅ Imagens geradas:\n - ${matriz1Path}\n - ${matriz2Path}`);

  return { matriz1Path, matriz2Path };
}

// Função para gerar PDF completo
export async function gerarPDFcomBackground(cpfNumerico: string, qrCodePath: string, outputPath: string, dados: RgDigitalData, assinaturaPath?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [595.28, 841.89], // A4 em pontos
      margins: { top: 0, bottom: 0, left: 0, right: 0 }
    });

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    try {
      const backgroundPath = path.join(process.cwd(), 'public/templates/matrizpdf.png');

      if (fs.existsSync(backgroundPath)) {
        // Fundo
        doc.image(backgroundPath, 0, 0, { width: 595.28, height: 841.89 });

        // QR Code em duas posições
        if (fs.existsSync(qrCodePath)) {
          // qr code primário
          const qrX = 462 * 0.85;
          const qrY = 90 * 0.85;
          const qrSize = 180 * 0.85;
          doc.image(qrCodePath, qrX, qrY, { width: qrSize, height: qrSize });

          // segundo qrcode
          doc.image(qrCodePath, 39, 314, { width: 57, height: 57 });
        }

        // Foto do perfil (se enviada)
        if (dados.fotoPerfilPath && fs.existsSync(dados.fotoPerfilPath)) {
          // Primeira foto no lugar original
          doc.image(dados.fotoPerfilPath, 35, 137.5, { width: 69, height: 86 }); //35, 137

          // Segunda foto na nova posição pedida
          doc.image(dados.fotoPerfilPath, 297, 302.5, { width: 28, height: 32 }); //297, 302
        }

        // Fonte NotoSans (se disponível) ou padrão
        try {
          doc.font(path.join(process.cwd(), 'public/fonts/notosans.ttf'));
        } catch (error) {
          console.warn('⚠️ Fonte notosans.ttf não encontrada, usando padrão');
        }
        doc.fillColor('#000000')
           .fontSize(7);

        // FOLHA 1 DO PDF
        doc.text(dados.nomeCompleto, 112, 143); 
        doc.text(dados.nomeSocial || '', 112, 169);
        doc.text(formatCPF(dados.cpf), 112, 189);
        doc.text(dados.dataNascimento.split('-').reverse().join('/'), 112, 209);
        doc.text(dados.naturalidade, 112, 228);

        doc.text(dados.genero, 231, 183);
        doc.text(dados.nacionalidade, 231, 203);
        doc.text(dados.validade.split('-').reverse().join('/'), 231, 222); // 235

        // FOLHA 2 DO PDF
        doc.text(dados.pai || '', 112, 305);
        doc.text(dados.mae || '', 112, 322);
        
        doc.text(dados.orgaoExpedidor || '', 112, 345);
        doc.text(dados.local || '', 112, 364);
        doc.text(dados.dataEmissao.split('-').reverse().join('/'), 228, 364); //342
        
        // Textos estáticos
        //doc.text('SOLTEIRO(A)', 25, 580);
        doc.fontSize(9).text(dataAtualFormatada, 217, 23.5);


        const nomeEstadoPDF = textoEstado(dados.uf).toUpperCase();

        doc
        .fontSize(8)
        .fillColor('#393738')
        .text(nomeEstadoPDF, 140, 98);

        ////////////////////////////////////////////////////////////////////////////////////////
        const secretariaEstado = `SECRETARIA DE SEGURANÇA DA UNIDADE DA FEDERAÇÃO`;

        doc
          .fontSize(8)
          .fillColor('#393738')
          .text(secretariaEstado, 82, 108);

        // ------------------ LINHAS MRZ ------------------
        const linha1 = 'IDBRA5398762281453987622814<<0';
        const linha2 = '051120M340302BRA<<<<<<<<<<<<<2';
        const linha3 = formatarNomeMRZ(dados.nomeCompleto);

        // Fonte Courier para MRZ
        doc
          .font(path.join(process.cwd(), 'public/fonts/courier.ttf'))
          .fontSize(10)
          .fillColor('#393738');

        // Imprimir as três linhas MRZ
        doc.text(linha1, 65, 420, { lineBreak: false });
        doc.text(linha2, 65, 430, { lineBreak: false });
        doc.text(linha3, 62, 440, { lineBreak: false });


        // Assinatura do pdf
        if (assinaturaPath && fs.existsSync(assinaturaPath)) {
          doc.image(assinaturaPath, 130, 237, { width: 110, height: 15 });//asssinatura superior
          doc.image(assinaturaPath, 20, 580, { width: 110, height: 15 });//assinatura inferior
        }

        
        console.log('✅ Dados e assinatura inseridos no PDF.');
      } else {
        console.warn(`⚠️ Arquivo de fundo não encontrado: ${backgroundPath}`);
      }

      doc.end();

      stream.on('finish', () => {
        console.log(`✅ PDF gerado em: ${outputPath}`);
        resolve();
      });

      stream.on('error', (err) => {
        console.error('❌ Erro ao gerar PDF:', err);
        reject(err);
      });

    } catch (error) {
      console.error('❌ Erro no processo de geração:', error);
      reject(error);
    }
  });
}

// Função principal para gerar RG Digital completo
export async function gerarRGDigitalCompleto(dados: RgDigitalData, fotoPath?: string, assinaturaPath?: string): Promise<{ qrCodePath: string; matriz1Path: string; matriz2Path: string; pdfPath: string }> {
  const cpfNumerico = dados.cpf.replace(/\D/g, '');
  
  try {
    // 1. Gerar QR Code
    const qrCodePath = await gerarQRCode(dados.cpf, dados.senha);
    
    // 2. Gerar imagens (frente e verso)
    const { matriz1Path, matriz2Path } = await gerarImagensRG(dados, qrCodePath, fotoPath, assinaturaPath);
    
    // 3. Gerar PDF na pasta uploads
    const pdfPath = path.join(process.cwd(), 'public/uploads', `${cpfNumerico}pdf.pdf`);
    const dadosComFoto = { ...dados, fotoPerfilPath: fotoPath };
    await gerarPDFcomBackground(cpfNumerico, qrCodePath, pdfPath, dadosComFoto, assinaturaPath);
    
    console.log(`🎉 RG Digital completo gerado para CPF: ${cpfNumerico}`);
    
    return {
      qrCodePath,
      matriz1Path,
      matriz2Path,
      pdfPath
    };
    
  } catch (error) {
    console.error('❌ Erro ao gerar RG Digital completo:', error);
    throw error;
  }
}
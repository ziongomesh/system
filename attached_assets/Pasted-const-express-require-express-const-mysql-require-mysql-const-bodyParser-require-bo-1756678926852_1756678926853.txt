const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const multer = require('multer');
const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));

registerFont(path.join(__dirname, 'fonts/tahoma.ttf'), { family: 'Tahoma' });
registerFont(path.join(__dirname, 'fonts/notosans.ttf'), { family: 'NotoSansSymbols' });

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'ventura',
  password: 'Al061176aa!@@',
  database: 'rgdigital',
});

function formatCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function textoEstado(uf) {
  const estados = {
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

function formatarNomeMRZ(nome) {
  const nomeLimpo = nome.normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "") // Remove acentos
                        .toUpperCase()
                        .replace(/[^A-Z\s]/g, '') // Remove símbolos
                        .trim()
                        .replace(/\s+/g, '<');

  const nomeFormatado = `D<${nomeLimpo}<<<<<`;
  return nomeFormatado.slice(0, 44); // MRZ padrão: 44 caracteres por linha
}

// Função para gerar PDF com matrizpdf.png como fundo e QR Code posicionado
async function gerarPDFcomBackground(cpfNumerico, qrCodePath, outputPath, dados, assinaturaPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [595.28, 841.89], // A4 em pontos
      margins: { top: 0, bottom: 0, left: 0, right: 0 }
    });

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    try {
      const backgroundPath = path.join(__dirname, 'templates/matrizpdf.png');

      if (fs.existsSync(backgroundPath)) {
        // Fundo
        doc.image(backgroundPath, 0, 0, { width: 595.28, height: 841.89 });

        // QR Code em duas posições
        if (fs.existsSync(qrCodePath)) {
          // QR Code na posição antiga
          const qrX = 530 * 0.75;
          const qrY = 140 * 0.75;
          const qrSize = 180 * 0.75;
          doc.image(qrCodePath, qrX, qrY, { width: qrSize, height: qrSize });

          // QR Code na nova posição (43x, 335y, tamanho 57x57)
          doc.image(qrCodePath, 45, 337, { width: 57, height: 57 });
        }

        // Foto do perfil (se enviada)
        if (dados.fotoPerfilPath && fs.existsSync(dados.fotoPerfilPath)) {
          // Primeira foto no lugar original
          doc.image(dados.fotoPerfilPath, 50, 158, { width: 58, height: 77 });

          // Segunda foto na nova posição pedida
          doc.image(dados.fotoPerfilPath, 303, 327, { width: 24, height: 30 });
        }

        // Fonte
        doc.font(path.join(__dirname, 'fonts/notosans.ttf'))
           .fillColor('#000000')
           .fontSize(8);

        // Textos
        doc.text(dados.nomeCompleto, 124, 159);
        doc.text(dados.nomeSocial || '', 124, 180);
        doc.text(formatCPF(dados.cpf), 124, 203);
        doc.text(dados.genero, 227, 203);
        doc.text(dados.dataNascimento.split('-').reverse().join('/'), 124, 219);
        doc.text(dados.nacionalidade, 227, 219);
        doc.text(dados.naturalidade, 124, 235);
        doc.text(dados.orgao_expedidor || '', 119, 363);
        doc.text(dados.local || '', 119, 388);
        doc.text(dados.data_emissao.split('-').reverse().join('/'), 227, 235);
        doc.text(dados.validade.split('-').reverse().join('/'), 248, 388);
        doc.text(dados.pai || '', 119, 327);
        doc.text(dados.mae || '', 119, 340);
        // textos estaticos
        doc.text('SOLTEIRO(A)', 37, 580);
        doc.text('NÃO', 224, 580);

        // ------------------ LINHAS MRZ ------------------
        // Exemplo fictício para as 2 primeiras linhas — personalize conforme necessidade
        const linha1 = 'IDBRA5398762281453987622814<<0';
        const linha2 = '051130M340302BRA<<<<<<<<<<<<<2';
        const linha3 = formatarNomeMRZ(dados.nomeCompleto);

        // Definir posição e fonte
        doc.fontSize(8).font(path.join(__dirname, 'fonts/notosans.ttf'));

        // Imprimir as três linhas MRZ
        doc.text(linha1, 88, 456, { lineBreak: false });
        doc.text(linha2, 88, 468, { lineBreak: false });
        doc.text(linha3, 88, 480, { lineBreak: false });

        // Assinatura
        if (assinaturaPath && fs.existsSync(assinaturaPath)) {
          doc.image(assinaturaPath, 39, 605, { width: 110, height: 15 });
        }

        // Apaga a foto perfil temporária após inserir no PDF
        if (dados.fotoPerfilPath && fs.existsSync(dados.fotoPerfilPath)) {
          fs.unlinkSync(dados.fotoPerfilPath);
        }
        
        console.log('✅ Dados e assinatura inseridos no PDF.');
      } else {
        console.warn(`⚠️ Arquivo de fundo não encontrado: ${backgroundPath}`);
      }

      doc.end();

      stream.on('finish', () => {
        // Apaga a assinatura temporária
        if (assinaturaPath && fs.existsSync(assinaturaPath)) {
          fs.unlinkSync(assinaturaPath);
        }
      
        console.log(`✅ PDF gerado em: ${outputPath}`);
        resolve();
      });

      stream.on('error', (err) => {
        reject(err);
      });

    } catch (err) {
      reject(err);
    }
  });
}

app.post('/gerar', upload.fields([
  { name: 'fotoPerfil', maxCount: 1 },
  { name: 'assinatura', maxCount: 1 }
]), async (req, res) => {
  const {
    nomeCompleto,
    orgao_expedidor,
    nomeSocial,
    cpf,
    dataNascimento,
    naturalidade,
    genero,
    nacionalidade,
    validade,
    uf,
    data_emissao,
    local,
    pai,
    mae,
    senha
  } = req.body;

  const cpfNumerico = cpf.replace(/\D/g, '');
  const linkQR = `http://192.168.0.6/rg3/qr/index.php?cpf=${cpfNumerico}`;
  const qrCodePath = path.join(__dirname, `${cpfNumerico}qrcode.png`); // Aqui o nome do QR code como pediu

  // --- Salvar foto do perfil temporariamente (caso enviada) ---
  let fotoPerfilPath = null;
  if (req.files['fotoPerfil'] && req.files['fotoPerfil'][0]) {
    const fotoPerfilBuffer = req.files['fotoPerfil'][0].buffer;
    fotoPerfilPath = path.join(__dirname, `${cpfNumerico}_fotoPerfil.png`);
    fs.writeFileSync(fotoPerfilPath, fotoPerfilBuffer);
  }

  try {
    connection.query(
      'INSERT INTO rgs (nomeCompleto, nomeSocial, cpf, dataNascimento, naturalidade, genero, nacionalidade, validade, uf, data_emissao, local, orgao_expedidor, pai, mae, senha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        nomeCompleto,
        nomeSocial,
        cpf,
        dataNascimento,
        naturalidade,
        genero,
        nacionalidade,
        validade,
        uf,
        data_emissao,
        local || '',
        orgao_expedidor || '',
        pai || '',
        mae || '',
        senha || ''
      ],
      async (err, result) => {
        if (err) {
          console.error('Erro ao inserir no banco:', err);
          // Apagar fotoPerfil temporária se existir
          if (fotoPerfilPath && fs.existsSync(fotoPerfilPath)) {
            fs.unlinkSync(fotoPerfilPath);
          }
          return res.status(500).send('Erro no banco de dados');
        }

        // --- Gerar QR Code ---
        await QRCode.toFile(qrCodePath, linkQR, {
          color: {
            dark: '#000000',
            light: '#ffffff' // Transparente
          },
          width: 608,
          margin: 1,
          type: 'png'
        });
        

        console.log(`✅ QR Code salvo em: ${qrCodePath}`);

        // --- Salvar assinatura temporariamente (caso enviada) ---
        let assinaturaPath = null;
        if (req.files['assinatura'] && req.files['assinatura'][0]) {
          const assinaturaBuffer = req.files['assinatura'][0].buffer;
          assinaturaPath = path.join(__dirname, `${cpfNumerico}_assinatura.png`);
          fs.writeFileSync(assinaturaPath, assinaturaBuffer);
        }

        // --- Gerar PDF com background, QR Code e assinatura ---
        try {
          const pdfPath = path.join(__dirname, `${cpfNumerico}pdf.pdf`);

          await gerarPDFcomBackground(cpfNumerico, qrCodePath, pdfPath, {
            nomeCompleto,
            nomeSocial,
            cpf,
            dataNascimento,
            naturalidade,
            genero,
            nacionalidade,
            validade,
            uf,
            data_emissao,
            local,
            orgao_expedidor,
            pai,
            mae,
            fotoPerfilPath
          }, assinaturaPath);

          console.log(`✅ PDF com background personalizado gerado: ${pdfPath}`);
        } catch (err) {
          console.error('Erro ao gerar PDF:', err);
        }

        // --- Gerar imagem da frente (matriz.png) ---
        const imagemBase = await loadImage(path.join(__dirname, 'templates/matriz.png'));
        const largura = imagemBase.width;
        const altura = imagemBase.height;

        const canvas = createCanvas(largura, altura);
        const ctx = canvas.getContext('2d');

        // alta qualidade 
        ctx.patternQuality = 'best';
        ctx.quality = 'best';
        ctx.textDrawingMode = 'path';
        
        ctx.drawImage(imagemBase, 0, 0, largura, altura);

        ctx.font = '21px Tahoma';
        ctx.fillStyle = '#4A4A4D';
        ctx.textAlign = 'center';
        ctx.fillText(textoEstado(uf), largura / 2, 150);
        ctx.fillText('Secretaria de Segurança Pública da Unidade de Federação', largura / 2, 175);

        if (req.files['fotoPerfil'] && req.files['fotoPerfil'][0]) {
          const foto = await loadImage(req.files['fotoPerfil'][0].buffer);
          ctx.drawImage(foto, 159, 287, 241, 299);
        } else {
          ctx.fillStyle = '#F0F0F0';
          ctx.fillRect(130, 250, 270, 340);
          ctx.strokeStyle = '#AAAAAA';
          ctx.lineWidth = 2;
          ctx.strokeRect(130, 250, 270, 340);
        }

        ctx.textAlign = 'left';
        ctx.font = '21px NotoSansSymbols';
        ctx.fillStyle = '#000000';

        ctx.fillText(nomeSocial || '', 436, 365);
        ctx.fillText(nomeCompleto, 436, 275);
        ctx.fillText(formatCPF(cpf), 436, 455);
        ctx.fillText(dataNascimento.split('-').reverse().join('/'), 436, 515);
        ctx.fillText(naturalidade, 436, 575);
        ctx.fillText(genero, 829, 455);
        ctx.fillText(nacionalidade, 829, 515);
        ctx.fillText(validade.split('-').reverse().join('/'), 829, 575);

        if (req.files['assinatura'] && req.files['assinatura'][0]) {
          const assinatura = await loadImage(req.files['assinatura'][0].buffer);
          const escala = Math.min(279 / assinatura.width, 52 / assinatura.height);
          ctx.drawImage(assinatura, 491, 640, assinatura.width * escala, assinatura.height * escala);
        }

        // ** REMOVIDO: QR Code na matriz1 **
        // Antes estava assim:
        // const qrImage = await loadImage(qrCodePath);
        // ctx.drawImage(qrImage, 588, 335, 150, 150);

        // --- Gerar imagem do verso (matriz2.png) ---
        // --- Gerar imagem do verso (matriz2.png) ---
        const imagemBase2 = await loadImage(path.join(__dirname, 'templates/matriz2.png'));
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

        ctx2.fillText(pai || '', 338.89, 170);
        ctx2.fillText(mae || '', 338.89, 230);
        ctx2.fillText(orgao_expedidor || '', 338.89, 328);
        ctx2.fillText(local || '', 338.89, 432);

        const dataEmissaoFormatada = data_emissao.split('-').reverse().join('/');
        ctx2.fillText(dataEmissaoFormatada, 728, 432);


        // Salvar as imagens geradas
        const matriz1Path = path.join(__dirname, `${cpfNumerico}matriz.png`);
        const matriz2Path = path.join(__dirname, `${cpfNumerico}matriz2.png`);

        const buffer1 = canvas.toBuffer('image/png');
        fs.writeFileSync(matriz1Path, buffer1);

        const buffer2 = canvas2.toBuffer('image/png');
        fs.writeFileSync(matriz2Path, buffer2);

        console.log(`✅ Imagens geradas:\n - ${matriz1Path}\n - ${matriz2Path}`);

        // Apagar arquivos temporários (assinatura e foto) depois do uso (já feitos acima)

        res.send('RG digital gerado com sucesso!');
      }
    );
  } catch (err) {
    console.error('Erro no processo:', err);
    res.status(500).send('Erro interno do servidor');
  }
});

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000');
});

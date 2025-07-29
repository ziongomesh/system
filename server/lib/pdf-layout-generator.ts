import { createCanvas, loadImage } from 'canvas';
import fs from 'fs';
import path from 'path';

export interface CnhPdfLayoutData {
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
  matriz1Path: string; // Matriz CNH Final (Frente)
  matriz2Path: string; // Matriz CNH Meio  
  matriz3Path: string; // Matriz CNH Verso
  qrcodePath?: string; // QR Code (opcional)
}

export async function generateCnhPdfLayout(data: CnhPdfLayoutData): Promise<string> {
  try {
    console.log('🎨 Gerando PDF com layout específico...');
    
    // Criar canvas tamanho A4 (595x842 pontos = 210x297mm em 72 DPI)
    const canvas = createCanvas(595, 842);
    const ctx = canvas.getContext('2d');
    
    // Fundo branco
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 595, 842);
    
    // ===== COORDENADAS BASEADAS NO LAYOUT FORNECIDO =====
    
    // Matriz 1 (FINAL) - posição específica conforme coordenadas fornecidas
    const matriz1X = 117;   // Coordenada X específica
    const matriz1Y = 246;   // Coordenada Y específica
    
    // QR Code - posição específica conforme coordenadas fornecidas
    const qrX = 1379;    // Coordenada X específica
    const qrY = 397;     // Coordenada Y específica
    const qrSize = 100;  // Tamanho do QR code

    // Matriz 2 (MEIO) - posição específica conforme coordenadas fornecidas
    const matriz2X = 117;   // Coordenada X específica
    const matriz2Y = 1010;  // Coordenada Y específica

    // Matriz 3 (VERSO) - posição específica conforme coordenadas fornecidas
    const matriz3X = 117;   // Coordenada X específica
    const matriz3Y = 1774;  // Coordenada Y específica

    // Tamanho padrão das matrizes CNH
    const matrizWidth = 200;  // Largura da matriz
    const matrizHeight = 120; // Altura da matriz
    
    // ===== INSERIR MATRIZ 1 (FINAL) - TOPO =====
    const matriz1FullPath = path.join(process.cwd(), 'public', data.matriz1Path);
    console.log('🔍 Procurando Matriz 1 em:', matriz1FullPath);
    if (fs.existsSync(matriz1FullPath)) {
      try {
        const matriz1Image = await loadImage(matriz1FullPath);
        ctx.drawImage(matriz1Image, matriz1X, matriz1Y, matrizWidth, matrizHeight);
        console.log(`✓ Matriz 1 (FINAL) inserida na posição: x=${matriz1X}, y=${matriz1Y}`);
      } catch (error) {
        console.log('❌ Erro ao inserir matriz 1:', error);
      }
    } else {
      console.warn('⚠️ Matriz 1 não encontrada:', matriz1FullPath);
      // Desenhar retângulo vermelho para debug
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(matriz1X, matriz1Y, matrizWidth, matrizHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText('MATRIZ 1 NÃO ENCONTRADA', matriz1X + 10, matriz1Y + 20);
    }

    // ===== INSERIR QR CODE - LADO DIREITO DO TOPO =====
    if (data.qrcodePath) {
      const qrFullPath = path.join(process.cwd(), 'public', data.qrcodePath);
      if (fs.existsSync(qrFullPath)) {
        try {
          const qrImage = await loadImage(qrFullPath);
          ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
          console.log(`✓ QR Code inserido na posição: x=${qrX}, y=${qrY}, tamanho=${qrSize}`);
        } catch (error) {
          console.log('Erro ao inserir QR code:', error);
        }
      }
    }

    // ===== INSERIR MATRIZ 2 (MEIO) - MEIO DA PÁGINA =====
    const matriz2FullPath = path.join(process.cwd(), 'public', data.matriz2Path);
    console.log('🔍 Procurando Matriz 2 em:', matriz2FullPath);
    if (fs.existsSync(matriz2FullPath)) {
      try {
        const matriz2Image = await loadImage(matriz2FullPath);
        ctx.drawImage(matriz2Image, matriz2X, matriz2Y, matrizWidth, matrizHeight);
        console.log(`✓ Matriz 2 (MEIO) inserida na posição: x=${matriz2X}, y=${matriz2Y}`);
      } catch (error) {
        console.log('❌ Erro ao inserir matriz 2:', error);
      }
    } else {
      console.warn('⚠️ Matriz 2 não encontrada:', matriz2FullPath);
      // Desenhar retângulo vermelho para debug
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(matriz2X, matriz2Y, matrizWidth, matrizHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText('MATRIZ 2 NÃO ENCONTRADA', matriz2X + 10, matriz2Y + 20);
    }

    // ===== INSERIR MATRIZ 3 (VERSO) - PARTE INFERIOR =====
    const matriz3FullPath = path.join(process.cwd(), 'public', data.matriz3Path);
    console.log('🔍 Procurando Matriz 3 em:', matriz3FullPath);
    if (fs.existsSync(matriz3FullPath)) {
      try {
        const matriz3Image = await loadImage(matriz3FullPath);
        ctx.drawImage(matriz3Image, matriz3X, matriz3Y, matrizWidth, matrizHeight);
        console.log(`✓ Matriz 3 (VERSO) inserida na posição: x=${matriz3X}, y=${matriz3Y}`);
      } catch (error) {
        console.log('❌ Erro ao inserir matriz 3:', error);
      }
    } else {
      console.warn('⚠️ Matriz 3 não encontrada:', matriz3FullPath);
      // Desenhar retângulo vermelho para debug
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(matriz3X, matriz3Y, matrizWidth, matrizHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText('MATRIZ 3 NÃO ENCONTRADA', matriz3X + 10, matriz3Y + 20);
    }

    // ===== ADICIONAR INFORMAÇÕES BÁSICAS (opcional) =====
    // Adicionar texto informativo no lado direito
    ctx.font = '12px Arial, sans-serif';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    
    const infoX = 350;
    const infoStartY = 200;
    const lineHeight = 20;
    
    ctx.fillText(`CPF: ${formatCpf(data.cpf)}`, infoX, infoStartY);
    ctx.fillText(`Nome: ${data.nome}`, infoX, infoStartY + lineHeight);
    ctx.fillText(`Categoria: ${data.categoria}`, infoX, infoStartY + lineHeight * 2);
    ctx.fillText(`UF: ${data.uf}`, infoX, infoStartY + lineHeight * 3);
    ctx.fillText(`Registro: ${data.numeroRegistro}`, infoX, infoStartY + lineHeight * 4);
    
    // Salvar como PNG
    const outputPath = `uploads/${data.cpf}_layout_complete.png`;
    const buffer = canvas.toBuffer('image/png');
    const fullOutputPath = path.join(process.cwd(), 'public', outputPath);
    fs.writeFileSync(fullOutputPath, buffer);
    
    console.log(`✅ PDF layout gerado: ${outputPath}`);
    return outputPath;
    
  } catch (error) {
    console.error('❌ Erro ao gerar PDF layout:', error);
    throw error;
  }
}

function formatCpf(cpf: string): string {
  if (!cpf || cpf.length !== 11) return cpf;
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
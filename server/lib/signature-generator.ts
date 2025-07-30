import { createCanvas, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';

// Função para registrar fonte para assinatura
function registerSignatureFont(fontName: string = 'shorelines-script'): string {
  const fontMap: Record<string, { file: string; family: string }> = {
    'alinea-incise': { file: 'alinea-incise.ttf', family: 'AlineaIncise' },
    'courier-view': { file: 'courier-view.ttf', family: 'CourierView' },
    'asul': { file: 'asul.ttf', family: 'Asul' },
    'shorelines-script': { file: 'shorelines-script-bold.otf', family: 'ShorelinesScript' },
    'custom': { file: 'custom.ttf', family: 'CustomFont' }
  };

  const selectedFont = fontMap[fontName] || fontMap['shorelines-script'];
  
  try {
    const fontPath = path.join(process.cwd(), 'public', 'fonts', selectedFont.file);
    if (fs.existsSync(fontPath)) {
      registerFont(fontPath, { family: selectedFont.family });
      console.log(`✓ Fonte ${selectedFont.family} carregada para assinatura:`, fontPath);
      return selectedFont.family;
    } else {
      console.log(`⚠️ Fonte ${selectedFont.file} não encontrada, usando fallback`);
      return 'cursive';
    }
  } catch (error) {
    console.log(`❌ Erro ao carregar fonte ${selectedFont.family} para assinatura:`, error);
    return 'cursive';
  }
}

interface SignatureOptions {
  name: string;
  outputPath: string;
  fontFamily?: string;
  fontSize?: number;
  width?: number;
  height?: number;
  color?: string;
}

export async function generateSignature(options: SignatureOptions): Promise<string> {
  const {
    name,
    outputPath,
    fontFamily = 'shorelines-script',
    fontSize = 60,
    width = 500,
    height = 150,
    color = '#000000'
  } = options;

  try {
    console.log(`🖋️ Gerando assinatura: "${name}"`);
    console.log(`📝 FORÇANDO uso da fonte Shorelines Script Bold para assinatura (ignorando seleção: ${fontFamily})`);
    
    // SEMPRE usar Shorelines Script Bold para assinatura, independente da fonte selecionada
    const loadedFontFamily = registerSignatureFont('shorelines-script');
    
    // Criar canvas
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    
    // Fundo transparente
    ctx.clearRect(0, 0, width, height);
    
    // Configurar fonte e estilo
    ctx.font = `${fontSize}px ${loadedFontFamily}, cursive`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Adicionar sombra sutil para efeito de assinatura
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
    ctx.shadowBlur = 2;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    
    // Desenhar nome como assinatura
    const x = width / 2;
    const y = height / 2;
    ctx.fillText(name, x, y);
    
    // Salvar como PNG
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(outputPath, buffer);
    
    console.log(`✅ Assinatura gerada com sucesso: ${outputPath}`);
    return outputPath;
    
  } catch (error) {
    console.error(`❌ Erro ao gerar assinatura:`, error);
    throw new Error(`Falha na geração da assinatura: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}
interface CnhVersoData {
  matrizFinal?: string;
  fontePersonalizada?: string;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadFont(fontName?: string): Promise<string> {
  const fontMap: Record<string, { file: string; family: string }> = {
    'alinea-incise': { file: '/fonts/alinea-incise.ttf', family: 'AlineaIncise' },
    'courier-view': { file: '/fonts/courier-view.ttf', family: 'CourierView' },
    'asul': { file: '/fonts/asul.ttf', family: 'Asul' },
    'shorelines-script': { file: '/fonts/shorelines-script-bold.otf', family: 'ShorelinesScript' },
    'custom': { file: '/fonts/custom.ttf', family: 'CustomFont' }
  };

  const selectedFont = fontMap[fontName || 'custom'] || fontMap['custom'];

  try {
    const font = new FontFace(selectedFont.family, `url(${selectedFont.file})`);
    const loadedFont = await font.load();
    document.fonts.add(loadedFont);
    console.log(`✓ Fonte ${selectedFont.family} carregada com sucesso para matriz verso`);
    return selectedFont.family;
  } catch (error) {
    console.warn(`⚠️ Erro ao carregar fonte ${selectedFont.family}, usando Courier New:`, error);
    return 'Courier New';
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  try {
    const templateImg = await loadImage('/images/limpa3.png');
    ctx.drawImage(templateImg, 0, 0, 1011, 740);
  } catch (error) {
    console.error('Erro ao carregar template:', error);
    // Fallback: criar um retângulo cinza
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 1011, 740);
    ctx.strokeStyle = '#ccc';
    ctx.strokeRect(0, 0, 1011, 740);
  }
}

function drawMrzText(ctx: CanvasRenderingContext2D, data: CnhVersoData, fontFamily: string): void {
  // Configurar fonte para MRZ
  ctx.font = `bold 32px "${fontFamily}", Asul, monospace`;
  ctx.fillStyle = '#373435';
  ctx.textAlign = 'left';
  
  // Posicionar o texto MRZ conforme template
  const x = 127;
  const y = 545;
  
  // Usar matrizFinal ou um placeholder padrão
  const mrzText = data.matrizFinal || 'FELIPE<<DA<<SILVA<<<<<<<';
  
  ctx.fillText(mrzText, x, y);
}

export async function generateCNHVerso(canvas: HTMLCanvasElement, data: CnhVersoData): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context not available');
  }

  // Definir dimensões do canvas
  canvas.width = 1011;
  canvas.height = 740;

  // Carregar fonte personalizada
  const fontFamily = await loadFont(data.fontePersonalizada);

  // Desenhar template de fundo
  await drawTemplate(ctx);

  // Desenhar texto MRZ
  drawMrzText(ctx, data, fontFamily);
}
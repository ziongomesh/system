interface CnhVersoData {
  matrizFinal?: string;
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

async function loadFont(): Promise<void> {
  return new Promise((resolve) => {
    try {
      if (document.fonts.check('12px "Asul", "Arial", sans-serif')) {
        console.log('Asul font already loaded for verso');
        resolve();
        return;
      }

      const asulFont = new FontFace('Asul', 'url(https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2)');
      asulFont.load().then(() => {
        document.fonts.add(asulFont);
        console.log('✓ Asul font loaded for CNH verso');
        resolve();
      }).catch(() => {
        console.log('Asul font failed for verso, using system fallback');
        resolve();
      });
    } catch (error) {
      console.warn('Font loading error for verso:', error);
      resolve();
    }
  });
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

function drawMrzText(ctx: CanvasRenderingContext2D, data: CnhVersoData): void {
  // Configurar fonte para MRZ - usar apenas Asul conforme solicitado
  ctx.font = 'bold 32px "Asul", "Arial", sans-serif';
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

  try {
    // Carregar fonte personalizada
    await loadFont();
  } catch (error) {
    console.warn('Erro ao carregar fonte personalizada, usando fonte padrão');
  }

  // Desenhar template de fundo
  await drawTemplate(ctx);

  // Desenhar texto MRZ
  drawMrzText(ctx, data);
}
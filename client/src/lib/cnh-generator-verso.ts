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

    // Verifica se já está carregada
    if (document.fonts.check('12px "Courier Prime"')) {
      console.log('Courier Prime já carregada');
      resolve();
      return;
    }

    const font = new FontFace(
      'Courier Prime',
      'url(/assets/CourierPrime.ttf)'
    );

    font.load()
      .then(() => {
        document.fonts.add(font);
        console.log('Courier Prime carregada com sucesso');
        resolve();
      })
      .catch((err) => {
        console.warn('Falha ao carregar Courier Prime, usando fallback monospace', err);
        resolve();
      });
  });
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  try {
    const templateImg = await loadImage('/images/limpa3.png');
    ctx.drawImage(templateImg, 0, 0, 1011, 740);
  } catch (error) {
    console.error('Erro ao carregar template:', error);

    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 1011, 740);
    ctx.strokeStyle = '#ccc';
    ctx.strokeRect(0, 0, 1011, 740);
  }
}

function drawMrzText(ctx: CanvasRenderingContext2D, data: CnhVersoData): void {
  ctx.font = 'bold 32px "Courier Prime", monospace';
  ctx.fillStyle = '#373435';
  ctx.textAlign = 'left';

  // Linha 1 (fixa)
  ctx.fillText(
    'I<BRA069082717<432<<<<<<<<<',
    200.49,
    446.02
  );

  // Linha 2 (fixa)
  ctx.fillText(
    '9405253M1206157BRA<<<<<<<<4',
    200.49,
    493.26
  );

  // Linha 3 (variável)
  const mrzText = data.matrizFinal || 'FELIPE<<DA<<SILVA<<<<<<<';

  ctx.fillText(
    mrzText,
    201.49,
    538.84
  );
}

export async function generateCNHVerso(
  canvas: HTMLCanvasElement,
  data: CnhVersoData
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context not available');
  }

  canvas.width = 1011;
  canvas.height = 740;

  try {
    await loadFont();
  } catch (error) {
    console.warn('Erro ao carregar fonte Courier Prime');
  }

  await drawTemplate(ctx);

  drawMrzText(ctx, data);
}

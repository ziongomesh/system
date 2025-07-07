interface CnhMeioData {
  obs?: string;
  localEmissao?: string;
  espelho?: string;
  numeroRenach?: string;
  numeroHabilitacao?: string;
  estadoExtenso?: string;
  categoria?: string;
  hab?: string;
  dataEmissao?: string;
  dataValidade?: string;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadFont(): Promise<void> {
  return new Promise((resolve) => {
    if (document.fonts.check('12px Asul')) {
      console.log('Asul font already loaded');
      resolve();
      return;
    }

    const font = new FontFace('Asul', 'url(/fonts/Asul.ttf)');
    font.load().then(() => {
      document.fonts.add(font);
      console.log('Asul font loaded');
      resolve();
    }).catch(() => {
      console.warn('Failed to load Asul font, using fallback');
      resolve();
    });
  });
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  try {
    const templateImg = await loadImage('/images/limpa2.png');
    ctx.drawImage(templateImg, 0, 0, 1011, 740);
  } catch (error) {
    console.error('Error loading template:', error);
    // Draw a placeholder background
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 1011, 740);
  }
}

function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  
  // Se já está no formato DD/MM/YYYY, retorna como está
  if (dateStr.includes('/')) {
    return dateStr;
  }
  
  // Se está no formato YYYY-MM-DD, converte para DD/MM/YYYY
  if (dateStr.includes('-')) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  
  return dateStr;
}

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhMeioData): void {
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 14px Asul, Arial, sans-serif';
  
  // Formatar data para formato brasileiro
  const dataFormatada = formatDateToBrazilian(data.hab || data.dataEmissao || '10/11/2020');
  
  // Campos de data das categorias - lado esquerdo
  if (data.categoria?.includes('ACC')) {
    ctx.fillText(dataFormatada, 310, 75); // ACC
  }
  if (data.categoria?.includes('A')) {
    ctx.fillText(dataFormatada, 312, 105); // A
  }
  if (data.categoria?.includes('A1')) {
    ctx.fillText(dataFormatada, 310, 140); // A1
  }
  if (data.categoria?.includes('B')) {
    ctx.fillText(dataFormatada, 312, 172); // B
  }
  if (data.categoria?.includes('B1')) {
    ctx.fillText(dataFormatada, 310, 213); // B1
  }
  if (data.categoria?.includes('C')) {
    ctx.fillText(dataFormatada, 310, 248); // C
  }
  if (data.categoria?.includes('C1')) {
    ctx.fillText(dataFormatada, 310, 281); // C1
  }
  
  // Campos de data das categorias - lado direito
  if (data.categoria?.includes('D')) {
    ctx.fillText(dataFormatada, 725, 75); // D
  }
  if (data.categoria?.includes('D1')) {
    ctx.fillText(dataFormatada, 725, 110); // D1
  }
  if (data.categoria?.includes('BE')) {
    ctx.fillText(dataFormatada, 725, 145); // BE
  }
  if (data.categoria?.includes('CE')) {
    ctx.fillText(dataFormatada, 725, 180); // CE
  }
  if (data.categoria?.includes('C1E')) {
    ctx.fillText(dataFormatada, 725, 213); // C1E
  }
  if (data.categoria?.includes('DE')) {
    ctx.fillText(dataFormatada, 725, 248); // DE
  }
  if (data.categoria?.includes('D1E')) {
    ctx.fillText(dataFormatada, 725, 281); // D1E
  }
  
  // Observações
  ctx.font = 'bold 20px Asul, Arial, sans-serif';
  ctx.fillText(data.obs || '', 185, 360);
  
  // Local
  ctx.font = 'bold 22px Asul, Arial, sans-serif';
  ctx.fillText(data.localEmissao || '', 185, 580);
  
  // Espelho da CNH (rotacionado)
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 60px Asul, Arial, sans-serif';
  ctx.fillText(data.espelho || '', 0, 0);
  ctx.restore();
  
  // Assinatura digital
  ctx.font = 'bold 20px Asul, Arial, sans-serif';
  ctx.fillText(data.numeroRenach || '', 780, 580);
  ctx.fillText(data.numeroRenach ? data.numeroRenach + '1454' : '', 780, 600);
  
  // Estado por extenso
  ctx.font = 'bold 40px Asul, Arial, sans-serif';
  ctx.fillText(data.estadoExtenso || '', 390, 670);
}

export async function generateCNHMeio(canvas: HTMLCanvasElement, data: CnhMeioData): Promise<void> {
  await loadFont();
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }
  
  // Set canvas dimensions
  canvas.width = 1011;
  canvas.height = 740;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw template
  await drawTemplate(ctx);
  
  // Draw texts
  drawTexts(ctx, data);
  
  // Draw assinatura1 e assinatura2 APENAS na matriz 2
  ctx.font = 'bold 20px Asul, Arial';
  ctx.fillStyle = 'black';
  ctx.textAlign = 'left';
  
  // assinatura1 (numeroHabilitacao) x="780" y="580"
  const numeroHabilitacao = data.numeroHabilitacao || '87474778412';
  ctx.fillText(numeroHabilitacao, 780, 580);
  
  // assinatura2 (numeroRenach) x="780" y="600"  
  const numeroRenach = data.numeroRenach || '32323232'; // Corrigido para não terminar em 1454
  ctx.fillText(numeroRenach, 780, 600);
}
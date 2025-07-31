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
  codigo_seguranca?: string;
  renach?: string;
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
    try {
      if (document.fonts.check('12px CustomCNH')) {
        console.log('CustomCNH font already loaded');
        resolve();
        return;
      }

      const customFont = new FontFace('CustomCNH', 'url(/fonts/custom-cnh.ttf)');
      customFont.load().then(() => {
        document.fonts.add(customFont);
        console.log('✓ CustomCNH font loaded for CNH meio');
        resolve();
      }).catch(() => {
        console.log('Custom font failed, using system fallback');
        resolve();
      });
    } catch (error) {
      console.warn('Font loading error:', error);
      resolve();
    }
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

// Function to determine LIMPA2 category based on input
function getCategoriaLimpa2(categoria: string): string {
  if (!categoria) return '';
  
  const categoriaUpper = categoria.toUpperCase();
  
  // A → LIMPA2 fica A (individual)
  if (categoriaUpper === 'A') {
    return 'A';
  }
  
  // B → LIMPA2 fica B (individual)
  if (categoriaUpper === 'B') {
    return 'B';
  }
  
  // C → LIMPA2 fica B, C
  if (categoriaUpper === 'C') {
    return 'B, C';
  }
  
  // D → LIMPA2 fica B, C, D
  if (categoriaUpper === 'D') {
    return 'B, C, D';
  }
  
  // E → LIMPA2 fica B, C, D, DIE
  if (categoriaUpper === 'E') {
    return 'B, C, D, DIE';
  }
  
  return categoriaUpper; // fallback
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

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhMeioData, selectedFont: string = 'Asul'): void {
  // Cor padrão para textos normais
  ctx.fillStyle = '#000000';
  ctx.font = `bold 14px CustomCNH, ${selectedFont}, Arial, sans-serif`;
  
  // Sempre usar a data de validade para todas as categorias
  const dataFormatada = formatDateToBrazilian(data.dataValidade || '10/11/2020');
  
  // Get LIMPA2 category distribution based on user input
  const categoriaLimpa2 = getCategoriaLimpa2(data.categoria || '');
  console.log('LIMPA2 categoria applied:', categoriaLimpa2);
  
  // Configurar cor vermelha para datas de validade
  ctx.fillStyle = '#ED3237';
  
  // Campos de data das categorias - lado esquerdo (coordenadas atualizadas)
  if (categoriaLimpa2.includes('A')) {
    ctx.fillText(dataFormatada, 409, 105); // A
  }
  if (categoriaLimpa2.includes('B')) {
    ctx.fillText(dataFormatada, 409, 172); // B
  }
  if (categoriaLimpa2.includes('C')) {
    ctx.fillText(dataFormatada, 409, 240); // C
  }
  
  // Campos de data das categorias - lado direito (coordenadas atualizadas)
  if (categoriaLimpa2.includes('D')) {
    ctx.fillText(dataFormatada, 825, 70); // D
  }
  if (categoriaLimpa2.includes('DIE')) {
    ctx.fillText(dataFormatada, 825, 274); // DIE
  }
  
  // Restaurar cor preta para os outros textos
  ctx.fillStyle = '#000000';
  
  // Observações
  ctx.font = `bold 15px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.obs || '', 179, 340);
  
  // Local
  ctx.font = `bold 22px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.localEmissao || '', 185, 580);
  
  // Espelho da CNH (rotacionado)
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = `bold 60px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.espelho || '', 0, 0);
  ctx.restore();
  
  // Código de segurança e RENACH (coordenadas e fontes atualizadas)
  ctx.font = `bold 20px CustomCNH, ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.font = `bold 19px CustomCNH, ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.renach || '', 780, 600);
  
  // Estado por extenso
  ctx.font = `bold 40px CustomCNH, ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.estadoExtenso || '', 390, 670);
}

export async function generateCNHMeio(canvas: HTMLCanvasElement, data: CnhMeioData & { selectedFont?: string }): Promise<void> {
  const selectedFont = data.selectedFont || 'Asul';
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
  drawTexts(ctx, data, selectedFont);
  
  // Matriz 2 não deve mais ter os campos assinatura1 e assinatura2
}
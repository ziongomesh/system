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

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhMeioData, selectedFont: string = 'Asul'): void {
  // Sempre usar a data de validade para todas as categorias
  const dataFormatada = formatDateToBrazilian(data.dataValidade || '10/11/2020');
  
  // Lógica para mostrar categorias baseada na categoria selecionada
  const categoria = data.categoria;
  
  // Definir cor preta para datas de validade das categorias
  ctx.fillStyle = '#000000'; // Black color for validity dates
  ctx.font = `bold 14px ${selectedFont}, Arial, sans-serif`;
  
  // Para categoria AC: mostra A, B, C
  if (categoria === 'AC') {
    ctx.fillText(dataFormatada, 409, 105); // A
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
  }
  // Para categoria AD: mostra A, B, C, D  
  else if (categoria === 'AD') {
    ctx.fillText(dataFormatada, 409, 105); // A
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
    ctx.fillText(dataFormatada, 825, 70); // D
  }
  // Para categoria AE: mostra A, B, C, D, E
  else if (categoria === 'AE') {
    ctx.fillText(dataFormatada, 409, 105); // A
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
    ctx.fillText(dataFormatada, 825, 70); // D
    ctx.fillText(dataFormatada, 825, 240); // DE (representando E)
  }
  // Para categoria C: mostra B, C
  else if (categoria === 'C') {
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
  }
  // Para categoria D: mostra B, C, D  
  else if (categoria === 'D') {
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
    ctx.fillText(dataFormatada, 825, 70); // D
  }
  // Para categoria E: mostra B, C, D, E (não há E específico, mas vamos usar DE)
  else if (categoria === 'E') {
    ctx.fillText(dataFormatada, 409, 172); // B
    ctx.fillText(dataFormatada, 409, 240); // C
    ctx.fillText(dataFormatada, 825, 70); // D
    ctx.fillText(dataFormatada, 825, 240); // DE (representando E)
  }
  // Categorias A, B, AB mantêm lógica original
  else if (categoria === 'A') {
    ctx.fillText(dataFormatada, 409, 105); // A
  }
  else if (categoria === 'B') {
    ctx.fillText(dataFormatada, 409, 172); // B
  }
  else if (categoria === 'AB') {
    ctx.fillText(dataFormatada, 409, 105); // A
    ctx.fillText(dataFormatada, 409, 172); // B
  }
  // Lógica original para outras categorias complexas
  else {
    // Campos de data das categorias - lado esquerdo (coordenadas atualizadas)
    if (data.categoria?.includes('ACC')) {
      ctx.fillText(dataFormatada, 409, 70); // ACC
    }
    if (data.categoria?.includes('A')) {
      ctx.fillText(dataFormatada, 409, 105); // A
    }
    if (data.categoria?.includes('A1')) {
      ctx.fillText(dataFormatada, 409, 139); // A1
    }
    if (data.categoria?.includes('B')) {
      ctx.fillText(dataFormatada, 409, 172); // B
    }
    if (data.categoria?.includes('B1')) {
      ctx.fillText(dataFormatada, 409, 206); // B1
    }
    if (data.categoria?.includes('C')) {
      ctx.fillText(dataFormatada, 409, 240); // C
    }
    if (data.categoria?.includes('C1')) {
      ctx.fillText(dataFormatada, 409, 274); // C1
    }
    
    // Campos de data das categorias - lado direito (coordenadas atualizadas)
    if (data.categoria?.includes('D')) {
      ctx.fillText(dataFormatada, 825, 70); // D
    }
    if (data.categoria?.includes('D1')) {
      ctx.fillText(dataFormatada, 825, 105); // D1
    }
    if (data.categoria?.includes('BE')) {
      ctx.fillText(dataFormatada, 825, 139); // BE
    }
    if (data.categoria?.includes('CE')) {
      ctx.fillText(dataFormatada, 825, 172); // CE
    }
    if (data.categoria?.includes('C1E')) {
      ctx.fillText(dataFormatada, 825, 206); // C1E
    }
    if (data.categoria?.includes('DE')) {
      ctx.fillText(dataFormatada, 825, 240); // DE
    }
    if (data.categoria?.includes('D1E')) {
      ctx.fillText(dataFormatada, 825, 274); // D1E
    }
  }
  
  // Mudar cor para preto para todos os outros textos (mantendo azul apenas para datas de validade acima)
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
  ctx.font = `bold 20px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.font = `bold 19px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.renach || '', 780, 600);
  
  // Estado por extenso
  ctx.font = `bold 40px ${selectedFont}, Arial, sans-serif`;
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
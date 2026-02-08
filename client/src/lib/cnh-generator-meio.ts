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

async function loadFonts(): Promise<void> {
  return new Promise(async (resolve) => {
    try {
      // Carregar Asul do assets
      const asulFontUrl = (await import('../assets/Asul.ttf')).default;
      
      // Carregar Asul Regular e Bold
      const asulRegular = new FontFace('Asul', `url(${asulFontUrl})`, { weight: '400' });
      const asulBold = new FontFace('Asul', `url(${asulFontUrl})`, { weight: '700' });
      
      const [loadedAsulRegular, loadedAsulBold] = await Promise.all([
        asulRegular.load(),
        asulBold.load()
      ]);
      
      document.fonts.add(loadedAsulRegular);
      document.fonts.add(loadedAsulBold);
      
      // Verificar se Courier Prime BOLD já está disponível (do Google Fonts)
      if (!document.fonts.check('700 60px Courier Prime')) {
        // Carregar Courier Prime BOLD localmente se disponível
        try {
          const courierFontUrl = (await import('../assets/CourierPrime.ttf')).default;
          const courierPrimeBold = new FontFace('Courier Prime', `url(${courierFontUrl})`, { weight: '700' });
          const loadedCourier = await courierPrimeBold.load();
          document.fonts.add(loadedCourier);
        } catch {
          // Fallback se não tiver Courier Prime Bold localmente
        }
      }
      
      await document.fonts.ready;
      resolve();
    } catch (error) {
      resolve(); // Silenciosamente usa fallback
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
    ctx.fillStyle = '#373435';
    ctx.fillRect(0, 0, 1011, 740);
  }
}

function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  
  if (dateStr.includes('/')) {
    return dateStr;
  }
  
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
  ctx.fillStyle = '#373435';
  ctx.font = `bold 14px ${selectedFont}, Arial, sans-serif`;
  
  // Para categoria AC: mostra A, B, C
  if (categoria === 'AC') {
    ctx.fillText(dataFormatada, 410, 105); // A
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
  }
  // Para categoria AD: mostra A, B, C, D  
  else if (categoria === 'AD') {
    ctx.fillText(dataFormatada, 410, 105); // A
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
    ctx.fillText(dataFormatada, 819, 72); // D
  }
  // Para categoria AE: mostra A, B, C, D, E
  else if (categoria === 'AE') {
    ctx.fillText(dataFormatada, 410, 105); // A
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
    ctx.fillText(dataFormatada, 819, 72); // D
    ctx.fillText(dataFormatada, 819, 240); // DE (representando E)
  }
  // Para categoria C: mostra B, C
  else if (categoria === 'C') {
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
  }
  // Para categoria D: mostra B, C, D  
  else if (categoria === 'D') {
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
    ctx.fillText(dataFormatada, 819, 72); // D
  }
  // Para categoria E: mostra B, C, D, E (não há E específico, mas vamos usar DE)
  else if (categoria === 'E') {
    ctx.fillText(dataFormatada, 410, 172); // B
    ctx.fillText(dataFormatada, 410, 240); // C
    ctx.fillText(dataFormatada, 819, 72); // D
    ctx.fillText(dataFormatada, 819, 240); // DE (representando E)
  }
  // Categorias A, B, AB mantêm lógica original
  else if (categoria === 'A') {
    ctx.fillText(dataFormatada, 410, 105); // A
  }
  else if (categoria === 'B') {
    ctx.fillText(dataFormatada, 410, 172); // B
  }
  else if (categoria === 'AB') {
    ctx.fillText(dataFormatada, 410, 105); // A
    ctx.fillText(dataFormatada, 410, 172); // B
  }
  // Lógica original para outras categorias complexas
  else {
    // Campos de data das categorias - lado esquerdo (coordenadas atualizadas)
    if (data.categoria?.includes('ACC')) {
      ctx.fillText(dataFormatada, 410, 64); // ACC
    }
    if (data.categoria?.includes('A')) {
      ctx.fillText(dataFormatada, 410, 105); // A
    }
    if (data.categoria?.includes('A1')) {
      ctx.fillText(dataFormatada, 410, 139); // A1
    }
    if (data.categoria?.includes('B')) {
      ctx.fillText(dataFormatada, 410, 172); // B
    }
    if (data.categoria?.includes('B1')) {
      ctx.fillText(dataFormatada, 410, 206); // B1
    }
    if (data.categoria?.includes('C')) {
      ctx.fillText(dataFormatada, 410, 240); // C
    }
    if (data.categoria?.includes('C1')) {
      ctx.fillText(dataFormatada, 410, 274); // C1
    }
    
    // Campos de data das categorias - lado direito (coordenadas atualizadas)
    if (data.categoria?.includes('D')) {
      ctx.fillText(dataFormatada, 819, 72); // D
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
      ctx.fillText(dataFormatada, 819, 240); // DE
    }
    if (data.categoria?.includes('D1E')) {
      ctx.fillText(dataFormatada, 825, 274); // D1E
    }
  }
  
  // Mudar cor para preto para todos os outros textos
  ctx.fillStyle = '#373435';
  
  // Observações
  ctx.font = `bold 15px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.obs || '', 185, 340);
  
  // Local
  ctx.font = `bold 16px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.localEmissao || '', 190, 575); // menos e esquerda // mais e direita
                                        //distancia //altura

  // Espelho da CNH (rotacionado) - ESPECIAL: USAR COURIER PRIME BOLD
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  
  // ESPECIAL: Usar Courier Prime Bold (700) para o espelho
  if (document.fonts.check('700 60px Courier Prime')) {
    ctx.font = '700 60px Courier Prime';
  } else if (document.fonts.check('700 60px "Courier Prime"')) {
    ctx.font = '700 60px "Courier Prime"';
  } else {
    // Fallback final - Courier New Bold
    ctx.font = '700 60px "Courier New", monospace';
  }
  
  ctx.fillText(data.espelho || '', 0, 0);
  ctx.restore();
  
  // Código de segurança e RENACH (coordenadas e fontes atualizadas)
  ctx.font = `bold 17px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.codigo_seguranca || '', 760, 555);
  ctx.font = `bold 17px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.renach || '', 760, 578);
  
  // Estado por extenso
  ctx.font = `bold 40px ${selectedFont}, Arial, sans-serif`;
  ctx.fillText(data.estadoExtenso || '', 348, 697); // SÃO PAULO
}

export async function generateCNHMeio(canvas: HTMLCanvasElement, data: CnhMeioData & { selectedFont?: string }): Promise<void> {
  const selectedFont = data.selectedFont || 'Asul';
  
  // Carregar as fontes primeiro (incluindo Courier Prime Bold)
  await loadFonts();
  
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
}
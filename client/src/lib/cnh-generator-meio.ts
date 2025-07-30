interface CnhMeioData {
  obs?: string;
  observacoes?: string;
  localEmissao?: string;
  cidadeEstado?: string;
  local?: string; // +campo adicional
  cidadeEstadoCnh?: string; // +campo adicional
  estado?: string; // +campo adicional
  cidade?: string; // +campo adicional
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
  uf?: string;
  registroCnh?: string;
  codigoSeguranca?: string;
  numeroEspelho?: string;
  fontePersonalizada?: string;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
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
    console.log(`✓ Fonte ${selectedFont.family} carregada com sucesso para matriz meio`);
    return selectedFont.family;
  } catch (error) {
    console.warn(`⚠️ Erro ao carregar fonte ${selectedFont.family}, usando Courier New:`, error);
    return 'Courier New';
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  try {
    const templateImg = await loadImage('/bases/limpa2.png');
    ctx.drawImage(templateImg, 0, 0, 1011, 740);
    console.log('✓ Template limpa2.png carregado com sucesso');
  } catch (error) {
    console.error('❌ Erro ao carregar template limpa2.png:', error);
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

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhMeioData, fontFamily: string): void {
  ctx.fillStyle = '#000000';
  ctx.font = `bold 14px "${fontFamily}", "Courier New", Courier, monospace`;
  
  // Sempre usar a data de validade para todas as categorias
  const dataFormatada = formatDateToBrazilian(data.dataValidade || '10/11/2020');
  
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
  
  // Campos de data das categorias - lado direito (coordenadas atualizadas)
  if (data.categoria?.includes('D')) {
    ctx.fillText(dataFormatada, 725, 70); // D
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
  
  // Observações - implementação idêntica ao código funcional
  ctx.font = `bold 15px "${fontFamily}", "Courier New", Courier, monospace`;
  ctx.fillText(data.obs || '', 179, 340);
  
  // Local - implementação idêntica ao código funcional
  ctx.font = `bold 22px "${fontFamily}", "Courier New", Courier, monospace`;
  const localEmissao = data.localEmissao || data.cidadeEstado || data.local || data.cidadeEstadoCnh || '';
  console.log('🔍 Campo LOCAL no canvas - Dados recebidos:', { 
    localEmissao: data.localEmissao, 
    cidadeEstado: data.cidadeEstado, 
    local: data.local,
    cidadeEstadoCnh: data.cidadeEstadoCnh,
    valorFinal: localEmissao 
  });
  if (localEmissao && localEmissao.trim() !== '') {
    ctx.fillText(localEmissao, 185, 580);
    console.log('✅ Campo LOCAL renderizado na posição 185, 580:', localEmissao);
  } else {
    console.log('❌ Campo LOCAL vazio, não renderizando');
  }
  
  // Espelho da CNH (rotacionado)
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = `bold 60px "${fontFamily}", "Courier New", Courier, monospace`;
  ctx.fillText(data.espelho || '', 0, 0);
  ctx.restore();
  
  // Código de segurança e RENACH - coordenadas e fontes atualizadas (idêntico ao código funcional)
  ctx.font = `bold 20px "${fontFamily}", "Courier New", Courier, monospace`;
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.font = `bold 19px "${fontFamily}", "Courier New", Courier, monospace`;
  ctx.fillText(data.renach || '', 780, 600);
  
  // Estado por extenso - coordenadas exatas do código funcional
  ctx.font = `bold 40px "${fontFamily}", "Courier New", Courier, monospace`;
  ctx.fillText(data.estadoExtenso || '', 390, 670);
}

export async function generateCNHMeio(canvas: HTMLCanvasElement, data: CnhMeioData): Promise<void> {
  const fontFamily = await loadFont(data.fontePersonalizada);
  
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
  drawTexts(ctx, data, fontFamily);
  
  // Matriz 2 não deve mais ter os campos assinatura1 e assinatura2
}
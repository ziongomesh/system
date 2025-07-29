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
  try {
    const font = new FontFace('CustomFont', 'url(/fonts/custom-font.ttf)');
    const loadedFont = await font.load();
    document.fonts.add(loadedFont);
    console.log('Custom font loaded successfully for meio');
  } catch (error) {
    console.warn('Error loading custom font for meio, using Courier New fallback:', error);
  }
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
  ctx.font = 'bold 14px "CustomFont", "Courier New", Courier, monospace';
  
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
  ctx.font = 'bold 20px "CustomFont", "Courier New", Courier, monospace';
  ctx.fillText(data.obs || data.observacoes || '', 185, 360);
  
  // Local - Campo cidadeEstado
  ctx.fillStyle = '#000000'; // Garantir cor preta
  ctx.font = 'bold 20px "CourierCustom", "Courier New", Courier, monospace';
  
  // ========== CAMPO LOCAL - TRIPLE FORÇA ==========
  
  // ===== ABORDAGEM 1: FORÇA BRUTA - MÚLTIPLOS CAMPOS =====
  const localTexts = [
    data.cidadeEstado,
    data.localEmissao, 
    data.local,
    data.cidadeEstadoCnh,
    data.estado,
    data.cidade,
    'BRASÍLIA, DF' // fallback para garantir algo
  ];
  
  const localFinal = localTexts.find(text => text && text.trim() !== '') || 'LOCAL NÃO DEFINIDO';
  
  console.log('🔍 Abordagem 1 - Todos os campos locais:', localTexts);
  console.log('🔍 Abordagem 1 - LOCAL selecionado:', localFinal);
  
  // ===== ABORDAGEM 2: RENDERIZAÇÃO FORÇADA COM RETRY =====
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      ctx.save();
      ctx.font = 'bold 20px "CustomFont", "Courier New", Courier, monospace';
      ctx.fillStyle = '#000000';
      ctx.textBaseline = 'top';
      ctx.fillText(localFinal, 185, 580);
      ctx.restore();
      console.log(`✓ Abordagem 2 - LOCAL renderizado (tentativa ${tentativa}):`, localFinal);
      break;
    } catch (error) {
      console.error(`❌ Abordagem 2 - Erro na tentativa ${tentativa}:`, error);
    }
  }
  
  // ===== ABORDAGEM 3: VALIDAÇÃO E DEBUG VISUAL =====
  ctx.save();
  // Desenhar retângulo de debug azul para confirmar posição
  ctx.strokeStyle = 'blue';
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 575, 300, 25); // área do campo LOCAL
  
  // Renderizar texto com configurações específicas
  ctx.font = 'bold 22px "Courier New", monospace'; // força Courier New
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(localFinal.toUpperCase(), 185, 590); // posição ligeiramente ajustada
  ctx.restore();
  
  console.log('✓ Abordagem 3 - LOCAL renderizado com debug visual:', localFinal);
  // ========== FIM CAMPO LOCAL ==========
  
  // Espelho da CNH (rotacionado)
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 60px "CustomFont", "Courier New", Courier, monospace';
  ctx.fillText(data.espelho || '', 0, 0);
  ctx.restore();
  
  // Código de segurança e RENACH
  ctx.font = 'bold 20px "CustomFont", "Courier New", Courier, monospace';
  ctx.fillText(data.codigo_seguranca || '', 780, 580);
  ctx.fillText(data.renach || '', 780, 600);
  
  // Estado por extenso
  ctx.font = 'bold 40px "CustomFont", "Courier New", Courier, monospace';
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
  
  // Matriz 2 não deve mais ter os campos assinatura1 e assinatura2
}
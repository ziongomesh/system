interface CnhData {
  nome?: string;
  dataNascimento?: string;
  hab?: string;
  dataEmissao?: string;
  dataValidade?: string;
  docIdentidade?: string;
  cpf?: string;
  numeroRegistro?: string;
  categoria?: string;
  pai?: string;
  mae?: string;
  espelho?: string;
  codigo_seguranca?: string;
  renach?: string;
  foto?: File;
  assinatura?: File;
  // Campos mapeados do formulário original
  nascimento?: string; // para compatibilidade
  primeiraHab?: string; // para compatibilidade
  rg?: string; // para compatibilidade
  registro?: string; // para compatibilidade
  filiacaoPai?: string; // para compatibilidade
  filiacaoMae?: string; // para compatibilidade
}

const CNH_CONFIG = {
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    nascimento: { x: 470, y: 290, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    data_validade: { x: 650, y: 350, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: 'red' },
    rg: { x: 470, y: 410, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    cpf: { x: 470, y: 470, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    registro: { x: 680, y: 470, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px "CustomFont", "Courier New", Courier, monospace', color: '#000000' },
  },
  images: {
    foto: { x: 180, y: 300, width: 257, height: 325 },
    assinatura: { x: 187, y: 651, width: 245, height: 44 }, // Posição ajustada conforme especificação
  },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadFont(): Promise<void> {
  try {
    const font = new FontFace('CustomFont', 'url(/fonts/custom-font.ttf)');
    const loadedFont = await font.load();
    document.fonts.add(loadedFont);
    console.log('Custom font loaded successfully');
  } catch (error) {
    console.warn('Error loading custom font, using Courier New fallback:', error);
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      // Draw the limpa1.png background image first
      ctx.drawImage(img, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    
    img.onerror = (error) => {
      console.error('Failed to load limpa1.png, using fallback');
      // Simple fallback - white background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    
    img.src = '/images/limpa1.png';
  });
}

// Helper function to format date from YYYY-MM-DD to DD/MM/YYYY
function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  
  // If already in DD/MM/YYYY format, return as is
  if (dateStr.includes('/')) return dateStr;
  
  // Convert from YYYY-MM-DD to DD/MM/YYYY
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  
  return dateStr;
}

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData): void {
  ctx.textAlign = 'left';
  
  // Map data to display values - compatible with both formats
  console.log('CNH Data received:', data);
  
  const displayData = {
    nome: data.nome || '',
    nascimento: data.dataNascimento || data.nascimento || '',
    primeiraHab: formatDateToBrazilian(data.hab || data.primeiraHab || data.dataEmissao || ''),
    data_emissao: formatDateToBrazilian(data.dataEmissao || ''),
    data_validade: formatDateToBrazilian(data.dataValidade || ''),
    rg: data.rg || data.docIdentidade || '',
    cpf: data.cpf || '',
    registro: data.numeroRegistro || data.registro || '', // APENAS para class="registro" x="680" y="470"
    categoria: data.categoria || '',
    nacionalidade: 'BRASILEIRO(A)',
    filiacaoPai: data.filiacaoPai || data.pai || '',
    filiacaoMae: data.filiacaoMae || data.mae || '',
  };
  
  console.log('Display data mapped:', displayData);

  Object.entries(CNH_CONFIG.fields).forEach(([field, config]) => {
    ctx.font = config.font;
    ctx.fillStyle = config.color || '#000000';
    const text = displayData[field as keyof typeof displayData] || '';
    ctx.fillText(text, config.x, config.y);
  });
}

async function drawImages(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  // Draw photo with precise cropping and clipping mask
  if (data.foto) {
    try {
      const fotoDataUrl = await readFileAsDataURL(data.foto);
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.foto;
      
      // Save context for clipping
      ctx.save();
      
      // Create clipping mask - EXACTLY the photo area bounds
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      
      // Calculate aspect ratios for perfect fit
      const targetAspectRatio = width / height;
      const imageAspectRatio = fotoImg.width / fotoImg.height;
      
      let drawWidth = width;
      let drawHeight = height;
      let drawX = x;
      let drawY = y;
      
      // Scale to cover the entire area (may extend beyond bounds but will be clipped)
      if (imageAspectRatio > targetAspectRatio) {
        // Image is wider - scale by height and center horizontally
        drawHeight = height;
        drawWidth = height * imageAspectRatio;
        drawX = x - (drawWidth - width) / 2; // Center the overflow
      } else {
        // Image is taller - scale by width and center vertically  
        drawWidth = width;
        drawHeight = width / imageAspectRatio;
        drawY = y - (drawHeight - height) / 2; // Center the overflow
      }
      
      // Draw the scaled image (clipped to exact bounds)
      ctx.drawImage(fotoImg, drawX, drawY, drawWidth, drawHeight);
      
      // Restore context (removes clipping mask)
      ctx.restore();
      
      console.log(`✓ Photo applied with precise clipping - Original: ${fotoImg.width}x${fotoImg.height}, Fitted: ${Math.round(drawWidth)}x${Math.round(drawHeight)}`);
    } catch (error) {
      console.error('Error loading photo:', error);
    }
  }

  // Draw signature with AUTOMATIC RESIZING and STRICT clipping
  if (data.assinatura) {
    try {
      const assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      const assinaturaImg = await loadImage(assinaturaDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.assinatura;
      
      // Save context for strict clipping
      ctx.save();
      
      // Create RIGID clipping mask - assinatura NUNCA sai desta área
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      
      // Calculate aspect ratios
      const imageAspectRatio = assinaturaImg.width / assinaturaImg.height;
      const targetAspectRatio = width / height;
      
      let drawWidth, drawHeight, drawX, drawY;
      
      if (imageAspectRatio > targetAspectRatio) {
        // Image is wider - scale by width and center vertically
        drawWidth = width;
        drawHeight = width / imageAspectRatio;
        drawX = x;
        drawY = y + (height - drawHeight) / 2;
      } else {
        // Image is taller - scale by height and center horizontally
        drawHeight = height;
        drawWidth = height * imageAspectRatio;
        drawX = x + (width - drawWidth) / 2;
        drawY = y;
      }
      
      // Draw signature REDIMENSIONADA AUTOMATICAMENTE e limitada à área
      ctx.drawImage(assinaturaImg, drawX, drawY, drawWidth, drawHeight);
      
      // Restore context
      ctx.restore();
      
      console.log(`✓ Assinatura redimensionada automaticamente - Área: ${width}x${height}, Desenho: ${Math.round(drawWidth)}x${Math.round(drawHeight)}, Posição: (${Math.round(drawX)}, ${Math.round(drawY)})`);
    } catch (error) {
      console.error('Error loading signature:', error);
    }
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 60px "CustomFont", "Courier New", Courier, monospace';
  ctx.fillStyle = 'black';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function generateCNH(canvas: HTMLCanvasElement, data: CnhData): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Set canvas dimensions
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // Load the custom font
  try {
    await loadFont();
  } catch (error) {
    console.warn('Erro ao carregar fonte personalizada:', error);
  }

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw template
  await drawTemplate(ctx);

  // Draw texts
  drawTexts(ctx, data);

  // Draw images
  await drawImages(ctx, data);

  // Draw espelho text
  drawEspelho(ctx, data.espelho);
  
  // Matriz 1 NÃO deve ter os campos assinatura1 e assinatura2
  // Estes campos são apenas para a matriz 2
}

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
    nome: { x: 190, y: 230, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    nascimento: { x: 470, y: 290, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    data_validade: { x: 650, y: 350, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#ED3237' },
    rg: { x: 470, y: 410, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    cpf: { x: 470, y: 470, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    registro: { x: 680, y: 470, font: 'bold 20px "Asul", "Arial", sans-serif', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px "Asul", "Arial", sans-serif', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px "Asul", "Arial", sans-serif', color: '#000000' },
  },
  images: {
    foto: { x: 179, y: 280, width: 258, height: 345 },
    assinatura: { x: 186, y: 637, width: 243, height: 60 },
  },
};

// Função removida - loadFont já carrega Asul nativo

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
    // Múltiplas tentativas de carregamento da fonte Asul para compatibilidade iOS
    const fontUrls = [
      'https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2',
      'https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap'
    ];
    
    // Tentar carregar fonte Asul do Google Fonts
    const asulFont = new FontFace('Asul', `url(${fontUrls[0]})`);
    await asulFont.load();
    document.fonts.add(asulFont);
    console.log('✓ Fonte Asul carregada com sucesso do Google Fonts');
    
    // Verificar se a fonte foi realmente carregada
    await document.fonts.ready;
    const available = document.fonts.check('16px Asul');
    console.log('✓ Fonte Asul disponível:', available);
    
    return;
  } catch (error) {
    console.log('⚠️ Erro ao carregar fonte Asul:', error);
    
    // Fallback: garantir que pelo menos uma fonte serif seja usada
    try {
      const fallbackFont = new FontFace('AsulFallback', 'local("Arial"), local("Helvetica")');
      await fallbackFont.load();
      document.fonts.add(fallbackFont);
      console.log('✓ Fonte fallback carregada');
    } catch (fallbackError) {
      console.log('⚠️ Usando fonte do sistema como fallback final');
    }
    
    return;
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

// Function to determine LIMPA1 category based on input
function getCategoriaLimpa1(categoria: string): string {
  if (!categoria) return '';
  
  const categoriaUpper = categoria.toUpperCase();
  
  // A OU B → LIMPA1 fica A ou B (individual)
  if (categoriaUpper === 'A' || categoriaUpper === 'B') {
    return categoriaUpper;
  }
  
  // C → LIMPA1 fica somente C
  if (categoriaUpper === 'C') {
    return 'C';
  }
  
  // D → LIMPA1 fica somente D
  if (categoriaUpper === 'D') {
    return 'D';
  }
  
  // E → LIMPA1 fica E
  if (categoriaUpper === 'E') {
    return 'E';
  }
  
  return categoriaUpper; // fallback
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
    categoria: getCategoriaLimpa1(data.categoria || ''), // LIMPA1 logic applied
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
  // Draw photo with clipping to prevent overflow
  if (data.foto) {
    try {
      const fotoDataUrl = await readFileAsDataURL(data.foto);
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.foto;
      
      // Save current context state
      ctx.save();
      
      // Create clipping region to prevent photo from going outside bounds
      // The green area limits are the defined position and size
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      
      // Calculate aspect ratio to fit image properly while maintaining proportions
      const imgAspectRatio = fotoImg.width / fotoImg.height;
      const targetAspectRatio = width / height;
      
      let drawWidth = width;
      let drawHeight = height;
      let drawX = x;
      let drawY = y;
      
      // If image is wider than target area, scale to fit height and center horizontally
      if (imgAspectRatio > targetAspectRatio) {
        drawWidth = height * imgAspectRatio;
        drawX = x + (width - drawWidth) / 2;
      } 
      // If image is taller than target area, scale to fit width and position at top
      else {
        drawHeight = width / imgAspectRatio;
        // Keep y position fixed (no vertical centering) to prevent upward overflow
      }
      
      // Draw the image within the clipping region
      ctx.drawImage(fotoImg, drawX, drawY, drawWidth, drawHeight);
      
      // Restore context to remove clipping
      ctx.restore();
    } catch (error) {
      console.error('Error loading photo:', error);
    }
  }

  // Draw signature with clipping to prevent overflow
  if (data.assinatura) {
    try {
      const assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      const assinaturaImg = await loadImage(assinaturaDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.assinatura;
      
      // Save current context state
      ctx.save();
      
      // Create clipping region to prevent signature from going outside bounds
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      
      // Calculate aspect ratio to fit signature properly while maintaining proportions
      const imgAspectRatio = assinaturaImg.width / assinaturaImg.height;
      const targetAspectRatio = width / height;
      
      let drawWidth = width;
      let drawHeight = height;
      let drawX = x;
      let drawY = y;
      
      // If signature is wider than target area, scale to fit height
      if (imgAspectRatio > targetAspectRatio) {
        drawWidth = height * imgAspectRatio;
        drawX = x + (width - drawWidth) / 2;
      } 
      // If signature is taller than target area, scale to fit width  
      else {
        drawHeight = width / imgAspectRatio;
        drawY = y + (height - drawHeight) / 2;
      }
      
      // Draw the signature within the clipping region
      ctx.drawImage(assinaturaImg, drawX, drawY, drawWidth, drawHeight);
      
      // Restore context to remove clipping
      ctx.restore();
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
  ctx.font = 'bold 60px Asul';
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

  // Load font first
  await loadFont();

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
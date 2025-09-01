// Função para adaptar nacionalidade ao gênero
function getNacionalidadePorGenero(nacionalidade: string = 'brasileiro', sexo: string = 'M'): string {
  if (!nacionalidade) return 'BRASILEIRO(A)';
  
  const isFeminino = sexo === 'F';
  
  if (nacionalidade.toLowerCase() === 'brasileiro') {
    return isFeminino ? 'BRASILEIRA' : 'BRASILEIRO';
  } else if (nacionalidade.toLowerCase() === 'estrangeiro') {
    return isFeminino ? 'ESTRANGEIRA' : 'ESTRANGEIRO';
  }
  
  // Fallback
  return 'BRASILEIRO(A)';
}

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
  foto?: File | string;
  assinatura?: File | string;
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
    nome: { x: 190, y: 230, font: 'bold 20px Asul', color: '#000000' },
    nascimento: { x: 470, y: 290, font: 'bold 20px Asul', color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px Asul', color: '#000000' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px Asul', color: '#000000' },
    data_validade: { x: 650, y: 350, font: 'bold 20px Asul', color: 'red' },
    rg: { x: 470, y: 410, font: 'bold 20px Asul', color: '#000000' },
    cpf: { x: 470, y: 470, font: 'bold 20px Asul', color: '#000000' },
    registro: { x: 680, y: 470, font: 'bold 20px Asul', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px Asul', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px Asul', color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px Asul', color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px Asul', color: '#000000' },
  },
  images: {
    foto: { x: 179, y: 280, width: 259, height: 345 },
    assinatura: { x: 187, y: 634, width: 243, height: 64 },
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
  return new Promise(async (resolve) => {
    try {
      // Import font directly from assets
      const fontUrl = (await import('../assets/Asul.ttf')).default;
      
      // Load font using FontFace API
      const font = new FontFace('Asul', `url(${fontUrl})`);
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);
      
      // Wait for fonts to be ready
      await document.fonts.ready;
      
      if (document.fonts.check('20px Asul')) {
        console.log('Asul font loaded successfully from assets');
        resolve();
      } else {
        console.log('Asul font failed verification, using Arial fallback');
        resolve();
      }
    } catch (error) {
      console.log('Failed to load Asul font from assets, using Arial fallback', error);
      resolve();
    }
  });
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

async function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  ctx.textAlign = 'left';
  
  // Map data to display values - compatible with both formats
  console.log('CNH Data received:', data);
  
  const displayData = {
    nome: data.nome || '',
    nascimento: data.dataNascimento || data.nascimento || '',
    primeiraHab: formatDateToBrazilian(data.hab || data.primeiraHab || ''),
    data_emissao: formatDateToBrazilian(data.dataEmissao || ''),
    data_validade: formatDateToBrazilian(data.dataValidade || ''),
    rg: data.rg || data.docIdentidade || '',
    cpf: data.cpf || '',
    registro: data.numeroRegistro || data.registro || '', // APENAS para class="registro" x="680" y="470"
    categoria: data.categoria || '',
    nacionalidade: getNacionalidadePorGenero(data.nacionalidade, data.sexo),
    filiacaoPai: data.filiacaoPai || data.pai || '',
    filiacaoMae: data.filiacaoMae || data.mae || '',
  };
  
  console.log('Display data mapped:', displayData);

  // Wait for fonts to be ready and force load if needed
  await document.fonts.ready;
  
  // Additional wait to ensure font is fully available
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Check if Asul font is available before drawing
  const isAsulAvailable = document.fonts.check('bold 20px Asul');
  console.log('Asul font available for drawing:', isAsulAvailable);
  console.log('All available fonts:', Array.from(document.fonts).map(f => f.family));

  Object.entries(CNH_CONFIG.fields).forEach(([field, config]) => {
    // Force Asul font to be used - set manually if check fails
    if (!isAsulAvailable) {
      console.warn('Asul font not detected, forcing font family');
      ctx.font = config.font.replace('Asul', '"Asul", serif');
    } else {
      ctx.font = config.font;
    }
    
    ctx.fillStyle = config.color || '#000000';
    const text = displayData[field as keyof typeof displayData] || '';
    console.log(`Drawing field ${field} with font: ${ctx.font}`);
    ctx.fillText(text, config.x, config.y);
  });
}

async function drawImages(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  // Draw photo
  if (data.foto) {
    try {
      let fotoDataUrl: string;
      
      // Check if foto is a File object or a path string
      if (data.foto instanceof File) {
        fotoDataUrl = await readFileAsDataURL(data.foto);
      } else if (typeof data.foto === 'string') {
        // If it's a path, load from server
        fotoDataUrl = `/${data.foto}`;
      } else {
        console.log('Invalid foto type:', typeof data.foto);
        return;
      }
      
      console.log('Loading photo from:', fotoDataUrl);
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.foto;
      console.log(`Drawing photo at position: x=${x}, y=${y}, width=${width}, height=${height}`);
      
      // Implementar recorte - salvar estado do contexto
      ctx.save();
      
      // Definir área de recorte (pode ultrapassar apenas para cima)
      const clipX = x; // limite esquerdo
      const clipY = 0; // sem limite superior (pode ultrapassar para cima)
      const clipWidth = width; // largura máxima da área verde
      const clipHeight = y + height; // altura até o limite inferior da área verde
      
      // Criar retângulo de recorte
      ctx.beginPath();
      ctx.rect(clipX, clipY, clipWidth, clipHeight);
      ctx.clip();
      
      // Desenhar foto com recorte aplicado
      ctx.drawImage(fotoImg, x, y, width, height);
      
      // Restaurar estado do contexto
      ctx.restore();
      
      console.log('Photo drawn successfully with clipping applied');
    } catch (error) {
      console.error('Error loading photo:', error);
    }
  } else {
    console.log('No photo data provided');
  }

  // Draw signature
  if (data.assinatura) {
    try {
      let assinaturaDataUrl: string;
      
      // Check if assinatura is a File object or a path string
      if (data.assinatura instanceof File) {
        assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      } else if (typeof data.assinatura === 'string') {
        // If it's a path, load from server
        assinaturaDataUrl = `/${data.assinatura}`;
      } else {
        console.log('Invalid assinatura type:', typeof data.assinatura);
        return;
      }
      
      console.log('Loading signature from:', assinaturaDataUrl);
      const assinaturaImg = await loadImage(assinaturaDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.assinatura;
      console.log(`Drawing signature at position: x=${x}, y=${y}, width=${width}, height=${height}`);
      
      // Implementar recorte rígido - não pode passar dos limites
      ctx.save();
      
      // Definir área de recorte exata (não pode ultrapassar nenhum lado)
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      
      // Desenhar assinatura redimensionada para caber exatamente na área
      ctx.drawImage(assinaturaImg, x, y, width, height);
      
      // Restaurar estado do contexto
      ctx.restore();
      
      console.log('Signature drawn successfully with strict clipping applied');
    } catch (error) {
      console.error('Error loading signature:', error);
    }
  } else {
    console.log('No signature data provided');
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 60px Asul'; // Remove Arial fallback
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
  await drawTexts(ctx, data);

  // Draw images
  await drawImages(ctx, data);

  // Draw espelho text
  drawEspelho(ctx, data.espelho);
  
  // Matriz 1 NÃO deve ter os campos assinatura1 e assinatura2
  // Estes campos são apenas para a matriz 2
}
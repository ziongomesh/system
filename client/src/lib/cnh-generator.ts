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

const getCNHConfig = (selectedFont: string = 'Asul') => ({
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    nascimento: { x: 470, y: 290, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    data_emissao: { x: 470, y: 350, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    data_validade: { x: 650, y: 350, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    rg: { x: 470, y: 410, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    cpf: { x: 470, y: 470, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    registro: { x: 680, y: 470, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: 'red' },
    categoria: { x: 870, y: 470, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: 'red' },
    nacionalidade: { x: 470, y: 530, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: `bold 20px ${selectedFont}, Arial, sans-serif`, color: '#000000' },
  },
  images: {
    foto: { x: 175, y: 320, width: 260, height: 320 },
    assinatura: { x: 195, y: 665, width: 220, height: 50 },
  },
});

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
    // Check if font is already loaded
    if (document.fonts.check('16px Asul')) {
      console.log('✓ Fonte Asul já carregada');
      return;
    }
    
    console.log('🔄 Carregando fonte Asul...');
    
    // Try multiple font loading methods
    try {
      // Method 1: FontFace API
      const font = new FontFace('Asul', 'url(/fonts/Asul.ttf)', {
        style: 'normal',
        weight: 'normal'
      });
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);
      
      // Wait for font to be fully available
      await document.fonts.ready;
      
      // Verify font loaded
      if (document.fonts.check('16px Asul')) {
        console.log('✅ Fonte Asul carregada com sucesso via FontFace API');
        return;
      }
    } catch (fontFaceError) {
      console.warn('FontFace API falhou:', fontFaceError);
    }
    
    // Method 2: CSS @font-face fallback
    const style = document.createElement('style');
    style.textContent = `
      @font-face {
        font-family: 'Asul';
        src: url('/fonts/Asul.ttf') format('truetype');
        font-weight: normal;
        font-style: normal;
        font-display: swap;
      }
    `;
    document.head.appendChild(style);
    
    // Test font loading with longer timeout
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Force font loading by creating invisible element
    const testDiv = document.createElement('div');
    testDiv.style.fontFamily = 'Asul, Arial, sans-serif';
    testDiv.style.fontSize = '16px';
    testDiv.style.position = 'absolute';
    testDiv.style.left = '-9999px';
    testDiv.textContent = 'Test';
    document.body.appendChild(testDiv);
    
    // Check computed style
    const computedStyle = window.getComputedStyle(testDiv);
    const fontFamily = computedStyle.fontFamily;
    document.body.removeChild(testDiv);
    
    if (document.fonts.check('16px Asul') || fontFamily.includes('Asul')) {
      console.log('✅ Fonte Asul carregada via CSS @font-face');
    } else {
      console.warn('⚠️ Fonte Asul pode não ter carregado completamente');
      console.log('Família de fonte detectada:', fontFamily);
    }
    
  } catch (error) {
    console.error('❌ Erro ao carregar fonte Asul:', error);
    console.warn('⚠️ Usando Arial como fallback - CNH será gerada com fonte padrão');
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D, selectedFont: string = 'Asul'): Promise<void> {
  const config = getCNHConfig(selectedFont);
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      // Draw the limpa1.png background image first
      ctx.drawImage(img, 0, 0, config.width, config.height);
      resolve();
    };
    
    img.onerror = (error) => {
      console.error('Failed to load limpa1.png, using fallback');
      // Simple fallback - white background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, config.width, config.height);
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

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData, config: any): void {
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

  Object.entries(config.fields).forEach(([field, fieldConfig]) => {
    ctx.font = fieldConfig.font;
    ctx.fillStyle = fieldConfig.color || '#000000';
    const text = displayData[field as keyof typeof displayData] || '';
    ctx.fillText(text, fieldConfig.x, fieldConfig.y);
  });
}

async function drawImages(ctx: CanvasRenderingContext2D, data: CnhData, config: any): Promise<void> {
  // Draw photo
  if (data.foto) {
    try {
      const fotoDataUrl = await readFileAsDataURL(data.foto);
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = config.images.foto;
      ctx.drawImage(fotoImg, x, y, width, height);
    } catch (error) {
      console.error('Error loading photo:', error);
    }
  }

  // Draw signature
  if (data.assinatura) {
    try {
      const assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      const assinaturaImg = await loadImage(assinaturaDataUrl);
      const { x, y, width, height } = config.images.assinatura;
      ctx.drawImage(assinaturaImg, x, y, width, height);
    } catch (error) {
      console.error('Error loading signature:', error);
    }
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string, selectedFont: string = 'Asul'): void {
  if (!text) return;
  
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = `bold 60px ${selectedFont}, Arial`;
  ctx.fillStyle = 'black';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function generateCNH(canvas: HTMLCanvasElement, data: CnhData & { selectedFont?: string }): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  const selectedFont = data.selectedFont || 'Asul';
  const CNH_CONFIG = getCNHConfig(selectedFont);

  // Set canvas dimensions
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // Load font first
  await loadFont();

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw template
  await drawTemplate(ctx, selectedFont);

  // Draw texts
  drawTexts(ctx, data, CNH_CONFIG);

  // Draw images
  await drawImages(ctx, data, CNH_CONFIG);

  // Draw espelho text
  drawEspelho(ctx, data.espelho, selectedFont);
  
  // Matriz 1 NÃO deve ter os campos assinatura1 e assinatura2
  // Estes campos são apenas para a matriz 2
}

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

const getCNHConfig = () => ({
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    nascimento: { x: 470, y: 290, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    data_validade: { x: 650, y: 350, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    rg: { x: 470, y: 410, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    cpf: { x: 470, y: 470, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    registro: { x: 680, y: 470, font: 'bold 20px Asul, Arial, sans-serif', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px Asul, Arial, sans-serif', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px Asul, Arial, sans-serif', color: '#000000' },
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

async function loadAsulFont(): Promise<boolean> {
  try {
    console.log('🔄 Carregando fonte Asul...');
    
    // Método 1: Google Fonts
    const googleFontLink = document.createElement('link');
    googleFontLink.href = 'https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap';
    googleFontLink.rel = 'stylesheet';
    document.head.appendChild(googleFontLink);
    
    // Método 2: FontFace API com múltiplas fontes
    const fontSources = [
      '/fonts/Asul.ttf',
      'https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2'
    ];
    
    for (const src of fontSources) {
      try {
        const font = new FontFace('Asul', `url(${src})`, {
          style: 'normal',
          weight: '400'
        });
        const loadedFont = await font.load();
        document.fonts.add(loadedFont);
        console.log(`✅ Fonte Asul carregada de: ${src}`);
        break;
      } catch (error) {
        console.warn(`Falha ao carregar de ${src}:`, error);
      }
    }
    
    // Método 3: CSS Fallback
    const style = document.createElement('style');
    style.id = 'asul-font-fallback';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap');
      
      @font-face {
        font-family: 'Asul';
        src: url('/fonts/Asul.ttf') format('truetype'),
             url('https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2') format('woff2');
        font-weight: normal;
        font-style: normal;
        font-display: swap;
      }
      
      .asul-test {
        font-family: 'Asul', Arial, sans-serif !important;
      }
    `;
    
    if (!document.getElementById('asul-font-fallback')) {
      document.head.appendChild(style);
    }
    
    // Aguardar carregamento
    await document.fonts.ready;
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Teste visual forçado
    const testElement = document.createElement('div');
    testElement.className = 'asul-test';
    testElement.style.cssText = `
      position: absolute;
      left: -9999px;
      font-family: 'Asul', Arial, sans-serif;
      font-size: 20px;
      font-weight: normal;
    `;
    testElement.textContent = 'TESTE ASUL FONT';
    document.body.appendChild(testElement);
    
    // Verificar se fonte carregou
    const computedStyle = window.getComputedStyle(testElement);
    const fontFamily = computedStyle.fontFamily.toLowerCase();
    document.body.removeChild(testElement);
    
    const fontLoaded = document.fonts.check('20px Asul') || 
                     fontFamily.includes('asul') ||
                     document.fonts.check('bold 20px Asul');
    
    if (fontLoaded) {
      console.log('✅ Fonte Asul CONFIRMADA e disponível para uso!');
      console.log('Família de fonte detectada:', fontFamily);
      return true;
    } else {
      console.warn('⚠️ Fonte Asul não detectada, usando Arial');
      console.log('Família de fonte detectada:', fontFamily);
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erro crítico ao carregar fonte Asul:', error);
    return false;
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  const config = getCNHConfig();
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

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 60px Asul, Arial';
  ctx.fillStyle = 'black';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function generateCNH(canvas: HTMLCanvasElement, data: CnhData): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  const CNH_CONFIG = getCNHConfig();

  console.log('🎨 Iniciando geração da CNH com fonte oficial Asul');

  // Set canvas dimensions
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // OBRIGATÓRIO: Carregar fonte Asul primeiro
  const fontLoaded = await loadAsulFont();
  if (!fontLoaded) {
    console.warn('⚠️ Fonte Asul não carregou, usando Arial como fallback');
  } else {
    console.log('✅ Fonte Asul carregada com sucesso para CNH');
  }

  // Clear canvas with better context settings
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  // Draw template
  await drawTemplate(ctx);

  // Draw texts with Asul font
  drawTexts(ctx, data, CNH_CONFIG);

  // Draw images
  await drawImages(ctx, data, CNH_CONFIG);

  // Draw espelho text with Asul font
  drawEspelho(ctx, data.espelho);
  
  console.log('✅ CNH gerada com sucesso usando fonte oficial Asul');
}

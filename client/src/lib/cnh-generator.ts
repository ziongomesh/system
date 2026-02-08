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
  nascimento?: string;
  primeiraHab?: string;
  rg?: string;
  registro?: string;
  filiacaoPai?: string;
  filiacaoMae?: string;
  cnhDefinitiva?: 'sim' | 'nao';
}

const CNH_CONFIG = {
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: 'bold 20px Asul', color: '#373435' },
    nascimento: { x: 470, y: 290, font: 'bold 20px Asul', color: '#373435' },
    primeiraHab: { x: 830, y: 230, font: 'bold 20px Asul', color: '#373435' },
    data_emissao: { x: 470, y: 350, font: 'bold 20px Asul', color: '#373435' },
    data_validade: { x: 650, y: 350, font: 'bold 20px Asul', color: 'red' },
    rg: { x: 470, y: 410, font: 'bold 20px Asul', color: '#373435' },
    cpf: { x: 470, y: 470, font: 'bold 20px Asul', color: '#373435' },
    registro: { x: 680, y: 470, font: 'bold 20px Asul', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 20px Asul', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 20px Asul', color: '#373435' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 20px Asul', color: '#373435' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 20px Asul', color: '#373435' },
  },
  images: {
    foto: { x: 184, y: 275, width: 250, height: 345 },
    assinatura: { x: 188, y: 630, width: 243, height: 64 },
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

async function drawTemplate(ctx: CanvasRenderingContext2D, cnhDefinitiva: 'sim' | 'nao' = 'sim'): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    
    img.onload = () => {
      ctx.drawImage(img, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    
    img.onerror = () => {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    
    // ⭐⭐ MODIFICAÇÃO AQUI: Escolher template baseado em cnhDefinitiva ⭐⭐
    const templateFile = cnhDefinitiva === 'sim' ? '/images/limpa1.png' : '/images/limpa-1.png';
    img.src = templateFile;
  });
}

function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return '';
  
  if (dateStr.includes('/')) return dateStr;
  
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  
  return dateStr;
}

async function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  ctx.textAlign = 'left';
  
  const displayData = {
    nome: data.nome || '',
    nascimento: data.dataNascimento || data.nascimento || '',
    primeiraHab: formatDateToBrazilian(data.hab || data.primeiraHab || ''),
    data_emissao: formatDateToBrazilian(data.dataEmissao || ''),
    data_validade: formatDateToBrazilian(data.dataValidade || ''),
    rg: data.rg || data.docIdentidade || '',
    cpf: data.cpf || '',
    registro: data.numeroRegistro || data.registro || '',
    categoria: data.categoria || '',
    nacionalidade: getNacionalidadePorGenero(data.nacionalidade, data.sexo),
    filiacaoPai: data.filiacaoPai || data.pai || '',
    filiacaoMae: data.filiacaoMae || data.mae || '',
  };

  await document.fonts.ready;
  
  Object.entries(CNH_CONFIG.fields).forEach(([field, config]) => {
    // Sempre usar Asul para estes campos
    ctx.font = config.font;
    ctx.fillStyle = config.color || '#373435';
    const text = displayData[field as keyof typeof displayData] || '';
    ctx.fillText(text, config.x, config.y);
  });
}

async function drawImages(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  // Draw photo
  if (data.foto) {
    try {
      let fotoDataUrl: string;
      
      if (data.foto instanceof File) {
        fotoDataUrl = await readFileAsDataURL(data.foto);
      } else if (typeof data.foto === 'string') {
        fotoDataUrl = `/${data.foto}`;
      } else {
        return;
      }
      
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.foto;
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, width, y + height);
      ctx.clip();
      ctx.drawImage(fotoImg, x, y, width, height);
      ctx.restore();
    } catch (error) {
      // Silencioso
    }
  }

  // Draw signature
  if (data.assinatura) {
    try {
      let assinaturaDataUrl: string;
      
      if (data.assinatura instanceof File) {
        assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      } else if (typeof data.assinatura === 'string') {
        assinaturaDataUrl = `/${data.assinatura}`;
      } else {
        return;
      }
      
      const assinaturaImg = await loadImage(assinaturaDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.assinatura;
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      ctx.drawImage(assinaturaImg, x, y, width, height);
      ctx.restore();
    } catch (error) {
      // Silencioso
    }
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  
  // ESPECIAL: Usar Courier Prime BOLD (700) para o espelho
  // Tentar Courier Prime Bold, fallback para Courier New Bold
  if (document.fonts.check('700 60px Courier Prime')) {
    ctx.font = '700 60px Courier Prime';
  } else if (document.fonts.check('700 60px "Courier Prime"')) {
    ctx.font = '700 60px "Courier Prime"';
  } else {
    // Fallback final - Courier New Bold
    ctx.font = '700 60px "Courier New", monospace';
  }
  
  ctx.fillStyle = 'black';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function generateCNH(
  canvas: HTMLCanvasElement, 
  data: CnhData, 
  cnhDefinitiva: 'sim' | 'nao' = 'sim'
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Set canvas dimensions
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // Load fonts (silenciosamente)
  await loadFonts();

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ⭐⭐ MODIFICAÇÃO: Passar cnhDefinitiva para drawTemplate ⭐⭐
  // Usar valor do data.cnhDefinitiva ou o valor passado como parâmetro
  const cnhTipo = data.cnhDefinitiva || cnhDefinitiva;
  await drawTemplate(ctx, cnhTipo);

  // Draw texts
  await drawTexts(ctx, data);

  // Draw images
  await drawImages(ctx, data);

  // Draw espelho text com Courier Prime
  drawEspelho(ctx, data.espelho);
}

// Função auxiliar para garantir que o Google Fonts está carregado (opcional)
function ensureGoogleFonts(): void {
  if (typeof window !== 'undefined') {
    // Verificar se já tem o link do Google Fonts com Courier Prime Bold
    const hasCourierPrime = document.querySelector('link[href*="Courier+Prime:wght@700"]');
    
    if (!hasCourierPrime) {
      // Adicionar programaticamente especificando o weight 700 (bold)
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Courier+Prime:wght@700&display=swap';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
  }
}

// Chamar a função no início do módulo (opcional)
if (typeof window !== 'undefined') {
  // Executar após um pequeno delay para não bloquear o carregamento
  setTimeout(ensureGoogleFonts, 1000);
}
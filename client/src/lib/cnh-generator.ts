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
    nome: { x: 190, y: 230, font: 'bold 18px "Arial"' },
    nascimento: { x: 470, y: 290, font: 'bold 16px "Arial"' },
    primeiraHab: { x: 830, y: 230, font: 'bold 16px "Arial"' },
    data_emissao: { x: 470, y: 350, font: 'bold 16px "Arial"' },
    data_validade: { x: 650, y: 350, font: 'bold 16px "Arial"' },
    rg: { x: 470, y: 410, font: 'bold 16px "Arial"' },
    cpf: { x: 470, y: 470, font: 'bold 16px "Arial"' },
    registro: { x: 680, y: 470, font: 'bold 16px "Arial"', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 16px "Arial"', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 16px "Arial"' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 16px "Arial"' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 16px "Arial"' },
  },
  images: {
    foto: { x: 175, y: 320, width: 260, height: 320 },
    assinatura: { x: 195, y: 665, width: 220, height: 50 },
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

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Enable CORS
    
    img.onload = () => {
      console.log('limpa1.png loaded successfully');
      ctx.drawImage(img, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    
    img.onerror = (error) => {
      console.error('Error loading limpa1.png:', error);
      console.warn('limpa1.png not found, using SVG template');
      
      const svgImg = new Image();
      svgImg.crossOrigin = 'anonymous';
      svgImg.onload = () => {
        console.log('SVG template loaded successfully');
        ctx.drawImage(svgImg, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
        resolve();
      };
      svgImg.onerror = (svgError) => {
        console.error('Error loading SVG template:', svgError);
        // Final fallback - draw basic template
        ctx.fillStyle = '#f0f9ff';
        ctx.fillRect(0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
        
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, CNH_CONFIG.width - 20, CNH_CONFIG.height - 20);
        
        ctx.fillStyle = '#1e40af';
        ctx.fillRect(20, 20, CNH_CONFIG.width - 40, 80);
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('CARTEIRA NACIONAL DE HABILITAÇÃO', CNH_CONFIG.width / 2, 70);
        
        resolve();
      };
      svgImg.src = '/images/cnh-template.svg';
    };
    
    // Try multiple paths for the image
    const imagePaths = [
      '/images/limpa1.png',
      './images/limpa1.png',
      'images/limpa1.png'
    ];
    
    img.src = imagePaths[0] + '?' + Date.now(); // Force cache refresh
  });
}

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData): void {
  ctx.textAlign = 'left';
  
  // Map data to display values - compatible with both formats
  const displayData = {
    nome: data.nome || '',
    nascimento: data.nascimento || data.dataNascimento || '',
    primeiraHab: data.primeiraHab || data.hab || '',
    data_emissao: data.data_emissao || data.dataEmissao || '',
    data_validade: data.data_validade || data.dataValidade || '',
    rg: data.rg || data.docIdentidade || '',
    cpf: data.cpf || '',
    registro: data.registro || data.numeroRegistro || '',
    categoria: data.categoria || '',
    nacionalidade: 'BRASILEIRO(A)',
    filiacaoPai: data.filiacaoPai || data.pai || '',
    filiacaoMae: data.filiacaoMae || data.mae || '',
  };

  Object.entries(CNH_CONFIG.fields).forEach(([field, config]) => {
    ctx.font = config.font;
    ctx.fillStyle = config.color || 'black';
    const text = displayData[field as keyof typeof displayData] || '';
    ctx.fillText(text, config.x, config.y);
  });
}

async function drawImages(ctx: CanvasRenderingContext2D, data: CnhData): Promise<void> {
  // Draw photo
  if (data.foto) {
    try {
      const fotoDataUrl = await readFileAsDataURL(data.foto);
      const fotoImg = await loadImage(fotoDataUrl);
      const { x, y, width, height } = CNH_CONFIG.images.foto;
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
      const { x, y, width, height } = CNH_CONFIG.images.assinatura;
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
  ctx.font = 'bold 60px Arial';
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
}

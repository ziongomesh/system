# Código Completo - Sistema CNH

## Arquivo: client/src/lib/cnh-generator.ts

```typescript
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

// Template configuration for CNH generation
const CNH_CONFIG = {
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: 'bold 18px Asul, Arial, sans-serif' },
    nascimento: { x: 470, y: 290, font: 'bold 16px Asul, Arial, sans-serif' },
    primeiraHab: { x: 830, y: 230, font: 'bold 16px Asul, Arial, sans-serif' },
    data_emissao: { x: 470, y: 350, font: 'bold 16px Asul, Arial, sans-serif' },
    data_validade: { x: 650, y: 350, font: 'bold 16px Asul, Arial, sans-serif' },
    rg: { x: 470, y: 410, font: 'bold 16px Asul, Arial, sans-serif' },
    cpf: { x: 470, y: 470, font: 'bold 16px Asul, Arial, sans-serif' },
    registro: { x: 680, y: 470, font: 'bold 16px Asul, Arial, sans-serif', color: 'red' },
    categoria: { x: 870, y: 470, font: 'bold 16px Asul, Arial, sans-serif', color: 'red' },
    nacionalidade: { x: 470, y: 530, font: 'bold 16px Asul, Arial, sans-serif' },
    filiacaoPai: { x: 470, y: 590, font: 'bold 16px Asul, Arial, sans-serif' },
    filiacaoMae: { x: 470, y: 650, font: 'bold 16px Asul, Arial, sans-serif' },
  },
  images: {
    foto: { x: 175, y: 320, width: 260, height: 320 },
    assinatura: { x: 175, y: 650, width: 260, height: 80 },
  },
  espelho: {
    x: 30,
    y: 30,
    maxWidth: 200,
    lineHeight: 30,
    font: 'bold 24px Asul, Arial, sans-serif'
  }
};

async function loadFont(): Promise<void> {
  try {
    // Try multiple approaches to load the font
    const font = new FontFace('Asul', 'url(/fonts/Asul.ttf)');
    await font.load();
    document.fonts.add(font);
    
    // Wait for font to be ready
    await document.fonts.ready;
    
    // Verify font is loaded
    if (document.fonts.check('16px Asul')) {
      console.log('Asul font loaded successfully');
    } else {
      throw new Error('Font not available after loading');
    }
  } catch (error) {
    console.warn('Failed to load Asul font, using Arial fallback:', error);
  }
}

async function drawTemplate(ctx: CanvasRenderingContext2D): Promise<void> {
  // Load font first
  await loadFont();
  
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

function drawTexts(ctx: CanvasRenderingContext2D, data: CnhData): void {
  ctx.textAlign = 'left';
  
  // Map data to display values - compatible with both formats
  const displayData = {
    nome: data.nome || '',
    nascimento: data.dataNascimento || data.nascimento || '',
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
      const photoDataURL = await readFileAsDataURL(data.foto);
      const photoImg = await loadImage(photoDataURL);
      const config = CNH_CONFIG.images.foto;
      ctx.drawImage(photoImg, config.x, config.y, config.width, config.height);
    } catch (error) {
      console.error('Error loading photo:', error);
    }
  }

  // Draw signature
  if (data.assinatura) {
    try {
      const signatureDataURL = await readFileAsDataURL(data.assinatura);
      const signatureImg = await loadImage(signatureDataURL);
      const config = CNH_CONFIG.images.assinatura;
      ctx.drawImage(signatureImg, config.x, config.y, config.width, config.height);
    } catch (error) {
      console.error('Error loading signature:', error);
    }
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  
  const config = CNH_CONFIG.espelho;
  ctx.font = config.font;
  ctx.fillStyle = 'blue';
  ctx.textAlign = 'left';
  
  const lines = text.split('\n');
  lines.forEach((line, index) => {
    ctx.fillText(line, config.x, config.y + (index * config.lineHeight));
  });
}

export async function generateCNH(canvas: HTMLCanvasElement, data: CnhData): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Set canvas size
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  try {
    // Draw background template
    await drawTemplate(ctx);
    
    // Draw text fields
    drawTexts(ctx, data);
    
    // Draw images (photo and signature)
    await drawImages(ctx, data);
    
    // Draw espelho if provided
    if (data.espelho) {
      drawEspelho(ctx, data.espelho);
    }
  } catch (error) {
    console.error('Error generating CNH:', error);
    throw error;
  }
}
```

## Arquivo: public/css/fonts.css

```css
@font-face {
  font-family: 'Asul';
  src: url('/fonts/Asul.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Asul';
  src: url('/fonts/Asul.ttf') format('truetype');
  font-weight: bold;
  font-style: normal;
  font-display: swap;
}
```

## Arquivo: client/index.html

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <title>CNH Registration System</title>
    <link rel="stylesheet" href="/css/fonts.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
    <!-- This is a replit script which adds a banner on the top of the page when opened in development mode outside the replit environment -->
    <script type="text/javascript" src="https://replit.com/public/js/replit-dev-banner.js"></script>
  </body>
</html>
```

## Resumo das Funcionalidades

1. **Fonte Asul**: Configurada via CSS e carregada via JavaScript
2. **Campo de nascimento**: Aceita formato "12/12/2000, RIO DE JANEIRO, RJ"
3. **Template limpa1.png**: Usada como base da CNH
4. **Banco de dados**: Salva apenas a data (YYYY-MM-DD)
5. **Preview**: Mostra texto completo na CNH gerada

## Como usar

1. Preencha o formulário
2. No campo "Nascimento", digite: "12/02/2000, RIO DE JANEIRO, RJ"
3. Clique em "Gerar Preview"
4. A CNH será gerada com a imagem template e textos na fonte Asul
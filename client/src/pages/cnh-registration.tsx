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
  nascimento?: string;
  primeiraHab?: string;
  rg?: string;
  registro?: string;
  filiacaoPai?: string;
  filiacaoMae?: string;
}

const CNH_CONFIG = {
  width: 1011,
  height: 740,
  fields: {
    nome: { x: 190, y: 230, font: "bold 20px Asul", color: "#000000" },
    nascimento: { x: 470, y: 290, font: "bold 20px Asul", color: "#000000" },
    primeiraHab: { x: 830, y: 230, font: "bold 20px Asul", color: "#000000" },
    data_emissao: { x: 470, y: 350, font: "bold 20px Asul", color: "#000000" },
    data_validade: { x: 650, y: 350, font: "bold 20px Asul", color: "red" },
    rg: { x: 470, y: 410, font: "bold 20px Asul", color: "#000000" },
    cpf: { x: 470, y: 470, font: "bold 20px Asul", color: "#000000" },
    registro: { x: 680, y: 470, font: "bold 20px Asul", color: "red" },
    categoria: { x: 870, y: 470, font: "bold 20px Asul", color: "red" },
    nacionalidade: { x: 470, y: 530, font: "bold 20px Asul", color: "#000000" },
    filiacaoPai: { x: 470, y: 590, font: "bold 20px Asul", color: "#000000" },
    filiacaoMae: { x: 470, y: 650, font: "bold 20px Asul", color: "#000000" },
  },
  images: {
    foto: { x: 179, y: 280, width: 259, height: 345 },
    assinatura: { x: 187, y: 634, width: 243, height: 64 },
  },
};

// ✅ Load Asul font directly from the web (Google CDN)
async function loadFont(): Promise<void> {
  try {
    const boldFont = new FontFace(
      "Asul",
      "url(https://fonts.gstatic.com/s/asul/v22/VuJ3dNjKxYr42PbQD3ZGVtCM.woff2)",
      { style: "bold", weight: "700" },
    );

    await Promise.all([regularFont.load(), boldFont.load()]);
    document.fonts.add(regularFont);
    document.fonts.add(boldFont);

    await document.fonts.ready;

    console.log("Asul (Regular and Bold) loaded from web successfully");
  } catch (error) {
    console.error("Failed to load Asul font from web", error);
  }
}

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
    img.onload = () => {
      ctx.drawImage(img, 0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    img.onerror = (error) => {
      console.error("Failed to load limpa1.png, using fallback");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, CNH_CONFIG.width, CNH_CONFIG.height);
      resolve();
    };
    img.src = "/images/limpa1.png";
  });
}

function formatDateToBrazilian(dateStr: string): string {
  if (!dateStr) return "";
  if (dateStr.includes("/")) return dateStr;
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

async function drawTexts(
  ctx: CanvasRenderingContext2D,
  data: CnhData,
): Promise<void> {
  ctx.textAlign = "left";

  const displayData = {
    nome: data.nome || "",
    nascimento: data.dataNascimento || data.nascimento || "",
    primeiraHab: formatDateToBrazilian(data.hab || data.primeiraHab || ""),
    data_emissao: formatDateToBrazilian(data.dataEmissao || ""),
    data_validade: formatDateToBrazilian(data.dataValidade || ""),
    rg: data.rg || data.docIdentidade || "",
    cpf: data.cpf || "",
    registro: data.numeroRegistro || data.registro || "",
    categoria: data.categoria || "",
    nacionalidade: "BRASILEIRO(A)",
    filiacaoPai: data.filiacaoPai || data.pai || "",
    filiacaoMae: data.filiacaoMae || data.mae || "",
  };

  await document.fonts.ready;
  await new Promise((resolve) => setTimeout(resolve, 100));

  Object.entries(CNH_CONFIG.fields).forEach(([field, config]) => {
    ctx.font = config.font;
    ctx.fillStyle = config.color || "#000000";
    const text = displayData[field as keyof typeof displayData] || "";
    ctx.fillText(text, config.x, config.y);
  });
}

async function drawImages(
  ctx: CanvasRenderingContext2D,
  data: CnhData,
): Promise<void> {
  if (data.foto) {
    try {
      let fotoDataUrl: string;
      if (data.foto instanceof File) {
        fotoDataUrl = await readFileAsDataURL(data.foto);
      } else if (typeof data.foto === "string") {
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
      console.error("Error loading photo:", error);
    }
  }

  if (data.assinatura) {
    try {
      let assinaturaDataUrl: string;
      if (data.assinatura instanceof File) {
        assinaturaDataUrl = await readFileAsDataURL(data.assinatura);
      } else if (typeof data.assinatura === "string") {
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
      console.error("Error loading signature:", error);
    }
  }
}

function drawEspelho(ctx: CanvasRenderingContext2D, text?: string): void {
  if (!text) return;
  ctx.save();
  ctx.translate(130, 690);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "bold 60px Asul";
  ctx.fillStyle = "black";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function generateCNH(
  canvas: HTMLCanvasElement,
  data: CnhData,
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  // Set canvas dimensions
  canvas.width = CNH_CONFIG.width;
  canvas.height = CNH_CONFIG.height;

  // Load web fonts
  await loadFont();

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw background/template
  await drawTemplate(ctx);

  // Draw text fields
  await drawTexts(ctx, data);

  // Draw images (photo and signature)
  await drawImages(ctx, data);

  // Draw "espelho" text vertically
  drawEspelho(ctx, data.espelho);

  // Done!
  console.log("CNH image generation complete");
}

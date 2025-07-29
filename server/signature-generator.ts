import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

interface SignatureGeneratorOptions {
  name: string;
  outputPath: string;
}

export async function generateSignature(options: SignatureGeneratorOptions): Promise<string> {
  const { name, outputPath } = options;
  
  // Format name with double spaces between words
  const formattedName = name.trim().replace(/\s+/g, '  ');
  
  try {
    console.log('🚀 Starting signature generation for:', formattedName);
    
    // Create SVG signature with enhanced styling
    const width = 500;
    const height = 120;
    
    const svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#000000;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#333333;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#000000;stop-opacity:1" />
          </linearGradient>
          <style>
            .signature {
              font-family: 'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Lucida Calligraphy', 'Apple Chancery', 'Zapf Chancery', 'Dancing Script', 'Pacifico', 'Great Vibes', cursive;
              font-size: 42px;
              font-style: italic;
              font-weight: bold;
              fill: url(#textGradient);
              text-anchor: middle;
              dominant-baseline: middle;
              letter-spacing: 1px;
              stroke: #000000;
              stroke-width: 0.5;
              paint-order: stroke fill;
            }
            .signature-shadow {
              font-family: 'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Lucida Calligraphy', 'Apple Chancery', 'Zapf Chancery', 'Dancing Script', 'Pacifico', 'Great Vibes', cursive;
              font-size: 42px;
              font-style: italic;
              font-weight: bold;
              fill: #666666;
              text-anchor: middle;
              dominant-baseline: middle;
              letter-spacing: 1px;
              opacity: 0.4;
            }
            .underline {
              stroke: #000000;
              stroke-width: 1.5;
              fill: none;
              opacity: 0.8;
            }
          </style>
        </defs>
        
        <!-- Enhanced signature with multiple effects -->
        <g transform="translate(${width/2}, ${height/2}) rotate(-1.8)">
          <!-- Multiple shadow layers for depth -->
          <text x="2" y="2" class="signature-shadow" opacity="0.2">${formattedName}</text>
          <text x="1" y="1" class="signature-shadow" opacity="0.4">${formattedName}</text>
          <!-- Main signature text with gradient and stroke -->
          <text x="0" y="0" class="signature">${formattedName}</text>
          <!-- Decorative flourish underline -->
          <path d="M -160 30 Q -80 35 0 32 Q 80 35 160 30" class="underline"/>
          <!-- Additional decorative elements -->
          <circle cx="-170" cy="32" r="1.5" fill="#000000" opacity="0.6"/>
          <circle cx="170" cy="32" r="1.5" fill="#000000" opacity="0.6"/>
        </g>
      </svg>
    `;
    
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Convert SVG to PNG using Sharp
    await sharp(Buffer.from(svgContent))
      .png({ background: { r: 255, g: 255, b: 255, alpha: 0 } }) // Transparent background
      .toFile(outputPath);
    
    console.log('✅ Signature saved to:', outputPath);
    
    return outputPath;
    
  } catch (error) {
    console.error('❌ Error generating signature:', error);
    throw error;
  }
}

export default generateSignature;
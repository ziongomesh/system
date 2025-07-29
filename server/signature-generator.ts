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
    
    // Create SVG signature
    const width = 400;
    const height = 100;
    
    const svgContent = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <style>
            .signature {
              font-family: 'Times New Roman', 'Georgia', serif;
              font-size: 32px;
              font-style: italic;
              font-weight: bold;
              fill: #000000;
              text-anchor: middle;
              dominant-baseline: middle;
            }
            .underline {
              stroke: #000000;
              stroke-width: 1;
              fill: none;
            }
          </style>
        </defs>
        
        <!-- Signature text with slight rotation -->
        <g transform="translate(${width/2}, ${height/2}) rotate(-2)">
          <text x="0" y="0" class="signature">${formattedName}</text>
          <line x1="-120" y1="25" x2="120" y2="25" class="underline"/>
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
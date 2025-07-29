import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

interface SignatureGeneratorOptions {
  name: string;
  outputPath: string;
}

export async function generateSignature(options: SignatureGeneratorOptions): Promise<string> {
  const { name, outputPath } = options;
  
  // Format name with double spaces between words
  const formattedName = name.trim().replace(/\s+/g, '  ');
  
  let browser;
  try {
    console.log('🚀 Starting signature generation for:', formattedName);
    
    // Launch puppeteer with necessary options for server environment
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    });
    
    const page = await browser.newPage();
    
    // Set viewport
    await page.setViewport({ width: 1200, height: 800 });
    
    // Navigate to fontmeme.com cursive fonts page
    console.log('📄 Loading fontmeme.com...');
    await page.goto('https://fontmeme.com/pt/fontes-de-letras-cursivas/', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    
    // Wait for page to load completely
    await page.waitForTimeout(2000);
    
    // Fill the text input
    console.log('✏️ Entering text:', formattedName);
    await page.waitForSelector('#string', { timeout: 10000 });
    await page.click('#string');
    await page.evaluate(() => {
      const input = document.querySelector('#string') as HTMLInputElement;
      if (input) input.value = '';
    });
    await page.type('#string', formattedName);
    
    // Set color to black (#000000)
    console.log('🎨 Setting color to black...');
    await page.waitForSelector('#jscolorr', { timeout: 5000 });
    await page.click('#jscolorr');
    await page.evaluate(() => {
      const colorInput = document.querySelector('#jscolorr') as HTMLInputElement;
      if (colorInput) colorInput.value = '000000';
    });
    
    // Select Shorelines Script Bold font
    console.log('🔤 Setting font to Shorelines Script Bold...');
    await page.waitForSelector('#font_title', { timeout: 5000 });
    await page.select('#font_title', 'Shorelines Script Bold');
    
    // Wait a moment for font selection to apply
    await page.waitForTimeout(1000);
    
    // Click generate button
    console.log('🔄 Generating signature...');
    const generateButton = await page.waitForSelector('button[onclick*="generate"]', { timeout: 10000 });
    if (!generateButton) {
      throw new Error('Generate button not found');
    }
    await generateButton.click();
    
    // Wait for image to be generated
    console.log('⏳ Waiting for image generation...');
    await page.waitForSelector('#text_image', { timeout: 15000 });
    await page.waitForTimeout(3000); // Extra wait for image to fully load
    
    // Get the generated image
    const imageElement = await page.$('#text_image');
    if (!imageElement) {
      throw new Error('Generated image not found');
    }
    
    // Take screenshot of the image
    console.log('📸 Capturing signature image...');
    const imageBuffer = await imageElement.screenshot({
      type: 'png',
      omitBackground: true
    });
    
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Save the image
    fs.writeFileSync(outputPath, imageBuffer);
    console.log('✅ Signature saved to:', outputPath);
    
    return outputPath;
    
  } catch (error) {
    console.error('❌ Error generating signature:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

export default generateSignature;
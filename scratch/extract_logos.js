const path = require('path');
const sharp = require('sharp');

async function processLogos() {
  const input = path.resolve('referencias/WhatsApp Image 2026-09-17 at 17.11.50.jpeg');
  
  // Extract luminance from the black background
  // The black background has rgb ~ (0,0,0), the text and circles are warm
  const { data, info } = await sharp(input)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  
  // Create RGBA buffers for:
  // 1) Pure luminous white/silver logo
  // 2) Sapphire ice-blue logo
  const bufWhite = Buffer.alloc(w * h * 4);
  const bufBlue = Buffer.alloc(w * h * 4);

  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    
    // Perceived brightness
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    
    // Alpha curve with smooth thresholding
    let alpha = 0;
    if (lum > 18) {
      alpha = Math.min(255, Math.pow((lum - 18) / 200, 0.95) * 255);
    }
    
    // White / Platinum version
    bufWhite[i * 4] = 248;     // R
    bufWhite[i * 4 + 1] = 250; // G
    bufWhite[i * 4 + 2] = 252; // B
    bufWhite[i * 4 + 3] = Math.round(alpha);

    // Sapphire / Ice Blue version (#79b5f2 / #4d7ab8)
    bufBlue[i * 4] = Math.round(110 + (lum / 255) * 120);     // R
    bufBlue[i * 4 + 1] = Math.round(160 + (lum / 255) * 80);  // G
    bufBlue[i * 4 + 2] = Math.round(230 + (lum / 255) * 25);  // B
    bufBlue[i * 4 + 3] = Math.round(alpha);
  }

  await sharp(bufWhite, { raw: { width: w, height: h, channels: 4 } })
    .trim()
    .png()
    .toFile('assets/logo-white.png');
  console.log('Saved assets/logo-white.png');

  await sharp(bufBlue, { raw: { width: w, height: h, channels: 4 } })
    .trim()
    .png()
    .toFile('assets/logo-blue.png');
  console.log('Saved assets/logo-blue.png');
}

processLogos().catch(console.error);

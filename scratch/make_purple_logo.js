const path = require('path');
const sharp = require('sharp');

async function makePurpleLogo() {
  const input = path.resolve('referencias/WhatsApp Image 2026-09-17 at 17.11.50.jpeg');
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const bufPurple = Buffer.alloc(w * h * 4);

  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    let alpha = 0;
    if (lum > 18) {
      alpha = Math.min(255, Math.pow((lum - 18) / 200, 0.95) * 255);
    }
    // Deep luminous purple: R: 190, G: 130, B: 250
    bufPurple[i * 4] = Math.round(180 + (lum / 255) * 60);
    bufPurple[i * 4 + 1] = Math.round(120 + (lum / 255) * 80);
    bufPurple[i * 4 + 2] = Math.round(245 + (lum / 255) * 10);
    bufPurple[i * 4 + 3] = Math.round(alpha);
  }

  await sharp(bufPurple, { raw: { width: w, height: h, channels: 4 } })
    .trim()
    .png()
    .toFile('assets/logo-purple.png');
  console.log('Saved assets/logo-purple.png');
}

makePurpleLogo().catch(console.error);

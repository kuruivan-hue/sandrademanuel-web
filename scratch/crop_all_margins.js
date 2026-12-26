const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const fotosDir = path.resolve('fotos');
const outDir = path.resolve('assets/photos/curated');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function autoTrimBorders(inputPath, outputPath) {
  const image = sharp(inputPath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, c = info.channels;

  // Helper to get pixel
  function getPx(x, y) {
    const idx = (y * w + x) * c;
    return [data[idx], data[idx+1], data[idx+2]];
  }

  // Check corner pixels
  const cTL = getPx(0, 0);
  const cTR = getPx(w - 1, 0);
  const cBL = getPx(0, h - 1);
  const cBR = getPx(w - 1, h - 1);

  // A border is considered a margin if:
  // (a) it's near-black (r,g,b < 45) AND uniform
  // (b) or it matches the corner color across the entire row/col
  function isMarginPixel(r, g, b, targetR, targetG, targetB) {
    const diff = Math.abs(r - targetR) + Math.abs(g - targetG) + Math.abs(b - targetB);
    const isDark = (r < 45 && g < 45 && b < 45);
    return diff < 20 || (isDark && Math.abs(r - g) < 10 && Math.abs(g - b) < 10);
  }

  function isMarginRow(y, refColor) {
    let matchCount = 0;
    const step = Math.max(1, Math.floor(w / 100));
    let samples = 0;
    for (let x = 0; x < w; x += step) {
      samples++;
      const [r, g, b] = getPx(x, y);
      if (isMarginPixel(r, g, b, refColor[0], refColor[1], refColor[2])) {
        matchCount++;
      }
    }
    return (matchCount / samples) > 0.94;
  }

  function isMarginCol(x, refColor) {
    let matchCount = 0;
    const step = Math.max(1, Math.floor(h / 100));
    let samples = 0;
    for (let y = 0; y < h; y += step) {
      samples++;
      const [r, g, b] = getPx(x, y);
      if (isMarginPixel(r, g, b, refColor[0], refColor[1], refColor[2])) {
        matchCount++;
      }
    }
    return (matchCount / samples) > 0.94;
  }

  // Check top
  let top = 0;
  if (isMarginRow(0, cTL)) {
    while (top < h - 50 && isMarginRow(top, cTL)) top++;
  }

  // Check bottom
  let bottom = h - 1;
  if (isMarginRow(h - 1, cBL)) {
    while (bottom > top + 50 && isMarginRow(bottom, cBL)) bottom--;
  }

  // Check left
  let left = 0;
  if (isMarginCol(0, cTL)) {
    while (left < w - 50 && isMarginCol(left, cTL)) left++;
  }

  // Check right
  let right = w - 1;
  if (isMarginCol(w - 1, cTR)) {
    while (right > left + 50 && isMarginCol(right, cTR)) right--;
  }

  // Only crop if margin is significant (more than 10px)
  const finalTop = top > 10 ? top : 0;
  const finalBottom = (h - 1 - bottom) > 10 ? bottom : h - 1;
  const finalLeft = left > 10 ? left : 0;
  const finalRight = (w - 1 - right) > 10 ? right : w - 1;

  const cropW = finalRight - finalLeft + 1;
  const cropH = finalBottom - finalTop + 1;

  await sharp(inputPath)
    .extract({ left: finalLeft, top: finalTop, width: cropW, height: cropH })
    .jpeg({ quality: 92 })
    .toFile(outputPath);

  return {
    original: `${w}x${h}`,
    cropped: `${cropW}x${cropH}`,
    trimmed: { top: finalTop, bottom: h - 1 - finalBottom, left: finalLeft, right: w - 1 - finalRight }
  };
}

async function run() {
  const files = fs.readdirSync(fotosDir);
  for (const f of files) {
    if (!f.match(/\.(jpe?g|png)$/i)) continue;
    const safeName = f.replace(/[^a-zA-Z0-9._-]/g, '_');
    const res = await autoTrimBorders(path.join(fotosDir, f), path.join(outDir, safeName));
    console.log(`${f} -> ${safeName}:`, res);
  }
}

run().catch(console.error);

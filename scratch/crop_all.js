const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const fotosDir = path.resolve('fotos');
const outDir = path.resolve('scratch/cropped_photos');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function cropAll() {
  const files = fs.readdirSync(fotosDir);
  for (const file of files) {
    if (!file.match(/\.(jpe?g|png)$/i)) continue;
    const fullPath = path.join(fotosDir, file);
    const { data, info } = await sharp(fullPath).raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height, c = info.channels;
    
    function isBlackRow(y) {
      let darkCount = 0;
      const step = Math.max(1, Math.floor(w / 80));
      let samples = 0;
      for (let x = 0; x < w; x += step) {
        samples++;
        const idx = (y * w + x) * c;
        if (data[idx] < 22 && data[idx+1] < 22 && data[idx+2] < 22) darkCount++;
      }
      return (darkCount / samples) > 0.92;
    }

    function isBlackCol(x) {
      let darkCount = 0;
      const step = Math.max(1, Math.floor(h / 80));
      let samples = 0;
      for (let y = 0; y < h; y += step) {
        samples++;
        const idx = (y * w + x) * c;
        if (data[idx] < 22 && data[idx+1] < 22 && data[idx+2] < 22) darkCount++;
      }
      return (darkCount / samples) > 0.92;
    }

    let top = 0;
    while (top < h - 20 && isBlackRow(top)) top++;
    let bottom = h - 1;
    while (bottom > top + 20 && isBlackRow(bottom)) bottom--;
    let left = 0;
    while (left < w - 20 && isBlackCol(left)) left++;
    let right = w - 1;
    while (right > left + 20 && isBlackCol(right)) right--;

    const hasTopBorder = top > 15;
    const hasBottomBorder = (h - 1 - bottom) > 15;
    const hasLeftBorder = left > 15;
    const hasRightBorder = (w - 1 - right) > 15;

    let finalTop = hasTopBorder ? top : 0;
    let finalBottom = hasBottomBorder ? bottom : h - 1;
    let finalLeft = hasLeftBorder ? left : 0;
    let finalRight = hasRightBorder ? right : w - 1;

    const cropW = finalRight - finalLeft + 1;
    const cropH = finalBottom - finalTop + 1;

    const safeName = file.replace(/[^a-zA-Z0-9._-]/g, '_');
    const dest = path.join(outDir, safeName);

    await sharp(fullPath)
      .extract({ left: finalLeft, top: finalTop, width: cropW, height: cropH })
      .jpeg({ quality: 90 })
      .toFile(dest);
    
    console.log(`Saved ${safeName}: ${cropW}x${cropH} (trimmed top:${finalTop}, bottom:${h - 1 - finalBottom}, left:${finalLeft}, right:${w - 1 - finalRight})`);
  }
}

cropAll().then(() => console.log('All cropped successfully')).catch(console.error);

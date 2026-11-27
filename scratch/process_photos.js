const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const fotosDir = path.resolve('fotos');
const files = fs.readdirSync(fotosDir);

console.log('Files in fotos:', files);

async function inspectAndProcess() {
  for (const file of files) {
    if (!file.match(/\.(jpe?g|png)$/i)) continue;
    const fullPath = path.join(fotosDir, file);
    const meta = await sharp(fullPath).metadata();
    console.log(`\n--- ${file} ---`);
    console.log(`Dimensions: ${meta.width}x${meta.height}, format: ${meta.format}`);
    
    // Check raw pixel data to see if edges have solid black borders
    const { data, info } = await sharp(fullPath)
      .raw()
      .toBuffer({ resolveWithObject: true });
    
    const w = info.width;
    const h = info.height;
    const channels = info.channels;
    
    function getPixel(x, y) {
      const idx = (y * w + x) * channels;
      return { r: data[idx], g: data[idx+1], b: data[idx+2] };
    }
    
    function isBlackRow(y) {
      // Check if 95% of pixels in row y have r,g,b < 15
      let darkCount = 0;
      const sampleStep = Math.max(1, Math.floor(w / 100));
      let samples = 0;
      for (let x = 0; x < w; x += sampleStep) {
        samples++;
        const p = getPixel(x, y);
        if (p.r < 18 && p.g < 18 && p.b < 18) darkCount++;
      }
      return (darkCount / samples) > 0.95;
    }

    function isBlackCol(x) {
      let darkCount = 0;
      const sampleStep = Math.max(1, Math.floor(h / 100));
      let samples = 0;
      for (let y = 0; y < h; y += sampleStep) {
        samples++;
        const p = getPixel(x, y);
        if (p.r < 18 && p.g < 18 && p.b < 18) darkCount++;
      }
      return (darkCount / samples) > 0.95;
    }

    let top = 0;
    while (top < h - 10 && isBlackRow(top)) top++;

    let bottom = h - 1;
    while (bottom > top + 10 && isBlackRow(bottom)) bottom--;

    let left = 0;
    while (left < w - 10 && isBlackCol(left)) left++;

    let right = w - 1;
    while (right > left + 10 && isBlackCol(right)) right--;

    const cropHeight = bottom - top + 1;
    const cropWidth = right - left + 1;

    console.log(`Detected borders: top=${top}, bottom=${h - 1 - bottom}, left=${left}, right=${w - 1 - right}`);
    console.log(`Cropped size: ${cropWidth}x${cropHeight} (original ${w}x${h})`);
  }
}

inspectAndProcess().catch(console.error);

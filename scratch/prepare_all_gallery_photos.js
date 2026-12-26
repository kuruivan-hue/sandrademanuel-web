const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const curatedDir = path.resolve('assets/photos/curated');
const galleryDir = path.resolve('assets/photos/gallery');
if (!fs.existsSync(galleryDir)) fs.mkdirSync(galleryDir, { recursive: true });

// Process all images from curatedDir
const files = fs.readdirSync(curatedDir).filter(f => f.match(/\.(jpe?g|png)$/i));

async function processAll() {
  console.log(`Processing ${files.length} gallery photos...`);
  const galleryList = [];

  let idx = 1;
  for (const f of files) {
    const src = path.join(curatedDir, f);
    const destName = `galeria-${String(idx).padStart(2, '0')}.jpg`;
    const dest = path.join(galleryDir, destName);

    // Optimize to max 1920px width, 88 quality
    await sharp(src)
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toFile(dest);

    const meta = await sharp(dest).metadata();
    console.log(`Saved ${destName}: ${meta.width}x${meta.height} (from ${f})`);
    galleryList.push({
      file: `assets/photos/gallery/${destName}`,
      width: meta.width,
      height: meta.height,
      alt: `Sandra de Manuel — Arte Flamenco en directo (${idx})`
    });
    idx++;
  }

  fs.writeFileSync('scratch/gallery_list.json', JSON.stringify(galleryList, null, 2));
  console.log('Gallery manifest saved.');
}

processAll().catch(console.error);

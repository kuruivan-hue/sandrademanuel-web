const fs = require('fs');
const path = require('path');

const srcDir = path.resolve('assets/photos/curated');
const destDir = path.resolve('assets/photos');

const mapping = {
  'WhatsApp_Image_2026-11-11_at_11.08.27.jpeg': 'sandra-retrato-perfil.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__8_.jpeg': 'sandra-cueva-tablao.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__1_.jpeg': 'sandra-escena-pasion.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__9_.jpeg': 'sandra-tarantos-duende.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__10_.jpeg': 'sandra-tarantos-cuadro.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__5_.jpeg': 'sandra-cueva-baile.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__2_.jpeg': 'sandra-cueva-emocion.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__3_.jpeg': 'sandra-cueva-arco.jpg',
  'WhatsApp_Image_2026-11-11_at_11.08.27__4_.jpeg': 'sandra-floreo-manos.jpg',
  '12.jpg': 'sandra-clases-estudio.jpg',
  '1.jpg': 'sandra-bio-antigua.jpg'
};

for (const [src, dest] of Object.entries(mapping)) {
  const s = path.join(srcDir, src);
  const d = path.join(destDir, dest);
  if (fs.existsSync(s)) {
    fs.copyFileSync(s, d);
    console.log(`Copied ${src} -> ${dest}`);
  }
}

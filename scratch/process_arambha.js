const path = require('path');
const sharp = require('sharp');

async function processArambha() {
  await sharp('Arambha/3.jpg')
    .resize({ width: 1920, withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toFile('assets/photos/arambha-cuadro-completo.jpg');
  console.log('Saved assets/photos/arambha-cuadro-completo.jpg');

  await sharp('Arambha/11.jpg')
    .resize({ width: 1920, withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toFile('assets/photos/arambha-sandra-vanesa-baile.jpg');
  console.log('Saved assets/photos/arambha-sandra-vanesa-baile.jpg');

  await sharp('Arambha/10.jpg')
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toFile('assets/photos/arambha-vanesa-manton.jpg');
  console.log('Saved assets/photos/arambha-vanesa-manton.jpg');
}

processArambha().catch(console.error);

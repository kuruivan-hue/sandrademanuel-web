const path = require('path');
const sharp = require('sharp');

async function extractTitle() {
  // Crop the central title from logo-white
  // logo-white dimensions:
  const meta = await sharp('assets/logo-white.png').metadata();
  console.log('logo-white:', meta.width, meta.height);
  
  // Also create a version without the bottom-right text for the hero title if desired,
  // or use the full logo as the H1
}
extractTitle();

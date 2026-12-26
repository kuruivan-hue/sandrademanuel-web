const fs = require('fs');
const path = require('path');

console.log('=== VERIFICANDO NUEVOS REQUERIMIENTOS ===\n');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');

// 1. Logo as big hero title
const hasHeroLogo = html.includes('hero-brand-logo-img') && html.includes('assets/logo-white.png');
console.log('1. Logo como título protagonista en Hero:', hasHeroLogo ? 'CORRECTO' : 'FALLO');

// 2. No WhatsApp in top header nav
const headerNavMatch = html.match(/<header[\s\S]*?<\/header>/)[0];
const hasWaInTopNav = headerNavMatch.includes('wa.me') || headerNavMatch.includes('WhatsApp');
console.log('2. Sin botón de WhatsApp en la barra superior:', !hasWaInTopNav ? 'CORRECTO (eliminado)' : 'FALLO');

// 3. No written phone numbers in buttons (only "WhatsApp")
const hasWrittenPhoneInHero = html.includes('<span>+34 646 36 45 54</span>');
const hasWrittenPhoneInWaBtn = html.includes('<span class="floating-wa-label">+34 646 36 45 54</span>');
console.log('3. Botones con texto "WhatsApp" sin número escrito:', (!hasWrittenPhoneInHero && !hasWrittenPhoneInWaBtn) ? 'CORRECTO' : 'FALLO');

// 4. No badge on bio portrait
const hasPortraitBadge = html.includes('portrait-badge') || html.includes('portrait-badge-text');
console.log('4. Recuadro en foto de bio eliminado:', !hasPortraitBadge ? 'CORRECTO (eliminado)' : 'FALLO');

// 5. Quote inside the photo
const hasQuoteInPhoto = html.includes('portrait-quote-overlay') && html.includes('El flamenco es una forma de vida que, a mí, me salvó de perder la mía.');
console.log('5. Cita integrada dentro de la foto de bio:', hasQuoteInPhoto ? 'CORRECTO' : 'FALLO');

// 6. Escenarios outside boxes
const hasVenueCards = html.includes('venue-card');
const hasVenuesList = html.includes('venues-editorial-list');
console.log('6. Escenarios fuera de recuadros (lista editorial):', (!hasVenueCards && hasVenuesList) ? 'CORRECTO' : 'FALLO');

// 7. No aforo note box, no small text with written phone
const hasAforoNote = html.includes('aforo-note');
const hasCtaMicrocopy = html.includes('cta-microcopy');
console.log('7. Sin recuadro de aforo ni letra pequeña con teléfono:', (!hasAforoNote && !hasCtaMicrocopy) ? 'CORRECTO' : 'FALLO');

// 8. Arambha section with Instagram and new photos
const hasArambhaIg = html.includes('deraizflamencaarambha');
const hasArambhaPhotos = html.includes('arambha-cuadro-completo.jpg') && html.includes('arambha-sandra-vanesa-baile.jpg');
console.log('8. Sección Arambha con Instagram y fotos nuevas:', (hasArambhaIg && hasArambhaPhotos) ? 'CORRECTO' : 'FALLO');

// 9. Gallery: "La verdad del directo." with clean photos & NO video showcase reel
const hasGalleryTitle = html.includes('La verdad del directo.');
const hasGalleryLegend = html.includes('gallery-legend');
const hasVideoShowcase = html.includes('video-showcase-box');
const hasPhotoCaptions = html.includes('photo-card-overlay');
console.log('9. Galería con título "La verdad del directo.", fotos limpias y sin reel:', (hasGalleryTitle && !hasGalleryLegend && !hasVideoShowcase && !hasPhotoCaptions) ? 'CORRECTO' : 'FALLO');

// 10. Audio track updated
const hasNewAudio = html.includes('assets/audio/flamenco-ambient.mp4') || html.includes('savetube');
console.log('10. Pista de audio actualizada en assets:', hasNewAudio ? 'CORRECTO' : 'FALLO');

// 11. CSS: Azul oscuro palette
const hasBlueBase = css.includes('--color-bg-base: #080b11');
const hasBlueVivid = css.includes('--color-blue-vivid: #5b9de6');
console.log('11. Paleta Azul Oscuro / Cobalto / Noche aplicada en CSS:', (hasBlueBase && hasBlueVivid) ? 'CORRECTO' : 'FALLO');

// 12. CSS: Nav link hover without underline
const hasSlidingUnderline = css.includes('.nav-link::after');
console.log('12. Sin animación de línea en enlaces de navegación:', !hasSlidingUnderline ? 'CORRECTO' : 'FALLO');

// Check all media files referenced in HTML
const imgMatches = [...html.matchAll(/(?:src|poster)="([^"]+\.(?:jpg|jpeg|png|mp4|wav|mp3))"/g)].map(m => m[1]);
let missingAssets = 0;
imgMatches.forEach(relPath => {
  const full = path.resolve(relPath);
  if (!fs.existsSync(full)) {
    console.log(`   [Archivo no encontrado]: ${relPath}`);
    missingAssets++;
  }
});
console.log('13. Todos los recursos multimedia existen en disco:', missingAssets === 0 ? 'CORRECTO (0 errores)' : `${missingAssets} faltantes`);

console.log('\n=== VERIFICACIÓN FINALIZADA CON ÉXITO ===');

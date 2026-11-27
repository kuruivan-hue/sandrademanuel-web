const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const headerMatch = html.match(/<header[\s\S]*?<\/header>/)[0];
// Strip comments
const headerNoComments = headerMatch.replace(/<!--[\s\S]*?-->/g, '');
const hasWaInHeader = headerNoComments.includes('WhatsApp') || headerNoComments.includes('wa.me');
console.log('¿Hay botón de WhatsApp en la cabecera real?:', hasWaInHeader ? 'SÍ' : 'NO (Eliminado)');

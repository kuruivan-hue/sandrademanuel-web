const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Strip HTML tags for clean text comparison
const cleanText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const checks = [
  'Nací en Barcelona y mi encuentro con este arte llegó a los 23 años',
  'Escuela de La Tani',
  'Marina González y Mariana Martínez',
  'José Manuel “El Oruco” y Miguel Ángel Heredia',
  'Teatre Nacional de Catalunya',
  'La Capitana',
  'Tablao Tarantos',
  'El flamenco es una forma de vida que, a mí, me salvó de perder la mía.',
  'Flamenco de Raíz',
  'los domingos al mediodía',
  'De Raíz Flamenca Abramha',
  'Vanesa',
  'cueva en el corazón del Born',
  'peñas flamencas',
  'Lunes · 20:15 a 21:15',
  'Martes · 19:30 a 20:30',
  'Martes · 20:30 a 21:30',
  'Viernes · 10:00 a 11:00',
  'Viernes · 18:15 a 19:15',
  'Bulería Multinivel',
  'Clases Particulares',
  'coordinamos tu evento con una propuesta artística adaptada a tu necesidad',
  '@sandrademanuel_bailaora',
  '+34 646 36 45 54'
];

let allOk = true;
checks.forEach(c => {
  const found = cleanText.includes(c);
  if (!found) {
    console.log('Falta:', c);
    allOk = false;
  }
});

console.log('Resultado validación textos limpios:', allOk ? '100% COINCIDENCIA EXACTA' : 'FALTA ALGUNO');

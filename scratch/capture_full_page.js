const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Start server in-process
require('../server.js');
console.log('Server started in-process on http://localhost:3000');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function capture() {
  await new Promise(r => setTimeout(r, 1000));

  // Desktop screenshot
  console.log('Capturing desktop...');
  const p1 = spawn(edge, [
    '--headless=new',
    '--disable-gpu',
    '--window-size=1400,900',
    '--screenshot=' + path.resolve('scratch/shot_desktop_hero.png'),
    'http://localhost:3000/'
  ]);
  await new Promise(r => p1.on('close', r));
  console.log('Desktop hero captured.');

  // Mobile screenshot
  console.log('Capturing mobile...');
  const p2 = spawn(edge, [
    '--headless=new',
    '--disable-gpu',
    '--window-size=390,844',
    '--screenshot=' + path.resolve('scratch/shot_mobile_hero.png'),
    'http://localhost:3000/'
  ]);
  await new Promise(r => p2.on('close', r));
  console.log('Mobile hero captured.');

  process.exit(0);
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});

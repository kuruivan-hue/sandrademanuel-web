const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(os.tmpdir(), 'edge-shot-' + Date.now());

async function fetchJson(port) {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await new Promise((resolve, reject) => {
        const req = http.get(`http://127.0.0.1:${port}/json`, r => {
          let body = '';
          r.on('data', d => body += d);
          r.on('end', () => resolve(JSON.parse(body)));
        });
        req.on('error', reject);
        req.setTimeout(500, () => req.destroy());
      });
      return res;
    } catch (e) {
      await new Promise(r => setTimeout(r, 200));
    }
  }
  throw new Error('Could not connect to Edge DevTools port ' + port);
}

async function takeSnapshots() {
  const port = 9240;
  const browser = spawn(edge, [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank'
  ]);

  try {
    const pages = await fetchJson(port);
    const page = pages.find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(res => ws.onopen = res);

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        const handler = (event) => {
          const msg = JSON.parse(event.data);
          if (msg.id === id) {
            ws.removeEventListener('message', handler);
            resolve(msg.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    const fileUrl = 'file:///' + path.resolve('index.html').replace(/\\/g, '/');

    // 1. Desktop 1400x900
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1400,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await send('Page.navigate', { url: fileUrl });
    await new Promise(r => setTimeout(r, 2200));

    // Force all reveal elements visible for capturing full sections
    await send('Runtime.evaluate', {
      expression: "document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));"
    });
    await new Promise(r => setTimeout(r, 500));

    const shotHero = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/view_desktop_hero.png', Buffer.from(shotHero.data, 'base64'));
    console.log('Saved scratch/view_desktop_hero.png');

    // Scroll to Trayectoria
    await send('Runtime.evaluate', {
      expression: "document.getElementById('trayectoria').scrollIntoView();"
    });
    await new Promise(r => setTimeout(r, 600));
    const shotTrayectoria = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/view_desktop_trayectoria.png', Buffer.from(shotTrayectoria.data, 'base64'));
    console.log('Saved scratch/view_desktop_trayectoria.png');

    // Scroll to Espectaculos
    await send('Runtime.evaluate', {
      expression: "document.getElementById('espectaculos').scrollIntoView();"
    });
    await new Promise(r => setTimeout(r, 600));
    const shotShows = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/view_desktop_shows.png', Buffer.from(shotShows.data, 'base64'));
    console.log('Saved scratch/view_desktop_shows.png');

    // Scroll to Clases
    await send('Runtime.evaluate', {
      expression: "document.getElementById('clases').scrollIntoView();"
    });
    await new Promise(r => setTimeout(r, 600));
    const shotClases = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/view_desktop_clases.png', Buffer.from(shotClases.data, 'base64'));
    console.log('Saved scratch/view_desktop_clases.png');

    // 2. Mobile 390x844
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await send('Runtime.evaluate', {
      expression: "window.scrollTo(0, 0);"
    });
    await new Promise(r => setTimeout(r, 800));
    const shotMobileHero = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/view_mobile_hero.png', Buffer.from(shotMobileHero.data, 'base64'));
    console.log('Saved scratch/view_mobile_hero.png');

    ws.close();
  } finally {
    browser.kill();
  }
}

takeSnapshots().then(() => console.log('All snapshots captured')).catch(console.error);

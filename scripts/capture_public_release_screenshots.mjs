import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const DIST_DIR = path.resolve('dist');
const PORT = 5192;
const CDP_PORT = 9228;
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA_DIR = path.resolve('scratch/edge_prod_capture_ordered');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function createStaticServer() {
  return http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
    const filePath = path.join(DIST_DIR, reqPath);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath).pipe(res);
    } else {
      const indexFile = path.join(DIST_DIR, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        fs.createReadStream(indexFile).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    }
  });
}

function cdpRequest(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1000000);
    const timer = setTimeout(() => {
      ws.removeEventListener('message', onMessage);
      reject(new Error(`CDP request timed out: ${method}`));
    }, 25000);

    function onMessage(event) {
      try {
        const data = JSON.parse(event.data);
        if (data.id === id) {
          clearTimeout(timer);
          ws.removeEventListener('message', onMessage);
          if (data.error) {
            reject(new Error(`CDP Error (${method}): ${JSON.stringify(data.error)}`));
          } else {
            resolve(data.result);
          }
        }
      } catch (e) {
        clearTimeout(timer);
        ws.removeEventListener('message', onMessage);
        reject(e);
      }
    }
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalInPage(ws, expression) {
  const result = await cdpRequest(ws, 'Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  return result?.result?.value;
}

async function waitForCondition(ws, conditionExpr, description, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const passed = await evalInPage(ws, `Boolean(${conditionExpr})`);
    if (passed) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  const bodyText = await evalInPage(ws, `document.body.innerText.substring(0, 300)`);
  throw new Error(`Timeout waiting for: ${description}. Page excerpt: ${bodyText}`);
}

async function main() {
  const server = createStaticServer();
  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));
  console.log(`[1] Static server listening on http://127.0.0.1:${PORT}`);

  if (fs.existsSync(USER_DATA_DIR)) {
    fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(USER_DATA_DIR, { recursive: true });

  const edge = spawn(EDGE_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--allow-insecure-localhost',
    '--disable-web-security',
    '--window-size=1440,900'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        const resp = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
        const targets = await resp.json();
        const page = targets.find((t) => t.type === 'page');
        if (page && page.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch (e) {}
    }

    if (!wsUrl) throw new Error('Could not connect to Edge CDP');
    console.log('[2] Connected to Edge CDP target:', wsUrl);

    const ws = new WebSocket(wsUrl);
    await new Promise((resolve) => ws.addEventListener('open', resolve));

    await cdpRequest(ws, 'Page.enable');
    await cdpRequest(ws, 'Runtime.enable');
    await cdpRequest(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    console.log('[3] Navigating to http://127.0.0.1:' + PORT + '/ ...');
    await cdpRequest(ws, 'Page.navigate', { url: `http://127.0.0.1:${PORT}/` });

    console.log('[4] Waiting for login screen account tiles...');
    await waitForCondition(
      ws,
      `document.querySelector('.xp-account-tile')`,
      'Login screen account tiles'
    );
    console.log('    Login screen ready.');

    console.log('[5] Clicking Josiah engineer account tile...');
    await evalInPage(ws, `
      const tile = document.querySelector('.xp-account-tile');
      if (tile) tile.click();
    `);

    console.log('[6] Waiting for login transition to complete and desktop reveal...');
    await waitForCondition(
      ws,
      `document.querySelector('.shell-desktop') && !document.querySelector('.xp-welcome-overlay') && !document.querySelector('.login-screen')`,
      'Desktop reveal after welcome overlay'
    );
    await new Promise((r) => setTimeout(r, 2000));

    fs.mkdirSync('docs/screenshots', { recursive: true });

    // 1. Desktop Screenshot with SVG Wallpaper
    console.log('[7] Capturing public_release_xp_desktop.png...');
    const shot1 = await cdpRequest(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('docs/screenshots/public_release_xp_desktop.png', Buffer.from(shot1.data, 'base64'));
    console.log(`    Successfully saved public_release_xp_desktop.png (${Buffer.from(shot1.data, 'base64').length} bytes)`);

    // 2. Open Projects Application via Desktop Icon (detail: 0)
    console.log('[8] Opening Projects Application...');
    await evalInPage(ws, `
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      if (btn) {
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
      }
    `);

    console.log('    Waiting for Projects app catalogue...');
    await waitForCondition(
      ws,
      `document.querySelectorAll('.project-card').length === 5`,
      'Projects catalogue with 5 project cards'
    );
    await new Promise((r) => setTimeout(r, 1000));

    // Open Quadruped Robot detail FIRST
    console.log('[9] Opening Quadruped Robot detail...');
    await evalInPage(ws, `
      const card = document.querySelector('.project-card[data-slug="quadruped-robot"]');
      if (card) {
        const btn = card.querySelector('.xp-btn-primary') || card;
        btn.click();
      }
    `);

    console.log('    Waiting for Quadruped photo gallery...');
    await waitForCondition(
      ws,
      `document.querySelector('.project-photo-grid')`,
      'Quadruped photo gallery grid'
    );
    await new Promise((r) => setTimeout(r, 1500));

    // Scroll photo gallery into view
    await evalInPage(ws, `
      const grid = document.querySelector('.project-photo-grid');
      if (grid) grid.scrollIntoView({ block: 'center' });
    `);
    await new Promise((r) => setTimeout(r, 1200));

    console.log('[10] Capturing public_release_quadruped_gallery.png...');
    const shot2 = await cdpRequest(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('docs/screenshots/public_release_quadruped_gallery.png', Buffer.from(shot2.data, 'base64'));
    console.log(`    Successfully saved public_release_quadruped_gallery.png (${Buffer.from(shot2.data, 'base64').length} bytes)`);

    // Navigate back to catalogue
    console.log('[11] Navigating back to Projects catalogue...');
    await evalInPage(ws, `
      const backBtn = document.querySelector('.project-detail-nav button');
      if (backBtn) backBtn.click();
    `);
    await waitForCondition(
      ws,
      `document.querySelectorAll('.project-card').length === 5`,
      'Projects catalogue after Back click'
    );
    await new Promise((r) => setTimeout(r, 1000));

    // Open Tilling Robot detail SECOND
    console.log('[12] Opening Agricultural Tilling Robot detail...');
    await evalInPage(ws, `
      const card = document.querySelector('.project-card[data-slug="tilling-robot"]');
      if (card) {
        const btn = card.querySelector('.xp-btn-primary') || card;
        btn.click();
      }
    `);

    console.log('    Waiting for project detail and video player...');
    await waitForCondition(
      ws,
      `document.querySelector('.project-videos-section')`,
      'Project videos section'
    );
    await new Promise((r) => setTimeout(r, 1500));

    // Scroll video player into view
    await evalInPage(ws, `
      const sec = document.querySelector('.project-videos-section');
      if (sec) sec.scrollIntoView({ block: 'center' });
    `);
    await new Promise((r) => setTimeout(r, 1200));

    console.log('[13] Capturing public_release_tilling_video.png...');
    const shot3 = await cdpRequest(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('docs/screenshots/public_release_tilling_video.png', Buffer.from(shot3.data, 'base64'));
    console.log(`    Successfully saved public_release_tilling_video.png (${Buffer.from(shot3.data, 'base64').length} bytes)`);

    // 3. Open Recruiter Mode via Desktop Icon or Start Menu (detail: 0)
    console.log('[14] Opening Recruiter Mode...');
    await evalInPage(ws, `
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="recruiter-mode"]');
      if (btn) {
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
      }
    `);

    console.log('    Waiting for Recruiter Mode window...');
    await waitForCondition(
      ws,
      `document.querySelector('.recruiter-mode-container, .recruiter-app, .recruiter-tab-container') || document.querySelectorAll('.window').length >= 2`,
      'Recruiter Mode window frame'
    );
    await new Promise((r) => setTimeout(r, 1500));

    console.log('[15] Capturing public_release_recruiter_mode.png...');
    const shot4 = await cdpRequest(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('docs/screenshots/public_release_recruiter_mode.png', Buffer.from(shot4.data, 'base64'));
    console.log(`    Successfully saved public_release_recruiter_mode.png (${Buffer.from(shot4.data, 'base64').length} bytes)`);

    ws.close();
    console.log('\n[SUCCESS] ALL 4 PUBLIC RELEASE SCREENSHOTS CAPTURED AND VERIFIED!');
  } finally {
    edge.kill();
    server.close();
    try {
      fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
    } catch (e) {}
  }
}

main().catch((err) => {
  console.error('[FAIL] Screenshot capture failed:', err);
  process.exit(1);
});

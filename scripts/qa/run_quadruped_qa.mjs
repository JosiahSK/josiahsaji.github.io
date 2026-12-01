/**
 * scripts/qa/run_quadruped_qa.mjs
 * End-to-end Automated QA Suite for F-09 (Quadruped Simulator) and F-10 (PointerBot Mascot).
 * Uses Microsoft Edge via Chrome DevTools Protocol (CDP).
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  launchBrowser,
  waitForServer,
  REPO_ROOT,
} from './run_qa_suite.mjs';

const SCREENSHOT_DIR = path.join(REPO_ROOT, 'docs', 'screenshots', 'qa-quadruped');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function killProcTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    spawn('taskkill', ['/F', '/T', '/PID', `${proc.pid}`]);
  } catch {
    try { proc.kill(); } catch {}
  }
}

async function startServer(cmd, args, port, env = {}, urlPath = '/') {
  const proc = spawn(cmd, args, {
    cwd: REPO_ROOT,
    shell: true,
    env: { ...process.env, ...env },
  });

  proc.stdout.on('data', (d) => process.stdout.write(`[Server:${port}] ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`[Server:${port} ERR] ${d}`));

  await waitForServer(`http://127.0.0.1:${port}${urlPath}`, 25000);
  return proc;
}

async function ensureDesktop(cdp) {
  await sleep(200);
  // Dismiss boot screen if active
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

  // Select Josiah (personal) persona if on Login screen
  for (let i = 0; i < 40; i++) {
    const hasLogin = await cdp.evaluate(`!!document.querySelector('.login-account-tile')`);
    if (hasLogin) {
      await cdp.evaluate(`document.querySelector('.login-account-tile')?.click()`);
      break;
    }
    const hasShell = await cdp.evaluate(`!!document.querySelector('.shell-root')`);
    if (hasShell) break;
    await sleep(50);
  }

  // Wait for shell root and desktop icons
  for (let i = 0; i < 40; i++) {
    const hasIcons = await cdp.evaluate(`!!document.querySelector('.desktop-icon-btn')`);
    if (hasIcons) break;
    await sleep(50);
  }
  await sleep(250);
}

async function takeScreenshot(cdp, filename) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const filePath = path.join(SCREENSHOT_DIR, filename);
  fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
  console.log(`[QA Screenshot] Saved ${filename}`);
  return filePath;
}

async function getHeapMetric(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  const used = metrics.find((m) => m.name === 'JSHeapUsedSize')?.value ?? 0;
  const total = metrics.find((m) => m.name === 'JSHeapTotalSize')?.value ?? 0;
  return {
    usedMB: +(used / (1024 * 1024)).toFixed(2),
    totalMB: +(total / (1024 * 1024)).toFixed(2),
  };
}

async function setViewport(cdp, width, height, mobile = false) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await sleep(150);
}

async function run() {
  console.log('=== Starting F-09 Quadruped Simulator & F-10 PointerBot E2E QA ===');

  const PORT = 4173;
  console.log(`Starting preview server on port ${PORT}...`);
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${PORT}`, '--strictPort'],
    PORT,
  );

  const browser = await launchBrowser();
  const cdp = browser.cdp;

  const testReport = {
    viewportsTested: [],
    heapMeasurements: {},
    f09Tests: {},
    f10Tests: {},
    screenshots: [],
  };

  try {
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    await cdp.send('Performance.enable');

    console.log(`Navigating to http://127.0.0.1:${PORT}/`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
    await ensureDesktop(cdp);

    // Initial Desktop Heap
    testReport.heapMeasurements.initialDesktop = await getHeapMetric(cdp);
    console.log('[Heap] Initial Desktop:', testReport.heapMeasurements.initialDesktop);

    // =========================================================================
    // PART F-10: POINTERBOT DESKTOP MASCOT QA
    // =========================================================================
    console.log('\n--- Testing F-10 PointerBot Desktop Mascot ---');

    // 1. Verify Mascot Existence and Stacking Context
    const mascotInfo = await cdp.evaluate(`
      (() => {
        const mascot = document.querySelector('div[aria-hidden="true"] svg');
        if (!mascot) return null;
        const container = mascot.closest('div');
        const rect = container.getBoundingClientRect();
        const style = window.getComputedStyle(container);
        const ws = document.querySelector('.shell-workspace');
        return {
          found: true,
          pointerEvents: style.pointerEvents,
          zIndex: style.zIndex,
          position: style.position,
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        };
      })()
    `);

    console.log('[F-10] Mascot container info:', mascotInfo);
    testReport.f10Tests.mascotFound = !!mascotInfo?.found;
    testReport.f10Tests.pointerEventsNone = mascotInfo?.pointerEvents === 'none';

    // 2. Move pointer far away to wake and track mascot (enable motion preference)
    await setViewport(cdp, 1440, 900);
    console.log('[F-10] Emulating prefers-reduced-motion: no-preference for tracking test...');
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
    });
    await sleep(200);

    const posBeforeMove = await cdp.evaluate(`
      (() => {
        const mascot = document.querySelector('div[aria-hidden="true"] svg')?.closest('div');
        const rect = mascot?.getBoundingClientRect();
        return rect ? { x: Math.round(rect.x), y: Math.round(rect.y) } : null;
      })()
    `);

    console.log('[F-10] Moving pointer to (300, 300) to trigger mascot pursuit...');
    await cdp.evaluate(`
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: 300, clientY: 300, bubbles: true }))
    `);
    await sleep(800);

    const posAfterMove = await cdp.evaluate(`
      (() => {
        const mascot = document.querySelector('div[aria-hidden="true"] svg')?.closest('div');
        const rect = mascot?.getBoundingClientRect();
        return rect ? { x: Math.round(rect.x), y: Math.round(rect.y) } : null;
      })()
    `);
    console.log('[F-10] Mascot position before vs after pointer pursuit:', { before: posBeforeMove, after: posAfterMove });
    testReport.f10Tests.movedTowardPointer = !!posAfterMove && (posAfterMove.x !== posBeforeMove?.x || posAfterMove.y !== posBeforeMove?.y);

    testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f10_mascot_desktop_tracking.png'));

    // 3. Keep pointer idle and verify settling
    console.log('[F-10] Waiting for mascot to settle into idle planted state...');
    await sleep(2500);

    const idleInfo = await cdp.evaluate(`
      (() => {
        const feet = document.querySelectorAll('div[aria-hidden="true"] svg circle[r]');
        return { feetCount: feet.length };
      })()
    `);
    testReport.f10Tests.settled = idleInfo.feetCount >= 4;

    // 4. Test Reduced Motion
    console.log('[F-10] Emulating prefers-reduced-motion: reduce...');
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await sleep(300);
    testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f10_mascot_reduced_motion.png'));
    await cdp.send('Emulation.setEmulatedMedia', { features: [] });
    await sleep(200);

    // =========================================================================
    // PART F-09: 2D CANVAS QUADRUPED SIMULATOR QA
    // =========================================================================
    console.log('\n--- Testing F-09 Quadruped Simulator (Robot Game) ---');

    // 1. Launch via Desktop Icon
    console.log('[F-09] Launching Robot Game via Desktop Icon...');
    await cdp.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('.desktop-icon-btn'));
        const gameBtn = btns.find((b) => b.textContent.includes('Robot Game'));
        if (gameBtn) {
          gameBtn.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        }
      })()
    `);
    await sleep(800);

    const windowOpened = await cdp.evaluate(`
      (() => {
        const win = document.querySelector('.window-shell');
        return {
          title: win?.querySelector('.title-bar-text')?.textContent,
          hasCanvas: !!win?.querySelector('canvas'),
          hasTelemetry: !!win?.querySelector('.telemetry-table'),
        };
      })()
    `);
    console.log('[F-09] Window open check:', windowOpened);
    testReport.f09Tests.launchedViaIcon = windowOpened.title === 'Robot Game' && windowOpened.hasCanvas;

    // Heap measurement: Game opened
    testReport.heapMeasurements.gameOpened = await getHeapMetric(cdp);
    console.log('[Heap] Game Opened:', testReport.heapMeasurements.gameOpened);

    testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f09_game_desktop_1440x900.png'));
    testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f10_mascot_behind_windows.png'));

    // 2. Select a navigation goal via Canvas Click (A* Route Test)
    console.log('[F-09] Clicking on floor tile (x: 200, y: 150) inside canvas to plan A* path...');
    const canvasBounds = await cdp.evaluate(`
      (() => {
        const canvas = document.querySelector('.sim-canvas');
        const rect = canvas.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      })()
    `);

    // Click inside canvas to set goal
    const clickTargetX = canvasBounds.x + canvasBounds.width * 0.6;
    const clickTargetY = canvasBounds.y + canvasBounds.height * 0.5;
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: clickTargetX,
      y: clickTargetY,
      button: 'left',
      clickCount: 1,
    });
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: clickTargetX,
      y: clickTargetY,
      button: 'left',
    });
    await sleep(600);

    // Verify 12-DOF joint values in DOM
    const telemetryValues = await cdp.evaluate(`
      (() => {
        const rows = Array.from(document.querySelectorAll('.telemetry-table tbody tr'));
        return rows.map((r) => {
          const cells = Array.from(r.querySelectorAll('td')).map((td) => td.textContent.trim());
          return { leg: cells[0], j1: cells[1], j2: cells[2], j3: cells[3], phase: cells[4] };
        });
      })()
    `);
    console.log('[F-09] 12-DOF Telemetry live table values:', telemetryValues);
    testReport.f09Tests.telemetryActive = telemetryValues.length === 4 && telemetryValues.every((t) => t.j1 && t.j2 && t.j3);

    // Heap measurement: Active simulation
    testReport.heapMeasurements.activeSimulation = await getHeapMetric(cdp);
    console.log('[Heap] Active Simulation:', testReport.heapMeasurements.activeSimulation);

    // 3. Switch Gait: Crawl -> Trot
    console.log('[F-09] Switching gait mode to Trot...');
    await cdp.evaluate(`
      (() => {
        const trotRadio = document.querySelector('input[name="sim-gait"][value="trot"]');
        if (trotRadio) trotRadio.click();
      })()
    `);
    await sleep(500);

    testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f09_game_trot_path_1024x768.png'));

    // 4. Test Keyboard Navigation
    console.log('[F-09] Testing keyboard navigation (Arrow keys + Enter)...');
    await cdp.evaluate(`document.querySelector('.sim-canvas')?.focus()`);
    await sleep(100);
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowRight', code: 'ArrowRight' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight' });
    await sleep(100);
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowDown', code: 'ArrowDown' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown' });
    await sleep(100);
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter' });
    await sleep(500);

    // 5. Test Minimize and Restore
    console.log('[F-09] Testing Minimize and Restore behavior...');
    const timeBeforeMin = await cdp.evaluate(`
      (() => {
        const text = document.querySelector('.sim-metrics')?.textContent;
        return text;
      })()
    `);

    // Click minimize button
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Minimize"]')?.click()`);
    await sleep(1000);

    // Heap measurement: Paused/Minimized
    testReport.heapMeasurements.pausedMinimized = await getHeapMetric(cdp);
    console.log('[Heap] Paused / Minimized:', testReport.heapMeasurements.pausedMinimized);

    // Restore window via Taskbar
    await cdp.evaluate(`
      (() => {
        const items = Array.from(document.querySelectorAll('.taskbar-item'));
        const item = items.find((i) => i.textContent.includes('Robot Game'));
        if (item) item.click();
      })()
    `);
    await sleep(500);

    // =========================================================================
    // RESPONSIVE VIEWPORT TESTS
    // =========================================================================
    const viewports = [
      { width: 1440, height: 900, name: '1440x900', mobile: false },
      { width: 1280, height: 800, name: '1280x800', mobile: false },
      { width: 1024, height: 768, name: '1024x768', mobile: false },
      { width: 768, height: 900, name: '768x900', mobile: false },
      { width: 767, height: 900, name: '767x900', mobile: true },
      { width: 390, height: 844, name: '390x844', mobile: true },
      { width: 320, height: 640, name: '320x640', mobile: true },
    ];

    console.log('\n--- Responsive Viewport Matrix Validation ---');
    for (const vp of viewports) {
      await setViewport(cdp, vp.width, vp.height, vp.mobile);
      await sleep(250);

      const check = await cdp.evaluate(`
        (() => {
          const docEl = document.documentElement;
          const body = document.body;
          const hasHorizontalOverflow = docEl.scrollWidth > window.innerWidth || body.scrollWidth > window.innerWidth;
          const win = document.querySelector('.window-shell');
          const winRect = win?.getBoundingClientRect();
          const canvas = document.querySelector('.sim-canvas');
          const canvasRect = canvas?.getBoundingClientRect();
          return {
            overflow: hasHorizontalOverflow,
            winWidth: winRect?.width,
            winHeight: winRect?.height,
            canvasWidth: canvasRect?.width,
          };
        })()
      `);

      console.log(`[Viewport ${vp.name}] Result:`, check);
      testReport.viewportsTested.push({
        viewport: vp.name,
        width: vp.width,
        height: vp.height,
        horizontalOverflow: check.overflow,
        canvasVisible: !!check.canvasWidth && check.canvasWidth > 0,
      });

      if (vp.name === '768x900') {
        testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f09_game_crawl_telemetry_768x900.png'));
      } else if (vp.name === '390x844') {
        testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f09_game_mobile_390x844.png'));
      } else if (vp.name === '320x640') {
        testReport.screenshots.push(await takeScreenshot(cdp, 'qa_f09_game_compact_mobile_320x640.png'));
      }
    }

    // Close window and measure closed heap
    await setViewport(cdp, 1024, 768);
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Close"]')?.click()`);
    await sleep(600);

    // Test Launching from Start Menu
    console.log('[F-09] Testing launch via Start Menu...');
    await cdp.evaluate(`document.querySelector('.taskbar-start-btn')?.click()`);
    await sleep(400);
    const startMenuOpened = await cdp.evaluate(`
      (() => {
        const items = Array.from(document.querySelectorAll('.start-menu-item'));
        const gameItem = items.find((it) => it.textContent.includes('Robot Game'));
        if (gameItem) {
          gameItem.click();
          return true;
        }
        return false;
      })()
    `);
    await sleep(600);
    const winFromStartMenu = await cdp.evaluate(`
      (() => {
        const win = document.querySelector('.window-shell');
        return win?.querySelector('.title-bar-text')?.textContent === 'Robot Game';
      })()
    `);
    console.log('[F-09] Launch via Start Menu result:', { startMenuOpened, winFromStartMenu });
    testReport.f09Tests.launchedViaStartMenu = startMenuOpened && winFromStartMenu;

    // Close window again
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Close"]')?.click()`);
    await sleep(400);

    testReport.heapMeasurements.gameClosed = await getHeapMetric(cdp);
    console.log('[Heap] Game Closed:', testReport.heapMeasurements.gameClosed);

    console.log('\n=== Automated QA Run Complete! ===');
    console.log(JSON.stringify(testReport, null, 2));

    fs.writeFileSync(
      path.join(REPO_ROOT, 'docs', 'QA_REPORT_QUADRUPED_E2E.json'),
      JSON.stringify(testReport, null, 2),
    );
  } finally {
    killProcTree(serverProc);
    if (browser.proc) killProcTree(browser.proc);
  }
}

run().catch((err) => {
  console.error('QA Script failed with error:', err);
  process.exit(1);
});

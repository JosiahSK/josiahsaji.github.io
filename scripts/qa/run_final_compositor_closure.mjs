/**
 * scripts/qa/run_final_compositor_closure.mjs
 * Comprehensive automated regression closure for Desktop Compositor & Geometry.
 *
 * Requirements: Node.js >= 22.0.0
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  launchBrowser,
  waitForServer,
  runCommand,
  REPO_ROOT,
  SCREENSHOT_DIR,
} from './run_qa_suite.mjs';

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

  await waitForServer(`http://127.0.0.1:${port}${urlPath}`, 20000);
  return proc;
}

async function ensureDesktop(cdp) {
  await sleep(150);
  // Dismiss boot if present
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

  // Select Josiah persona if on Login screen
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
  await sleep(200);
}

async function runCompositorClosure() {
  console.log('=== Building Project for Final Compositor Closure ===');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const port = 5192;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp, tmpProfile } = await launchBrowser(9340);
  const results = {};

  try {
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');

    const browserVersion = await cdp.send('Browser.getVersion');
    console.log('Edge Browser Version:', browserVersion.product);
    results.browserVersion = browserVersion.product;

    // -------------------------------------------------------------------------
    // 1. Missing Viewport: 1024 x 768
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Testing Missing Viewport: 1024 x 768 ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1024,
      height: 768,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await ensureDesktop(cdp);

    // Launch Projects and maximize it
    await cdp.evaluate(`(() => {
      const icon = Array.from(document.querySelectorAll('.desktop-icon-btn')).find(el => el.textContent.includes('Projects'));
      icon?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(300);

    // Maximize window
    await cdp.evaluate(`(() => {
      const maxBtn = document.querySelector('.title-bar-controls button[title="Maximize"]');
      maxBtn?.click();
    })()`);
    await sleep(300);

    const measurements1024 = await cdp.evaluate(`(() => {
      const ws = document.querySelector('.shell-workspace');
      const dt = document.querySelector('.desktop');
      const tb = document.querySelector('.shell-taskbar');
      const win = document.querySelector('.window-shell');
      const tbRect = tb?.getBoundingClientRect();
      const wsRect = ws?.getBoundingClientRect();
      const dtRect = dt?.getBoundingClientRect();
      const winRect = win?.getBoundingClientRect();

      // Hit test at window title bar coordinate (center horizontally, y=14)
      const hitEls = document.elementsFromPoint(512, 14);

      return {
        workspace: { x: wsRect?.x, y: wsRect?.y, width: wsRect?.width, height: wsRect?.height, top: wsRect?.top, bottom: wsRect?.bottom },
        desktop: { x: dtRect?.x, y: dtRect?.y, width: dtRect?.width, height: dtRect?.height, top: dtRect?.top, bottom: dtRect?.bottom },
        taskbar: { x: tbRect?.x, y: tbRect?.y, width: tbRect?.width, height: tbRect?.height, top: tbRect?.top, bottom: tbRect?.bottom },
        maximizedWindow: { x: winRect?.x, y: winRect?.y, width: winRect?.width, height: winRect?.height, top: winRect?.top, bottom: winRect?.bottom },
        windowBottomVsTaskbarTop: tbRect?.top - winRect?.bottom,
        desktopBottomVsTaskbarTop: tbRect?.top - dtRect?.bottom,
        contentClipping: {
          desktopScrollHeight: dt?.scrollHeight,
          desktopClientHeight: dt?.clientHeight,
          isClipped: dt?.scrollHeight > dt?.clientHeight,
        },
        hitTestTitleBar: {
          tag: hitEls[0]?.tagName,
          className: hitEls[0]?.className,
          isInsideTitleBar: hitEls[0]?.closest('.title-bar') !== null,
        }
      };
    })()`);
    console.log('1024x768 Measurements:', measurements1024);

    const screenshot1024 = await cdp.captureScreenshot('qa_compositor_1024x768_maximized.png');
    console.log('Captured:', screenshot1024);

    results.test1_1024x768 = {
      measurements: measurements1024,
      screenshot: 'qa_compositor_1024x768_maximized.png',
      pass:
        measurements1024.desktop.height === 728 &&
        measurements1024.workspace.height === 728 &&
        measurements1024.taskbar.top === 728 &&
        measurements1024.maximizedWindow.bottom === 728 &&
        measurements1024.windowBottomVsTaskbarTop === 0 &&
        measurements1024.desktopBottomVsTaskbarTop === 0 &&
        measurements1024.contentClipping.isClipped === false &&
        measurements1024.hitTestTitleBar.isInsideTitleBar === true,
    };

    // -------------------------------------------------------------------------
    // 2. Mobile Single-Tap Launching at 390 x 844
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Verifying Mobile Single-Tap Launching at 390 x 844 ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

    // Reload page to start with 0 open windows
    await cdp.evaluate(`sessionStorage.clear()`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await ensureDesktop(cdp);

    const initialWinCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    console.log('Initial windows count at 390x844:', initialWinCount);

    // Get Projects icon coordinates
    const projectsCoords = await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      const r = btn.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);

    // Dispatch touch-pointer tap (touchStart followed by touchEnd)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: projectsCoords.x, y: projectsCoords.y }],
    });
    await sleep(50);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await sleep(400);

    const winCountAfterProjectsTap = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    const openedAppTitle1 = await cdp.evaluate(`document.querySelector('.window-shell .title-bar-text')?.textContent`);
    console.log('After single touch tap Projects: windows count =', winCountAfterProjectsTap, 'title =', openedAppTitle1);

    const screenshotTouch1 = await cdp.captureScreenshot('qa_mobile_390px_touch_tap_projects.png');

    // Close Projects window via close button to clear desktop
    await cdp.evaluate(`(() => {
      const closeBtn = document.querySelector('.title-bar-controls button[title="Close"]');
      closeBtn?.click();
    })()`);
    await sleep(300);

    // Repeat with Resume desktop icon
    const resumeCoords = await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="resume"]');
      const r = btn.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);

    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: resumeCoords.x, y: resumeCoords.y }],
    });
    await sleep(50);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await sleep(400);

    const winCountAfterResumeTap = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    const openedAppTitle2 = await cdp.evaluate(`document.querySelector('.window-shell .title-bar-text')?.textContent`);
    console.log('After single touch tap Resume: windows count =', winCountAfterResumeTap, 'title =', openedAppTitle2);

    const screenshotTouch2 = await cdp.captureScreenshot('qa_mobile_390px_touch_tap_resume.png');

    // Verify desktop mouse double-click and keyboard activation at 1280x800
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });

    // Close all windows
    await cdp.evaluate(`(() => {
      document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
    })()`);
    await sleep(300);

    // 1) Mouse single click selects icon but does not launch
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 40, y: 50, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 40, y: 50, button: 'left', clickCount: 1 });
    await sleep(150);

    const desktopSingleClickWinCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    const desktopSingleClickSelected = await cdp.evaluate(`document.querySelector('.desktop-icon-btn[data-app-id="projects"]')?.classList.contains('selected')`);

    // 2) Mouse double click launches
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 40, y: 50, button: 'left', clickCount: 2 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 40, y: 50, button: 'left', clickCount: 2 });
    await sleep(300);

    const desktopDoubleClickWinCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);

    // Close window
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Close"]')?.click()`);
    await sleep(300);

    // 3) Keyboard activation: focus icon and press Enter
    await cdp.evaluate(`document.querySelector('.desktop-icon-btn[data-app-id="projects"]')?.focus()`);
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(300);

    const keyboardEnterWinCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);

    // Close window
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Close"]')?.click()`);
    await sleep(300);

    // 4) Keyboard activation: focus icon and press Space
    await cdp.evaluate(`document.querySelector('.desktop-icon-btn[data-app-id="resume"]')?.focus()`);
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
    await sleep(300);

    const keyboardSpaceWinCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);

    results.test2_mobileTouchAndParity = {
      touchTapProjectsWindowCount: winCountAfterProjectsTap,
      touchTapProjectsTitle: openedAppTitle1,
      touchTapResumeWindowCount: winCountAfterResumeTap,
      touchTapResumeTitle: openedAppTitle2,
      desktopSingleClickWinCount,
      desktopSingleClickSelected,
      desktopDoubleClickWinCount,
      keyboardEnterWinCount,
      keyboardSpaceWinCount,
      touchScreenshots: [screenshotTouch1, screenshotTouch2],
      pass:
        winCountAfterProjectsTap === 1 &&
        openedAppTitle1 === 'Projects' &&
        winCountAfterResumeTap === 1 &&
        openedAppTitle2 === 'Resume' &&
        desktopSingleClickWinCount === 0 &&
        desktopSingleClickSelected === true &&
        desktopDoubleClickWinCount === 1 &&
        keyboardEnterWinCount === 1 &&
        keyboardSpaceWinCount === 1,
    };
    console.log('Test 2 Result:', results.test2_mobileTouchAndParity.pass);

    // -------------------------------------------------------------------------
    // 3. Verify Window Manipulation at 1280 x 800
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Verifying Window Manipulation at 1280 x 800 ---');
    // Ensure 1 floating window (Projects) is open
    await cdp.evaluate(`(() => {
      document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
    })()`);
    await sleep(300);

    await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(400);

    // Initial bounds
    const initialBounds = await cdp.evaluate(`(() => {
      const win = document.querySelector('.window-shell');
      const r = win.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
    })()`);
    console.log('Initial floating bounds:', initialBounds);

    // Drag by title bar: move by dx=80, dy=60
    const titleBarCenter = await cdp.evaluate(`(() => {
      const tb = document.querySelector('.window-shell .title-bar');
      const r = tb.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: titleBarCenter.x, y: titleBarCenter.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: titleBarCenter.x + 80, y: titleBarCenter.y + 60, button: 'left' });
    await sleep(100);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: titleBarCenter.x + 80, y: titleBarCenter.y + 60, button: 'left' });
    await sleep(200);

    const boundsAfterDrag = await cdp.evaluate(`(() => {
      const win = document.querySelector('.window-shell');
      const r = win.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
    })()`);
    console.log('Bounds after drag:', boundsAfterDrag);
    const dragPassed = boundsAfterDrag.x > initialBounds.x && boundsAfterDrag.y > initialBounds.y;

    // Resize through all 8 handles
    const resizeDirections = ['e', 's', 'se', 'w', 'n', 'nw', 'ne', 'sw'];
    const resizeResults = {};

    for (const dir of resizeDirections) {
      const handleCoords = await cdp.evaluate(`(() => {
        const h = document.querySelector('.window-resize-handle[data-resize="${dir}"]');
        if (!h) return null;
        const r = h.getBoundingClientRect();
        return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
      })()`);

      if (!handleCoords) {
        resizeResults[dir] = { found: false };
        continue;
      }

      const beforeR = await cdp.evaluate(`(() => {
        const r = document.querySelector('.window-shell').getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
      })()`);

      // Delta: drag outward slightly
      const dx = dir.includes('e') ? 20 : (dir.includes('w') ? -20 : 0);
      const dy = dir.includes('s') ? 20 : (dir.includes('n') ? -20 : 0);

      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: handleCoords.x, y: handleCoords.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: handleCoords.x + dx, y: handleCoords.y + dy, button: 'left' });
      await sleep(100);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: handleCoords.x + dx, y: handleCoords.y + dy, button: 'left' });
      await sleep(150);

      const afterR = await cdp.evaluate(`(() => {
        const r = document.querySelector('.window-shell').getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
      })()`);

      resizeResults[dir] = {
        before: beforeR,
        after: afterR,
        dimensionChanged: beforeR.width !== afterR.width || beforeR.height !== afterR.height || beforeR.x !== afterR.x || beforeR.y !== afterR.y,
      };
    }
    console.log('Resize 8 directions results:', Object.keys(resizeResults).map(k => `${k}: ${resizeResults[k].dimensionChanged}`));

    // Test minimum dimensions: attempt to crush window via 'se' handle towards top-left
    const seHandle = await cdp.evaluate(`(() => {
      const h = document.querySelector('.window-resize-handle[data-resize="se"]');
      const r = h.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: seHandle.x, y: seHandle.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: seHandle.x - 700, y: seHandle.y - 700, button: 'left' });
    await sleep(100);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: seHandle.x - 700, y: seHandle.y - 700, button: 'left' });
    await sleep(200);

    const minBounds = await cdp.evaluate(`(() => {
      const r = document.querySelector('.window-shell').getBoundingClientRect();
      return { width: Math.round(r.width), height: Math.round(r.height) };
    })()`);
    console.log('Attempted crushed bounds:', minBounds);
    const minDimensionsEnforced = minBounds.width >= 280 && minBounds.height >= 160;

    // Maximize and restore
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Maximize"]')?.click()`);
    await sleep(300);
    const maximizedBounds = await cdp.evaluate(`(() => {
      const r = document.querySelector('.window-shell').getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
    })()`);

    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Restore"]')?.click()`);
    await sleep(300);
    const restoredBounds = await cdp.evaluate(`(() => {
      const r = document.querySelector('.window-shell').getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
    })()`);

    // Minimize and restore through taskbar
    await cdp.evaluate(`document.querySelector('.title-bar-controls button[title="Minimize"]')?.click()`);
    await sleep(300);
    const isMinimized = await cdp.evaluate(`(() => {
      const w = document.querySelector('.window-shell');
      return w?.hasAttribute('hidden') || w?.hidden === true;
    })()`);

    await cdp.evaluate(`document.querySelector('.taskbar-item')?.click()`);
    await sleep(300);
    const isRestored = await cdp.evaluate(`(() => {
      const w = document.querySelector('.window-shell');
      return !w?.hasAttribute('hidden') && w?.hidden === false;
    })()`);

    // Multiple windows focus and z-index order
    await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="resume"]');
      btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(400);

    const zOrder1 = await cdp.evaluate(`(() => {
      const wins = Array.from(document.querySelectorAll('.window-shell'));
      return wins.map(w => ({
        title: w.querySelector('.title-bar-text')?.textContent,
        zIndex: parseInt(w.style.zIndex || '0', 10),
        isFocused: w.classList.contains('focused')
      }));
    })()`);

    // Click first window to focus it
    await cdp.evaluate(`(() => {
      const pWin = Array.from(document.querySelectorAll('.window-shell')).find(w => w.textContent.includes('Projects'));
      pWin?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      pWin?.focus();
    })()`);
    await sleep(300);

    const zOrder2 = await cdp.evaluate(`(() => {
      const wins = Array.from(document.querySelectorAll('.window-shell'));
      return wins.map(w => ({
        title: w.querySelector('.title-bar-text')?.textContent,
        zIndex: parseInt(w.style.zIndex || '0', 10),
        isFocused: w.classList.contains('focused')
      }));
    })()`);

    // Close window control
    await cdp.evaluate(`(() => {
      const pWin = Array.from(document.querySelectorAll('.window-shell')).find(w => w.textContent.includes('Projects'));
      pWin?.querySelector('.title-bar-controls button[title="Close"]')?.click();
    })()`);
    await sleep(300);
    const winCountAfterControlClose = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);

    const screenshotManip = await cdp.captureScreenshot('qa_compositor_1280x800_window_manipulation.png');

    results.test3_windowManipulation = {
      dragPassed,
      allEightResizesPassed: Object.values(resizeResults).every(r => r.dimensionChanged),
      minDimensionsEnforced,
      minBounds,
      maximizedBounds,
      restoredBounds,
      minimizeRestorePassed: isMinimized && isRestored,
      zOrderSwitchPassed: zOrder1.find(w => w.title === 'Resume')?.isFocused && zOrder2.find(w => w.title === 'Projects')?.isFocused,
      winCountAfterControlClose,
      screenshot: 'qa_compositor_1280x800_window_manipulation.png',
      pass:
        dragPassed &&
        Object.values(resizeResults).every(r => r.dimensionChanged) &&
        minDimensionsEnforced &&
        maximizedBounds.width === 1280 &&
        maximizedBounds.height === 760 &&
        isMinimized &&
        isRestored &&
        winCountAfterControlClose === 1,
    };
    console.log('Test 3 Result:', results.test3_windowManipulation.pass);

    // -------------------------------------------------------------------------
    // 4. System Overlays with At Least Two Windows Open
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Verifying System Overlays with At Least 2 Windows Open ---');
    // We already have Resume open; open Projects as well
    await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(400);

    const winCountPreOverlay = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    console.log('Windows open for overlay test:', winCountPreOverlay);

    // Open StartMenu using native mouse click on Start button
    const startCoords = await cdp.evaluate(`(() => {
      const b = document.querySelector('.taskbar-start-btn');
      const r = b?.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startCoords.x, y: startCoords.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: startCoords.x, y: startCoords.y, button: 'left', clickCount: 1 });
    await sleep(300);

    // Hit test at actual overlapping coordinates between StartMenu and open window
    const overlayHitTests = await cdp.evaluate(`(() => {
      const menu = document.querySelector('.shell-start-menu');
      const r = menu?.getBoundingClientRect();
      if (!r) return null;

      // Point inside start menu items: x = 100, y = r.top + 50
      const testX = Math.round(r.x + 80);
      const testY = Math.round(r.y + 60);

      const hitEls = document.elementsFromPoint(testX, testY);
      const topmostTag = hitEls[0]?.tagName;
      const topmostClass = hitEls[0]?.className;
      const isStartMenuTopmost = hitEls[0]?.closest('.shell-start-menu') !== null;
      const hasWindowUnderneath = hitEls.some(el => el.classList?.contains('window-shell'));

      // Check taskbar visibility and interaction point
      const tb = document.querySelector('.shell-taskbar');
      const tbRect = tb?.getBoundingClientRect();
      const tbHitEls = document.elementsFromPoint(Math.round(tbRect.x + tbRect.width / 2), Math.round(tbRect.y + tbRect.height / 2));

      return {
        menuRect: { x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, bottom: r.bottom },
        testPoint: { x: testX, y: testY },
        topmostTag,
        topmostClass,
        isStartMenuTopmost,
        hasWindowUnderneath,
        elementsChain: hitEls.slice(0, 5).map(e => e.tagName + '.' + (e.className || '')),
        taskbarTopmostTag: tbHitEls[0]?.tagName,
        taskbarTopmostClass: tbHitEls[0]?.className,
      };
    })()`);
    console.log('Overlay hit test results:', overlayHitTests);

    // Verify StartMenu receives pointer clicks: click About item
    await cdp.evaluate(`(() => {
      const aboutItem = Array.from(document.querySelectorAll('.start-menu-item')).find(el => el.textContent.includes('About'));
      aboutItem?.click();
    })()`);
    await sleep(400);

    const winCountAfterStartClick = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    const startMenuClosedAfterLaunch = await cdp.evaluate(`document.querySelector('.shell-start-menu') === null`);
    console.log('After StartMenu item click: winCount =', winCountAfterStartClick, 'menuClosed =', startMenuClosedAfterLaunch);

    // Reopen StartMenu and close via Escape, verifying focus recovery to Start button
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startCoords.x, y: startCoords.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: startCoords.x, y: startCoords.y, button: 'left', clickCount: 1 });
    await sleep(300);

    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(200);

    const startMenuClosedAfterEscape = await cdp.evaluate(`document.querySelector('.shell-start-menu') === null`);
    const activeAfterEscape = await cdp.evaluate(`(() => {
      return {
        tag: document.activeElement?.tagName,
        className: document.activeElement?.className,
        isStartBtn: document.activeElement?.classList.contains('taskbar-start-btn')
      };
    })()`);
    console.log('Focus after StartMenu Escape dismiss:', activeAfterEscape);

    const screenshotOverlay = await cdp.captureScreenshot('qa_compositor_system_overlays_start_menu.png');

    results.test4_systemOverlays = {
      overlayHitTests,
      winCountAfterStartClick,
      startMenuClosedAfterLaunch,
      startMenuClosedAfterEscape,
      activeAfterEscape,
      screenshot: 'qa_compositor_system_overlays_start_menu.png',
      pass:
        overlayHitTests?.isStartMenuTopmost === true &&
        winCountAfterStartClick >= 3 &&
        startMenuClosedAfterLaunch === true &&
        startMenuClosedAfterEscape === true &&
        activeAfterEscape.isStartBtn === true,
    };
    console.log('Test 4 Result:', results.test4_systemOverlays.pass);

    // -------------------------------------------------------------------------
    // 5. Test Blank Desktop Interactions
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Testing Blank Desktop Interactions ---');
    // Close all windows
    await cdp.evaluate(`(() => {
      document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
    })()`);
    await sleep(300);

    // 1) Click uncovered desktop icon selects it
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 40, y: 50, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 40, y: 50, button: 'left', clickCount: 1 });
    await sleep(150);

    const iconSelected1 = await cdp.evaluate(`document.querySelector('.desktop-icon-btn[data-app-id="projects"]')?.classList.contains('selected')`);
    const activeEl1 = await cdp.evaluate(`document.activeElement?.getAttribute('data-app-id')`);

    // 2) Click blank desktop space (e.g. at x=600, y=400) deselects it
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 600, y: 400, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 600, y: 400, button: 'left', clickCount: 1 });
    await sleep(150);

    const iconSelected2 = await cdp.evaluate(`document.querySelector('.desktop-icon-btn[data-app-id="projects"]')?.classList.contains('selected')`);

    // 3) Launch window, click window content does not steal focus or clear improperly
    await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(400);

    const winFocused1 = await cdp.evaluate(`document.querySelector('.window-shell')?.classList.contains('focused')`);

    // Click inside window content pane
    const winContentCenter = await cdp.evaluate(`(() => {
      const body = document.querySelector('.window-shell .window-body');
      const r = body.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: winContentCenter.x, y: winContentCenter.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: winContentCenter.x, y: winContentCenter.y, button: 'left', clickCount: 1 });
    await sleep(150);

    const winFocused2 = await cdp.evaluate(`document.querySelector('.window-shell')?.classList.contains('focused')`);

    // 4) Click uncovered workspace area outside the window
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 1000, y: 500, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 1000, y: 500, button: 'left', clickCount: 1 });
    await sleep(150);

    const winCountAfterWorkspaceClick = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);

    const screenshotBlank = await cdp.captureScreenshot('qa_compositor_blank_desktop_interactions.png');

    results.test5_blankDesktopInteractions = {
      iconSelected1,
      activeEl1,
      iconDeselectedAfterBlankClick: !iconSelected2,
      winFocused1,
      winFocused2,
      winCountAfterWorkspaceClick,
      screenshot: 'qa_compositor_blank_desktop_interactions.png',
      pass:
        iconSelected1 === true &&
        activeEl1 === 'projects' &&
        iconSelected2 === false &&
        winFocused1 === true &&
        winFocused2 === true &&
        winCountAfterWorkspaceClick === 1,
    };
    console.log('Test 5 Result:', results.test5_blankDesktopInteractions.pass);

    // Save JSON results
    const reportPath = path.join(SCREENSHOT_DIR, 'qa_compositor_closure_report.json');
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf-8');
    console.log('\nReport written to:', reportPath);

  } finally {
    try { await cdp.close(); } catch {}
    killProcTree(browserProc);
    killProcTree(serverProc);
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
  }

  // ---------------------------------------------------------------------------
  // 6. Development vs Production Parity & Base Path Build
  // ---------------------------------------------------------------------------
  console.log('\n--- 6. Development vs Production Parity & Base Path Check ---');
  // Check Dev Server
  const devPort = 5193;
  const devProc = await startServer(
    'npm.cmd',
    ['run', 'dev', '--', '--host', '127.0.0.1', '--port', `${devPort}`, '--strictPort'],
    devPort
  );
  const { proc: devBrowser, cdp: devCdp, tmpProfile: devTmp } = await launchBrowser(9341);

  try {
    await devCdp.send('Page.enable');
    await devCdp.send('DOM.enable');
    await devCdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false });
    await devCdp.send('Page.navigate', { url: `http://127.0.0.1:${devPort}/` });
    await ensureDesktop(devCdp);

    const devMetrics = await devCdp.evaluate(`(() => {
      const ws = document.querySelector('.shell-workspace')?.getBoundingClientRect();
      const dt = document.querySelector('.desktop')?.getBoundingClientRect();
      const tb = document.querySelector('.shell-taskbar')?.getBoundingClientRect();
      return { wsHeight: ws?.height, dtHeight: dt?.height, tbTop: tb?.top };
    })()`);
    console.log('Dev server compositor metrics at 1024x768:', devMetrics);

    results.devParity = {
      devMetrics,
      pass: devMetrics.wsHeight === 728 && devMetrics.dtHeight === 728 && devMetrics.tbTop === 728,
    };
  } finally {
    try { await devCdp.close(); } catch {}
    killProcTree(devBrowser);
    killProcTree(devProc);
    try { fs.rmSync(devTmp, { recursive: true, force: true }); } catch {}
  }

  // Check Base Path build
  console.log('Building with VITE_BASE_PATH="/josiahsaji.github.io/"...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/josiahsaji.github.io/' });

  const basePort = 5194;
  const baseProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${basePort}`, '--strictPort'],
    basePort,
    { VITE_BASE_PATH: '/josiahsaji.github.io/' },
    '/josiahsaji.github.io/'
  );
  const { proc: baseBrowser, cdp: baseCdp, tmpProfile: baseTmp } = await launchBrowser(9342);

  try {
    await baseCdp.send('Page.enable');
    await baseCdp.send('DOM.enable');
    await baseCdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false });
    await baseCdp.send('Page.navigate', { url: `http://127.0.0.1:${basePort}/josiahsaji.github.io/` });
    await ensureDesktop(baseCdp);

    const baseMetrics = await baseCdp.evaluate(`(() => {
      const ws = document.querySelector('.shell-workspace')?.getBoundingClientRect();
      const dt = document.querySelector('.desktop')?.getBoundingClientRect();
      const tb = document.querySelector('.shell-taskbar')?.getBoundingClientRect();
      return { wsHeight: ws?.height, dtHeight: dt?.height, tbTop: tb?.top };
    })()`);
    console.log('Base path preview compositor metrics at 1024x768:', baseMetrics);

    results.basePathParity = {
      baseMetrics,
      pass: baseMetrics.wsHeight === 728 && baseMetrics.dtHeight === 728 && baseMetrics.tbTop === 728,
    };
  } finally {
    try { await baseCdp.close(); } catch {}
    killProcTree(baseBrowser);
    killProcTree(baseProc);
    try { fs.rmSync(baseTmp, { recursive: true, force: true }); } catch {}
  }

  // Restore clean root build for final distribution
  console.log('Rebuilding standard root build...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  console.log('\n=== ALL COMPOSITOR CLOSURE CHECKS COMPLETED ===');
  console.log('Final Results Summary:', {
    test1_1024x768: results.test1_1024x768.pass,
    test2_mobileTouchAndParity: results.test2_mobileTouchAndParity.pass,
    test3_windowManipulation: results.test3_windowManipulation.pass,
    test4_systemOverlays: results.test4_systemOverlays.pass,
    test5_blankDesktopInteractions: results.test5_blankDesktopInteractions.pass,
    devParity: results.devParity.pass,
    basePathParity: results.basePathParity.pass,
  });
}

runCompositorClosure().catch(console.error);

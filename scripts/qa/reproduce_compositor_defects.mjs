/**
 * scripts/qa/reproduce_compositor_defects.mjs
 * Rigorous pre-fix reproduction of:
 *   - Defect A: Desktop icons overlaying windows (hit testing, pointer events, visual overlap)
 *   - Defect B: Double taskbar inset and window clipping
 *
 * Requirements: Node.js >= 22 (Node 24 native WebSocket)
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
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

async function startServer(cmd, args, port, env = {}) {
  const proc = spawn(cmd, args, {
    cwd: REPO_ROOT,
    shell: true,
    env: { ...process.env, ...env },
  });

  proc.stdout.on('data', (d) => process.stdout.write(`[Server:${port}] ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`[Server:${port} ERR] ${d}`));

  await waitForServer(`http://127.0.0.1:${port}/`, 20000);
  return proc;
}

const VIEWPORTS = [
  { width: 390, height: 844, mobile: true, label: '390x844_mobile' },
  { width: 320, height: 844, mobile: true, label: '320x844_mobile' },
  { width: 767, height: 900, mobile: true, label: '767x900_mobile' },
  { width: 768, height: 900, mobile: false, label: '768x900_desktop' },
  { width: 1280, height: 800, mobile: false, label: '1280x800_desktop' },
];

async function runReproduction() {
  console.log('=== Building project for reproduction ===');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const port = 5198;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp } = await launchBrowser(9355);
  const report = {};

  try {
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');

    for (const vp of VIEWPORTS) {
      console.log(`\n======================================================`);
      console.log(`Testing Viewport: ${vp.width}x${vp.height} (${vp.label})`);
      console.log(`======================================================`);

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.mobile,
      });

      // Clear session flag and navigate
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
      await sleep(150);
      await cdp.evaluate(`try { sessionStorage.clear(); } catch {}`);
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
      await sleep(100);

      // Skip boot immediately
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

      // Wait for Login screen
      for (let i = 0; i < 30; i++) {
        const hasLogin = await cdp.evaluate(`!!document.querySelector('.login-account-tile')`);
        if (hasLogin) break;
        await sleep(50);
      }

      // Log in as Josiah (personal persona)
      await cdp.evaluate(`(() => {
        const btn = Array.from(document.querySelectorAll('.login-account-tile')).find(b => b.textContent.includes('Josiah'));
        if (btn) btn.click();
      })()`);

      // Wait for Shell
      for (let i = 0; i < 30; i++) {
        const hasShell = await cdp.evaluate(`!!document.querySelector('.shell-root')`);
        if (hasShell) break;
        await sleep(50);
      }
      await sleep(200);

      // Launch Projects app
      console.log('Launching Projects app...');
      await cdp.evaluate(`(() => {
        const btn = Array.from(document.querySelectorAll('.desktop-icon-btn')).find(b => b.textContent.includes('Projects'));
        if (btn) {
          btn.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        }
      })()`);

      // Wait for window to appear
      for (let i = 0; i < 30; i++) {
        const hasWin = await cdp.evaluate(`!!document.querySelector('.window-shell')`);
        if (hasWin) break;
        await sleep(50);
      }
      await sleep(300);

      // If desktop, maximize the Projects window so we can inspect full workspace coverage
      if (!vp.mobile) {
        await cdp.evaluate(`(() => {
          const maxBtn = document.querySelector('.title-bar-controls button[title="Maximize"]');
          if (maxBtn) maxBtn.click();
        })()`);
        await sleep(200);
      }

      // Capture screenshot before correction
      const screenshotName = `qa_defect_repro_${vp.label}.png`;
      await cdp.captureScreenshot(screenshotName);
      console.log(`Captured screenshot: ${screenshotName}`);

      // Detailed DOM & Layout Inspection
      const metrics = await cdp.evaluate(`(() => {
        const win = document.querySelector('.window-shell');
        const titleBar = document.querySelector('.title-bar');
        const titleBarText = document.querySelector('.title-bar-text');
        const closeBtn = document.querySelector('.title-bar-controls button[title="Close"]');
        const minBtn = document.querySelector('.title-bar-controls button[title="Minimize"]');
        const maxBtn = document.querySelector('.title-bar-controls button[title="Maximize"]');
        const winBody = document.querySelector('.window-body');
        const desktop = document.querySelector('.desktop');
        const workspace = document.querySelector('.shell-workspace');
        const iconsLayer = document.querySelector('.shell-desktop-icons');
        const taskbar = document.querySelector('.shell-taskbar');
        const icons = Array.from(document.querySelectorAll('.desktop-icon-btn'));

        function elData(el) {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const s = window.getComputedStyle(el);
          return {
            tagName: el.tagName,
            className: el.className,
            rect: { x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, bottom: r.bottom, left: r.left, right: r.right },
            style: {
              position: s.position,
              zIndex: s.zIndex,
              isolation: s.isolation,
              overflow: s.overflow,
              overflowX: s.overflowX,
              overflowY: s.overflowY,
              pointerEvents: s.pointerEvents,
              display: s.display,
              visibility: s.visibility,
            },
            scrollClient: {
              scrollHeight: el.scrollHeight,
              clientHeight: el.clientHeight,
              scrollWidth: el.scrollWidth,
              clientWidth: el.clientWidth,
            }
          };
        }

        // Check icon positions
        const iconData = icons.map(i => ({
          title: i.textContent.trim(),
          rect: i.getBoundingClientRect(),
        }));

        // Sample points across the screen to determine what element gets hit-tested
        const probePoints = [
          // On the first desktop icon area (Projects icon)
          { label: 'First Icon glyph/area', x: 40, y: 35 },
          { label: 'First Icon text', x: 40, y: 70 },
          // On window title bar center
          { label: 'Window TitleBar Center', x: Math.round(window.innerWidth / 2), y: 14 },
          // On close button
          { label: 'Window Close Button', x: window.innerWidth - 15, y: 14 },
          // Inside window body
          { label: 'Window Body Center', x: Math.round(window.innerWidth / 2), y: 200 },
          // Bottom edge of desktop area (near taskbar)
          { label: 'Near Taskbar Top Edge', x: Math.round(window.innerWidth / 2), y: window.innerHeight - 45 },
          // Bottom edge of window (at y = innerHeight - 40)
          { label: 'Window Expected Bottom', x: Math.round(window.innerWidth / 2), y: window.innerHeight - 41 },
        ];

        const hitTests = probePoints.map(p => {
          const els = document.elementsFromPoint(p.x, p.y).map(e => ({
            tag: e.tagName,
            className: e.className,
            text: (e.textContent || '').slice(0, 30),
          }));
          return {
            point: p,
            topmost: els[0] || null,
            allElements: els,
          };
        });

        // Test actual simulated click on window title bar center: what receives click?
        let clickedElementTag = null;
        let clickedElementClass = null;
        const clickHandler = (e) => {
          clickedElementTag = e.target.tagName;
          clickedElementClass = e.target.className;
        };
        document.addEventListener('click', clickHandler, { capture: true, once: true });
        const titleCenterEl = document.elementFromPoint(Math.round(window.innerWidth / 2), 14);
        if (titleCenterEl) {
          titleCenterEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }

        return {
          windowInnerHeight: window.innerHeight,
          windowInnerWidth: window.innerWidth,
          workspace: elData(workspace),
          desktop: elData(desktop),
          iconsLayer: elData(iconsLayer),
          window: elData(win),
          titleBar: elData(titleBar),
          windowBody: elData(winBody),
          taskbar: elData(taskbar),
          closeBtn: elData(closeBtn),
          minBtn: elData(minBtn),
          maxBtn: elData(maxBtn),
          icons: iconData,
          hitTests,
          clickedOnTitleBarAttempt: {
            dispatchedTo: titleCenterEl ? { tag: titleCenterEl.tagName, className: titleCenterEl.className } : null,
            capturedTarget: { tag: clickedElementTag, className: clickedElementClass },
          },
          defectA_iconsAboveWindow: hitTests.some(h => 
            h.point.label.includes('First Icon') && 
            h.topmost && (h.topmost.className.includes('desktop-icon') || h.topmost.className.includes('shell-desktop-icons'))
          ),
          defectB_desktopHeightDeficit: (window.innerHeight - 40) - (desktop ? desktop.getBoundingClientRect().height : 0),
          defectB_windowClippedByDesktop: (win ? win.getBoundingClientRect().bottom : 0) > (desktop ? desktop.getBoundingClientRect().bottom : 0),
        };
      })()`);

      report[vp.label] = metrics;
      console.log(`Defect A (Icons above window): ${metrics.defectA_iconsAboveWindow ? 'CONFIRMED' : 'NOT DETECTED'}`);
      console.log(`Defect B (Desktop height deficit): ${metrics.defectB_desktopHeightDeficit}px (Desktop bottom: ${metrics.desktop.rect.bottom}, Taskbar top: ${metrics.taskbar.rect.top})`);
      console.log(`Defect B (Window clipped by desktop overflow): ${metrics.defectB_windowClippedByDesktop ? 'CONFIRMED' : 'NO'}`);
    }

    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, 'qa_defects_reproduction_report.json'),
      JSON.stringify(report, null, 2)
    );
    console.log('\nReproduction report written to qa_defects_reproduction_report.json');

  } finally {
    await cdp.close();
    browserProc.kill();
    killProcTree(serverProc);
  }

  return report;
}

runReproduction().then(
  () => console.log('\nReproduction completed successfully.'),
  (err) => {
    console.error('Reproduction failed:', err);
    process.exit(1);
  }
);

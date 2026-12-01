/**
 * scripts/qa/run_regression_pass.mjs
 * Targeted browser regression test suite for window keyboard activation & focus recovery.
 *
 * Requirements:
 *   Node.js >= 22.0.0
 *
 * Verifies:
 *   1. Close a window using native Enter key.
 *   2. Close a window using native Space key.
 *   3. When another window remains, focus moves to its window container (tabIndex -1).
 *   4. When the last window closes, focus returns to the originating desktop launcher.
 *   5. When launched through StartMenu, focus returns to the Start button.
 *   6. document.activeElement never remains on document.body.
 *   7. Native keyboard activation invokes the close action exactly once.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  launchBrowser,
  waitForServer,
  runCommand,
  SCREENSHOT_DIR,
  REPO_ROOT,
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

/**
 * Dispatch keyboard key press using CDP Input domain to simulate real OS/browser key events.
 */
async function dispatchCDPKey(cdp, key, code, windowsVirtualKeyCode) {
  const isEnter = key === 'Enter';
  const isSpace = key === ' ';
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    windowsVirtualKeyCode,
    nativeVirtualKeyCode: windowsVirtualKeyCode,
    code,
    key,
    text: isEnter ? '\r' : (isSpace ? ' ' : undefined),
    unmodifiedText: isEnter ? '\r' : (isSpace ? ' ' : undefined),
  });
  await sleep(50);
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    windowsVirtualKeyCode,
    nativeVirtualKeyCode: windowsVirtualKeyCode,
    code,
    key,
  });
}

async function runRegressionSuite() {
  console.log('=== Starting Focused Browser Regression Suite ===');
  
  // Build first to ensure production bundle is updated
  console.log('Building project...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const port = 5188;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp, tmpProfile } = await launchBrowser(9331);

  const consoleErrors = [];
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') {
      consoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
    }
  });

  const observations = {};

  try {
    // 1280x800 desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(200);

    // Skip boot screen
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

    // Wait for login screen and select Josiah
    for (let i = 0; i < 40; i++) {
      const hasLogin = await cdp.evaluate(`!!document.querySelector('.login-account-tile')`);
      if (hasLogin) break;
      await sleep(50);
    }
    await cdp.evaluate(`(() => {
      document.querySelector('.login-account-tile')?.click();
    })()`);

    // Wait for shell to mount
    for (let i = 0; i < 40; i++) {
      const hasShell = await cdp.evaluate(`!!document.querySelector('.shell-root')`);
      if (hasShell) break;
      await sleep(50);
    }
    await sleep(300);

    // Initial check: document.activeElement is not body once desktop icon receives focus, or verify initial state
    console.log('\n--- Step 1: Open two windows (Projects and Resume) from Desktop Icons ---');
    await cdp.evaluate(`(() => {
      const getDesktopIcon = (appId) => document.querySelector('.shell-desktop-icons button[data-app-id="' + appId + '"]');
      getDesktopIcon('projects')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(400);

    await cdp.evaluate(`(() => {
      const getDesktopIcon = (appId) => document.querySelector('.shell-desktop-icons button[data-app-id="' + appId + '"]');
      getDesktopIcon('resume')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    })()`);
    await sleep(500);

    const initialWinState = await cdp.evaluate(`(() => {
      const windows = Array.from(document.querySelectorAll('.window-shell'));
      return {
        count: windows.length,
        titles: windows.map(w => w.querySelector('.title-bar-text')?.textContent)
      };
    })()`);
    console.log('Initial windows open:', initialWinState);

    // --- Step 2: Test Close via native Enter key on Resume's Close button ---
    console.log('\n--- Step 2: Native Enter key activation on Close button ---');
    // Set up click counter spy on Resume's Close button
    await cdp.evaluate(`(() => {
      window.__closeClicks = 0;
      const resumeWin = Array.from(document.querySelectorAll('.window-shell')).find(w => w.textContent.includes('Resume'));
      const closeBtn = resumeWin?.querySelector('.title-bar-controls button[title="Close"]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => { window.__closeClicks++; });
        closeBtn.focus();
      }
    })()`);

    const beforeEnterFocus = await cdp.evaluate(`(() => {
      return {
        activeTag: document.activeElement?.tagName,
        activeTitle: document.activeElement?.getAttribute('title'),
        isResumeCloseBtn: document.activeElement?.getAttribute('title') === 'Close'
      };
    })()`);
    console.log('Focused element before Enter:', beforeEnterFocus);

    // Dispatch native Enter key via CDP Input domain
    await dispatchCDPKey(cdp, 'Enter', 'Enter', 13);
    await sleep(400);

    const afterEnterResult = await cdp.evaluate(`(() => {
      const windows = Array.from(document.querySelectorAll('.window-shell'));
      const active = document.activeElement;
      return {
        closeClicks: window.__closeClicks,
        remainingWindowsCount: windows.length,
        remainingTitles: windows.map(w => w.querySelector('.title-bar-text')?.textContent),
        activeTagName: active?.tagName,
        activeClassName: active?.className,
        activeRole: active?.getAttribute('role'),
        activeAriaLabel: active?.getAttribute('aria-label'),
        activeTabIndex: active?.getAttribute('tabindex'),
        activeDataWindowId: active?.getAttribute('data-window-id'),
        isWindowContainer: active?.classList.contains('window-shell'),
        isNotDocumentBody: active !== document.body && active !== null,
        isNotCloseBtn: active?.getAttribute('title') !== 'Close'
      };
    })()`);
    console.log('After Enter key close result:', afterEnterResult);

    const screenshotEnter = await cdp.captureScreenshot('qa_regression_close_enter_focus_container.png');
    console.log('Captured screenshot:', screenshotEnter);

    observations.closeWithEnter = {
      ...afterEnterResult,
      screenshot: 'qa_regression_close_enter_focus_container.png',
      pass:
        afterEnterResult.closeClicks === 1 &&
        afterEnterResult.remainingWindowsCount === 1 &&
        afterEnterResult.isWindowContainer &&
        afterEnterResult.isNotDocumentBody &&
        afterEnterResult.isNotCloseBtn &&
        afterEnterResult.activeTabIndex === '-1',
    };

    // --- Step 3: Test Close via native Space key on Projects' Close button (last window from desktop) ---
    console.log('\n--- Step 3: Native Space key activation on Close button (last window) ---');
    await cdp.evaluate(`(() => {
      window.__closeClicksSpace = 0;
      const projectsWin = document.querySelector('.window-shell');
      const closeBtn = projectsWin?.querySelector('.title-bar-controls button[title="Close"]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => { window.__closeClicksSpace++; });
        closeBtn.focus();
      }
    })()`);

    const beforeSpaceFocus = await cdp.evaluate(`(() => {
      return {
        activeTag: document.activeElement?.tagName,
        activeTitle: document.activeElement?.getAttribute('title'),
        isProjectsCloseBtn: document.activeElement?.getAttribute('title') === 'Close'
      };
    })()`);
    console.log('Focused element before Space:', beforeSpaceFocus);

    // Dispatch native Space key via CDP Input domain
    await dispatchCDPKey(cdp, ' ', 'Space', 32);
    await sleep(400);

    const afterSpaceResult = await cdp.evaluate(`(() => {
      const windows = Array.from(document.querySelectorAll('.window-shell'));
      const active = document.activeElement;
      return {
        closeClicks: window.__closeClicksSpace,
        remainingWindowsCount: windows.length,
        activeTagName: active?.tagName,
        activeClassName: active?.className,
        activeDataAppId: active?.getAttribute('data-app-id'),
        activeAriaLabel: active?.getAttribute('aria-label'),
        isDesktopLauncher: active?.classList.contains('desktop-icon-btn') && active?.getAttribute('data-app-id') === 'projects',
        isNotDocumentBody: active !== document.body && active !== null
      };
    })()`);
    console.log('After Space key close result:', afterSpaceResult);

    const screenshotSpace = await cdp.captureScreenshot('qa_regression_close_space_focus_launcher.png');
    console.log('Captured screenshot:', screenshotSpace);

    observations.closeWithSpace = {
      ...afterSpaceResult,
      screenshot: 'qa_regression_close_space_focus_launcher.png',
      pass:
        afterSpaceResult.closeClicks === 1 &&
        afterSpaceResult.remainingWindowsCount === 0 &&
        afterSpaceResult.isDesktopLauncher &&
        afterSpaceResult.isNotDocumentBody,
    };

    // --- Step 4: Launch via StartMenu, close via Enter, focus returns to Start button ---
    console.log('\n--- Step 4: StartMenu launch, close via Enter, focus returns to Start button ---');
    // Open StartMenu
    await cdp.evaluate(`(() => {
      const startBtn = document.querySelector('.taskbar-start-btn');
      startBtn?.click();
    })()`);
    await sleep(300);

    // Activate 'About' item from StartMenu
    await cdp.evaluate(`(() => {
      const aboutItem = Array.from(document.querySelectorAll('.start-menu-item')).find(el => el.textContent.includes('About'));
      aboutItem?.click();
    })()`);
    await sleep(400);

    const afterStartMenuLaunch = await cdp.evaluate(`(() => {
      const windows = Array.from(document.querySelectorAll('.window-shell'));
      return {
        windowsCount: windows.length,
        windowTitle: windows[0]?.querySelector('.title-bar-text')?.textContent
      };
    })()`);
    console.log('Window opened via StartMenu:', afterStartMenuLaunch);

    // Focus Close button of About window
    await cdp.evaluate(`(() => {
      window.__closeClicksStartMenu = 0;
      const win = document.querySelector('.window-shell');
      const closeBtn = win?.querySelector('.title-bar-controls button[title="Close"]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => { window.__closeClicksStartMenu++; });
        closeBtn.focus();
      }
    })()`);

    // Dispatch native Enter key
    await dispatchCDPKey(cdp, 'Enter', 'Enter', 13);
    await sleep(400);

    const afterStartMenuCloseResult = await cdp.evaluate(`(() => {
      const windows = Array.from(document.querySelectorAll('.window-shell'));
      const active = document.activeElement;
      const startBtn = document.querySelector('.taskbar-start-btn');
      return {
        closeClicks: window.__closeClicksStartMenu,
        remainingWindowsCount: windows.length,
        activeTagName: active?.tagName,
        activeClassName: active?.className,
        isStartButton: active === startBtn || active?.classList.contains('taskbar-start-btn'),
        isNotDocumentBody: active !== document.body && active !== null
      };
    })()`);
    console.log('After closing window opened via StartMenu:', afterStartMenuCloseResult);

    const screenshotStartBtn = await cdp.captureScreenshot('qa_regression_close_start_focus_startbtn.png');
    console.log('Captured screenshot:', screenshotStartBtn);

    observations.closeStartMenuApp = {
      ...afterStartMenuCloseResult,
      screenshot: 'qa_regression_close_start_focus_startbtn.png',
      pass:
        afterStartMenuCloseResult.closeClicks === 1 &&
        afterStartMenuCloseResult.remainingWindowsCount === 0 &&
        afterStartMenuCloseResult.isStartButton &&
        afterStartMenuCloseResult.isNotDocumentBody,
    };

    console.log('\n=== Summary of Regression Observations ===');
    console.log(JSON.stringify(observations, null, 2));

    return {
      observations,
      consoleErrors,
    };
  } finally {
    await cdp.close();
    browserProc.kill();
    killProcTree(serverProc);
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true });
    } catch {}
  }
}

runRegressionSuite().then(
  (res) => {
    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, 'qa_regression_results.json'),
      JSON.stringify(res, null, 2)
    );
    console.log('\nRegression suite finished successfully.');
    process.exit(0);
  },
  (err) => {
    console.error('Regression suite failed:', err);
    process.exit(1);
  }
);

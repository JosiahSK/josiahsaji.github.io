/**
 * scripts/qa/execute_qa.mjs
 * Full execution runner for QA parts A through F.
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

async function waitForSelector(cdp, selector, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const found = await cdp.evaluate(`!!document.querySelector('${selector}')`);
      if (found) return true;
    } catch {}
    await sleep(200);
  }
  return false;
}

async function ensureDesktop(cdp) {
  await sleep(150);
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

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

  await waitForSelector(cdp, '.desktop-icon-btn');
  await sleep(150);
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

async function runQA() {
  const results = {
    partA: {},
    partB: {},
    partC: {},
    partD: {},
    partE: {},
    partF: {},
    browser: {
      name: 'Microsoft Edge',
      version: '157.0.4341.46',
      touchEmulation: 'Emulation.setTouchEmulationEnabled via CDP',
    },
  };

  console.log('=== PART A: Dev Server vs Preview Server ===');
  // 1. Dev Server
  const devPort = 5180;
  const devProc = await startServer('npm.cmd', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', `${devPort}`, '--strictPort'], devPort);
  const { proc: browserProc1, cdp: cdp1, tmpProfile: tmp1 } = await launchBrowser(9320);

  const devConsoleErrors = [];
  cdp1.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') devConsoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
  });

  await cdp1.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp1.send('Page.navigate', { url: `http://127.0.0.1:${devPort}/` });
  await ensureDesktop(cdp1);

  const currentUrl = await cdp1.evaluate('document.location.href');
  const bodyHtml = await cdp1.evaluate('document.body.innerHTML');
  console.log('DEV URL:', currentUrl, 'BODY LEN:', bodyHtml?.length, 'BODY:', bodyHtml?.slice(0, 200));
  const devScreenshot = await cdp1.captureScreenshot('qa_dev_desktop_1280.png');
  const devIconsCount = await cdp1.evaluate(`document.querySelectorAll('.desktop-icon-btn').length`);
  const devTaskbarVisible = await cdp1.evaluate(`!!document.querySelector('.shell-taskbar')`);

  results.partA.dev = {
    status: devIconsCount === 7 && devTaskbarVisible ? 'PASS' : 'FAIL',
    screenshot: 'qa_dev_desktop_1280.png',
    iconsCount: devIconsCount,
    taskbarVisible: devTaskbarVisible,
    consoleErrors: devConsoleErrors,
  };

  await cdp1.close();
  browserProc1.kill();
  killProcTree(devProc);
  try { fs.rmSync(tmp1, { recursive: true, force: true }); } catch {}

  // 2. Build + Preview
  console.log('Building project for root preview...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const prevPort = 5181;
  const prevProc = await startServer('npm.cmd', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${prevPort}`, '--strictPort'], prevPort);
  const { proc: browserProc2, cdp: cdp2, tmpProfile: tmp2 } = await launchBrowser(9321);

  const prevConsoleErrors = [];
  cdp2.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') prevConsoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
  });

  await cdp2.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp2.send('Page.navigate', { url: `http://127.0.0.1:${prevPort}/` });
  await ensureDesktop(cdp2);

  const prevScreenshot = await cdp2.captureScreenshot('qa_preview_desktop_1280.png');
  const prevIconsCount = await cdp2.evaluate(`document.querySelectorAll('.desktop-icon-btn').length`);
  const prevTaskbarVisible = await cdp2.evaluate(`!!document.querySelector('.shell-taskbar')`);

  results.partA.preview = {
    status: prevIconsCount === 7 && prevTaskbarVisible ? 'PASS' : 'FAIL',
    screenshot: 'qa_preview_desktop_1280.png',
    iconsCount: prevIconsCount,
    taskbarVisible: prevTaskbarVisible,
    consoleErrors: prevConsoleErrors,
  };

  await cdp2.close();
  browserProc2.kill();
  killProcTree(prevProc);
  try { fs.rmSync(tmp2, { recursive: true, force: true }); } catch {}

  console.log('=== PART B: Base Path Deployment (/josiahsaji.github.io/) ===');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/josiahsaji.github.io/' });

  const basePort = 5182;
  const baseProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${basePort}`, '--strictPort'],
    basePort,
    { VITE_BASE_PATH: '/josiahsaji.github.io/' },
    '/josiahsaji.github.io/'
  );
  const { proc: browserProcB, cdp: cdpB, tmpProfile: tmpB } = await launchBrowser(9322);

  const baseNetworkFailed = [];
  const baseConsoleErrors = [];
  cdpB.on('Network.responseReceived', (p) => {
    if (p.response.status >= 400 && !p.response.url.endsWith('favicon.ico')) {
      baseNetworkFailed.push({ url: p.response.url, status: p.response.status });
    }
  });
  cdpB.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') baseConsoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
  });

  await cdpB.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdpB.send('Page.navigate', { url: `http://127.0.0.1:${basePort}/josiahsaji.github.io/` });
  await ensureDesktop(cdpB);

  await cdpB.captureScreenshot('qa_basepath_desktop_1280.png');

  // Mobile check with base path
  await cdpB.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await cdpB.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await sleep(500);
  await cdpB.captureScreenshot('qa_basepath_mobile_390.png');

  results.partB = {
    status: baseNetworkFailed.length === 0 && baseConsoleErrors.length === 0 ? 'PASS' : 'FAIL',
    desktopScreenshot: 'qa_basepath_desktop_1280.png',
    mobileScreenshot: 'qa_basepath_mobile_390.png',
    failedRequests: baseNetworkFailed,
    consoleErrors: baseConsoleErrors,
  };

  await cdpB.close();
  browserProcB.kill();
  killProcTree(baseProc);
  try { fs.rmSync(tmpB, { recursive: true, force: true }); } catch {}

  // Re-build for standard preview for parts C, D, E, F
  console.log('Rebuilding for standard root path tests...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const testPort = 5183;
  const testProc = await startServer('npm.cmd', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${testPort}`, '--strictPort'], testPort);
  const { proc: browserProcC, cdp, tmpProfile: tmpC } = await launchBrowser(9323);

  console.log('=== PART C: Breakpoint Verification (768px Desktop vs 767px Mobile) ===');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 768,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${testPort}/` });
  await ensureDesktop(cdp);

  // Open 3 windows: projects, resume, about
  await cdp.evaluate(`(() => {
    const icons = Array.from(document.querySelectorAll('.desktop-icon-btn'));
    const getIcon = (title) => icons.find(i => i.textContent.includes(title));
    getIcon('Projects').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    getIcon('Resume').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    getIcon('About').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  })()`);
  await sleep(500);

  // Helper to read window states from DOM
  const getWindowStates = async () => {
    return cdp.evaluate(`
      Array.from(document.querySelectorAll('.window-shell')).map(el => {
        const title = el.querySelector('.title-bar-text')?.textContent || '';
        const rect = el.getBoundingClientRect();
        const isMaximized = rect.width >= window.innerWidth && rect.height >= (window.innerHeight - 40);
        const isMinimized = el.hasAttribute('hidden');
        return {
          title,
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          isMaximized,
          isMinimized,
        };
      })
    `);
  };

  const stateAt768_initial = await getWindowStates();
  await cdp.captureScreenshot('qa_breakpoint_768px_desktop.png');

  // Resize to 767px (mobile breakpoint)
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 767,
    height: 800,
    deviceScaleFactor: 1,
    mobile: true,
  });
  // Trigger window resize event in page
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(500);

  const stateAt767 = await getWindowStates();
  await cdp.captureScreenshot('qa_breakpoint_767px_mobile.png');

  // Resize back to 768px (desktop)
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 768,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(500);

  const stateAt768_restored = await getWindowStates();
  await cdp.captureScreenshot('qa_breakpoint_768px_restored.png');

  // Reverse direction: Open new window at 767px mobile, then resize to 768px desktop
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 767,
    height: 800,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(300);

  // Open 'Contact' while on mobile
  await cdp.evaluate(`(() => {
    const contactIcon = Array.from(document.querySelectorAll('.desktop-icon-btn')).find(i => i.textContent.includes('Contact'));
    if (contactIcon) contactIcon.click();
  })()`);
  await sleep(500);
  const stateAt767_openedOnMobile = await getWindowStates();

  // Resize to 768px desktop
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 768,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(500);

  const stateAt768_afterMobileOpen = await getWindowStates();
  await cdp.captureScreenshot('qa_breakpoint_reverse_768px.png');

  results.partC = {
    desktop768_initial: stateAt768_initial,
    mobile767: stateAt767,
    desktop768_restored: stateAt768_restored,
    mobile767_openedOnMobile: stateAt767_openedOnMobile,
    desktop768_afterMobileOpen: stateAt768_afterMobileOpen,
    screenshots: [
      'qa_breakpoint_768px_desktop.png',
      'qa_breakpoint_767px_mobile.png',
      'qa_breakpoint_768px_restored.png',
      'qa_breakpoint_reverse_768px.png',
    ],
  };

  console.log('=== PART D: 390px Mobile Viewport & Full Shell Verification ===');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(300);

  // Close existing windows first
  await cdp.evaluate(`
    document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
  `);
  await sleep(300);

  // Open all registered apps for personal persona plus duplicates of non-singleton apps
  await cdp.evaluate(`(() => {
    const icons = Array.from(document.querySelectorAll('.desktop-icon-btn'));
    // On touch, single tap launches! Let's dispatch pointerDown touch + click
    icons.forEach(btn => {
      btn.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
      btn.click();
    });
    if (window.__launchApp) {
      window.__launchApp('image-viewer', 'personal');
      window.__launchApp('image-viewer', 'personal');
    }
  })()`);
  await sleep(800);

  // Check Taskbar horizontal scrolling
  const taskbarScrollMetrics = await cdp.evaluate(`
    const container = document.querySelector('.taskbar-windows-container');
    ({
      scrollWidth: container.scrollWidth,
      clientWidth: container.clientWidth,
      scrollable: container.scrollWidth > container.clientWidth,
      itemCount: container.querySelectorAll('.taskbar-item').length
    })
  `);
  await cdp.captureScreenshot('qa_mobile_390px_all_apps_taskbar_scroll.png');

  // Minimize all windows
  await cdp.evaluate(`
    document.querySelectorAll('.title-bar-controls button[title="Minimize"]').forEach(b => b.click());
  `);
  await sleep(400);

  const allMinimizedCount = await cdp.evaluate(`
    document.querySelectorAll('.window-shell[hidden]').length
  `);
  await cdp.captureScreenshot('qa_mobile_390px_all_minimized.png');

  // Restore each from the taskbar
  await cdp.evaluate(`
    const items = document.querySelectorAll('.taskbar-item');
    items.forEach(item => item.click());
  `);
  await sleep(400);

  const visibleAfterRestoreCount = await cdp.evaluate(`
    document.querySelectorAll('.window-shell:not([hidden])').length
  `);
  await cdp.captureScreenshot('qa_mobile_390px_restored_from_taskbar.png');

  // Open Start Menu at 390px and verify fit & layering
  await cdp.evaluate(`(() => {
    const startBtn = document.querySelector('.taskbar-start-btn');
    startBtn.click();
  })()`);
  await sleep(300);

  const startMenuMetrics = await cdp.evaluate(`(() => {
    const menu = document.querySelector('.shell-start-menu');
    const taskbar = document.querySelector('.shell-taskbar');
    const menuRect = menu.getBoundingClientRect();
    const taskbarRect = taskbar.getBoundingClientRect();
    const menuStyle = window.getComputedStyle(menu);
    const taskbarStyle = window.getComputedStyle(taskbar);
    return {
      menuWidth: menuRect.width,
      menuHeight: menuRect.height,
      menuTop: menuRect.top,
      menuBottom: menuRect.bottom,
      taskbarTop: taskbarRect.top,
      menuZIndex: parseInt(menuStyle.zIndex, 10),
      taskbarZIndex: parseInt(taskbarStyle.zIndex, 10),
      fitsScreen: menuRect.top >= 0 && menuRect.bottom <= window.innerHeight,
      aboveTaskbar: parseInt(menuStyle.zIndex, 10) > parseInt(taskbarStyle.zIndex, 10)
    };
  })()`);
  await cdp.captureScreenshot('qa_mobile_390px_start_menu.png');

  results.partD = {
    taskbarScrollMetrics,
    allMinimizedCount,
    visibleAfterRestoreCount,
    startMenuMetrics,
    screenshots: [
      'qa_mobile_390px_all_apps_taskbar_scroll.png',
      'qa_mobile_390px_all_minimized.png',
      'qa_mobile_390px_restored_from_taskbar.png',
      'qa_mobile_390px_start_menu.png',
    ],
  };

  console.log('=== PART E: Singleton Edge Case ===');
  // Reset desktop to 1280x800
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp.evaluate(`window.dispatchEvent(new Event('resize'))`);
  await sleep(300);

  // Close all windows
  await cdp.evaluate(`(() => {
    document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
    const startBtn = document.querySelector('.taskbar-start-btn');
    if (document.querySelector('.shell-start-menu')) startBtn.click();
  })()`);
  await sleep(300);

  // 1. Launch singleton 'Projects' from Start Menu
  await cdp.evaluate(`(() => {
    document.querySelector('.taskbar-start-btn').click();
  })()`);
  await sleep(200);
  await cdp.evaluate(`(() => {
    const item = Array.from(document.querySelectorAll('.start-menu-item')).find(el => el.textContent.includes('Projects'));
    if (item) item.click();
  })()`);
  await sleep(300);

  const initialProjectsWin = await cdp.evaluate(`(() => {
    const win = document.querySelector('.window-shell');
    return {
      id: win ? win.getAttribute('data-window-id') : null,
      title: win ? win.querySelector('.title-bar-text').textContent : null,
      isMinimized: win ? win.hasAttribute('hidden') : null
    };
  })()`);

  // 2. Minimize it
  await cdp.evaluate(`(() => {
    const minBtn = document.querySelector('.title-bar-controls button[title="Minimize"]');
    if (minBtn) minBtn.click();
  })()`);
  await sleep(300);

  const minimizedProjectsWin = await cdp.evaluate(`(() => {
    const win = document.querySelector('.window-shell');
    return {
      isMinimized: win ? win.hasAttribute('hidden') : null
    };
  })()`);

  // 3. Launch again from Desktop icon (simulate mouse double-click)
  await cdp.evaluate(`(() => {
    const icon = Array.from(document.querySelectorAll('.desktop-icon-btn')).find(el => el.textContent.includes('Projects'));
    icon.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  })()`);
  await sleep(300);

  const afterRelaunchMetrics = await cdp.evaluate(`(() => {
    const windows = Array.from(document.querySelectorAll('.window-shell'));
    const active = document.querySelector('.window-shell.focused');
    return {
      totalWindows: windows.length,
      isMinimized: windows[0] ? windows[0].hasAttribute('hidden') : null,
      focusedTitle: active ? active.querySelector('.title-bar-text').textContent : null,
      id: windows[0] ? windows[0].getAttribute('data-window-id') : null
    };
  })()`);
  await cdp.captureScreenshot('qa_singleton_edge_case_restored.png');

  results.partE = {
    initial: initialProjectsWin,
    minimized: minimizedProjectsWin,
    afterRelaunch: afterRelaunchMetrics,
    screenshot: 'qa_singleton_edge_case_restored.png',
  };

  console.log('=== PART F: Keyboard Window Close Focus Destination ===');
  const focusResults = await cdp.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const results = {};

    // Close any leftover windows
    document.querySelectorAll('.title-bar-controls button[title="Close"]').forEach(b => b.click());
    await sleep(200);

    // Scenario 1: Closing one window while another remains
    // Open 'Projects' from desktop, then 'Resume' from desktop
    const getDesktopIcon = (appId) => document.querySelector('.shell-desktop-icons button[data-app-id="' + appId + '"]');
    getDesktopIcon('projects')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await sleep(300);
    getDesktopIcon('resume')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await sleep(300);

    // Focus Close button on 'Resume' and dispatch Enter
    const resumeCloseBtn = document.querySelector('.window[data-window-id="window-16"] .title-bar-controls button[title="Close"]') ||
      Array.from(document.querySelectorAll('.window')).find(w => w.textContent.includes('Resume'))?.querySelector('.title-bar-controls button[title="Close"]');
    if (resumeCloseBtn) {
      resumeCloseBtn.focus();
      resumeCloseBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await sleep(200);
      const activeAfter1 = document.activeElement;
      results.closingOneWhileAnotherRemains = {
        activeTagName: activeAfter1?.tagName,
        activeClassName: activeAfter1?.className,
        activeOuterHTML: activeAfter1?.outerHTML?.slice(0, 100),
        isInsideRemainingWindow: !!activeAfter1?.closest('.window'),
      };
    }

    // Scenario 2: Closing the last window launched from DesktopIcons using Space
    const projectsCloseBtn = document.querySelector('.window .title-bar-controls button[title="Close"]');
    if (projectsCloseBtn) {
      projectsCloseBtn.focus();
      projectsCloseBtn.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      await sleep(200);
      const activeAfter2 = document.activeElement;
      results.closingLastWindowFromDesktopWithSpace = {
        activeTagName: activeAfter2?.tagName,
        activeClassName: activeAfter2?.className,
        activeAriaLabel: activeAfter2?.getAttribute('aria-label'),
        activeDataAppId: activeAfter2?.getAttribute('data-app-id'),
        isOriginatingDesktopLauncher: activeAfter2?.getAttribute('data-app-id') === 'projects',
      };
    }

    // Scenario 3: Closing a window launched through StartMenu
    // Open StartMenu
    const startBtn = document.querySelector('.taskbar-start-btn');
    startBtn?.click();
    await sleep(200);
    // Find 'About' in StartMenu and press Enter
    const aboutMenuItem = Array.from(document.querySelectorAll('.start-menu-item')).find(el => el.textContent.includes('About'));
    if (aboutMenuItem) {
      aboutMenuItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await sleep(300);
    }
    // Now close 'About' via Enter
    const aboutCloseBtn = document.querySelector('.window .title-bar-controls button[title="Close"]');
    if (aboutCloseBtn) {
      aboutCloseBtn.focus();
      aboutCloseBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await sleep(200);
      const activeAfter3 = document.activeElement;
      results.closingWindowFromStartMenu = {
        activeTagName: activeAfter3?.tagName,
        activeClassName: activeAfter3?.className,
        isStartButton: activeAfter3 === startBtn || activeAfter3?.classList.contains('taskbar-start-btn'),
      };
    }

    return results;
  })()`);

  results.partF = focusResults;

  // Cleanup
  await cdp.close();
  browserProcC.kill();
  killProcTree(testProc);
  try { fs.rmSync(tmpC, { recursive: true, force: true }); } catch {}

  // Write report JSON
  fs.writeFileSync(path.join(SCREENSHOT_DIR, 'qa_report.json'), JSON.stringify(results, null, 2));
  console.log('\nQA Suite completed successfully! Report written to docs/screenshots/qa-pass/qa_report.json');
  return results;
}

runQA().then(
  () => process.exit(0),
  (err) => {
    console.error('QA Suite Failed:', err);
    process.exit(1);
  }
);

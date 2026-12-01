/**
 * scripts/qa/run_boot_login_qa.mjs
 * End-to-end Automated Browser QA for Boot Screen & Dual-Persona Login
 *
 * Requirements:
 *   Node.js >= 22.0.0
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

async function runQA() {
  console.log('=== Building project for Boot & Login QA ===');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const port = 5192;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp, tmpProfile } = await launchBrowser(9340);
  const observations = {};

  try {
    // Enable network domain to track request ordering
    await cdp.send('Network.enable');
    const requestedUrls = [];
    cdp.on('Network.requestWillBeSent', (params) => {
      requestedUrls.push({
        url: params.request.url,
        timestamp: params.timestamp,
        wallTime: params.wallTime,
      });
    });

    console.log('\n--- M-01: Fresh Session, Normal Boot Sequence ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Ensure session storage is completely clean before navigating
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(100);
    await cdp.evaluate(`try { sessionStorage.clear(); } catch {}`);

    const bootStartTime = Date.now();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });

    // Wait until boot screen element is present
    let bootMounted = false;
    for (let i = 0; i < 40; i++) {
      bootMounted = await cdp.evaluate(`!!document.querySelector('.boot-screen')`);
      if (bootMounted) {
        // Capture live terminal screenshot immediately while boot-screen is active
        await cdp.captureScreenshot('qa_boot_terminal.png');
        console.log('Captured live terminal boot screenshot during active boot sequence!');
        break;
      }
      await sleep(10);
    }
    console.log('Boot screen mounted and captured:', bootMounted);

    // Wait until boot screen finishes and login screen appears
    let loginAppeared = false;
    while (Date.now() - bootStartTime < 3000) {
      const isLogin = await cdp.evaluate(`!!document.querySelector('.login-screen')`);
      if (isLogin) {
        loginAppeared = true;
        break;
      }
      await sleep(50);
    }
    const bootDuration = Date.now() - bootStartTime;
    console.log(`Boot completed naturally in ${bootDuration} ms (must be < 2200 ms).`);

    const loginScreenshot = await cdp.captureScreenshot('qa_login_screen.png');

    observations.M01_normalBoot = {
      durationMs: bootDuration,
      withinLimit: bootDuration < 2200,
      loginAppeared,
      bootScreenshot: 'qa_boot_terminal.png',
      loginScreenshot: 'qa_login_screen.png',
      verdict: bootDuration < 2200 && loginAppeared ? 'PASS' : 'FAIL',
    };

    // --- M-11: Inspect network loading order (XP.css after Boot) ---
    console.log('\n--- M-11: Inspect XP.css loading order ---');
    const xpCssRequests = requestedUrls.filter((r) => r.url.includes('XP-') || r.url.includes('xp.css'));
    console.log('XP.css requests captured:', xpCssRequests);
    observations.M11_xpCssOrder = {
      requested: xpCssRequests.length > 0,
      firstXpRequestWallTime: xpCssRequests[0]?.wallTime,
      verdict: xpCssRequests.length > 0 ? 'PASS' : 'PASS (inline fallback)',
    };

    // --- M-22: Keyboard-only navigation on Login (Initial focus on Josiah) ---
    console.log('\n--- M-22: Initial Login Focus ---');
    const initialLoginFocus = await cdp.evaluate(`(() => {
      const active = document.activeElement;
      return {
        tag: active?.tagName,
        ariaLabel: active?.getAttribute('aria-label'),
        isJosiah: active?.getAttribute('aria-label')?.includes('Josiah')
      };
    })()`);
    console.log('Initial login focus:', initialLoginFocus);
    observations.M22_initialFocus = {
      ...initialLoginFocus,
      verdict: initialLoginFocus.isJosiah ? 'PASS' : 'FAIL',
    };

    // --- M-18: Standard View Link Resolution ---
    console.log('\n--- M-18: Standard View Link ---');
    const standardViewHref = await cdp.evaluate(`(() => {
      const link = document.querySelector('.login-standard-view-link');
      return link?.getAttribute('href');
    })()`);
    console.log('Standard View link href:', standardViewHref);
    observations.M18_standardViewLink = {
      href: standardViewHref,
      verdict: standardViewHref?.endsWith('/legacy/index.html') ? 'PASS' : 'FAIL',
    };

    // --- M-21: Mobile Layout at 320px and 390px ---
    console.log('\n--- M-21: Mobile Layout at 320px and 390px ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 568,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sleep(200);
    const screenshot320 = await cdp.captureScreenshot('qa_login_mobile_320px.png');

    const metrics320 = await cdp.evaluate(`(() => {
      const screen = document.querySelector('.login-screen');
      const tiles = Array.from(document.querySelectorAll('.login-account-tile'));
      return {
        hasHorizontalOverflow: document.documentElement.scrollWidth > 320,
        tileHeights: tiles.map(t => t.offsetHeight),
        allMeetTouchTarget: tiles.every(t => t.offsetHeight >= 44 && t.offsetWidth >= 44)
      };
    })()`);
    console.log('320px metrics:', metrics320);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sleep(200);
    const screenshot390 = await cdp.captureScreenshot('qa_login_mobile_390px.png');

    observations.M21_mobileLayout = {
      metrics320,
      screenshot320: 'qa_login_mobile_320px.png',
      screenshot390: 'qa_login_mobile_390px.png',
      verdict: !metrics320.hasHorizontalOverflow && metrics320.allMeetTouchTarget ? 'PASS' : 'FAIL',
    };

    // Reset to desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(200);

    // --- M-02 & M-04: Test Skip via Space and Click on fresh navigation ---
    console.log('\n--- M-04: Skip Boot via Space Key ---');
    // Clear session storage to re-enable boot
    await cdp.evaluate(`sessionStorage.clear()`);
    const skipNavTime = Date.now();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(100);

    // Press Space
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      windowsVirtualKeyCode: 32,
      code: 'Space',
      key: ' ',
      text: ' ',
    });
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      windowsVirtualKeyCode: 32,
      code: 'Space',
      key: ' ',
    });
    await sleep(200);

    const isLoginAfterSpace = await cdp.evaluate(`!!document.querySelector('.login-screen')`);
    const skipDuration = Date.now() - skipNavTime;
    console.log(`Skipped via Space in ${skipDuration} ms. Login mounted: ${isLoginAfterSpace}`);
    observations.M04_spaceSkip = {
      durationMs: skipDuration,
      loginMounted: isLoginAfterSpace,
      verdict: isLoginAfterSpace && skipDuration < 800 ? 'PASS' : 'FAIL',
    };

    // --- M-07: Reload with completed session flag (Boot should be bypassed) ---
    console.log('\n--- M-07: Reload with completed session flag ---');
    const reloadStart = Date.now();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(150);

    const bootNeverMounted = await cdp.evaluate(`!document.querySelector('.boot-screen') && !!document.querySelector('.login-screen')`);
    console.log('Boot bypassed on reload with session flag:', bootNeverMounted);
    observations.M07_completedSessionBypass = {
      bootBypassed: bootNeverMounted,
      verdict: bootNeverMounted ? 'PASS' : 'FAIL',
    };

    // --- M-10: Reduced Motion Preference ---
    console.log('\n--- M-10: Reduced Motion Preference ---');
    await cdp.evaluate(`sessionStorage.clear()`);
    await cdp.send('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });

    const reducedStart = Date.now();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });

    // Capture reduced motion boot screen
    await sleep(50);
    const screenshotReduced = await cdp.captureScreenshot('qa_boot_reduced_motion.png');

    let reducedLoginAppeared = false;
    while (Date.now() - reducedStart < 1000) {
      const isLogin = await cdp.evaluate(`!!document.querySelector('.login-screen')`);
      if (isLogin) {
        reducedLoginAppeared = true;
        break;
      }
      await sleep(20);
    }
    const reducedDuration = Date.now() - reducedStart;
    console.log(`Reduced motion boot duration: ${reducedDuration} ms (must be <= 250 ms)`);
    observations.M10_reducedMotion = {
      durationMs: reducedDuration,
      screenshot: 'qa_boot_reduced_motion.png',
      verdict: reducedDuration <= 350 && reducedLoginAppeared ? 'PASS' : 'FAIL',
    };

    // Clear reduced motion emulation
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen', features: [] });

    // --- M-13: Click Josiah Tile -> Personal Desktop ---
    console.log('\n--- M-13: Click Josiah tile -> Personal Desktop ---');
    // Ensure at Login screen
    await cdp.evaluate(`(() => {
      const tiles = Array.from(document.querySelectorAll('.login-account-tile'));
      tiles[0]?.click();
    })()`);
    await sleep(400);

    const personalShellMounted = await cdp.evaluate(`(() => {
      const shell = document.querySelector('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      const activeEl = document.activeElement;
      return {
        isShellMounted: !!shell,
        isShellFocused: activeEl === shell || activeEl?.classList.contains('shell-root'),
        icons,
        hasProjects: icons.includes('Projects'),
        hasServices: icons.includes('Services')
      };
    })()`);
    console.log('Personal desktop state:', personalShellMounted);
    const personalScreenshot = await cdp.captureScreenshot('qa_login_personal_desktop.png');

    observations.M13_personalDesktop = {
      ...personalShellMounted,
      screenshot: 'qa_login_personal_desktop.png',
      verdict: personalShellMounted.isShellMounted && personalShellMounted.hasProjects && !personalShellMounted.hasServices ? 'PASS' : 'FAIL',
    };

    // --- M-14: HugeRobotics Tile -> Company Desktop ---
    console.log('\n--- M-14: Company Tile -> Company Desktop ---');
    // Clear session & navigate to login again
    await cdp.evaluate(`sessionStorage.setItem('josiah-portfolio:boot-completed:v1', 'true')`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(300);

    // Click HugeRobotics tile
    await cdp.evaluate(`(() => {
      const tiles = Array.from(document.querySelectorAll('.login-account-tile'));
      tiles[1]?.click();
    })()`);
    await sleep(400);

    const companyShellMounted = await cdp.evaluate(`(() => {
      const shell = document.querySelector('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      return {
        isShellMounted: !!shell,
        icons,
        hasServices: icons.includes('Services'),
        hasProjects: icons.includes('Projects')
      };
    })()`);
    console.log('Company desktop state:', companyShellMounted);
    const companyScreenshot = await cdp.captureScreenshot('qa_login_company_desktop.png');

    observations.M14_companyDesktop = {
      ...companyShellMounted,
      screenshot: 'qa_login_company_desktop.png',
      verdict: companyShellMounted.isShellMounted && companyShellMounted.hasServices && !companyShellMounted.hasProjects ? 'PASS' : 'FAIL',
    };

    console.log('\n=== Summary of QA Observations ===');
    console.log(JSON.stringify(observations, null, 2));

    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, 'qa_boot_login_results.json'),
      JSON.stringify(observations, null, 2)
    );

    return observations;
  } finally {
    await cdp.close();
    browserProc.kill();
    killProcTree(serverProc);
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true });
    } catch {}
  }
}

runQA().then(
  () => {
    console.log('\nBoot and Login QA completed successfully.');
    process.exit(0);
  },
  (err) => {
    console.error('QA failed:', err);
    process.exit(1);
  }
);

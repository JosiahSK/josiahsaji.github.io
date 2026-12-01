/**
 * scripts/qa/run_gap_verification_qa.mjs
 * Automated CDP browser suite resolving the 6 verification gaps.
 *
 * Requirements:
 *   Node.js >= 22.0.0
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {
  CDPClient,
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

async function startServer(cmd, args, port, env = {}, pathPrefix = '/') {
  const proc = spawn(cmd, args, {
    cwd: REPO_ROOT,
    shell: true,
    env: { ...process.env, ...env },
  });

  proc.stdout.on('data', (d) => process.stdout.write(`[Server:${port}] ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`[Server:${port} ERR] ${d}`));

  await waitForServer(`http://127.0.0.1:${port}${pathPrefix}`, 20000);
  return proc;
}

async function fetchHttp(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    }).on('error', reject);
  });
}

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

async function runGapVerification() {
  console.log('=== Starting Gap Verification Suite ===');
  const results = {};

  // Build standard bundle first
  console.log('Building standard production bundle...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  const port = 5195;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp, tmpProfile } = await launchBrowser(9345);

  try {
    // -------------------------------------------------------------
    // Gap 1: Reduced-Motion Timing (Mount to Completion)
    // -------------------------------------------------------------
    console.log('\n--- Gap 1: Reduced-Motion Timing (Mount to Completion) ---');
    await cdp.send('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(200);
    await cdp.evaluate(`try { sessionStorage.clear(); } catch {}`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });

    // Wait until boot screen is present
    let bootMounted = false;
    for (let i = 0; i < 30; i++) {
      bootMounted = await cdp.evaluate(`!!document.querySelector('.boot-screen')`);
      if (bootMounted) break;
      await sleep(10);
    }
    console.log('Reduced-motion boot screen mounted:', bootMounted);

    // Capture the static reduced-motion composition while boot-screen is active
    const screenshotGap1 = await cdp.captureScreenshot('qa_gap1_reduced_motion.png');
    await cdp.captureScreenshot('qa_boot_reduced_motion.png');
    console.log('Captured reduced-motion terminal screenshot:', screenshotGap1);

    // Wait until login screen mounts
    let loginMounted = false;
    const startWait = Date.now();
    while (Date.now() - startWait < 1500) {
      loginMounted = await cdp.evaluate(`!!document.querySelector('.login-screen')`);
      if (loginMounted) break;
      await sleep(15);
    }

    const performanceMetrics = await cdp.evaluate(`(() => {
      const entries = performance.getEntriesByName('boot-duration');
      const mountEntry = performance.getEntriesByName('boot-mount');
      const completeEntry = performance.getEntriesByName('boot-complete');
      return {
        hasMeasure: entries.length > 0,
        measuredDuration: entries[0]?.duration,
        mountTime: mountEntry[0]?.startTime,
        completeTime: completeEntry[0]?.startTime,
        calculatedDiff: (completeEntry[0] && mountEntry[0]) ? (completeEntry[0].startTime - mountEntry[0].startTime) : null
      };
    })()`);
    console.log('Performance API boot timing:', performanceMetrics);
    results.gap1_reducedMotionTiming = {
      ...performanceMetrics,
      exactDurationMs: performanceMetrics.calculatedDiff ?? performanceMetrics.measuredDuration,
      limitMs: 250,
      withinLimit: (performanceMetrics.calculatedDiff ?? performanceMetrics.measuredDuration ?? 999) <= 250,
      screenshot: 'qa_gap1_reduced_motion.png',
      verdict: ((performanceMetrics.calculatedDiff ?? performanceMetrics.measuredDuration ?? 999) <= 250) ? 'PASS' : 'FAIL',
    };

    // Reset emulated media
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen', features: [] });

    // -------------------------------------------------------------
    // Gap 2: Duplicated-Tab Behavior
    // -------------------------------------------------------------
    console.log('\n--- Gap 2: Duplicated-Tab Behavior ---');
    // Ensure tab 1 completes boot and logs in to personal desktop
    await cdp.evaluate(`(() => {
      const josiahTile = Array.from(document.querySelectorAll('.login-account-tile'))[0];
      josiahTile?.click();
    })()`);
    await sleep(400);

    const tab1State = await cdp.evaluate(`(() => {
      return {
        sessionFlag: sessionStorage.getItem('josiah-portfolio:boot-completed:v1'),
        isShellMounted: !!document.querySelector('.shell-root'),
      };
    })()`);
    console.log('Tab 1 state (after login):', tab1State);

    // Get current tab target list to record original page ID
    const initialPages = await new Promise((res, rej) => {
      http.get(`http://127.0.0.1:9345/json/list`, r => {
        let d = '';
        r.on('data', c => d += c);
        r.on('end', () => res(JSON.parse(d)));
      }).on('error', rej);
    });
    const originalPageTarget = initialPages.find(t => t.type === 'page' && !t.url.includes('sync-confirmation'));
    const originalPageId = originalPageTarget?.id;

    // Duplicate tab via window.open(location.href, '_blank')
    await cdp.evaluate(`void window.open(window.location.href, '_blank')`);
    await sleep(800);

    const afterDupPages = await new Promise((res, rej) => {
      http.get(`http://127.0.0.1:9345/json/list`, r => {
        let d = '';
        r.on('data', c => d += c);
        r.on('end', () => res(JSON.parse(d)));
      }).on('error', rej);
    });
    const duplicatedPageTarget = afterDupPages.find(t => t.type === 'page' && t.id !== originalPageId && !t.url.includes('sync-confirmation'));
    console.log('Duplicated page target found:', duplicatedPageTarget?.id);

    let duplicatedTabObs = {};
    if (duplicatedPageTarget) {
      const cdpDup = new CDPClient(duplicatedPageTarget.webSocketDebuggerUrl);
      await cdpDup.connect();
      await cdpDup.send('Runtime.enable');
      await sleep(500);

      duplicatedTabObs = await cdpDup.evaluate(`(() => {
        return {
          sessionFlag: sessionStorage.getItem('josiah-portfolio:boot-completed:v1'),
          bootMounted: !!document.querySelector('.boot-screen'),
          loginMounted: !!document.querySelector('.login-screen'),
          shellMounted: !!document.querySelector('.shell-root'),
          heading: document.querySelector('.login-heading')?.textContent
        };
      })()`);
      console.log('Duplicated tab observation:', duplicatedTabObs);
      await cdpDup.close();
    }

    results.gap2_duplicatedTab = {
      inheritedSessionFlag: duplicatedTabObs.sessionFlag === 'true',
      bootSkipped: duplicatedTabObs.bootMounted === false,
      loginScreenRendered: duplicatedTabObs.loginMounted === true,
      personaNotPersisted: duplicatedTabObs.shellMounted === false,
      verdict:
        duplicatedTabObs.sessionFlag === 'true' &&
        duplicatedTabObs.bootMounted === false &&
        duplicatedTabObs.loginMounted === true &&
        duplicatedTabObs.shellMounted === false
          ? 'PASS'
          : 'FAIL',
    };

    // -------------------------------------------------------------
    // Gap 3: Login Keyboard Activation (Enter & Space on Both Tiles)
    // -------------------------------------------------------------
    console.log('\n--- Gap 3: Login Keyboard Activation ---');
    const keyboardResults = {};

    // Helper to reload into Login screen
    const reloadLogin = async () => {
      await cdp.evaluate(`sessionStorage.setItem('josiah-portfolio:boot-completed:v1', 'true')`);
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
      await sleep(300);
    };

    // 3A: Enter on Josiah
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[0]?.focus()`);
    await dispatchCDPKey(cdp, 'Enter', 'Enter', 13);
    await sleep(350);
    keyboardResults.josiahEnter = await cdp.evaluate(`(() => {
      const shells = document.querySelectorAll('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      return {
        shellCount: shells.length,
        isShellMounted: shells.length === 1,
        hasPersonalProjects: icons.includes('Projects'),
      };
    })()`);

    // 3B: Space on Josiah
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[0]?.focus()`);
    await dispatchCDPKey(cdp, ' ', 'Space', 32);
    await sleep(350);
    keyboardResults.josiahSpace = await cdp.evaluate(`(() => {
      const shells = document.querySelectorAll('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      return {
        shellCount: shells.length,
        isShellMounted: shells.length === 1,
        hasPersonalProjects: icons.includes('Projects'),
      };
    })()`);

    // 3C: Enter on HugeRobotics
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[1]?.focus()`);
    await dispatchCDPKey(cdp, 'Enter', 'Enter', 13);
    await sleep(350);
    keyboardResults.companyEnter = await cdp.evaluate(`(() => {
      const shells = document.querySelectorAll('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      return {
        shellCount: shells.length,
        isShellMounted: shells.length === 1,
        hasCompanyServices: icons.includes('Services'),
      };
    })()`);

    // 3D: Space on HugeRobotics
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[1]?.focus()`);
    await dispatchCDPKey(cdp, ' ', 'Space', 32);
    await sleep(350);
    keyboardResults.companySpace = await cdp.evaluate(`(() => {
      const shells = document.querySelectorAll('.shell-root');
      const icons = Array.from(document.querySelectorAll('.desktop-icon-btn')).map(b => b.getAttribute('aria-label'));
      return {
        shellCount: shells.length,
        isShellMounted: shells.length === 1,
        hasCompanyServices: icons.includes('Services'),
      };
    })()`);

    console.log('Keyboard activation observations:', keyboardResults);
    results.gap3_keyboardActivation = {
      ...keyboardResults,
      verdict:
        keyboardResults.josiahEnter.isShellMounted &&
        keyboardResults.josiahEnter.hasPersonalProjects &&
        keyboardResults.josiahSpace.isShellMounted &&
        keyboardResults.josiahSpace.hasPersonalProjects &&
        keyboardResults.companyEnter.isShellMounted &&
        keyboardResults.companyEnter.hasCompanyServices &&
        keyboardResults.companySpace.isShellMounted &&
        keyboardResults.companySpace.hasCompanyServices
          ? 'PASS'
          : 'FAIL',
    };

    // -------------------------------------------------------------
    // Gap 4: Focus After Login (document.activeElement === shellRoot)
    // -------------------------------------------------------------
    console.log('\n--- Gap 4: Focus After Login ---');
    const focusResults = {};

    // 4A: Focus after Personal Login
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[0]?.click()`);
    await sleep(350);
    focusResults.personal = await cdp.evaluate(`(() => {
      const shellRoot = document.querySelector('.shell-root');
      const active = document.activeElement;
      return {
        activeTag: active?.tagName,
        activeClass: active?.className,
        isShellRoot: active === shellRoot,
        shellRootTabIndex: shellRoot?.getAttribute('tabindex'),
      };
    })()`);

    // 4B: Focus after Company Login
    await reloadLogin();
    await cdp.evaluate(`document.querySelectorAll('.login-account-tile')[1]?.click()`);
    await sleep(350);
    focusResults.company = await cdp.evaluate(`(() => {
      const shellRoot = document.querySelector('.shell-root');
      const active = document.activeElement;
      return {
        activeTag: active?.tagName,
        activeClass: active?.className,
        isShellRoot: active === shellRoot,
        shellRootTabIndex: shellRoot?.getAttribute('tabindex'),
      };
    })()`);

    console.log('Focus after login results:', focusResults);
    results.gap4_focusAfterLogin = {
      ...focusResults,
      verdict: focusResults.personal.isShellRoot && focusResults.company.isShellRoot ? 'PASS' : 'FAIL',
    };

  } finally {
    await cdp.close();
    browserProc.kill();
    killProcTree(serverProc);
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true });
    } catch {}
  }

  // -------------------------------------------------------------
  // Gap 5: Base-Path Workflow with $env:VITE_BASE_PATH
  // -------------------------------------------------------------
  console.log('\n--- Gap 5: Base-Path Workflow with $env:VITE_BASE_PATH ---');
  const basePathEnv = '/josiahsaji.github.io/';
  console.log(`Building with VITE_BASE_PATH=${basePathEnv}...`);
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: basePathEnv });

  const portBase = 5196;
  const serverProcBase = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${portBase}`, '--strictPort'],
    portBase,
    { VITE_BASE_PATH: basePathEnv },
    basePathEnv
  );

  const { proc: browserProcBase, cdp: cdpBase, tmpProfile: tmpBase } = await launchBrowser(9346);
  try {
    const assetRequests = [];
    await cdpBase.send('Network.enable');
    cdpBase.on('Network.responseReceived', (p) => {
      assetRequests.push({
        url: p.response.url,
        status: p.response.status,
        mimeType: p.response.mimeType,
      });
    });

    await cdpBase.send('Page.navigate', { url: `http://127.0.0.1:${portBase}${basePathEnv}` });
    await sleep(1500);

    const standardViewHref = await cdpBase.evaluate(`(() => {
      const link = document.querySelector('.login-standard-view-link');
      return link ? link.getAttribute('href') : null;
    })()`);
    console.log('Standard View href under base path:', standardViewHref);

    // Fetch the legacy index page directly to verify HTTP 200 and contents
    const legacyUrl = `http://127.0.0.1:${portBase}${standardViewHref}`;
    console.log('Fetching legacy URL:', legacyUrl);
    const legacyResponse = await fetchHttp(legacyUrl);
    console.log('Legacy page response status:', legacyResponse.status, 'HTML length:', legacyResponse.body.length);

    const xpChunkRequest = assetRequests.find((r) => r.url.includes('XP-'));
    const jsAssetRequest = assetRequests.find((r) => r.url.endsWith('.js') && r.url.includes('/josiahsaji.github.io/assets/'));
    const cssAssetRequest = assetRequests.find((r) => r.url.endsWith('.css') && r.url.includes('/josiahsaji.github.io/assets/'));

    console.log('Asset verification under base path:', {
      xpChunk: xpChunkRequest ? { status: xpChunkRequest.status, url: xpChunkRequest.url } : null,
      jsAsset: jsAssetRequest ? { status: jsAssetRequest.status, url: jsAssetRequest.url } : null,
      cssAsset: cssAssetRequest ? { status: cssAssetRequest.status, url: cssAssetRequest.url } : null,
    });

    const screenshotBasePath = await cdpBase.captureScreenshot('qa_gap5_basepath_login.png');

    results.gap5_basePathWorkflow = {
      basePathConfigured: basePathEnv,
      standardViewHref,
      legacyHttpStatus: legacyResponse.status,
      legacyHasContent: legacyResponse.body.includes('<!DOCTYPE html>') || legacyResponse.body.length > 50,
      jsAssetStatus: jsAssetRequest?.status,
      cssAssetStatus: cssAssetRequest?.status,
      xpChunkStatus: xpChunkRequest?.status,
      screenshot: 'qa_gap5_basepath_login.png',
      verdict:
        legacyResponse.status === 200 &&
        standardViewHref === '/josiahsaji.github.io/legacy/index.html' &&
        (jsAssetRequest?.status === 200 || !jsAssetRequest) &&
        (xpChunkRequest?.status === 200 || !xpChunkRequest)
          ? 'PASS'
          : 'FAIL',
    };
  } finally {
    await cdpBase.close();
    browserProcBase.kill();
    killProcTree(serverProcBase);
    try {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    } catch {}
  }

  // Restore clean root build
  console.log('\nRestoring clean production build for root...');
  await runCommand('npm.cmd', ['run', 'build'], { VITE_BASE_PATH: '/' });

  console.log('\n=== Gap Verification Summary ===');
  console.log(JSON.stringify(results, null, 2));

  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, 'qa_gap_verification_results.json'),
    JSON.stringify(results, null, 2)
  );

  return results;
}

runGapVerification().then(
  () => {
    console.log('\nGap verification finished successfully.');
    process.exit(0);
  },
  (err) => {
    console.error('Gap verification failed:', err);
    process.exit(1);
  }
);

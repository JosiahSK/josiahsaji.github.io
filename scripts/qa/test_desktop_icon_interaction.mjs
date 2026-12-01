import { spawn } from 'node:child_process';
import {
  launchBrowser,
  waitForServer,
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

async function testIconInteraction() {
  const port = 5199;
  const serverProc = await startServer(
    'npm.cmd',
    ['run', 'preview', '--', '--host', '127.0.0.1', '--port', `${port}`, '--strictPort'],
    port
  );

  const { proc: browserProc, cdp } = await launchBrowser(9366);

  try {
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Clear session & navigate
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(150);
    await cdp.evaluate(`try { sessionStorage.clear(); } catch {}`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(100);

    // Skip boot
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });

    // Wait for login & click Josiah
    for (let i = 0; i < 30; i++) {
      const hasLogin = await cdp.evaluate(`!!document.querySelector('.login-account-tile')`);
      if (hasLogin) break;
      await sleep(50);
    }
    await cdp.evaluate(`(() => {
      document.querySelector('.login-account-tile')?.click();
    })()`);

    // Wait for desktop
    for (let i = 0; i < 30; i++) {
      const hasShell = await cdp.evaluate(`!!document.querySelector('.shell-root')`);
      if (hasShell) break;
      await sleep(50);
    }
    await sleep(200);

    // STEP 1: Desktop is clean (0 windows). Hit test on icon at (40, 50)
    const hitClean = await cdp.evaluate(`(() => {
      const els = document.elementsFromPoint(40, 50);
      return {
        topmostTag: els[0]?.tagName,
        topmostClass: els[0]?.className,
      };
    })()`);
    console.log('Step 1 (Clean desktop, no windows) Hit test at (40, 50):', hitClean);

    // STEP 2: Dispatch real pointer click to the Projects icon
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: 40,
      y: 50,
      button: 'left',
      clickCount: 1,
    });
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 40,
      y: 50,
      button: 'left',
      clickCount: 1,
    });
    await sleep(100);

    const isSelected = await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      return btn?.classList.contains('selected');
    })()`);
    console.log('Step 2: Projects icon selected after single click:', isSelected);

    // STEP 3: Dispatch double click to launch Projects
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: 40,
      y: 50,
      button: 'left',
      clickCount: 2,
    });
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 40,
      y: 50,
      button: 'left',
      clickCount: 2,
    });
    await sleep(300);

    const windowCount = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    console.log('Step 3: Window launched via native double click, count:', windowCount);

    // STEP 4: Window is now open over (40, 50). Hit test at (40, 50)
    const hitCovered = await cdp.evaluate(`(() => {
      const els = document.elementsFromPoint(40, 50);
      return {
        topmostTag: els[0]?.tagName,
        topmostClass: els[0]?.className,
        isInsideWindow: els[0]?.closest('.window-shell') !== null,
      };
    })()`);
    console.log('Step 4 (Window open) Hit test at (40, 50):', hitCovered);

    // STEP 5: Click Close button via real mouse events
    const closeBtnCoords = await cdp.evaluate(`(() => {
      const btn = document.querySelector('.title-bar-controls button[title="Close"]');
      const r = btn.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);
    console.log('Close button coordinates:', closeBtnCoords);

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: closeBtnCoords.x,
      y: closeBtnCoords.y,
      button: 'left',
      clickCount: 1,
    });
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: closeBtnCoords.x,
      y: closeBtnCoords.y,
      button: 'left',
      clickCount: 1,
    });
    await sleep(300);

    const windowCountAfterClose = await cdp.evaluate(`document.querySelectorAll('.window-shell').length`);
    console.log('Step 5: Window closed via native mouse click on Close button, count:', windowCountAfterClose);

    // STEP 6: Click empty desktop area to deselect
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: 500,
      y: 500,
      button: 'left',
      clickCount: 1,
    });
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 500,
      y: 500,
      button: 'left',
      clickCount: 1,
    });
    await sleep(100);

    const isSelectedAfterEmptyClick = await cdp.evaluate(`(() => {
      const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
      return btn?.classList.contains('selected');
    })()`);
    console.log('Step 6: Projects icon deselected after empty space click:', !isSelectedAfterEmptyClick);

    const allPassed =
      hitClean.topmostClass.includes('desktop-icon') &&
      isSelected === true &&
      windowCount === 1 &&
      hitCovered.isInsideWindow === true &&
      windowCountAfterClose === 0 &&
      isSelectedAfterEmptyClick === false;

    console.log('ALL INTERACTION TESTS PASSED:', allPassed);

  } finally {
    try { await cdp.close(); } catch {}
    killProcTree(browserProc);
    killProcTree(serverProc);
  }
}

testIconInteraction().catch(console.error);

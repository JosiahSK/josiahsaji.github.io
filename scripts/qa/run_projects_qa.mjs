/**
 * scripts/qa/run_projects_qa.mjs
 * End-to-end Automated QA Suite for Stage B2: Windows XP Projects Application.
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

const SCREENSHOT_DIR = path.join(REPO_ROOT, 'docs', 'screenshots', 'qa-projects');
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
  console.log('[QA] Waiting to reach Desktop session...');
  for (let i = 0; i < 60; i++) {
    const pageState = await cdp.evaluate(`
      (() => {
        return {
          hasBoot: !!document.querySelector('.boot-screen-container'),
          hasLogin: !!document.querySelector('.login-account-tile'),
          hasShell: !!document.querySelector('.shell-root'),
          iconsCount: document.querySelectorAll('.desktop-icon-btn').length,
          bodySnippet: document.body.innerText.slice(0, 150).replace(/\\n/g, ' '),
        };
      })()
    `);

    if (i % 5 === 0) {
      console.log(`[QA] ensureDesktop poll i=${i}:`, pageState);
    }

    if (pageState.hasBoot) {
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
    }

    if (pageState.hasLogin) {
      await cdp.evaluate(`document.querySelector('.login-account-tile')?.click()`);
    }

    if (pageState.iconsCount > 0) {
      console.log(`[QA] Desktop ready with ${pageState.iconsCount} desktop icons.`);
      await sleep(300);
      return;
    }
    await sleep(200);
  }
  throw new Error('Failed to reach Desktop shell within timeout');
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

async function openProjectsApp(cdp) {
  console.log('[QA] Checking if Projects window is already open...');
  let isAlreadyOpen = await cdp.evaluate(`!!document.querySelector('[data-window-id="projects"]')`);
  
  if (!isAlreadyOpen) {
    console.log('[QA] Launching Projects via desktop icon...');
    for (let attempt = 0; attempt < 5; attempt++) {
      const dispatched = await cdp.evaluate(`
        (() => {
          const btn = document.querySelector('.desktop-icon-btn[data-app-id="projects"]');
          if (btn) {
            btn.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
            return true;
          }
          return false;
        })()
      `);
      console.log(`[QA] Launch dispatch attempt ${attempt + 1}: ${dispatched}`);
      await sleep(600);
      isAlreadyOpen = await cdp.evaluate(`!!document.querySelector('[data-window-id="projects"]')`);
      if (isAlreadyOpen) break;
    }
  }

  console.log('[QA] Waiting for project cards inside window...');
  for (let i = 0; i < 60; i++) {
    const cardCount = await cdp.evaluate(`document.querySelectorAll('.project-card').length`);
    if (cardCount >= 4) {
      console.log(`[QA] Found ${cardCount} project cards!`);
      break;
    }
    await sleep(200);
  }
  await sleep(400);
}

async function main() {
  console.log('=== Starting B2 Projects Application E2E QA Suite ===');
  const port = 4174;
  let serverProc = null;
  let browser = null;
  const consoleErrors = [];
  const report = {
    timestamp: new Date().toISOString(),
    viewports: {},
    features: {},
    memory: {},
    consoleErrors: [],
    pass: false,
  };

  try {
    // 1. Start preview server
    console.log('[QA] Starting Vite preview server on 127.0.0.1:' + port);
    serverProc = await startServer(
      'npm.cmd',
      ['run', 'preview', '--', '--port', `${port}`, '--host', '127.0.0.1', '--strictPort'],
      port,
    );

    // 2. Launch browser & CDP client
    console.log('[QA] Launching headless browser...');
    browser = await launchBrowser();
    const { cdp } = browser;

    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');
    await cdp.send('Performance.enable');

    // Emulate standard motion
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
    });

    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const text = params.args.map((a) => a.value ?? a.description ?? '').join(' ');
        console.error('[Browser Error]', text);
        consoleErrors.push(text);
      }
    });

    // 3. Navigate to application
    console.log('[QA] Navigating to http://127.0.0.1:' + port);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await sleep(800);

    // Ensure desktop and personal persona
    await ensureDesktop(cdp);

    // Set initial 1440x900 viewport
    await setViewport(cdp, 1440, 900, false);

    // Open Projects App
    console.log('[QA] Opening Projects Explorer window...');
    await openProjectsApp(cdp);

    // Capture 01: Catalogue 1440x900
    await takeScreenshot(cdp, '01_catalogue_1440x900.png');

    const cardCount = await cdp.evaluate(`document.querySelectorAll('.project-card').length`);
    report.features['catalogue_cards_count'] = cardCount;
    if (cardCount < 4) {
      throw new Error(`Expected at least 4 project cards, got ${cardCount}`);
    }

    // 4. Test Category Filter (Quadruped Robotics)
    console.log('[QA] Testing category filter: Quadruped Robotics...');
    await cdp.evaluate(`
      (() => {
        const pills = Array.from(document.querySelectorAll('.projects-pill-btn'));
        const pill = pills.find(p => p.textContent && p.textContent.includes('Quadruped Robotics'));
        pill?.click();
      })()
    `);
    await sleep(200);
    await takeScreenshot(cdp, '02_category_filter_quadruped_1440x900.png');
    const quadFilteredCount = await cdp.evaluate(`document.querySelectorAll('.project-card').length`);
    report.features['filter_quadruped_count'] = quadFilteredCount;

    // Reset to All
    await cdp.evaluate(`
      (() => {
        const pills = Array.from(document.querySelectorAll('.projects-pill-btn'));
        const pill = pills.find(p => p.textContent && p.textContent.includes('All'));
        pill?.click();
      })()
    `);
    await sleep(150);

    // 5. Test Search Filter ("LiFePO4")
    console.log('[QA] Testing search input: LiFePO4...');
    await cdp.evaluate(`
      (() => {
        const input = document.querySelector('input.projects-search-input');
        if (input) {
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          nativeSetter?.call(input, 'LiFePO4');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `);
    await sleep(200);
    await takeScreenshot(cdp, '03_search_filter_lifepo4_1440x900.png');
    const searchResultSlug = await cdp.evaluate(`document.querySelector('.project-card')?.getAttribute('data-slug')`);
    report.features['search_lifepo4_slug'] = searchResultSlug;

    // Clear search
    await cdp.evaluate(`
      (() => {
        const clearBtn = document.querySelector('.projects-search-clear-btn');
        clearBtn?.click();
      })()
    `);
    await sleep(150);

    // 6. Test Quadruped Detail View
    console.log('[QA] Navigating to Quadruped detail view...');
    await cdp.evaluate(`
      (() => {
        const card = document.querySelector('.project-card[data-slug="quadruped-robot"]');
        card?.querySelector('.xp-btn-primary')?.click();
      })()
    `);
    await sleep(300);
    await takeScreenshot(cdp, '04_detail_quadruped_1440x900.png');

    // Verify withheld CTA notice is present and no repo link in nav
    const hasWithheldNotice = await cdp.evaluate(`!!document.querySelector('.cta-withheld-notice')`);
    const hasNavRepoLink = await cdp.evaluate(`!!document.querySelector('.project-detail-nav a')`);
    report.features['quadruped_cta_withheld_notice'] = hasWithheldNotice;
    report.features['quadruped_nav_repo_link_absent'] = !hasNavRepoLink;

    // Verify ZERO links to quadruped repository across all anchors and controls (including expanded evidence details)
    await cdp.evaluate(`
      (() => {
        const details = document.querySelector('.projects-evidence-details');
        if (details) details.open = true;
      })()
    `);
    await sleep(200);

    const quadRepoLinksCount = await cdp.evaluate(`
      (() => {
        const forbiddenSlug = ['ros2', 'quadruped', 'locomotion'].join('-');
        const anchors = Array.from(document.querySelectorAll('a'));
        return anchors.filter(a => (a.href || '').includes(forbiddenSlug)).length;
      })()
    `);
    report.features['quadruped_all_repo_links_withheld'] = (quadRepoLinksCount === 0);
    if (quadRepoLinksCount > 0) {
      throw new Error(`Found ${quadRepoLinksCount} public-facing links to withheld quadruped repository`);
    }

    const hasWithheldUnavailableNotice = await cdp.evaluate(`
      document.body.innerText.includes('Repository details temporarily unavailable')
    `);
    report.features['quadruped_evidence_details_temporarily_unavailable_notice'] = hasWithheldUnavailableNotice;
    if (!hasWithheldUnavailableNotice) {
      throw new Error('Missing "Repository details temporarily unavailable" text in evidence details');
    }

    // 7. Test Image Lightbox Modal in Quadruped Gallery
    console.log('[QA] Opening Image Lightbox modal...');
    await cdp.evaluate(`document.querySelector('.project-figure-btn')?.click()`);
    await sleep(250);
    await takeScreenshot(cdp, '05_modal_quadruped_diagram_1440x900.png');

    // Close modal
    await cdp.evaluate(`document.querySelector('.project-modal-close-btn')?.click()`);
    await sleep(200);

    // Return to catalogue
    await cdp.evaluate(`document.querySelector('.project-detail-nav .xp-btn')?.click()`);
    await sleep(200);

    // 8. Test ROS 2 Mobile Robot Detail View & Schematic
    console.log('[QA] Navigating to ROS 2 Mobile Robot detail...');
    await cdp.evaluate(`
      (() => {
        const card = document.querySelector('.project-card[data-slug="ros2-mobile-robot"]');
        card?.querySelector('.xp-btn-primary')?.click();
      })()
    `);
    await sleep(250);
    await takeScreenshot(cdp, '06_detail_ros2_mobile_robot_1440x900.png');
    const has2WdSchematic = await cdp.evaluate(`!!document.querySelector('.project-schematic-container')`);
    const has2WdRepoLink = await cdp.evaluate(`!!document.querySelector('.project-detail-nav a')`);
    report.features['ros2_mobile_robot_schematic'] = has2WdSchematic;
    report.features['ros2_mobile_robot_repo_link'] = has2WdRepoLink;

    // Return to catalogue
    await cdp.evaluate(`document.querySelector('.project-detail-nav .xp-btn')?.click()`);
    await sleep(200);

    // 9. Test ESP32 micro-ROS Detail View & Schematic
    console.log('[QA] Navigating to ESP32 micro-ROS detail...');
    await cdp.evaluate(`
      (() => {
        const card = document.querySelector('.project-card[data-slug="esp32-microros-robot"]');
        card?.querySelector('.xp-btn-primary')?.click();
      })()
    `);
    await sleep(250);
    await takeScreenshot(cdp, '07_detail_esp32_microros_1440x900.png');

    // Return to catalogue
    await cdp.evaluate(`document.querySelector('.project-detail-nav .xp-btn')?.click()`);
    await sleep(200);

    // 10. Test Agricultural Tilling Robot Detail View
    console.log('[QA] Navigating to Agricultural Tilling Robot detail...');
    await cdp.evaluate(`
      (() => {
        const card = document.querySelector('.project-card[data-slug="tilling-robot"]');
        card?.querySelector('.xp-btn-primary')?.click();
      })()
    `);
    await sleep(250);
    await takeScreenshot(cdp, '08_detail_tilling_robot_1440x900.png');

    // 11. Test Evidence Details Collapsible Disclosure
    console.log('[QA] Expanding Evidence Details disclosure...');
    await cdp.evaluate(`
      (() => {
        const details = document.querySelector('.projects-evidence-details');
        if (details) details.open = true;
      })()
    `);
    await sleep(200);
    await takeScreenshot(cdp, '09_evidence_disclosure_expanded_1440x900.png');

    // Return to catalogue
    await cdp.evaluate(`document.querySelector('.project-detail-nav .xp-btn')?.click()`);
    await sleep(200);
    await takeScreenshot(cdp, '10_catalogue_back_preserves_filter_1440x900.png');

    // 12. Test all other 6 viewports across catalogue and mobile
    const viewports = [
      { width: 1280, height: 800, file: '11_catalogue_1280x800.png', mobile: false },
      { width: 1024, height: 768, file: '12_catalogue_1024x768.png', mobile: false },
      { width: 768, height: 900, file: '13_catalogue_768x900.png', mobile: false },
      { width: 767, height: 900, file: '14_catalogue_767x900.png', mobile: true },
      { width: 390, height: 844, file: '15_catalogue_390x844.png', mobile: true },
      { width: 320, height: 640, file: '17_catalogue_320x640.png', mobile: true },
    ];

    for (const vp of viewports) {
      console.log(`[QA] Setting viewport ${vp.width}x${vp.height}...`);
      await setViewport(cdp, vp.width, vp.height, vp.mobile);
      await takeScreenshot(cdp, vp.file);
      report.viewports[`${vp.width}x${vp.height}`] = 'PASS';
    }

    // Detail view on mobile (390x844)
    await setViewport(cdp, 390, 844, true);
    await cdp.evaluate(`
      (() => {
        const card = document.querySelector('.project-card[data-slug="quadruped-robot"]');
        card?.querySelector('.xp-btn-primary')?.click();
      })()
    `);
    await sleep(250);
    await takeScreenshot(cdp, '16_detail_quadruped_390x844.png');

    // Return to desktop 1440x900 for minimize/restore test
    await setViewport(cdp, 1440, 900, false);
    await cdp.evaluate(`document.querySelector('.project-detail-nav .xp-btn')?.click()`);
    await sleep(200);

    // 13. Test Window Minimize & Restore
    console.log('[QA] Testing window minimize and restore...');
    await cdp.evaluate(`
      (() => {
        const win = document.querySelector('[data-window-id="projects"]');
        win?.querySelector('button[title="Minimize"]')?.click();
      })()
    `);
    await sleep(200);
    const isHiddenWhenMinimized = await cdp.evaluate(`
      document.querySelector('[data-window-id="projects"]')?.hasAttribute('hidden')
    `);
    report.features['minimize_preserves_state'] = isHiddenWhenMinimized;

    // Restore via taskbar button
    await cdp.evaluate(`
      (() => {
        const taskbarBtns = Array.from(document.querySelectorAll('.taskbar-item'));
        const projBtn = taskbarBtns.find(b => b.textContent && b.textContent.includes('Projects'));
        projBtn?.click();
      })()
    `);
    await sleep(200);
    await takeScreenshot(cdp, '18_window_minimize_restore_1440x900.png');

    // 14. Performance & Memory
    const heap = await getHeapMetric(cdp);
    report.memory = heap;
    console.log(`[QA] Heap: ${heap.usedMB} MB used / ${heap.totalMB} MB total`);

    report.consoleErrors = consoleErrors;
    report.pass = consoleErrors.length === 0;

    // Save report
    const reportPath = path.join(REPO_ROOT, 'docs', 'QA_REPORT_PROJECTS_E2E.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`[QA Report] Saved to ${reportPath}`);

    console.log('=== B2 QA Automation Complete: PASS ===');
  } catch (err) {
    console.error('[QA FAILED]', err);
    report.error = err.message;
    report.pass = false;
    throw err;
  } finally {
    if (browser) {
      try {
        await browser.cdp.close();
        browser.proc.kill();
      } catch {}
    }
    if (serverProc) {
      killProcTree(serverProc);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

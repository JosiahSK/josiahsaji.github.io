/**
 * scripts/qa/run_qa_suite.mjs
 * End-to-end Automated QA Suite using Microsoft Edge via Chrome DevTools Protocol (CDP).
 *
 * Environment Requirements:
 *   Node.js >= 22.0.0 (native global WebSocket support required; tested on Node 24).
 *
 * Configuration via environment variables:
 *   EDGE_EXE   Path to the msedge.exe binary.
 *              Windows default: "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
 *              Set this variable if Edge is installed elsewhere.
 *
 * Usage: node scripts/qa/run_qa_suite.mjs
 *        EDGE_EXE="..." node scripts/qa/run_qa_suite.mjs
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// scripts/qa/ -> scripts/ -> repo root
const REPO_ROOT = path.resolve(__dirname, '../..');
const SCREENSHOT_DIR = path.join(REPO_ROOT, 'docs', 'screenshots', 'qa-pass');

// Resolve Edge executable: prefer env var, fall back to the standard Windows install path.
const EDGE_EXE =
  process.env['EDGE_EXE'] ??
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

// CDP Client
class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.pending = new Map();
    this.eventListeners = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
      this.ws.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        if (data.id && this.pending.has(data.id)) {
          const { resolve, reject } = this.pending.get(data.id);
          this.pending.delete(data.id);
          if (data.error) reject(data.error);
          else resolve(data.result);
        } else if (data.method && this.eventListeners.has(data.method)) {
          for (const cb of this.eventListeners.get(data.method)) {
            cb(data.params);
          }
        }
      };
    });
  }

  on(method, cb) {
    if (!this.eventListeners.has(method)) {
      this.eventListeners.set(method, []);
    }
    this.eventListeners.get(method).push(cb);
  }

  async send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval failed: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    const fullPath = path.join(SCREENSHOT_DIR, filename);
    fs.writeFileSync(fullPath, buffer);
    return fullPath;
  }

  async close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(url, { headers: { Host: 'localhost' } }, (res) => {
          if (res.statusCode >= 200 && res.statusCode < 400) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        });
        req.on('error', reject);
      });
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error(`Timeout waiting for server at ${url}`);
}

async function launchBrowser(debugPort = 9322) {
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge_qa_'));
  const proc = spawn(
    EDGE_EXE,
    [
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${tmpProfile}`,
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-popup-blocking',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  // Wait for DevTools port
  const start = Date.now();
  let pageTarget = null;
  while (Date.now() - start < 10000) {
    try {
      const list = await fetchJson(`http://127.0.0.1:${debugPort}/json/list`);
      pageTarget = list.find((t) => t.type === 'page' && !t.url.includes('lenovo.com'));
      if (pageTarget) break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  if (!pageTarget) {
    proc.kill();
    throw new Error('Failed to connect to Edge DevTools');
  }

  const cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  return { proc, cdp, tmpProfile };
}

async function runCommand(cmd, args, env = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, {
      cwd: REPO_ROOT,
      shell: true,
      env: { ...process.env, ...env },
    });
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (d) => (stdout += d.toString()));
    p.stderr.on('data', (d) => (stderr += d.toString()));
    p.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`Command ${cmd} ${args.join(' ')} failed (code ${code}):\n${stderr}\n${stdout}`));
    });
  });
}

export {
  CDPClient,
  launchBrowser,
  waitForServer,
  runCommand,
  SCREENSHOT_DIR,
  REPO_ROOT,
};

// Minimal Chrome DevTools Protocol client over the WebSocket built into Node.
// Derived from the harness used for DS-WP2 and DS-WP2A; no dependencies.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
];

export function findChrome() {
  const found = CANDIDATES.find((candidate) => candidate && fs.existsSync(candidate));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to the browser executable');
  return found;
}

export const CHROME_FLAGS = [
  '--headless=new', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--hide-scrollbars', '--disable-gpu', '--force-color-profile=srgb', '--disable-lcd-antialiasing',
  '--font-render-hinting=none',
  // Nothing but the loopback server can be resolved.
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'
];

export async function launchChrome({ timeZone, locale }) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ids-lab-chrome-'));
  const child = spawn(findChrome(), [...CHROME_FLAGS, `--lang=${locale}`, `--user-data-dir=${profile}`, 'about:blank'], {
    stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, TZ: timeZone }
  });
  const kill = () => { try { child.kill(); } catch { /* already gone */ } };
  process.once('exit', kill);
  const cleanup = async () => {
    kill();
    if (child.exitCode === null) await new Promise((resolve) => { child.once('exit', resolve); setTimeout(resolve, 5000).unref(); });
    process.removeListener('exit', kill);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch { /* temp dir stays for the OS to clean */ }
  };

  try {
    const wsUrl = await new Promise((resolve, reject) => {
      let buffer = '';
      const timer = setTimeout(() => reject(new Error('Chrome did not start within 30 s')), 30000);
      child.stderr.on('data', (data) => {
        buffer = (buffer + data).slice(-4000);
        const match = buffer.match(/DevTools listening on (ws:\S+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      child.once('error', (error) => { clearTimeout(timer); reject(error); });
      child.once('exit', (code) => { clearTimeout(timer); reject(new Error(`Chrome exited with code ${code}`)); });
    });

    const socket = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = () => reject(new Error('cannot connect to Chrome'));
    });

    let nextId = 0;
    const pending = new Map();
    const listeners = new Map();
    const failAll = (reason) => { for (const p of pending.values()) p.reject(new Error(reason)); pending.clear(); };
    socket.onclose = () => failAll('Chrome connection closed');
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) {
        const waiting = pending.get(message.id);
        if (!waiting) return;
        pending.delete(message.id);
        if (message.error) waiting.reject(new Error(`${waiting.method}: ${message.error.message}`));
        else waiting.resolve(message.result);
      } else {
        for (const listener of listeners.get(`${message.sessionId ?? ''} ${message.method}`) ?? []) listener(message.params);
      }
    };

    const send = (method, params = {}, sessionId, timeout = 90000) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`timeout: ${method}`)); }, timeout);
      pending.set(id, {
        method,
        resolve: (value) => { clearTimeout(timer); resolve(value); },
        reject: (error) => { clearTimeout(timer); reject(error); }
      });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

    async function newTarget() {
      // A window per tab keeps every page "visible", so rendering is not throttled.
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const on = (method, listener) => {
        const key = `${sessionId} ${method}`;
        if (!listeners.has(key)) listeners.set(key, new Set());
        listeners.get(key).add(listener);
        return () => listeners.get(key).delete(listener);
      };
      return {
        send: (method, params, timeout) => send(method, params, sessionId, timeout),
        on,
        close: () => send('Target.closeTarget', { targetId }).catch(() => {})
      };
    }

    const version = (await send('Browser.getVersion')).product;
    return {
      version,
      newTarget,
      async close() {
        await send('Browser.close', {}, undefined, 5000).catch(() => {});
        await cleanup();
      }
    };
  } catch (error) {
    await cleanup();
    throw error;
  }
}

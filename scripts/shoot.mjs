// Takes the game's screenshots in headless Chrome over the DevTools protocol: serve game/, open
// each shot from shots.json at 1024x640, log any page error, and save a JPEG under 256 KiB.
// Dev-only: node scripts/shoot.mjs [--chrome <path>] [--port 8090] [--only 1]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const chrome = flag('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const port = Number(flag('port', '8095'));
const only = flag('only', null);
const root = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8')).filter((s) => !only || s.name.startsWith(`${only}-`));

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(port)], { stdio: 'inherit' });
const profile = join(root, '.chrome-profile');
const browser = spawn(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${profile}`,
  '--remote-debugging-port=9333',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function json(path, init) {
  const res = await fetch(`http://127.0.0.1:9333${path}`, init);
  return res.json();
}

let nextId = 1;
function rpc(ws, method, params = {}, sessionId) {
  const id = nextId++;
  return new Promise((resolvePromise, reject) => {
    const onMessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id !== id) return;
      ws.removeEventListener('message', onMessage);
      if (msg.error) reject(new Error(`${method}: ${msg.error.message}`));
      else resolvePromise(msg.result);
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}

try {
  await sleep(2500);
  const version = await json('/json/version');
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  mkdirSync(join(root, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    const { targetId } = await rpc(ws, 'Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await rpc(ws, 'Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => rpc(ws, method, params, sessionId);
    const errors = [];
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    });
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/${shot.query}` });
    await sleep(1800);
    const png = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const bytes = Buffer.from(png.data, 'base64');
    writeFileSync(join(root, 'screenshots', shot.name), bytes);
    console.log(`${shot.name}: ${(bytes.length / 1024).toFixed(1)} KiB${errors.length ? `  ERRORS: ${errors.join(' | ')}` : ''}`);
    await rpc(ws, 'Target.closeTarget', { targetId });
  }
  ws.close();
} finally {
  browser.kill();
  server.kill();
}

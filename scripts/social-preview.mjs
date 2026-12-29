#!/usr/bin/env node
/**
 * Compose the 1280 x 640 GitHub social card from the real desktop.
 *
 * Why: a card drawn by hand goes stale the moment the desktop changes. This
 * script screenshots the built app and lays the wordmark and copy beside that
 * capture, so a refresh always shows the current product.
 *
 * Usage:
 *   node scripts/social-preview.mjs                 # build, capture, compose
 *   node scripts/social-preview.mjs --no-build      # reuse the current dist/
 *   node scripts/social-preview.mjs --url URL       # capture a running server
 *   node scripts/social-preview.mjs --out PATH      # write somewhere else
 *
 * Playwright resolves through PLAYWRIGHT_FROM like the rest of tests/:
 *   PLAYWRIGHT_FROM=<package.json that resolves playwright> node scripts/social-preview.mjs
 *
 * Output: assets/social-preview.png (1280 x 640, under 1 MB), plus the raw
 * capture in output/social/desktop.png for review.
 */

import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(REPO, 'output', 'social');
const DEFAULT_OUT = path.join(REPO, 'assets', 'social-preview.png');
const WIDTH = 1280;
const HEIGHT = 640;
const MAX_BYTES = 1024 * 1024;
const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);

function loadPlaywright() {
  try {
    return require('playwright');
  } catch (error) {
    throw new Error(
      'Playwright did not resolve. Set PLAYWRIGHT_FROM to a package.json that resolves playwright, '
      + `as in docs/smoke-tests.md (${error.message.split('\n')[0]}).`,
    );
  }
}

function usage(message) {
  if (message) {
    console.error(message);
  }
  console.error('Usage: node scripts/social-preview.mjs [--url URL] [--out PATH] [--no-build]');
  process.exit(2);
}

function parseArgs(argv) {
  const options = { url: null, out: DEFAULT_OUT, build: true };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--url') {
      options.url = argv[(index += 1)];
      if (!options.url) usage('--url needs a value, such as http://127.0.0.1:3006/');
    } else if (arg === '--out') {
      options.out = path.resolve(REPO, argv[(index += 1)] ?? '');
      if (!argv[index]) usage('--out needs a value, such as .lavish/card.png');
    } else if (arg === '--no-build') {
      options.build = false;
    } else if (arg === '-h' || arg === '--help') {
      console.log('Usage: node scripts/social-preview.mjs [--url URL] [--out PATH] [--no-build]');
      process.exit(0);
    } else {
      usage(`Unknown argument "${arg}".`);
    }
  }

  return options;
}

function pngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

async function waitForUrl(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return;
    } catch (error) {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  throw new Error(`Local server did not answer ${url}.`);
}

async function startServer() {
  const { findFreePort } = await import(pathToFileURL(path.join(REPO, 'scripts', 'serve.mjs')).href);
  const port = await findFreePort({ port: 3006, host: '127.0.0.1' });
  const url = `http://127.0.0.1:${port}/`;
  const child = spawn(
    process.execPath,
    ['scripts/serve.mjs', 'static', '--dir', 'dist', '--host', '127.0.0.1',
      '--port', String(port), '--strict-port', '--no-tailscale', '--plain'],
    { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] },
  );

  child.stdout.on('data', () => {});
  child.stderr.on('data', (chunk) => process.stderr.write(chunk));
  await waitForUrl(url);

  return { url, stop: () => child.kill('SIGTERM') };
}

async function captureDesktop(chrome, url, file) {
  const page = await chrome.newPage({ viewport: DESKTOP_VIEWPORT, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('html[data-ready]', { timeout: 15000 });
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  await page.waitForTimeout(1200);

  // The bps panel prints the live frame rate, so wait for two steady 55+ FPS
  // samples before the capture. The shot then shows a normal frame, not a
  // neighbouring app's stall or the screenshot's own one-frame hitch.
  const fpsText = page.locator('[data-fps]').first();
  let steady = 0;
  for (let attempt = 0; attempt < 40 && steady < 2; attempt += 1) {
    await page.waitForTimeout(250);
    const fps = Number(await fpsText.innerText());
    steady = fps >= 55 ? steady + 1 : 0;
  }
  await page.screenshot({ path: file, type: 'png' });
  await page.close();

  if (errors.length > 0) throw new Error(`Desktop reported errors: ${errors.join('; ')}`);
}

function cardHtml({ shot, regularFont, boldFont }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>boutme social card</title>
<style>
  @font-face {
    font-family: 'JetBrains Mono';
    src: url('${regularFont}') format('woff2');
    font-weight: 400;
    font-display: block;
  }
  @font-face {
    font-family: 'JetBrains Mono';
    src: url('${boldFont}') format('woff2');
    font-weight: 700;
    font-display: block;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    position: relative;
    background: #07060a;
    color: #f5f2f4;
    font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif;
    display: flex;
    align-items: center;
    gap: 52px;
    padding: 0 56px;
  }
  .glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(900px 620px at 78% 34%, rgba(255, 56, 85, 0.20), transparent 72%),
      radial-gradient(600px 500px at 62% 108%, rgba(255, 56, 85, 0.10), transparent 70%);
  }
  .copy { position: relative; flex: 0 0 430px; }
  .mark { width: 62px; height: 35px; display: block; margin-bottom: 26px; }
  .word {
    font-size: 92px;
    line-height: 0.92;
    letter-spacing: -0.035em;
    font-weight: 700;
    margin: 0;
    color: #f7f4f5;
  }
  .dot { color: #ff3855; }
  .tag {
    margin: 30px 0 0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 27px;
    line-height: 1.42;
    letter-spacing: -0.01em;
    color: #cdc5ca;
  }
  .tag b { color: #ff3855; font-weight: 700; }
  .shot {
    position: relative;
    flex: 1 1 auto;
    min-width: 0;
    border-radius: 16px;
    padding: 1px;
    background: linear-gradient(140deg, rgba(255, 56, 85, 0.75), rgba(255, 56, 85, 0.18) 55%, rgba(255, 255, 255, 0.06));
    box-shadow:
      0 40px 90px rgba(0, 0, 0, 0.7),
      0 0 90px rgba(255, 56, 85, 0.22);
  }
  .shot img { display: block; width: 100%; height: auto; border-radius: 15px; }
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="copy">
    <img class="mark" src="${pathToFileURL(path.join(REPO, 'web', 'km.svg')).href}" alt="KM">
    <h1 class="word">boutme<span class="dot">.</span></h1>
    <p class="tag">A tiling desktop<br>portfolio built<br>with <b>Blood&nbsp;+&nbsp;WASM</b></p>
  </div>
  <div class="shot"><img src="${shot}" alt=""></div>
</body>
</html>`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const { chromium } = loadPlaywright();

  await mkdir(OUTPUT, { recursive: true });

  if (options.build && !options.url) {
    execFileSync(path.join(REPO, 'scripts', 'build'), [], { cwd: REPO, stdio: 'inherit' });
  }

  const server = options.url ? { url: options.url, stop: () => {} } : await startServer();
  const chrome = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-gpu', '--use-angle=gl', '--force-color-profile=srgb', '--hide-scrollbars'],
  });

  try {
    const desktopFile = path.join(OUTPUT, 'desktop.png');
    await captureDesktop(chrome, server.url, desktopFile);

    const shotBuffer = await readFile(desktopFile);
    const shot = `data:image/png;base64,${shotBuffer.toString('base64')}`;
    const fontHref = (name) => pathToFileURL(path.join(REPO, 'web', 'fonts', name)).href;
    const htmlFile = path.join(OUTPUT, 'card.html');
    await writeFile(htmlFile, cardHtml({
      shot,
      regularFont: fontHref('JetBrainsMono-Regular.woff2'),
      boldFont: fontHref('JetBrainsMono-Bold.woff2'),
    }));

    const page = await chrome.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
    await page.waitForFunction(() => document.fonts.status === 'loaded');
    await page.waitForTimeout(300);
    await page.screenshot({ path: options.out, type: 'png' });
    await page.close();

    const card = await readFile(options.out);
    const { width, height } = pngSize(card);
    const bytes = (await stat(options.out)).size;

    if (width !== WIDTH || height !== HEIGHT) {
      throw new Error(`Card is ${width}x${height}, expected ${WIDTH}x${HEIGHT}.`);
    }
    if (bytes >= MAX_BYTES) {
      throw new Error(`Card is ${(bytes / 1024 / 1024).toFixed(2)} MB, must stay under 1 MB.`);
    }

    console.log(`✅ ${path.relative(REPO, options.out)} ${width}x${height} ${(bytes / 1000).toFixed(0)} KB`);
    console.log(`↪  raw capture ${path.relative(REPO, desktopFile)}`);
  } finally {
    await chrome.close();
    server.stop();
  }
}

main().catch((error) => {
  console.error(`❌ ${error.message}`);
  process.exit(1);
});

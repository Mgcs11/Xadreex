import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    const npxRoot = join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    if (existsSync(npxRoot)) {
      for (const entry of readdirSync(npxRoot)) {
        const candidate = join(npxRoot, entry, 'node_modules', 'playwright', 'index.mjs');
        if (existsSync(candidate)) {
          return await import(pathToFileURL(candidate).href);
        }
      }
    }
    throw new Error('Playwright not found locally or in npm cache.');
  }
}

const { chromium } = await loadPlaywright();

const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) {
          resolve();
          return;
        }
      } catch {
        // retry
      }
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Server did not respond within ${timeoutMs}ms: ${url}`));
        return;
      }
      setTimeout(check, 200);
    };
    check();
  });
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT FAIL: ${msg}`);
}

async function squareCenter(page, square) {
  const box = await page.locator(`.square[data-square="${square}"]`).boundingBox();
  if (!box) throw new Error(`Square not found: ${square}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function clickSquare(page, square) {
  const { x, y } = await squareCenter(page, square);
  await page.mouse.click(x, y);
}

async function dragSquare(page, from, to) {
  const a = await squareCenter(page, from);
  const b = await squareCenter(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 });
  await page.waitForTimeout(40);
  const ghostVisible = await page.locator('#drag-ghost').count();
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
  return ghostVisible;
}

// 0. Confirm all 60 official piece SVGs exist in dist/pieces/
const pieceFolders = ['cburnett', 'chessnut', 'merida', 'spatial', 'kiwen-suwi'];
const pieceCodes = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
for (const folder of pieceFolders) {
  for (const code of pieceCodes) {
    assert(existsSync(join('dist', 'pieces', folder, `${code}.svg`)), `Missing dist SVG: ${folder}/${code}.svg`);
  }
}

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
  { stdio: 'pipe' },
);

let browser;
const consoleErrors = [];
const pageErrors = [];

try {
  await waitForServer(`${BASE_URL}/`);

  const launchOptions = { headless: true };
  if (existsSync(CHROME_PATH)) {
    launchOptions.executablePath = CHROME_PATH;
  }
  browser = await chromium.launch(launchOptions);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // 1. Home page: must NOT contain #board, show new hero headline and guest auth CTAs
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  assert((await page.locator('#board').count()) === 0, 'Home page must NOT render playable #board');
  assert((await page.locator('#nav-play').count()) === 1, 'Home must have nav link to chess page');
  assert((await page.locator('#nav-account').count()) === 1, 'Home must have nav link to account page');
  assert((await page.locator('#hero-title').textContent())?.trim() === 'Jogue xadrez. Evolua a cada partida.', 'Hero headline must match updated copy');
  assert(await page.locator('#btn-header-signup').isVisible(), 'Guest header must show Criar conta button');
  assert(await page.locator('#btn-header-login').isVisible(), 'Guest header must show Entrar button');
  const overflowHome = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!overflowHome, 'Home page has horizontal overflow on desktop');

  // Verify guest mobile header fits cleanly in 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  const overflowHomeMobileGuest = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!overflowHomeMobileGuest, 'Home page has horizontal overflow on mobile (guest header)');
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1b. Account Creation flow via modal on Home (custom avatar PNG, NO rating selector, auto starts at 300)
  const avatarPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  assert((await page.locator('#home-rating-card').count()) === 0, 'Hidden rating tier card must NOT appear on Home');
  await page.click('#btn-header-signup');
  await page.waitForSelector('#account-modal.is-open');
  assert((await page.locator('[data-skill-elo]').count()) === 0, 'Rating selector must NOT appear in signup form');
  await page.setInputFiles('#acc-avatar-file', {
    name: 'avatar.png',
    mimeType: 'image/png',
    buffer: avatarPng,
  });
  await page.waitForSelector('[data-signup-avatar-preview] img.avatar-photo');
  await page.fill('#acc-display-name', 'Magnus Silva');
  await page.fill('#acc-username', 'magnus_br');
  await page.fill('#acc-email', 'magnus@xadreex.local');
  await page.fill('#acc-password', 'xadrez123');
  await page.fill('#acc-password-confirm', 'xadrez123');
  await page.click('[data-signup-submit]');
  await page.waitForSelector('#btn-header-profile:not(.hidden)');
  assert((await page.locator('#header-name').textContent())?.trim() === 'Magnus Silva', 'Header name must show Magnus Silva');
  assert((await page.locator('#header-elo').textContent())?.trim() === '300', 'Initial rating must be plain 300 without ?');
  assert((await page.locator('#header-avatar img.avatar-photo').count()) === 1, 'Home header avatar must render custom photo');

  // Persist account across reload
  await page.reload({ waitUntil: 'networkidle' });
  assert(await page.locator('#btn-header-profile:not(.hidden)').isVisible(), 'Account session must persist across reload');
  assert((await page.locator('#header-name').textContent())?.trim() === 'Magnus Silva', 'Persisted name must match');
  assert((await page.locator('#header-avatar img.avatar-photo').count()) === 1, 'Custom photo must persist across reload');

  // 1c. Dedicated /conta.html page, logout & re-login via @username
  await page.click('#nav-account');
  await page.waitForURL('**/conta.html*');
  await page.waitForSelector('.account-view-dashboard');
  const dashText = await page.locator('.account-view-dashboard').textContent();
  assert(dashText?.includes('@magnus_br') && dashText?.includes('magnus@xadreex.local'), 'Account page must show username and email');
  assert(!dashText?.includes('Escudo de iniciante') && !dashText?.includes('Calibração'), 'Adaptive rating system must stay hidden from UI');
  assert((await page.locator('[data-dash-avatar] img.avatar-photo').count()) === 1, 'Account dashboard must show custom photo');

  for (const vp of [
    { name: 'conta-desktop', width: 1440, height: 900 },
    { name: 'conta-tablet', width: 768, height: 1024 },
    { name: 'conta-mobile', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(100);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert(!hasOverflow, `Horizontal overflow on ${vp.name}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.click('[data-auth-logout]');
  await page.waitForSelector('[data-auth-login-form]:not(.hidden)');
  assert(await page.locator('#btn-header-signup').isVisible(), 'Logout must restore guest header');

  await page.fill('#login-identifier', '@magnus_br');
  await page.fill('#login-password', 'xadrez123');
  await page.click('[data-login-submit]');
  await page.waitForSelector('.account-view-dashboard');
  assert((await page.locator('#header-elo').textContent())?.trim() === '300', 'Re-login via @username must restore rating 300');

  await page.click('#nav-home');
  await page.waitForURL('**/index.html*');

  // 2. Navigate from Home to Chess page (PvP + 5 min)
  await page.click('.mode-tab[data-mode="pvp"]');
  await page.click('[data-launch-time="5+0"]');
  await page.click('#btn-start-match');
  await page.waitForURL('**/xadrez.html*');
  await page.waitForSelector('#board');
  assert((await page.locator('#arena-elo').textContent())?.trim() === '300', 'Arena header Elo must reflect signed-in account (300)');
  assert((await page.locator('#arena-avatar img.avatar-photo').count()) === 1, 'Arena header must show custom photo');
  const arenaHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  assert(arenaHeight <= 900, `Arena exceeded 900px desktop height: ${arenaHeight}`);

  // Verify board is square and all piece SVGs loaded cleanly
  const boardBoxDesktop = await page.locator('#board').boundingBox();
  assert(boardBoxDesktop && Math.abs(boardBoxDesktop.width - boardBoxDesktop.height) <= 2, 'Board must be square on desktop');
  await page.waitForFunction(() => {
    const imgs = [...document.querySelectorAll('#board img.piece-img')];
    return imgs.length === 32 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  }, { timeout: 6000 });
  const loadedPieces = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('#board img.piece-img')];
    return { total: imgs.length, loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length };
  });
  assert(loadedPieces.total === 32 && loadedPieces.loaded === 32, `Expected 32 loaded piece SVGs, got ${JSON.stringify(loadedPieces)}`);

  // 3. Click-to-move e2 -> e4 and verify active WAAPI animation runs
  await clickSquare(page, 'e2');
  await clickSquare(page, 'e4');
  const activeMoveAnims = await page.evaluate(() => document.getAnimations().length);
  assert(activeMoveAnims > 0, `Expected active piece animation on move, got ${activeMoveAnims}`);
  let dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.plyCount === 1 && dbg.turn === 'b', `Expected ply 1 / turn b after e2e4, got ${JSON.stringify(dbg)}`);

  // Verify clock is counting down for black
  const clockBefore = dbg.clocks.b;
  await page.waitForTimeout(450);
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.clocks.b < clockBefore, 'Black clock must tick down after White plays');

  // Verify pause stops clock
  await page.click('#btn-pause');
  await page.waitForTimeout(100);
  const pausedSnap = await page.evaluate(() => window.__XADREEX_DEBUG__().clocks.b);
  await page.waitForTimeout(400);
  const afterPauseSnap = await page.evaluate(() => window.__XADREEX_DEBUG__().clocks.b);
  assert(afterPauseSnap === pausedSnap, 'Clock must not tick while paused');
  await page.click('#btn-resume-overlay');

  // 4. Real Drag-and-Drop e7 -> e5 (and confirm #drag-ghost appears mid-drag and disappears after drop)
  const ghostCount = await dragSquare(page, 'e7', 'e5');
  assert(ghostCount === 1, 'Expected #drag-ghost visible during drag');
  assert((await page.locator('#drag-ghost').count()) === 0, '#drag-ghost must be cleaned up after drop');
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.plyCount === 2, 'Expected ply 2 after dragging e7e5');

  // Illegal drag d1 -> d5 (blocked by pawn) must not change state or lose piece
  await dragSquare(page, 'd1', 'd5');
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.plyCount === 2, 'Illegal drag must not execute move');
  assert((await page.locator('#drag-ghost').count()) === 0, '#drag-ghost must be cleaned up on illegal drag');

  // 5. Complete Scholar's Mate (Qxf7#) to verify checkmate & result overlay
  await clickSquare(page, 'f1'); await clickSquare(page, 'c4');
  await clickSquare(page, 'b8'); await clickSquare(page, 'c6');
  await clickSquare(page, 'd1'); await clickSquare(page, 'h5');
  await clickSquare(page, 'g8'); await clickSquare(page, 'f6');
  await clickSquare(page, 'h5'); await clickSquare(page, 'f7');
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.gameOver?.type === 'checkmate' && dbg.gameOver?.winner === 'w', 'Expected white checkmate');
  assert(await page.locator('#result-overlay:not(.hidden)').isVisible(), 'Result overlay must be visible on checkmate');

  // 6. Post-game Move Reviewer (after Scholar's Mate)
  await page.click('#btn-review-result');
  await page.waitForFunction(() => {
    const d = window.__XADREEX_DEBUG__();
    return d.reviewOpen && !d.reviewLoading && d.reviewSummary && d.reviewSummary.moveCount === 7;
  }, { timeout: 15000 });
  assert(await page.locator('#review-panel:not(.hidden)').isVisible(), 'Review panel must be visible');
  assert((await page.locator('.review-cat-row').count()) === 11, 'Review breakdown must list all 11 classifications');
  assert((await page.locator('.history-ply-badge').count()) === 7, 'All 7 history plies must show classification badges');

  // Jump to 3...Nf6 (ply index 5 -> viewIndex 6) to verify blunder badge & best-move SVG arrow
  await page.click('.history-ply[data-ply="5"]');
  await page.waitForTimeout(120);
  const badgeVisible = await page.locator('.square[data-square="f6"] .move-badge:not(.hidden)').count();
  assert(badgeVisible === 1, 'Expected classification badge on Nf6 destination square');
  const arrowLines = await page.locator('#board-arrows line').count();
  assert(arrowLines === 1, 'Expected best-move SVG arrow on suboptimal move');

  // Verify zero horizontal overflow with review panel + eval bar open across viewports
  for (const vp of [
    { name: 'desktop-review', width: 1440, height: 900 },
    { name: 'tablet-review', width: 768, height: 1024 },
    { name: 'mobile-review', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(120);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert(!hasOverflow, `Horizontal overflow during review on ${vp.name}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.click('[data-review-close]');

  // 7. Undo / Redo & Flip (jump back to latest move first)
  await page.click('#btn-nav-last');
  await page.click('#btn-undo');
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.plyCount === 6 && !dbg.gameOver, 'Undo must revert mate');
  await page.click('#btn-redo');
  dbg = await page.evaluate(() => window.__XADREEX_DEBUG__());
  assert(dbg.plyCount === 7 && dbg.gameOver?.type === 'checkmate', 'Redo must restore mate');

  await page.click('#btn-flip');
  assert((await page.evaluate(() => window.__XADREEX_DEBUG__().flipped)) === true, 'Board flip failed');

  // 7. Theme Studio live preview (must NOT mutate main board until Apply) & persistence on reload
  await page.click('#btn-open-themes');
  await page.waitForSelector('#theme-studio-modal.is-open');
  await page.click('[data-theme-id="purple"]');
  await page.click('[data-piece-id="neon"]');
  const rootBeforeApply = await page.evaluate(() => document.documentElement.dataset.boardTheme);
  assert(rootBeforeApply !== 'purple', 'Draft theme must NOT mutate live board before clicking Apply');
  await page.click('[data-theme-apply]');
  await page.waitForTimeout(220);
  const rootAfterApply = await page.evaluate(() => document.documentElement.dataset.boardTheme);
  assert(rootAfterApply === 'purple', 'Applied theme must update live board');
  await page.reload({ waitUntil: 'networkidle' });
  const rootAfterReload = await page.evaluate(() => document.documentElement.dataset.boardTheme);
  assert(rootAfterReload === 'purple', 'Theme must persist after reload');

  // 8. Test AI Web Worker response in AI mode
  await page.goto(`${BASE_URL}/xadrez.html?mode=ai&difficulty=beginner&color=w&time=unlimited`, { waitUntil: 'networkidle' });
  await clickSquare(page, 'e2');
  await clickSquare(page, 'e4');
  await page.waitForFunction(() => window.__XADREEX_DEBUG__().plyCount >= 2, { timeout: 6000 });

  // 9. Responsiveness sweep: Desktop, Tablet, Mobile
  for (const vp of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(150);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert(!hasOverflow, `Horizontal overflow on ${vp.name} (${vp.width}x${vp.height})`);
    const box = await page.locator('#board').boundingBox();
    assert(box && Math.abs(box.width - box.height) <= 2, `Board not square on ${vp.name}`);
  }

  // 10. Navigate back to Home (with confirm dialog because game is in progress)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.click('#btn-back-home');
  await page.waitForSelector('[data-confirm-ok]');
  await page.click('[data-confirm-ok]');
  await page.waitForURL(`${BASE_URL}/index.html`);
  assert((await page.locator('#board').count()) === 0, 'Returned to Home without playable #board');

  assert(consoleErrors.length === 0, `Console errors found: ${consoleErrors.join(' | ')}`);
  assert(pageErrors.length === 0, `Page errors found: ${pageErrors.join(' | ')}`);

  console.log('E2E PASS: All home, navigation, click, drag-and-drop, ghost, clock, pause, mate, undo/redo, flip, theme preview+persistence, AI worker, and responsive checks passed with 0 errors.');
} finally {
  if (browser) await browser.close();
  server.kill();
}

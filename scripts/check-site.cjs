const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createServer } = require('./server.cjs');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
require('./build.cjs');
const outputRoot = path.join(root, 'dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^(https?:|#|data:)/.test(match[1])) continue;
  assert.ok(fs.existsSync(path.join(root, match[1])), `Missing asset: ${match[1]}`);
}
const server = createServer(outputRoot, { guestbookDirectory: path.join(root, 'test-results', `browser-data-${randomUUID()}`) });
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || 'msedge' });
    fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Exercise graceful degradation without relying on external CDNs.
    await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort());
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.scrollY), 0, 'Page must not jump to a game after loading');
    for (const [width, height] of [[320, 667], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1180, 820], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(() => [...document.querySelectorAll('.container, .about123-card, .skill-card1234, .proj-card, .xp-card, canvas, .guestbook-form')].filter(element => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
      }).map(element => element.id || element.className));
      assert.deepEqual(overflow, [], `Content overflow at ${width}px`);
      assert.ok(await page.locator(".chara").evaluate(el => el.getBoundingClientRect().height >= innerHeight - 1), `Full-screen hero at ${width}px`);
      if ([390, 820, 1440].includes(width)) await page.screenshot({ path: path.join(root, 'test-results', `home-${width}.png`) });
    }
    assert.equal(await page.evaluate(() => document.activeElement.id), '');
    const decodedSounds = await page.evaluate(async () => {
      const context = new AudioContext();
      try {
        return await Promise.all(['sound/eat.wav', 'sound/game-over.wav'].map(async url => {
          const response = await fetch(url);
          const decoded = await context.decodeAudioData(await response.arrayBuffer());
          return decoded.length > 0;
        }));
      } finally { await context.close(); }
    });
    assert.deepEqual(decodedSounds, [true, true], 'Original game sounds must decode');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    assert.equal(await page.locator('.qa-loader').isVisible(), false);
    assert.deepEqual(await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
      return ids.filter((id, i) => ids.indexOf(id) !== i);
    }), []);
    await page.setViewportSize({ width: 390, height: 844 });
    const projectLayout = await page.locator('.proj-card').evaluateAll(cards => cards.every(card => {
      const image = card.querySelector('img').getBoundingClientRect();
      const details = card.querySelector('.proj-body').getBoundingClientRect();
      return details.top >= image.bottom - 1;
    }));
    assert.equal(projectLayout, true, 'Mobile project details must sit below images');
    await page.locator('.proj-grid').screenshot({ path: path.join(root, 'test-results', 'projects-mobile.png') });
    await page.locator('.hamburger').click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(root, 'test-results', 'menu-mobile.png') });
    assert.equal(await page.locator('.menu').evaluate(element => element.classList.contains('show')), true);
    await page.locator('.menu a[href="#about"]').click();
    assert.equal(await page.locator('.menu').evaluate(element => element.classList.contains('show')), false);
    await page.locator('#message-text').fill('Regression test <script>alert(1)</script>');
    await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/api/guestbook') && response.request().method() === 'POST'),
      page.locator('#guestbook-form .submit-btn').click()
    ]);
    await page.waitForFunction(() => document.getElementById('message-count').textContent === '1');
    assert.equal(await page.locator('#message-count').textContent(), '1');
    assert.equal(await page.locator('#messages script').count(), 0);
    const otherVisitor = await browser.newPage();
    await otherVisitor.route('**/*', route => route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort());
    await otherVisitor.goto(`http://127.0.0.1:${server.address().port}`);
    await otherVisitor.waitForFunction(() => document.getElementById('message-count').textContent === '1');
    assert.equal(await otherVisitor.locator('#messages .delete-btn').count(), 0, 'Other visitors cannot delete the author’s note');
    await otherVisitor.close();
    await page.locator('#guestbook').screenshot({ path: path.join(root, 'test-results', 'guestbook-mobile.png') });
    await page.locator('#messages .delete-btn').click();
    await page.waitForFunction(() => document.getElementById('message-count').textContent === '0');
    assert.equal(await page.locator('#message-count').textContent(), '0');
    // Failed delivery must leave the visitor's draft available to retry.
    const rejectPost = route => route.request().method() === 'POST'
      ? route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Please retry shortly.' }) })
      : route.continue();
    await page.route('**/api/guestbook', rejectPost);
    await page.locator('#message-text').fill('Keep my draft on failure');
    await page.locator('#guestbook-form .submit-btn').click();
    await page.waitForFunction(() => document.getElementById('guestbook-status').dataset.state === 'error');
    assert.equal(await page.locator('#message-text').inputValue(), 'Keep my draft on failure');
    await page.unroute('**/api/guestbook', rejectPost);
    await page.setViewportSize({ width: 1280, height: 900 });
    // Chrome Dino game — preserved component. Confirm it is present and sized.
    assert.equal(await page.locator('#myrGameCanvas').getAttribute('width'), '800');
    await page.locator('#myr-dino-game').screenshot({ path: path.join(root, 'test-results', 'dino-desktop.png') });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#myr-dino-game').screenshot({ path: path.join(root, 'test-results', 'dino-mobile.png') });
    assert.equal(await page.locator('.contact input[name="name"]').count(), 1);
    // Testing-expertise orbital: Performance is the active/centre specialisation by default.
    assert.equal(await page.locator('#xp-detail-performance').isVisible(), true);
    assert.ok(await page.locator('.xp-node[data-key="performance"].is-center').count() === 1, 'Performance node starts centred');
    // Opening and closing a project case-study modal.
    await page.locator('.proj-card[data-key="fit-track"]').click();
    assert.equal(await page.locator('#proj-modal').isVisible(), true);
    assert.equal(await page.locator('#proj-modal-title').textContent(), 'Fit-Track');
    await page.locator('.proj-modal-close').click();
    await page.waitForTimeout(450);
    assert.equal(await page.locator('#proj-modal').isVisible(), false);
    assert.deepEqual(errors, []);
    console.log('Passed: nine device sizes, no automatic scrolling, mobile navigation, shared guestbook across two visitors, owner-only deletion, Dino game preserved, expertise carousel, and CDN fallback.');
    if (process.env.CHECK_ONLINE === '1') {
      const online = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const onlineErrors = [];
      online.on('pageerror', error => onlineErrors.push(error.message));
      await online.goto(`http://127.0.0.1:${server.address().port}`, { waitUntil: 'networkidle', timeout: 60000 });
      await online.waitForTimeout(1500);
      assert.equal(await online.evaluate(() => window.scrollY), 0);
      assert.deepEqual(onlineErrors, []);
      await online.screenshot({ path: path.join(root, 'test-results', 'online-desktop.png') });
      console.log('Online libraries:', await online.evaluate(() => ({ chart: !!window.Highcharts, typing: !!window.TypeIt, animations: !!window.AOS })));
      await online.locator('#guestbook').screenshot({ path: path.join(root, 'test-results', 'guestbook-desktop.png') });
      await online.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

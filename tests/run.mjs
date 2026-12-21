import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { assemble } from '../scripts/assemble.mjs';

const executablePath =
  process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
const suites = {
  combat: 53,
  duels: 17,
  officers: 33,
  reach: 13,
  terrain: 40,
  siege: 73,
  tactics: 61,
  morale: 55,
};

// Each test gets a fresh origin and save. No requests may reach a live site.
async function openBattle(build, run) {
  const web = typeof build !== 'string';
  const html = web ? build['index.html'] : build;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(msg.text());
  });
  const url = 'https://chixia.test/game/';
  await page.route('**/*', (route) => {
    if (route.request().url() === url)
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    if (web && route.request().url().startsWith(url)) {
      const file = new URL(route.request().url()).pathname.slice(new URL(url).pathname.length);
      if (Object.hasOwn(build, file)) {
        const contentType = file.endsWith('.css') ? 'text/css' : 'text/javascript';
        return route.fulfill({ contentType, body: build[file] });
      }
      // Assets, plus the modules that the unbundled strict build imports.
      if (
        /^assets\/[a-z0-9.-]+$/.test(file) ||
        /^src\/(core|combat|render|state|audio|battle)\/[a-z0-9-]+\.js$/.test(file) ||
        file === 'node_modules/three/build/three.module.min.js'
      )
        return route.fulfill({
          path: file,
          contentType: file.endsWith('.js') ? 'text/javascript' : undefined,
        });
    }
    problems.push(route.request().url());
    return route.abort();
  });
  try {
    await page.goto(url);
    await page.click('#play');
    await page.locator('#houses button').nth(3).click();
    for (const id of ['chooseHero', 'chooseRank', 'launch']) await page.click('#' + id);
    await page.waitForFunction(
      () => document.getElementById('front').hidden || !document.getElementById('retry').hidden,
      null,
      { timeout: 90000 },
    );
    assert.equal(await page.locator('#front').isHidden(), true, 'Battle failed to load');
    await run(page);
    assert.deepEqual(problems, []);
  } catch (err) {
    if (problems.length) console.error(problems);
    throw err;
  } finally {
    await page.close();
  }
}

try {
  for (const [name, count] of Object.entries(suites)) {
    const test = readFileSync(new URL(name + '.js', import.meta.url), 'utf8');
    await openBattle(await assemble({ test }), async (page) => {
      const checks = await page.evaluate(() => window.runChecks());
      assert.equal(checks.length, count);
      console.log(name, checks.length, 'passed');
    });
  }
  async function verifyBattle(page) {
    await page.waitForFunction(
      () => document.getElementById('holdName').textContent.includes('外門'),
      null,
      { timeout: 90000 },
    );
    const stats = await page.evaluate(() => {
      const canvas = document.getElementById('view');
      return [canvas.width, canvas.height, canvas.getContext('webgl2').getError()];
    });
    assert.deepEqual(stats, [1920, 1080, 0]);
  }
  await openBattle(await assemble(), verifyBattle);
  console.log('Offline WebGL2 smoke test passed');
  await openBattle(await assemble({ web: true }), verifyBattle);
  console.log('Pages WebGL2 smoke test passed');
  // Bundling turns top-level let and const into var. Native modules keep them in
  // their temporal dead zone, so an out-of-order initialization throws here.
  await openBattle(await assemble({ strict: true }), verifyBattle);
  console.log('Native module WebGL2 smoke test passed');
} finally {
  await browser.close();
}

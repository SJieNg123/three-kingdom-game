import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { assemble } from '../scripts/assemble.mjs';

const executablePath =
  process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
const suites = { terrain: 40, siege: 73, tactics: 61, morale: 55 };

// Each test gets a fresh origin and save. No requests may reach a live site.
async function openBattle(html, run) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  const url = 'https://chixia.test/game';
  await page.route('**/*', (route) => {
    if (route.request().url() === url)
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    problems.push(route.request().url());
    return route.abort();
  });
  try {
    await page.goto(url);
    await page.click('#play');
    await page.locator('#houses button').nth(3).click();
    for (const id of ['chooseHero', 'chooseRank', 'launch']) await page.click('#' + id);
    await page.waitForFunction(() => document.getElementById('front').hidden, null, {
      timeout: 90000,
    });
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
  // Exercise the actual release HTML separately, without simulation hooks.
  await openBattle(await assemble(), async (page) => {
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
    console.log('Offline WebGL2 smoke test passed');
  });
} finally {
  await browser.close();
}

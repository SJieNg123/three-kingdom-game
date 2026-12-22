// Walks through the battle's pause and result screens and records what the
// player would see after each step, like tests/menu.mjs does for the menu. The
// battle is set up by the hooks in tests/results.js; the record must match
// tests/results.json.

// A fixed random sequence, so forged weapons and found horses are the same each run.
export function seedRandom() {
  let s = 20261222;
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Text of every visible element with an id on the result screen, which visible
// buttons are disabled, and which element has focus.
function look(label) {
  const root = document.getElementById('overlay');
  const shown = (e) => !e.closest('[hidden]') && e.checkVisibility();
  const words = (node) => (node.innerText ?? node.textContent).replace(/\s+/g, ' ').trim();
  const items = {};
  for (const e of root.querySelectorAll('[id]')) {
    if (!shown(e)) continue;
    items[e.id] = e.children.length > 12 ? '' : words(e).slice(0, 160);
  }
  for (const id of ['unlock201']) {
    const e = document.getElementById(id);
    if (shown(e))
      for (const k of [e, ...e.querySelectorAll('[id]')]) items[k.id] = words(k).slice(0, 160);
  }
  const disabled = [...root.querySelectorAll('button:disabled')].filter(shown).map(words);
  const a = document.activeElement;
  return {
    label,
    shown: shown(root),
    inert: root.inert,
    items,
    disabled,
    focus: a && a !== document.body ? a.id || words(a).slice(0, 40) : '',
  };
}

export async function results(page) {
  const record = [];
  const snap = async (label) => record.push(await page.evaluate(look, label));
  const click = async (selector) => {
    await page.locator(selector).click();
    await page.waitForTimeout(50);
  };
  // The test page keeps the battle HUD hidden, so press the pause button directly.
  await page.evaluate(() => document.getElementById('pause').click());
  await snap('paused');
  await click('#resume');
  await snap('resumed');
  await page.evaluate(() => window.results.victory());
  await page.waitForTimeout(50);
  await snap('relic found');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(50);
  await snap('loot');
  await click('#skip19');
  await snap('loot shown at once');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(50);
  await snap('victory report');
  await click('#see19');
  await snap('loot again');
  await click('#appraiseLoot21');
  await snap('horses');
  await click('#return21');
  await snap('back from horses');
  await click('#earned21');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(50);
  await snap('horses closed by key');
  await page.evaluate(() => window.results.defeat());
  await page.waitForTimeout(50);
  await snap('defeat');
  await click('#quality');
  await snap('lower quality');
  await click('#mainMenu');
  await snap('back to the menu');
  return record;
}

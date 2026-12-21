// Walks through every menu screen and records what the player would see after
// each step: the current screen and the text and pressed state of its elements.
// The walk must give the same record before and after a change to the menu code,
// so behavior that the menu shows is pinned down in tests/menu.json.

// Text and pressed state of every visible element with an id on the menu.
function look(label) {
  const front = document.getElementById('front');
  const shown = (e) => !e.closest('[hidden]') && e.checkVisibility();
  const items = {};
  for (const e of front.querySelectorAll('[id]')) {
    if (!shown(e)) continue;
    const text = e.children.length > 8 ? '' : e.textContent.replace(/\s+/g, ' ').trim();
    const pressed = [...e.querySelectorAll('[aria-pressed="true"]')]
      .filter(shown)
      .map((b) => b.textContent.replace(/\s+/g, ' ').trim());
    items[e.id] = [text.slice(0, 120), pressed.join('|')].filter(Boolean).join(' / ');
  }
  return { label, page: front.dataset.page, hero: front.dataset.hero, items };
}

export async function walk(page) {
  const record = [];
  const snap = async (label) => record.push(await page.evaluate(look, label));
  const click = async (selector) => {
    await page.locator(selector).click();
    await page.waitForTimeout(50);
  };
  const key = async (code) => {
    await page.keyboard.press(code);
    await page.waitForTimeout(50);
  };
  await snap('home');
  await click('#options');
  await key('ArrowRight');
  await key('ArrowDown');
  await snap('settings');
  await click('#back');
  await key('KeyM');
  await snap('music off');
  await click('#play');
  await key('ArrowDown');
  await snap('houses');
  await click('#houses button >> nth=1');
  await click('#heroNext');
  await snap('second Shu officer');
  await click('#open18');
  await snap('school');
  await click('#armTab19');
  await snap('armory');
  await click('#sort19');
  await snap('armory by quality');
  await click('#shopTab20');
  await snap('smith');
  await click('#back20');
  await click('#tab21');
  await snap('stable');
  await click('#back21');
  await snap('back from stable');
  await click('#deploy18');
  await key('ArrowRight');
  await snap('second mission');
  await click('#chooseRank');
  await key('ArrowDown');
  await snap('difficulty');
  await click('#pickAgain');
  await click('#return');
  await click('#heroBack');
  await click('#heroBack');
  await snap('home again');
  await page.reload();
  await snap('after reload');
  await click('#play');
  await click('#chooseHero');
  await click('#open18');
  await snap('school after reload');
  return record;
}

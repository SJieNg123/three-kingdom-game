// Walks through every menu screen and records what the player would see after
// each step: the current screen and the text and pressed state of its elements.
// The walk must give the same record before and after a change to the menu code,
// so behavior that the menu shows is pinned down in tests/menu.json.

// Text and pressed state of every visible element with an id on the menu, and
// which visible buttons are disabled.
function look(label) {
  const front = document.getElementById('front');
  const shown = (e) => !e.closest('[hidden]') && e.checkVisibility();
  const items = {};
  // innerText follows the layout, so markup-only whitespace does not count. SVG
  // elements have no innerText.
  const words = (node) => (node.innerText ?? node.textContent).replace(/\s+/g, ' ').trim();
  for (const e of front.querySelectorAll('[id]')) {
    if (!shown(e)) continue;
    const text = e.children.length > 8 ? '' : words(e);
    const pressed = [...e.querySelectorAll('[aria-pressed="true"]')].filter(shown).map(words);
    items[e.id] = [text.slice(0, 120), pressed.join('|')].filter(Boolean).join(' / ');
  }
  const disabled = [...front.querySelectorAll('button:disabled')]
    .filter(shown)
    .map((b) => b.id || b.getAttribute('aria-label') || words(b));
  return { label, page: front.dataset.page, hero: front.dataset.hero, items, disabled };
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
  for (let i = 0; i < 5; i++) await key('ArrowRight');
  await click('[aria-label="降低畫面亮度"]');
  await click('[aria-label="降低畫面亮度"]');
  await snap('settings at the limits');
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
  // Export the save, give Zhang Liao grades on the first two missions, and load it.
  const save = await page.evaluate(async () => {
    let blob;
    const { createObjectURL } = URL;
    const { click } = HTMLAnchorElement.prototype;
    URL.createObjectURL = (b) => ((blob = b), 'about:blank');
    HTMLAnchorElement.prototype.click = () => {};
    document.getElementById('write18').click();
    URL.createObjectURL = createObjectURL;
    HTMLAnchorElement.prototype.click = click;
    return JSON.parse(await blob.text());
  });
  Object.assign(save.heroes[3].stages[1], { medal: 3, time: 300 });
  Object.assign(save.heroes[3].stages[5], { medal: 2, time: 400 });
  await page.evaluate(
    (text) => localStorage.setItem('chixia.growth.7', text),
    JSON.stringify(save),
  );
  await page.reload();
  await click('#play');
  await click('#chooseHero');
  await click('#chooseHero');
  await snap('missions with grades');
  return record;
}

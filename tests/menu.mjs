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
  await click('#marks20 button >> nth=2');
  await snap('forge mark');
  await click('#apply20');
  await snap('forge receipt');
  await click('#accept20');
  await snap('forged');
  await click('#apply20');
  await click('#accept20');
  await snap('tempered');
  await key('ArrowRight');
  await snap('salvage tab');
  await click('#back20');
  await click('#tab21');
  await snap('stable');
  await click('#guide21');
  await snap('stable guide');
  await key('Escape');
  await key('ArrowDown');
  await snap('second horse');
  await click('#keep21');
  await click('#let21');
  await snap('release dialog');
  await click('#cancel21');
  await click('#equip21');
  await snap('second horse leads');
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
  // A full armory: 32 weapons of every grade, two of them waiting for space.
  const gear = Array.from({ length: 32 }, (_, k) => {
    const id = k + 1,
      tier = id % 5;
    return {
      id,
      hero: 3,
      tier,
      bonus: 1 + (id % 5),
      temper: id % 3,
      mods: Array.from({ length: tier }, (_, m) => (id + m * 3) % 8),
      power: tier === 4 ? 3 : null,
      locked: id % 7 === 0,
      fresh: id > 29,
    };
  });
  Object.assign(save.heroes[3], { gear, serial: 40, equip: 2 });
  // A new horse from a battle, which the stable opens on and marks as seen.
  save.stable.serial = 4;
  save.stable.horses.push({ id: 4, seed: 123456789, xp: 600, lock: false, fresh: true });
  await page.evaluate(
    (text) => localStorage.setItem('chixia.growth.7', text),
    JSON.stringify(save),
  );
  await page.reload();
  await click('#play');
  await click('#chooseHero');
  await click('#chooseHero');
  await snap('missions with grades');
  await click('#go21');
  await snap('new horse');
  await key('ArrowUp');
  await snap('new horse seen');
  await key('ArrowDown');
  await click('#let21');
  await click('#yes21');
  await snap('new horse released');
  await click('#back21');
  await click('#return');
  await click('#open18');
  await click('#armTab19');
  await snap('full armory');
  await click('#sort19');
  await click('#list19 button >> nth=4');
  await snap('weapon picked');
  await click('#lock19');
  await click('#equip19');
  await snap('weapon equipped');
  await click('#list19 button >> nth=6');
  await click('#scrap19');
  await snap('scrap in the smithy');
  await click('#back20');
  await snap('back in the armory');
  await click('#talents18');
  await click('.path18 >> nth=0 >> button >> nth=0');
  await snap('talent learned');
  await click('.path18 >> nth=0 >> button >> nth=2');
  await snap('talent out of order');
  await click('#clear18');
  await snap('talents returned');
  await click('#ledger18');
  await snap('battle record');
  // Import a save file: a broken one is refused, a valid one replaces the save.
  const file = (text) => ({
    name: 'save.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  // Reading the file is asynchronous, so wait for the dialog.
  const dialog = () => page.waitForSelector('#confirm18:not([hidden])');
  await page.setInputFiles('#file18', file('{"broken":'));
  await dialog();
  await snap('import refused');
  await click('#cancel18');
  save.stock.iron = 345;
  await page.setInputFiles('#file18', file(JSON.stringify(save)));
  await dialog();
  await snap('import preview');
  await click('#accept18');
  await snap('imported');
  return record;
}

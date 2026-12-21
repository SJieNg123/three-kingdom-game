// Only the confirmation handler changes inventory. The preview and final
// validation both resolve the selected serial against the current hero.
import {
  audio,
  badge18,
  book18,
  bus,
  card19,
  effects19,
  el,
  held19,
  isRelic,
  local18,
  music,
  openVault19,
  owned201,
  portraits,
  recipes20,
  salvage20,
  save18,
  scroll18,
  settings,
  settle18,
  steps20,
  string,
  tint19,
  total20,
  weaponLabel19,
} from './index.js';
import { changed, ui } from '../state/menu.js';

const jobs20 = ['鍛造', '強化', '分解'];
// The smithy's job (forge, temper or salvage), the weapon or grade picked, the
// chosen marks, and the open confirmation: ticket20 records what was confirmed,
// receipt20 what the dialog shows.
// shopOpen20 shows the smithy over the school screen.
let shopOpen20 = false,
  job20 = 0,
  serial20 = 0,
  grade20 = 1,
  marks20 = [0],
  ticket20 = null,
  receipt20 = null,
  note20 = '';
const stock20 = () => book18.heroes[ui.chosen];
const marksLabel20 = (w) => w.mods.map((n) => effects19[n][0]).join('、') || '無詞條';
const tag20 = (w) => weaponLabel19(w, ui.chosen) + (w.id && !isRelic(w) ? '　#' + w.id : '');
function preview20() {
  const h = stock20(),
    m = book18.stock;
  let w = owned201(h).find((q) => q.id === serial20),
    fee = [0, 0],
    reason = '';
  if (job20 === 0) {
    w = {
      id: h.serial + 1,
      hero: ui.chosen,
      tier: grade20,
      bonus: grade20 + 2,
      temper: 0,
      mods: marks20.slice(),
      power: null,
      locked: false,
      fresh: true,
    };
    fee = recipes20[grade20 - 1];
    if (h.gear.length >= 30) reason = '武器庫已滿，請先分解多餘武器。';
    else if (w.mods.length !== grade20)
      reason = '尚需選擇 ' + (grade20 - w.mods.length) + ' 項詞條。';
  } else if (!w) reason = '尚無可用武器。先鍛造一把，或手動出戰取得武器匣。';
  else if (job20 === 1) {
    fee = steps20[w.temper] || [0, 0];
    if (h.gear.indexOf(w) >= 30) reason = '這把武器尚待入庫，請先分解多餘武器。';
    else if (w.temper >= 5) reason = '已達最高強化階級。';
  } else {
    if (isRelic(w)) return { w, fee, reason: '秘武為永久收藏，無法分解。' };
    fee = salvage20(w);
    if (w.locked) reason = '這把武器已鎖定，請先在武器庫解除鎖定。';
    else if (w.id === h.equip) reason = '這把武器正在使用，請先裝備其他武器。';
    else if (m.iron + fee[0] > 999999999 || m.coal + fee[1] > 999999999)
      reason = '材料已滿，請先消耗一些材料。';
  }
  if (!reason && job20 !== 2 && (m.iron < fee[0] || m.coal < fee[1]))
    reason = '材料不足。手動出戰或分解多餘武器可獲得材料。';
  return { w, fee, reason };
}
function openShop20(mode, id) {
  const h = stock20();
  grade20 = 1;
  marks20 = [0];
  serial20 = id || h.gear[30]?.id || h.equip || h.gear.at(-1)?.id || 0;
  shopOpen20 = true;
  switch20(mode);
  el('tabs20').children[job20].focus({ preventScroll: true });
}
function closeShop20() {
  shopOpen20 = false;
  openVault19(serial20 || undefined);
  el('list19').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
}
function switch20(mode) {
  job20 = mode;
  if (mode) {
    const h = stock20();
    if (!owned201(h).some((w) => w.id === serial20))
      serial20 = h.gear[30]?.id || h.equip || h.gear.at(-1)?.id || h.relic?.id || 0;
  }
  render20();
  el('stock20').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
}
// The smithy tab opens on forging, with the equipped weapon picked.
const openSmith20 = () => openShop20(0, stock20().equip);
function render20(note = '') {
  note20 = note;
  changed();
}
// What the smithy shows: the officer, the materials, the job and its preview.
function forge20() {
  return {
    h: stock20(),
    m: book18.stock,
    job: job20,
    serial: serial20,
    grade: grade20,
    marks: marks20,
    receipt: receipt20,
    note: note20,
    ...preview20(),
  };
}
function pickStock20(q) {
  if (job20 === 0) {
    grade20 = q.tier;
    marks20 = marks20.slice(0, grade20);
  } else serial20 = q.id;
  render20();
  el('stock20').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
}
// Picking a fifth mark of four replaces the earliest one; picking it again drops it.
function mark20(n) {
  const i = marks20.indexOf(n);
  if (i !== -1) marks20.splice(i, 1);
  else {
    if (marks20.length === grade20) marks20.shift();
    marks20.push(n);
  }
  render20();
  el('marks20').children[n].focus({ preventScroll: true });
}
function dismiss20() {
  ticket20 = receipt20 = null;
  changed();
  el('apply20').focus({ preventScroll: true });
}
function apply20() {
  const { w, fee, reason } = preview20();
  if (reason || ticket20) return;
  ticket20 = JSON.stringify([ui.chosen, job20, w, fee, book18.stock]);
  const pay = job20 === 2 ? 1 : -1;
  receipt20 = {
    job: job20,
    w,
    fee,
    left: [book18.stock.iron + pay * fee[0], book18.stock.coal + pay * fee[1]],
  };
  changed();
  el('cancel20').focus();
}
function accept20() {
  if (!ticket20) return;
  const { w, fee, reason } = preview20(),
    h = stock20(),
    m = book18.stock;
  const valid = !reason && ticket20 === JSON.stringify([ui.chosen, job20, w, fee, m]);
  dismiss20();
  if (!valid) {
    render20('武器或材料已變更，請重新確認。');
    return;
  }
  const pay = job20 === 2 ? 1 : -1;
  m.iron += pay * fee[0];
  m.coal += pay * fee[1];
  let msg;
  if (job20 === 0) {
    h.serial = w.id;
    h.gear.push(w);
    serial20 = w.id;
    msg = '鍛造成功　' + tag20(w) + '　返回武器庫即可裝備。';
    job20 = 1;
  } else if (job20 === 1) {
    w.temper++;
    w.fresh = false;
    msg = '強化成功　' + tag20(w) + '　攻擊 +' + total20(w) + '%';
  } else {
    const i = h.gear.indexOf(w);
    h.gear.splice(i, 1);
    serial20 = (h.gear[30] || h.gear[i] || h.gear.at(-1) || h.relic)?.id || 0;
    msg = '已分解 ' + tag20(w) + '　玄鐵 +' + fee[0] + '　赤炭 +' + fee[1];
  }
  save18();
  badge18();
  render20(msg + (local18 ? '' : '　離開前請匯出存檔。'));
  el('stock20').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  el('blade20').animate(
    [
      { filter: 'brightness(3)', transform: 'scale(.95)' },
      { filter: 'brightness(1)', transform: 'none' },
    ],
    { duration: 460 },
  );
  strike20();
  el('back20').focus({ preventScroll: true });
}
function keys20(e, k, dir) {
  if (k === 'Escape') {
    e.preventDefault();
    ticket20 ? dismiss20() : closeShop20();
    return;
  }
  if (ticket20 && k === 'Tab') {
    e.preventDefault();
    (document.activeElement === el('cancel20') ? el('accept20') : el('cancel20')).focus();
    return;
  }
  if (ticket20) return;
  if (dir) {
    e.preventDefault();
    switch20((job20 + dir + 3) % 3);
    el('tabs20').children[job20].focus();
    return;
  }
  if (k === 'ArrowUp' || k === 'ArrowDown') {
    e.preventDefault();
    const list = [...el('stock20').querySelectorAll('button')],
      i = list.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    list[(i + (k === 'ArrowUp' ? -1 : 1) + list.length) % list.length]?.click();
    el('stock20').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  } else if (k === 'KeyM') music();
}

function strike20() {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let n = 0; n < 26; n++) {
      const spark = document.createElement('i'),
        a = Math.random() * Math.PI,
        r = 70 + Math.random() * 260;
      spark.className = 'spark20';
      el('shop20').append(spark);
      spark.animate(
        [
          { opacity: 1 },
          {
            opacity: 0,
            transform: 'translate(' + Math.cos(a) * r + 'px,' + -Math.sin(a) * r + 'px) scale(.2)',
          },
        ],
        { duration: 300 + Math.random() * 600, easing: 'ease-out' },
      ).onfinish = () => spark.remove();
    }
  }
  if (audio && settings.music) {
    for (let [hz, len] of [
      [206, 0.16],
      [779, 0.54],
      [1746, 0.74],
      [3136, 0.44],
      [5200, 0.21],
    ]) {
      const o = audio.createOscillator(),
        v = audio.createGain(),
        t = audio.currentTime;
      o.frequency.value = hz;
      v.gain.setValueAtTime(0.15, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(v);
      v.connect(bus);
      o.start(t);
      o.stop(t + len + 0.02);
    }
    string(audio.currentTime + 0.12, 81, 0.77, 0.12);
  }
}
function showDrops19(items, i) {
  el('loot19').hidden = true;
  el('drops19').hidden = !items.length;
  if (!items.length) return;
  let h = book18.heroes[i];
  el('chestNote19').textContent =
    portraits[i][0] +
    '　・　玄鐵 ' +
    book18.stock.iron +
    '　赤炭 ' +
    book18.stock.coal +
    '　・　共 ' +
    items.length +
    ' 匣　・　' +
    (h.gear.length > 30
      ? '武器庫已滿，請前往整理'
      : local18
        ? '已存入武器庫'
        : '已入庫，離開前請匯出存檔');
  el('boxes19').innerHTML = items
    .map(
      ({ item, source }, k) =>
        '<button style="--metal:' +
        tint19(item) +
        ';--delay:' +
        k * 0.35 +
        's">' +
        card19(item, i, source) +
        '</button>',
    )
    .join('');
  el('boxes19')
    .querySelectorAll('button')
    .forEach((b, k) => (b.onclick = () => window.campaign.inspect(items[k].item.id)));
  el('see19').textContent = '本戰戰利品　× ' + items.length + '　查看鑑定';
  el('see19').onclick = () => {
    el('loot19').hidden = false;
    el('close19').focus();
  };
  el('skip19').onclick = () => el('boxes19').classList.add('instant19');
  el('close19').onclick = () => {
    el('loot19').hidden = true;
    el('see19').focus();
  };
  el('vault19').onclick = () => window.campaign.inspect(items[0].item.id);
  el('boxes19').classList.remove('instant19');
  el('loot19').hidden = false;
  el('skip19').focus();
}
window.career18 = {
  label: weaponLabel19,
  traits: (w) => w.mods.map((i) => effects19[i][0]).join('・'),
  weapon: (i) => {
    let w = held19(book18.heroes[i]);
    return { ...w, bonus: total20(w), mods: w.mods.slice() };
  },
  full: (i) => book18.heroes[i].gear.length > 30,
  show: showDrops19,
  load: (i) => book18.heroes[i].tree.slice(),
  settle: settle18,
  names: (i, tree) => scroll18(i).flatMap((row, k) => row.slice(0, tree[k]).map((x) => x[0])),
};

export {
  accept20,
  apply20,
  closeShop20,
  dismiss20,
  forge20,
  jobs20,
  keys20,
  mark20,
  marksLabel20,
  openShop20,
  openSmith20,
  pickStock20,
  shopOpen20,
  switch20,
  tag20,
};

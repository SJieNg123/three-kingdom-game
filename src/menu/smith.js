// Only the confirmation handler changes inventory. The preview and final
// validation both resolve the selected serial against the current hero.
import {
  artwork19,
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
  renderVault19,
  salvage20,
  save18,
  scroll18,
  settings,
  settle18,
  steps20,
  string,
  talent201,
  tiers19,
  tint19,
  total20,
  weaponArt201,
  weaponLabel19,
} from './index.js';
import { ui } from '../state/menu.js';

const shop20 = el('shop20'),
  smith20 = el('smith20'),
  tabs20 = [...el('tabs20').children];
let job20 = 0,
  serial20 = 0,
  grade20 = 1,
  marks20 = [0],
  ticket20 = null;
const stock20 = () => book18.heroes[ui.chosen];
const cash20 = ([a, b], short = false) =>
  [a, b]
    .map(
      (n, k) =>
        '<span class="' +
        (short && n > [book18.stock.iron, book18.stock.coal][k] ? 'short20' : '') +
        '"><svg aria-hidden="true"><use href="#' +
        (k ? 'coal20' : 'iron20') +
        '"/></svg>' +
        (k ? '赤炭' : '玄鐵') +
        ' <b>' +
        n +
        '</b></span>',
    )
    .join('');
const marksLabel20 = (w) => w.mods.map((n) => effects19[n][0]).join('、') || '無詞條';
const tag20 = (w) => weaponLabel19(w, ui.chosen) + (w.id && !isRelic(w) ? '　#' + w.id : '');
const benefit20 = (w) =>
  w.tier >= 4 ? '<div class="special20">' + talent201(w, ui.chosen) + '</div>' : '';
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
  shop20.hidden = false;
  el('folio18').inert = true;
  el('owner20').textContent = portraits[ui.chosen][0];
  switch20(mode);
  tabs20[job20].focus({ preventScroll: true });
}
function closeShop20() {
  shop20.hidden = true;
  el('folio18').inert = false;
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
tabs20.forEach((b, i) => (b.onclick = () => switch20(i)));
el('shopTab20').onclick = () => openShop20(0, stock20().equip);
el('back20').onclick = closeShop20;
function render20(note = '') {
  const h = stock20(),
    m = book18.stock,
    creating = job20 === 0,
    breaking = job20 === 2;
  const { w, fee, reason } = preview20();
  const menu = el('stock20'),
    y = menu.scrollTop,
    blade = el('blade20'),
    plan = el('plan20');
  tabs20.forEach((b, i) => b.setAttribute('aria-pressed', i === job20));
  el('purse20').innerHTML = cash20([m.iron, m.coal]);
  el('listTitle20').textContent = creating ? '鍛造圖譜' : '武器庫　' + h.gear.length + ' / 30';
  const pool = creating
    ? [1, 2, 3].map((tier) => ({ tier, id: -1, bonus: tier + 2, temper: 0 }))
    : [...(h.relic ? [h.relic] : []), ...h.gear.slice().reverse()];
  menu.replaceChildren();
  for (let q of pool) {
    const b = document.createElement('button'),
      wait = h.gear.indexOf(q) >= 30;
    b.style.setProperty('--metal', tint19(q));
    b.setAttribute('aria-pressed', creating ? grade20 === q.tier : serial20 === q.id);
    const detail = creating
      ? q.tier + ' 項詞條'
      : (q.id === h.equip ? '裝備中' : wait ? '待整理' : isRelic(q) ? '永久收藏' : '#' + q.id) +
        (q.locked ? '　鎖' : '');
    b.innerHTML =
      '<i>' +
      tiers19[q.tier] +
      '</i><div><b>' +
      weaponLabel19(q, ui.chosen) +
      '</b><small>攻擊 +' +
      total20(q) +
      '%　' +
      detail +
      '</small></div>';
    b.onclick = () => {
      if (creating) {
        grade20 = q.tier;
        marks20 = marks20.slice(0, grade20);
      } else serial20 = q.id;
      render20();
      menu.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    };
    menu.append(b);
  }
  menu.scrollTop = y;
  if (!pool.length) menu.innerHTML = '<p>尚無收藏武器</p>';
  if (creating)
    menu.insertAdjacentHTML('beforeend', '<p>打造後存入武器庫。<br>神兵可從戰場武器匣取得。</p>');
  el('apply20').disabled = !!reason;
  el('apply20').textContent = ['開爐鍛造', '強化一階', '分解回收'][job20];
  el('fee20').innerHTML = w
    ? '<b>' + (breaking ? '回收材料' : '消耗材料') + '</b>' + cash20(fee, !breaking)
    : '';
  el('notice20').textContent =
    note ||
    reason ||
    [
      '材料全軍共用，鍛造的武器僅限' + portraits[ui.chosen][0] + '使用。',
      '每階攻擊加成提高 1 個百分點，保留全部詞條與神兵技。',
      '分解會移除武器，並額外回收一半強化材料。',
    ][job20];
  el('notice20').className = note ? 'success20' : reason ? 'warn20' : '';
  if (!w) {
    blade.innerHTML = '';
    plan.innerHTML = '<div class="empty20">初始武器為常備兵器，無法強化或分解。</div>';
    return;
  }
  let stat = '攻擊 +' + total20(w) + '%';
  if (job20 === 1 && w.temper < 5) stat += '　 →　+' + (total20(w) + 1) + '%';
  blade.style.setProperty('--metal', tint19(w));
  blade.innerHTML =
    (isRelic(w) ? weaponArt201(ui.chosen) : artwork19(ui.chosen)) +
    '<div><small>' +
    tiers19[w.tier] +
    (creating
      ? '　・　鍛造預覽'
      : isRelic(w)
        ? '　・　永久收藏'
        : '　・　#' + w.id + (w.id === h.equip ? '　裝備中' : '')) +
    '</small><strong>' +
    weaponLabel19(w, ui.chosen) +
    '</strong><b>' +
    stat +
    '</b></div>';
  if (creating) {
    plan.innerHTML =
      '<h4>自選詞條　' +
      marks20.length +
      ' / ' +
      grade20 +
      ' <small>再點取消，選滿後可替換最早一項</small></h4><div id="marks20"></div>';
    effects19.forEach(([name, effect], n) => {
      const b = document.createElement('button');
      b.setAttribute('aria-pressed', marks20.includes(n));
      b.innerHTML = '<b>' + name + '</b><span>' + effect + '</span>';
      b.onclick = () => {
        const i = marks20.indexOf(n);
        if (i !== -1) marks20.splice(i, 1);
        else {
          if (marks20.length === grade20) marks20.shift();
          marks20.push(n);
        }
        render20();
        el('marks20').children[n].focus({ preventScroll: true });
      };
      el('marks20').append(b);
    });
  } else {
    plan.innerHTML =
      '<h4>強化階級　' +
      w.temper +
      ' / 5 <span class="gems20">' +
      Array.from(
        { length: 5 },
        (_, i) =>
          '<i class="' +
          (i < w.temper ? 'lit' : i === w.temper && !breaking ? 'next' : '') +
          '"></i>',
      ).join('') +
      '</span></h4><div class="traits20">' +
      (w.mods
        .map((n) => '<div><b>' + effects19[n][0] + '</b>' + effects19[n][1] + '</div>')
        .join('') || '無附加詞條') +
      '</div>' +
      benefit20(w);
  }
}
function dismiss20() {
  ticket20 = null;
  el('confirm20').hidden = true;
  smith20.inert = false;
  el('apply20').focus({ preventScroll: true });
}
el('cancel20').onclick = dismiss20;
el('apply20').onclick = () => {
  const { w, fee, reason } = preview20();
  if (reason || ticket20) return;
  ticket20 = JSON.stringify([ui.chosen, job20, w, fee, book18.stock]);
  const pay = job20 === 2 ? 1 : -1;
  el('title20').textContent = ['開爐鍛造', '強化一階', '分解武器'][job20];
  el('summary20').innerHTML =
    '<strong>' +
    tag20(w) +
    '</strong><p>攻擊 +' +
    total20(w) +
    '%' +
    (job20 === 1 ? ' → +' + (total20(w) + 1) + '%' : '') +
    '　・　' +
    marksLabel20(w) +
    '</p><div>' +
    (job20 === 2 ? '回收' : '消耗') +
    cash20(fee) +
    '</div><div>剩餘' +
    cash20([book18.stock.iron + pay * fee[0], book18.stock.coal + pay * fee[1]]) +
    '</div><p>' +
    (job20 === 2
      ? '分解後武器將永久消失。'
      : job20 === 0
        ? '新武器將存入' + portraits[ui.chosen][0] + '的武器庫。'
        : '強化必定成功，保留現有詞條。') +
    '</p>';
  el('accept20').textContent = '確認' + tabs20[job20].textContent;
  smith20.inert = true;
  el('confirm20').hidden = false;
  el('cancel20').focus();
};
el('accept20').onclick = () => {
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
};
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
    tabs20[job20].focus();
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
      shop20.append(spark);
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
el('armTab19').onclick = () => openVault19();
el('quick19').onclick = () => openVault19();
el('sort19').onclick = () => {
  ui.quality19 = !ui.quality19;
  el('sort19').textContent = ui.quality19 ? '依品質排列 ⇅' : '依取得順序 ⇅';
  el('list19').scrollTop = 0;
  renderVault19();
};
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

export { keys20, marksLabel20, openShop20 };

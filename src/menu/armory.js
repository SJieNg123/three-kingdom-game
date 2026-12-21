import { ui } from '../state/menu.js';
import {
  badge18,
  book18,
  collection201,
  effects19,
  el,
  held19,
  initial19,
  isRelic,
  openShop20,
  owned201,
  render18,
  save18,
  schoolOf,
  show,
  tab18,
  talent201,
  tiers19,
  tint19,
  total20,
  weaponArt201,
  weaponLabel19,
} from './index.js';

let item19 = 0;
function artwork19(i) {
  if (i >= 5)
    return (
      '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="4">' +
      (i === 7
        ? '<path d="M18 98Q9 67 56 63Q65 17 102 20L18 98ZM24 25 92 95M91 79L94 97 78 93"/><path stroke-width="7" d="M43 65Q56 63 60 50"/>'
        : '<path d="M13 107 75 45M63 47 74 58M61 49Q22 31 23 57" />' +
          (i === 5
            ? '<path fill="currentColor" d="M70 50 82 25 111 9 96 37Z"/>'
            : '<path stroke-width="8" d="M71 49C65 28 93 47 87 29S102 26 109 7"/>')) +
      '</svg>'
    );

  i = schoolOf(i);
  let pole =
    '<path d="M19 96 76 39" stroke="#c18d48" stroke-width="6"/><path d="M19 96 76 39" stroke="#532a22" stroke-width="3"/><path d="M29 82l6 6m-12 1 6 6m25-38 7 7m-4-11 8 8" stroke="#ffe3a3" stroke-width="3"/><path fill="#b42c18" d="M63 52Q27 43 18 65Q36 50 46 63Z"/>';
  let art =
    i === 2
      ? Array.from(
          { length: 9 },
          (_, j) =>
            '<g transform="rotate(' +
            (j - 4) * 13 +
            ' 60 87)"><path d="M60 89 Q38 45 60 ' +
            (7 + Math.abs(4 - j) * 3) +
            ' Q82 46 60 89" fill="currentColor" stroke="#806137"/><path d="M60 85V23L52 45" stroke="#ad864b" fill="none"/></g>',
        ).join('') +
        '<path d="M58 112 54 76 43 67Q60 70 77 67L66 76 62 112Z" fill="#d39c50"/><circle cx="60" cy="77" r="5" fill="#156a60"/>'
      : pole +
        (i === 1
          ? '<path fill="currentColor" d="M58 47Q80 1 111 8Q95 17 93 40L79 42 66 56Z"/><path fill="#a36923" d="M58 47Q78 14 106 10L76 30 69 45 83 33 78 42 65 55Z"/>'
          : '<path d="M64 49 81 23 109 6 92 34 66 52Z M64 40Q34 38 71 10Q51 19 36 39L57 47Z M76 47Q77 82 105 44Q98 66 76 79L68 58Z" fill="currentColor"/><path d="M66 49 101 14" stroke="#bd8943" stroke-width="2"/>') +
        '<path fill="#dcb474" d="M56 42 72 58 61 60 54 53Z"/>';
  return '<svg viewBox="0 0 120 120" aria-hidden="true">' + art + '</svg>';
}
function gradeLabel19(w) {
  return tiers19[w.tier] || '初始';
}
function card19(w, i, title) {
  return (
    '<header>' +
    title +
    '</header><div class="art19">' +
    (isRelic(w) ? weaponArt201(i) : artwork19(i)) +
    '</div><strong>' +
    weaponLabel19(w, i) +
    '</strong><div class="grade19">' +
    gradeLabel19(w) +
    '　攻擊 +' +
    total20(w) +
    '%</div><div class="mods19">' +
    (w.mods.length
      ? w.mods
          .map((n) => '<div><b>' + effects19[n][0] + '</b> ' + effects19[n][1] + '</div>')
          .join('')
      : '<div>無附加詞條</div>') +
    '</div>' +
    (w.tier >= 4 ? '<div class="unique19">' + talent201(w, i) + '</div>' : '')
  );
}
function inspect19(elm, w, title) {
  elm.style.setProperty('--metal', tint19(w));
  elm.innerHTML = card19(w, ui.chosen, title);
}
function openVault19(id) {
  show('school18');
  tab18(false);
  render18();
  el('tree18').hidden = true;
  el('arm19').hidden = false;
  el('talents18').setAttribute('aria-pressed', false);
  el('armTab19').setAttribute('aria-pressed', true);
  let h = book18.heroes[ui.chosen];
  item19 = id ?? (h.gear[30] || h.gear.find((w) => w.fresh) || held19(h)).id;
  ui.lastOfficer19 = ui.chosen;
  renderVault19();
  el('list19').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
}
function canDeploy19() {
  if (book18.heroes[ui.chosen].gear.length <= 30) return true;
  openVault19();
  el('info19').textContent = '武器庫已滿，請先分解多餘武器再出戰。';
  return false;
}
function renderVault19(note = '') {
  if (el('arm19').hidden) return;
  let h = book18.heroes[ui.chosen],
    current = held19(h),
    extra = Math.max(0, h.gear.length - 30);
  if (ui.lastOfficer19 !== ui.chosen) {
    item19 = (h.gear[30] || h.gear.find((w) => w.fresh) || current).id;
    ui.lastOfficer19 = ui.chosen;
  }
  collection201(h);
  let w = owned201(h).find((w) => w.id === item19) || initial19;
  item19 = w.id;
  let overflow = h.gear.indexOf(w) >= 30;
  el('space19').textContent =
    '收藏 ' + Math.min(h.gear.length, 30) + ' / 30' + (extra ? '　待整理 ' + extra : '');
  el('info19').textContent =
    note ||
    (extra
      ? '待整理的武器已保存。空出位置後會依序入庫。'
      : h.gear.length
        ? '裝備將於下次出戰生效。'
        : '前往鐵匠鋪打造第一把武器。');
  let list = el('list19'),
    y = list.scrollTop;
  list.replaceChildren();
  let all = [...h.gear].sort((a, b) =>
    ui.quality19 ? b.tier - a.tier || total20(b) - total20(a) || b.id - a.id : b.id - a.id,
  );
  for (let q of [initial19, ...(h.relic ? [h.relic] : []), ...all]) {
    let b = document.createElement('button'),
      waiting = h.gear.indexOf(q) >= 30;
    b.style.setProperty('--metal', tint19(q));
    b.setAttribute('aria-pressed', q.id === item19);
    b.innerHTML =
      '<i>' +
      gradeLabel19(q) +
      '</i><div><b>' +
      weaponLabel19(q, ui.chosen) +
      '</b><small>攻擊 +' +
      total20(q) +
      '%　' +
      (q.id === h.equip
        ? '裝備中'
        : waiting
          ? '待整理'
          : isRelic(q)
            ? '永久收藏'
            : q.fresh
              ? '新入手'
              : q.id
                ? '#' + q.id
                : '常備') +
      (q.locked && q.id && !isRelic(q) ? '　鎖定' : '') +
      '</small></div>';
    b.onclick = () => {
      item19 = q.id;
      if (q.fresh) {
        q.fresh = false;
        save18();
      }
      renderVault19();
      list.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    };
    list.append(b);
  }
  list.scrollTop = y;
  inspect19(el('current19'), current, '現正裝備');
  let same = w.id === h.equip,
    diff = total20(w) - total20(current);
  if (same) {
    el('picked19').innerHTML =
      '<div class="empty19"><b>試兵</b><p>選取左側武器，即可比較攻擊與詞條。</p><p>首勝單挑、三令全成、攻陷本陣各得一匣。每戰至多三匣。</p><p>鐵匠鋪可鍛造、強化及分解武器。</p></div>';
  } else inspect19(el('picked19'), w, overflow ? '待整理' : '候選武器');
  let delta = (a, b) => a.mods.filter((n) => !b.mods.includes(n)).map((n) => effects19[n][0]);
  let plus = delta(w, current),
    minus = delta(current, w);
  if (w.tier >= 4 && current.tier !== w.tier) plus.push(isRelic(w) ? '秘武技' : '神兵技');
  if (current.tier >= 4 && current.tier !== w.tier)
    minus.push(isRelic(current) ? '秘武技' : '神兵技');
  el('delta19').textContent = same
    ? '已裝備　・　每名武將可收藏 30 件武器'
    : '攻擊 ' +
      (diff >= 0 ? '+' : '') +
      diff +
      '%　' +
      (plus.length ? '新增 ' + plus.join('、') + '　' : '') +
      (minus.length ? '失去 ' + minus.join('、') : '');
  el('lock19').disabled = !w.id || isRelic(w);
  el('lock19').textContent = isRelic(w) ? '永久' : !w.id ? '常備' : w.locked ? '解鎖' : '鎖定';
  el('scrap19').disabled = !w.id || w.locked || same;
  el('equip19').disabled = same || overflow;
  el('equip19').textContent = same ? '已裝備' : overflow ? '待入庫' : '裝備';
  el('lock19').onclick = () => {
    if (!w.id || isRelic(w)) return;
    w.locked = !w.locked;
    save18();
    renderVault19(w.locked ? '已鎖定，避免誤分解。' : '已解除鎖定。');
  };
  el('equip19').onclick = () => {
    if (overflow) return;
    h.equip = w.id;
    if (w.id) w.fresh = false;
    save18();
    badge18();
    renderVault19('已裝備「' + weaponLabel19(w, ui.chosen) + '」。');
  };
  el('scrap19').onclick = () => openShop20(2, w.id);
  el('open20').onclick = () => openShop20(isRelic(w) ? 1 : extra ? 2 : w.id ? 1 : 0, w.id);
}

export { artwork19, canDeploy19, card19, openVault19, renderVault19 };

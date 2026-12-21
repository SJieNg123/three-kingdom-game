import {
  badge18,
  book18,
  effects19,
  el,
  held19,
  initial19,
  isRelic,
  owned201,
  render18,
  save18,
  schoolOf,
  show,
  tab18,
  talent201,
  tiers19,
  total20,
  weaponArt201,
  weaponLabel19,
} from './index.js';
import { changed, ui } from '../state/menu.js';

let item19 = 0,
  note19 = '';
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
  renderVault19('武器庫已滿，請先分解多餘武器再出戰。');
  return false;
}
// Redraws the armory with an optional note. After the officer changes, it picks
// that officer's first waiting, new or equipped weapon.
function renderVault19(note = '') {
  if (el('arm19').hidden) return;
  let h = book18.heroes[ui.chosen];
  if (ui.lastOfficer19 !== ui.chosen) {
    item19 = (h.gear[30] || h.gear.find((w) => w.fresh) || held19(h)).id;
    ui.lastOfficer19 = ui.chosen;
  }
  note19 = note;
  changed();
}
// What the armory shows: the officer, the picked and the equipped weapon.
function vault19() {
  const h = book18.heroes[ui.chosen],
    w = owned201(h).find((w) => w.id === item19) || initial19;
  return {
    h,
    w,
    current: held19(h),
    extra: Math.max(0, h.gear.length - 30),
    overflow: h.gear.indexOf(w) >= 30,
    note: note19,
  };
}
function pick19(q) {
  item19 = q.id;
  if (q.fresh) {
    q.fresh = false;
    save18();
  }
  renderVault19();
  el('list19').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}
function lock19() {
  const { w } = vault19();
  if (!w.id || isRelic(w)) return;
  w.locked = !w.locked;
  save18();
  renderVault19(w.locked ? '已鎖定，避免誤分解。' : '已解除鎖定。');
}
function equip19() {
  const { h, w, overflow } = vault19();
  if (overflow) return;
  h.equip = w.id;
  if (w.id) w.fresh = false;
  save18();
  badge18();
  renderVault19('已裝備「' + weaponLabel19(w, ui.chosen) + '」。');
}
function sort19() {
  ui.quality19 = !ui.quality19;
  el('list19').scrollTop = 0;
  renderVault19();
}

export {
  artwork19,
  canDeploy19,
  card19,
  equip19,
  gradeLabel19,
  lock19,
  openVault19,
  pick19,
  renderVault19,
  sort19,
  vault19,
};

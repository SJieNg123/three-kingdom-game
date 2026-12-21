// Pedigree is immutable. A horse's entire growth curve can be recovered from its seed.
import { book18, el, local18, music, page, save18, show } from './index.js';
import { changed } from '../state/menu.js';

const coats21 = ['赤', '白', '烏', '金', '栗', '青驄'],
  names21 = ['赤兔', '的盧', '絕影', '飛黃', '燎原', '踏雪'];
const hues21 = ['#ff9955', '#c9f8ff', '#d8bdff', '#ffdf8c', '#edac82', '#99bcff'];
const stats21 = ['速度', '跳躍', '突破', '攻擊'],
  steps21 = [0, 200, 500, 900, 1400];
const eyes21 = ['目光凝於一點', '雙眸兼顧左右', '舉目盡覽八方', '眼納山川萬象'];
const build21 = ['骨壯早成', '筋骨均衡', '厚積晚成', '天生神駿'];
const arts21 = [
  ['勸誘', '手動勝利時多得一副馬鞍。'],
  ['聚氣', '騎乘時每秒多回復 2 點無雙。'],
  ['鐵騎', '騎乘時減傷由 20% 提升至 30%。'],
  ['踏陣', '連續騎行 2 秒即可衝刺。'],
  ['破軍', '衝撞傷害增加敵人最大生命的 5%。'],
  ['回春', '騎乘擊破每 10 人回復 5 生命。'],
  ['赤兔魂', '騎乘速度提升 12%。'],
  ['的盧魂', '騎乘時每秒回復 1.5 生命。'],
  ['絕影魂', '騎乘時免疫敵將擊飛。'],
  ['飛黃魂', '起跑 1 秒即可衝刺，跳躍初速提高 15%。'],
  ['燎原魂', '衝撞傷害增加敵人最大生命的 10%。'],
  ['踏雪魂', '衝撞範圍加寬，敵軍多倒地 1 秒。'],
];
const elements21 = [
  ['炎', '衝撞追加 4% 最大生命傷害', '#ff5a24'],
  ['冰', '衝撞倒地延長 0.7 秒', '#78deff'],
  ['雷', '每次撞中多回復 3 點無雙', '#cc91ff'],
];
function yard21() {
  return {
    serial: 3,
    active: 1,
    drought: 0,
    horses: [1, 2, 3].map((id) => ({ id, seed: id, xp: 0, lock: true, fresh: false })),
  };
}
function readYard21(raw, int) {
  let y = { serial: int(raw.serial), active: int(raw.active), drought: int(raw.drought, 7) },
    ids = new Set();
  if (!Array.isArray(raw.horses) || !raw.horses.length || raw.horses.length > 11) throw Error();
  y.horses = raw.horses.map((q) => {
    let id = int(q.id, y.serial),
      seed = int(q.seed, 4294967295);
    if (
      !id ||
      ids.has(id) ||
      typeof q.lock !== 'boolean' ||
      typeof q.fresh !== 'boolean' ||
      (id <= 3 ? seed !== id : seed < 4)
    )
      throw Error();
    ids.add(id);
    return { id, seed, xp: int(q.xp, 1400), lock: q.lock, fresh: q.fresh };
  });
  if (!ids.has(y.active) || !ids.has(1) || y.serial < 3) throw Error();
  return y;
}
function horse21(q) {
  let state = q.seed,
    r = (n) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return Math.floor((n * state) / 4294967296);
    };
  const start = q.id <= 3,
    c = start ? q.id - 1 : r(6),
    lvl = steps21.filter((v) => q.xp >= v).length;
  const eye = start ? [3, 2, 2][c] : r(4),
    body = start ? [3, 2, 0][c] : r(4);
  const order = [0, 1, 2, 3],
    pool = [0, 1, 2, 3, 4, 5],
    take = (a) => a.splice(r(a.length), 1)[0];
  const focus = start
    ? [
        [0, 1, 2, 3],
        [0, 1, 2],
        [0, 2, 3],
      ][c]
    : Array.from({ length: eye + 1 }, () => take(order));
  const elem = r(3),
    skills = start
      ? [
          [3, 1, 4],
          [0, 5, 1],
          [2, 4, 5],
        ][c]
      : [take(pool), take(pool), take(pool)];
  const initials = [
    [340, 320, 320, 320],
    [315, 375, 347, 285],
    [362, 286, 304, 365],
  ];
  const base = stats21.map((_, i) =>
    start ? initials[c][i] : (body === 3 ? 318 : body === 0 ? 327 : 292) + r(42),
  );
  const curve = [
    [46, 34, 22, 12],
    [34, 34, 34, 34],
    [12, 24, 46, 65],
    [45, 45, 45, 45],
  ][body];
  const stats = base.map((n, i) =>
    Math.min(
      500,
      n +
        curve
          .slice(0, lvl - 1)
          .reduce((v, d) => v + Math.round(d * (focus.includes(i) ? 1 : 0.49)), 0),
    ),
  );
  const king = lvl === 5 && stats.every((v) => v >= 485);
  const name = king
    ? names21[c]
    : start
      ? ['赤兔', '雲鶴', '玄鋒'][c]
      : '長踏逐飛奔流霜破雲驚照巡'[r(12)] + '空風沙雷影山川霄霞日星野'[r(12)];
  const learned = skills.slice(0, lvl - 1);
  if (king) learned.push(6 + c);
  const has = (i) => learned.includes(i),
    affinity = lvl >= 3 ? elem : -1;
  const pace = (1.5 + (stats[0] - 340) * 0.0015) * (has(6) ? 1.12 : 1);
  const jump = (1 + (stats[1] - 320) * 0.001) * (has(9) ? 1.15 : 1);
  const width = 1.01 + (stats[2] - 320) * 0.002 + (has(11) ? 0.5 : 0);
  const impact =
    0.3 +
    (stats[3] - 320) * 0.0005 +
    (has(4) ? 0.05 : 0) +
    (has(10) ? 0.1 : 0) +
    (affinity === 0 ? 0.04 : 0);
  return {
    name,
    c,
    lvl,
    stats,
    king,
    eye,
    body,
    learned,
    has,
    affinity,
    pace,
    jump,
    width,
    impact,
    delay: has(9) ? 1 : has(3) ? 2 : 3,
    guard: has(2) ? 30 : 20,
  };
}
function lead21(y = book18.stable) {
  return y.horses.find((q) => q.id === y.active);
}
function find21(y, rank) {
  // Keep one exceptional prospect within reach even on a long streak of poor finds.
  const best = y.drought === 7 || Math.random() < [0.025, 0.055, 0.1][rank];
  let q,
    h,
    seed = 4 + Math.floor(Math.random() * 4294967292);
  do {
    q = { id: y.serial + 1, seed, xp: 0, lock: false, fresh: true };
    h = horse21(q);
    seed = seed === 4294967295 ? 4 : seed + 1;
  } while (best && (h.eye !== 3 || h.body !== 3));
  y.drought = h.eye === 3 && h.body === 3 ? 0 : y.drought + 1;
  y.serial = q.id;
  y.horses.push(q);
  return q;
}
function pay21(r) {
  if (r.demo || !r.ride21) return null;
  const y = book18.stable,
    q = lead21(y),
    before = horse21(q),
    b = r.ride21;
  const points = Math.min(
    1400 - q.xp,
    Math.floor(
      Math.min(150, b.distance / 3) +
        Math.min(350, b.kos * 4) +
        (r.won && b.distance >= 30 ? 100 : 0),
    ),
  );
  q.xp += points;
  const after = horse21(q),
    n = +b.saddle + (r.won ? 1 + Number(before.has(0)) : 0);
  const found = Array.from({ length: n }, () => find21(y, r.rank));
  const up = after.lvl > before.lvl;
  const labels = [];
  if (b.saddle) labels.push('戰場拾取');
  if (r.won) labels.push('勝利犒賞');
  if (labels.length < n) labels.push('勸誘');
  return {
    before,
    after,
    points,
    found,
    labels,
    up,
    headline:
      after.name +
      (after.king && !before.king
        ? '　馬王覺醒'
        : up
          ? '　升至 ' + after.lvl + ' 級'
          : points
            ? '　經驗 +' + points
            : after.lvl === 5
              ? '　滿級'
              : '　未獲經驗') +
      (n ? '　・　馬鞍 × ' + n : ''),
  };
}
window.mount21 = { get: () => horse21(lead21()), full: () => book18.stable.horses.length > 8 };
let origin21 = 'select',
  pick21 = 1;
const icon21 = (c) =>
  '<i class="coat21" style="background-position:' +
  (c % 3) * 50 +
  '% ' +
  (c > 2 ? 100 : 0) +
  '%"></i>';
function badge21() {
  el('tab21').textContent = book18.stable.horses.some((q) => q.fresh) ? '馬廄 ◆' : '馬廄';
  changed();
}
// The lead horse's name and level, shown on the stable buttons.
function label21() {
  const h = horse21(lead21(book18.stable));
  return h.name + '　' + h.lvl + ' 級';
}
function open21(from = page, text = '', select) {
  origin21 = from;
  const y = book18.stable;
  pick21 = select || y.horses.find((q) => q.fresh)?.id || y.active;
  show('stable21');
  draw21(text);
  el('list21').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest' });
}
function draw21(text = '') {
  const y = book18.stable,
    q = y.horses.find((o) => o.id === pick21),
    h = horse21(q),
    current = q.id === y.active;
  const active = horse21(lead21(y)),
    list = el('list21'),
    n = y.horses.length;
  el('lead21').textContent = '出戰　' + active.name + '　・　' + active.lvl + ' 級';
  el('count21').innerHTML = '軍馬名冊 <span>' + n + ' / 8</span>';
  const scroll = list.scrollTop;
  list.innerHTML = y.horses
    .map((o) => {
      const f = horse21(o);
      return (
        '<button aria-pressed="' +
        (o.id === pick21) +
        '" style="--hue:' +
        hues21[f.c] +
        '">' +
        icon21(f.c) +
        '<div><b>' +
        f.name +
        '</b><small>' +
        coats21[f.c] +
        '毛 ・ ' +
        f.lvl +
        ' 級</small></div><em>' +
        (o.id === y.active ? '出戰' : o.fresh ? '新獲' : f.king ? '馬王' : o.lock ? '鎖定' : '') +
        '</em></button>'
      );
    })
    .join('');
  list.scrollTop = scroll;
  [...list.children].forEach(
    (btn, j) =>
      (btn.onclick = () => {
        pick21 = y.horses[j].id;
        draw21();
        const b = list.children[j];
        b.focus({ preventScroll: true });
        b.scrollIntoView({ block: 'nearest' });
      }),
  );
  el('plate21').style.setProperty('--hue', hues21[h.c]);
  el('type21').textContent =
    (h.king ? '馬王　・　' : q.fresh ? '新獲軍馬　・　' : '') + coats21[h.c] + '毛';
  el('picture21').innerHTML = icon21(h.c);
  el('name21').textContent = h.name;
  el('exp21').textContent =
    '等級 ' + h.lvl + '　・　' + (h.lvl === 5 ? '已滿級' : '經驗 ' + q.xp + ' / ' + steps21[h.lvl]);
  el('gauge21').firstChild.style.width = (q.xp / (steps21[h.lvl] || 1400)) * 100 + '%';
  el('appraise21').innerHTML =
    '<span>眼神</span>' + eyes21[h.eye] + '　<i></i>　<span>體軀</span>' + build21[h.body];
  el('stats21').innerHTML = h.stats
    .map((num, j) => {
      const diff = num - active.stats[j];
      return (
        '<div>' +
        stats21[j] +
        '<i><b style="width:' +
        num / 5 +
        '%"></b></i><strong>' +
        num +
        '</strong><small style="color:' +
        (diff > 0 ? '#96f4c1' : '#ff9b7e') +
        '">' +
        (diff ? (diff > 0 ? '+' : '') + diff : '') +
        '</small></div>'
      );
    })
    .join('');
  const a = elements21[h.affinity];
  el('affinity21').innerHTML = a
    ? '<b style="color:' + a[2] + '">' + a[0] + '</b>' + a[1]
    : '<b>無</b>升至 3 級覺醒炎、冰或雷屬性';
  el('skillsCount21').textContent = h.learned.length + ' / 4';
  el('skills21').innerHTML =
    h.learned.map((k) => '<div><b>' + arts21[k][0] + '</b>' + arts21[k][1] + '</div>').join('') +
    (h.lvl < 5
      ? '<p>' +
        (h.lvl < 4 ? '每升一級習得一招，最多三招。<br>' : '') +
        '滿級時四項能力皆達 485，可覺醒馬王魂。</p>'
      : '');
  el('news21').textContent =
    n > 8
      ? '馬廄額滿，出戰前請放歸 ' + (n - 8) + ' 匹。新馬已暫時保留。'
      : text ||
        '騎速 ×' +
          h.pace.toFixed(2) +
          '　・　減傷 ' +
          h.guard +
          '%　・　衝刺需 ' +
          h.delay +
          ' 秒　・　衝撞傷害 ' +
          Math.round(100 * h.impact) +
          '% 最大生命';
  el('equip21').textContent = current ? '出戰中' : '選為坐騎';
  el('equip21').disabled = current;
  el('keep21').disabled = q.id === 1;
  el('keep21').textContent = q.id === 1 ? '初始保留' : q.lock ? '解除鎖定' : '鎖定';
  el('let21').disabled = q.id === 1 || current || q.lock;
  el('keep21').onclick = () => {
    q.lock = !q.lock;
    save18();
    draw21();
  };
  el('equip21').onclick = () => {
    y.active = q.id;
    q.fresh = false;
    save18();
    badge21();
    draw21('全軍出戰坐騎已換為「' + h.name + '」。戰場上按 Z 上下馬。');
  };
  el('let21').onclick = () =>
    dialog21('放歸軍馬', '「' + h.name + '」已培育至 ' + h.lvl + ' 級。放歸後無法找回。', () => {
      y.horses.splice(y.horses.indexOf(q), 1);
      pick21 = y.active;
      save18();
      badge21();
      draw21('已放歸「' + h.name + '」。');
    });
  if (q.fresh) {
    q.fresh = false;
    save18();
    badge21();
  }
}
function dialog21(title, body, action) {
  const d = el('dialog21');
  d.querySelector('h3').textContent = title;
  d.querySelector('div').textContent = body;
  el('yes21').hidden = !action;
  el('yes21').onclick = () => {
    d.close();
    action();
  };
  el('cancel21').onclick = () => d.close();
  for (const k of d.parentElement.children) if (k !== d) k.inert = true;
  d.onclose = () => {
    for (const k of d.parentElement.children) k.inert = false;
  };
  d.show();
  el('cancel21').focus();
}
el('guide21').onclick = () =>
  dialog21(
    '相馬要訣',
    [
      '尋馬　手動出戰，在首座城內找金色「鞍」標記，靠近拾取。勝利另得一鞍，困難較易遇見良駒。自動展示不獲軍馬與經驗。',
      '相馬　眼神由一點、左右、八方至萬象，分別擅長一至四項能力。體軀決定早成、均衡、晚成或天生神駿。萬象與神駿兼備，最值得培育。',
      '養馬　按 Z 騎乘。每騎行 3 步得 1 經驗，每次騎乘擊破得 4 經驗，各以 150、350 為限。騎行滿 30 步並獲勝再得 100。',
      '騎戰　速度影響移動，跳躍影響高度，突破擴大撞擊寬度，攻擊提高衝撞傷害。連續移動即可衝刺。數字旁的增減與出戰馬比較。',
      '馬王　5 級時四項皆達 485，按毛色覺醒專屬魂技。馬廄可養八匹，出戰中、鎖定與初始赤兔不可放歸。',
    ].join('\n\n'),
  );
el('tab21').onclick = () => open21();
el('back21').onclick = () => {
  show(origin21);
  badge21();
};
function keys21(e, k) {
  if (el('dialog21').open) {
    if (k === 'Escape') el('dialog21').close();
    return;
  }
  if (k === 'Escape') {
    e.preventDefault();
    el('back21').click();
  }
  if (k === 'KeyM') music();
  if (k.startsWith('Arrow')) {
    e.preventDefault();
    const y = book18.stable.horses,
      d = k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 1;
    el('list21').children[(y.findIndex((q) => q.id === pick21) + d + y.length) % y.length].click();
  }
  if (
    k === 'Enter' &&
    (document.activeElement.tagName !== 'BUTTON' || el('list21').contains(document.activeElement))
  ) {
    e.preventDefault();
    el('equip21').click();
  }
}
function report21(prize) {
  const key = el('earned21'),
    via = el('appraiseLoot21'),
    box = el('result21');
  key.hidden = via.hidden = !prize;
  box.hidden = true;
  if (!prize) return;
  const { before, after, points, found, labels } = prize;
  key.textContent = prize.headline + '　鑑馬 ›';
  const delta = after.stats.map(
    (num, i) =>
      stats21[i] +
      ' ' +
      num +
      (num > before.stats[i] ? ' <em>+' + (num - before.stats[i]) + '</em>' : ''),
  );
  const learned = after.learned.slice(before.learned.length).map((k) => arts21[k][0]);
  if (after.affinity !== before.affinity) learned.unshift(elements21[after.affinity][0] + '屬性');
  el('growth21').innerHTML =
    icon21(after.c) +
    '<div><strong>' +
    after.name +
    '　' +
    (before.lvl === after.lvl ? '' : before.lvl + ' → ') +
    after.lvl +
    ' 級</strong>　經驗 +' +
    points +
    (learned.length ? '　習得 ' + learned.join('、') : '') +
    '<p>' +
    delta.join('　　 ') +
    '</p></div>';
  el('results21').innerHTML =
    found
      .map((q, j) => {
        const h = horse21(q);
        return (
          '<article style="--delay:' +
          j * 0.21 +
          's;--hue:' +
          hues21[h.c] +
          '"><header>' +
          labels[j] +
          '　・　' +
          coats21[h.c] +
          '毛</header>' +
          icon21(h.c) +
          '<strong>' +
          h.name +
          '</strong><div>' +
          eyes21[h.eye] +
          '　' +
          build21[h.body] +
          '</div><small>' +
          stats21.map((n, i) => n + ' ' + h.stats[i]).join('　') +
          '</small></article>'
        );
      })
      .join('') || '<p>本戰未取得馬鞍，首座城內的金色「鞍」標記可指引你尋馬。</p>';
  el('room21').textContent =
    (found.length ? '新馬已入廄　・　' : '') +
    (window.mount21.full()
      ? '滿額，出戰前請放歸多出的軍馬'
      : local18
        ? '進度已儲存'
        : '瀏覽器未儲存，離開前請匯出');
  key.onclick = via.onclick = () => {
    el('loot19').hidden = true;
    box.hidden = false;
    el('return21').focus();
  };
  el('return21').onclick = () => {
    box.hidden = true;
    key.focus();
  };
  el('yard21').onclick = () => {
    box.hidden = true;
    window.toYard21(found[0]?.id);
  };
}
window.mount21.report = report21;

export { badge21, keys21, label21, open21, pay21, readYard21, yard21 };

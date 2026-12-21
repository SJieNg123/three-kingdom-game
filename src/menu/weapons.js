// All officers share one portable save. Only the live battle can settle a result.
import {
  book18,
  choose,
  chooseRank,
  el,
  local18,
  marksLabel20,
  missions,
  openShop20,
  openVault19,
  portraits,
  schoolOf,
  setRank,
} from './index.js';
import { ui } from '../state/menu.js';

const archive18 = 'chixia.growth.7',
  thresholds18 = [0, 300, 800, 1500, 2400, 3600, 5000];
const titles18 = ['校尉', '裨將', '偏將', '中郎將', '前將軍', '驃騎將軍', '大將軍'];
const grades18 = ['未破', '丙', '乙', '甲', '神'],
  ranks18 = ['簡單', '普通', '困難'];
const paths18 = ['猛攻', '堅守', '奇策'],
  seals18 = ['戟', '盾', '策'];
const unique18 = [
  ['焚城', '炎爆再擴大 25%'],
  ['龍魂', '魔化延長 8 秒'],
  ['八音', '琴音前五震傷害 +30%'],
];
unique18.push(
  ['飛龍', '龍翔九霄傷害 +30%'],
  ['虎威', '長坂怒吼護身延長至 10 秒'],
  ['神射', '箭雨半徑擴大 25%'],
);
function scroll18(i) {
  return [
    [['奮威', '攻擊力 +8%'], ['摧鋒', '蓄滿重擊範圍 +20%'], unique18[schoolOf(i)]],
    [
      ['鐵甲', '防禦力 +20%'],
      ['回春', '完美格擋回復 6 生命'],
      ['不屈', '免死一次，回復 30 生命'],
    ],
    [
      ['聚氣', '覺醒蓄力 +25%'],
      ['同心', '合擊冷卻縮至 14 秒'],
      ['先機', '出戰時已有一半覺醒值'],
    ],
  ];
}
// Armaments belong to one hero. The permanent starter is implicit (id 0).
const tiers19 = ['凡品', '良品', '珍品', '極品', '神兵', '秘武'];
const colors19 = ['#efeadb', '#99e39d', '#83cdff', '#dbadff', '#ffda74', '#ff9677'];
const odds19 = [
  [45, 35, 15, 4, 1],
  [25, 35, 28, 10, 2],
  [10, 25, 38, 22, 5],
];
const effects19 = [
  ['猛擊', '普通連斬傷害 +8%'],
  ['裂甲', '蓄滿重擊傷害 +12%'],
  ['破城', '攻城傷害 +20%'],
  ['反鋒', '完美反擊傷害 +15%'],
  ['護身', '箭矢與投石減傷 10%'],
  ['聚神', '覺醒累積量 +12%'],
  ['同袍', '合擊冷卻 −2 秒'],
  ['追擊', '浮空追擊傷害 +15%'],
];
const weaponTypes19 = [
  '方天畫戟',
  '青龍偃月刀',
  '白羽扇',
  '鉤月戟',
  '流雲扇',
  '龍膽槍',
  '丈八蛇矛',
  '鐵胎弓',
];
const special19 = [
  ['赤霄裂陣戟', '炎爆後 0.8 秒，八步內追加原傷害的 20%。'],
  ['蒼雷偃月刀', '魔化時完美格擋釋放紫雷刀氣，冷卻 5 秒。'],
  ['玄風七星扇', '琴音尾震使敵軍減防 25%，持續至少 3 秒。'],
];
special19.push(['破軍鉤月戟', special19[0][1]], ['赤壁流雲扇', special19[2][1]]);
special19.push(
  ['星河銀槍', '突刺及重擊射程增加 2 步。'],
  ['赤焰蛇矛', '破防時回復 3 點生命。'],
  ['流星寶弓', '箭矢射程增加 3 步。'],
);
// The armory keeps the base roll. Tempering is added once, on the way into battle.
const recipes20 = [
  [8, 1],
  [20, 4],
  [40, 9],
];
const steps20 = [
  [4, 0],
  [6, 1],
  [8, 2],
  [10, 3],
  [12, 4],
];
const total20 = (w) => w.bonus + (w.temper || 0);
const costs20 = (w) =>
  steps20.slice(0, w.temper).reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
function salvage20(w) {
  const [ore, coal] = costs20(w);
  return [
    [2, 3, 6, 12, 18][w.tier] + Math.floor(ore / 2),
    [0, 0, 1, 3, 5][w.tier] + Math.floor(coal / 2),
  ];
}
function battlePay20(r) {
  if (r.demo) return '';
  const m = book18.stock;
  const ore = Math.min(
    999999999 - m.iron,
    Math.min(6, Math.floor(r.kills / 50)) + (r.won ? 2 + r.rank : 0),
  );
  const coal = Math.min(
    999999999 - m.coal,
    Number(r.duels > 0) + Number(r.orders === 3) + Number(r.won),
  );
  m.iron += ore;
  m.coal += coal;
  return [ore ? '玄鐵 +' + ore : '', coal ? '赤炭 +' + coal : ''].filter(Boolean).join('　');
}
// A permanent slot, with immutable hero-specific stats and a separate temper level.
const RELIC = -201;
const secrets = [
  [
    '鬼神破軍戟',
    2,
    [0, 1, 2, 7],
    '焚天',
    '炎爆後 0.8 秒，十步內追加 20% 傷害。',
    '親自擊破 200 人',
    '單挑擊敗敵方主將',
  ],
  [
    '武聖鎮岳刀',
    0,
    [0, 3, 4, 5],
    '青雷',
    '城內完美格擋釋放雷斬，冷卻 3 秒。',
    '完成 5 次完美格擋',
    '魔化時親自擊敗敵將',
  ],
  [
    '臥龍觀星扇',
    1,
    [1, 4, 5, 6],
    '星陣',
    '琴音尾震使敵軍減防 25%，至少 6 秒。',
    '完成全部三道軍令',
    '守住我方本陣城門',
  ],
  [
    '威震逍遙戟',
    2,
    [0, 1, 3, 7],
    '奪魄',
    '親自擊敗敵將，回復 15 生命、25 無雙。',
    '親自擊破 100 人',
    '取得 2 次單挑勝利',
  ],
  [
    '赤壁焚江扇',
    1,
    [0, 2, 5, 6],
    '燎原',
    '六次琴音的攻擊半徑增加 20%。',
    '完成奇襲糧倉',
    '達成 100 連擊',
  ],
];
secrets.push(
  [
    '霜龍破陣槍',
    0,
    [0, 1, 3, 7],
    '龍膽',
    '突刺及重擊射程增加 4 步，單挑增傷 15%。',
    '救援先鋒',
    '取得 2 次單挑勝利',
  ],
  [
    '虎魄吞天矛',
    2,
    [0, 1, 2, 4],
    '虎嘯',
    '破防時回復 5 點生命與 6 點無雙。',
    '親自擊破 150 人',
    '成功破防 10 次',
  ],
  [
    '鳳翎貫日弓',
    1,
    [0, 1, 5, 7],
    '落日',
    '射程增加 5 步，十步外箭矢額外增傷 20%。',
    '騎乘擊破 30 人',
    '達成 80 連擊',
  ],
);
const isRelic = (w) => w?.id === RELIC;
const relicFor = (hero, temper = 0) => ({
  hero,
  id: RELIC,
  tier: 5,
  power: hero,
  bonus: 8,
  mods: [...secrets[hero][2]],
  temper,
  fresh: false,
  locked: true,
});
const owned201 = (h) => (h.relic ? [h.relic, ...h.gear] : h.gear);
const weaponArt201 = (i) => '<i aria-hidden="true" class="icon201 art' + i + '"></i>';
const talent201 = (w, i) => (isRelic(w) ? secrets[i][3] + '　' + secrets[i][4] : special19[i][1]);
const clue201 = (i) => missions[secrets[i][1]].name + '　・　困難';
function verdict201(r) {
  const i = r.hero,
    s = secrets[i],
    t = r.trial || {},
    n = r.kills,
    duels = r.duels;
  let tasks,
    failed = '';
  if (i === 0) {
    tasks = [
      ['親自擊破', n, 200],
      ['單挑擊敗主將', +!!t.champion, 1],
    ];
    if (!t.champion && t.missed) failed = '主將未在單挑中敗北';
  } else if (i === 1)
    tasks = [
      ['完美格擋', t.parries || 0, 5],
      ['魔化擊敗敵將', +!!t.demon, 1],
    ];
  else if (i === 2) {
    tasks = [
      ['完成軍令', r.orders, 3],
      ['守住本陣城門', t.gateLost ? 0 : 1, 1],
    ];
    if (t.gateLost) failed = '本陣城門已被攻破';
    else if (t.lostOrder) failed = t.lostOrder + '失敗';
  } else if (i === 3)
    tasks = [
      ['親自擊破', n, 100],
      ['單挑勝利', duels, 2],
    ];
  else if (i === 4) {
    tasks = [
      ['奇襲糧倉', +(t.raid === 1), 1],
      ['最高連擊', r.peak, 100],
    ];
    if (t.raid === -1) failed = '奇襲糧倉失敗';
  } else if (i === 5) {
    tasks = [
      ['救援先鋒', +(t.rescue === 1), 1],
      ['單挑勝利', duels, 2],
    ];
    if (t.rescue === -1) failed = '救援先鋒失敗';
  } else if (i === 6)
    tasks = [
      ['親自擊破', n, 150],
      ['成功破防', t.breaks || 0, 10],
    ];
  else
    tasks = [
      ['騎乘擊破', t.mounted || 0, 30],
      ['最高連擊', r.peak, 80],
    ];
  const invalid = r.demo
    ? '使用過自動展示'
    : r.stage !== s[1]
      ? '指定戰場為' + missions[s[1]].name
      : r.rank !== 2
        ? '須選擇困難難度'
        : failed;
  const missing = tasks.filter(([, a, b]) => !(a >= b));
  const ok = !invalid && !missing.length;
  return {
    tasks,
    invalid,
    ok,
    won: ok && r.won,
    reason:
      invalid ||
      missing.map(([label, a, b]) => label + ' ' + a + '/' + b).join('　') ||
      (r.won ? '已達成' : '尚須贏得戰役'),
  };
}
function collection201(h) {
  const s = secrets[ui.chosen],
    w = h.relic,
    box = el('case201');
  box.dataset.owned = +!!w;
  el('sigil201').innerHTML = weaponArt201(ui.chosen);
  el('caption201').textContent = w ? weaponLabel19(w, ui.chosen) : '未解封';
  el('inscription201').textContent = w
    ? '秘武珍藏　・　' + s[3]
    : '秘武線索　・　' + portraits[ui.chosen][0];
  el('guide201').innerHTML = w
    ? '<strong>攻擊 +' +
      total20(w) +
      '%　' +
      marksLabel20(w) +
      '</strong><p>' +
      s[4] +
      '</p><small>永久收藏　・　獨立兵器格</small>'
    : '<strong>' +
      clue201(ui.chosen) +
      '</strong><p>' +
      s[5] +
      '<br>' +
      s[6] +
      '</p><small>同一場手動通關　・　F3 查看進度</small>';
  let b = el('seek201');
  b.textContent = w ? (h.equip === RELIC ? '前往強化' : '查看秘武') : '前往挑戰';
  b.onclick = () => {
    if (!w) {
      choose(s[1]);
      setRank(2);
      chooseRank();
      return;
    }
    if (h.equip === RELIC) openShop20(1, RELIC);
    else openVault19(RELIC);
  };
}
function discover201(i) {
  const s = secrets[i],
    w = book18.heroes[i].relic;
  const d = el('unlock201');
  el('relicArt201').innerHTML = weaponArt201(i);
  el('newTitle201').textContent = s[0];
  el('newOwner201').textContent = portraits[i][0] + '　・　' + clue201(i);
  el('newMods201').innerHTML =
    '<b>攻擊 +8%</b>' + w.mods.map((n) => '<span>' + effects19[n][0] + '</span>').join('');
  el('newTalent201').innerHTML = '<b>' + s[3] + '</b>' + s[4];
  el('newSave201').textContent = local18
    ? '已收入秘武珍藏，不占武器庫容量。'
    : '已收入秘武珍藏。瀏覽器未儲存，離開前請匯出。';
  el('loot19').hidden = true;
  el('overlay').inert = true;
  d.hidden = false;
  el('continue201').focus({ preventScroll: true });
  el('continue201').onclick = () => {
    d.hidden = true;
    el('overlay').inert = false;
    if (!el('drops19').hidden) {
      el('loot19').hidden = false;
      el('skip19').focus();
    } else el('train18').focus();
  };
}
window.secret201 = {
  verdict: verdict201,
  clue: clue201,
  stage: (i) => secrets[i][1],
  has: (i) => !!book18.heroes[i].relic,
  discover: discover201,
};
const initial19 = { id: 0, tier: -1, temper: 0, bonus: 0, mods: [], locked: true };
const basicName19 = (w, i) =>
  isRelic(w)
    ? secrets[i][0]
    : !w.id
      ? weaponTypes19[i]
      : w.tier === 4
        ? special19[i][0]
        : ['玄鐵', '逐風', '破軍', '伏龍'][w.tier] +
          ['畫戟', '偃月刀', '羽扇', '鉤月戟', '流雲扇', '龍膽槍', '蛇矛', '鐵胎弓'][i];
const weaponLabel19 = (w, i) => basicName19(w, i) + (w.temper ? ' +' + w.temper : '');
const tint19 = (w) => colors19[w.tier] || '#ebce96';
function held19(h) {
  return owned201(h).find((w) => w.id === h.equip) || initial19;
}
function checkGear19(src, h, i, int, list, modern) {
  h.equip = src.equip === RELIC && h.relic ? RELIC : int(src.equip, Number.MAX_SAFE_INTEGER);
  h.serial = int(src.serial, Number.MAX_SAFE_INTEGER - 999999999);
  let ids = new Set();
  if (!Array.isArray(src.gear) || src.gear.length > 33) throw Error();
  h.gear = src.gear.map((w) => {
    let id = int(w.id, h.serial),
      tier = int(w.tier, 4),
      bonus = int(w.bonus, 5);
    if (
      !id ||
      id > h.serial ||
      ids.has(id) ||
      w.hero !== i ||
      !bonus ||
      typeof w.locked !== 'boolean' ||
      typeof w.fresh !== 'boolean'
    )
      throw Error();
    ids.add(id);
    let mods = list(w.mods, tier).map((n) => int(n, 7));
    if (new Set(mods).size !== tier || w.power !== (tier === 4 ? i : null)) throw Error();
    return {
      id,
      hero: i,
      tier,
      bonus,
      temper: modern ? int(w.temper, 5) : 0,
      mods,
      power: w.power,
      locked: w.locked,
      fresh: w.fresh,
    };
  });
  if (h.equip && h.equip !== RELIC && !h.gear.slice(0, 30).some((w) => w.id === h.equip))
    throw Error();
}
function forge19(i, rank, id, rng = Math.random) {
  let n = rng() * 100,
    tier = 0;
  while (tier < 4 && n >= odds19[rank][tier]) n -= odds19[rank][tier++];
  let pool = effects19.map((_, n) => n);
  let mods = Array.from({ length: tier }, () => pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return {
    id,
    hero: i,
    tier,
    temper: 0,
    bonus: 1 + Math.floor(rng() * 5),
    mods,
    power: tier === 4 ? i : null,
    locked: false,
    fresh: true,
  };
}
function prize19(h, r) {
  if (r.demo || h.gear.length > 30) return [];
  const reasons = [];
  if (r.duels > 0) reasons.push('單挑首勝');
  if (r.orders === 3) reasons.push('軍令全成');
  if (r.won) reasons.push('攻陷本陣');
  return reasons.map((source) => {
    let item = forge19(r.hero, r.rank, ++h.serial);
    h.gear.push(item);
    return { item, source };
  });
}

export {
  archive18,
  battlePay20,
  checkGear19,
  collection201,
  effects19,
  grades18,
  held19,
  initial19,
  isRelic,
  owned201,
  paths18,
  prize19,
  ranks18,
  recipes20,
  relicFor,
  salvage20,
  scroll18,
  seals18,
  steps20,
  talent201,
  thresholds18,
  tiers19,
  tint19,
  titles18,
  total20,
  verdict201,
  weaponArt201,
  weaponLabel19,
};

// Garrison sizes and retreats, after the Dynasty Warriors 5 stronghold rules.
// A stronghold holds its own troops plus the troops each defending officer
// brings. When an officer falls, part of that officer's troops leave; how many
// stay depends on the enemy army's overall morale. This file reads no game
// state, so the unit tests run it in Node.

// Soldiers of the stronghold itself, by kind and size (small, medium, large).
const BASE_TROOPS = { pass: [40], camp: [200, 300, 400], city: [300, 400, 500] };
// Soldiers each officer brings: a generic officer, a named officer, the boss.
const OFFICER_TROOPS = { npc: 200, named: 250, boss: 300 };
// Officers defending a city of each size.
const CITY_OFFICERS = [1, 2, 3];
// Share of a fallen officer's troops that stay, by overall morale.
const STAY = { high: [0.6, 0.75], normal: [0.35, 0.5], low: [0, 0.25] };
const HIGH_SPIRIT = 60,
  LOW_SPIRIT = 40;
const NPC_NAMES = [
  '牛金',
  '韓浩',
  '史渙',
  '李通',
  '呂虔',
  '王雙',
  '秦朗',
  '郝昭',
  '文聘',
  '朱靈',
  '張南',
  '焦觸',
  '馬延',
  '張顗',
  '呂翔',
  '呂曠',
];
// Named officers come in pairs, one pair to each city in order, then the next
// unused pair to the enemy headquarters.
const NAMED_PAIRS = [
  ['魏延', '韓瑩'],
  ['徐晃', '凌霜'],
  ['張郃', '甄羽'],
  ['龐德', '夏蘭'],
  ['曹仁', '江蘺'],
];
const WOMEN = ['韓瑩', '凌霜', '甄羽', '夏蘭', '江蘺'];

const strongholdKind = (post) => (post === 4 ? 'pass' : post ? 'camp' : 'city');

// The garrison of one stronghold. `named` lists the named officers that may
// defend it, `boss` the boss's name in the enemy headquarters. Officers come
// out weakest first: generic officers, then named ones, then the boss.
function planGarrison({ post = 0, size = 0, named = [], boss = null }, rand, npcNames) {
  const kind = strongholdKind(post),
    sizes = BASE_TROOPS[kind],
    base = sizes[Math.min(size, sizes.length - 1)];
  let count = 0;
  if (kind === 'city') count = CITY_OFFICERS[Math.min(size, 2)];
  else if (kind === 'camp') count = size >= 2 ? 1 : size === 1 && rand() < 0.5 ? 1 : 0;
  let ranks = [];
  if (boss != null) ranks.push('boss');
  for (let i = 0; i < named.length && ranks.length < count; i++) ranks.unshift('named');
  while (ranks.length < count) ranks.unshift('npc');
  let names = [...named];
  const officers = ranks.map((rank) => ({
    rank,
    name: rank === 'boss' ? boss : rank === 'named' ? names.shift() : npcNames.shift() || '敵將',
    troops: OFFICER_TROOPS[rank],
  }));
  return {
    kind,
    base,
    officers,
    required: base + officers.reduce((n, o) => n + o.troops, 0),
  };
}

function moraleBand(spirit) {
  return spirit >= HIGH_SPIRIT ? 'high' : spirit < LOW_SPIRIT ? 'low' : 'normal';
}

// How many of a fallen officer's troops leave. Kills so far are spread evenly
// over every unit of the garrison, so the officer still has `troops` times the
// share of the garrison that is left.
function routOnDefeat(troops, left, required, spirit, rand) {
  const [a, b] = STAY[moraleBand(spirit)],
    stay = a + (b - a) * rand(),
    still = Math.round((troops * Math.max(0, left)) / Math.max(1, required));
  const leaving = Math.round(still * (1 - stay));
  return { leaving, staying: still - leaving, stay };
}

export {
  BASE_TROOPS,
  CITY_OFFICERS,
  NAMED_PAIRS,
  NPC_NAMES,
  OFFICER_TROOPS,
  STAY,
  WOMEN,
  moraleBand,
  planGarrison,
  routOnDefeat,
  strongholdKind,
};

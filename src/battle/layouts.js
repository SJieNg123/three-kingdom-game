import { game } from '../state/game.js';
import { max, min } from '../core/math.js';
import { point } from './index.js';

// Each city: name, x, z, post (0 city, 1 granary, 2 relay, 3 beacon), whether
// it starts friendly, and size (0 small, 1 medium, 2 large).
const layouts = [
  {
    cities: [
      ['楓津', 0, 0, 0, false, 0],
      ['望秋堡', -106, -102, 0, false, 1],
      ['西糧倉', -106, 0, 1, true, 1],
      ['落雁驛', 106, 0, 2, false, 0],
      ['楓林烽', 0, -102, 3, false, 1],
      ['東糧倉', 106, -102, 1, false, 1],
      ['山前驛', -106, -204, 2, false, 0],
      ['丹霞城', 0, -204, 0, false, 2],
      ['我方本陣', 0, 102],
    ],
    roads: [
      [8, 0, 1],
      [8, 2, 2, [-106, 102]],
      [8, 3, 0, [106, 102]],
      [2, 0, 0],
      [2, 1, 2],
      [0, 3, 1],
      [0, 4, 1],
      [1, 4, 0],
      [3, 5, 2],
      [4, 5, 2],
      [1, 6, 3],
      [6, 7, 3],
      [4, 7, 1],
      [5, 7, 2, [106, -204]],
    ],
    left: [2, 1],
    right: 3,
    raid: [2, 8],
    weather: '楓林曲徑',
    brief: '西側糧倉連著本陣。穿過楓林，奪下中路烽火臺，可支援丹霞城之戰。',
  },
  {
    cities: [
      ['渡口', 0, 0, 0, false, 0],
      ['西水寨', -120, -100, 0, false, 1],
      ['月影寨', 120, -100, 0, false, 1],
      ['南糧倉', 0, 100, 1, true, 1],
      ['蘆花驛', -120, 0, 2, false, 0],
      ['東烽臺', 120, 0, 3, false, 0],
      ['江心烽', 0, -100, 3, false, 1],
      ['北糧倉', -120, -200, 1, false, 2],
      ['沿江驛', 120, -200, 2, false, 0],
      ['北渚城', 0, -200, 0, false, 2],
      ['我方本陣', 0, 200],
    ],
    roads: [
      [10, 3, 1],
      [10, 4, 2, [-120, 200]],
      [3, 0, 1],
      [3, 5, 0, [120, 100]],
      [0, 4, 2],
      [0, 5, 0],
      [0, 6, 2],
      [4, 1, 0],
      [1, 7, 2],
      [7, 9, 0],
      [1, 6, 2],
      [6, 2, 2],
      [6, 9, 1],
      [5, 2, 1],
      [2, 8, 0],
      [8, 9, 2],
    ],
    left: [4, 1],
    right: 5,
    raid: [4, 10],
    weather: '江上棧橋',
    brief: '棧橋狹窄，行軍緩慢。占領兩翼驛站提速，或經江心烽直取北渚城。',
  },
  {
    cities: [
      ['鐵壁營', 0, 0, 0, false, 0],
      ['虎踞堡', -104, -104, 0, false, 1],
      ['中軍府', 0, -104, 0, false, 2],
      ['龍驤營', 104, -104, 0, false, 1],
      ['白馬驛', -104, 0, 2, false, 0],
      ['東糧倉', 104, 0, 1, true, 1],
      ['雁門烽', -208, -104, 3, false, 1],
      ['斷崖驛', 208, -104, 2, false, 0],
      ['北糧倉', 0, -208, 1, false, 2],
      ['西烽臺', -104, -208, 3, false, 1],
      ['東烽臺', 104, -208, 3, false, 1],
      ['赤霞關', 0, -312, 0, false, 2],
      ['我方本陣', 0, 104],
    ],
    roads: [
      [12, 0, 1],
      [12, 4, 0, [-104, 104]],
      [12, 5, 1, [104, 104]],
      [4, 0, 0],
      [0, 5, 0],
      [4, 1, 2],
      [5, 3, 2],
      [0, 2, 1],
      [4, 6, 3, [-208, 0]],
      [5, 7, 3, [208, 0]],
      [6, 1, 0],
      [1, 2, 0],
      [2, 3, 0],
      [3, 7, 0],
      [1, 9, 1],
      [3, 10, 1],
      [2, 8, 1],
      [9, 8, 2],
      [8, 10, 2],
      [8, 11, 1],
      [6, 11, 3, [-208, -312]],
      [7, 11, 3, [208, -312]],
    ],
    left: [4, 1],
    right: 5,
    raid: [4, 12],
    weather: '群山隘道',
    brief: '兩翼山路可繞開中軍府。切斷北糧倉與兩翼烽臺，就能孤立中路守軍。',
  },
];
const facility = ['城', '糧', '驛', '烽'],
  postNames = ['城池', '糧倉', '驛站', '烽火臺'];
const bonuses = [
  '',
  '加速補糧，友軍休整時補兵，主角每秒回血 2',
  '鄰近路段行軍速度提升 25%',
  '本地和相鄰戰場攻擊提升 15%',
];
const trackInfo = [
  ['平道', 1, '#c4a978'],
  ['官道', 1.2, '#efc04a'],
  ['林徑', 0.85, '#71b679'],
  ['山隘', 0.75, '#b39488'],
  ['棧橋', 0.8, '#86bdcb'],
];
function addRoute(i, j, type, ...corners) {
  const a = game.atlas.cities[i],
    b = game.atlas.cities[j];
  if (game.level === 1 && type === 2) type = 4;
  let line = [a.node, ...corners.map((q) => point(...q)), b.node];
  let road = {
    a,
    b,
    type,
    line,
    length: 0,
    rate: trackInfo[type][1],
    label: trackInfo[type][0],
    sections: [],
  };
  game.atlas.links.push(road);
  a.links.push(road);
  b.links.push(road);
  for (let k = 1; k < line.length; k++) {
    let u = line[k - 1],
      v = line[k];
    if (u.x !== v.x && u.z !== v.z) throw Error('Non-orthogonal road');
    road.length += Math.hypot(u.x - v.x, u.z - v.z);
    u.links ??= new Map();
    v.links ??= new Map();
    u.links.set(v, road);
    v.links.set(u, road);
    road.sections.push([
      min(u.x, v.x) - 6,
      min(u.z, v.z) - 6,
      max(u.x, v.x) + 6,
      max(u.z, v.z) + 6,
    ]);
  }
  return road;
}
function trackAt(o) {
  for (let r of game.atlas.links)
    for (let [x, z, u, w] of r.sections) if (o.x >= x && o.x <= u && o.z >= z && o.z <= w) return r;
  return null;
}
function opposite(r, c) {
  return r.a === c ? r.b : r.a;
}
function waypoints(from, ids) {
  let out = [];
  for (let id of ids) {
    let to = game.atlas.cities[id],
      r = from.links.find((l) => opposite(l, from) === to);
    out.push(...(r.a === from ? r.line : r.line.slice().reverse()).slice(1));
    from = to;
  }
  return out;
}

export { addRoute, bonuses, facility, layouts, opposite, postNames, trackAt, trackInfo };

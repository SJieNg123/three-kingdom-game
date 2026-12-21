// One operation per side. Plans hold references to existing armies and map
// nodes, never copies of troops. The campaign clock stops during duels.
import * as T from 'three';
import { $ } from '../render/kit.js';
import { PI, TAU, atan2, clamp, cos, dirDistance, hypot, max, min, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import {
  SHIELD,
  SPEAR,
  SWORD,
  activeBuff14,
  armyPath,
  batch,
  bout,
  camps,
  changeSpirit,
  contested,
  emit,
  enemies,
  flush,
  grouping13,
  land251,
  live,
  news231,
  onStation,
  p,
  put,
  report,
  retire,
  roadRate,
  routing13,
  sendTo,
  takeLoss,
  trackAt,
  woundGate,
} from './index.js';

const arts24 = [
  [
    '兩翼包抄',
    '分兵繞後',
    '兵分左右，合圍後打開盾陣。',
    '士氣 −8　軍團攻擊 +35%',
    '敵軍據點',
    5,
    10,
    8,
    1.35,
  ],
  [
    '伏兵截擊',
    '據險待敵',
    '在我方據點攔截援軍，或在交戰區伏擊進入藍圈的敵兵。',
    '士氣 −12　軍團攻擊 +45%',
    '我方據點或交戰區',
    3,
    9,
    12,
    1.45,
  ],
  [
    '誘敵深入',
    '佯退反攻',
    '先鋒後撤，引敵進入藍圈。追兵一旦入圈，全軍回身反擊。',
    '士氣 −10　追兵破防',
    '敵軍據點',
    3,
    10,
    10,
    1.3,
  ],
  [
    '協同進攻',
    '雙軍會師',
    '兩軍到齊後合力攻門，破門後同步進擊。',
    '城門 −28%　軍團攻擊 +50%',
    '兩支軍團',
    2,
    12,
    10,
    1.5,
  ],
];
game.board24 = false;
game.kind24 = 0;
game.site24 = null;
game.unit24 = 0;
game.mate24 = 1;
let plan24 = null,
  foe24 = null,
  ready24 = 0,
  ai24 = 0,
  redReady24 = 0;
const stage24 = { road: '進軍', gate: '待破門', set: '列陣', wait: '待伏', strike: '突擊' };
const names24 = (o) => o.team.map((f) => f.name).join('、');
const full24 = (f) => !!f && live(f) && f.spirit >= 40 && !routing13(f) && !grouping13(f);
const serving24 = (f) => !!plan24 && plan24.team.includes(f);
const fighting24 = (o, c) => o && o.c === c && o.phase === 'strike';
const aid24 = (f) =>
  fighting24(plan24, f?.at) && serving24(f)
    ? arts24[plan24.k][8]
    : fighting24(foe24, f?.at) && !f?.blue
      ? 1.24
      : 1;
function reset24() {
  plan24 = foe24 = game.site24 = null;
  game.unit24 = game.kind24 = ready24 = 0;
  game.mate24 = 1;
  ai24 = 6;
  redReady24 = 4;
  game.board24 = false;
  for (const c of camps()) {
    c.redUsed24 = false;
  }
  $('signal24').hidden = true;
}
function route24(f, c) {
  if (f.at === c) return { path: [], eta: 0, block: null };
  const path = armyPath({ ...f, safe: true }, c),
    block = path.find((q) => q.site && q.site !== c && q.site !== f.at && q.site.red)?.site;
  let length = 0,
    prev = f,
    origin = f.at?.node;
  for (const n of path) {
    const road = trackAt({ x: (prev.x + n.x) / 2, z: (prev.z + n.z) / 2 });
    length += dirDistance(prev, n) / roadRate(road, true);
    origin = prev = n;
  }
  const pace =
    land251 *
    4.55 *
    (activeBuff14(1) ? 1.35 : 1) *
    (f.spirit > 60 ? 1.1 : f.spirit < 40 ? 0.78 : 1) *
    (f.starving ? 0.8 : 1);
  return {
    path,
    eta: Math.ceil(length / pace + max(0, (f.stopUntil || 0) - game.warClock)),
    block,
  };
}
function ticket24(k, c, team) {
  const roads = team.map((f) => route24(f, c)),
    eta = max(...roads.map((r) => r.eta));
  let blocked = roads.find((r) => r.block)?.block,
    bad = team.find((f) => !full24(f));
  let why = plan24
    ? '已有戰術執行中'
    : game.warClock < ready24
      ? '整備中　' + Math.ceil(ready24 - game.warClock) + ' 秒'
      : bad
        ? !live(bad)
          ? bad.name + '軍已撤離'
          : bad.spirit < 40
            ? bad.name + '軍士氣不足'
            : bad.name + '軍正在整隊'
        : k === 3 && (team.length !== 2 || team[0] === team[1])
          ? '請選兩支不同的軍團'
          : k === 1 && !c.owned && !live(c.red)
            ? '請選可設伏的據點'
            : k !== 1 && !live(c.red)
              ? '請選有敵軍駐守的據點'
              : blocked
                ? '須先打通' + blocked.name
                : k === 2 && c.red.spirit > 80
                  ? '敵軍士氣過高，先削弱守軍'
                  : '';
  return { k, c, team, roads, eta, why };
}
function notify24(o, msg, side) {
  const str = o.c.name + '・' + msg;
  if (o.c === game.town || o === plan24 || o.blue) news231(o.blue ? '軍令' : '敵情', str, side);
  else report(str, side);
}
function muster24(t, auto = false) {
  if (t.why || plan24) return false;
  const { k, c, team, roads, eta } = t;
  for (let i = 0; i < team.length; i++) {
    const f = team[i];
    f.end13 = 0;
    f.order = null;
    f.post = null;
    f.hold = false;
    f.safe = null;
    if (f.at !== c) {
      sendTo(f, c, false);
      f.route = roads[i].path.slice();
    }
  }
  plan24 = {
    k,
    c,
    team,
    blue: true,
    auto,
    phase: 'road',
    ends: game.warClock + max(55, eta * 2 + 25),
    gateShot: false,
    wasOccupied: !!c.red,
    target: c.red,
  };
  if (!auto) game.orders++;
  notify24(plan24, names24(plan24) + '奉命' + arts24[k][0], 1);
  return true;
}
function finish24(o, text, used = false) {
  if (!o) return;
  if (text) notify24(o, text, o.blue ? (used ? 1 : 0) : used ? -1 : 1);
  if (o.blue) {
    for (const f of o.team) {
      if (f.at) {
        f.anchor13 = null;
        f.rest = max(f.rest, 1.5);
      } else if (f.goal === o.c && live(f)) {
        // A cancelled column must still walk to a junction before changing
        // direction. Fall back to the nearest safe friendly post.
        const home =
          camps()
            .filter((c) => c.owned && !c.red)
            .sort((a, b) => dirDistance(a, f) - dirDistance(b, f))[0] || game.homeBase;
        sendTo(f, home, false);
      }
    }
    plan24 = null;
    ready24 = game.warClock + (used || o.gateShot ? 18 : 4);
  } else {
    foe24 = null;
    redReady24 = game.warClock + 14;
  }
}
function deploy24(o) {
  const c = o.c;
  let dx = p.x - c.x,
    dz = p.z - c.z,
    d = hypot(dx, dz);
  let a = c === game.town && d > 2 ? atan2(dx, dz) : 0;
  if (!o.blue) a += PI;
  o.s = sin(a);
  o.w = cos(a);
  o.cx = c.x;
  o.cz = c.z;
  if (c === game.town && d > 6) {
    o.cx += (dx / d) * min(8, d * 0.45);
    o.cz += (dz / d) * min(8, d * 0.45);
  }
  const offset = o.k === 2 ? 9 : o.k === 1 ? 3 : 0;
  o.x = o.cx + o.s * offset;
  o.z = o.cz + o.w * offset;
  o.r = o.k === 2 ? 5.3 : 6.4;
  o.phase = 'set';
  o.start = game.warClock;
  o.ends = game.warClock + arts24[o.k][5];
  if (!o.blue)
    notify24(
      o,
      ['敵軍正從兩翼包抄', '前方有伏兵，避開紅圈', '敵軍佯退，慎防追擊', '守軍兩隊準備合攻'][o.k],
      -1,
    );
  else notify24(o, arts24[o.k][0] + '・' + arts24[o.k][1], 1);
}
function close24(o, u) {
  return hypot(u.x - o.x, u.z - o.z) <= o.r;
}
function release24(o) {
  const { c, k, blue } = o,
    stats = arts24[k];
  o.phase = 'strike';
  o.ends = game.warClock + stats[6];
  if (blue) for (const f of o.team) f.stamp13++;
  const targets = blue ? [c.red] : onStation(c);
  for (const f of targets) if (live(f)) changeSpirit(f, -(blue ? stats[7] : 6));
  if (c === game.town && !contested(c)) {
    if (blue) {
      for (const e of enemies)
        if (e.health > 0 && !e.mode && (k === 0 || k === 3 || close24(o, e))) {
          e.guard = 0;
          e.guardWait = max(3.2, e.guardWait);
          e.exposed = max(e.exposed, k === 2 ? 9 : 5);
          if (k === 1 || k === 2) e.wait = max(e.wait, 1.6);
        }
    } else for (const e of enemies) if (e.health > 0 && !e.mode && detachment24(e)) e.wait = 0;
    note(blue ? 391 : 256, blue ? 724 : 98, 0.52, 0.28);
    note(155, 47, 0.42, 0.34, 0.11);
    for (let i = 0; i < 32; i++) {
      let a = (i * TAU) / 32;
      emit(
        0,
        o.x + sin(a) * o.r,
        0.24,
        o.z + cos(a) * o.r,
        sin(a),
        1.7 + (i % 5),
        cos(a),
        0.61,
        0.05,
        blue ? '#87ebff' : '#ff7952',
      );
    }
  }
  notify24(o, (blue ? '我軍' : '敵軍') + stats[0] + '發動', blue ? 1 : -1);
}
function stepField24(o) {
  const { c, k, blue } = o;
  if (o.phase === 'strike') {
    if (game.warClock >= o.ends) finish24(o, arts24[k][0] + '結束', true);
    return;
  }
  if (game.warClock < o.ends && o.phase === 'set') return;
  if (k === 1 || k === 2) {
    if (o.phase === 'set') {
      o.phase = 'wait';
      o.ends = game.warClock + 12;
    }
    if (c === game.town) {
      let contact = blue
        ? enemies.some(
            (e) =>
              e.health > 0 &&
              !e.escaped &&
              !e.mode &&
              (k === 1 || detachment24(e)) &&
              close24(o, e),
          )
        : close24(o, p);
      if (!contact) {
        if (game.warClock >= o.ends)
          finish24(o, blue ? '敵軍未入圈，收兵' : '成功避開敵軍' + arts24[k][0], true);
        return;
      }
    } else if (game.warClock < o.ends - 9) return;
  }
  release24(o);
}
function advance24() {
  const o = plan24;
  if (!o) return;
  const { team, c, k } = o;
  if (team.some(grouping13)) return finish24(o, '軍團集結，戰術中止', o.phase === 'strike');
  if (team.some((f) => !live(f) || f.spirit < 40 || routing13(f)))
    return finish24(o, '軍心不穩，戰術中止', o.phase === 'strike');
  if (team.some((f) => f.at !== c && f.goal !== c)) return finish24(o, '行軍受阻，戰術中止');
  if (o.wasOccupied && (!c.red || c.red !== o.target)) return finish24(o, '目標已平定，收兵', true);
  if (!c.owned && !c.red) return finish24(o, '目標失效');
  if (o.phase === 'road') {
    if (game.warClock > o.ends) return finish24(o, '會師逾時');
    if (team.some((f) => f.at !== c)) return;
    o.phase = 'gate';
    o.ends = game.warClock + (k === 1 ? 120 : 100);
  }
  if (o.phase === 'gate') {
    if (game.warClock > o.ends) return finish24(o, '待命結束');
    if (k === 1 && c.owned && !c.red) {
      const approaching = game.forces.find(
        (f) => !f.blue && live(f) && f.goal === c && dirDistance(f, c) <= 32 * land251,
      );
      if (!approaching) return;
      const n = max(1, min(30, Math.floor(approaching.men * 0.22)));
      takeLoss(approaching, n);
      changeSpirit(approaching, -12);
      approaching.stopUntil = max(approaching.stopUntil || 0, game.warClock + 7);
      if (!live(approaching)) retire(approaching, '伏擊潰敗');
      return finish24(o, '伏兵截擊，敵損 ' + n + ' 兵', true);
    }
    if (!c.red) return;
    o.wasOccupied = true;
    o.target = c.red;
    if (contested(c)) {
      if (k === 3 && !o.gateShot && !c.owned) {
        o.gateShot = true;
        woundGate(c, c.siege.max * 0.28, '合攻');
        notify24(o, '兩軍會師，合力攻門', 1);
      }
      return;
    }
    if (!live(c.red)) return finish24(o, '守軍已潰散', true);
    if (k === 2 && c.red.spirit > 80) return finish24(o, '敵軍拒絕追擊');
    deploy24(o);
  } else stepField24(o);
}
function schemes24() {
  advance24();
  if (foe24) {
    const o = foe24;
    if (
      o.c !== game.town ||
      o.c.red !== o.team[0] ||
      !live(o.c.red) ||
      o.c.red.spirit < 40 ||
      contested(o.c)
    )
      finish24(o, o.c === game.town ? '敵軍陣形瓦解' : '');
    else stepField24(o);
  } else if (
    game.town &&
    game.town.red &&
    !contested(game.town) &&
    !game.gate &&
    !game.town.redUsed24 &&
    game.warClock >= redReady24 &&
    full24(game.town.red) &&
    game.town.red.men >= 25
  ) {
    game.town.redUsed24 = true;
    let k = game.town.boss ? 3 : game.town.post ? 1 : (game.level + game.town.id) % 3;
    foe24 = { k, c: game.town, team: [game.town.red], blue: false };
    deploy24(foe24);
  }
  if (!game.automatic || plan24 || game.warClock < ready24 || game.warClock < ai24) return;
  ai24 = game.warClock + 5;
  const c =
    game.town && live(game.town.red)
      ? game.town
      : camps().find((q) => live(q.red) && onStation(q).some(full24));
  if (!c) return;
  const troops = onStation(c).filter((f) => full24(f) && f.role !== '守備');
  if (!troops.length) return;
  const k = troops.length >= 2 ? 3 : c.owned ? 1 : c.red.spirit <= 55 ? 2 : 0;
  muster24(ticket24(k, c, troops.slice(0, k === 3 ? 2 : 1)), true);
}
// Keep artillery, ranged troops and cavalry on their own attack cycles.
function detachment24(e) {
  return (e.kind === SWORD || e.kind === SPEAR || e.kind === SHIELD) && e.id % 6 < 2;
}
function forming24(o) {
  return o && o.c === game.town && (o.phase === 'set' || o.phase === 'wait');
}
function wing24(o, side, i) {
  const lateral = side * ((o.k === 0 ? 10 : o.k === 1 ? 6 : o.k === 2 ? 4 : 3) + (i % 3) * 1.24);
  const depth =
    (o.k === 0 ? -3 : o.k === 1 ? 1 : o.k === 2 ? 4 : 5) + (Math.floor(i / 3) % 4) * 1.36;
  return [o.x + lateral * o.w + depth * o.s, o.z - lateral * o.s + depth * o.w];
}
function position24(s, f, dt) {
  const o = plan24;
  if (!forming24(o) || !serving24(f) || routing13(f) || grouping13(f) || game.gate) return false;
  let side = o.k === 3 ? (o.team[0] === f ? 1 : -1) : s.slot % 2 ? 1 : -1;
  let [x, z] = wing24(o, side, o.k === 3 ? s.slot : s.slot >> 1);
  s.tx13 = clamp(x, game.town.x - 21 * land251, game.town.x + 21 * land251);
  s.tz13 = clamp(z, game.town.z - 21 * land251, game.town.z + 21 * land251);
  let dx = s.tx13 - s.x,
    dz = s.tz13 - s.z,
    d = hypot(dx, dz),
    step = min(d, dt * 7.6);
  s.aim = null;
  s.think = 0;
  s.charge = 0;
  s.wait = 0;
  s.guard = s.kind === SHIELD && d < 1 ? 1 : 0;
  s.dir = d > 0.3 ? atan2(-dx, -dz) : atan2(s.x - o.cx, s.z - o.cz);
  if (d > 0.08) {
    s.x += (dx * step) / d;
    s.z += (dz * step) / d;
    s.run += step * 4;
  }
  return true;
}
function maneuver24(e, dt) {
  if (!detachment24(e) || e.charge || game.town.red.spirit <= 20) return false;
  const lure = forming24(plan24) && plan24.k === 2;
  const o = lure ? plan24 : foe24;
  if (!o || o.c !== game.town) return false;
  let x, z;
  if (lure) {
    x = o.x + sin(e.id * 2.4) * 2;
    z = o.z + cos(e.id * 2.4) * 2;
  } else if (forming24(o)) {
    [x, z] = wing24(o, e.id % 2 ? 1 : -1, Math.floor(e.id / 6));
  } else if (fighting24(o, game.town) && dirDistance(e, p) > e.reach + 0.55) {
    x = p.x;
    z = p.z;
  } else return false;
  let dx = x - e.x,
    dz = z - e.z,
    d = hypot(dx, dz),
    v = min(d * 4, lure ? 4.7 : o.phase === 'strike' ? 6.6 : 5.2);
  e.vx = (dx * v) / (d || 1);
  e.vz = (dz * v) / (d || 1);
  e.dir = d > 0.4 ? atan2(-dx, -dz) : atan2(e.x - p.x, e.z - p.z);
  e.run += dt * v * 4;
  e.guard = 0;
  return true;
}
const rings24 = batch(
  new T.RingGeometry(0.958, 1, 64),
  new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    opacity: 0.86,
  }),
  4,
);
const arrow24 = new T.Shape();
arrow24.moveTo(0, 1.6);
arrow24.lineTo(-1, -0.5);
arrow24.lineTo(0, 0.06);
arrow24.lineTo(1, -0.5);
arrow24.closePath();
const arrows24 = batch(
  new T.ShapeGeometry(arrow24),
  new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    opacity: 0.85,
  }),
  8,
);
function zones24() {
  let n = 0,
    m = 0;
  if (!game.gate && !bout && !game.mapOpen)
    for (const o of [plan24, foe24])
      if (forming24(o)) {
        const col = o.blue ? '#58eaff' : '#ff452d',
          t = game.warClock % 1;
        if (o.k === 1 || o.k === 2) {
          for (let r of [o.r, o.r * (1 - 0.18 * t)])
            put(rings24, n++, o.x, 0.086, o.z, r, r, 1, col, false, -PI / 2);
        } else
          for (let sign of [-1, 1]) {
            const [x, z] = wing24(o, sign, 0),
              yaw = atan2(x - o.cx, z - o.cz);
            for (let d of [t * 2, t * 2 + 2])
              put(
                arrows24,
                m++,
                x - d * sin(yaw),
                0.12,
                z - d * cos(yaw),
                1.3,
                1.35,
                1,
                col,
                false,
                -PI / 2,
                0,
                yaw,
              );
          }
      }
  flush(rings24, n);
  flush(arrows24, m);
}

export {
  advance24,
  aid24,
  arrows24,
  arts24,
  detachment24,
  fighting24,
  finish24,
  foe24,
  full24,
  maneuver24,
  muster24,
  plan24,
  position24,
  ready24,
  reset24,
  rings24,
  route24,
  schemes24,
  serving24,
  stage24,
  ticket24,
  zones24,
};

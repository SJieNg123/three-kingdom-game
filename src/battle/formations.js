// Formation slots are local metres, +z is the rear. Slots keep their weapons
// when a new order changes their destinations.
import { PI, atan2, clamp, cos, dirDistance, hypot, max, min, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  BANNER,
  BOLT23,
  BOW,
  IRON23,
  RIDER23,
  SHIELD,
  SPEAR,
  SWORD,
  activeFriend,
  aid24,
  allyStrike,
  angleDelta,
  bannerCry,
  bout,
  chief23,
  contested,
  emit,
  enemies,
  fighting24,
  foe24,
  guard231,
  hud13,
  hurl,
  hurtFriend,
  incident14,
  land251,
  live,
  maneuver24,
  missiles,
  msg,
  offensive,
  onStation,
  p,
  paceOf,
  plan24,
  position24,
  report,
  serving24,
  showOrders,
  strength,
} from './index.js';

const form13 = ['魚鱗陣', '方圓陣', '雁行陣'];
const work13 = ['突擊', '護衛', '齊射'];
const main13 = [SPEAR, SHIELD, BOW];
const roles13 = [
  SPEAR,
  SHIELD,
  SHIELD,
  SHIELD,
  SHIELD,
  SPEAR,
  SPEAR,
  SPEAR,
  SPEAR,
  SWORD,
  SWORD,
  BOW,
  BOW,
  BOW,
];
const slots13 = [
  [
    [0, -3.7],
    [-1.15, -2.65],
    [1.15, -2.65],
    [-2.3, -1.6],
    [2.3, -1.6],
    [-0.7, -1],
    [0.7, -1],
    [-1.8, 0.3],
    [1.8, 0.3],
    [-3.4, -0.4],
    [3.4, -0.4],
    [-1.6, 2],
    [0, 2],
    [1.6, 2],
  ],
  [
    [0, -2],
    [-1.25, -3.8],
    [1.25, -3.8],
    [-3.3, -1.96],
    [3.3, -1.96],
    [-3.89, 0.47],
    [3.89, 0.47],
    [-2.93, 2.76],
    [2.93, 2.76],
    [-1.14, 3.84],
    [1.14, 3.84],
    [-1.38, 0.6],
    [0, 1.91],
    [1.38, 0.6],
  ],
  [
    [0, -1.38],
    [-1.5, -1.89],
    [1.5, -1.89],
    [-3, -2.44],
    [3, -2.44],
    [-4.52, -3.01],
    [4.52, -3.01],
    [-5.98, -3.58],
    [5.98, -3.58],
    [-4.76, -1.38],
    [4.76, -1.38],
    [-3.1, 0.51],
    [0, 1.68],
    [3.1, 0.51],
  ],
];
const beats13 = (a, b) =>
  (a === SPEAR && (b === SHIELD || b === RIDER23)) ||
  (a === SHIELD && (b === BOW || b === BOLT23)) ||
  (a === BOW && (b === SPEAR || b === IRON23)) ||
  (a === IRON23 && b === SHIELD) ||
  (a === RIDER23 && b === BOW) ||
  (a === BOLT23 && b === SPEAR);
const matchup13 = (a, b) => (beats13(a, b) ? 1.45 : beats13(b, a) ? 0.75 : 1);
const routing13 = (f) => !!f && f.retreat13 > game.warClock;
const charging13 = (f) => !!f && f.end13 > game.warClock && !routing13(f);
const grouping13 = (f) => !!f && f.group13 > game.warClock;
const active13 = (f) =>
  live(f) && f.at && !contested(f.at) && f.at.red && f.at.red.men > 0 && (f.blue || f.at.red === f);
const orderKeys13 = ['Digit1', 'Digit2', 'Digit3', 'KeyQ', 'KeyR'];
game.nCharge13 = 0;
game.nRally13 = 0;
game.nRout13 = 0;
function initialize13(f) {
  let form = f.blue ? ([0, 1, 2, 1][game.blueArmy.length] ?? 0) : f.id % 3;
  Object.assign(f, {
    form,
    retreat13: 0,
    panic13: false,
    group13: 0,
    end13: 0,
    chargeReady: 0,
    rallyReady: 0,
    next13: 0,
    stamp13: 0,
    anchor13: null,
    side13: 0,
  });
}
function bonus13(f, kind) {
  let elite = (f.form === 0 && kind === SPEAR) || (f.form === 2 && kind === BOW);
  return (
    (f.blue ? aid24(f) : 1) * (elite ? 1.3 : 1) * (charging13(f) ? (f.form === 0 ? 1.64 : 1.42) : 1)
  );
}
function fieldPower13(f, enemy) {
  if (routing13(f)) return 0.12;
  let a = main13[f.form],
    b = main13[enemy.form];
  return (
    aid24(f) *
    (1 + (matchup13(a, b) - 1) * 0.73) *
    (charging13(f) ? (f.form === 0 ? 1.95 : 1.62) : 1) *
    (grouping13(f) ? 0.65 : 1)
  );
}
function canRush13(f) {
  return (
    active13(f) &&
    !routing13(f) &&
    !grouping13(f) &&
    f.spirit >= 40 &&
    game.warClock >= f.chargeReady
  );
}
function startRush13(f) {
  if (!canRush13(f)) return false;
  f.end13 = game.warClock + 4.5;
  f.chargeReady = game.warClock + 18;
  f.stamp13++;
  if (f.blue) game.nCharge13++;
  if (f.at === game.town) {
    note(f.blue ? 177 : 119, 42, 0.74, 0.55);
    note(244, 336, 0.59, 0.18, 0.08, 0, 'triangle');
    bannerCry();
    let q = f.anchor13 || game.town;
    for (let i = 0; i < 22; i++)
      emit(
        0,
        q.x,
        0.32,
        q.z,
        rand(-4, 4),
        rand(2, 6),
        rand(-4, 4),
        0.68,
        0.058,
        f.blue ? '#81e8ff' : '#ff5422',
      );
  }
  if (f.blue || f.at === game.town) report(f.name + '軍發起衝鋒', f.blue ? 1 : -1);
  return true;
}
function muster13(f, manual = true) {
  if (!live(f) || (manual && f.rallyReady > game.warClock)) return false;
  let fled = f.retreat13 > 0;
  f.retreat13 = 0;
  f.end13 = 0;
  f.group13 = game.warClock + (manual ? 4 : 2.25);
  f.spirit = min(
    100,
    max(f.spirit + (manual ? 15 : 0), fled ? (manual ? 45 : f.starving ? 25 : 35) : 0),
  );
  if (manual) {
    f.rallyReady = game.warClock + 28;
    game.nRally13++;
    note(391, 392, 0.53, 0.27);
    note(522, 523, 0.69, 0.36, 0.22);
  }
  report(
    f.name + '軍' + (fled ? '重整旗鼓' : manual ? '奉命集結，士氣上升' : '重新列陣'),
    f.blue ? 1 : -1,
  );
  return true;
}
function morale13(f) {
  if (!live(f)) return;
  if (f.retreat13) {
    if (!routing13(f)) {
      muster13(f, false);
    } else if (f.blue && game.automatic && game.warClock >= f.rallyReady) muster13(f);
    return;
  }
  if (
    f.spirit <= 20 &&
    !f.panic13 &&
    active13(f) &&
    (f.blue || f.at === game.town || onStation(f.at).length)
  ) {
    f.retreat13 = game.warClock + 7;
    f.panic13 = true;
    f.end13 = f.group13 = 0;
    if (!f.blue) game.nRout13++;
    report(f.name + '軍潰逃' + (f.blue ? '，可下令集結' : ''), f.blue ? -1 : 1);
    if (f.at === game.town) {
      note(214, 92, 0.76, 0.32);
      note(163, 71, 0.84, 0.42, 0.33);
    }
    return;
  }
  if (serving24(f) || foe24?.team[0] === f) return;
  if (
    !active13(f) ||
    (f.blue && !game.automatic) ||
    (f.at !== game.town && !f.blue && !onStation(f.at).length) ||
    f.next13 > game.warClock
  )
    return;
  if (!f.next13) {
    f.next13 = game.warClock + rand(3.8, 7);
    return;
  }
  if (f.blue && f.spirit < 40 && game.warClock >= f.rallyReady) muster13(f);
  else if (canRush13(f)) startRush13(f);
  f.next13 = game.warClock + 3;
}
function stance13(f) {
  return routing13(f)
    ? '潰逃 ' + Math.ceil(f.retreat13 - game.warClock) + '秒'
    : grouping13(f)
      ? '集結中'
      : charging13(f)
        ? '衝鋒中'
        : form13[f.form];
}
function order13(action) {
  if (game.phase !== 'play' || bout || game.cutTime || game.climb || game.roundEnd) return;
  let list = game.mapOpen
    ? game.selected >= 0
      ? [game.forces[game.selected]]
      : []
    : game.town
      ? onStation(game.town)
      : [];
  list = list.filter((f) => f?.blue && live(f));
  let label = '';
  if (!list.length) label = game.mapOpen ? '請先選擇左側軍團' : '此處沒有我軍軍團';
  else if (action < 3) {
    for (let f of list) f.form = action;
    label =
      (list.length === 1 ? list[0].name + '軍' : '當地友軍') +
      '改列' +
      form13[action] +
      '・' +
      work13[action];
    report(label, 1);
    note(371, 519, 0.24, 0.21);
  } else if (action === 3) {
    let n = list.filter(startRush13).length;
    label = n
      ? '一二三四'[n - 1] + '支軍團衝鋒！'
      : list.some((f) => contested(f.at))
        ? '破門後可發動衝鋒'
        : list.some((f) => !active13(f))
          ? '與敵軍交戰時可衝鋒'
          : '衝鋒需士氣 40 且完成整隊與冷卻';
  } else {
    let n = list.filter((f) => muster13(f)).length;
    label = n ? '一二三四'[n - 1] + '支軍團集結' : '集結冷卻中';
  }
  if (game.mapOpen) showOrders(label);
  else {
    if (action > 2 || !list.length) msg(label, 1.58);
    hud13();
  }
}
function lineOrigin13(f, c, i, n) {
  let a = f.anchor13;
  if (a?.city === c) return a;
  let dx = p.x - c.x,
    dz = p.z - c.z,
    yaw = hypot(dx, dz) < 4 ? 0 : atan2(dx, dz);
  let lateral = (i - (n - 1) * 0.5) * 8.3;
  let d = min(16, hypot(dx, dz) + 1.45);
  return (f.anchor13 = {
    x: c.x + sin(yaw) * d + cos(yaw) * lateral,
    z: c.z + cos(yaw) * d - sin(yaw) * lateral,
    city: c,
    yaw,
  });
}
function goal13(o, c, x, z, pace, dt) {
  x = clamp(x, c.x - 17, c.x + 17);
  z = clamp(z, c.z - 17, c.z + 17);
  let dx = x - o.x,
    dz = z - o.z,
    k = min(1, (pace * dt) / (hypot(dx, dz) || 1));
  o.x += dx * k;
  o.z += dz * k;
}
function leaders13(dt, c) {
  let teams = onStation(c);
  for (let i = 0; i < teams.length; i++) {
    let f = teams[i],
      a = lineOrigin13(f, c, i, teams.length),
      gap = (i - (teams.length - 1) * 0.5) * 8;
    let regroup = grouping13(f),
      rush = charging13(f),
      route = routing13(f);
    let target = game.general?.health > 0 ? game.general : c;
    if (!rush && !regroup && f.form !== 1 && c.red) {
      let nearest = Infinity;
      for (let e of enemies)
        if (e.health > 0 && e.mode === 0) {
          let score = (a.x - e.x) ** 2 + (a.z - e.z) ** 2;
          if (score < nearest) {
            nearest = score;
            target = e;
          }
        }
    }
    let x = target.x,
      z = target.z;
    let yaw = dirDistance(p, c) > 2 ? atan2(p.x - c.x, p.z - c.z) : a.yaw;
    if (rush && dirDistance(a, target) > 1.45) yaw = atan2(a.x - target.x, a.z - target.z);
    let dest = route ? 1.6 : regroup ? 2.4 : 1.53;
    a.yaw += angleDelta(yaw, a.yaw) * min(1, dt * dest);
    let ux = sin(a.yaw),
      uz = cos(a.yaw);
    if (route) {
      x = c.x + ux * 18;
      z = c.z + uz * 18;
    } else if (regroup || (f.form === 1 && !rush) || !c.red) {
      x = p.x;
      z = p.z;
    } else {
      let back = rush ? 0.16 : f.form === 2 ? 6.6 : 3.12;
      x += ux * back;
      z += uz * back;
    }
    goal13(
      a,
      c,
      x + gap * uz,
      z - gap * ux,
      route || regroup || rush ? 8.2 : f.form === 1 ? 5.6 : 3.22,
      dt,
    );
    a.sin = ux;
    a.cos = uz;
  }
}
function position13(s, f) {
  let a = f.anchor13,
    [x, z] = slots13[f.form][s.slot];
  s.tx13 = clamp(
    a.x + x * a.cos + z * a.sin,
    game.town.x - 21 * land251,
    game.town.x + 21 * land251,
  );
  s.tz13 = clamp(
    a.z + z * a.cos - x * a.sin,
    game.town.z - 21 * land251,
    game.town.z + 21 * land251,
  );
}
function station13(s, dt) {
  let f = s.army,
    rout = routing13(f),
    gather = grouping13(f),
    rush = (charging13(f) && !!game.town.red) || (serving24(f) && fighting24(plan24, game.town)),
    archer = s.kind === BOW;
  position13(s, f);
  if (position24(s, f, dt)) return;
  let melee =
    rout || gather || game.gate ? 0 : rush ? 13 : (f.form === 1 ? 2.8 : 4.5) * guard231(f);
  s.think -= dt;
  if (!s.aim || s.aim.health <= 0 || s.think <= 0) {
    s.think = rand(0.15, 0.3);
    s.aim = null;
    if (game.town.red && melee) {
      let best = Infinity;
      for (let e of enemies) {
        if (e.health <= 0 || e.y > 1.95 || e.escaped) continue;
        let d = (e.x - s.x) ** 2 + (e.z - s.z) ** 2;
        if (archer && d < 5) continue;
        if (beats13(s.kind, e.kind)) d *= 0.48;
        if ((e.kind === BANNER || chief23(e)) && f.spirit >= 60) d *= 0.54;
        if (d < best) {
          best = d;
          s.aim = e;
        }
      }
      if (
        game.general?.health > 0 &&
        (s.leader || best === Infinity || dirDistance(game.general, s) < 2.9)
      )
        s.aim = game.general;
    }
  }
  let e = melee ? s.aim : null,
    range = archer ? (f.form === 2 ? 19 : 15) : s.kind === SPEAR ? 2.82 : 2.08;
  let x = s.tx13,
    z = s.tz13,
    dist = e ? dirDistance(s, e) : Infinity;
  let canFight = e && (archer ? dist <= range && dist > 1.8 : dist < range + 0.1);
  if (e && !archer && (rush || hypot(e.x - x, e.z - z) < melee) && dist > range) {
    x = e.x;
    z = e.z;
  }
  let dx = x - s.x,
    dz = z - s.z,
    d = hypot(dx, dz);
  s.dir =
    e && (canFight || rush)
      ? atan2(s.x - e.x, s.z - e.z)
      : d > 0.45
        ? atan2(-dx, -dz)
        : f.anchor13.yaw;
  let rate = strength(f),
    pace = rout ? 6.5 : gather ? 7.75 : rush ? 9.2 : f.form === 1 ? 5.6 : 4.68;
  s.wait -= dt * rate;
  if (!melee) s.charge = 0;
  if (s.charge > 0) {
    let before = s.charge;
    s.charge += dt * rate * (rush ? 1.32 : 1);
    if (before < 0.46 && s.charge >= 0.46 && e) {
      if (archer) {
        if (dist <= range + 1) shoot13(s, e, true);
      } else allyStrike(s, e);
    }
    if (s.charge > 0.74) {
      s.charge = 0;
      s.wait = archer ? (f.form === 2 ? 0.78 : 1.36) : rand(0.5, 1.17);
    }
  } else if (canFight && s.wait <= 0) s.charge = 0.001;
  s.guard = s.kind === SHIELD && !s.charge && !rush && !rout && dist < 13 * guard231(f) ? 1 : 0;
  let step = min(d, dt * pace * (s.guard ? 0.53 : s.charge && !rush ? 0.18 : 1));
  if (d > 0.08 && (!canFight || d > 1.41 || rout || gather)) {
    s.x += (dx * step) / d;
    s.z += (dz * step) / d;
    s.run += step * 4;
  }
  if (rush && !archer && e && dist < 2.16 && s.rush13 !== f.stamp13) {
    s.rush13 = f.stamp13;
    allyStrike(s, e);
    if (e !== game.general && e.health > 0 && e.mode === 0 && (!e.guard || s.kind === SPEAR)) {
      hurl(e, s, 7.2);
      e.vy = 5.5;
      e.downFor = 0.64;
    }
  }
  if ((rush || rout) && step > 0.03 && rand() < dt * 4)
    emit(2, s.x, 0.19, s.z, 0, 0.95, 0, 0.49, 1.44, rout ? '#987865' : '#f6d186');
}
function redManeuver13(e, dt) {
  let f = game.town.red;
  if (!f) return false;
  if (routing13(f) || grouping13(f)) {
    let a = e.id * 2.39996,
      r = routing13(f) ? 20.3 : 9 + (e.id % 5);
    let dx = game.town.x + r * sin(a) - e.x,
      dz = game.town.z + r * cos(a) - e.z,
      d = hypot(dx, dz);
    let pace = min(d * 4, 5.6);
    e.vx = (dx * pace) / (d || 1);
    e.vz = (dz * pace) / (d || 1);
    if (d > 0.3) e.dir = atan2(-dx, -dz);
    e.run += dt * pace * 4;
    e.charge = e.guard = e.rockCharge = e.raising = 0;
    return true;
  }
  return maneuver24(e, dt);
}
function redRank13(e, target, dt) {
  let f = game.town.red;
  if (
    !f ||
    charging13(f) ||
    e.id % 48 >= 14 ||
    e.charge ||
    dirDistance(e, target) < (e.kind === BOW ? 4 : e.reach + 0.75)
  )
    return;
  let i = e.id % 48,
    j = Math.floor(e.id / 48),
    [u, w] = slots13[f.form][i];
  let ax = p.x - game.town.x,
    az = p.z - game.town.z;
  let yaw = atan2(ax, az) + PI + (j - 1) * 1.42;
  let gap = e.kind === BOW ? 10 : f.form === 2 ? 7.2 : f.form === 1 ? 5.5 : 4.6;
  let x = clamp(
    p.x + sin(yaw) * (w + gap) + cos(yaw) * u,
    game.town.x - 21 * land251,
    game.town.x + 21 * land251,
  );
  let z = clamp(
    p.z + cos(yaw) * (w + gap) - sin(yaw) * u,
    game.town.z - 21 * land251,
    game.town.z + 21 * land251,
  );
  let dx = x - e.x,
    dz = z - e.z,
    d = hypot(dx, dz);
  let k = min(d * 3, paceOf(e) * (e.guard ? 0.55 : 1.34)) / (d || 1);
  e.vx = dx * k;
  e.vz = dz * k;
}
function shoot13(a, t, allied) {
  let m = missiles.find((m) => !m.active);
  if (!m) return;
  let d = dirDistance(a, t) || 0.1,
    ux = (t.x - a.x) / d,
    uz = (t.z - a.z) / d;
  Object.assign(m, {
    active: true,
    bolt23: false,
    commander: false,
    ally13: allied,
    victim13: t,
    from13: a,
    x: a.x + 0.52 * ux,
    y: 1.36,
    z: a.z + 0.52 * uz,
    vx: ux * 18,
    vz: uz * 18,
    life: 1.25,
  });
  if (game.time > game.arrowSound) {
    note(2260, 470, 0.22, 0.09, 0, 1.2);
    game.arrowSound = game.time + 0.19;
  }
}
function arrowHit13(m) {
  let e = m.victim13,
    s = m.from13;
  if (
    e.health <= 0 ||
    e.escaped ||
    (m.bolt23 && !activeFriend(e)) ||
    (m.ally13 && e.challenged && e !== game.general)
  ) {
    m.active = false;
    return;
  }
  if (dirDistance(e, m) > 0.95 || e.y > 1.75) return;
  m.active = false;
  if (m.ally13) allyStrike(s, e, true);
  else hurtFriend(e, (m.bolt23 ? m.attack : offensive(s)) * 2.6 * (incident14(0) ? 0.5 : 1), s);
}

const plates13 = [
  [
    [16, 4],
    [10, 10],
    [22, 10],
    [4, 16],
    [16, 16],
    [28, 16],
    [10, 22],
    [22, 22],
  ],
  [
    [5, 4],
    [16, 4],
    [27, 4],
    [5, 13],
    [27, 13],
    [5, 22],
    [16, 22],
    [27, 22],
    [16, 13],
  ],
  [
    [2, 5],
    [9, 10],
    [16, 15],
    [23, 10],
    [30, 5],
    [9, 18],
    [16, 23],
    [23, 18],
  ],
];

export {
  active13,
  arrowHit13,
  beats13,
  bonus13,
  canRush13,
  charging13,
  fieldPower13,
  form13,
  grouping13,
  initialize13,
  leaders13,
  lineOrigin13,
  matchup13,
  morale13,
  muster13,
  order13,
  orderKeys13,
  plates13,
  position13,
  redManeuver13,
  redRank13,
  roles13,
  routing13,
  shoot13,
  slots13,
  stance13,
  station13,
  work13,
};

// A single siege keeps the outer approach, defender casualties and inner gate
// intact when the player leaves. Battle coordinates are relative to its port.
import {
  PI,
  abs,
  atan2,
  clamp,
  cos,
  dirDistance,
  hypot,
  max,
  min,
  sin,
  smooth,
} from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { rand } from '../core/random.js';
import { FIGURE, rgb } from '../render/kit.js';
import {
  COUNT,
  SHIELD,
  SPEAR,
  SWORD,
  build17,
  changeSpirit,
  city252,
  clash,
  contested,
  dealFallen,
  deck251,
  depth11,
  dmg,
  door251,
  emit,
  facing19,
  follow,
  gear,
  hitUI,
  hurtHero,
  inFan,
  innerDepth251,
  joint,
  ladderX,
  lateral11,
  moralePower231,
  msg,
  outward,
  p,
  parts,
  portBurst,
  put,
  ranksUI,
  report,
  resetCamera,
  rideKill21,
  shadows,
  shatter,
  steed21,
  unitStats,
  unseal,
  within16,
  woodBlast,
  woundGate,
} from './index.js';

const layered25 = (c) => !c.post && !c.isHome && (c.boss || c.id === 0);
const onWall25 = () => !!game.town?.siege?.top25;
const street25 = () => game.town?.siege?.inner && contested(game.town);
const vanguard25 = (s) => s.crew.some((e) => e.health > 0);
function crew25(s, count) {
  const high = s.top25;
  s.crew = Array.from({ length: count }, (_, i) => {
    const l = high ? (-1.8 + i * 2) * city252 : ((i % 5) - 2) * 2.45 * door251,
      d = (high ? 2.05 + (i % 2) * 1.54 : 4 + Math.floor(i / 5) * 2.55) * city252;
    const e = {
      id: i,
      l,
      d,
      run: 0,
      dir: s.port.yaw + PI,
      charge: 0,
      size: 1,
      y: 0,
      spin: 0,
      fall: 0,
    };
    unitStats(
      e,
      high
        ? i % 2
          ? SPEAR
          : SWORD
        : i % 5 === 2 || (game.level === 2 && i % 4 === 0)
          ? SHIELD
          : i % 3 === 1
            ? SPEAR
            : SWORD,
    );
    Object.assign(e, outward(s.port, l, d));
    return e;
  });
}
function occupy25(s) {
  game.climb = null;
  game.climbY = deck251;
  s.top25 = true;
  Object.assign(p, outward(s.port, ladderX, 3.05 * city252));
  p.dir = s.port.yaw - PI / 2;
  game.speed = 0;
  fighter.invul = 1.26;
  follow.yaw = follow.axis = s.port.yaw;
  follow.manual = 1.8;
  follow.moveKey = 0;
  if (!s.crew) crew25(s, game.town.boss ? 6 : 5);
  msg('登上城牆　擊退守衛，奪下絞盤', 2.2);
}
function leaveWall25(s, inside) {
  s.top25 = false;
  game.climb = null;
  game.climbY = 0;
  Object.assign(p, outward(s.port, inside ? 2.6 : ladderX, (inside ? -3.01 : 6.52) * city252));
  p.dir = s.port.yaw;
  fighter.jumpY = fighter.jumpV = fighter.jumpBuffer = 0;
  game.speed = 0;
  fighter.invul = 1.75;
  game.landTime = 0.19;
  resetCamera();
}
function inner25(c, s, how) {
  let g = s.port;
  if (c === game.town) {
    if (s.top25 || game.climb) leaveWall25(s, true);
    if (how !== '梯' && how !== '搶門') woodBlast(g, 0, 0, true);
    else {
      note(161, 45, 0.85, 0.42);
      note(351, 750, 0.5, 0.25);
      game.shake = 0.1;
    }
    msg('外門已開　擊破火藥桶，炸開內門', 2.5);
    fighter.invul = max(fighter.invul, 1.5);
  }
  const maxHP = Math.ceil(s.max * (c.boss ? 0.87 : 0.69));
  Object.assign(s, {
    inner: true,
    top25: false,
    exterior: g,
    port: { ...outward(g, 0, -innerDepth251), dx: g.dx, dz: g.dz, yaw: g.yaw, name: '內城門' },
    hp: maxHP,
    max: maxHP,
    ram: max(120, s.ram),
    dist: 21 * city252,
    cat: 0,
    rock: -1,
    reload: 0,
    arrows: [],
    archers: [],
    swing: 0,
    boost: 0,
    ramCD: 0,
    rebuild: 0,
    hit: 0,
    clock: 0,
    kegs: [-1, 1].map((side) => ({ l: side * 5.87 * door251, d: 4.58 * city252, hp: 1 })),
  });
  crew25(s, c.boss ? 25 : 15);
  changeSpirit(c.red, how === '梯' ? -6 : -4);
  report(c.name + '外門已開，守軍退入街巷', 1);
}

function wallWalk25(s) {
  let l = lateral11(s.port, p),
    d = depth11(s.port, p);
  if (s.top25) {
    l = clamp(l, -10.24 * city252, 10.24 * city252);
    d = clamp(d, 1.54 * city252, 4.45 * city252);
  } else {
    if (d < 1.65 * city252) d = 1.65 * city252;
    if (d < 21 * city252) l = clamp(l, -7.06 * door251, 7.06 * door251);
    if (d >= 21 * city252 && d < innerDepth251) l = clamp(l, -5.37 * door251, 5.37 * door251);
  }
  Object.assign(p, outward(s.port, l, d));
}
function stepCrew25(s, dt) {
  const high = s.top25;
  let x = lateral11(s.port, p),
    z = depth11(s.port, p);
  for (let e of s.crew) {
    e.exposed = max(0, e.exposed - dt);
    if (!high && e.health > 0) {
      if (!game.charging || dirDistance(p, e) > 2.7) e.contact = false;
      if (game.charging && !e.contact && fighter.jumpY < 0.85 && !e.fall) {
        const dx = e.x - p.x,
          dz = e.z - p.z,
          front = -dx * sin(p.dir) - dz * cos(p.dir);
        if (
          front > -0.15 &&
          front < 2.18 &&
          abs(dx * cos(p.dir) - dz * sin(p.dir)) < steed21.width
        ) {
          e.contact = true;
          impact25(
            s,
            e,
            e.maxHP * steed21.impact * (1 + (e.def * (e.exposed ? 0.75 : 1)) / 100),
            true,
          );
          e.downFor = rand(1, 3) + (steed21.has(11) ? 1 : 0) + (steed21.affinity === 1 ? 0.7 : 0);
          game.combo++;
          game.record = max(game.record, game.combo);
          game.comboTime = 3.35;
          game.pop = 0.21;
          sfx('hit');
        }
      }
    }
    if (e.fall > 0) {
      e.fall = max(0, e.fall - dt);
      let u = 1 - e.fall / 0.86;
      e.l += e.kx * dt * e.fall;
      e.d += e.kz * dt * e.fall;
      e.y = 1.68 * sin(PI * min(1, u * 1.42));
      e.spin = PI * 1.5 * min(1, u * 1.7) + (e.health ? PI * 0.5 * smooth((u - 0.71) / 0.29) : 0);
      if (!e.fall && e.health && !e.downFor) e.spin = 0;
    } else if (e.health <= 0) continue;
    else if (e.downFor > 0) {
      e.downFor = max(0, e.downFor - dt);
      e.spin = PI * 1.5 + PI * 0.5 * smooth(1 - e.downFor / 0.26);
    } else {
      let dx = x - e.l,
        dz = z - e.d,
        r = hypot(dx, dz) || 0.001;
      e.dir = atan2(e.x - p.x, e.z - p.z);
      e.wait -= dt * e.will;
      e.guardWait -= dt;
      if (e.charge > 0) {
        let old = e.charge;
        e.charge += dt;
        if (old < 0.46 && e.charge >= 0.46 && r < e.reach + 0.44 && fighter.jumpY < 1.17)
          hurtHero(e.atk * moralePower231(game.town.red));
        if (e.charge > 0.78) {
          e.charge = 0;
          e.wait = rand(0.81, 1.64);
        }
      } else if (r < e.reach && e.wait <= 0) {
        e.charge = 0.001;
        e.guard = 0;
      } else {
        if (e.kind === SHIELD && e.guardWait <= 0) {
          e.guard = 0.95;
          e.guardWait = 2.9;
        }
        e.guard = max(0, e.guard - dt);
        if (r > e.slot && z < 26 * city252) {
          let stride = min(r - e.slot, dt * (high ? 2.28 : 3.21) * (e.guard ? 0.5 : 1));
          e.l += (dx * stride) / r;
          e.d += (dz * stride) / r;
          e.run += stride * 4.7;
        }
      }
      if (r < 1.19) {
        e.l -= (dx / r) * (1.19 - r);
        e.d -= (dz / r) * (1.19 - r);
      }
      for (let i = 0; i < e.id; i++) {
        let a = s.crew[i];
        if (a.health <= 0) continue;
        let u = e.l - a.l,
          w = e.d - a.d,
          h = hypot(u, w);
        if (h > 0.001 && h < 1.09) {
          e.l += ((0.65 * u) / h) * (1.09 - h);
          e.d += ((0.65 * w) / h) * (1.09 - h);
        }
      }
    }
    const width = high ? 10.24 * city252 : 6.32 * door251;
    e.l = clamp(e.l, -width, width);
    e.d = clamp(e.d, 1.49 * city252, (high ? 4.54 : 21) * city252);
    Object.assign(e, outward(s.port, e.l, e.d));
  }
  if (
    high &&
    !vanguard25(s) &&
    abs(x - 8.5 * city252) < 1.85 * city252 &&
    fighter.jumpY < 0.1 &&
    !game.roundEnd &&
    game.ult < 0
  ) {
    leaveWall25(s, true);
    unseal(game.town, '梯');
  }
}
function finishGuard25(e) {
  if (e.counted) return;
  e.counted = true;
  game.kills++;
  rideKill21();
  game.energy = min(100, game.energy + 1.3);
  if (game.town.red?.men > COUNT) dealFallen(game.town, 1);
  if (game.demon > 0) shatter(e);
}
function impact25(s, e, damage, large, from = p) {
  let block = e.guard > 0 && !large;
  if (block) clash(e, 1.18 + game.climbY);
  e.health = max(0, e.health - dmg(damage * (block ? 0.22 : 1), e.def * (e.exposed ? 0.75 : 1)));
  hitUI(e, { title: ranksUI[e.kind], unit: s.top25 ? '城樓衛隊' : '巷戰守軍', total: e.maxHP });
  if (!e.health) finishGuard25(e);
  if (!block || !e.health) {
    e.guard = e.charge = 0;
    e.guardWait = 1.56;
    e.wait = 1;
    e.fall = 0.86;
    e.spin = 0;
    e.downFor = 0;
    const dist = dirDistance(e, from) || 1,
      push = (large ? 14 : 7) / dist;
    e.kx = (e.l - lateral11(s.port, from)) * push;
    e.kz = (e.d - depth11(s.port, from)) * push;
  }
  for (let i = 0; i < 8; i++)
    emit(
      0,
      e.x,
      game.climbY + 1.25,
      e.z,
      rand(-4, 4),
      rand(0.5, 6),
      rand(-4, 4),
      0.31,
      0.044,
      i % 2 ? '#ff7726' : '#fffab6',
    );
}
function powder25(s, k) {
  k.hp = 0;
  const center = outward(s.port, k.l, k.d);
  woodBlast(s.port, k.l, k.d, false);
  for (let e of s.crew)
    if (e.health > 0 && dirDistance(e, center) < 7) impact25(s, e, 440, true, center);
  for (let i = 0; i < 55; i++)
    emit(
      i % 2 ? 0 : 1,
      center.x,
      0.76,
      center.z,
      rand(-5, 5),
      rand(1, 8),
      rand(-5, 5),
      rand(0.27, 0.68),
      i % 2 ? 0.11 : 1.75,
      i % 3 ? '#ff7a1b' : '#ffe391',
    );
  woundGate(game.town, s.max * 0.34, '火藥');
  if (s.closed) msg('火藥引爆　內門重創', 1.5);
}
function strike25(s, r, damage, radial, large) {
  const high = s.top25,
    m = fighter.move;
  const reach = (q) =>
    dirDistance(q, p) <= r &&
    (radial ||
      large ||
      (m ? within16(m, q) : game.scholar ? inFan(p, q, fighter.streak) : facing19(q)));
  let hits = 0;
  for (let e of s.crew)
    if (e.health > 0 && reach(e)) {
      if (game.scholar && game.ult >= 0 && game.songIndex === 1) e.exposed = 2.51;
      impact25(s, e, damage, large);
      hits++;
    }
  if (high) {
    for (let a of s.archers)
      if (a.hp && reach(outward(s.port, a.l, 1.22 * city252))) {
        a.hp = max(0, a.hp - (large ? 2 : 1));
        hits++;
        if (!a.hp) {
          game.kills++;
          portBurst(s.port, a.l, 1.12 * city252, deck251 + 0.5, 0.44);
        }
        hitUI(a, { title: '弓箭兵', unit: '城樓守軍', key: 'hp', total: 2 });
      }
  } else {
    for (let k of s.kegs)
      if (k.hp && s.closed && reach(outward(s.port, k.l, k.d))) {
        powder25(s, k);
        hits++;
      }
    let l = clamp(lateral11(s.port, p), -4.58 * door251, 4.58 * door251);
    if (s.closed && reach(outward(s.port, l, 0.42))) {
      woundGate(game.town, damage * 0.72, '兵刃');
      hits++;
    }
  }
  if (hits) {
    build17(min(17, hits + 4));
    game.energy = min(100, game.energy + 4);
    game.combo += hits;
    game.record = max(game.record, game.combo);
    game.comboTime = 3.35;
    game.pop = 0.2;
    sfx('hit');
    game.hitStop = max(game.hitStop, 0.045);
    game.shake = max(game.shake, 0.083);
  }
  return true;
}
function auto25(s) {
  let e,
    range = Infinity;
  for (let a of s.crew)
    if (a.health > 0 && dirDistance(a, p) < range) {
      range = dirDistance(a, p);
      e = a;
    }
  let q = e || outward(s.port, 8.53 * city252, 3 * city252);
  let dx = q.x - p.x,
    dz = q.z - p.z;
  if (e && range < 1.89) {
    p.dir = atan2(-dx, -dz);
    dx = dz = 0;
  }
  return [dx, dz, !!e && range < 4.1];
}
function drawCrew25(s, i) {
  const h = s.top25 ? deck251 : 0;
  for (let e of s.crew) {
    if (!e.health && !e.fall) continue;
    let stride = e.fall ? 0 : 0.42 * sin(e.run),
      sc = (e.health ? 1 : clamp(e.fall * 4)) * FIGURE;
    const c = e.charge > 0.21 && e.charge < 0.51 ? rgb('#ff9557') : e.color;
    put(shadows, i + 1, e.x, h + 0.021, e.z, 1.51 * sc, 1.13 * sc, 1, '#201409', false, -PI / 2);
    put(parts[0], i, e.x, h + 0.79 * FIGURE + e.y, e.z, sc, sc, sc, c, false, e.spin, e.dir, 0);
    for (let j = 0; j < 2; j++)
      joint(
        parts[1],
        2 * i + j,
        j ? 0.141 : -0.141,
        0.027,
        0,
        j ? stride : -stride,
        0,
        j ? 0.105 : -0.105,
        c,
      );
    gear(e, i, c);
    i++;
  }
  return i;
}
function line25(s) {
  if (s.top25) return vanguard25(s) ? '掃清城牆守衛　・　L 撤回' : '靠近金色絞盤開門　・　L 撤回';
  if (s.inner) {
    const l = s.kegs[0].hp,
      r = s.kegs[1].hp;
    return (
      (l && r ? '擊破兩側火藥桶' : l || r ? '尚有一處火藥桶' : '攻破內門') + '　・　F 催動衝車'
    );
  }
  if (!s.defend && !game.climb && s.port.open > 0.18)
    return s.port.alert ? '關門中　從正中搶入' : 'Z 上馬　對準門心疾馳搶門';
  return s.defend
    ? 'F  集中射擊　 H  反制'
    : game.climb
      ? '沿梯登城　・　奪取絞盤'
      : 'F 衝車　H 投石　L 登城奪門';
}

export {
  auto25,
  drawCrew25,
  impact25,
  inner25,
  layered25,
  leaveWall25,
  line25,
  occupy25,
  onWall25,
  stepCrew25,
  street25,
  strike25,
  wallWalk25,
};

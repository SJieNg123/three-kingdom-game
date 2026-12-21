// Each 48-slot detachment keeps its standard and catapults. The two
// specialist reserves match the terrain. Slots survive sector snapshots.
import {
  PI,
  TAU,
  abs,
  atan2,
  clamp,
  cos,
  dirDistance,
  hypot,
  max,
  min,
  sin,
} from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  BOLT23,
  BOW,
  ELITE23,
  IRON23,
  RIDER23,
  SHIELD,
  SPEAR,
  activeFriend,
  charging13,
  detachment24,
  emit,
  enemies,
  fighting24,
  fireArrow,
  foe24,
  guard231,
  hurtFriend,
  hurtHero,
  incident14,
  land251,
  missiles,
  offensive,
  p,
  paceOf,
  redRank13,
  shoot13,
  soldierTarget,
} from './index.js';

function roster23(id) {
  const k = id % 48;
  if (k === 10 || k === 11 || k === 12) return ELITE23;
  if (k === 4 || k === 26) return RIDER23;
  if (k === 2 || k === 16 || k === 31) return IRON23;
  if (k === 9 || k === 22 || k === 37) return BOLT23;
  if (k === 15 || k === 33 || k === 44)
    return game.level === 0 ? RIDER23 : game.level === 1 ? BOLT23 : IRON23;
}
function chief23(e) {
  return e.kind === ELITE23 && e.id % 48 === 10;
}
function captain23(e) {
  const c = enemies[e.id - (e.id % 48) + 10];
  return c && chief23(c) && c.health > 0 && !c.mode && !c.escaped ? c : null;
}
function formation23(e) {
  if (e.kind !== ELITE23 || chief23(e)) return 1;
  const c = captain23(e);
  return c && dirDistance(c, e) <= 6 ? 1.25 : 1;
}
function front23(e, o) {
  const x = e.x - o.x,
    z = e.z - o.z;
  return x * sin(e.dir) + z * cos(e.dir) > 0.38 * hypot(x, z);
}
function cancel23(e) {
  if (e.stage23) e.wait = max(e.wait, 1.2);
  e.lane23 = e.stage23 = e.travel23 = e.gap23 = e.swing23 = 0;
  e.lock23 = null;
}
function lock23(e, target, d, wind) {
  e.dir = atan2(e.x - target.x, e.z - target.z);
  e.lock23 = target;
  e.stage23 = 1;
  e.lane23 = wind;
  e.gap23 = wind;
  e.travel23 = min(18, d + 3);
  e.vx = e.vz = e.guard = e.charge = 0;
}
function release23(e, wait) {
  e.lock23 = null;
  e.stage23 = e.lane23 = e.gap23 = e.travel23 = 0;
  e.wait = wait;
  e.vx = e.vz = 0;
}
function bolt23(e) {
  const a = missiles.find((m) => !m.active);
  if (!a) return;
  let u = -sin(e.dir),
    w = -cos(e.dir);
  Object.assign(a, {
    active: true,
    commander: false,
    ally13: false,
    bolt23: true,
    from13: e,
    victim13: e.lock23 === p ? null : e.lock23,
    x: e.x + u * 0.73,
    z: e.z + w * 0.73,
    y: 1.26,
    vx: 22 * u,
    vz: 22 * w,
    life: 0.96,
    attack: offensive(e),
  });
  if (game.time > game.arrowSound) {
    note(1730, 397, 0.12, 0.17, 0, 0.85);
    note(390, 85, 0.092, 0.15);
    game.arrowSound = game.time + 0.09;
  }
}
function march23(e, x, z, pace, dt) {
  const d = max(0.001, hypot(x, z)),
    rate = min(d * 4, pace) / d;
  e.vx = x * rate;
  e.vz = z * rate;
  e.run += dt * (rate * d * 3.6 + 0.21);
}
function special23(e, t, d, urge, dt) {
  // A telegraph freezes the heading. The last fraction of the wind-up
  // remains readable at high morale and on hard difficulty.
  const rider = e.kind === RIDER23,
    bolt = e.kind === BOLT23,
    heavy = e.kind === IRON23;
  if (e.kind === ELITE23) {
    let c = captain23(e);
    if (c && c !== e && !e.charge && d > e.reach) {
      let s = e.id % 48 === 11 ? -1 : 1;
      let x = c.x + cos(c.dir) * 1.46 * s + sin(c.dir) * 0.93,
        z = c.z - sin(c.dir) * 1.46 * s + cos(c.dir) * 0.93;
      if (dirDistance(c, t) < 4.45) {
        x = t.x + cos(c.dir) * 1.82 * s;
        z = t.z - sin(c.dir) * 1.82 * s;
      }
      march23(e, x - e.x, z - e.z, paceOf(e) * 1.46, dt);
      e.wait -= urge * dt;
      return true;
    }
    return false;
  }
  if (rider && (e.unhorsed23 || game.town.red?.spirit < 40)) {
    if (e.stage23) cancel23(e);
    return false;
  }
  if (rider && !e.stage23 && (d < 5 || e.wait > 0 || e.charge)) return false;
  if (e.stage23) {
    let target = e.lock23;
    if (!target || (target !== p && !activeFriend(target))) {
      release23(e, 1);
      return true;
    }
    e.dir = e.yaw23;
    let x = -sin(e.dir),
      z = -cos(e.dir);
    if (rider && e.stage23 === 2) {
      let step = min(e.travel23, 14.5 * dt);
      e.travel23 -= step;
      e.vx = (x * step) / dt;
      e.vz = (z * step) / dt;
      e.run += dt * 17;
      if (!e.struck23) {
        let dx = target.x - e.x,
          dz = target.z - e.z,
          a = dx * x + dz * z;
        if (a >= -0.42 && a < 1.47 && abs(dx * z - dz * x) < 1.01) {
          e.struck23 = true;
          if (target !== p) hurtFriend(target, offensive(e) * 3.6, e);
          else if (fighter.jumpY < 1.32 && hurtHero(offensive(e) * 1.35)) {
            game.blown = 0.29;
            game.blowX = x * 12;
            game.blowZ = z * 12;
          }
        }
      }
      if (
        e.travel23 < 0.01 ||
        max(abs(e.x + e.vx * dt - game.town.x), abs(e.z + e.vz * dt - game.town.z)) >
          21.69 * land251
      )
        release23(e, 3.25);
      return true;
    }
    e.vx = e.vz = 0;
    e.lane23 -= dt;
    if (e.lane23 > 0) return true;
    if (rider) {
      e.stage23 = 2;
      e.struck23 = false;
      note(130, 50, 0.2, 0.14);
    } else if (bolt) {
      bolt23(e);
      e.swing23 = 0.14;
      if (++e.stage23 === 4) release23(e, rand(4.2, 6.3));
      else e.lane23 = 0.18;
    } else {
      e.swing23 = 0.45;
      let o = { x: e.x + x * 2.35, z: e.z + z * 2.35 };
      for (let i = 0; i < 9; i++)
        emit(
          2,
          o.x,
          0.19,
          o.z,
          cos((i * TAU) / 9) * 3,
          0.65,
          sin((i * TAU) / 9) * 3,
          0.37,
          1.38,
          '#deb780',
        );
      note(98, 24, 0.25, 0.21, 0, 0.34);
      if (fighter.jumpY < 0.87 && dirDistance(o, p) < 1.87) hurtHero(offensive(e) * 1.29);
      for (let s of game.friendly)
        if (activeFriend(s) && dirDistance(o, s) < 1.87) hurtFriend(s, offensive(e) * 2.7, e);
      release23(e, 2.34);
    }
    return true;
  }
  e.wait -= dt * urge;
  if (e.wait <= 0 && (rider ? d <= 14 : heavy ? d <= 3.4 : d <= 19 && d > 3.1)) {
    lock23(e, t, d, rider ? 0.91 : heavy ? 0.98 : 0.82);
    e.yaw23 = e.dir;
    return true;
  }
  const guard =
    heavy &&
    !e.swing23 &&
    d < 7 * guard231(game.town.red) &&
    e.wait > 0.25 / guard231(game.town.red);
  e.guard = guard ? 0.19 : 0;
  let radial = clamp(d - e.slot, -1, 1),
    side = bolt ? 0.46 * sin(e.id + game.time) : 0;
  march23(
    e,
    (-sin(e.dir) * radial + cos(e.dir) * side) * 2,
    (-cos(e.dir) * radial - sin(e.dir) * side) * 2,
    paceOf(e) * (guard ? 0.56 : 1.12),
    dt,
  );
  return true;
}

function actionAI(e, dt) {
  let target = soldierTarget(e),
    dx = e.x - target.x,
    dz = e.z - target.z,
    d = max(0.001, hypot(dx, dz)),
    rate = paceOf(e) * (d > 9 ? 1.3 : 1);
  let ranged = e.kind === BOW,
    shield = e.kind === SHIELD,
    spear = e.kind === SPEAR || e.kind === RIDER23;
  let inRange = d < e.reach && (ranged ? d > 3 : true);
  const aim23 = atan2(dx, dz);
  if (e.kind === IRON23 && e.guard)
    e.dir += clamp(atan2(sin(aim23 - e.dir), cos(aim23 - e.dir)), -dt * 1.18, dt * 1.18);
  else e.dir = aim23;
  let urge =
    e.will *
    game.redDrive *
    (fighting24(foe24, game.town) && detachment24(e) ? 1.3 : 1) *
    (incident14(2) ? 1.28 : 1) *
    (game.morale > 0 ? 0.75 : 1);
  if (e.kind >= RIDER23 && special23(e, target, d, urge, dt)) return;
  e.wait -= dt * urge;
  e.guardWait -= dt;
  if (game.gate) {
    e.charge = e.guard = 0;
    e.dir += PI;
  } else {
    if (e.guard > 0) {
      e.guard = max(0, e.guard - dt);
      if (!e.guard) e.guardWait = rand(2.6, 4.7);
    } else if (!e.charge) {
      if (inRange && e.wait <= 0) e.charge = 0.001;
      else if (shield && d < 7.4 * guard231(game.town.red) && e.guardWait <= 0)
        e.guard = rand(0.84, 1.46) * guard231(game.town.red);
    }
    if (e.charge > 0) {
      let old = e.charge,
        impact = ranged ? 0.67 : spear ? 0.54 : 0.397,
        cycle = ranged ? 0.96 : spear ? 0.76 : 0.634;
      e.charge += dt * urge;
      if (old < impact && e.charge >= impact) {
        if (ranged) {
          if (d > 2.5 && d <= e.reach + 1) {
            if (target === p) fireArrow(e);
            else shoot13(e, target, false);
          }
        } else if (d < e.reach + 0.26) {
          if (target !== p) hurtFriend(target, offensive(e) * 2.6, e);
          else if (fighter.jumpY < 1.27) hurtHero(offensive(e));
        }
      }
      if (e.charge >= cycle) {
        e.charge = 0;
        e.wait = ranged ? rand(2.85, 5.1) : rand(1.42, 2.41);
      }
    }
  }
  if (charging13(game.town.red) && !ranged) rate *= 2.25;
  let attacking = e.charge > 0,
    slow = e.guard > 0 || (ranged && attacking);
  let moveScale = slow ? 0.5 : attacking ? 0 : 1;
  let radial = clamp((d - e.slot) * 2, -1, 1),
    lateral = ranged
      ? sin(game.time + e.id) * 0.54
      : sin(e.id * 127.7) * (0.09 + 0.35 * clamp(1 - d / 11));
  let norm = max(1, hypot(radial, lateral));
  let vx = game.gate ? (3.55 * dx) / d : (rate * (-dx * radial - dz * lateral)) / (d * norm);
  let vz = game.gate ? (3.55 * dz) / d : (rate * (-dz * radial + dx * lateral)) / (d * norm);
  e.vx = vx * moveScale;
  e.vz = vz * moveScale;
  redRank13(e, target, dt);
  if (charging13(game.town.red) && !ranged && d < 1.93 && e.stamp13 !== game.town.red.stamp13) {
    e.stamp13 = game.town.red.stamp13;
    if (target !== p) hurtFriend(target, offensive(e) * 2.2, e);
    else if (fighter.jumpY < 1.14 && hurtHero(offensive(e) * 1.32)) {
      game.blown = 0.24;
      game.blowX = (-dx / d) * 10;
      game.blowZ = (-dz / d) * 10;
    }
  }
  e.run += dt * (hypot(e.vx, e.vz) * 4.2 + 0.34);
}

export { actionAI, cancel23, chief23, formation23, front23, roster23 };

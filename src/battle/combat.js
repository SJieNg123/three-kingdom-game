// Shape, damage and visual cast parameters are chosen once per strike.
import * as T from 'three';
import { Model, v } from '../render/kit.js';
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
  smooth,
  sqrt,
} from '../core/math.js';
import { REACH, withinHeight } from '../combat/reach.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { pick, rand } from '../core/random.js';
import {
  BANNER,
  COUNT,
  IRON23,
  RIDER23,
  THROWER,
  actionAI,
  armed19,
  batch,
  bout,
  build17,
  cancel23,
  capture,
  clash,
  collide252,
  dealFallen,
  dmg,
  emit,
  enemies,
  facing19,
  flush,
  front23,
  grouping13,
  gust,
  hitUI,
  impact16,
  impact17,
  inFan,
  land251,
  legendary19,
  lob,
  officerHit,
  onContact16,
  onTroopDeath,
  p,
  powered17,
  put,
  redManeuver13,
  replace231,
  resistance,
  ringFire,
  routed,
  routing13,
  school16,
  scout,
  siegeAttack,
  skill18,
  spawn,
  specialWeapon201,
  spirit17,
  strikeFX,
  targets14,
  windAngle,
  windReach,
  within16,
} from './index.js';

function range22() {
  return game.guest === 5
    ? specialWeapon201()
      ? 4
      : legendary19()
        ? 2
        : 0
    : game.guest === 7
      ? specialWeapon201()
        ? 5
        : legendary19()
          ? 3
          : 0
      : 0;
}
function attack22(big) {
  const z = game.guest === 5,
    f = game.guest === 6,
    last = fighter.streak === 4;
  let span = TAU,
    power = 1,
    r = 6,
    kind = school16().kind;
  if (big) {
    r =
      (z ? 13 : f ? 15 : 18) *
      (powered17() ? 1.25 : 1) *
      (game.guest === 7 && skill18(0, 3) ? 1.25 : 1);
    power = z
      ? (game.songIndex === 2 ? 2.9 : 1.52) * (skill18(0, 3) ? 1.3 : 1)
      : f
        ? 6.4
        : game.songIndex === 3
          ? 2.45
          : 1.17;
  } else if (z) {
    r = (last ? 8.1 : 9.8) + range22();
    power = last ? 2.76 : 1.53;
    span = last ? TAU : fighter.streak === 3 ? PI * 0.94 : 0.99;
  } else if (f) {
    span = last ? TAU : PI * 1.36;
    r = last ? 8.85 : 6.75;
    power = last ? 3.4 : 1.51;
  } else {
    r = 19 + range22();
    span = last ? PI * 1.28 : fighter.streak === 3 ? 1.56 : 0.92;
    power = last ? 2.4 : 1.16;
  }
  return {
    type: big ? 11 : 10,
    normal: !big,
    r,
    span,
    power,
    kind,
    pierce: big || last || (f && fighter.streak === 3),
  };
}
function bonus22(e, m) {
  return game.guest === 5 && bout && specialWeapon201()
    ? 1.15
    : game.guest === 7 && m?.type !== 11 && dirDistance(e, p) >= 10
      ? 1.25 + (specialWeapon201() ? 0.2 : 0)
      : 1;
}
function lastPulse22() {
  return game.guest === 5 ? game.songIndex === 2 : game.guest === 7 ? game.songIndex === 3 : true;
}
const arrows22 = (() => {
  const m = new Model();
  m.line('#ffe398', v(0, 0, 0.84), v(0, 0, -0.46), 0.016, 0.034);
  m.line('#fffad8', v(0, 0, -0.46), v(0, 0, -0.86), 0.084, 0.002);
  m.line('#fcb538', v(0, 0, 0.63), v(0, 0, 2.8), 0.046, 0.003);
  const b = batch(m.geo(), new T.MeshBasicMaterial({ vertexColors: true }), 144);
  b.count = 0;
  return b;
})();
const flights22 = Array.from({ length: 144 }, () => ({ life: 0 }));
let slot22 = 0;
function volley22(m, big) {
  let n = big ? 42 : m.span === TAU ? 24 : m.span > 2 ? 15 : m.span > 1 ? 9 : 5;
  for (let j = 0; j < n; j++) {
    const angle = big ? j * 2.4 : p.dir + m.span * (j / (m.span === TAU ? n : n - 1) - 0.5);
    const d = big ? m.r * sqrt((j + 0.5) / n) : m.r;
    const dx = -sin(angle),
      dz = -cos(angle),
      age = big ? 0.285 : 0.235;
    const a = flights22[slot22++ % flights22.length];
    Object.assign(a, {
      life: age,
      age,
      big,
      dir: angle,
      dx,
      dz,
      d,
      x: p.x,
      z: p.z,
      y: 1.51 + fighter.jumpY + game.ride,
    });
  }
  note(big ? 1600 : 1040, 174, 0.24, 0.18, 0, 0.52);
  note(329, 135, 0.185, 0.19, 0, 0, 'triangle');
}
function renderVolley22(dt) {
  let n = 0;
  if (game.guest === 7)
    for (const a of flights22) {
      if (a.life <= 0) continue;
      const t = 1 - a.life / a.age,
        r = a.big ? a.d : 1 + t * a.d;
      put(
        arrows22,
        n++,
        a.x + a.dx * r,
        a.big ? 12.8 - 12 * t : a.y + (1.05 - a.y) * t + 0.56 * sin(t * PI),
        a.z + a.dz * r,
        1,
        1,
        1,
        null,
        false,
        a.big ? -PI / 2 : 0,
        a.big ? 0 : a.dir,
      );
      a.life -= dt;
    }
  flush(arrows22, n);
}
function impact22(m, big) {
  if (game.guest === 7) volley22(m, big);
  if (game.guest === 7 && !big) {
    if (!m.normal) gust(p, m.r * 0.6, m.span, 'gold', fighter.jumpY + game.ride);
  } else if (big || m.normal)
    gust(
      p,
      m.r,
      m.span,
      m.kind,
      big ? 0.22 + game.songIndex * 0.38 : 0.26 + fighter.jumpY + game.ride,
    );
  else impact16(m);
  if (!big) return;
  game.shake = lastPulse22() ? 0.208 : 0.089;
  game.flash = lastPulse22() ? 0.48 : 0.125;
  if (game.guest === 6) {
    spirit17.shield = max(spirit17.shield, skill18(0, 3) ? 10 : 6);
    gust(p, m.r * 0.71, TAU, 'gold', 1.26);
    note(153, 31, 0.85, 0.7, 0, 1.25);
  } else if (game.guest === 5) {
    gust(p, m.r * 0.87, TAU, 'ice', 1.54 - 0.54 * game.songIndex);
    note(311 + game.songIndex * 154, 958, 0.35, 0.32);
  }
  if (lastPulse22()) sfx('boom');
}
// The hero's feet: above the ground while jumping or riding, on the wall walk
// after climbing.
function heroFeet() {
  return fighter.jumpY + game.ride + game.climbY;
}
// How far up or down the hero's current strike reaches. Huang Zhong shoots.
function strikeBand(big) {
  return game.guest === 7 ? REACH.ranged : big ? REACH.musou : REACH.melee;
}
function knock(big) {
  let m =
    game.guest >= 5
      ? big
        ? attack22(true)
        : fighter.move || attack22(false)
      : big
        ? null
        : fighter.move;
  let n = 0,
    r = m
      ? m.r
      : big
        ? (powered17() ? 17 : 12.95) * (!game.guan && skill18(0, 3) ? 1.25 : 1)
        : game.scholar
          ? windReach[fighter.streak]
          : fighter.streak === 4
            ? 6.37
            : 5.13;
  if (game.guest >= 5) impact22(m, big);
  else if (m) impact16(m);
  else if (game.scholar && !big)
    gust(p, r, windAngle[fighter.streak], 'wind', fighter.jumpY + game.ride * 0.82);
  game.wx = p.x;
  game.wz = p.z;
  game.wd = p.dir;
  game.wside = fighter.streak % 2 ? 1 : -1;
  game.finale = game.guest >= 5 ? m.pierce : !!m || fighter.streak === 4;
  game.wave = 0;
  game.airSlash = fighter.jumpY * 0.81 + game.ride * 0.77;
  if (
    siegeAttack(
      r,
      armed19(big, m, true) * (m ? m.power : big ? 4.8 : game.finale ? 2.92 : 1),
      big || game.finale,
      big,
    )
  ) {
    if (big && game.guest < 5) {
      if (game.guan) gust(p, r, TAU, 'dark');
      else ringFire();
      game.flash = 0.68;
      sfx('boom');
    }
    return;
  }
  if (
    !game.general ||
    (m
      ? within16(m, game.general)
      : big ||
        (game.scholar
          ? inFan(p, game.general, fighter.streak)
          : game.finale || facing19(game.general)))
  )
    n += officerHit(big, r, m);
  for (let e of targets14()) {
    if (bout) break;
    if (e.health <= 0) continue;
    let dx = e.x - p.x,
      dz = e.z - p.z,
      d = hypot(dx, dz) || 0.001;
    if (
      m
        ? !within16(m, e)
        : d > r ||
          (!big && (game.scholar ? !inFan(p, e, fighter.streak) : !game.finale && !facing19(e))) ||
          !withinHeight(heroFeet(), e.y, strikeBand(big)) ||
          (!big && e.mode === 1 && e.clock < 0.24)
    )
      continue;
    let guarded17 = e.guard > 0 && (e.kind !== IRON23 || front23(e, p));
    if (guarded17) clash(e, 1.22);
    let block =
      guarded17 &&
      !big &&
      !game.finale &&
      !powered17() &&
      !(game.town?.red?.spirit < 40 && fighter.streak >= 2);
    hitUI(e);
    n++;
    e.health -= dmg(
      armed19(big, m) *
        bonus22(e, m) *
        (m ? m.power : big ? 4.8 : game.finale ? 2.92 : 1) *
        (block ? 0.24 : 1) *
        (game.scholar && e.exposed > 0 ? 1.25 : 1),
      resistance(e),
    );
    if (block && e.health > 0) {
      strikeFX(e, false);
      continue;
    }
    if (e.health <= 0) onTroopDeath(e);
    e.guard = 0;
    e.mode = 1;
    e.charge = e.rockCharge = e.raising = 0;
    e.clock = 0;
    e.wait = 1.3;
    e.y = max(0, e.y);
    let vel = big ? rand(8, 15) : e.health <= 0 ? rand(6, 10) : rand(2.4, 4.6);
    e.vx = (dx / d) * vel;
    e.vz = (dz / d) * vel;
    e.vy = big ? rand(8.7, 15.8) : e.health <= 0 ? rand(6.67, 10) : rand(3.37, 5.87);
    e.spin = pick([-1, 1]) * rand(4.6, 8.3);
    e.twist = rand(-4, 4);
    onContact16(m, e, false);
    impact17(e, m, big, guarded17 && !block, false);
    strikeFX(e, big);
    if (big && game.guest >= 5 && !lastPulse22() && e.health > 0) {
      e.vx *= 0.06;
      e.vz *= 0.06;
      e.vy = 2.2;
      e.spin *= 0.15;
    }
    if (game.guest === 6 && e.health > 0 && (big || m.type === 2))
      e.downFor = max(e.downFor || 0, big ? 1.8 : 1.1);
  }
  if (big && game.guest < 5) {
    if (game.guan) gust(p, r, TAU, 'dark');
    else ringFire();
    game.flash = 0.77;
    game.shake = 0.24;
    sfx('boom');
  }
  if (n) {
    if (!big) build17(min(18, 2 + n * 1.2));
    if (!game.scholar && !game.guan && n >= 8) spirit17.trait = 5;
    game.combo += n;
    game.record = max(game.record, game.combo);
    game.comboTime = 3.35;
    game.pop = 0.21;
    if (!big) {
      game.energy = min(100, game.energy + n * 1.42 + 2);
      game.shake = game.finale ? 0.154 : 0.089;
      game.hitStop = game.finale ? 0.076 : 0.047;
      sfx('hit');
    }
    capture();
  }
}
function enemyAI(dt) {
  game.airborne = 0;
  if (!game.armyHere) return;
  let pool = game.town?.red?.men || 0;
  for (let e of enemies) if (e.health > 0) pool--;
  for (let e of enemies) {
    e.exposed = max(0, e.exposed - dt);
    e.buff0 = max(0, e.buff0 - dt);
    e.buff1 = max(0, e.buff1 - dt);
    e.buff2 = max(0, e.buff2 - dt);
    if (e.kind === BANNER) e.callIn -= dt;
    if (e.kind >= RIDER23) {
      if (e.kind === RIDER23) {
        if (e.mode === 1 && !e.unhorsed23) {
          e.unhorsed23 = true;
          e.speed /= 1.6;
          e.reach = 2.8;
          e.slot = 2.2;
          e.boltAway23 = 1.04;
          e.hx23 = e.x;
          e.hz23 = e.z;
          e.hdir23 = e.dir;
          e.y += 0.86 * e.size;
        }
        e.boltAway23 = max(0, e.boltAway23 - dt);
      }
      e.swing23 = max(0, e.swing23 - dt);
      if (
        e.mode ||
        game.gate ||
        routing13(game.town.red) ||
        grouping13(game.town.red) ||
        (game.town.red?.spirit <= 20 && (!game.town.red.spirit || e.id % 4 === 1))
      )
        cancel23(e);
    }
    e.clock += dt;
    if (e.mode === 1) {
      game.airborne++;
      e.vy -= 21 * dt;
      e.y += e.vy * dt;
      e.tilt += e.spin * dt;
      e.roll += e.twist * dt;
      if (e.y <= -0.46 * e.size) {
        e.mode = 2;
        e.clock = 0;
        e.y = -0.53 * e.size;
        e.tilt = PI / 2;
        e.roll = 0;
        sfx('land');
        for (let i = 0; i < 3; i++)
          emit(2, e.x, 0.16, e.z, rand(-1.4, 1.4), 0.41, rand(-1.3, 1.3), 0.47, 1.55, '#e5b88e');
      }
    } else if (e.mode === 2) {
      e.vx *= Math.exp(-5 * dt);
      e.vz *= Math.exp(-5 * dt);
      e.roll = sin(min(PI, e.clock * 7)) * 1.53;
      if (e.health <= 0) {
        if (
          e.clock > replace231(game.town.red) &&
          !game.gate &&
          pool > 0 &&
          game.town.red?.spirit > 0 &&
          (!e.escaped || game.town.red.spirit > 20)
        ) {
          spawn(e, false);
          pool--;
        }
      } else {
        let f = smooth((e.clock - (e.downFor || 0.36)) / 0.37);
        e.tilt = (PI / 2) * (1 - f);
        e.y = -0.53 * e.size * (1 - f);
        if (f >= 1) {
          e.mode = 0;
          e.downFor = 0;
        }
      }
    } else {
      if (game.gate) {
        e.vx = e.escapeX * 6;
        e.vz = e.escapeZ * 6;
        e.dir = atan2(-e.vx, -e.vz);
        e.run += dt * 16;
      } else if (e.flee) {
        // Troops of a fallen officer who chose to leave run out of the stronghold.
        let a = atan2(e.x - game.town.x, e.z - game.town.z);
        e.dir = a + PI;
        e.vx = sin(a) * 4.6;
        e.vz = cos(a) * 4.6;
        e.run += dt * 15;
        if (max(abs(e.x - game.town.x), abs(e.z - game.town.z)) > 20.9 * land251) {
          e.escaped = true;
          e.flee = false;
          e.health = 0;
          e.mode = 2;
          e.clock = 0;
          routed(game.town, 1);
        }
      } else if (redManeuver13(e, dt)) {
      } else if (
        game.town.red &&
        game.town.red.spirit <= 20 &&
        (game.town.red.spirit === 0 || e.id % 4 === 1)
      ) {
        let a = atan2(e.x - game.town.x, e.z - game.town.z);
        e.dir = a + PI;
        e.vx = sin(a) * 4;
        e.vz = cos(a) * 4;
        e.run += dt * 14;
        e.charge = e.guard = e.rockCharge = 0;
        if (max(abs(e.x - game.town.x), abs(e.z - game.town.z)) > 20.9 * land251) {
          e.escaped = true;
          e.health = 0;
          e.mode = 2;
          e.clock = 0;
          dealFallen(game.town, 1);
        }
      } else if (e.kind === BANNER) scout(e, dt);
      else if (e.kind === THROWER) lob(e, dt);
      else actionAI(e, dt);
    }
    e.x += e.vx * dt;
    e.z += e.vz * dt;
    if (!game.gate) {
      if (!game.town.post) collide252(game.town, e, e.x - e.vx * dt, e.z - e.vz * dt, 0.37, false);
      const r = game.town.post ? 44 : 62;
      e.x = clamp(e.x, game.town.x - r, game.town.x + r);
      e.z = clamp(e.z, game.town.z - r, game.town.z + r);
    } else if (abs(e.x - game.town.x) > 23 * land251 || abs(e.z - game.town.z) > 23 * land251)
      e.escaped = true;
  }
  if (game.gate) return;
  for (let i = 0; i < COUNT; i++) {
    let a = enemies[i];
    if (a.mode) continue;
    for (let j = i + 1; j < COUNT; j++) {
      let b = enemies[j],
        x = b.x - a.x,
        z = b.z - a.z,
        r = x * x + z * z;
      if (
        r < 0.95 &&
        r > 0.00001 &&
        !b.mode &&
        !((a.kind === RIDER23 && a.stage23 === 2) || (b.kind === RIDER23 && b.stage23 === 2))
      ) {
        let q = (0.9747 / sqrt(r) - 1) * min(0.5, dt * 21);
        a.x -= x * q;
        a.z -= z * q;
        b.x += x * q;
        b.z += z * q;
      }
    }
  }
}
game.powerTime = 0;
game.guardTime = 0;
game.lootNoteTime = 0;
const DROP_DELAY = 60,
  BUFF_TIME = 30;

export {
  BUFF_TIME,
  DROP_DELAY,
  attack22,
  bonus22,
  enemyAI,
  flights22,
  heroFeet,
  knock,
  range22,
  renderVolley22,
  strikeBand,
};

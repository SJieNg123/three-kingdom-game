// Nearby marching formations share the campaign's head count. Intercepting
// the front rank on open ground removes real troops from that army.
import { PI, abs, atan2, cos, dirDistance, hypot, max, min, sin } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { FIGURE, rgb } from '../render/kit.js';
import { rand, rng } from '../core/random.js';
import { sfx } from '../audio/sound.js';
import {
  COUNT,
  SPEAR,
  SWORD,
  alarm252,
  allyBlue,
  bout,
  collide252,
  contested,
  edge252,
  gear,
  hurtHero,
  joint,
  live,
  p,
  parts,
  put,
  shadows,
  unitStats,
  warn252,
} from './index.js';

const columns252 = [];
function fieldRanks252(dt) {
  columns252.length = 0;
  if (game.roundEnd || bout) return;
  for (const f of game.forces) {
    if (!f.goal || !live(f) || dirDistance(f, p) > 88) continue;
    if (!f.screen252) {
      const before = rng.seed;
      f.screen252 = Array.from({ length: 8 }, (_, k) => {
        const e = {
          id: 800 + f.id * 8 + k,
          raider: true,
          band252: f,
          size: 1,
          shown: false,
          run: k,
        };
        unitStats(e, k % 3 ? SPEAR : SWORD);
        Object.assign(e, {
          mode: 0,
          roll: 0,
          tilt: 0,
          charge: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          y: 0,
          clock: 0,
          spin: 0,
          twist: 0,
        });
        return e;
      });
      rng.seed = before;
    }
    for (let j = 0; j < f.screen252.length; j++) {
      const e = f.screen252[j];
      if (e.health <= 0 && !e.mode) {
        // A squad brings men up from the back to replace its fallen front rank.
        if (!f.patrol || f.men <= f.screen252.filter((q) => q.health > 0).length) continue;
        e.back = (e.back || 0) + dt;
        if (e.back < 1.6) continue;
        unitStats(e, j % 3 ? SPEAR : SWORD);
        Object.assign(e, {
          back: 0,
          shown: false,
          roll: 0,
          tilt: 0,
          charge: 0,
          y: 0,
          vx: 0,
          vy: 0,
          vz: 0,
        });
      }
      if (j >= f.men && !e.mode) continue;
      const a = f.dir,
        x = (j % 2 ? 1 : -1) * (j % 4 < 2 ? 0.78 : 1.18),
        z = Math.floor(j / 2) * 1.52 + 0.72;
      let tx = f.x + x * cos(a) + z * sin(a),
        tz = f.z - x * sin(a) + z * cos(a);
      if (!e.shown || dirDistance(e, f) > 23) {
        e.x = tx;
        e.z = tz;
        e.shown = true;
      }
      const ox = e.x,
        oz = e.z;
      if (e.mode) {
        e.clock += dt;
        e.vy -= dt * 21;
        e.y += dt * e.vy;
        e.tilt += e.spin * dt;
        e.roll += e.twist * dt;
        e.x += dt * e.vx;
        e.z += dt * e.vz;
        if (e.y <= 0) {
          if (e.mode === 1) {
            e.mode = 2;
            e.clock = 0;
            sfx('land');
          }
          e.y = 0;
          e.tilt = PI / 2;
          e.vx = e.vz = e.vy = e.roll = 0;
          if (e.clock > (e.downFor || 0.47)) {
            e.mode = 0;
            e.tilt = 0;
            e.wait = 0.65;
            e.downFor = 0;
          }
        }
      } else {
        e.exposed = max(0, e.exposed - dt);
        const range = dirDistance(e, p);
        let target =
          !f.blue && !contested(game.town) && range < 7 && dirDistance(f, p) < 11 ? p : null;
        // Squads that meet on the road fight the nearest soldier of the other column.
        if (!target && f.patrol?.foe?.screen252) {
          let best = 9;
          for (const q of f.patrol.foe.screen252) {
            const d = q.health > 0 && !q.mode && q.shown ? dirDistance(e, q) : 99;
            if (d < best) {
              best = d;
              target = q;
            }
          }
        }
        const fight = !!target;
        if (fight) {
          const reach = dirDistance(e, target);
          tx = target.x;
          tz = target.z;
          e.wait -= dt;
          if (e.charge) {
            const prev = e.charge;
            e.charge += dt * e.will;
            if (prev < 0.47 && e.charge >= 0.47 && reach < e.reach + 0.42) {
              if (target === p) {
                if (fighter.jumpY < 1.3) hurtHero(e.atk);
              } else {
                const a = atan2(target.x - e.x, target.z - e.z);
                Object.assign(target, {
                  mode: 1,
                  clock: 0,
                  vy: 5.2,
                  vx: sin(a) * 2.6,
                  vz: cos(a) * 2.6,
                  spin: -4.2,
                  twist: 0,
                  charge: 0,
                });
              }
            }
            if (e.charge > 0.76) {
              e.charge = 0;
              e.wait = target === p ? 1.25 : rand(0.9, 1.8);
            }
          } else if (reach < e.reach && e.wait <= 0) e.charge = 0.001;
        } else e.charge = 0;
        const dx = tx - ox,
          dz = tz - oz,
          d = hypot(dx, dz) || 0.0001;
        const step = min(max(0, d - (fight ? e.slot : 0)), dt * (fight ? 4.4 : 12));
        e.dir = fight ? atan2(-dx, -dz) : a;
        e.run += step * 2.52;
        e.x += (dx * step) / d;
        e.z += (dz * step) / d;
      }
      for (const c of game.atlas.forts) {
        if (abs(e.x - c.x) > edge252 + alarm252 || abs(e.z - c.z) > edge252 + alarm252) continue;
        if (e.health > 0 && !e.mode) warn252(c, e, f.blue);
        collide252(c, e, ox, oz, 0.47, f.blue);
      }
      columns252.push(e);
    }
  }
}
function drawRanks252(i) {
  for (const e of columns252) {
    if (i >= COUNT + 136 || dirDistance(e, p) < 1.08) continue;
    const color = e.band252.blue ? allyBlue : rgb('#ff9273'),
      step = e.mode ? 0 : 0.45 * sin(e.run);
    put(
      shadows,
      i + 1,
      e.x,
      0.022,
      e.z,
      1.55 * FIGURE,
      1.13 * FIGURE,
      1,
      '#130c06',
      false,
      -PI / 2,
    );
    put(
      parts[0],
      i,
      e.x,
      e.y + 0.79 * FIGURE,
      e.z,
      FIGURE,
      FIGURE,
      FIGURE,
      color,
      false,
      e.tilt,
      e.dir,
      e.roll,
    );
    for (let j = 0; j < 2; j++)
      joint(
        parts[1],
        2 * i + j,
        j ? 0.141 : -0.141,
        0.027,
        0,
        j ? step : -step,
        0,
        j ? 0.105 : -0.105,
        color,
      );
    gear(e, i, color);
    i++;
  }
  return i;
}
function fieldFoes252() {
  return columns252.some((e) => !e.band252.blue && e.health > 0);
}

export { columns252, drawRanks252, fieldFoes252, fieldRanks252 };

import * as T from 'three';
import { M, Model, coal, deep, matte, silver, up, v } from '../render/kit.js';
import { abs, atan2, clamp, cos, hypot, lerp, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  BANNER,
  BOW,
  COUNT,
  ELITE23,
  SHIELD,
  SPEAR,
  SWORD,
  THROWER,
  archerModel,
  batch,
  chief23,
  dummy,
  enemies,
  land251,
  parts,
  roster23,
  shieldModel,
  smokeMap,
  sprites,
  swordModel,
  townX,
  townZ,
  unitStats,
} from './index.js';

function soldiers() {
  let b = new Model(),
    iron = '#394052',
    trim = '#ab8754',
    blue = '#55313a',
    cloth = '#713433',
    skin = '#d69264';
  b.cyl(blue, 0, 0.07, 0, 0.209, 0.316, 0.352, 7, 0.82);
  b.cyl(iron, 0, 0.386, 0, 0.306, 0.211, 0.436, 8, 0.71);
  b.cyl(trim, 0, 0.201, 0, 0.237, 0.234, 0.07, 8, 0.78);
  for (let i = 0; i < 3; i++)
    b.cyl('#596174', 0, 0.311 + i * 0.089, 0, 0.247 + i * 0.019, 0.26 + i * 0.019, 0.022, 8, 0.76);
  b.cyl(blue, 0, 0.593, 0, 0.214, 0.248, 0.105, 8, 0.95);
  b.box(skin, 0, 0.761, -0.052, 0.273, 0.305, 0.267);
  b.box(coal, 0, 0.799, -0.19, 0.239, 0.031, 0.014);
  b.box(skin, 0, 0.766, -0.204, 0.05, 0.051, 0.03);
  b.box('#241f2b', 0, 0.666, -0.187, 0.204, 0.08, 0.042);
  b.cyl('#444857', 0, 0.924, 0, 0.119, 0.223, 0.223, 8);
  b.cyl(trim, 0, 0.835, 0, 0.222, 0.237, 0.039, 8);
  b.cyl(iron, 0, 0.736, 0.114, 0.198, 0.236, 0.233, 8, 0.57);
  b.cyl(trim, 0, 1.052, 0, 0.048, 0.084, 0.057, 6);
  b.line('#ae2414', v(0, 1.066, 0), v(0.025, 1.17, 0.041), 0.042, 0.08);
  b.line('#951110', v(0.025, 1.17, 0.041), v(0.057, 1.123, 0.272), 0.079, 0.019);
  for (let s of [-1, 1]) {
    b.box(iron, 0.162 * s, 0.716, -0.022, 0.067, 0.24, 0.18);
    b.line(cloth, v(s * 0.263, 0.529, 0), v(s * 0.384, 0.209, -0.087), 0.11, 0.085);

    b.cyl('#505468', s * 0.31, 0.519, 0, 0.116, 0.16, 0.173, 6, 1.22);
    b.cyl(trim, s * 0.31, 0.426, 0, 0.163, 0.163, 0.028, 6, 1.22);
    b.box(iron, s * 0.234, 0.011, 0, 0.104, 0.28, 0.349, 0, 0, s * 0.23);
  }
  parts.push(batch(b.geo(), matte, COUNT + 144, true));
  b = new Model();
  b.cyl(blue, 0, -0.192, 0, 0.123, 0.099, 0.419, 6);
  b.cyl(iron, 0, -0.533, 0.051, 0.107, 0.082, 0.34, 6, 1.04, -0.21);
  b.box(deep, 0, -0.719, 0.006, 0.196, 0.155, 0.303);
  b.cyl(trim, 0, -0.425, 0.023, 0.108, 0.109, 0.041, 6);
  parts.push(batch(b.geo(), matte, (COUNT + 144) * 2, true));
  b = new Model();
  b.line('#744328', v(0, -1.04, 0), v(0, 1.398, 0), 0.031, 0.027, 5);
  b.cyl('#bc301c', 0, 1.21, 0, 0.034, 0.074, 0.212, 5);
  b.cyl(trim, 0, 1.365, 0, 0.045, 0.039, 0.102, 6);
  b.cyl(silver, 0, 1.559, 0, 0.001, 0.073, 0.344, 4, 0.61);
  parts.push(batch(b.geo(), matte, COUNT + 144, true));
  for (let item of [swordModel(), archerModel(), shieldModel()])
    parts.push(batch(item.geo(), matte, COUNT + 144, true));
  b = new Model();
  b.cyl(iron, 0, 0, 0, 0.071, 0.091, 1, 6);
  parts.push(batch(b.geo(), matte, (COUNT + 144) * 2, true));
  b = new Model();
  b.box(skin, 0, 0, 0, 0.13, 0.129, 0.145);
  parts.push(batch(b.geo(), matte, (COUNT + 144) * 2, true));
}
soldiers();
const shadows = sprites(smokeMap, COUNT + 144 + 2, 0.91);
let p = { x: 0, z: 7, dir: 0 };
game.time = 0;
game.phase = 'ready';
game.automatic = false;
game.hitStop = 0;
game.shake = 0;
game.flash = 0;
game.hurt = 0;
game.combo = 0;
game.kills = 0;
game.record = 0;
game.comboTime = 0;
game.pop = 0;
game.ult = -1;
game.burst = false;
game.speed = 0;
game.walk = 0;
game.energy = 100;
game.hp = 100;
game.notify = 0;
function spawn(e, first) {
  let a,
    r,
    ox = townX(),
    oz = townZ();
  if (first) {
    e.callIn = rand(20, 40);
    e.stamp13 = 0;
  }
  if (first && (!game.town || (game.town.id === 0 && abs(p.z) < 19))) {
    let i = e.id;
    let row = i < 14 ? 0 : 1 + ~~((i - 14) / 20),
      j = i < 14 ? i : i - 14 - (row - 1) * 20;
    a = lerp(-1.63, 1.63, (j + rand(-0.28, 0.28)) / (row ? 19 : 13));
    r = (row ? 5.96 + row * 1.78 : 4.85) + rand(-0.47, 0.56);
    if (game.level === 0) {
      let side = i % 2 ? 1 : -1;
      e.x = p.x + side * (2.12 + (i % 9) * 0.89) + rand(-0.39, 0.39);
      e.z = p.z - 3.8 - Math.floor(i / 9) * 1.63 + rand(-0.52, 0.52);
    } else {
      if (game.level === 1) {
        a = i * 2.3999632;
        r = 4.2 + Math.sqrt(i / 144) * 12.3;
      }
      e.x = p.x + sin(a) * r;
      e.z = p.z - cos(a) * r;
    }
  } else {
    for (let i = 0; i < 48; i++) {
      e.x = ox + rand(-19, 19) * land251;
      e.z = oz + rand(-19, 19) * land251;
      let d = hypot(e.x - p.x, e.z - p.z);
      if (d > (first ? 4 : 12) && d < (first ? 38 * land251 : 22)) break;
    }
  }
  Object.assign(e, {
    x: clamp(e.x, ox - 21 * land251, ox + 21 * land251),
    z: clamp(e.z, oz - 21 * land251, oz + 21 * land251),
    y: 0,
    dir: atan2(e.x - p.x, e.z - p.z),
    run: rand(0, 6.28),
    mode: 0,
    clock: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    tilt: 0,
    roll: 0,
    charge: 0,
    wait: rand(0.4, 2),
    size: rand(0.89, 1.013),
    speed: rand(1.57, 2.85) * (game.level === 1 ? 1.31 : 1),
  });
  unitStats(
    e,
    roster23(e.id) ??
      (e.id % 24 === 6
        ? BANNER
        : e.id % 16 === 3
          ? THROWER
          : [SPEAR, SWORD, SHIELD, SPEAR, BOW, SWORD, SPEAR, SHIELD, SWORD, BOW][e.id % 10]),
  );
  if (first && e.kind === ELITE23 && !chief23(e)) {
    const c = enemies[e.id - (e.id % 48) + 10],
      s = e.id % 48 === 11 ? -1 : 1;
    e.x = clamp(c.x + cos(c.dir) * 1.6 * s + sin(c.dir), ox - 21 * land251, ox + 21 * land251);
    e.z = clamp(c.z - sin(c.dir) * 1.6 * s + cos(c.dir), oz - 21 * land251, oz + 21 * land251);
  }
}
for (let i = 0; i < COUNT; i++) {
  let e = { id: i };
  spawn(e, true);
  enemies.push(e);
}
const mat = new M(),
  local = new T.Object3D();
function joint(batch, i, x, y, z, rx, ry, rz, c) {
  local.position.set(x, y, z);
  local.rotation.set(rx, ry, rz);
  local.updateMatrix();
  mat.multiplyMatrices(dummy.matrix, local.matrix);
  batch.setMatrixAt(i, mat);
  batch.setColorAt(i, c);
}
const gearCounts = new Uint16Array(7);
function armTo(id, s, x, y, z, c) {
  let end = v(x, y, z),
    start = v(0.38 * s, 0.209, -0.087),
    delta = end.clone().sub(start);
  local.position.copy(start).lerp(end, 0.5);
  local.scale.set(1, delta.length(), 1);
  local.quaternion.setFromUnitVectors(up, delta.normalize());
  local.updateMatrix();
  mat.multiplyMatrices(dummy.matrix, local.matrix);
  parts[6].setMatrixAt(id, mat);
  parts[6].setColorAt(id, c);
  local.scale.set(1, 1, 1);
  joint(parts[7], id, x, y, z, 0, 0, 0, c);
}

export { armTo, gearCounts, joint, p, shadows, spawn };

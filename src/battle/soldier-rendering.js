// Each mesh is shared across the entire battlefield, including all three
// detachments. The hands and feet reuse the original infantry batches.
import * as T from 'three';
import { Model, black, boxG, ivory, matte, rgb, silver, v } from '../render/kit.js';
import { PI, abs, clamp, cos, hypot, lerp, min, sin, smooth } from '../core/math.js';
import { game } from '../state/game.js';
import {
  BANNER,
  BOLT23,
  BOW,
  COUNT,
  IRON23,
  RIDER23,
  SHIELD,
  SPEAR,
  THROWER,
  armTo,
  batch,
  chief23,
  flush,
  formation23,
  gearCounts,
  joint,
  p,
  parts,
  put,
  shadows,
  standards,
  stones,
} from './index.js';

const kit23 = {};
function kitBatch23(key, b, n = COUNT, mat = matte, shadow = true) {
  const obj = batch(b instanceof Model ? b.geo() : b, mat, n, shadow);
  obj.count = 0;
  kit23[key] = obj;
  return obj;
}
function resetBatches23() {
  for (const key in kit23) kit23[key].count = 0;
}
function finishBatches23() {
  for (const key in kit23) {
    let b = kit23[key];
    flush(b, b.count);
  }
}
function make23() {
  const iron = '#31344b',
    pale = '#8bacc2',
    hide = '#63382a',
    dark = '#241c23',
    red = '#b82417',
    jade = '#238b7a',
    sun = '#ffcb5d';
  let b = new Model();
  // Warhorse in a dark half-barding with a crimson saddle cloth.
  b.stone(hide, 0, 1.19, 0, 0.422, 0.47, 1.09);
  b.stone(hide, 0, 1.22, 0.57, 0.436, 0.445, 0.516);
  b.stone(hide, 0, 1.24, -0.569, 0.39, 0.485, 0.536);
  b.line(hide, v(0, 1.23, -0.62), v(0, 1.973, -1.04), 0.358, 0.225, 8);
  b.line(dark, v(0, 1.51, -0.402), v(0, 2.15, -0.99), 0.18, 0.118);
  b.line(hide, v(0, 2, -1.036), v(0, 1.61, -1.53), 0.233, 0.144, 8);
  b.stone(dark, 0, 1.615, -1.517, 0.17, 0.146, 0.156);
  b.line(sun, v(0, 1.85, -1.22), v(0, 1.794, -1.3), 0.211, 0.211, 8);
  b.line(iron, v(0, 2.126, -1.19), v(0, 1.934, -1.397), 0.154, 0.096);
  b.line(dark, v(0, 1.36, 0.939), v(0, 0.6, 1.49), 0.124, 0.197);
  b.line(dark, v(0, 0.6, 1.49), v(0, 0.24, 1.54), 0.19, 0.038);
  b.box(red, 0, 1.45, 0, 0.84, 0.224, 1.13);
  b.stone(dark, 0, 1.576, 0, 0.452, 0.177, 0.605);
  for (let s of [-1, 1]) {
    b.line(hide, v(s * 0.123, 2.075, -1), v(s * 0.163, 2.362, -0.99), 0.084, 0.009);
    b.stone(black, s * 0.188, 1.955, -1.216, 0.055, 0.05, 0.059);
    b.line(sun, v(s * 0.136, 1.67, -1.427), v(s * 0.32, 1.918, -0.31), 0.018);
    b.box(red, s * 0.396, 1.215, 0.042, 0.063, 0.664, 1.09);
    b.box(sun, s * 0.398, 0.9, 0.042, 0.073, 0.067, 1.1);
    for (let j = 0; j < 3; j++) {
      b.box(iron, s * (0.363 + j * 0.026), 1.42 - 0.14 * j, -0.69, 0.119, 0.18, 0.58);
      b.box(sun, s * (0.363 + j * 0.026), 1.34 - 0.14 * j, -0.69, 0.123, 0.026, 0.59);
    }
  }
  kitBatch23('horse', b);
  b = new Model();
  b.line(hide, v(0, 0, 0), v(0, -0.47, 0.054), 0.163, 0.095);
  b.line(dark, v(0, -0.43, 0.054), v(0, -0.97, -0.023), 0.083, 0.069);
  b.cyl(sun, 0, -0.728, 0.018, 0.09, 0.085, 0.08, 6);
  b.box(black, 0, -0.987, -0.051, 0.185, 0.142, 0.251);
  kitBatch23('legs', b, COUNT * 4);
  b = new Model();
  for (let j = 0; j < 4; j++) {
    b.cyl(
      j % 2 ? iron : '#4c5671',
      0,
      0.23 + j * 0.1,
      0,
      0.293 + j * 0.022,
      0.325 + j * 0.022,
      0.15,
      8,
      0.815,
    );
    b.cyl(pale, 0, 0.182 + j * 0.1, 0, 0.328 + j * 0.022, 0.333 + j * 0.022, 0.025, 8, 0.815);
  }
  b.cyl(iron, 0, 0.94, 0, 0.16, 0.283, 0.248, 8);
  b.cyl(pale, 0, 0.847, 0, 0.289, 0.295, 0.063, 8);
  b.box(iron, 0, 0.698, -0.185, 0.304, 0.143, 0.09);
  for (let j = -2; j <= 2; j++) b.box(pale, j * 0.05, 0.681, -0.234, 0.019, 0.113, 0.026);
  for (let s of [-1, 1]) {
    b.line(pale, v(0.176 * s, 0.899, 0), v(0.369 * s, 1.237, 0.1), 0.102, 0.007);
    for (let j = 0; j < 3; j++) {
      b.box(
        iron,
        s * (0.355 + 0.04 * j),
        0.617 - 0.108 * j,
        0,
        0.306,
        0.151,
        0.508,
        0,
        0,
        -s * 0.22,
      );
      b.box(
        pale,
        s * (0.355 + 0.04 * j),
        0.558 - 0.108 * j,
        0,
        0.329,
        0.026,
        0.524,
        0,
        0,
        -s * 0.22,
      );
      b.box(iron, s * (0.264 + 0.023 * j), 0.111 - 0.115 * j, 0, 0.197, 0.157, 0.45);
    }
  }
  b.stone(sun, 0, 0.514, -0.324, 0.092, 0.122, 0.046);
  kitBatch23('coat', b);
  b = new Model();
  b.cyl(hide, 0, 0.24, 0, 0.048, 0.049, 1.72, 7);
  b.box(iron, 0, 0.956, 0, 0.806, 0.329, 0.334);
  for (let s of [-1, 1]) {
    b.box(pale, 0.322 * s, 0.956, 0, 0.139, 0.405, 0.396);
    b.box(sun, 0.182 * s, 0.956, 0, 0.036, 0.348, 0.345);
  }
  b.stone(sun, 0, 0.956, -0.168, 0.093, 0.099, 0.041);
  kitBatch23('maul', b);
  b = new Model();
  b.box(hide, 0, 0, 0, 0.132, 0.119, 1.21);
  b.box(jade, 0, 0.09, -0.19, 0.222, 0.177, 0.398);
  b.line(sun, v(0, 0.185, 0.23), v(0, 0.185, -0.819), 0.018);
  b.line(silver, v(0, 0.185, -0.78), v(0, 0.185, -0.955), 0.059, 0.002);
  for (let s of [-1, 1]) {
    b.line(sun, v(0, 0, -0.5), v(s * 0.412, 0, -0.44), 0.064, 0.041);
    b.line(jade, v(s * 0.412, 0, -0.44), v(s * 0.69, 0, -0.2), 0.051, 0.025);
    b.line(ivory, v(s * 0.69, 0, -0.2), v(0, 0.113, 0.239), 0.009);
  }
  kitBatch23('bow', b);
  b = new Model();
  b.cyl(jade, 0, 0.881, 0, 0.23, 0.241, 0.093);
  b.box(jade, 0, 0.148, 0.234, 0.502, 0.849, 0.152);
  for (let j = -2; j <= 2; j++)
    b.line(ivory, v(j * 0.066, 0.35, 0.285), v(j * 0.114, 0.91, 0.366), 0.024);
  b.cyl(jade, 0, 0.58, 0, 0.26, 0.248, 0.102, 8, 1.05);
  kitBatch23('pack', b);
  b = new Model();
  b.cyl(sun, 0, 0.872, 0, 0.24, 0.251, 0.086);
  b.stone(sun, 0, 0.951, -0.216, 0.069, 0.161, 0.042);
  b.cyl(red, 0, 0.573, 0, 0.282, 0.284, 0.14);
  b.cyl(sun, 0, 0.207, 0, 0.262, 0.27, 0.083);
  for (let s of [-1, 1]) {
    b.line(sun, v(0.14 * s, 0.89, 0), v(0.362 * s, 1.176, 0.178), 0.089, 0.007);
    b.cyl(sun, s * 0.321, 0.554, 0, 0.135, 0.192, 0.194, 7, 1.23);
    b.tri(v(0.356 * s, 0.55, 0.18), v(0.373 * s, -0.356, 0.527), v(0, 0.54, 0.18), red);
    b.tri(v(0, 0.54, 0.18), v(0.373 * s, -0.356, 0.527), v(0, -0.417, 0.532), red);
  }
  kitBatch23('mantle', b);
  b = new Model();
  b.line(red, v(0, 1.02, 0.03), v(0, 1.556, 0.208), 0.069, 0.148);
  b.line(red, v(0, 1.556, 0.208), v(0, 1.426, 0.777), 0.151, 0.01);
  b.cyl(sun, 0, 0.478, 0, 0.353, 0.31, 0.207, 8, 0.87);
  kitBatch23('crest', b);
  const signal = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.73,
    depthWrite: false,
    side: T.DoubleSide,
  });
  kitBatch23('warning', boxG, COUNT * 3, signal, false);
  kitBatch23('circle', new T.RingGeometry(0.9, 1, 40), COUNT * 2, signal, false);
  kitBatch23('seal', new T.OctahedronGeometry(0.166), COUNT, new T.MeshBasicMaterial(), false);
}
make23();
function attach23(key, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const b = kit23[key];
  joint(b, b.count++, x, y, z, rx, ry, rz, c);
}
function warn23(e) {
  const dx = -sin(e.dir),
    dz = -cos(e.dir),
    b = kit23.warning,
    r = kit23.circle;
  if (e.kind === IRON23) {
    const x = e.x + dx * 2.35,
      z = e.z + dz * 2.35;
    put(r, r.count++, x, 0.054, z, 1.87, 1.87, 1, '#ff7721', false, -PI / 2);
    const size = 1.87 * (1 - e.lane23 / e.gap23);
    put(r, r.count++, x, 0.062, z, size, size, 1, '#ffdc86', false, -PI / 2);
  } else if (e.lock23 === p && e.stage23 === 1) {
    const horse = e.kind === RIDER23,
      len = horse ? e.travel23 : 21;
    const x = e.x + dx * len * 0.5,
      z = e.z + dz * len * 0.5;
    for (let s of horse ? [-1, 1] : [0])
      put(
        b,
        b.count++,
        x - dz * s,
        0.055,
        z + dx * s,
        0.061,
        0.024,
        len,
        horse ? '#ff4d20' : '#a1ff83',
        false,
        0,
        e.dir,
      );
  }
}
function body23(e, i, c, k, stride) {
  const riding = e.kind === RIDER23 && !e.mode && !e.unhorsed23,
    heavy = e.kind === IRON23;
  const rush = e.stage23 === 2 && riding,
    jolt = riding ? 0.059 * abs(sin(e.run)) : 0;
  put(
    shadows,
    i + 1,
    e.x,
    0.017,
    e.z,
    1.67 * k,
    (riding ? 3.32 : 1.39) * k,
    1,
    '#160b09',
    false,
    -PI / 2,
    0,
    e.dir,
  );
  if (riding || e.boltAway23 > 0) {
    const h = kit23.horse,
      leg = kit23.legs,
      loose = !riding;
    const yaw = loose ? e.hdir23 : e.dir,
      d = loose ? (1.04 - e.boltAway23) * 8.1 : 0;
    const q = loose ? k * smooth(e.boltAway23 / 0.36) : k;
    put(
      h,
      h.count++,
      loose ? e.hx23 - sin(yaw) * d : e.x,
      k * jolt,
      loose ? e.hz23 - cos(yaw) * d : e.z,
      q,
      q,
      q,
      '#ffffff',
      false,
      0,
      yaw,
    );
    for (let s of [-1, 1])
      for (let n of [-1, 1]) {
        let phase = e.run + 2 * d + (s === 1 ? PI : 0) + (n === 1 ? PI : 0);
        let a =
          sin(phase) *
          (rush || loose ? 0.77 : 0.43) *
          (loose ? 1 : min(1, hypot(e.vx, e.vz) * 0.47));
        joint(
          leg,
          leg.count++,
          s * 0.248,
          1.04 + abs(a) * 0.082,
          n * 0.601,
          a,
          0,
          s * 0.072,
          rgb('#ffffff'),
        );
      }
  }
  const f = e.mode
    ? 0
    : heavy && e.stage23
      ? 0.16
      : rush
        ? 0.31
        : 0.12 * sin(PI * clamp(e.charge / 0.55));
  put(
    parts[0],
    i,
    e.x,
    e.y + (riding ? 1.66 + jolt : 0.789 - stride * stride * 0.23) * k,
    e.z,
    k,
    k,
    k,
    c,
    false,
    e.tilt - f,
    e.dir,
    e.roll,
  );
  for (let s = 0; s < 2; s++)
    joint(
      parts[1],
      2 * i + s,
      (s ? 1 : -1) * (riding ? 0.278 : 0.141),
      0.027,
      0,
      riding ? 0.54 : s ? stride : -stride,
      0,
      (s ? 1 : -1) * (riding ? 0.55 : 0.105),
      c,
    );
}
function arms23(e, i, c) {
  const white = rgb('#ffffff'),
    t = e.charge;
  let rx = 0.29,
    ry = 0.31,
    rz = -0.338,
    lx = -rx,
    ly = ry,
    lz = rz;
  if (e.kind === RIDER23) {
    let a =
      e.stage23 === 2 ? 1 : e.stage23 ? 1 - e.lane23 / e.gap23 : sin(PI * clamp((t - 0.33) / 0.43));
    rz -= a * 0.29;
    ry += a * 0.155;
    rx = 0.424;
    joint(parts[2], gearCounts[2]++, rx, ry, rz, -0.33 - 1.3 * a, -0.1, 0.21, c);
  } else if (e.kind === IRON23) {
    attach23('coat', white);
    const raise = e.stage23 ? smooth(1 - e.lane23 / e.gap23) : 0,
      down = e.swing23 ? sin(PI * clamp(e.swing23 / 0.5)) : 0;
    rx = 0.154;
    lx = -0.15;
    ry = ly = 0.32 + 0.59 * raise - 0.29 * down;
    rz = lz = -0.43 - 0.26 * down;
    attach23(
      'maul',
      white,
      0,
      ry,
      rz,
      -0.32 + 0.88 * raise - 1.34 * down,
      0,
      e.guard ? 1.36 : 0.49,
    );
  } else if (e.kind === BOLT23) {
    attach23('pack', white);
    rx = 0.125;
    lx = -0.09;
    ry = ly = e.stage23 ? 0.454 : 0.224;
    lz = -0.626;
    rz = -0.198;
    attach23(
      'bow',
      white,
      0,
      ry,
      -0.44,
      e.stage23 ? -0.16 * clamp(e.swing23 / 0.14) : -0.394,
      0,
      0,
    );
  } else {
    attach23('mantle', white);
    if (chief23(e)) {
      attach23('crest', white);
      if (!e.mode && !game.gate)
        attach23(
          'seal',
          rgb('#ffd654'),
          0,
          1.98 + 0.09 * sin(game.time * 4),
          0,
          0,
          game.time * 3,
          0.23,
        );
    } else if (!e.mode && formation23(e) > 1)
      attach23('circle', rgb('#ffd763'), 0, -0.736, 0, -PI / 2);
    const cut = sin(PI * clamp((t - 0.17) / 0.46));
    rx -= cut * 0.39;
    rz -= 0.29 * cut;
    ly += cut * 0.29;
    joint(parts[3], gearCounts[3]++, rx, ry, rz, -0.57 - cut * 1.25, 0, -0.65 + cut * 1.19, c);
    joint(parts[3], gearCounts[3]++, lx, ly, lz, -0.36 + 0.56 * cut, 0, 0.57 - 0.74 * cut, c);
  }
  armTo(i * 2, 1, rx, ry, rz, c);
  armTo(i * 2 + 1, -1, lx, ly, lz, c);
}

function gear(e, i, c) {
  let t = e.charge,
    lift = e.guard > 0 ? 1 : 0,
    swipe = sin(PI * clamp((t - 0.12) / 0.51));
  let rx = 0.327,
    ry = 0.328,
    rz = -0.346,
    lx = -0.327,
    ly = 0.328,
    lz = -0.346;
  if (e.kind >= RIDER23) return arms23(e, i, c);
  if (e.kind === BANNER) {
    let a = sin(e.raising * 10);
    ry += e.raising ? 0.36 : 0.05;
    joint(
      standards,
      game.flagCount++,
      rx,
      ry,
      rz,
      -0.12,
      0.29 * sin(game.time * 3 + e.id),
      e.raising ? a * 0.93 : 0.14 * sin(game.time * 2 + e.id),
      rgb('#ffffff'),
    );
  } else if (e.kind === THROWER) {
    let lift = e.rockCharge ? smooth((2.73 - e.rockCharge) / 1.22) : 0;
    ry = ly = e.rockCharge ? lerp(-0.19, 1.08, lift) : 0.1;
    rz = lz = lerp(-0.52, -0.08, lift);
    if (e.rockCharge) joint(stones, game.stoneCount++, 0, ly + 0.036, lz, 0, e.id, 0, c);
  } else if (e.kind === SPEAR) {
    let thrust = sin(PI * clamp((t - 0.33) / 0.43));
    rz -= 0.237 * thrust;
    joint(
      parts[2],
      gearCounts[2]++,
      rx,
      ry,
      rz,
      0.43 + 0.16 * sin(e.id) + 0.055 * sin(e.run) + 1.14 * thrust,
      0,
      0.14 * sin(e.id * 6),
      c,
    );
  } else if (e.kind === BOW) {
    let aim = smooth(t / 0.36) * (1 - smooth((t - 0.67) / 0.27));
    lx += 0.26 * aim;
    ly += 0.246 * aim;
    lz -= 0.255 * aim;
    rx -= 0.22 * aim;
    ry += 0.25 * aim;
    rz += 0.19 * aim;
    joint(parts[4], gearCounts[4]++, lx, ly, lz, 0, 0.3 * (1 - aim), 0.43 * (1 - aim), c);
  } else {
    let cut = smooth((t - 0.18) / 0.26) * (1 - smooth((t - 0.48) / 0.153));
    rx += 0.14 * swipe - 0.41 * cut;
    ry += 0.32 * swipe - 0.24 * cut;
    rz -= 0.26 * swipe;
    joint(
      parts[3],
      gearCounts[3]++,
      rx,
      ry,
      rz,
      0.37 + cut * 1.53 - swipe * 0.38,
      0,
      -0.45 + cut * 1.58,
      c,
    );
    if (e.kind === SHIELD) {
      lx += 0.264 * lift;
      ly += 0.163 * lift - 0.118;
      lz -= 0.152 * lift;
      joint(
        parts[5],
        gearCounts[5]++,
        lx,
        ly,
        lz - 0.096,
        -0.23 * (1 - lift),
        0.79 * (1 - lift),
        0,
        lift ? rgb('#ffefd1') : c,
      );
    }
  }
  armTo(i * 2, 1, rx, ry, rz, c);
  armTo(i * 2 + 1, -1, lx, ly, lz, c);
}

export { body23, finishBatches23, gear, resetBatches23, warn23 };

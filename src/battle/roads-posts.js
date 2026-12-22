import * as T from 'three';
import {
  Model,
  brick,
  canvas,
  gold,
  group,
  mesh,
  rim,
  scene,
  tex,
  tile,
  tone,
  v,
  wood,
} from '../render/kit.js';
import { abs, dirDistance, max } from '../core/math.js';
import { game } from '../state/game.js';
import { pick, rand } from '../core/random.js';
import { fortMaterial, ground, hideForeground } from './index.js';

function routeDecor(road, a, b, model) {
  let length = dirDistance(a, b),
    dx = (b.x - a.x) / length,
    dz = (b.z - a.z) / length,
    kind = road.type;
  for (let i = 27; i < length - 24; i += kind === 1 ? 12 : 7) {
    let x = a.x + dx * i,
      z = a.z + dz * i;
    if (game.atlas.cities.some((c) => !c.post && max(abs(c.x - x), abs(c.z - z)) < 31)) continue;
    if (kind === 1) {
      for (let sign of [-1, 1]) {
        let d = v(x - dx * 0.64, 0.012, z - dz * 0.64),
          e = v(x + dx * 0.64 + sign * dz * 0.82, 0.012, z + dz * 0.64 - sign * dx * 0.82);
        model.line('#e3bd6f', d, e, 0.074, 0.074, 4);
      }
    }
    for (let sign of [-1, 1]) {
      let r = kind === 4 ? 6.4 : 9 + rand(0, 2),
        X = x + dz * sign * r,
        Z = z - dx * sign * r;
      if (kind === 2 && i % 3 === 0) {
        model.line(wood, v(X, -2, Z), v(X, 5, Z), 0.45, 0.29);
        model.stone(pick(['#e77618', '#c33411', '#f59531']), X, 5, Z, 3.3, 2.6, 3.1);
        model.stone('#9b2109', X - 1, 4, Z, 2.7, 1.64, 2);
      } else if (kind === 3 && i % 4 === 0) {
        model.stone('#473a3c', X, -1, Z, 3.6, rand(1.4, 3), 1.52);
        model.stone('#78604c', X, 0, Z, 1.48, rand(0.7, 2), 1.24);
      } else if (kind === 4) {
        model.cyl(wood, X, 0.62, Z, 0.098, 0.166, 1.58, 5);
      }
    }
  }
}
// Camp life in the free corners beside the tents: bonfires with firewood,
// weapon racks and food. Bigger camps have more of each. Bonfire positions are
// kept so their flames can be drawn.
function campProps(c, b) {
  c.campfires = [];
  const sides = c.size ? [-1, 1] : [-1];
  for (const s of sides) {
    const x = s * 12.6,
      z = 9.9;
    c.campfires.push([x, z]);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      b.box(
        '#6d6662',
        x + Math.cos(a) * 1.05,
        0.13,
        z + Math.sin(a) * 1.05,
        0.42,
        0.26,
        0.36,
        0,
        -a,
        0,
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.4;
      b.line(
        '#5a3518',
        v(x + Math.cos(a) * 0.85, 0.1, z + Math.sin(a) * 0.85),
        v(x - Math.cos(a) * 0.85, 0.45, z - Math.sin(a) * 0.85),
        0.11,
      );
    }
    b.cyl('#ff7b1c', x, 0.2, z, 0.5, 0.62, 0.12, 9);
    // Firewood stacked beside the fire.
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 3 - row; k++) {
        const y = 0.17 + row * 0.3,
          u = s * 17.6 + (k - (2 - row) / 2) * 0.33;
        b.line(row % 2 ? '#7a4b25' : '#8c5a2e', v(u, y, z - 1.3), v(u, y, z + 1.3), 0.15);
      }
  }
  // Weapon racks behind the tents, along the fence.
  for (const s of c.size ? [-1, 1] : [1]) {
    const x = s * 15,
      z = 20.3;
    for (const t of [-1, 1]) b.cyl(wood, x + t * 1.9, 0.8, z, 0.08, 0.1, 1.6, 6);
    for (const y of [0.45, 1.45]) b.box(wood, x, y, z, 4.1, 0.12, 0.14);
    for (let k = 0; k < 5; k++) {
      const u = x - 1.5 + k * 0.75;
      b.line('#6b4426', v(u, 0, z + 0.32), v(u + 0.04, 2.55, z - 0.12), 0.045);
      b.line(
        k % 2 ? gold : '#b9b8b0',
        v(u + 0.04, 2.5, z - 0.11),
        v(u + 0.05, 2.95, z - 0.17),
        0.075,
        0.005,
        4,
      );
    }
  }
  // Food: sacks of grain and crates, more in bigger camps.
  for (const s of c.size === 2 ? [-1, 1] : [1]) {
    const x = s * 20.6;
    for (let i = 0; i < 4 + 2 * c.size; i++)
      b.ball(
        '#c6a26a',
        x + (i % 2) * 0.55 * -s,
        0.36 + Math.floor(i / 4) * 0.55,
        12.6 + (i % 4) * 0.8,
        0.5,
        0.36,
        0.42,
      );
    b.box('#8a5a32', x, 0.45, 17.6, 1.1, 0.9, 1.1);
    b.box('#6a4024', x, 0.92, 17.6, 1.16, 0.06, 1.16);
  }
}
function makePost(c, root) {
  let b = new Model();
  let pad = mesh(new T.BoxGeometry(48.8, 1.55, 48.8), ground.material, root, false);
  pad.position.y = -0.784;
  pad.receiveShadow = true;
  function wall(x, z, width, rot) {
    for (let i = -width; i <= width; i += 1.48) {
      let u = x + i * (1 - rot),
        w = z + rot * i;
      b.cyl('#62331b', u, 0.87, w, 0.22, 0.26, 2.12, 6);
      b.cyl('#cf9953', u, 2.18, w, 0.001, 0.225, 0.54, 6);
    }
    for (let h of [0.67, 1.48])
      b.box('#4c2620', x, h, z, rot ? 0.25 : width * 2.14, 0.17, rot ? width * 2.14 : 0.25);
  }
  function tent(x, z) {
    for (let i of [-1, 1]) {
      b.box('#ac7649', x + i * 1.78, 1.52, z, 4.83, 0.18, 5.4, 0, 0, -0.72 * i);
      b.box('#efd09b', x + i * 1.78, 1.62, z, 4.86, 0.19, 0.19, 0, 0, -0.72 * i);
    }
    b.cyl(wood, x, 1.78, z + 2.6, 0.086, 0.112, 3.62, 7);
  }
  function kiln(x, z, high) {
    let h = high ? 7.6 : 2.1;
    for (let s of [-1, 1])
      for (let t of [-1, 1]) b.cyl(wood, x + s * 2, h * 0.5, z + t * 2, 0.18, 0.26, h + 0.44, 7);
    b.box(wood, x, h, z, 5.6, 0.58, 5.6);
    b.box('#b8804d', x, h + 0.26, z, 5.75, 0.12, 5.75);
    if (high) {
      b.box('#391c15', x, h + 0.96, z, 3.32, 1.32, 3.32);
      b.cyl('#240f09', x, h + 1.52, z, 1.76, 1.23, 0.78, 9);
      for (let a of [-1, 1])
        for (let t of [-1, 1]) {
          b.line('#884320', v(x + a * 2, 0, z + t * 2), v(x - a * 2, h, z + t * 2), 0.146);
          b.line('#884320', v(x + a * 2, 0, z + t * 2), v(x + a * 2, h, z - t * 2), 0.146);
        }
      for (let y of [h - 0.42, h + 0.19]) b.box('#dea450', x, y, z, 5.72, 0.12, 5.72);
    } else {
      for (let s of [-1, 1]) b.box(tile, x + s * 1.8, h + 1, z, 4.36, 0.28, 6.15, 0, 0, -0.44 * s);
      b.box(gold, x, h + 1.97, z, 0.25, 0.22, 6.43);
    }
  }
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      wall(s * 15.6, t * 22.5, 7, 0);
      wall(s * 22.5, t * 15.6, 7, 1);
    }
    tent(s * 15, 15);
    if (c.post === 1) {
      for (let k of [12, 16, 20]) {
        b.cyl('#c28c46', s * k, 1.89, -16, 1.72, 1.84, 3.78, 12);
        for (let y of [0.4, 2, 3.6]) b.cyl(wood, s * k, y, -16, 1.846, 1.842, 0.171, 12);
        b.cyl('#e1ad59', s * k, 4.64, -16, 0.13, 2.18, 1.88, 12);
      }
      for (let i = 0; i < 10; i++)
        b.ball(
          '#c1965d',
          s * (12 + (i % 3)),
          0.39 + Math.floor(i / 3) * 0.68,
          -11,
          0.66,
          0.418,
          0.59,
        );
    } else kiln(s * (c.post === 3 ? 10 : 16), -16, c.post === 3);
    if (c.post === 2) {
      for (let h of [1, 2.23]) b.box(wood, 14 * s, h, -8, 6, 0.15, 0.15);
      for (let k of [11, 14, 17]) b.cyl(wood, k * s, 1.28, -8, 0.12, 0.15, 2.6, 7);
      for (let k = 0; k < 3; k++) {
        b.box('#c9974f', (12 + 1.74 * k) * s, 0.47, -10, 1.38, 0.92, 1.44);
        b.box('#754629', (12 + 1.74 * k) * s, 0.53, -10, 1.42, 0.085, 1.45);
      }
    }
    for (let z of [-9, 9]) {
      let x = s * 8;
      b.cyl(wood, x, 3.7, z, 0.08, 0.104, 7.4, 8);
      b.cyl(gold, x, 7.63, z, 0.001, 0.156, 0.57, 6);
      b.box(gold, x, 7.13, z, 2.66, 0.098, 0.095);
      let f = mesh(
        new T.PlaneGeometry(2.4, 4.22, 7, 12),
        new T.MeshLambertMaterial({ map: game.redCloth, side: T.DoubleSide, alphaTest: 0.3 }),
        root,
        false,
      );
      f.position.set(x, 5, z);
      f.material.onBeforeCompile = hideForeground;
      c.banners.push(f);
    }
  }
  campProps(c, b);
  b.add(root, fortMaterial, false);
  // The gate sign is visible on both approaches.
  let sig = canvas(512, 142);
  sig.fillStyle = '#261609';
  sig.fillRect(0, 0, 512, 142);
  sig.strokeStyle = '#d0a055';
  sig.lineWidth = 6;
  sig.strokeRect(6, 6, 500, 130);
  sig.textAlign = 'center';
  sig.fillStyle = '#ffe9ae';
  sig.font = '100px war';
  sig.fillText(c.name, 256, 105);
  let sign = mesh(
    new T.PlaneGeometry(6.1, 1.69),
    new T.MeshBasicMaterial({ map: tex(sig) }),
    root,
    false,
  );
  sign.position.set(0, 6.2, -20.5);
  let frame = new Model();
  for (let s of [-1, 1]) frame.cyl(wood, 3.36 * s, 3.65, -20.6, 0.12, 0.19, 7.3, 6);
  frame.box(tile, 0, 7.27, -20.56, 8.4, 0.42, 1.8);
  frame.box(gold, 0, 7.02, -20.51, 8.53, 0.077, 1.91);
  frame.add(root, fortMaterial, false);
}

game.atlas = null;
game.town = null;
game.goalTown = null;
game.haste = 0;
game.route = [];
game.pathIndex = 0;
game.retreatTime = 0;
game.tripClock = 0;
game.mapOpen = false;
game.armyHere = false;
const townX = () => game.town?.x || 0,
  townZ = () => game.town?.z || 0;
const townRoot = group(scene),
  propsRoot = group(scene);
game.zhuCloth = undefined;
game.guanCloth = undefined;
game.towerPrefab = undefined;
game.redCloth = undefined;
game.blueCloth = undefined;
game.localObstacles = [];
let mapLayer = null,
  travelDir = 0,
  heading = '';
game.mapAge = 0;
game.guide = null;
const navNodes = [],
  walkZones = [];
function point(x, z) {
  let existing = navNodes.find((n) => n.x === x && n.z === z);
  if (existing) return existing;
  let n = { x, z, edges: [] };
  navNodes.push(n);
  return n;
}

function layRoad(a, b, stone, road) {
  let width = road.type === 4 ? 4.38 : road.type === 3 ? 4.68 : 5.55;
  let w = abs(b.x - a.x),
    d = abs(b.z - a.z),
    x = (a.x + b.x) / 2,
    z = (a.z + b.z) / 2;
  a.edges.push(b);
  b.edges.push(a);
  walkZones.push({ x, z, w: w / 2 + width, d: d / 2 + width });
  stone.box(game.level === 1 ? wood : brick, x, -0.49, z, w + 12.45, 0.86, d + 12.45);
  let u = w === 0 ? 1 : 0,
    dx = Math.sign(b.x - a.x),
    dz = Math.sign(b.z - a.z);
  for (let i = 0; i <= w + d; i += 2) {
    let xx = a.x + i * dx,
      zz = a.z + i * dz;
    if (game.atlas.cities.some((c) => abs(xx - c.x) < 24 && abs(zz - c.z) < 24)) continue;
    let mat =
      road.type === 1
        ? pick(['#a48d71', '#b1936b'])
        : road.type === 2
          ? pick(['#704a2c', '#633829'])
          : game.level === 1
            ? pick(['#714534', '#88523b', '#693e32'])
            : pick(['#8f735d', '#88715b', '#86705f']);
    let n = game.level === 1 ? 1 : 4;
    for (let k = 0; k < n; k++) {
      let off = ((k - (n - 1) / 2) * 13.2) / n;
      stone.box(
        tone(mat, rand(0.95, 1.06)),
        xx + u * off,
        -0.425,
        zz + (1 - u) * off,
        u ? 13.2 / n - 0.03 : 1.96,
        0.82,
        u ? 1.96 : 13.2 / n - 0.03,
      );
    }
    if (game.level === 1)
      for (let m of [-0.5, 0, 0.5])
        stone.box(
          '#482d23',
          xx + dx * m,
          -0.02,
          zz + dz * m,
          u ? 12.4 : 0.039,
          0.02,
          u ? 0.039 : 12.4,
        );
    for (let s of [-1, 1]) {
      let bx = xx + 6.14 * s * u,
        bz = zz + 6.14 * s * (1 - u);
      if (
        walkZones.some((r) =>
          r.x !== x || r.z !== z ? abs(bx - r.x) < r.w && abs(bz - r.z) < r.d : false,
        )
      )
        continue;
      if (i < 7 || i > w + d - 7 || i % 18 !== 0) continue;
      stone.box(game.level === 1 ? wood : brick, bx, 0.12, bz, 0.46, 0.24, 0.46);
      if (i % 6 === 0) {
        stone.cyl(wood, bx, 0.71, bz, 0.14, 0.19, 1.48, 6);
        stone.cyl(rim, bx, 1.39, bz, 0.2, 0.18, 0.18, 6);
        if (i % 18 === 0) {
          stone.box(wood, bx, 2.19, bz, 0.16, 1.78, 0.16);
          stone.box(game.level === 1 ? '#ffb43e' : '#be2012', bx, 3.13, bz, 0.68, 1.1, 0.68);
          for (let h of [2.58, 3.13, 3.68]) stone.box(gold, bx, h, bz, 0.75, 0.073, 0.75);
          stone.cyl(tile, bx, 3.87, bz, 0.13, 0.76, 0.44, 4);
        }
      }
    }
  }
}

export {
  layRoad,
  campProps,
  makePost,
  navNodes,
  point,
  propsRoot,
  routeDecor,
  townRoot,
  townX,
  townZ,
  walkZones,
};

import * as T from 'three';
import { Model, camera, canvas, group, rgb, scene, tex, v } from '../render/kit.js';
import { cos, hypot, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { pick, rand } from '../core/random.js';
import { braziers, depth11, flags, follow, land251, propsRoot, street25 } from './index.js';

function radial(stops) {
  let c = canvas(128, 128),
    g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
  for (let [a, b] of stops) g.addColorStop(a, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return tex(c);
}
const glowMap = radial([
    [0, '#fff'],
    [0.15, '#ffef98dc'],
    [0.41, '#ff832957'],
    [1, '#ff600000'],
  ]),
  smokeMap = radial([
    [0, '#ffffffbf'],
    [0.55, '#ffffff51'],
    [1, '#ffffff00'],
  ]);
function batch(g, m, n, shadow = false) {
  let a = new T.InstancedMesh(g, m, n);
  a.castShadow = shadow;
  a.receiveShadow = shadow;
  a.frustumCulled = false;
  a.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(a);
  return a;
}
const paper = new T.PlaneGeometry(1, 1);
function sprites(t, n, opacity = 1, add = false) {
  let b = batch(
    paper,
    new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      opacity,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    }),
    n,
  );
  b.renderOrder = add ? 4 : 1;
  return b;
}
let dummy = new T.Object3D();
function put(b, i, x, y, z, w, h, d, c, bill = false, rx = 0, ry = 0, rz = 0) {
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  if (bill) dummy.quaternion.copy(camera.quaternion);
  else dummy.rotation.set(rx, ry, rz);
  dummy.updateMatrix();
  b.setMatrixAt(i, dummy.matrix);
  if (c) b.setColorAt(i, rgb(c));
}
function flush(b, n) {
  b.count = n;
  b.instanceMatrix.needsUpdate = true;
  if (b.instanceColor) b.instanceColor.needsUpdate = true;
}
let flameGlow = sprites(glowMap, 220, 1, true),
  smoke = sprites(smokeMap, 270, 0.145),
  flames = batch(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 240);
function weather(time) {
  let k = 0,
    j = 0,
    f = 0;
  for (let c of game.atlas.cities)
    if (c.post === 3 && c.linked && c.fort.visible) {
      for (let s of [-1, 1]) {
        let x = c.x + s * 10 * land251,
          z = c.z - 16 * land251,
          y = 9.3 * land251;
        if (f + 28 > 240 || j + 24 > 270) continue;
        put(flameGlow, k++, x, y + 0.92, z, 7.6, 8 + 0.71 * sin(time * 8), 1, '#ff9428', true);
        for (let n = 0; n < 28; n++) {
          let t = (n / 28 + time * 0.83) % 1,
            l = 1 - t;
          put(
            flames,
            f++,
            x + sin(53 * n) * 1.44 * l + t * 0.51,
            y + 2.8 * t,
            z + cos(31 * n) * 1.3 * l,
            0.61 * l,
            0.83 * l + 0.31,
            0.58 * l,
            n % 3 ? '#ff7d13' : '#ffde6a',
            false,
            0,
            0,
            0.3 * sin(n),
          );
        }
        for (let n = 0; n < 24; n++) {
          let t = (n / 24 + time * 0.116) % 1,
            w = 1.91 + 4 * t;
          put(
            smoke,
            j++,
            x + 0.58 * sin(n) + 6 * t * t,
            y + 2 + 12 * t,
            z,
            w,
            w * 1.31,
            1,
            '#493e3b',
            true,
          );
        }
      }
    }
  for (let { x, z } of braziers) {
    x += propsRoot.position.x;
    z += propsRoot.position.z;
    if (street25() && depth11(game.town.siege.port, { x, z }) > 0) continue;
    if (
      (x - camera.position.x) * sin(follow.view) + (z - camera.position.z) * cos(follow.view) >
        -1 ||
      hypot(x - camera.position.x, z - camera.position.z) < 3.2
    )
      continue;
    let h = 1.6 + 0.17 * sin(time * 13 + x);
    put(flameGlow, k++, x, 2.23, z + 0.1, 2.3, h * 1.72, 1, '#ffac48', true);
    for (let i = 0; i < 11; i++) {
      let t = (time * 1.76 + i / 11) % 1,
        u = 1 - t;
      put(
        flames,
        f++,
        x + 0.28 * sin(i * 5 + time) * u + 0.28 * t * t,
        1.89 + t * 0.95,
        z + cos(i * 4) * 0.25,
        0.18 * u,
        0.31 * u + 0.12,
        0.14 * u,
        i % 2 ? '#ff8016' : '#ffeb60',
        false,
        0.3,
        0,
        -t * 0.67,
      );
    }
    for (let i = 0; i < 13; i++) {
      let t = (time * 0.19 + i / 13) % 1,
        w = 0.7 + 3 * t;
      put(
        smoke,
        j++,
        x + 3.3 * t * t + 0.28 * sin(i * 26 + time),
        2.52 + t * 6,
        z,
        w,
        1.32 * w,
        1,
        '#795547',
        true,
      );
    }
  }
  // Camp bonfires burn wherever the camera is near.
  for (const c of game.atlas?.cities || []) {
    if (
      !c.campfires ||
      !c.fort.visible ||
      hypot(c.x - camera.position.x, c.z - camera.position.z) > 95
    )
      continue;
    for (const [u, w] of c.campfires) {
      const x = c.x + u * land251,
        z = c.z + w * land251;
      if (f > 228 || k > 214) break;
      put(flameGlow, k++, x, 0.9, z, 3.1, 2.6 + 0.3 * sin(time * 11 + x), 1, '#ffa040', true);
      for (let i = 0; i < 9; i++) {
        let t = (time * 1.5 + i / 9) % 1,
          q = 1 - t;
        put(
          flames,
          f++,
          x + 0.45 * sin(i * 5 + time) * q,
          0.3 + t * 1.25,
          z + 0.45 * cos(i * 4 + time) * q,
          0.3 * q,
          0.5 * q + 0.15,
          0.24 * q,
          i % 2 ? '#ff7a12' : '#ffe35a',
          false,
          0.3,
          0,
          -t * 0.6,
        );
      }
    }
  }
  flush(flameGlow, k);
  flush(smoke, j);
  flush(flames, f);
  for (let { o, a, copy, h, seed } of flags) {
    o.visible = hypot(o.position.x - camera.position.x, o.position.z - camera.position.z) > 4;
    if (!o.visible) continue;
    for (let i = 0; i < a.count; i++) {
      let x = copy[i * 3],
        y = copy[3 * i + 1],
        r = -y / h,
        t = seed - time * 3.6 + r * 7;
      a.setXYZ(
        i,
        x + r * (0.69 + sin(t) * 0.28),
        y + 0.11 * r * sin(x + t),
        r * (0.46 * sin(t + x * 2.7) + 0.32 * sin(t * 2.4 - x * 5)),
      );
    }
    a.needsUpdate = true;
    o.geometry.computeVertexNormals();
  }
}
const lf = new Model();
for (let i = -2; i <= 2; i++) {
  let t = i * 0.88,
    h = i === 0 ? 1 : 0.81;
  lf.quad(
    v(0, -0.32, 0),
    v(sin(t - 0.52) * 0.48, cos(t - 0.52) * 0.48, 0.07),
    v(h * sin(t), h * cos(t), 0),
    v(sin(t + 0.52) * 0.48, cos(t + 0.52) * 0.48, 0.07),
    i % 2 ? '#ecc5ad' : '#ffffff',
  );
}
lf.tri(v(-0.05, 0, 0), v(0.05, 0, 0), v(0, -1, 0), '#b9714a');
let leafBatch = batch(
  lf.geo(),
  new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  2100,
);
const leafData = Array.from({ length: 2000 }, (_, i) => [
  rand(-24, 24),
  rand(0, 10),
  rand(-25, 26),
  rand(0.052, 0.145),
  pick(['#e9370c', '#ac290f', '#ff9519', '#c94416', '#ffbb1f']),
  rand(0, 6),
]);
function autumn(t) {
  let i = 0;
  for (let [x, y, z, w, c, a] of leafData) {
    if (i < 1650) put(leafBatch, i, x, 0.012, z, w, w, w, c, false, -1.57, 0, a);
    else
      put(
        leafBatch,
        i,
        ((x + 30 + t * 1.3) % 48) - 24,
        10 - ((y + t * 0.88) % 10),
        z + sin(a + t),
        w,
        w,
        w,
        c,
        false,
        t * 3 + a,
        a,
        t + a,
      );
    i++;
  }
  flush(leafBatch, i);
}
const COUNT = 144;
const hero = group(scene),
  body = group(hero, 0, 1.04, 0),
  head = group(body, 0, 0.86, 0),
  legs = [],
  arms = [],
  plumes = [],
  halberd = group(body, 0.68, 0.43, -0.22);
const brass = '#bb721e',
  ruby = '#cd1710',
  steel = '#4a4750';

export {
  COUNT,
  arms,
  autumn,
  batch,
  body,
  brass,
  dummy,
  flush,
  glowMap,
  halberd,
  head,
  hero,
  leafBatch,
  legs,
  plumes,
  put,
  radial,
  ruby,
  smokeMap,
  sprites,
  steel,
  weather,
};

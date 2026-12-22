// Red Hare. The rider and horse share the ground contact and heading.
import { FIGURE, Model, gilt, gold, group, ivory, matte, rgb, scene, v } from '../render/kit.js';
import { PI, TAU, abs, cos, lerp, max, min, sin, smooth } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  cape,
  capeTex,
  halberd,
  head,
  hero,
  heroBase,
  items,
  land251,
  p,
  ruby,
  smallSparks,
  tour18,
} from './index.js';
import { overlay, overlayChanged } from '../state/overlay.js';

game.mounted = false;
game.ride = 0;
game.runClock = 0;
game.charging = false;
game.strideClock = 0;
game.hoofBeat = 0;
game.rideBob = 0;
game.guan = false;
game.demon = 0;
const mountRoot = group(scene),
  horseBack = group(mountRoot),
  neckJoint = group(horseBack, 0, 1.49, -0.71),
  horseTail = group(horseBack, 0, 1.67, 1.08),
  horseLegs = [];
mountRoot.visible = false;
function redHare() {
  const chestnut = '#a52c19',
    sorrel = '#c34824',
    dark = '#6d1911',
    mane = '#301216',
    ink = '#1c1619',
    leather = '#40211f',
    trim = '#e6ad54';
  let m = new Model();
  // Tapered sections create a continuous barrel and tapered haunches.
  let ribs = [
    [-1.22, 1.39, 0.05, 0.05],
    [-1.09, 1.41, 0.32, 0.36],
    [-0.76, 1.42, 0.453, 0.529],
    [-0.53, 1.42, 0.456, 0.51],
    [0.04, 1.36, 0.443, 0.465],
    [0.46, 1.4, 0.412, 0.45],
    [0.82, 1.44, 0.495, 0.51],
    [1.08, 1.44, 0.394, 0.412],
    [1.25, 1.44, 0.09, 0.12],
  ];
  function rib([z, y, w, h], u) {
    return v(w * cos(u), y + h * sin(u), z);
  }
  for (let j = 1; j < ribs.length; j++)
    for (let k = 0; k < 16; k++) {
      let a = (k * PI) / 8,
        b = a + PI / 8;
      let col = sin(a) < -0.55 ? dark : sin(a) > 0.34 ? sorrel : chestnut;
      m.quad(rib(ribs[j - 1], a), rib(ribs[j], a), rib(ribs[j], b), rib(ribs[j - 1], b), col);
    }
  for (let s of [-1, 1]) {
    m.ball(chestnut, s * 0.29, 1.33, -0.735, 0.228, 0.423, 0.341, -0.22);
    m.ball(sorrel, s * 0.278, 1.41, 0.779, 0.254, 0.48, 0.376, 0.19);
    // Quilted saddle blanket, gold hem and hanging scales.
    m.box('#531722', s * 0.445, 1.527, 0.133, 0.061, 0.562, 1.159, -0.05, 0, s * 0.06);
    for (let i = 0; i < 7; i++) {
      let z = -0.36 + i * 0.167,
        y = 1.44 + (0.113 * abs(i - 3)) / 3;
      m.box(i % 2 ? ink : '#312632', s * 0.492, y, z, 0.054, 0.535, 0.16);
      m.box(trim, s * 0.496, y - 0.238, z, 0.059, 0.045, 0.166);
      m.stone(trim, s * 0.535, y + 0.088, z, 0.021, 0.032, 0.031);
    }
    m.stone('#e4a447', s * 0.544, 1.47, 0.12, 0.035, 0.205, 0.205);
    m.stone('#912318', s * 0.562, 1.47, 0.12, 0.034, 0.15, 0.15);
    m.stone(gold, s * 0.585, 1.47, 0.12, 0.031, 0.078, 0.078);
    m.line(ink, v(0.448 * s, 1.725, -0.68), v(0.49 * s, 1.333, -0.96), 0.072);
    m.line(leather, v(0.49 * s, 1.333, -0.96), v(0, 1.26, -1.189), 0.081);
    m.line(ink, v(0.436 * s, 1.74, 0.568), v(0.534 * s, 1.49, 0.79), 0.061);
    m.line(ink, v(0.534 * s, 1.49, 0.79), v(0.256 * s, 1.43, 1.226), 0.056);
    for (let i = 0; i < 4; i++) {
      let u = i / 4;
      m.stone(trim, s * (0.54 - u * 0.249), 1.49 - 0.06 * u, 0.81 + 0.44 * u, 0.061, 0.058, 0.064);
    }
    m.line(trim, v(s * 0.47, 1.331, -0.96), v(0, 1.27, -1.25), 0.019);
    m.ball('#ad1a15', s * 0.505, 1.287, 0.81, 0.065, 0.123, 0.063);
  }
  m.ball(leather, 0, 1.814, 0.059, 0.49, 0.121, 0.5);
  for (let z of [-0.389, 0.43]) {
    m.ball(ink, 0, 1.89, z, 0.408, 0.192, 0.099);
    m.line(gold, v(-0.375, 1.928, z), v(0.375, 1.928, z), 0.035);
  }
  m.stone(gold, 0, 1.278, -1.206, 0.146, 0.175, 0.063);
  m.add(horseBack, gilt);
  m = new Model();
  m.ball(chestnut, 0, 0.32, -0.27, 0.332, 0.71, 0.386, -0.54);
  m.line(sorrel, v(0, 0.23, -0.32), v(0, 0.945, -0.587), 0.358, 0.213, 12);
  m.ball(sorrel, 0, 0.935, -0.695, 0.245, 0.31, 0.323);
  m.ball(chestnut, 0, 0.764, -0.98, 0.204, 0.25, 0.434, -0.53);
  m.ball('#4f211c', 0, 0.55, -1.288, 0.212, 0.16, 0.2, -0.4);
  for (let i = 0; i < 11; i++) {
    let u = i / 10,
      y = 1.179 - 0.945 * u,
      z = -0.55 + 0.671 * u;
    m.line(i % 3 ? mane : '#511816', v(0, y, z), v(0, y + 0.055, z + 0.307), 0.132, 0.081);
    m.line(
      mane,
      v(0, y + 0.055, z + 0.307),
      v(0.042 * sin(2 * i), y - 0.152, z + 0.54),
      0.088,
      0.007,
    );
  }
  for (let s of [-1, 1]) {
    m.line(chestnut, v(0.129 * s, 1.13, -0.651), v(0.19 * s, 1.475, -0.638), 0.089, 0.008);
    m.line(mane, v(0.144 * s, 1.182, -0.723), v(0.185 * s, 1.406, -0.684), 0.039, 0.01);
    m.ball(ink, 0.219 * s, 0.975, -0.895, 0.055, 0.051, 0.072);
    m.stone('#ffcb56', s * 0.267, 0.991, -0.91, 0.016, 0.019, 0.029);
    m.ball(ink, 0.142 * s, 0.6, -1.428, 0.047, 0.039, 0.03);
    m.line(leather, v(s * 0.15, 1.225, -0.551), v(s * 0.253, 0.805, -0.708), 0.051);
    m.line(leather, v(s * 0.253, 0.805, -0.708), v(s * 0.203, 0.55, -1.232), 0.033);
    m.line(trim, v(s * 0.242, 1.04, -0.89), v(0, 1.074, -1.044), 0.036);
    m.stone(gold, s * 0.253, 0.8, -0.706, 0.06, 0.091, 0.083);
    m.stone(trim, s * 0.213, 0.54, -1.229, 0.044, 0.074, 0.07);
    m.line(ink, v(s * 0.21, 0.54, -1.223), v(s * 0.106, 0.765, -1.291), 0.048);
    m.line('#552d21', v(s * 0.202, 0.558, -1.219), v(s * 0.334, 0.267, -0.59), 0.018);
    m.line('#552d21', v(s * 0.334, 0.267, -0.59), v(s * 0.363, 0.688, 0.39), 0.019);
  }
  m.line(trim, v(-0.13, 0.77, -1.289), v(0.13, 0.77, -1.289), 0.047);
  m.line(gold, v(0, 1.128, -0.967), v(0, 0.856, -1.21), 0.092, 0.021);
  m.stone(ruby, 0, 1.056, -1.084, 0.055, 0.077, 0.04);
  m.add(neckJoint, gilt);
  m = new Model();
  for (let i = -3; i <= 3; i++) {
    let a = v(i * 0.034, 0.01, 0),
      b = v(i * 0.054, -0.29, 0.375),
      c = v(i * 0.044, -0.77, 0.58),
      d = v(i * 0.059, -1.117 + 0.051 * i, 0.767 + 0.085 * cos(i * 3));
    m.line(mane, a, b, 0.081, 0.099);
    m.line(i % 2 ? mane : '#541617', b, c, 0.105, 0.071);
    m.line(mane, c, d, 0.08, 0.003);
  }
  m.add(horseTail, matte);
  for (let front of [true, false])
    for (let s of [-1, 1]) {
      let thigh = group(mountRoot, s * 0.302, 1.345, front ? -0.747 : 0.812),
        shin = group(thigh, 0, -0.618, 0),
        foot = group(shin, 0, -0.541, 0);
      m = new Model();
      m.line(chestnut, v(0, 0, 0), v(0, -0.61, 0), front ? 0.185 : 0.217, 0.098, 9);
      m.ball(chestnut, 0, -0.592, 0, 0.125, 0.148, 0.122);
      m.add(thigh, matte);
      m = new Model();
      m.line(dark, v(0, 0, 0), v(0, -0.51, 0), 0.098, 0.061, 9);
      m.cyl(ink, 0, -0.31, 0, 0.091, 0.082, 0.345);
      for (let y of [-0.143, -0.456]) m.cyl(trim, 0, y, 0, 0.103, 0.101, 0.041);
      m.add(shin, gilt);
      m = new Model();
      m.ball('#eaa36e', 0, -0.044, 0, 0.092, 0.119, 0.082);
      m.cyl(ink, 0, -0.13, -0.042, 0.1, 0.129, 0.139, 9, 1.26);
      m.add(foot, matte);
      horseLegs.push({ thigh, shin, foot, s, front });
    }
}
redHare();
// Only nearby portions of the battlefield contribute to scene drawing.
function nearTerrain() {
  for (let q of game.atlas.tiles) {
    q.mesh.visible =
      p.x > q.x - 142 && p.x < q.x + q.w + 142 && p.z > q.z - 142 && p.z < q.z + q.h + 142;
  }
}
function terrainPiece(obj, x, z, w, h) {
  game.atlas.tiles.push({ mesh: obj, x, z, w, h });
}
const relayMounts = [-1, 1].map((side) => {
  let o = mountRoot.clone(true);
  let id = horseBack.children.indexOf(neckJoint);
  let neck = o.children[0].children[id];
  o.scale.setScalar(0.94);
  o.rotation.y = -side * 1.08;
  scene.add(o);
  return { o, neck, side };
});
// Relay horses retain their original geometry. Change only the player's vertex colors on deployment.
let steed21 = window.mount21.get(),
  ride21;
const dyes21 = [
  ['#a52c19', '#c34824', '#6d1911', '#301216', '#531722', '#511816', '#541617'],
  ['#eee6d7', '#fffaf2', '#aa9784', '#c9bfb6', '#037887', '#d1c8be', '#bac4ca'],
  ['#282432', '#42414c', '#19151b', '#141422', '#522576', '#252130', '#201c29'],
  ['#d59643', '#f3be69', '#9b6124', '#f4e1bc', '#1a6745', '#eed4a1', '#fff2db'],
  ['#692b16', '#943d21', '#461715', '#1e1011', '#a21b14', '#301912', '#241414'],
  ['#757d8e', '#aeb4c8', '#434559', '#212539', '#182c54', '#222c3d', '#262938'],
].map((row) => row.map((s) => rgb(s)));
const parts21 = [];
mountRoot.traverse((obj) => {
  if (!obj.isMesh) return;
  obj.geometry = obj.geometry.clone();
  const attr = obj.geometry.attributes.color,
    lookup = [];
  for (let i = 0; i < attr.count; i++) {
    const k = dyes21[0].findIndex(
      (t) =>
        Math.abs(t.r - attr.getX(i)) + Math.abs(t.g - attr.getY(i)) + Math.abs(t.b - attr.getZ(i)) <
        1e-5,
    );
    if (k !== -1) lookup.push(i, k);
  }
  if (lookup.length) parts21.push({ attr, lookup });
});
const crest21 = new Model();
for (let s of [-1, 1]) {
  crest21.line(gold, v(0, 1.05, -1.04), v(s * 0.225, 1.32, -0.94), 0.059, 0.009);
  crest21.line(gold, v(0, 1.06, -1.04), v(s * 0.302, 1.035, -0.86), 0.042, 0.01);
}
crest21.stone(ivory, 0, 1.1, -1.069, 0.057, 0.077, 0.04);
const crown21 = crest21.add(neckJoint, gilt);
function prepare21() {
  steed21 = window.mount21.get();
  ride21 = { distance: 0, kos: 0, saddle: false };
  crown21.visible = steed21.king;
  for (const { attr, lookup } of parts21) {
    for (let j = 0; j < lookup.length; j += 2) {
      const c = dyes21[steed21.c][lookup[j + 1]];
      attr.setXYZ(lookup[j], c.r, c.g, c.b);
    }
    attr.needsUpdate = true;
  }
  overlay.horses = null;
  overlayChanged();
}
function rideKill21() {
  if (!game.mounted) return;
  ride21.kos++;
  if (steed21.has(5) && ride21.kos % 10 === 0) {
    game.hp = min(heroBase.health, game.hp + 5);
    smallSparks(p, '#91ffa2');
  }
}
function saddleModel21() {
  const b = new Model();
  b.ball('#b12b15', 0, 0.03, 0, 0.46, 0.15, 0.33);
  for (const s of [-1, 1]) {
    b.box('#601f0f', 0, -0.13, s * 0.31, 0.74, 0.45, 0.081, 0, 0, 0);
    b.box(gold, 0, -0.338, s * 0.31, 0.76, 0.046, 0.098);
    b.ball('#612714', s * 0.347, 0.2, 0, 0.121, 0.21, 0.31);
    b.ball(gold, s * 0.35, 0.33, 0, 0.109, 0.09, 0.28);
    b.stone(gold, 0, -0.12, s * 0.37, 0.129, 0.133, 0.055);
  }
  return b;
}
function post21() {
  const l = items[3];
  l.live = !tour18.demo;
  l.x = [-12, 12, 0][game.level] * land251;
  l.z = [3, 5, -12][game.level] * land251;
  l.root.position.set(l.x, 0, l.z);
}
function pin21(a, X, Y) {
  const l = items[3];
  if (!l.live) return;
  a.save();
  a.translate(X(l.x), Y(l.z));
  a.fillStyle = '#3a1b06';
  a.strokeStyle = '#ffe29e';
  a.lineWidth = 2.4;
  a.beginPath();
  a.arc(0, 0, 18, 0, TAU);
  a.fill();
  a.stroke();
  a.fillStyle = '#ffdf76';
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.font = '26px war';
  a.fillText('鞍', 0, 0);
  a.restore();
}

function relayHorses() {
  for (let { o, neck, side } of relayMounts) {
    o.visible = game.town?.post === 2;
    if (o.visible) {
      o.position.set(game.town.x + side * 11.74 * land251, 0, game.town.z - 6.21 * land251);
      neck.rotation.x = 0.11 * Math.sin(game.time * 2 + side) + 0.14;
    }
  }
}

function horsePose() {
  mountRoot.visible = game.ride > 0.001 && hero.visible;
  if (!mountRoot.visible) return;
  mountRoot.position.set(p.x, fighter.jumpY - 0.07 * (1 - game.ride), p.z);
  mountRoot.rotation.y = p.dir;
  mountRoot.scale.setScalar((0.42 + 0.58 * game.ride) * FIGURE);
  horseBack.position.y = game.rideBob;
  horseBack.rotation.x = game.speed * 0.044 * sin(game.strideClock + 0.35);
  neckJoint.rotation.x =
    0.066 * sin(game.time * 2.7) + game.speed * (0.087 + 0.11 * sin(game.strideClock));
  horseTail.rotation.x = -0.59 * game.speed + 0.121 * sin(game.time * 5);
  horseTail.rotation.y = 0.244 * cos(game.time * 4.5);
  for (let { thigh, shin, foot, s, front } of horseLegs) {
    let a = game.strideClock + (front ? 0 : PI * 0.94) + s * 0.77;
    let lift = max(0, sin(a)),
      bend = front ? -1 : 1;
    let flex = game.speed * (0.096 + lift * 0.91) + smooth(fighter.jumpY) * 0.57;
    thigh.rotation.x = (front ? 0.053 : -0.216) + game.speed * cos(a) * 0.573 - bend * flex * 0.41;
    shin.rotation.x = (front ? -0.109 : 0.414) + bend * flex;
    foot.rotation.x = -thigh.rotation.x - shin.rotation.x;
    let reach = 0.618 * cos(thigh.rotation.x) + 0.541 * cos(thigh.rotation.x + shin.rotation.x);
    thigh.position.y =
      lerp(1.34, reach + 0.192 + lift * 0.271, game.speed * 0.77 + 0.23) + game.rideBob * 0.22;
  }
}
const oldHead = head.children.slice(),
  oldBlade = halberd.children[0],
  warriorHead = group(head),
  dragonArm = group(halberd);
const beardJoint = group(warriorHead, 0, 0.042, -0.21),
  ribbons = group(warriorHead, 0, 0.34, 0.212);
const normalCape = cape.material.map,
  greenCape = capeTex(1),
  darkCape = capeTex(2);
const jade = '#106949',
  silk = '#168251',
  hair = '#1e1519';

export {
  beardJoint,
  darkCape,
  dragonArm,
  greenCape,
  hair,
  horsePose,
  jade,
  mountRoot,
  nearTerrain,
  normalCape,
  oldBlade,
  oldHead,
  pin21,
  post21,
  prepare21,
  relayHorses,
  ribbons,
  ride21,
  rideKill21,
  saddleModel21,
  silk,
  steed21,
  terrainPiece,
  warriorHead,
};

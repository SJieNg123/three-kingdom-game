import * as T from 'three';
import { $, canvas, tex, up, v } from '../render/kit.js';
import { PI, abs, cos, max, pow, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  COUNT,
  batch,
  battleNames22,
  cape,
  crimson,
  dress,
  dress22,
  dummy,
  emit,
  flush,
  hero,
  luTorso,
  navy,
  normalCape,
  oldHead,
  p,
  palette22,
  playerId,
  playerRig,
  put,
  robe,
  scholarHead,
  skill18,
  skyCape,
  tintBlade19,
  warriorNames,
  zhang,
  zhou,
} from './index.js';

function styleGuest() {
  dress22();
  zhang.visible = game.guest === 3;
  zhou.visible = game.guest === 4;
  if (zhang.visible) {
    for (let o of oldHead) o.visible = false;
    luTorso.material = navy;
    cape.material.map = skyCape;
  }
  if (zhou.visible) {
    scholarHead.visible = false;
    cape.material.map = normalCape;
  }
  robe.traverse((o) => {
    if (o.isMesh) {
      o.userData.normal ??= o.material;
      o.material = zhou.visible ? crimson : o.userData.normal;
    }
  });
  $('hud').dataset.who = playerId();
}
function skinHero() {
  let purple = game.demon > 0;
  dress(playerRig, game.scholar ? 2 : game.guan ? 1 : 0, purple);
  tintBlade19();
  styleGuest();
  $('hud').classList.toggle('strategist', game.scholar);
  document.querySelector('#crest b').textContent =
    game.guest >= 5 ? warriorNames[game.guest][0] : game.scholar ? '葛' : game.guan ? '關' : '呂';
  $('name').firstChild.nodeValue = purple ? '魔關羽' : warriorNames[playerId()];
  $('hud').classList.toggle('transformed', purple);
  $('fire').lastChild.nodeValue =
    game.guest >= 5
      ? battleNames22[game.guest - 5]
      : game.scholar
        ? '琴音'
        : game.guan
          ? '魔化'
          : '炎爆';
  $('flash').style.background =
    game.guest >= 5
      ? palette22[game.guest - 5]
      : game.scholar
        ? '#bfffe0'
        : game.guan
          ? '#e5beff'
          : '#fff6bd';
}
function demonPower() {
  game.demon = skill18(0, 3) ? 28 : 20;
  game.wx = p.x;
  game.wz = p.z;
  game.wd = p.dir;
  game.wave = 0;
  game.flash = 0.59;
  game.shake = 0.17;
  skinHero();
  note(128, 35, 0.82, 0.74);
  note(810, 142, 0.62, 0.47, 0, 1.42);
  note(221, 505, 1.23, 0.22, 0.03, 0, 'triangle');
  for (let i = 0; i < 135; i++) {
    let a = i * 2.399,
      r = rand(0.1, 1.39);
    emit(
      0,
      p.x + sin(a) * r,
      0.13,
      p.z + cos(a) * r,
      sin(a) * 3.36,
      rand(3, 13),
      cos(a) * 3.36,
      0.8,
      0.032,
      i % 2 ? '#e2b4ff' : '#b53fff',
    );
  }
}
function soulArc() {
  let a = canvas(1024, 256),
    g = a.createLinearGradient(0, 0, 0, 256);
  for (let [t, c] of [
    [0, '#14062800'],
    [0.24, '#24043655'],
    [0.5, '#150423e7'],
    [0.72, '#08020c'],
    [0.79, '#591391'],
    [0.83, '#ac46ff'],
    [0.865, '#fffaff'],
    [0.894, '#d371ff'],
    [0.92, '#5e00b7'],
    [1, '#33126900'],
  ])
    g.addColorStop(t, c);
  a.fillStyle = g;
  a.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 51; i++) {
    a.fillStyle = i % 3 ? '#f0bbff99' : '#360156aa';
    a.fillRect(rand(-50, 985), rand(60, 240), rand(38, 228), rand(0.5, 3));
  }
  g = a.createLinearGradient(0, 0, 1024, 0);
  g.addColorStop(0, '#fff0');
  g.addColorStop(0.18, '#fff');
  g.addColorStop(0.82, '#fff');
  g.addColorStop(1, '#fff0');
  a.globalCompositeOperation = 'destination-in';
  a.fillStyle = g;
  a.fillRect(0, 0, 1024, 256);
  return tex(a);
}
const shadowSlash = soulArc();
const stormRays = batch(
  new T.CylinderGeometry(1, 1, 1, 4),
  new T.MeshBasicMaterial({ color: 0xf3caff }),
  112,
);
const stormGlow = batch(
  stormRays.geometry,
  new T.MeshBasicMaterial({
    color: 0x9136ff,
    transparent: true,
    blending: T.AdditiveBlending,
    opacity: 0.58,
    depthWrite: false,
  }),
  112,
);
const soulWaves = batch(
  new T.RingGeometry(0.77, 1, 28),
  new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.87,
    depthWrite: false,
    side: T.DoubleSide,
  }),
  COUNT + 2,
);
const soulCores = batch(
  new T.IcosahedronGeometry(1, 0),
  new T.MeshBasicMaterial({ color: 0x230737, transparent: true, opacity: 0.77, depthWrite: false }),
  COUNT + 2,
);
const souls = Array.from({ length: COUNT + 2 }, () => ({ life: 0 }));
let soulId = 0;
function shatter(e) {
  if (!game.demon) return;
  let q = souls[soulId++ % souls.length];
  Object.assign(q, { x: e.x, y: 1 + (e.y || 0) + game.climbY, z: e.z, life: 0.43 });
  for (let i = 0; i < 13; i++) {
    let a = i * 2.4;
    emit(
      0,
      q.x,
      q.y,
      q.z,
      cos(a) * 4.7,
      rand(-1, 6.4),
      sin(a) * 4.7,
      0.38,
      0.043,
      i % 2 ? '#eaafff' : '#9126fd',
    );
  }
  emit(1, q.x, q.y, q.z, 0, 0, 0, 0.36, 3.5, '#c15bff');
}
function renderStorm(dt) {
  let i = 0,
    j = 0;
  for (let q of souls)
    if (q.life > 0) {
      q.life = max(0, q.life - dt);
      let age = 1 - q.life / 0.43,
        r = 0.33 + age * 1.11,
        k = sin(PI * age) * 0.721;
      put(soulCores, j, q.x, q.y, q.z, k, k * 0.71, k, null);
      put(soulWaves, j++, q.x, q.y, q.z, r, r * 0.76, 1, age < 0.42 ? '#f1c6ff' : '#9628ff', true);
    }
  flush(soulCores, j);
  flush(soulWaves, j);
  if (game.demon && hero.visible) {
    let phase = Math.floor(game.time * 17);
    for (let s = 0; s < 5; s++) {
      let a = phase * 0.41 + s * 2.4,
        last;
      for (let k = 0; k <= 10; k++) {
        let u = k / 10,
          r = 0.84 + 0.201 * sin(phase * 9 + s * 10 + k * 13.4),
          t = a + u * 1.88 + 0.21 * cos(phase * 8 + s + k * 7.93);
        let point = v(
          p.x + r * sin(t),
          hero.position.y + 0.16 + u * 2.61 + 0.12 * sin(t * 21),
          p.z + r * cos(t),
        );
        if (last) {
          let d = point.clone().sub(last);
          dummy.position.copy(point).lerp(last, 0.5);
          dummy.scale.set(0.014, d.length(), 0.014);
          dummy.quaternion.setFromUnitVectors(up, d.normalize());
          dummy.updateMatrix();
          stormRays.setMatrixAt(i, dummy.matrix);
          dummy.scale.x = dummy.scale.z = 0.052;
          dummy.updateMatrix();
          stormGlow.setMatrixAt(i++, dummy.matrix);
        }
        last = point;
      }
    }
  }
  flush(stormRays, i);
  flush(stormGlow, i);
}

function cloth(t, speed, atk, cape, plumes) {
  let p = cape.geometry.attributes.position;
  for (let j = 0; j <= 26; j++)
    for (let i = 0; i <= 24; i++) {
      let x = i / 12 - 1,
        y = j / 26,
        f = y * y;
      p.setXYZ(
        j * 25 + i,
        x * (0.36 + y * 0.48) - y * (0.34 + 0.43 * y + 0.26 * sin(t * 3 - y * 5) + atk * 0.49),
        0.8 -
          y * (1.56 + 0.14 * cos(x * 2.5)) +
          f * (0.16 * sin(t * 4 + x * 2) + 0.44 * speed + 0.27 * atk),
        0.251 +
          y * (0.57 + 0.85 * speed) +
          0.13 * sin(11 * x + 4 * y - t * 3) * (0.26 + y) +
          0.13 * sin(y * 7 - t * 4) * y +
          0.23 * (1 - x * x) * y,
      );
    }
  p.needsUpdate = true;
  cape.geometry.computeVertexNormals();
  for (let { o, s } of plumes) {
    let p = o.geometry.attributes.position;
    for (let i = 0; i <= 36; i++) {
      let u = i / 36,
        a = pow(u, 0.85),
        w = 0.012 + 0.061 * sin(PI * u) ** 0.55;
      for (let j = -1; j <= 1; j++) {
        p.setXYZ(
          i * 3 + 1 + j,
          s * (0.2 + a * (0.94 + 0.11 * sin(t * 2 + u * 6))) + j * w * cos(u * PI),
          0.52 +
            sin(a * 2.97) * (0.96 - 0.16 * speed) +
            0.14 * a * cos(t * 3 + u * 6 + s) +
            w * j * sin(u * PI) * -s,
          0.07 + 1.33 * u * u + 0.59 * u * speed + atk * 0.5 * u + 0.05 * abs(j),
        );
      }
    }
    p.needsUpdate = true;
    o.geometry.computeVertexNormals();
  }
}
const enemies = [],
  parts = [];

export { cloth, demonPower, enemies, parts, renderStorm, shadowSlash, shatter, skinHero, souls };

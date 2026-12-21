import * as T from 'three';
import { $, Model, camera, group, ivory, mesh, scene, v } from '../render/kit.js';
import { PI, TAU, abs, clamp, cos, hypot, max, min, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  BUFF_TIME,
  DROP_DELAY,
  bout,
  contested,
  emit,
  heroBase,
  lateralOffset,
  obstacles,
  p,
  ride21,
  saddleModel21,
  shieldModel,
  smokeMap,
  swordModel,
  townX,
  townZ,
} from './index.js';

function potionModel() {
  let b = new Model();
  b.ball('#12df68', 0, -0.078, 0, 0.306, 0.303, 0.306);
  b.cyl('#7aff98', 0, 0.143, 0, 0.119, 0.226, 0.171, 12);
  b.cyl('#12ca67', 0, 0.24, 0, 0.135, 0.116, 0.18);
  b.cyl('#fff1af', 0, 0.31, 0, 0.154, 0.154, 0.069);
  b.cyl('#8f4721', 0, 0.392, 0, 0.116, 0.107, 0.119);
  b.cyl('#96fa58', 0, -0.312, 0, 0.207, 0.17, 0.098);
  for (let s of [-1, 1]) {
    b.box(ivory, 0, -0.076, 0.295 * s, 0.307, 0.085, 0.027);
    b.box(ivory, 0, -0.076, 0.295 * s, 0.087, 0.293, 0.028);
  }
  return b;
}
const items = [potionModel(), swordModel(true), shieldModel(true), saddleModel21()].map(
  (model, id) => {
    let color = ['#67ff94', '#ffca44', '#72deff', '#fff28c'][id],
      root = group(scene),
      rotor = group(root);
    let mat = new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 27,
      emissive: color,
      emissiveIntensity: 0.115,
      side: T.DoubleSide,
    });
    let obj = model.add(rotor, mat, false);
    obj.renderOrder = 3;
    if (id === 1) {
      obj.position.set(0.15, -0.33, 0);
      obj.rotation.z = 0.421;
      obj.scale.setScalar(0.94);
    }
    if (id === 2) obj.scale.set(0.91, 1.1, 1);
    let ring = mesh(
      new T.RingGeometry(0.55, 0.592, 40),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, opacity: 0.91 }),
      root,
      false,
    );
    ring.rotation.x = -PI / 2;
    ring.position.y = 0.047;
    let halo = new T.Sprite(
      new T.SpriteMaterial({
        map: smokeMap,
        color,
        transparent: true,
        opacity: 0.62,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(2.26, 2.46, 1);
    root.add(halo);
    let label = document.createElement('div');
    label.style.color = color;
    $('lootLabels').append(label);
    return {
      id,
      color,
      root,
      rotor,
      ring,
      halo,
      label,
      name: ['回復藥水', '攻擊提升', '防禦提升', '軍馬鞍'][id],
    };
  },
);
function threshold() {
  return Math.floor(rand(6, 23));
}
function resetItems() {
  game.powerTime = game.guardTime = game.lootNoteTime = 0;
  for (let l of items) {
    l.live = l.root.visible = false;
    l.label.hidden = true;
    l.cooldown = 0;
    l.left = l.id === 3 ? Infinity : threshold();
    l.age = 0;
  }
}
function dropped() {
  if (game.roundEnd || game.gate) return;
  for (let l of items) {
    if (l.id === 3 || l.live || l.cooldown > 0 || --l.left > 0) continue;
    let best = -Infinity;
    for (let i = 0; i < 85; i++) {
      let a = i < 58 ? rand(-1.51, 1.51) : rand(-PI, PI),
        r = rand(2.75, 5.25),
        x = p.x + r * sin(a),
        z = p.z - r * cos(a);
      if (abs(x - townX()) > 20 || abs(z - townZ()) > 20) continue;
      if (i < 51 && abs(x - p.x) < 1.6) continue;
      let space = 5;
      for (let q of items)
        if (q.live) {
          space = min(space, hypot(x - q.x, z - q.z));
          let gap = abs((x - p.x) / (p.z + 6.54 - z) - (q.x - p.x) / (p.z + 6.54 - q.z));
          if (gap < 0.153 && i < 46) space = min(space, 0.76);
        }
      for (let ob of obstacles) space = min(space, hypot(x - ob.x, z - ob.z) - ob.r + 0.85);
      if (space > best) {
        l.x = x;
        l.z = z;
        best = space;
      }
      if (best > 2.48) break;
    }
    if (best < 0.8) {
      l.left = 1;
      continue;
    }
    l.live = true;
    l.age = 0;
    l.cooldown = DROP_DELAY;
    l.left = threshold();
    l.root.position.set(l.x, 0, l.z);
    for (let i = 0; i < 15; i++)
      emit(0, l.x, 0.6, l.z, rand(-1.4, 1.4), rand(1, 5), rand(-1.4, 1.4), 0.5, 0.028, l.color);
    note(640 + l.id * 100, 960 + l.id * 100, 0.53, 0.085, 0.04 * l.id);
  }
}
function itemTimers(dt) {
  game.powerTime = max(0, game.powerTime - dt);
  game.guardTime = max(0, game.guardTime - dt);
  game.lootNoteTime = max(0, game.lootNoteTime - dt);
  for (let item of items) {
    item.cooldown = max(0, item.cooldown - dt);
    if (item.live) item.age += dt;
  }
}
function pickups() {
  if (game.roundEnd || game.hp <= 0) return;
  for (let l of items) {
    if (!l.live || hypot(l.x - p.x, l.z - p.z) > (l.id === 3 ? 2 : 1.21)) continue;
    if (l.id === 0 && game.hp >= heroBase.health) continue;
    let text;
    if (l.id === 0) {
      let old = game.hp;
      game.hp = min(heroBase.health, game.hp + 0.25 * heroBase.health);
      text = '生命回復 +' + Math.ceil(game.hp - old);
    }
    if (l.id === 1) {
      game.powerTime = BUFF_TIME;
      text = '攻擊 +25%';
    }
    if (l.id === 2) {
      game.guardTime = BUFF_TIME;
      text = '防禦 +25%';
    }
    if (l.id === 3) {
      ride21.saddle = true;
      text = '取得軍馬鞍　戰後鑑馬';
    }
    l.live = l.root.visible = false;
    l.label.hidden = true;
    $('lootNote').style.color = l.color;
    $('lootNote').textContent = text;
    game.lootNoteTime = 1.5;
    for (let i = 0; i < 27; i++) {
      let a = rand(0, TAU);
      emit(
        0,
        p.x + 0.67 * sin(a),
        rand(0.2, 1.15),
        p.z + 0.67 * cos(a),
        0.27 * sin(a),
        rand(2, 6),
        0.27 * cos(a),
        0.58,
        0.028,
        l.color,
      );
    }
    for (let i = 0; i < 3; i++) note(440 * 1.26 ** i, 460 * 1.26 ** i, 0.36, 0.14, 0.075 * i);
  }
}
const mark = v();
function renderItems() {
  if (bout || contested(game.town)) {
    for (let l of items) {
      l.root.visible = false;
      l.label.hidden = true;
    }
    return;
  }
  camera.updateMatrixWorld();
  let labels = [];
  for (let l of items) {
    l.label.hidden = !l.live;
    l.root.visible = l.live;
    if (l.id === 3 && hypot(l.x - p.x, l.z - p.z) > 39) {
      l.label.hidden = true;
      continue;
    }
    if (!l.live) continue;
    let y = 1.03 + 0.109 * sin(l.age * 3.14 + l.id);
    l.rotor.position.y = l.halo.position.y = y;
    l.rotor.rotation.y = l.age * 1.85;
    l.ring.scale.setScalar(0.99 + 0.11 * sin(l.age * 4.3));
    mark.set(l.x, y + 0.98, l.z).project(camera);
    let left = 960 + mark.x * 960,
      top = 540 - mark.y * 540,
      away = mark.z > 1 || mark.z < -1;
    let outside = away || left < 100 || left > 1820 || top > 900 || top < 125;
    if (away) {
      left = 960 + lateralOffset(l.x, l.z) * 68;
      top = 890;
    }
    left = clamp(left, 125, 1795);
    top = clamp(top, 139, 890);
    if (left < 394 && top < 540) left = 394;
    if (left > 1550 && top > 355 && top < 625) left = 1540;
    let rise = top < 380 ? 51 : -51;
    while (labels.some((k) => abs(k[0] - left) < 184 && abs(k[1] - top) < 48)) top += rise;
    labels.push([left, top]);
    l.label.style.left = left + 'px';
    l.label.style.top = top + 'px';
    let arrow = away || top > 900 ? '↓' : left < 100 ? '←' : left > 1820 ? '→' : '↑';
    l.label.classList.toggle('outside', outside);
    l.label.textContent =
      (outside ? arrow + ' ' : '') +
      (l.id === 0 && game.hp >= heroBase.health && hypot(l.x - p.x, l.z - p.z) < 1.21
        ? '生命已滿'
        : l.name) +
      (outside ? ' ' + Math.round(hypot(l.x - p.x, l.z - p.z)) + 'm' : '');
  }
}
function itemStatus() {
  $('lifeText').textContent = Math.ceil(game.hp) + ' / ' + heroBase.health;
  $('powerBuff').hidden = game.powerTime <= 0;
  $('guardBuff').hidden = game.guardTime <= 0;
  $('powerBuff').textContent = '攻擊 +25%　' + Math.ceil(game.powerTime) + '秒';
  $('guardBuff').textContent = '防禦 +25%　' + Math.ceil(game.guardTime) + '秒';
  $('lootNote').style.opacity = clamp(game.lootNoteTime * 3);
}

export { dropped, itemStatus, itemTimers, items, pickups, renderItems, resetItems };

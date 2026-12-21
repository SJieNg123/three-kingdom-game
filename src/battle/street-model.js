// Reusable gatehouse and street scenery. Local +Z points out of the city.
import * as T from 'three';
import { Model, canvas, group, mesh, scene, tex, v } from '../render/kit.js';
import { PI, abs, cos, sin, smooth } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  batch,
  city252,
  deck251,
  door251,
  emit,
  flush,
  fortMaterial,
  hideForeground,
  outward,
  placeAt,
  put,
  rise252,
} from './index.js';

function set25() {
  const city = group(scene),
    wall = group(scene),
    door = group(city),
    street = new Model(),
    deck = new Model(),
    panel = new Model();
  const teal = '#28424a',
    lac = '#83221a',
    beam = '#49231c',
    rim = '#d99b45';
  function roof(m, x, y, z, w, d) {
    for (let sign of [-1, 1]) {
      for (let j = -8; j <= 8; j++) {
        let a = x + (j * w) / 17,
          h = y + 0.64 * (abs(j) / 8) ** 4;
        m.box(
          j % 2 ? '#283642' : teal,
          a,
          h,
          z + sign * d * 0.48,
          w / 17 + 0.035,
          0.21,
          d * 1.09,
          sign * 0.32,
        );
        m.line(
          '#556165',
          v(a, h + 0.24 + d * 0.16, z),
          v(a, h + 0.12 - d * 0.16, z + sign * d),
          0.07,
        );
        m.box(rim, a, h - d * 0.16, z + sign * d, w / 17 + 0.024, 0.12, 0.16);
      }
      m.line(
        '#bd7837',
        v(x + sign * w * 0.38, y + d * 0.16 + 0.23, z),
        v(x + sign * w * 0.55, y + d * 0.16 + 1.09, z),
        0.14,
        0.09,
      );
    }
    m.box(beam, x, y + d * 0.15, z, w, 0.31, 0.34);
  }
  function lamp(m, x, y, z) {
    m.line(beam, v(x, y + 0.84, z), v(x, y, z), 0.035);
    m.ball('#d72c0c', x, y, z, 0.36, 0.48, 0.36);
    for (let i of [-1, 1]) m.cyl('#f3af49', x, y + 0.38 * i, z, 0.24, 0.24, 0.11, 10);
    m.cyl('#f69829', x, y - 0.64, z, 0.07, 0.033, 0.47, 6);
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 7; k++) {
        let x = side * (6.4 + j * 2.49);
        street.box((j + k) % 2 ? '#74665f' : '#645855', x, 0.38 + k * 0.77, 0, 2.46, 0.739, 1.9);
        if (k === 6)
          for (let q of [-0.65, 0.65]) street.box('#907966', x + q, 5.85, 0.51, 0.82, 1.05, 0.87);
      }
    for (let z of [7.7, 16.9]) {
      const x = 12.07 * side,
        h = z === 7.7 ? 5.6 : 4.12;
      street.box('#c19971', x, h * 0.5, z, 7.95, h, 7.5);
      for (let d of [-3.65, 0, 3.65]) {
        street.box(beam, side * 8.02, h * 0.5, z + d, 0.37, h, 0.36);
        street.box(lac, x, h * 0.5, z + d, 8.2, h, 0.22);
      }
      for (let d of [-1.8, 1.8]) {
        street.box('#44231b', side * 7.99, 1.79, z + d, 0.19, 3.29, 3.23);
        street.box('#efb66f', side * 7.87, 2.23, z + d, 0.12, 1.33, 2.42);
        for (let j = -3; j <= 3; j++)
          street.box(beam, side * 7.78, 2.23, z + d + j * 0.35, 0.1, 1.39, 0.096);
        street.box(beam, side * 7.78, 2.23, z + d, 0.11, 0.088, 2.5);
      }
      for (let y of [0.3, 3.18, h - 0.28]) street.box(beam, side * 7.89, y, z, 0.32, 0.24, 7.75);
      street.box(teal, side * 7.21, 3.45, z, 2.1, 0.19, 8.22, 0, 0, side * 0.24);
      roof(street, x, h + 0.4, z, 10, 4.7);
      lamp(street, side * 6.67, 2.46, z - 2.21);
      for (let k of [-1, 1])
        street.box('#9d2719', side * 6.71, 2.67, z + 1.5 + k * 0.61, 0.078, 1.23, 1.14);
      for (let j = 0; j < 3; j++) {
        let z0 = z + 3.5 - 0.6 * (j % 2);
        street.box(
          '#95603a',
          side * (7.2 - 0.7 * (j % 2)),
          0.49 + Math.floor(j / 2) * 0.94,
          z0,
          1,
          0.93,
          1,
        );
        street.box(
          beam,
          side * (7.2 - 0.7 * (j % 2)),
          0.51 + Math.floor(j / 2) * 0.94,
          z0,
          1.03,
          0.096,
          1.03,
        );
      }
    }
    for (let x of [4.96, 6.56]) {
      street.cyl(lac, side * x, 3.3, 0.52, 0.36, 0.48, 6.6, 12);
      for (let y of [0.48, 5.72, 6.37]) street.cyl(rim, side * x, y, 0.49, 0.49, 0.23, 12);
    }
    street.box(lac, side * 5.66, 2.59, 0, 2.1, 5.2, 1.19);
    lamp(street, side * 4.07, 4.62, 1.34);
    street.box('#aa2212', side * 7.97, 4.28, 1.21, 1.36, 4.18, 0.09);
    street.box('#ffcf62', side * 7.97, 4.7, 1.29, 0.71, 0.71, 0.09, 0, 0, PI / 4);
    for (let i = 0; i < 7; i++) {
      let x = side * (0.33 + i * 0.663);
      panel.box(i % 2 ? '#8e1b13' : '#a82b1e', x, 2.6, 0, 0.654, 5.2, 0.51);
      for (let y of [1.2, 2.2, 3.2, 4.2]) panel.stone('#ffbc45', x, y, 0.34, 0.13, 0.13, 0.12);
    }
    for (let y of [0.27, 1.67, 3.69, 4.97]) panel.box(beam, side * 2.33, y, 0.32, 4.65, 0.23, 0.15);
    panel.box(rim, side * 0.82, 2.65, 0.37, 1.07, 1.07, 0.12, 0, 0, PI / 4);
    panel.stone('#422119', side * 0.82, 2.65, 0.51, 0.46, 0.41, 0.21);
    deck.box(beam, side * 8.4, 4, 1, 3.38, 3.16, 1.58);
    for (let j = 2; j < 4; j++)
      deck.line(beam, v(side * (3 * j + 1), 2, 0.55), v(side * (3 * j + 1), 5.68, 4.91), 0.19);
  }
  street.box(lac, 0, 5.77, 0, 13.6, 1.32, 1.92);
  roof(street, 0, 7.04, 0, 16.36, 2.5);
  for (let i = -16; i <= 16; i++) {
    deck.box(i % 2 ? '#96633b' : '#82502c', i * 0.67, 5.64, 2.61, 0.654, 0.33, 5.22);
    if (i % 2 === 0 && abs(i + 6) > 1) deck.box('#70605a', i * 0.67, 6.19, 5, 0.78, 0.83, 0.61);
  }
  for (let x of [7.68, 9.48]) deck.box(beam, x, 6.51, 2.36, 0.25, 1.45, 0.39);
  deck.line(rim, v(7.4, 6.83, 2.36), v(9.72, 6.83, 2.36), 0.33);
  for (let j = 0; j < 6; j++)
    deck.line(beam, v(8.02 + j * 0.21, 6.83, 2.36), v(8.11 + j * 0.21, 6.83, 2.36), 0.42);
  // Fade the street away as the battle switches to the inner courtyard.
  const streets = fortMaterial.clone();
  streets.transparent = true;
  streets.onBeforeCompile = hideForeground;
  street.add(city, streets);
  panel.add(door, fortMaterial);
  deck.add(wall, fortMaterial);
  let plaque = canvas(512, 144);
  plaque.fillStyle = '#321812';
  plaque.fillRect(0, 0, 512, 144);
  plaque.strokeStyle = '#e0aa55';
  plaque.lineWidth = 6;
  plaque.strokeRect(4, 4, 504, 136);
  plaque.fillStyle = '#ffe3a1';
  plaque.font = '108px war';
  plaque.textAlign = 'center';
  plaque.fillText('內 城 門', 256, 110);
  let sign = mesh(
    new T.PlaneGeometry(4.3, 1.18),
    new T.MeshBasicMaterial({ map: tex(plaque) }),
    city,
    false,
  );
  sign.position.set(0, 5.78, 1.08);
  sign.material.onBeforeCompile = hideForeground;
  const kegs = [];
  for (let side of [-1, 1]) {
    const keg = new Model();
    for (let j of [-1, 0, 1]) {
      let x = j * 0.53,
        y = j === 0 ? 1.73 : 0.62;
      keg.cyl('#c51709', x, y, 0, 0.48, 0.48, 1.22, 12);
      for (let h of [-0.48, 0, 0.48]) keg.cyl(h ? beam : rim, x, y + h, 0, 0.5, 0.5, 0.1, 12);
      keg.box('#ffce6a', x, y, 0.51, 0.47, 0.47, 0.051, 0, 0, PI / 4);
    }
    kegs.push(keg.add(city, fortMaterial));
  }
  const marker = batch(
    new T.RingGeometry(0.91, 1, 48),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
    3,
  );
  return { wall, city, door, kegs, marker, streets, sign };
}
const props25 = set25();
props25.wall.scale.set(city252, rise252, city252);
props25.city.scale.set(door251, rise252, city252);
function scene25(s, active) {
  const { city, door, wall, kegs, marker } = props25;
  wall.visible = !!(active && !s.defend && !s.inner);
  city.visible = !!(s?.inner && (active || s.opened < 1.6));
  let count = 0;
  if (wall.visible) {
    placeAt(wall, s.port, 0, 0, 0);
    if (s.top25) {
      const q = outward(s.port, 8.51 * city252, 3 * city252);
      put(
        marker,
        count++,
        q.x,
        deck251 + 0.05,
        q.z,
        1.48,
        1.48,
        1,
        s.crew.some((e) => e.health > 0) ? '#ff7e35' : '#7bffdf',
        false,
        -PI / 2,
      );
    }
  }
  if (city.visible) {
    const drop = active ? 0 : smooth((s.opened - 0.3) / 1.3);
    placeAt(city, s.port, 0, 0, 0);
    props25.streets.opacity = 1 - drop;
    props25.sign.visible = !!active;
    if (!active && s.opened < 0.49) {
      for (let j = 0; j < 6; j++) {
        const q = outward(s.port, rand(-6, 6), rand(0, 2));
        emit(2, q.x, rand(0.6, 4), q.z, rand(-1, 1), 1.4, rand(-1, 1), 0.72, 3.4, '#b89268');
      }
    }
    door.visible = !!active;
    door.position.z = s.hit * cos(s.hit * 65) * 0.57;
    for (let i = 0; i < 2; i++) {
      let k = s.kegs[i];
      kegs[i].visible = active && k.hp > 0;
      if (!kegs[i].visible) continue;
      kegs[i].position.set(k.l / door251, 0, k.d / city252);
      let q = outward(s.port, k.l, k.d),
        r = 1.36 + 0.12 * sin(game.time * 6);
      put(marker, count++, q.x, 0.039, q.z, r, r, 1, '#ffac34', false, -PI / 2);
      if (!game.mapOpen && Math.floor(game.time * 36) % 2)
        emit(0, q.x, 2.32 * rise252, q.z, 0.2, 1.5, 0.24, 0.51, 0.045, '#ffbc31');
    }
  }
  flush(marker, count);
}

export { scene25 };

import * as T from 'three';
import {
  Model,
  brick,
  canvas,
  coal,
  gold,
  group,
  mesh,
  plane,
  red,
  rim,
  scene,
  tex,
  tile,
  tone,
  v,
  wood,
} from '../render/kit.js';
import { PI, TAU, abs, cos, pow, sin, sqrt } from '../core/math.js';
import { pick, rand } from '../core/random.js';

function stoneMap(wall) {
  let a = canvas(1536, 1536);
  a.fillStyle = wall ? '#3c3031' : '#4c3b34';
  a.fillRect(0, 0, 1536, 1536);
  let w = wall ? 192 : 384,
    h = wall ? 96 : 256;
  for (let j = 0; j < 1536; j += h)
    for (let i = ((j / h) % 2) * (-w / 2); i < 1536; i += w) {
      let k = rand(-14, 15),
        f = wall ? 94 : 139,
        g = a.createLinearGradient(i, j, i + w * 0.6, j + h);
      for (let t of [0, 0.4, 1]) {
        let l = f + k + rand(-9, 8);
        g.addColorStop(t, 'rgb(' + l + ',' + (l - 6) + ',' + (l - 8) + ')');
      }
      a.fillStyle = g;
      a.beginPath();
      a.roundRect(i + 1, j + 1, w - 3, h - 3, rand(4, 11));
      a.fill();
      a.strokeStyle = '#ffe0b35f';
      a.lineWidth = 2.8;
      a.beginPath();
      a.moveTo(i + 3, j + h - 7);
      a.lineTo(i + 4, j + 6);
      a.lineTo(i + w - 8, j + 4);
      a.stroke();
      for (let t = 0; t < 4; t++) {
        let x = i + rand() * w,
          y = j + 1;
        a.beginPath();
        a.moveTo(x, y);
        for (let b = 0; b < rand(2, 11); b++) {
          x += rand(-13, 14);
          y += rand(3, 14);
          a.lineTo(x, y);
        }
        a.strokeStyle = '#2d242135';
        a.lineWidth = rand(0.3, 2.5);
        a.stroke();
      }
    }
  for (let f = 8; f <= 1536; f *= 2) {
    let ctx = canvas(f, f),
      p = ctx.createImageData(f, f);
    for (let i = 0; i < p.data.length; i += 4) {
      let r = rand() * 255;
      p.data[i] = p.data[i + 1] = p.data[i + 2] = r;
      p.data[i + 3] = 255;
    }
    ctx.putImageData(p, 0, 0);
    a.globalAlpha = f >= 512 ? 0.19 : 0.082;
    a.drawImage(ctx.canvas, 0, 0, 1536, 1536);
  }
  let t = tex(a);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
let groundMap = stoneMap(false);
groundMap.anisotropy = 4;
groundMap.repeat.set(12, 12);
let ground = mesh(
  new T.PlaneGeometry(80, 80),
  new T.MeshPhongMaterial({ map: groundMap, color: 0xe4c8a9, specular: 0x494337, shininess: 10 }),
);
ground.castShadow = false;
ground.rotation.x = -PI / 2;
function wall(x, z, w, rot, h = 6.1) {
  let t = wallMap.clone();
  t.repeat.set(w / 9, h / 9);
  let a = mesh(new T.BoxGeometry(w, h, 2.4), new T.MeshLambertMaterial({ map: t }));
  a.position.set(x, h / 2, z);
  a.rotation.y = rot;
  let b = new Model();
  for (let y of [0.32, h - 0.25]) b.box('#786558', 0, y, 0, w, 0.44, 2.68);
  for (let i = 1; i < w; i += 1.65) {
    b.box(brick, i - w / 2, h + 0.41, 0.65, 1.14, 0.9, 1.03);
    b.box('#968474', i - w / 2, h + 0.88, 0.65, 1.25, 0.16, 1.15);
  }
  let o = b.add();
  o.position.set(x, 0, z);
  o.rotation.y = rot;
}
let wallMap = stoneMap(true);
const doors = [];
function tower(x, z, scale, main) {
  let b = new Model();
  b.box('#655052', 0, 3.55, 0, 16, 7.1, 6);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 11; j++)
      for (let i = 0; i < 4; i++)
        b.box(
          tone('#81645a', rand(0.7, 1.12)),
          s * (3.95 + 1.16 * i),
          0.32 + j * 0.636,
          3.05,
          1.14,
          0.621,
          0.35,
        );
    b.box(wood, s * 3.33, 3.56, 3.24, 0.52, 7.12, 0.66);
    for (let y of [0.55, 5.85, 6.77]) b.box(rim, s * 3.33, y, 3.24, 0.63, 0.19, 0.76);
    let base = b;
    if (main) b = new Model();
    for (let i = 0; i < 8; i++)
      b.box(tone(red, rand(0.82, 1.16)), s * (0.21 + 0.395 * i), 3.05, 3.07, 0.383, 6.1, 0.33);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 5; i++)
        b.stone('#f5c875', s * (0.31 + 0.595 * i), 0.48 + j * 0.79, 3.29, 0.086, 0.086, 0.085);
    for (let y of [0.15, 5.8]) b.box('#763a24', s * 1.6, y, 3.29, 3.1, 0.23, 0.13);
    b.cyl(rim, s * 0.51, 2.6, 3.36, 0.32, 0.32, 0.13, 8, 1, PI / 2);
    for (let i = 0; i < 10; i++)
      b.line(
        gold,
        v(s * 0.51 + 0.23 * sin((i * TAU) / 10), 2.43 + 0.23 * cos((i * TAU) / 10), 3.5),
        v(
          s * 0.51 + 0.23 * sin(((i + 1) * TAU) / 10),
          2.43 + 0.23 * cos(((i + 1) * TAU) / 10),
          3.5,
        ),
        0.04,
      );
    if (main) {
      let hinge = group(scene, s * 3.12, 0, z + 3.12),
        panel = b.add(hinge);
      panel.position.set(-s * 3.12, 0, -3.12);
      doors.push({ hinge, s });
      b = base;
    }
  }
  b.box(wood, 0, 6.5, 3.27, 6.25, 1.19, 0.55);
  function roof(y, w, d, h) {
    for (let s of [-1, 1]) {
      let f = (i, j) =>
        v(
          (i - 0.5) * w * (1 - 0.38 * j),
          y + h * (0.52 * j + 0.48 * j * j) + 0.96 * pow(abs(2 * i - 1), 5) * (1 - j),
          s * d * (1 - j),
        );
      for (let i = 0; i < 48; i++) {
        let l = i / 48,
          r = (i + 1) / 48;
        for (let j = 0; j < 3; j++) {
          let a = f(l, j / 3),
            u = f(l, (j + 1) / 3);
          b.quad(a, u, f(r, (j + 1) / 3), f(r, j / 3), tile);
          b.line('#4c4550', a, u, 0.056, 0.045, 4);
        }
        b.line(rim, f(l, 0), f(r, 0), 0.11);
        let a = f(l, 0),
          u = f(r, 0);
        a.y -= 0.24;
        u.y -= 0.24;
        b.line(wood, a, u, 0.16);
      }
      for (let i of [0, 1]) {
        let a = f(i, 0);
        b.line(rim, a, f(i, 1), 0.12);
        b.line(rim, a, a.clone().add(v(i ? 0.42 : -0.42, 0.72, s * 0.24)), 0.16, 0.01);
      }
    }
    b.box('#52312c', 0, y - 0.32, 0, w * 0.79, 0.46, d * 1.69);
    b.box(rim, 0, y + h, 0, w * 0.65, 0.23, 0.32);
    for (let s of [-1, 1]) {
      b.line(rim, v(s * w * 0.3, y + h, 0), v(s * w * 0.34, y + h + 0.48, 0), 0.21, 0.06);
    }
  }
  for (let i = 0; i < 2; i++) {
    let y = 7.35 + i * 3.34,
      w = i ? 9.4 : 13.5;
    b.box(red, 0, y - 0.17, 0, w + 2.25, 0.5, 7);
    b.box('#f0a44c', 0, y + 0.04, 0, w + 2.5, 0.11, 7.25);
    b.box(wood, 0, y + 1.24, 0, w, 2.32, 4.6);
    for (let j = -4; j <= 4; j++) {
      let q = (j * w) / 8;
      b.cyl(red, q, y + 1.29, 2.84, 0.17, 0.19, 2.58, 8);
      b.box(gold, q, y + 2.13, 2.85, 0.43, 0.14, 0.46);
      b.box(wood, q, y + 2.37, 3.25, 0.29, 0.24, 1.95);
      if (j < 4) {
        b.box(coal, q + w / 16, y + 1.28, 2.33, w / 9, 1.45, 0.13);
        for (let k = 1; k < 6; k++)
          b.box('#d9873f', q + (k * w) / 48, y + 1.28, 2.415, 0.037, 1.34, 0.04);
      }
      b.box(red, q, y + 0.45, 3.36, 0.14, 0.96, 0.14);
      b.stone(gold, q, y + 0.99, 3.36, 0.12, 0.13, 0.12);
    }
    for (let k of [0.33, 0.78]) b.box(red, 0, y + k, 3.36, w + 0.68, 0.13, 0.15);
    roof(y + 2.76, w + 4.7, 4.6, i ? 2.56 : 1.86);
  }
  let o = b.add();
  o.position.set(x, 0, z);
  o.scale.setScalar(scale);
  o.castShadow = false;
  if (main) {
    let entry = canvas(384, 384),
      g = entry.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, '#300c09');
    g.addColorStop(0.76, '#ffb64d');
    g.addColorStop(0.81, '#fff3be');
    g.addColorStop(1, '#855636');
    entry.fillStyle = g;
    entry.fillRect(0, 0, 384, 384);
    for (let s of [-1, 1]) {
      entry.fillStyle = '#3b1912';
      entry.beginPath();
      entry.moveTo(192 + s * 192, 0);
      entry.lineTo(192 + s * 66, 176);
      entry.lineTo(192 + s * 66, 312);
      entry.lineTo(192 + s * 192, 384);
      entry.fill();
    }
    plane(tex(entry), 0, 3.01, z + 3.013, 6.23, 6.02);
    let c = canvas(768, 216);
    c.fillStyle = '#231618';
    c.fillRect(0, 0, 768, 216);
    c.strokeStyle = '#ffca6d';
    c.lineWidth = 9;
    c.strokeRect(9, 9, 750, 198);
    c.lineWidth = 3;
    c.strokeRect(22, 22, 724, 172);
    c.fillStyle = '#ffd985';
    c.font = '164px war';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('赤 霞 關', 384, 109);
    plane(tex(c), 0, 6.66, z + 3.6, 5, 1.4);
  }
}
const obstacles = [],
  flags = [],
  braziers = [],
  fires = new Model();
function bannerMap(ally = false, sigil = '呂') {
  let a = canvas(384, 768);
  a.fillStyle = ally ? '#1261b0' : '#ae140f';
  a.fillRect(0, 0, 384, 768);
  a.fillStyle = ally ? '#14366b' : '#631116';
  a.fillRect(14, 0, 356, 768);
  a.fillStyle = ally ? '#1462cd' : '#c92614';
  a.fillRect(31, 0, 322, 768);
  a.strokeStyle = '#f9af4c';
  a.lineWidth = 5;
  a.strokeRect(39, 21, 306, 699);
  a.save();
  a.translate(192, 316);
  a.rotate(0.7854);
  a.fillStyle = ally ? '#194b9b' : '#85201a';
  a.fillRect(-106, -106, 212, 212);
  a.strokeRect(-106, -106, 212, 212);
  a.restore();
  a.font = '213px war';
  a.fillStyle = '#ffda7d';
  a.textAlign = 'center';
  a.fillText(ally ? sigil : '魏', 192, 389);
  for (let s of [-1, 1])
    for (let j of [0, 1, 2]) {
      a.beginPath();
      a.moveTo(62, 316 + s * (170 + 30 * j));
      a.lineTo(192, 316 + s * (235 + 30 * j));
      a.lineTo(322, 316 + s * (170 + 30 * j));
      a.stroke();
    }
  a.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 24; i++) {
    let x = rand(0, 385);
    a.beginPath();
    a.moveTo(x, 770);
    a.lineTo(x + rand(0, 26), rand(608, 759));
    a.lineTo(x + rand(10, 48), 770);
    a.fill();
  }
  return tex(a);
}
function flag(t, x, y, z, h, s) {
  if (!y) obstacles.push({ x, z, r: 0.48 });
  let w = h * 0.297;
  fires.line(wood, v(x, y, z), v(x, y + h + 0.3, z), 0.073, 0.048);
  fires.line(gold, v(x, y + h + 0.24, z), v(x, y + h + 0.76, z), 0.145, 0.003);
  fires.line(rim, v(x - w * 0.64, y + h, z), v(x + w * 0.64, y + h, z), 0.052);
  let g = new T.PlaneGeometry(w, h * 0.61, 8, 14);
  g.translate(0, -h * 0.305, 0);
  let o = mesh(g, new T.MeshLambertMaterial({ map: t, side: T.DoubleSide, alphaTest: 0.35 }));
  o.position.set(x, y + h, z);
  o.rotation.y = -s * 0.37;
  flags.push({
    o,
    a: g.attributes.position,
    copy: g.attributes.position.array.slice(),
    h,
    seed: rand(0, 6),
  });
}
function brazier(x, z) {
  braziers.push({ x, z });
  obstacles.push({ x, z, r: 0.88 });
  for (let s of [-1, 1])
    for (let t of [-1, 1])
      fires.line(
        coal,
        v(x + 0.42 * s, 0, z + 0.42 * t),
        v(x + s * 0.24, 1.72, z + t * 0.24),
        0.085,
      );
  fires.cyl('#413439', x, 1.58, z, 0.53, 0.29, 0.5);
  fires.cyl(rim, x, 1.78, z, 0.57, 0.57, 0.1);
  fires.cyl('#ff9228', x, 1.89, z, 0.43, 0.43, 0.14);
}
function mapleMap() {
  let a = canvas(256, 256);
  for (let i = 0; i < 400; i++) {
    let t = rand(0, TAU),
      r = sqrt(rand()) * 108,
      x = 128 + sin(t) * r,
      y = 128 + cos(t) * r;
    a.save();
    a.translate(x, y);
    a.rotate(t + rand(-1, 1));
    a.fillStyle = pick(['#fff2bc', '#b19778', '#fee1bc', '#e6be93', '#fff']);
    let s = rand(5, 22);
    a.beginPath();
    for (let j = 0; j < 14; j++) {
      let r = j % 2 ? s * 0.46 : s;
      a.lineTo(r * sin((j * PI) / 7), r * cos((j * PI) / 7));
    }
    a.fill();
    a.restore();
  }
  return tex(a);
}
let leaves = new Model(),
  trunks = new Model();
function tree(x, z, k) {
  obstacles.push({ x, z, r: 0.83 });
  function p(a, b, c) {
    return v(x + k * a, k * b, z + k * c);
  }
  let a = p(0, 0, 0),
    b = p(0.24, 2, 0),
    d = p(-0.1, 3.8, 0.05);
  trunks.line('#321d1b', a, b, 0.4 * k, 0.28 * k);
  trunks.line(wood, b, d, 0.29 * k, 0.21 * k);
  for (let i = 0; i < 11; i++) {
    let t = i * 2.4,
      r = rand(1.8, 3.5) * (1 - i / 16),
      c = p(r * 0.6 * cos(t), 3 + i * 0.29, r * 0.6 * sin(t)),
      e = p(r * cos(t), 3.8 + i * 0.27, r * sin(t));
    trunks.line('#362125', i < 4 ? b : d, c, 0.19 * k, 0.098 * k);
    trunks.line('#362125', c, e, 0.12 * k, 0.02 * k);
    for (let j = 0; j < 12; j++) {
      let x = e.x + rand(-1.1, 1.1) * k,
        y = e.y + rand(-0.64, 0.68) * k,
        z = e.z + rand(-1.1, 1.1) * k;
      let w = rand(0.48, 1.2) * k,
        h = w * rand(0.45, 0.85),
        a = v(w, rand(-0.5, 0.5) * k, rand(-0.45, 0.45) * k),
        b = v(-a.y * 0.5, h, rand(-0.66, 0.66) * k),
        m = v(x, y, z),
        u = m.clone().sub(a),
        f = m.clone().add(a);
      leaves.quad(
        u.clone().add(b),
        u.clone().sub(b),
        f.clone().sub(b),
        f.clone().add(b),
        pick(['#fb3612', '#cd1507', '#ff6814', '#ff921d', '#a81006', '#d5230d']),
      );
    }
  }
}

export {
  bannerMap,
  brazier,
  braziers,
  doors,
  fires,
  flags,
  ground,
  groundMap,
  leaves,
  mapleMap,
  obstacles,
  tower,
  tree,
  trunks,
};

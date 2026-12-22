import * as T from 'three';
import {
  Model,
  black,
  canvas,
  coal,
  deep,
  gilt,
  gold,
  group,
  ivory,
  mesh,
  silver,
  tex,
  v,
} from '../render/kit.js';
import { PI, TAU, abs, cos, sin } from '../core/math.js';
import { rand } from '../core/random.js';
import { arms, body, brass, halberd, head, hero, legs, plumes, ruby, steel } from './index.js';
import { CHIBI } from '../render/style.js';

function blade() {
  let b = new Model();
  b.line('#5a1713', v(-1.76, 0, 0), v(2.22, 0, 0), 0.043, 0.052, 10);
  for (let s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      let x = i * 0.24 * s;
      b.line(i % 2 ? brass : gold, v(x, 0, 0), v(x + 0.05, 0, 0), 0.055);
    }
  b.line(brass, v(-1.78, 0, 0), v(-1.96, 0, 0), 0.088, 0.005);
  b.line(gold, v(1.62, 0, 0), v(2.18, 0, 0), 0.1, 0.056);
  let edge = [
    [1.69, 0],
    [1.8, 0.18],
    [1.5, 0.39],
    [1.93, 0.33],
    [2.32, 0.17],
    [2.5, 0.079],
    [2, 0.14],
    [1.97, 0],
  ];
  for (let s of [-1, 1])
    for (let j of [-1, 1]) {
      let mid = v(1.97, s * 0.213, j * 0.075);
      for (let i = 0; i < edge.length; i++) {
        let p = edge[i],
          q = edge[(i + 1) % edge.length],
          a = v(p[0], p[1] * s, 0),
          d = v(q[0], q[1] * s, 0);
        b.tri(a, d, mid, i < 2 ? brass : i < 5 ? ivory : steel);
        b.line(gold, a, d, 0.016, 0.014, 4);
      }
      let p = v(2.3, 0, 0.081 * j),
        q = v(2.32, 0.131 * s, 0);
      b.tri(v(2.08, 0, 0), p, q, gold);
      b.tri(v(2.98, 0, 0), p, q, s > 0 ? ivory : silver);
    }
  b.stone(gold, 1.86, 0, 0, 0.2, 0.14, 0.145);
  b.stone(ruby, 1.87, 0, 0.119, 0.076, 0.074, 0.061);
  b.add(halberd, gilt);
  let tassel = new Model();
  for (let i = 0; i < 17; i++) {
    let t = rand(0.42, 0.88),
      u = rand(-0.1, 0.12);
    tassel.line(i % 3 ? ruby : '#ff5733', v(0, 0, 0), v(-0.47 * t, -0.5 * t, u), 0.056, 0.044);
    tassel.line(
      ruby,
      v(-0.47 * t, -0.5 * t, u),
      v(-0.98 * t, (-0.38 + rand(-0.22, 0.24)) * t, u * 1.3),
      0.042,
      0.004,
    );
  }
  let o = tassel.add(halberd, gilt);
  o.position.x = 1.6;
  return o;
}
let tassel = blade();
function capeTex(style = 0) {
  let a = canvas(768, 896),
    g = a.createLinearGradient(0, 0, 120, 896);
  let colors = [
    ['#750817', '#e51713', '#bf1112', '#650714'],
    ['#083328', '#118352', '#075c42', '#052c25'],
    ['#1b0538', '#732590', '#371051', '#190627'],
    ['#345462', '#eef9ed', '#b2d5d2', '#346470'],
  ][style];
  for (let [i, t] of [0, 0.26, 0.58, 1].entries()) g.addColorStop(t, colors[i]);
  a.fillStyle = g;
  a.fillRect(0, 0, 768, 896);
  for (let i = 0; i < 768; i++) {
    a.fillStyle = 'rgba(255,143,49,' + rand(0, 0.09) + ')';
    a.fillRect(i, 0, 1, 896);
  }
  a.lineWidth = 6;
  a.strokeStyle = style === 2 ? '#c8a6ff' : '#ffae3e';
  a.strokeRect(22, -30, 724, 846);
  a.lineWidth = 2;
  a.strokeRect(32, -30, 704, 835);
  a.translate(384, 342);
  for (let s of [-1, 1]) {
    a.save();
    a.scale(s, 1);
    a.fillStyle = style === 3 ? '#1e6873' : style === 2 ? '#c298ff' : '#ffb53f';
    a.beginPath();
    a.moveTo(0, -114);
    a.lineTo(34, -52);
    a.lineTo(12, 30);
    a.lineTo(55, -15);
    a.quadraticCurveTo(34, 60, 0, 153);
    a.fill();
    for (let i = 0; i < 5; i++) {
      a.save();
      a.translate(35 + i * 4, 22 - i * 29);
      a.rotate(-i * 0.13);
      a.beginPath();
      a.moveTo(0, 28);
      a.bezierCurveTo(35, -22, 110, 5, 135 + i * 13, -84);
      a.bezierCurveTo(125, 7, 28, -1, 5, 55);
      a.fill();
      a.restore();
    }
    a.beginPath();
    a.moveTo(25, 142);
    a.bezierCurveTo(70, 65, 165, 108, 157, 0);
    a.bezierCurveTo(188, 110, 54, 116, 0, 217);
    a.fill();
    for (let i = 0; i < 8; i++) {
      a.beginPath();
      a.moveTo(0 + i * 44, 458);
      a.lineTo(23 + i * 44, 418);
      a.lineTo(46 + i * 44, 458);
      a.stroke();
    }
    a.restore();
  }
  a.resetTransform();
  a.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 45; i++) {
    let x = rand(0, 768);
    a.beginPath();
    a.moveTo(x, 896);
    a.lineTo(x + rand(0, 35), rand(768, 891));
    a.lineTo(x + rand(1, 23), 896);
    a.fill();
  }
  return tex(a);
}
const cape = mesh(
  new T.PlaneGeometry(1, 1, 24, 26),
  new T.MeshLambertMaterial({ map: capeTex(), side: T.DoubleSide, alphaTest: 0.4 }),
  body,
);
cape.frustumCulled = false;
function buildHero() {
  let b = new Model();
  b.cyl(black, 0, 0.43, 0, 0.48, 0.287, 0.74, 12, 0.646);
  for (let i = 0; i < 5; i++) {
    let y = 0.17 + i * 0.126,
      r = 0.355 + i * 0.029;
    b.cyl(steel, 0, y, 0, r, r - 0.028, 0.142, 12, 0.71);
    b.cyl(brass, 0, y - 0.064, 0, r - 0.02, r - 0.026, 0.025, 12, 0.72);
  }
  b.cyl(coal, 0, 0.028, 0, 0.366, 0.385, 0.16, 12, 0.79);
  for (let y of [-0.071, 0.105]) b.cyl(gold, 0, y, 0, 0.392, 0.389, 0.04, 12, 0.79);
  for (let i = 0; i < 12; i++) {
    let a = (TAU * i) / 12;
    b.stone(gold, 0.384 * sin(a), 0.02, 0.3 * cos(a), 0.069, 0.07, 0.058);
    for (let j = 0; j < 4; j++) {
      let r = 0.415 + 0.046 * j,
        y = -0.122 - 0.107 * j;
      b.box(
        j % 2 ? black : '#383541',
        sin(a) * r,
        y,
        cos(a) * r * 0.81,
        r * 0.54,
        0.136,
        0.08,
        0,
        a,
        0,
      );
      b.box(
        j === 3 ? gold : brass,
        sin(a) * (r + 0.013),
        y - 0.064,
        cos(a) * (r + 0.013) * 0.81,
        r * 0.53,
        0.023,
        0.082,
        0,
        a,
        0,
      );
    }
  }
  b.cyl(ruby, 0, 0.81, 0, 0.344, 0.46, 0.148, 12, 0.86);
  b.ball('#cf855a', 0, 0.83, 0, 0.17, 0.18, 0.17);
  for (let s of [-1, 1]) {
    b.ball(ruby, 0.33 * s, 0.78, 0.203, 0.19, 0.11, 0.108);
    b.stone(gold, 0.33 * s, 0.772, 0.28, 0.093, 0.09, 0.054);
    b.line(gold, v(0, 0.17, -0.29), v(0.309 * s, 0.71, -0.29), 0.046);
  }
  b.add(body, gilt);
  let h = new Model();
  h.ball('#e19364', 0, 0.176, -0.033, 0.213, 0.266, 0.215);
  h.ball(deep, 0, 0.253, 0.048, 0.252, 0.264, 0.238);
  h.cyl(coal, 0, 0.316, 0, 0.18, 0.275, 0.25, 12, 0.99);
  h.cyl(gold, 0, 0.23, 0, 0.283, 0.28, 0.072, 12, 0.98);
  for (let i = 0; i < 3; i++) {
    let r = 0.254 + 0.021 * i;
    h.cyl(black, 0, 0.16 - i * 0.079, 0.107, r - 0.025, r, 0.091, 12, 0.65);
    h.cyl(brass, 0, 0.116 - i * 0.079, 0.107, r, r, 0.017, 12, 0.66);
  }
  h.cyl(gold, 0, 0.49, 0.035, 0.083, 0.194, 0.125, 10);
  h.stone(ruby, 0, 0.548, 0.037, 0.077, 0.096, 0.075);
  h.stone(deep, 0, 0.002, -0.157, 0.091, 0.089, 0.088);
  for (let s of [-1, 1]) {
    h.line(deep, v(s * 0.029, 0.188, -0.256), v(0.16 * s, 0.222, -0.216), 0.019, 0.015);
    h.ball(deep, 0.089 * s, 0.164, -0.231, 0.042, 0.014, 0.012);
    h.line(gold, v(0.14 * s, 0.305, -0.175), v(0.35 * s, 0.489, -0.095), 0.085, 0.017);
    h.line(gold, v(0.096 * s, 0.306, 0.199), v(0.196 * s, 0.54, 0.088), 0.063, 0.054);
    h.stone(gold, 0.22 * s, 0.16, -0.063, 0.06, 0.116, 0.061);
    let a = canvas(128, 1024);
    a.fillStyle = '#551419';
    a.fillRect(0, 0, 128, 1024);
    for (let i = 0; i < 31; i++) {
      a.fillStyle = i % 2 ? '#17151b' : '#aa2212';
      a.beginPath();
      a.moveTo(0, i * 34);
      a.lineTo(64, i * 34 - 38);
      a.lineTo(128, i * 34);
      a.lineTo(128, i * 34 + 32);
      a.lineTo(64, i * 34 - 6);
      a.lineTo(0, i * 34 + 32);
      a.fill();
      a.fillStyle = '#ffe5a5';
      a.beginPath();
      a.ellipse(65, i * 34, 16, 6, 0, 0, TAU);
      a.fill();
    }
    a.fillStyle = '#fda839';
    a.fillRect(61, 0, 6, 1024);
    let plume = mesh(
      new T.PlaneGeometry(1, 1, 2, 36),
      new T.MeshLambertMaterial({ map: tex(a), side: T.DoubleSide }),
      head,
    );
    plume.frustumCulled = false;
    plumes.push({ o: plume, s });
    let leg = group(hero, s * 0.218, 0.965, 0),
      knee = group(leg, 0, -0.5, 0);
    let l = new Model();
    l.cyl(black, 0, -0.215, 0, 0.17, 0.139, 0.51);
    l.add(leg, gilt);
    l = new Model();
    l.cyl(deep, 0, -0.222, 0, 0.149, 0.111, 0.398);
    l.ball(black, 0, -0.434, -0.077, 0.158, 0.126, 0.246);
    l.stone(brass, 0, 0, -0.084, 0.175, 0.169, 0.131);
    for (let i = 0; i < 4; i++) {
      let r = 0.158 - i * 0.009;
      l.cyl(i % 2 ? steel : black, 0, -0.085 - i * 0.079, 0, r, r - 0.012, 0.079);
      l.cyl(gold, 0, -0.088 - i * 0.079, 0, r + 0.002, r, 0.015);
    }
    l.add(knee, gilt);
    legs.push({ leg, knee, s });
    let arm = group(body, 0.454 * s, 0.702, 0),
      elbow = group(arm, 0, -0.394, 0);
    let a1 = new Model();
    a1.cyl(black, 0, -0.19, 0, 0.136, 0.117, 0.407);
    for (let i = 0; i < 4; i++) {
      let r = 0.253 - 0.012 * i,
        y = 0.049 - i * 0.086;
      a1.cyl(black, s * 0.04, y, 0, r - 0.048, r, 0.109, 8, 1.08);
      a1.cyl(gold, s * 0.04, y - 0.05, 0, r, r + 0.012, 0.026, 8, 1.08);
      for (let j = 0; j < 6; j++)
        a1.stone(
          brass,
          s * (0.04 + r * 0.92 * sin((j * PI) / 5)),
          y,
          r * cos((j * PI) / 5),
          0.024,
          0.024,
          0.027,
        );
    }
    a1.stone(gold, 0.083 * s, 0.096, 0, 0.241, 0.14, 0.267);
    a1.stone(black, 0.089 * s, 0.125, 0, 0.214, 0.132, 0.238);
    for (let i = -1; i <= 1; i++)
      a1.line(
        gold,
        v(s * 0.14, 0.14, i * 0.14),
        v(s * 0.414, 0.332 - abs(i) * 0.06, i * 0.22),
        0.092,
        0.003,
      );
    a1.add(arm, gilt);
    let a2 = new Model();
    a2.cyl(steel, 0, -0.157, 0, 0.158, 0.102, 0.34, 9);
    a2.ball(black, 0, -0.386, 0, 0.123, 0.126, 0.131);
    for (let y of [-0.028, -0.276, -0.34])
      a2.cyl(gold, 0, y, 0, y > -0.1 ? 0.165 : 0.124, y > -0.1 ? 0.165 : 0.133, 0.048, 9);
    a2.add(elbow, gilt);
    arms.push({ arm, elbow, s });
  }
  h.add(head, gilt);
  if (CHIBI) {
    body.scale.setScalar(CHIBI.body);
    head.scale.setScalar(CHIBI.head / CHIBI.body);
    halberd.scale.setScalar(1 / CHIBI.body);
    for (const { leg } of legs) leg.scale.setScalar(CHIBI.legs);
  }
}
buildHero();

export { cape, capeTex, tassel };

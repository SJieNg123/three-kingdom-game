import * as T from 'three';
import {
  FIGURE,
  Model,
  armor,
  black,
  gilt,
  gold,
  group,
  ivory,
  matte,
  mesh,
  scene,
  up,
  v,
  wood,
} from '../render/kit.js';
import { PI, TAU, abs, clamp, cos, lerp, max, sin, smooth } from '../core/math.js';
import { canAct } from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  arms,
  beardJoint,
  body,
  brass,
  cape,
  capeTex,
  darkCape,
  dragonArm,
  greenCape,
  hair,
  halberd,
  head,
  hero,
  id17,
  jade,
  legs,
  normalCape,
  oldBlade,
  oldHead,
  plumes,
  ribbons,
  silk,
  tassel,
  warriorHead,
} from './index.js';

function guanModel() {
  let b = new Model();
  b.ball('#b8492b', 0, 0.141, -0.05, 0.229, 0.284, 0.224);
  b.ball(hair, 0, 0.155, 0.063, 0.254, 0.29, 0.232);
  b.cyl(jade, 0, 0.385, 0.015, 0.206, 0.282, 0.267, 12);
  b.ball(silk, 0, 0.5, 0.064, 0.204, 0.111, 0.208, -0.27);
  b.cyl(silk, 0, 0.321, 0, 0.283, 0.29, 0.096, 12, 1, 0, 0, 0.12);
  b.cyl('#075238', 0, 0.388, 0, 0.26, 0.288, 0.076, 12, 1, 0, 0, -0.16);
  b.cyl(gold, 0, 0.277, 0, 0.29, 0.294, 0.021, 12, 0.989);
  b.stone(gold, 0, 0.334, -0.283, 0.099, 0.109, 0.047);
  b.stone('#239a79', 0, 0.336, -0.321, 0.072, 0.073, 0.032);
  b.stone('#ca5830', 0, 0.113, -0.275, 0.056, 0.09, 0.048);
  for (let s of [-1, 1]) {
    b.line(black, v(0.022 * s, 0.189, -0.278), v(0.185 * s, 0.237, -0.21), 0.024, 0.033);
    b.line(black, v(0.181 * s, 0.237, -0.21), v(0.226 * s, 0.239, -0.177), 0.03, 0.002);
    b.ball('#ffe0af', s * 0.095, 0.151, -0.256, 0.063, 0.014, 0.012, 0, 0.38 * s, 0.18 * s);
    b.ball(black, s * 0.076, 0.148, -0.269, 0.019, 0.016, 0.012);
    b.line(hair, v(0.004 * s, 0.052, -0.278), v(0.164 * s, 0.006, -0.248), 0.023, 0.047);
    b.line(hair, v(0.164 * s, 0.006, -0.248), v(0.23 * s, -0.312, -0.355), 0.047, 0.005);
    b.line(hair, v(0.188 * s, 0.129, -0.13), v(0.145 * s, -0.239, -0.263), 0.074, 0.066);
    b.ball('#b84e2c', s * 0.217, 0.085, -0.009, 0.053, 0.077, 0.045);
  }
  b.add(warriorHead, gilt);
  b = new Model();
  for (let j = -5; j <= 5; j++) {
    let t = j / 5,
      c = j % 2 ? '#19141a' : '#2c2023';
    b.line(
      c,
      v(t * 0.151, 0, -0.01 * cos(j)),
      v(t * 0.195, -0.313, -0.175 - 0.023 * cos(j)),
      0.061,
      0.065,
    );
    b.line(
      c,
      v(t * 0.195, -0.313, -0.175 - 0.023 * cos(j)),
      v(t * 0.151, -0.654 + abs(t) * 0.132, -0.203 - 0.018 * cos(j)),
      0.066,
      0.039,
    );
    b.line(
      c,
      v(t * 0.151, -0.654 + abs(t) * 0.132, -0.203 - 0.018 * cos(j)),
      v(t * 0.111, -0.888 + abs(t) * 0.202, -0.329 - 0.027 * cos(j)),
      0.043,
      0.003,
    );
  }
  b.add(beardJoint, matte);
  b = new Model();
  for (let s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      function thread(j, k) {
        let u = j / 10;
        return v(
          s * (0.04 + 0.61 * u + 0.11 * sin(u * 4)) + 0.055 * k,
          0.06 + 0.16 * sin(u * 7) - 0.37 * u + k * 0.024,
          0.103 * j,
        );
      }
      b.quad(thread(i, -1), thread(i, 1), thread(i + 1, 1), thread(i + 1, -1), i % 2 ? jade : silk);
      b.line(gold, thread(i, 1), thread(i + 1, 1), 0.009);
    }
  }
  b.add(ribbons, gilt);
  b = new Model();
  b.line('#153a31', v(-1.74, 0, 0), v(1.717, 0, 0), 0.054, 0.061, 10);
  for (let j = -8; j < 8; j++)
    b.line(j % 3 ? brass : gold, v(j * 0.194, 0, 0), v(j * 0.194 + 0.051, 0, 0), 0.066);
  b.line(gold, v(-1.69, 0, 0), v(-2.04, 0, 0), 0.103, 0.002);
  let spine = [
    [1.63, 0.05],
    [1.84, 0.22],
    [1.99, 0.477],
    [2.04, 0.247],
    [2.48, 0.29],
    [2.86, 0.465],
    [3.09, 0.696],
    [3.01, 0.341],
    [2.895, 0.08],
    [2.65, -0.179],
    [2.29, -0.31],
    [1.98, -0.331],
    [1.74, -0.22],
    [1.61, -0.055],
  ];
  for (let s of [-1, 1]) {
    let mid = v(2.197, 0.071, 0.104 * s);
    for (let i = 0; i < spine.length; i++) {
      let [x, y] = spine[i],
        [u, w] = spine[(i + 1) % spine.length],
        a = v(x, y, 0),
        z = v(u, w, 0);
      b.tri(a, z, mid, i < 6 ? '#476664' : i < 12 ? '#c4dde2' : '#396959');
      let l = a.clone().lerp(mid, 0.23),
        r = z.clone().lerp(mid, 0.23);
      l.z += 0.007 * s;
      r.z += 0.007 * s;
      b.quad(a, l, r, z, i < 6 ? gold : ivory);
    }
    b.line(gold, v(1.784, 0.009, 0.074 * s), v(2.08, 0.13, 0.11 * s), 0.041, 0.021);
    b.line(gold, v(2.08, 0.13, 0.11 * s), v(2.42, 0.09, 0.096 * s), 0.023, 0.003);
  }
  b.stone(gold, 1.701, 0.018, 0, 0.24, 0.185, 0.15);
  for (let s of [-1, 1]) b.stone(jade, 1.757, 0.045, 0.135 * s, 0.082, 0.064, 0.042);
  b.add(dragonArm, gilt);
}
guanModel();
const silkNormal = gilt.clone(),
  silkDark = gilt.clone();
silkNormal.color.set('#96f6c6');
silkDark.color.set('#c190ff');
silkDark.emissive.set('#21083b');
const luTorso = body.children.find((o) => o.isMesh && o !== cape);
game.scholar = false;
game.qinTail = 0;
game.songIndex = 0;
game.exposed = 0;
game.blown = 0;
game.blowX = 0;
game.blowZ = 0;
game.guest = 0;
const playerId = () => game.guest || id17();
const warriorNames = ['呂布', '關羽', '諸葛亮', '張遼', '周瑜', '趙雲', '張飛', '黃忠'];
const scholarHead = group(head),
  robe = group(body),
  fan = group(halberd),
  qin = group(hero);
const inkBlue = '#202b41',
  ivorySilk = '#fff2cb',
  aqua = '#157f78';
function scholarlyAttire() {
  let m = new Model();
  m.ball('#e8a375', 0, 0.159, -0.056, 0.213, 0.261, 0.221);
  m.ball(hair, 0, 0.197, 0.083, 0.235, 0.247, 0.206);
  m.cyl(inkBlue, 0, 0.429, 0.013, 0.213, 0.273, 0.386, 10, 0.941);
  m.cyl('#293f54', 0, 0.328, 0.013, 0.271, 0.288, 0.094, 12, 0.991);
  for (let y of [0.287, 0.385, 0.617])
    m.cyl(gold, 0, y, 0.013, y > 0.4 ? 0.219 : 0.283, y > 0.4 ? 0.221 : 0.284, 0.017);
  for (let i = -2; i <= 2; i++)
    m.line('#58778a', v(i * 0.067, 0.375, -0.2), v(i * 0.057, 0.608, -0.171), 0.015);
  m.stone(gold, 0, 0.336, -0.273, 0.066, 0.076, 0.035);
  m.stone('#32baa1', 0, 0.339, -0.298, 0.051, 0.059, 0.027);
  for (let s of [-1, 1]) {
    m.line(hair, v(0.025 * s, 0.2, -0.271), v(0.163 * s, 0.227, -0.208), 0.013, 0.021);
    m.ball(black, s * 0.089, 0.167, -0.251, 0.047, 0.015, 0.012, 0, s * 0.37, 0.14 * s);
    m.line(hair, v(0, 0.064, -0.272), v(0.117 * s, 0.031, -0.261), 0.021, 0.021);
    m.line(hair, v(0.117 * s, 0.031, -0.261), v(0.159 * s, -0.117, -0.258), 0.023, 0.003);
    m.line(inkBlue, v(s * 0.08, 0.34, 0.249), v(s * 0.24, -0.17, 0.42), 0.056, 0.039);
    m.line(inkBlue, v(s * 0.24, -0.17, 0.42), v(s * 0.39, -0.41, 0.58), 0.038, 0.007);
  }
  m.line(hair, v(0, -0.042, -0.177), v(0, -0.257, -0.271), 0.107, 0.065);
  m.line(hair, v(0, -0.257, -0.271), v(0.035, -0.562, -0.391), 0.071, 0.002);
  m.add(scholarHead, matte);
  m = new Model();
  m.cyl(ivorySilk, 0, 0.44, 0, 0.53, 0.341, 0.796, 14, 0.707);
  m.cyl('#d6e5df', 0, -0.384, 0, 0.415, 0.657, 0.82, 14, 0.774);
  for (let s of [-1, 1]) {
    m.line(inkBlue, v(0.356 * s, 0.81, -0.253), v(-0.216 * s, 0.069, -0.287), 0.068, 0.068, 6);
    m.line(gold, v(0.304 * s, 0.81, -0.295), v(-0.251 * s, 0.069, -0.33), 0.009);
    m.ball(inkBlue, 0.529 * s, 0.749, 0, 0.245, 0.183, 0.287);
    for (let i = 0; i < 3; i++)
      m.ball(i === 1 ? gold : ivorySilk, 0.56 * s, 0.706 - i * 0.075, 0, 0.25, 0.089, 0.304);
  }
  m.cyl(inkBlue, 0, 0.036, 0, 0.409, 0.452, 0.175, 14, 0.84);
  m.cyl(aqua, 0, 0.034, 0, 0.451, 0.455, 0.051, 14, 0.84);
  m.stone(gold, 0, 0.029, -0.379, 0.142, 0.121, 0.056);
  m.cyl(aqua, 0, -0.731, 0, 0.65, 0.666, 0.074, 14, 0.775);
  m.cyl(brass, 0, -0.782, 0, 0.666, 0.668, 0.035, 14, 0.775);
  m.add(robe, matte);
  m = new Model();
  m.line('#4c231d', v(-0.22, 0, 0), v(0.49, 0, 0), 0.037, 0.059);
  m.line(gold, v(0.16, 0, 0), v(0.46, 0, 0), 0.071, 0.061);
  for (let i = -5; i <= 5; i++) {
    let a = i * 0.118,
      l = 1.23 - 0.012 * i * i;
    let axis = v(cos(a), sin(a), 0),
      perp = v(-sin(a), cos(a), 0);
    let point = (t, w, z) =>
      v(0.192, 0, i * 0.007 + z)
        .addScaledVector(axis, t * l)
        .addScaledVector(perp, w);
    for (let s of [-1, 1])
      for (let j = 0; j < 9; j++) {
        let t = j / 9,
          u = (j + 1) / 9;
        let plume = (f) => point(f, s * 0.098 * sin(f * PI) ** 0.64, 0.036 * f);
        m.quad(
          point(t, 0, 0.042 * t),
          plume(t),
          plume(u),
          point(u, 0, 0.042 * u),
          j < 2 ? aqua : j === 2 ? gold : i % 2 ? '#f5f8ed' : '#c6e2dd',
        );
      }
    m.line('#b5a685', point(0.078, 0, 0.009), point(0.975, 0, 0.057), 0.011, 0.004);
  }
  m.stone(aqua, 0.29, 0, 0.074, 0.122, 0.099, 0.055);
  m.add(fan, matte);
  m = new Model();
  m.box('#421b18', 0, 0, 0, 2.07, 0.139, 0.488);
  m.box('#7d3127', 0, 0.072, 0, 2.06, 0.043, 0.46);
  for (let s of [-1, 1]) {
    m.box(inkBlue, s * 1.03, 0.013, 0, 0.112, 0.187, 0.504);
    m.box(gold, s * 0.912, 0.1, 0, 0.033, 0.069, 0.43);
    m.box('#492018', s * 0.742, -0.215, 0, 0.087, 0.401, 0.361);
    m.box(gold, s * 0.742, -0.391, 0, 0.107, 0.023, 0.391);
  }
  for (let i = -3; i <= 3; i++)
    m.line('#fff0bd', v(-0.93, 0.143, i * 0.053), v(0.93, 0.143, i * 0.053), 0.006);
  for (let i = -6; i <= 6; i++) m.stone(ivory, i * 0.127, 0.104, -0.203, 0.014, 0.011, 0.014);
  m.add(qin, gilt);
}
scholarlyAttire();
const skyCape = capeTex(3);
function rigCopy() {
  const root = hero.clone(true),
    lookup = new Map();
  function mapNodes(a, b) {
    lookup.set(a, b);
    for (let i = 0; i < a.children.length; i++) mapNodes(a.children[i], b.children[i]);
  }
  mapNodes(hero, root);
  const of = (o) => lookup.get(o);
  const copy = {
    hero: root,
    body: of(body),
    head: of(head),
    halberd: of(halberd),
    tassel: of(tassel),
    cape: of(cape),
    beardJoint: of(beardJoint),
    ribbons: of(ribbons),
    arms: arms.map(({ s, arm, elbow }) => ({ s, arm: of(arm), elbow: of(elbow) })),
    legs: legs.map(({ s, leg, knee }) => ({ s, leg: of(leg), knee: of(knee) })),
    plumes: plumes.map(({ o, s }) => ({ s, o: of(o) })),
    fan: of(fan),
    qin: of(qin),
    robe: of(robe),
    oldHead: oldHead.map(of),
    oldBlade: of(oldBlade),
    dragonArm: of(dragonArm),
    warriorHead: of(warriorHead),
    scholarHead: of(scholarHead),
    luTorso: of(luTorso),
  };
  for (let o of [copy.cape, ...copy.plumes.map((x) => x.o)]) o.geometry = o.geometry.clone();
  copy.cape.material = cape.material.clone();
  root.visible = false;
  scene.add(root);
  return copy;
}
const playerRig = {
  hero,
  body,
  head,
  halberd,
  tassel,
  cape,
  beardJoint,
  ribbons,
  arms,
  legs,
  plumes,
  fan,
  qin,
  robe,
  oldHead,
  oldBlade,
  dragonArm,
  warriorHead,
  scholarHead,
  luTorso,
};
const rivalRig = rigCopy();
function dress(r, id, dark) {
  let strategist = id === 2;
  r.oldHead.forEach((o) => (o.visible = id === 0));
  r.oldBlade.visible = id === 0;
  r.tassel.visible = !strategist;
  r.warriorHead.visible = id === 1;
  r.dragonArm.visible = id === 1;
  r.scholarHead.visible = r.fan.visible = r.robe.visible = strategist;
  r.luTorso.visible = !strategist;
  r.luTorso.material = id === 1 ? (dark ? silkDark : silkNormal) : gilt;
  r.warriorHead.traverse((o) => {
    if (o.isMesh) o.material = dark ? silkDark : gilt;
  });
  r.dragonArm.children[0].material = dark ? silkDark : gilt;
  r.cape.material.map = strategist ? skyCape : id === 0 ? normalCape : dark ? darkCape : greenCape;
  for (let { arm } of r.arms) {
    arm.children.find((o) => o.isMesh).visible = !strategist;
    arm.getObjectByName('sleeve').visible = strategist;
  }
  for (let { elbow } of r.arms)
    elbow.children.find((o) => o.isMesh).material = strategist ? scholarSleeve : gilt;
  r.hero.scale.set((id === 1 ? 1.084 : 1) * FIGURE, FIGURE, (id === 1 ? 1.03 : 1) * FIGURE);
}
const scholarSleeve = new T.MeshLambertMaterial({ color: 0xefe7cd, side: T.DoubleSide });
for (let r of [playerRig, rivalRig])
  for (let { arm } of r.arms) {
    let m = new Model();
    m.cyl('#f0f1de', 0, -0.17, 0, 0.174, 0.209, 0.443, 10);
    m.cyl(inkBlue, 0, -0.367, 0, 0.215, 0.216, 0.066, 10);
    m.cyl(gold, 0, -0.323, 0, 0.214, 0.218, 0.013, 10);
    let o = m.add(arm, matte);
    o.name = 'sleeve';
    o.visible = false;
  }
function specialPose(r, state, f, a) {
  let { hero, body, head, arms, legs, halberd, robe, fan, qin } = r;
  let { scholar, ult, attack, streak, ride, guardPose, running } = state;
  let song = scholar && ult >= 0,
    seat = song ? smooth(ult / 0.35) * (1 - smooth((ult - 2.76) / 0.24)) : 0;
  let block = guardPose > 0.003 ? guardPose : 0;
  if (running) {
    body.rotation.x -= 0.103;
    body.position.y += 0.04 * sin(2 * state.walk);
  }
  if (scholar) {
    body.rotation.y *= 0.8;
    robe.scale.y = 1 - seat * 0.39 - ride * 0.19;
    let sweep = attack ? sin(a * PI) : 0,
      sign = streak % 2 ? 1 : -1;
    let right = arms[1];
    right.arm.rotation.x = 0.44 + sweep * 0.97;
    right.arm.rotation.z = 0.36 + sign * 0.7 * sin(a * TAU) * sweep;
    right.elbow.rotation.x = 1.39 - 0.52 * sweep;
    halberd.rotation.set(0.12, 0.59 + sign * 1.25 * sin(a * TAU) * sweep, 0.99 - 0.68 * sweep);
    fan.rotation.x = 0.21 + 0.31 * sin(a * PI);
  }
  qin.visible = song && seat > 0.01;
  halberd.visible = !song;
  if (song) {
    let lift = ride * 0.64;
    body.position.y = lerp(body.position.y, 0.37, seat);
    body.rotation.set(-0.135, 0.02 * sin(game.time * 6), 0);
    head.rotation.set(-0.21 + 0.045 * cos(game.time * 11), 0, 0);
    qin.position.set(0, 0.435 + 0.02 * lift, -0.661);
    qin.scale.setScalar(max(0.001, seat));
    for (let { s, leg, knee } of legs) {
      leg.position.y = lerp(leg.position.y, 0.33, seat);
      leg.rotation.set(1.22, 0, s * 0.91);
      knee.rotation.set(-0.47, s * 1.54, -s * 1.44);
    }
    for (let { s, arm, elbow } of arms) {
      arm.rotation.set(
        0.48 + 0.1 * sin(14 * game.time + s),
        0.08,
        s * (0.11 + 0.21 * sin(game.time * 5 + s)),
      );
      elbow.rotation.set(0.94 + 0.16 * sin(game.time * 22 + s), 0, 0);
    }
  } else head.rotation.x = 0;
  if (block > 0) {
    body.rotation.x -= block * 0.16;
    for (let { s, arm, elbow } of arms) {
      arm.rotation.x = lerp(arm.rotation.x, 0.75, block);
      arm.rotation.z = lerp(arm.rotation.z, -s * 0.24, block);
      elbow.rotation.x = lerp(elbow.rotation.x, 1.64, block);
    }
    let rot = halberd.rotation;
    rot.set(
      lerp(rot.x, 0.1, block),
      lerp(rot.y, 0.07, block),
      lerp(rot.z, scholar ? 1.96 : 0.27, block),
    );
  }
  if (scholar || block > 0)
    halberd.position.copy(
      v(0, -0.38, 0)
        .applyQuaternion(arms[1].elbow.quaternion)
        .add(v(0, -0.394, 0))
        .applyQuaternion(arms[1].arm.quaternion)
        .add(arms[1].arm.position),
    );
}

// Keep new uniforms separate from the shared duel equipment.
const navy = armor(),
  crimson = armor();
navy.color.set('#6896d8');
crimson.color.set('#ea5743');
const zhang = group(head),
  zhou = group(head);
for (let helm of [zhang, zhou]) {
  let m = new Model(),
    wei = helm === zhang;
  m.ball('#dda07c', 0, 0.157, -0.048, 0.221, 0.267, 0.217);
  m.ball(hair, 0, 0.23, 0.099, 0.232, 0.253, 0.206);
  for (let s of [-1, 1]) {
    m.line(hair, v(0.023 * s, 0.208, -0.262), v(0.159 * s, 0.23, -0.206), 0.014, 0.021);
    m.ball(black, s * 0.089, 0.167, -0.251, 0.047, 0.015, 0.012, 0, s * 0.37, 0.14 * s);
    m.line(hair, v(0.15 * s, 0.27, 0.16), v(0.205 * s, -0.14, 0.25), 0.084, 0.054);
    m.line(hair, v(0.205 * s, -0.14, 0.25), v(0.25 * s, -0.59, 0.43), 0.055, 0.006);
  }
  if (wei) {
    m.cyl('#1d3553', 0, 0.4, 0, 0.152, 0.29, 0.358, 12);
    m.cyl(gold, 0, 0.279, 0, 0.281, 0.292, 0.04, 12);
    m.stone(gold, 0, 0.335, -0.268, 0.092, 0.152, 0.04);
    m.ball(hair, 0, 0.005, -0.146, 0.177, 0.184, 0.112);
    m.line('#21498d', v(0, 0.55, 0), v(0, 0.79, 0.16), 0.07, 0.138);
    m.line('#1f4183', v(0, 0.79, 0.16), v(0, 0.87, 0.42), 0.138, 0.174);
    m.line('#122246', v(0, 0.87, 0.42), v(0, 0.37, 0.95), 0.17, 0.014);
  } else {
    m.ball(hair, 0, 0.469, 0.073, 0.138, 0.186, 0.152);
    m.cyl(gold, 0, 0.443, 0.044, 0.153, 0.155, 0.11, 10);
    m.line(gold, v(-0.33, 0.503, 0), v(0.31, 0.503, 0), 0.017, 0.033);
    m.stone('#b51c17', 0, 0.44, -0.125, 0.052, 0.068, 0.032);
  }
  m.add(helm, matte);
}
// Personal equipment lives on the player rig, leaving the three enemy rigs intact.
const armory22 = [],
  heads22 = [],
  jackets22 = [];
const battleNames22 = ['龍翔九霄', '長坂怒吼', '百步穿楊'];
const awakened22 = ['銀龍裂空', '虎嘯山河', '萬箭穿雲'];
const palette22 = ['#65dcff', '#ff6534', '#ffdc67'];
const tips22 = [
  '龍膽　突刺直取前排，第四段迴槍，命中八人後增傷 18% 共 5 秒。',
  '猛虎　第三段可破防，第四段橫掃。一次命中八人後增傷 18% 共 5 秒。',
  '鷹眼　十步外射擊增傷 25%。一次命中八人後增傷 18% 共 5 秒。',
];
const battleBook22 = [
  {
    weapon: '龍膽槍',
    color: palette22[0],
    kind: 'ice',
    names: [
      '破雲刺',
      '龍抬首',
      '銀龍突陣',
      '盤龍捲',
      '逐電',
      '穿月',
      '落霜',
      '回馬槍',
      '龍尾掃',
      '銀河倒懸',
    ],
    style: '疾刺突陣',
    pair: '沿正面突進六步，長槍貫穿並擊破防禦。',
    fin: '旋槍挑起霜旋，捲走周圍守軍。',
  },
  {
    weapon: '丈八蛇矛',
    color: palette22[1],
    kind: 'fire',
    names: [
      '裂石',
      '拔山',
      '橫江斷',
      '天崩地裂',
      '猛虎下山',
      '撼嶽',
      '墜岩',
      '獅吼',
      '裂陣',
      '萬夫莫敵',
    ],
    style: '重矛破盾',
    pair: '雙手橫掃，震破護盾並延長倒地時間。',
    fin: '蛇矛砸地，掀起全周衝擊波。',
  },
  {
    weapon: '鐵胎弓',
    color: palette22[2],
    kind: 'gold',
    names: [
      '碎甲箭',
      '昇空箭',
      '貫日連珠',
      '八方飛羽',
      '奔雷箭',
      '追星',
      '墜日',
      '回弦',
      '流矢',
      '落雁',
    ],
    style: '遠射穿陣',
    pair: '張弓射出密集穿甲箭，貫穿正前方二十四步。',
    fin: '旋身向八方齊射，箭矢穿透盾陣。',
  },
];
for (let i = 0; i < 3; i++) {
  const root = group(head),
    suit = group(body),
    arm = group(halberd);
  heads22.push(root);
  jackets22.push(suit);
  armory22.push(arm);
  root.visible = suit.visible = arm.visible = false;
  const z = i === 0,
    f = i === 1,
    ar = i === 2;
  const main = z ? '#afcce6' : f ? '#33272b' : '#b97722',
    trim = z ? '#edfaff' : gold,
    lining = z ? '#127ac2' : f ? '#ac180e' : '#06654a';
  const locks = ar ? '#e4dfd1' : '#201c25';
  let m = new Model();
  m.ball(f ? '#b46d48' : '#db9567', 0, 0.164, -0.037, 0.224, 0.278, 0.223);
  m.ball(locks, 0, 0.25, 0.075, 0.25, 0.264, 0.232);
  m.cyl(f ? lining : main, 0, 0.38, 0, 0.203, 0.276, 0.216, 14);
  m.cyl(f ? '#721419' : trim, 0, 0.294, 0, 0.272, 0.282, 0.05, 14);
  m.ball(locks, 0, 0.508, 0.07, 0.15, 0.17, 0.14);
  m.stone(trim, 0, 0.32, -0.27, 0.093, 0.091, 0.038);
  m.stone(lining, 0, 0.316, -0.308, 0.044, 0.052, 0.021);
  for (let s of [-1, 1]) {
    m.line(
      locks,
      v(0.016 * s, 0.211, -0.26),
      v(0.179 * s, 0.242, -0.195),
      f ? 0.038 : 0.024,
      0.018,
    );
    m.ball(black, 0.082 * s, 0.167, -0.25, 0.041, 0.015, 0.016);
    m.line(locks, v(s * 0.19, 0.26, 0), v(s * 0.194, 0.028, 0.018), 0.079, 0.017);
    if (!z) {
      m.line(locks, v(s * 0.021, 0.085, -0.268), v(s * 0.179, -0.039, -0.25), 0.039, 0.01);
      for (let j = 0; j < 5; j++)
        m.line(
          locks,
          v(s * (0.045 + j * 0.038), 0.04, -0.196 + j * 0.033),
          v(
            s * (0.019 + j * (f ? 0.049 : 0.022)),
            (f ? -0.36 : -0.64) + j * 0.043,
            -0.42 + j * 0.037,
          ),
          0.105,
          0.008,
        );
    }
    if (f) {
      m.line(lining, v(0, 0.345, 0.183), v(0.325 * s, 0.43, 0.53), 0.087, 0.079);
      m.line(lining, v(0.325 * s, 0.43, 0.53), v(s * 0.49, 0.135, 0.88), 0.083, 0.002);
    } else {
      m.line(trim, v(s * 0.224, 0.319, -0.015), v(s * 0.29, 0.585, 0.28), 0.064, 0.007);
      m.line(main, v(s * 0.224, 0.294, 0.064), v(s * 0.278, -0.046, 0.138), 0.078, 0.052);
    }
  }
  if (!f) {
    m.cyl(trim, 0, 0.563, 0.06, 0.098, 0.144, 0.174);
    m.line(ivory, v(0, 0.643, 0.045), v(0, 0.85, 0.395), 0.06, 0.145);
    m.line(ivory, v(0, 0.85, 0.395), v(0.04, 0.39, 0.79), 0.145, 0.018);
    if (z) m.line(hair, v(0, 0.345, 0.253), v(0, -0.12, 0.54), 0.174, 0.04);
  }
  m.add(root, gilt);
  m = new Model();
  for (let s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      m.ball(
        j === 0 ? trim : main,
        s * (0.477 + j * 0.067),
        0.741 - 0.105 * j,
        0,
        0.237,
        0.137,
        0.312,
      );
      m.line(
        trim,
        v(s * 0.433, 0.741 - j * 0.106, -0.282),
        v(s * (0.65 + 0.055 * j), 0.72 - j * 0.105, -0.188),
        0.024,
      );
    }
    m.line(lining, v(0.3 * s, 0.791, -0.24), v(0.13 * s, 0.32, -0.318), 0.078);
    m.line(trim, v(0.345 * s, 0.777, -0.24), v(0.175 * s, 0.31, -0.316), 0.027);
  }
  m.stone(trim, 0, 0.49, -0.305, 0.178, 0.207, 0.066);
  m.stone(lining, 0, 0.49, -0.365, 0.103, 0.124, 0.045);
  if (ar) {
    m.line('#63311e', v(0.28, 0.09, 0.41), v(0.49, 0.906, 0.49), 0.142, 0.158);
    m.line(gold, v(0.48, 0.84, 0.48), v(0.5, 0.91, 0.485), 0.162, 0.166);
    for (let j = 0; j < 7; j++) {
      let a = v(0.48 + 0.09 * cos(j), 0.83, 0.49 + 0.09 * sin(j)),
        b = v(0.697 + 0.12 * cos(j), 1.28 + 0.08 * sin(j * 3), 0.526 + 0.122 * sin(j));
      m.line(wood, a, b, 0.016);
      m.line(ivory, b, b.clone().add(v(0.07, 0.15, 0.01)), 0.046, 0.024);
    }
  }
  m.add(suit, gilt);
  m = new Model();
  if (ar) {
    for (let s of [-1, 1]) {
      let q = v(0, 0, 0);
      for (let j = 1; j <= 14; j++) {
        let t = j / 14,
          d = v(0, s * t * 1.19, 0.38 * t - 0.17 * sin(t * PI * 1.65));
        m.line(
          j % 3 === 1 ? trim : j % 3 === 2 ? main : lining,
          q,
          d,
          0.078 - t * 0.043,
          0.079 - t * 0.045,
        );
        if (j === 10 || j === 7)
          m.line(gold, d, d.clone().add(v(0, s * 0.27, -0.23)), 0.099, 0.002);
        q = d;
      }
    }
  } else {
    m.line(f ? '#321410' : '#1a3862', v(-1.55, 0, 0), v(1.96, 0, 0), f ? 0.071 : 0.046);
    m.line(trim, v(-1.55, 0, 0), v(-1.81, 0, 0), 0.089, 0.003);
    for (let j = 0; j < 7; j++)
      m.line(trim, v(j * 0.48 - 1.37, 0, 0), v(j * 0.48 - 1.3, 0, 0), 0.079);
    m.line(gold, v(1.54, 0, 0), v(1.93, 0, 0), 0.111, 0.084);
    let a = v(1.88, 0, 0);
    for (let j = 1; j <= 18; j++) {
      let t = j / 18,
        d = v(1.88 + t * 1.28, f ? 0.134 * sin(t * PI * 3.7) : 0, 0),
        w = (f ? 0.163 : 0.113) * (1 - ((j - 1) / 18) ** 2);
      m.line(
        f ? (j % 4 === 1 ? gold : '#a6a1a4') : ivory,
        a,
        d,
        w,
        max(0.004, (f ? 0.163 : 0.113) * (1 - t ** 2)),
      );
      m.line(f ? '#c62013' : '#009eff', v(a.x, a.y, w), v(d.x, d.y, w * 0.92), 0.021);
      a = d;
    }
    for (let j = -2; j <= 2; j++)
      m.line(
        lining,
        v(1.6, 0, 0),
        v(1.29 + 0.045 * j, -0.45 - 0.08 * cos(j), j * 0.114),
        0.061,
        0.009,
      );
  }
  m.add(arm, gilt);
}
const strings22 = [];
for (let s of [-1, 1]) {
  const seg = mesh(
    new T.CylinderGeometry(0.008, 0.008, 1, 4),
    new T.MeshBasicMaterial({ color: 0xffedaa }),
    armory22[2],
    false,
  );
  strings22.push({ seg, s });
}
function dress22() {
  for (let i = 0; i < 3; i++)
    heads22[i].visible = jackets22[i].visible = armory22[i].visible = game.guest === i + 5;
  if (game.guest < 5) return;
  for (const o of oldHead) o.visible = false;
  oldBlade.visible = tassel.visible = false;
  cape.material.map = [skyCape, normalCape, greenCape][game.guest - 5];
  if (game.guest === 6) hero.scale.set(1.18 * FIGURE, 1.055 * FIGURE, 1.09 * FIGURE);
}
function motion22() {
  if (game.guest < 5 || game.climb || !canAct()) return;
  const t = fighter.attack ? clamp(1 - fighter.attack / fighter.swing) : 0,
    b = game.ult >= 0 ? sin(PI * clamp(game.ult / 1.63)) : 0;
  const f = sin(t * PI),
    swinging = fighter.streak === 4 || fighter.move?.span === TAU;
  if (game.guest === 7) {
    let draw = fighter.charge
      ? 0.95
      : fighter.attack
        ? smooth(t / 0.24) * (1 - smooth((t - 0.26) / 0.1))
        : b;
    body.rotation.y = 0.49 + 0.16 * draw;
    head.rotation.y = -body.rotation.y;
    arms[1].arm.rotation.set(1.26 + 0.14 * draw - 0.42 * fighter.guardPose, -0.42, 0.14);
    arms[1].elbow.rotation.x = 0.29 + 0.09 * draw;
    arms[0].arm.rotation.set(0.87 - 0.53 * draw, -0.28, -0.35);
    arms[0].elbow.rotation.x = 1.16 + 0.85 * draw;
    halberd.rotation.set(
      -b * 0.95,
      -body.rotation.y,
      0.34 - 0.34 * draw + 0.97 * fighter.guardPose,
    );
    for (const { seg, s } of strings22) {
      let a = v(0, s * 1.19, 0.38 - 0.17 * sin(PI * 1.65)),
        d = v(0, 0, 0.56 + 0.52 * draw);
      seg.position.lerpVectors(a, d, 0.5);
      seg.scale.y = d.distanceTo(a);
      seg.quaternion.setFromUnitVectors(up, a.sub(d).normalize());
    }
  } else if (game.guest === 5 && game.ult >= 0) {
    body.rotation.y = TAU * smooth(game.ult / 1.53) * 3;
    halberd.rotation.set(0.1, 0.42, 0.18 + 0.31 * cos(game.ult * 14));
  } else if (game.guest === 5 && fighter.attack && !swinging && !fighter.move?.type) {
    body.rotation.y = -0.28 * f;
    const thrust = sin(PI * smooth(t / 0.79));
    arms[1].arm.rotation.set(0.31 + thrust * 0.99, 0, 0.34);
    arms[1].elbow.rotation.x = 1.28 - thrust * 0.91;
    halberd.rotation.set(0.08, 1.55 + 0.28 * f, 0.33 * (1 - thrust));
  } else if (game.guest === 6) {
    if (game.ult >= 0) {
      body.rotation.x = 0.31 * b;
      arms[0].arm.rotation.x = 1.95 * b;
      arms[1].arm.rotation.x = 1.76 * b;
      halberd.rotation.z = 1.22 * b;
    } else if (fighter.attack) body.rotation.x -= 0.29 * f;
  }
  halberd.position.copy(
    v(0, -0.38, 0)
      .applyQuaternion(arms[1].elbow.quaternion)
      .add(v(0, -0.394, 0))
      .applyQuaternion(arms[1].arm.quaternion)
      .add(arms[1].arm.position),
  );
}

export {
  armory22,
  awakened22,
  battleBook22,
  battleNames22,
  crimson,
  dress,
  dress22,
  fan,
  luTorso,
  motion22,
  navy,
  palette22,
  playerId,
  playerRig,
  rivalRig,
  robe,
  scholarHead,
  skyCape,
  specialPose,
  tips22,
  warriorNames,
  zhang,
  zhou,
};

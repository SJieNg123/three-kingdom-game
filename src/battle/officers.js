// Each battle uses a single, independent officer. The base values are the spear template.
import * as T from 'three';
import { Model, armor, gold, group, ivory, matte, mesh, scene, up, v } from '../render/kit.js';
import {
  PI,
  TAU,
  abs,
  atan2,
  clamp,
  cos,
  hypot,
  lerp,
  max,
  min,
  sin,
  smooth,
} from '../core/math.js';
import { beginRoll, beginUkemi, guardHit, raiseGuard, spendGuard } from '../combat/rules.js';
import { createActor, fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { officerProfile } from '../combat/profiles.js';
import { pick, rand } from '../core/random.js';
import { withinHeight } from '../combat/reach.js';
import {
  BOW,
  SPEAR,
  SWORD,
  WOMEN,
  animateRig,
  archerModel,
  armed19,
  blockHit,
  bonus22,
  bout,
  captainDefense,
  clash,
  counter12,
  dmg,
  dress,
  emit,
  enemies,
  fireArrow,
  gust,
  heroFeet,
  hitUI,
  hurtHero,
  impact17,
  inFan,
  land251,
  msg,
  obstacles,
  officerEvade19,
  officerPower231,
  onCaptainDeath,
  onContact16,
  p,
  pluck,
  powered17,
  pulseRadius,
  pulseScale,
  rivalRig,
  smallSparks,
  stagger19,
  steed21,
  strikeBand,
  strikeFX,
  swordModel,
  template,
  townX,
  townZ,
  warriorNames,
  windAngle,
  windReach,
} from './index.js';

const officerTiers = [
  [10, 20, 1.25, 1],
  [15, 25, 1.5, 1.25],
  [25, 35, 2, 1.5],
];
const officerNames = [
  ['韓烈', '趙嶽', '梁靖', '曹烈'],
  ['秦霜', '凌雁', '杜若', '雲瑤'],
];
const weaponNames = ['長矛', '長劍', '弓箭'];
game.general = null;
game.entryTime = 0;
game.cutTime = 0;
game.morale = 0;
game.landTime = 0;
game.airSlash = 0;
const officerMat = armor(0.85);
function officerModel(female) {
  const root = group(scene),
    pivot = group(root),
    torso = group(pivot),
    helm = group(torso, 0, 0.81, 0),
    tail = group(helm, 0, 0.428, 0.125),
    cloak = group(torso, 0, 0.703, 0.21);
  const plate = female ? '#a01a59' : '#1459a4',
    edge = female ? '#ffdc94' : '#ebefff',
    skin = female ? '#ffbd92' : '#d99365',
    dark = '#181627',
    hair = '#1a1118',
    sash = female ? '#ff5586' : '#2399ee';
  let b = new Model();
  b.cyl(plate, 0, 0.399, 0, 0.484, female ? 0.23 : 0.343, 0.72, 12, 0.684);
  for (let i = 0; i < 4; i++) {
    let r = (female ? 0.264 : 0.362) + i * (female ? 0.051 : 0.029);
    b.cyl(i % 2 ? dark : plate, 0, 0.148 + i * 0.127, 0, r + 0.05, r, 0.134, 12, 0.73);
    b.cyl(edge, 0, 0.092 + i * 0.127, 0, r + 0.022, r + 0.015, 0.021, 12, 0.74);
  }
  b.cyl(gold, 0, 0.018, 0, 0.363, 0.379, 0.138, 12, 0.783);
  b.cyl(dark, 0, 0.019, 0, 0.38, 0.393, 0.074, 12, 0.775);
  b.stone(gold, 0, 0, -0.29, 0.136, 0.114, 0.075);
  b.stone(gold, 0, 0.519, -0.34, 0.159, 0.187, 0.075);
  b.stone(plate, 0, 0.519, -0.402, 0.078, 0.12, 0.037);
  b.cyl(sash, 0, 0.747, 0, 0.321, 0.452, 0.118, 10, 0.75);
  for (let j = 0; j < 10; j++) {
    let ang = (j * TAU) / 10;
    for (let i = 0; i < 3; i++) {
      let r = 0.388 + i * 0.052;
      b.box(
        i % 2 ? plate : dark,
        sin(ang) * r,
        -0.148 - i * 0.12,
        cos(ang) * r * 0.85,
        r * 0.61,
        0.167,
        0.064,
        0,
        ang,
        0,
      );
      b.box(
        edge,
        sin(ang) * r,
        -0.223 - i * 0.12,
        cos(ang) * r * 0.85,
        r * 0.61,
        0.026,
        0.071,
        0,
        ang,
        0,
      );
    }
  }
  for (let s of [-1, 1]) {
    b.line(edge, v(0.036 * s, 0.462, -0.34), v(0.366 * s, 0.69, -0.222), 0.044);
    for (let i = 0; i < 3; i++) {
      let r = 0.224 + i * 0.016;
      b.cyl(plate, s * (0.442 + i * 0.032), 0.713 - i * 0.08, 0, r - 0.05, r, 0.125, 8, 1.11);
      b.cyl(edge, s * (0.442 + i * 0.032), 0.661 - i * 0.08, 0, r, r, 0.026, 8, 1.11);
    }
    b.stone(gold, s * 0.474, 0.765, 0, 0.23, 0.131, 0.247);
    b.line(edge, v(s * 0.512, 0.77, 0), v(0.827 * s, 0.943, 0.06), 0.122, 0.006);
    b.stone(plate, s * 0.474, 0.691, -0.211, 0.126, 0.11, 0.061);
  }
  b.add(torso, officerMat);
  b = new Model();
  b.ball(skin, 0, 0.164, -0.058, 0.218, 0.253, 0.223);
  b.ball(hair, 0, 0.252, 0.026, 0.258, 0.264, 0.246);
  b.cyl(gold, 0, 0.283, 0, 0.27, 0.277, 0.062, 10);
  b.stone(plate, 0, 0.294, -0.258, 0.068, 0.092, 0.044);
  for (let s of [-1, 1]) {
    b.line(hair, v(s * 0.024, 0.189, -0.283), v(s * 0.157, 0.221, -0.235), 0.017, 0.012);
    b.ball(dark, s * 0.087, 0.166, -0.259, 0.044, 0.015, 0.013);
    b.line(hair, v(s * 0.202, 0.262, -0.102), v(s * 0.221, -0.106, -0.119), 0.075, 0.023);
    b.ball(gold, s * 0.226, 0.047, -0.057, 0.035, 0.069, 0.031);
    b.line(edge, v(s * 0.12, 0.285, -0.166), v(s * 0.301, 0.496, 0.016), 0.056, 0.004);
  }
  b.box('#8a291e', 0, 0.064, -0.253, 0.087, 0.017, 0.017);
  if (female) {
    b.ball(hair, 0, 0.456, 0.094, 0.164, 0.168, 0.157);
    b.line(gold, v(-0.24, 0.422, 0.05), v(0.24, 0.471, 0.02), 0.023);
  } else {
    b.cyl(plate, 0, 0.388, 0, 0.134, 0.274, 0.192, 10);
    b.cyl(gold, 0, 0.497, 0, 0.087, 0.128, 0.077, 10);
    b.line(hair, v(0, 0.04, -0.186), v(0, -0.163, -0.246), 0.096, 0.017);
  }
  b.add(helm, officerMat);
  b = new Model();
  let path = female
    ? [
        v(0, 0, 0),
        v(0.02, 0.196, 0.236),
        v(0.073, 0.136, 0.477),
        v(0.158, -0.245, 0.636),
        v(0.27, -0.54, 0.727),
      ]
    : [
        v(0, 0, -0.121),
        v(0, 0.278, -0.064),
        v(0.024, 0.346, 0.237),
        v(0.063, 0.203, 0.571),
        v(0.147, -0.132, 0.732),
      ];
  for (let i = 0; i < 4; i++)
    b.line(
      female ? hair : '#ddebff',
      path[i],
      path[i + 1],
      i === 0 ? 0.076 : 0.12,
      i === 3 ? 0.008 : 0.12,
    );
  b.add(tail, officerMat);
  b = new Model();
  for (let s of [-1, 1]) {
    b.quad(v(0, 0, 0), v(0.36 * s, 0, 0), v(0.568 * s, -1.27, 0.419), v(0, -1.43, 0.453), plate);
    b.line(edge, v(0.36 * s, 0, 0), v(0.568 * s, -1.27, 0.419), 0.019);
    b.line(edge, v(0.568 * s, -1.27, 0.419), v(0, -1.43, 0.453), 0.028);
  }
  b.add(cloak, matte);
  const limbs = [];
  for (let s of [-1, 1]) {
    let leg = group(pivot, 0.193 * s, -0.01, 0),
      knee = group(leg, 0, -0.491, 0);
    b = new Model();
    b.cyl(dark, 0, -0.253, 0, 0.157, 0.128, 0.51);
    b.add(leg, officerMat);
    b = new Model();
    b.cyl(plate, 0, -0.215, 0, 0.14, 0.098, 0.42);
    b.ball(dark, 0, -0.414, -0.056, 0.146, 0.125, 0.223);
    b.stone(edge, 0, 0, -0.087, 0.132, 0.148, 0.112);
    b.cyl(gold, 0, -0.324, 0, 0.116, 0.116, 0.045, 8);
    b.add(knee, officerMat);
    b = new Model();
    b.cyl(dark, 0, 0, 0, 0.107, 0.134, 1, 8);
    let upper = b.add(torso, officerMat);
    b = new Model();
    b.cyl(plate, 0, 0, 0, 0.101, 0.132, 1, 8);
    b.cyl(edge, 0, 0.392, 0, 0.115, 0.119, 0.085, 8);
    let lower = b.add(torso, officerMat);
    b = new Model();
    b.ball(dark, 0, 0, 0, 0.122, 0.127, 0.123);
    let fist = b.add(torso, officerMat);
    limbs.push({ s, leg, knee, upper, lower, fist });
  }
  b = new Model();
  b.line(plate, v(0, -1.27, 0), v(0, 1.67, 0), 0.046, 0.041);
  b.cyl(gold, 0, 1.469, 0, 0.094, 0.077, 0.162, 8);
  b.cyl('#f6361c', 0, 1.268, 0, 0.053, 0.113, 0.317, 7);
  b.cyl(ivory, 0, 1.878, 0, 0.005, 0.103, 0.616, 5, 0.62);
  b.cyl(gold, 0, -1.24, 0, 0.069, 0.054, 0.191, 6);
  let weapons = [b, swordModel(), archerModel()].map((m) => m.add(torso, officerMat));
  weapons[1].scale.setScalar(1.32);
  weapons[2].scale.setScalar(1.27);
  root.visible = false;
  return { root, pivot, torso, tail, cloak, limbs, weapons };
}
const captainModels = [officerModel(false), officerModel(true)];
let targetRing = mesh(
  new T.RingGeometry(0.92, 0.959, 48),
  new T.MeshBasicMaterial({
    color: 0xff4b17,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.93,
  }),
  scene,
  false,
);
targetRing.rotation.x = -PI / 2;
targetRing.visible = false;
function initChampion(g, id) {
  Object.assign(g, {
    champion: id,
    name: warriorNames[id],
    female: false,
    kind: id === 2 ? BOW : id === 1 ? SWORD : SPEAR,
    attack: 0,
    swing: 0,
    streak: 0,
    cast: -1,
    castCD: 5,
    hit: false,
    pulses: 0,
    dark: 0,
    exposed: 0,
    guardWait: 2.3,
    wait: 0.91,
  });
  g.body = officerBody(g.kind, id);
  return g;
}
function championPose(g) {
  let id = g.champion,
    r = rivalRig,
    dead = g.health <= 0;
  let falling = dead
    ? smooth((3 - game.cutTime) / 2.45)
    : g.knockTime > 0
      ? smooth(g.knockAge / 0.46) * smooth(g.knockTime / 0.29)
      : 0;
  let h = dead ? 0 : airHeight(g);
  if (r.id !== id || r.dark !== g.dark > 0) {
    r.id = id;
    r.dark = g.dark > 0;
    dress(r, id, r.dark);
  }
  r.hero.visible = (!dead && !game.gate) || game.cutTime > 0;
  r.hero.position.set(g.x, 0.27 * falling + h, g.z);
  r.hero.rotation.set(1.54 * falling, g.dir, 0, 'YXZ');
  if (g.body.roll > 0 && !dead) {
    let u = 1 - g.body.roll / g.body.profile.roll,
      spin = g.rollSide * TAU * smooth(u);
    r.hero.rotation.z = spin;
    r.hero.position.y += 0.92 * (1 - cos(spin)) - 0.19 * sin(PI * u);
  } else if (!dead) r.hero.rotation.x += (g.body.stun / g.body.profile.stagger) * 0.26;
  targetRing.visible = !dead && !game.gate;
  targetRing.position.set(g.x, 0.043, g.z);
  animateRig(r, {
    scholar: id === 2,
    ult: g.cast,
    attack: g.attack,
    streak: g.streak,
    swing: g.swing,
    walk: g.walk,
    speed: g.gait,
    ride: 0,
    guardPose: g.blockPose,
    landTime: 0,
    jumpY: 0,
    running: g.gait > 0.85,
  });
  if (g.dark > 0 && r.hero.visible) {
    for (let j = 0; j < 3; j++) {
      let a = game.time * 9 + 2.1 * j;
      emit(
        0,
        g.x + 0.59 * cos(a),
        rand(0.14, 1.63),
        g.z + 0.59 * sin(a),
        cos(a),
        5,
        sin(a),
        0.3,
        0.042,
        '#b367ff',
      );
    }
  }
}
function blastPlayer(g, force) {
  if (game.mounted && steed21.has(8)) {
    smallSparks(p, '#ccbaff');
    return;
  }
  let d = hypot(p.x - g.x, p.z - g.z) || 1;
  game.blowX = ((p.x - g.x) / d) * force;
  game.blowZ = ((p.z - g.z) / d) * force;
  game.blown = 0.65;
  fighter.jumpV = 10;
  stagger19(true);
}
function enemyPulse(g, i) {
  let r = pulseRadius(i);
  pluck(i);
  gust(g, r, TAU, 'song');
  if (hypot(p.x - g.x, p.z - g.z) > r || game.ult >= 0 || game.roundEnd || game.cutTime > 0) return;
  if (blockHit(true)) return;
  if (i === 5) {
    game.exposed = 0;
    blastPlayer(g, 20);
    return;
  }
  hurtHero(officerPower231(g) * pulseScale(i), true, true);
  if (i === 0) game.exposed = 2.51;
}
function rivalAI(g, dt, d, u, w) {
  let id = g.champion,
    ranged = id === 2;
  g.walk += dt * (1 + g.gait * 11);
  g.wait -= dt * g.will;
  g.guardWait -= dt;
  g.castCD -= dt;
  g.dark = max(0, g.dark - dt);
  if (g.cast >= 0) {
    g.cast += dt;
    if (ranged) {
      while (g.pulses < 6 && g.cast + 0.000001 >= (g.pulses + 1) * 0.5) enemyPulse(g, g.pulses++);
    } else if (!g.pulses && g.cast >= 0.52) {
      g.pulses = 1;
      if (id === 0) {
        gust(g, 12.95, TAU, 'fire');
        sfx('boom');
        game.shake = 0.16;
        if (d <= 12.95 && hurtHero(officerPower231(g) * 4.8)) blastPlayer(g, 12);
      } else {
        g.dark = 20;
        gust(g, 4.5, TAU, 'dark');
        note(412, 108, 0.56, 0.34);
      }
    }
    if (g.cast >= (ranged ? 3 : 1.63)) {
      g.cast = -1;
      g.castCD = id === 1 ? 23 : 15;
      g.wait = 0.49;
    }
    return;
  }
  if (g.attack > 0) {
    g.attack = max(0, g.attack - dt);
    if (!g.hit && g.attack <= g.swing * 0.655) {
      g.hit = true;
      let r = g.streak === 4 ? 6.37 : 5.13;
      if (ranged) gust(g, windReach[g.streak], windAngle[g.streak], 'wind');
      else gust(g, r, g.streak === 4 ? TAU : PI * 1.32, g.dark ? 'dark' : 'gold');
      if ((ranged ? inFan(g, p, g.streak) : d <= r) && fighter.jumpY < 1.78)
        hurtHero(officerPower231(g) * (g.dark ? 1.3 : 1) * (g.streak === 4 ? 2.92 : 1), ranged);
    }
    if (!g.attack) g.wait = g.streak === 4 ? 1.85 : 0.103;
    return;
  }
  g.dir = atan2(-u, -w);
  if (g.guard > 0) {
    g.guard = max(0, g.guard - dt);
    if (!g.guard) g.guardWait = rand(3, 4.7);
  } else if (g.castCD <= 0 && d < 12.95 && !g.dark) {
    g.cast = 0;
    g.pulses = 0;
    g.gait = 0;
    msg(g.name + '　' + ['炎爆', '魔化', '空城絕響'][id], 1.45);
    sfx('charge');
    return;
  } else if (g.wait <= 0 && d < (ranged ? 9.8 : 4.66)) {
    g.streak = (g.streak % 4) + 1;
    g.attack = g.swing = g.streak === 4 ? 0.62 : 0.412;
    g.hit = false;
    g.gait = 0;
    sfx('swish');
    return;
  } else if (g.guardWait <= 0 && d < 7.1 && g.wait > 0.3) {
    raiseOfficerGuard(g, 0.94);
    g.guardWait = 4;
  }
  let radial = clamp((d - (ranged ? 7.6 : 2.62)) * 1.32, -0.76, 1);
  let pace = 3.65 * (g.guard ? 0.8 : d > 10 ? 1.15 : 1),
    side = sin(game.time * 1.6) * (ranged ? 0.35 : 0.12);
  g.gait = min(1, hypot(radial, side));
  g.x = clamp(
    g.x + pace * dt * (u * radial - w * side),
    game.town.x - 20.5 * land251,
    game.town.x + 20.5 * land251,
  );
  g.z = clamp(
    g.z + pace * dt * (w * radial + u * side),
    game.town.z - 20.5 * land251,
    game.town.z + 20.5 * land251,
  );
}

function poseOfficer() {
  let g = game.general;
  rivalRig.hero.visible = false;
  if (!g) return;
  if (g.champion != null) {
    championPose(g);
    return;
  }
  let model = captainModels[+g.female],
    { root, pivot, torso, tail, cloak, limbs, weapons } = model;
  let dead = g.health <= 0,
    fall = dead ? smooth((3 - game.cutTime) / 2.45) : 0;
  let roll = g.body.roll > 0 ? 1 - g.body.roll / g.body.profile.roll : 0,
    tuck = sin(PI * roll),
    step = sin(g.walk) * g.gait;
  let block = g.blockPose,
    hit = g.body.stun / g.body.profile.stagger,
    draw = g.charge,
    melee = g.kind !== BOW;
  let swing = melee ? sin(PI * clamp((draw - 0.2) / 0.53)) : 0,
    aim = melee ? 0 : smooth(draw / 0.4) * (1 - smooth((draw - 0.69) / 0.26));
  root.position.set(g.x, 0, g.z);
  root.rotation.y = g.dir;
  root.visible = (!dead && !game.gate) || game.cutTime > 0;
  targetRing.visible = !dead && !game.gate;
  targetRing.position.set(g.x, 0.043, g.z);
  pivot.position.y = 1.012 - 0.092 * swing - 0.067 * abs(step) - 0.31 * tuck - 0.745 * fall;
  pivot.rotation.set(0.12 * hit + fall * 1.53, 0, tuck ? g.rollSide * TAU * roll : 0);
  torso.rotation.set(
    0.29 * hit - 0.17 * swing - 0.35 * tuck,
    -0.43 * swing - 0.31 * aim,
    0.055 * sin(g.walk),
  );
  tail.rotation.x = 0.19 * sin(game.time * 4) + 0.13 * g.gait;
  cloak.rotation.x = -0.2 * g.gait + 0.081 * sin(game.time * 4);
  if (!dead && g.knockTime > 0) {
    let f = smooth(g.knockAge / 0.46) * smooth(g.knockTime / 0.29);
    pivot.rotation.x = f * 1.53;
    pivot.position.y =
      1.012 - 0.72 * f + (g.airTime > 0 ? airHeight(g) : 0.36 * sin(PI * clamp(g.knockAge / 0.46)));
  }
  let w = weapons[g.kind];
  weapons.forEach((x) => (x.visible = x === w && tuck < 0.45));
  for (let { s, leg, knee, upper, lower, fist } of limbs) {
    leg.rotation.z = s * 0.21;
    leg.rotation.x = 0.185 + s * step * 0.54 + 0.94 * tuck + 0.12 * swing;
    knee.rotation.x = -0.29 - 0.56 * max(0, s * step) - 1.38 * tuck;
    let hand = fist.position;
    hand.set(0.528 * s, 0.163 + 0.098 * s * step, -0.392);
    if (!melee) {
      if (s < 0) hand.set(-0.31 + 0.275 * aim, 0.325 + 0.343 * aim, -0.438 - 0.312 * aim);
      else hand.set(0.236, 0.228 + 0.417 * aim, -0.244 + 0.116 * aim);
    } else if (s > 0) {
      hand.set(
        0.52 - 0.181 * block - (g.kind === SWORD ? 0.46 : 0.077) * swing,
        0.274 + 0.308 * block + 0.178 * swing,
        -0.396 - 0.263 * block - 0.327 * swing,
      );
    } else if (block > 0.01)
      hand.set(-0.52 + 0.251 * block, 0.194 + 0.277 * block, -0.39 - 0.184 * block);
    hand.lerp(v(s * 0.22, 0.202, -0.298), tuck);
    if (melee === s > 0) {
      w.position.copy(hand);
      if (!melee) w.rotation.set(-0.08, 0, 0.42 * (1 - aim));
      else if (g.kind === SPEAR)
        w.rotation.set(0.41 + 1.17 * swing - 0.38 * block, 0, -0.18 + 1.57 * block);
      else w.rotation.set(0.18 + 1.66 * swing, 0.13 * swing, -0.44 + 1.86 * block + 0.99 * swing);
    }
    let shoulder = v(0.446 * s, 0.655, 0),
      elbow = shoulder.clone().lerp(hand, 0.49);
    elbow.y -= 0.172;
    elbow.x += s * 0.157;
    elbow.z += 0.12;
    for (let [part, a, b] of [
      [upper, shoulder, elbow],
      [lower, elbow, hand],
    ]) {
      let delta = b.clone().sub(a);
      part.position.copy(a).lerp(b, 0.5);
      part.scale.y = delta.length();
      part.quaternion.setFromUnitVectors(up, delta.normalize());
    }
  }
}
function makeOfficer(rank, female = rand() < 0.5, kind = pick([SPEAR, SWORD, BOW])) {
  const [lo, hi, stat, will] = officerTiers[rank],
    maxHP = template.health * rand(lo, hi);
  let x = p.x,
    z = p.z;
  for (let i = 0; i < 30; i++) {
    x = clamp(p.x + pick([-1, 1]) * rand(2, 3.65), townX() - 19 * land251, townX() + 19 * land251);
    z = clamp(
      p.z + (p.z < townZ() - 15 * land251 ? 1 : -1) * rand(4.5, 6.35),
      townZ() - 21 * land251,
      townZ() + 19 * land251,
    );
    if (hypot(x - p.x, z - p.z) > 3 && !obstacles.some((o) => hypot(x - o.x, z - o.z) < o.r + 1))
      break;
  }
  return {
    x,
    z,
    dir: atan2(x - p.x, z - p.z),
    female,
    kind,
    name: pick(officerNames[+female]),
    maxHP,
    health: maxHP,
    atk: template.attack * stat,
    def: template.defense * stat,
    will: template.will * will,
    walk: 0,
    gait: 0,
    charge: 0,
    wait: 1.16,
    guard: 0,
    guardWait: 0.67,
    blockPose: 0,
    rollSide: 1,
    notice: 4.5,
    body: officerBody(kind, null),
  };
}
// A blow staggers the officer; strength 1 is a full stagger.
function staggerOfficer(g, strength = 1) {
  g.body.stun = max(g.body.stun, g.body.profile.stagger * strength);
}
// knockTime, knockAge and airTime time the knockdown and drive its animation and
// slide. The body mirrors them so the shared rules see the officer airborne
// (falling once past the top of the arc) or down.
function syncKnock(g) {
  const b = g.body;
  b.fall = g.knockTime > 0 && g.airTime > 0;
  b.down = b.fall ? 0 : g.knockTime;
  b.jumpY = airHeight(g);
  b.jumpV = b.fall && g.knockAge < 0.575 ? 1 : -1;
}
// How high a launched officer's feet are; 0 on the ground.
function airHeight(g) {
  return g.airTime > 0 ? 3.12 * sin(PI * clamp(g.knockAge / 1.15)) : 0;
}
// Roll and guard state, run by the shared combat rules.
function officerBody(kind, champion) {
  return createActor(
    officerProfile({ archer: kind === BOW || champion === 2, difficulty: game.difficulty }),
  );
}
// The AI raises the guard for t seconds with a fresh set of slots.
function raiseOfficerGuard(g, t) {
  g.guard = t;
  raiseGuard(g.body);
}
function enterOfficer() {
  game.general = makeOfficer(game.difficulty);
  game.general.name = game.town.red?.name || game.general.name;
  game.general.female = WOMEN.includes(game.general.name);
  game.general.health = game.general.maxHP * max(0.01, 1 - game.town.duelWear);
  // In the headquarters only the last officer to come out is the boss.
  if (game.town.champion != null && game.town.duels >= game.town.officers - 1)
    initChampion(game.general, game.town.champion);
  let g = game.general;
  for (let j = 0; j < 27; j++)
    emit(0, g.x, 0.1, g.z, rand(-1.9, 1.9), rand(2, 8), rand(-1.9, 1.9), 0.86, 0.036, gold);
  note(119, 49, 0.6, 0.62);
  note(220, 308, 1.23, 0.18, 0.048, 0, 'triangle');
}
function officerAI(dt) {
  if (!game.general) {
    game.entryTime -= dt;
    if (
      game.town &&
      !game.roundEnd &&
      !game.gate &&
      game.town.duels < game.town.officers &&
      (game.entryTime <= 0 || (game.town.fallen >= 8 && game.town.duels === 0))
    )
      enterOfficer();
    return;
  }
  let g = game.general;
  if (g.health <= 0 || game.roundEnd || game.broken) return;
  g.exposed = max(0, (g.exposed || 0) - dt);
  if (officerEvade19(g, dt)) return;
  if (g.knockTime > 0) {
    g.knockTime = max(0, g.knockTime - dt);
    g.knockAge += dt;
    g.airTime = max(0, (g.airTime || 0) - dt);
    syncKnock(g);
    let power = dt * Math.exp(-3.85 * max(0, g.knockAge - 0.42));
    g.x = clamp(g.x + power * g.ramX, game.town.x - 21 * land251, game.town.x + 21 * land251);
    g.z = clamp(g.z + power * g.ramZ, game.town.z - 21 * land251, game.town.z + 21 * land251);
    return;
  }
  let dx = p.x - g.x,
    dz = p.z - g.z,
    d = max(0.01, hypot(dx, dz)),
    u = dx / d,
    w = dz / d,
    bow = g.kind === BOW,
    spear = g.kind === SPEAR;
  g.body.stun = max(0, g.body.stun - dt);
  g.blockPose = lerp(g.blockPose, +(g.guard > 0), 1 - Math.exp(-21 * dt));
  if (g.champion != null) {
    rivalAI(g, dt, d, u, w);
    return;
  }

  g.dir = atan2(-dx, -dz);
  g.guardWait -= dt;
  g.wait -= dt * g.will;
  let reach = bow ? 17 : spear ? 3.35 : 2.52;
  if (g.guard > 0) {
    g.guard = max(0, g.guard - dt);
    if (!g.guard) g.guardWait = rand(2.4, 4.45);
  } else if (!g.charge) {
    if (!bow && g.guardWait <= 0 && d < 6.3) raiseOfficerGuard(g, rand(0.73, 1.13));
    else if (g.wait <= 0 && d <= reach) g.charge = 0.001;
  }
  if (g.charge) {
    let before = g.charge,
      contact = bow ? 0.67 : 0.48;
    g.charge += dt * g.will;
    if (before < contact && g.charge >= contact) {
      if (bow) fireArrow(g);
      else if (d <= reach + 0.31 && fighter.jumpY < 1.48) {
        if (bout) {
          gust(g, reach + 0.32, PI * 0.88, 'fire');
          sfx('swish');
        }
        hurtHero(officerPower231(g));
      }
    }
    if (g.charge > (bow ? 0.97 : 0.8)) {
      g.charge = 0;
      g.wait = bout ? (bow ? 0.96 : 0.57) : bow ? 1.35 : 0.82;
    }
  }
  let pace = (bow ? 2.55 : 3.65) * (g.guard ? 0.37 : g.charge ? (bow ? 0.5 : 0) : 1);
  let front = clamp((d - (bow ? 7.63 : reach - 0.52)) * 1.4, -0.82, 1),
    side = bow ? 0.57 * sin(game.time * 1.6) : 0.11 * sin(game.time * 2);
  g.x = clamp(
    g.x + dt * pace * (u * front - w * side),
    townX() - 20.1 * land251,
    townX() + 20.1 * land251,
  );
  g.z = clamp(
    g.z + dt * pace * (w * front + u * side),
    townZ() - 21.5 * land251,
    townZ() + 19.5 * land251,
  );
  for (let o of obstacles) {
    let q = g.x - o.x,
      r = g.z - o.z,
      len = hypot(q, r) || 0.001;
    if (len < o.r) {
      g.x = o.x + (q * o.r) / len;
      g.z = o.z + (r * o.r) / len;
    }
  }
  g.gait = clamp(hypot(front, side) * pace * 0.25);
  g.walk += dt * (g.gait * 10 + 1);
  if (bout) return;
  for (let e of enemies)
    if (e.mode === 0) {
      let ax = e.x - g.x,
        az = e.z - g.z,
        len = hypot(ax, az) || 0.01;
      if (len < 1.23) {
        let k = ((1.23 - len) * min(1, dt * 16)) / len;
        e.x += k * ax;
        e.z += k * az;
      }
    }
}
// A side-step, or with ukemi an escape out of a stagger or knockdown.
function dodge(g, ukemi = false) {
  g.charge = 0;
  g.wait = 0.44;
  g.guard = 0;
  g.startX = g.x;
  g.startZ = g.z;
  let best = -1;
  for (let s of [-1, 1]) {
    let x = clamp(g.x + 3.28 * cos(g.dir) * s, townX() - 20 * land251, townX() + 20 * land251),
      z = clamp(g.z - 3.28 * sin(g.dir) * s, townZ() - 21 * land251, townZ() + 18.8 * land251);
    let score = hypot(x - g.x, z - g.z) + rand(0, 0.3);
    if (obstacles.some((o) => hypot(o.x - x, o.z - z) < o.r + 0.24)) score *= 0.15;
    if (score > best) {
      g.endX = x;
      g.endZ = z;
      g.rollSide = -s;
      best = score;
    }
  }
  (ukemi ? beginUkemi : beginRoll)(atan2(g.endX - g.x, g.endZ - g.z), g.body);
  for (let i = 0; i < 7; i++)
    emit(2, g.x, 0.14, g.z, rand(-1.2, 1.2), 0.36, rand(-1, 1), 0.45, 1.5, '#e6c8a7');
  note(1303, 175, 0.33, 0.31, 0, 1.4);
}
function officerHit(big, radius, m = null) {
  let g = game.general;
  if (
    !g ||
    g.health <= 0 ||
    game.roundEnd ||
    game.broken ||
    hypot(p.x - g.x, p.z - g.z) > radius ||
    !withinHeight(heroFeet(), airHeight(g), strikeBand(big)) ||
    g.body.evade > 0
  )
    return 0;
  if (g.champion == null && !g.knockTime && g.kind === BOW && g.body.rollCool <= 0) {
    dodge(g);
    return 0;
  }
  let block = (g.body.blocking = g.guard > 0);
  if (block) clash(g, 1.64);
  hitUI(g);
  // Light-handed heroes take one guard slot per blow, the others two.
  const light = game.scholar || game.guest === 7;
  // A champion's guard stops a blow outright while it has the slots for it.
  if (g.champion != null && block && !big && !m?.pierce && !powered17()) {
    const r = guardHit(light, g.body);
    if (r === 'blocked') spendGuard(light, g.body);
    if (g.body.guardBroken) {
      g.guard = 0;
      g.guardWait = 4.1;
    }
    if (r === 'blocked') return 1;
    block = false;
  }
  let reduced = block && !big && !game.finale && !powered17();
  // Any other officer's guard softens a blow and gives way once its slots run out.
  if (g.champion == null && reduced) {
    const r = guardHit(light, g.body);
    if (r === 'blocked') spendGuard(light, g.body);
    if (g.body.guardBroken) {
      g.guard = 0;
      g.guardWait = 2.75;
    }
    if (r === 'broken') reduced = false;
  }
  g.health = max(
    0,
    g.health -
      dmg(
        armed19(big, m, false, !big && !!bout && fighter.counterWindow > 0) *
          bonus22(g, m) *
          (!big ? counter12() : 1) *
          (m ? m.power : big ? 4.8 : game.finale ? 2.92 : 1) *
          (reduced ? 0.23 : 1) *
          (game.scholar && g.exposed > 0 ? 1.25 : 1),
        captainDefense(g),
      ),
  );
  if (!reduced) {
    strikeFX(g, big);
    staggerOfficer(g);
    onContact16(m, g, true);
    impact17(g, m, big, block, true);
    if (g.guard) {
      g.guard = 0;
      g.guardWait = 2.75;
    }
  }
  if (g.health === 0) {
    onCaptainDeath(g);
  }
  return 1;
}

export {
  airHeight,
  captainModels,
  dodge,
  enterOfficer,
  initChampion,
  officerAI,
  officerHit,
  poseOfficer,
  raiseOfficerGuard,
  staggerOfficer,
  syncKnock,
  targetRing,
  weaponNames,
};

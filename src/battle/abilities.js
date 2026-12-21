// Same volumes for both warriors and commanders. +Z is behind at yaw zero.
import * as T from 'three';
import { $, mesh, rgb, scene } from '../render/kit.js';
import { PI, TAU, clamp, cos, dirDistance, hypot, lerp, max, min, sin } from '../core/math.js';
import { canGuard, guardHit, spendGuard } from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  COUNT,
  activeBuff14,
  armed19,
  batch,
  blast17,
  bout,
  brink17,
  capture,
  clash,
  contested,
  demoGuard12,
  dmg,
  emit,
  enemies,
  enemies14,
  fieldFoes252,
  flush,
  hero,
  heroDefense,
  hitUI,
  impact25,
  keys,
  legendary19,
  mod19,
  obstruct17,
  onCaptainDeath,
  onTroopDeath,
  onWall25,
  p,
  parry12,
  parry16,
  playerId,
  powered17,
  put,
  rescue18,
  resistance,
  resolve12,
  rivalRig,
  siegeAttack,
  skill18,
  specialWeapon201,
  spirit17,
  stagger19,
  staggerOfficer,
  steed21,
  street25,
  syncKnock,
  targets14,
  warFinish,
} from './index.js';

const windReach = [0, 10, 10, 12, 11, 12.5, 13, 14, 15],
  windAngle = [0, PI / 2, PI / 2, PI * 0.71, TAU, PI * 0.81, PI * 0.9, PI * 0.95, TAU];
function inFan(source, target, n) {
  let x = target.x - source.x,
    z = target.z - source.z,
    d = hypot(x, z);
  return (
    d <= windReach[n] &&
    (n === 4 ||
      d < 0.001 ||
      -sin(source.dir) * x - cos(source.dir) * z >= d * cos(windAngle[n] * 0.5))
  );
}
const pulseRadius = (i) => 12.95 * 1.1 ** i;
const pulseScale = (i) => (i === 5 ? 0 : 1.1 ** i);
const squalls = Array.from({ length: 8 }, () => {
  let sheet = mesh(
    new T.PlaneGeometry(1, 1, 88, 5),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    }),
    scene,
    false,
  );
  let g = sheet.geometry;
  g.setAttribute(
    'color',
    new T.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4),
  );
  sheet.frustumCulled = false;
  sheet.visible = false;
  sheet.renderOrder = 5;
  return { sheet, life: 0 };
});
let gustIndex = 0;
function gust(o, r, angle, kind, high = 0) {
  if (o === p) high += game.climbY;
  let q = squalls[gustIndex++ % squalls.length];
  let colors =
    kind === 'ice'
      ? ['#0759dd', '#48ddff', '#f2ffff']
      : kind === 'fire'
        ? ['#f32609', '#ff8417', '#fff6a6']
        : kind === 'dark'
          ? ['#160526', '#912cff', '#efbdff']
          : kind === 'gold'
            ? ['#a45209', '#ffae24', '#ffefbd']
            : kind === 'song'
              ? ['#0c9c96', '#59fce0', '#fff8b1']
              : ['#036440', '#4fff9e', '#e6fff6'];
  let ttl = kind === 'song' ? 0.5 : kind === 'fire' ? 0.8 : 0.386;
  Object.assign(q, { x: o.x, z: o.z, dir: o.dir, span: angle, kind, high, r, life: ttl, ttl });
  let vtx = q.sheet.geometry.attributes.color;
  for (let i = 0; i <= 88; i++)
    for (let k = 0; k <= 5; k++) {
      let c = rgb(colors[[0, 0, 1, 1, 2, 1][k]]),
        a = [0, 0.22, 0.55, 0.77, 1, 0][k] * (angle === TAU ? 1 : clamp(sin((PI * i) / 88) * 4));
      vtx.setXYZW(k * 89 + i, c.r, c.g, c.b, a);
    }
  vtx.needsUpdate = true;
  let wind = kind === 'wind';
  for (let i = 0; i < 32; i++) {
    let a = o.dir + angle * (i / 31 - 0.5),
      d = r * (wind ? 0.41 : 0.24);
    emit(
      0,
      o.x - sin(a) * d,
      0.41 + high,
      o.z - cos(a) * d,
      -sin(a) * r * 1.44,
      rand(1, 4),
      -cos(a) * r * 1.44,
      0.41,
      0.031,
      colors[i % 3],
    );
  }
  if (wind) {
    note(390, 2700, 0.26, 0.39, 0, 1.6);
    note(1345, 199, 0.39, 0.25, 0.02, 1.1);
  }
}
const weakenMarks = batch(
  new T.OctahedronGeometry(1),
  new T.MeshBasicMaterial({ color: 0x83ffee }),
  COUNT + 1,
);
const barrier = mesh(
  new T.SphereGeometry(1, 32, 16, PI * 0.22, PI * 0.56, 0.25, 2.6),
  new T.MeshBasicMaterial({
    color: 0x52ddff,
    transparent: true,
    opacity: 0.21,
    side: T.DoubleSide,
    depthWrite: false,
  }),
  scene,
  false,
);
barrier.visible = false;
function drawArts(dt) {
  for (let q of squalls) {
    let m = q.sheet;
    q.life = max(0, q.life - dt);
    m.visible = q.life > 0;
    if (!m.visible) continue;
    let t = 1 - q.life / q.ttl,
      ring = q.span === TAU,
      pos = m.geometry.attributes.position;
    m.material.opacity = 1 - t ** 2;
    for (let i = 0; i <= 88; i++) {
      let a = q.dir + (i / 88 - 0.5) * q.span,
        s = sin(a),
        c = cos(a);
      for (let k = 0; k <= 5; k++) {
        let f = k / 5,
          r = q.r * (0.23 + 0.77 * (1 - (1 - t) ** 2)) * (0.68 + f * 0.385);
        let h =
          q.kind === 'fire'
            ? f * (1.9 + 0.51 * sin(a * 23 + t * 8)) + 0.15
            : q.kind === 'song'
              ? 0.19 + f * 0.37 + 0.14 * sin(16 * a - 9 * t)
              : q.high + 0.55 + 0.58 * f + 0.29 * sin(a * 3 + 5 * t) + 0.17 * sin(a * 7 - 2 * t);
        pos.setXYZ(k * 89 + i, q.x - s * r, h, q.z - c * r);
      }
    }
    pos.needsUpdate = true;
  }
  let count = 0;
  if (game.armyHere && !game.gate)
    for (let e of enemies)
      if (e.health > 0 && e.exposed > 0 && !obstruct17(e))
        put(weakenMarks, count++, e.x, 2.19 + e.y, e.z, 0.069, 0.181, 0.069, null);
  if (game.general?.exposed > 0 && game.general.health > 0 && !obstruct17(game.general))
    put(weakenMarks, count++, game.general.x, 2.56, game.general.z, 0.11, 0.21, 0.11, null);
  flush(weakenMarks, count);
  barrier.visible = hero.visible && (fighter.blocking || fighter.guardGlow > 0);
  if (barrier.visible) {
    barrier.rotation.y = p.dir + PI;
    barrier.position.set(p.x, fighter.jumpY + 1.17 + 0.86 * game.ride, p.z);
    barrier.scale.set(1.08, 1.27, 1.2 + 0.48 * game.ride);
    barrier.material.opacity = 0.125 + 0.33 * clamp(fighter.guardGlow * 6);
  }
}
function pluck(index) {
  const f = [293.66, 369.99, 440, 493.88, 587.33, 739.99][index];
  note(f, f * 0.998, 1.31, 0.29, 0, 0, 'triangle');
  note(f * 2.01, f * 2, 0.7, 0.105, 0.014);
  note(f * 3.04, f * 3, 0.44, 0.051, 0.01);
  note(f * 4, f * 1.68, 0.067, 0.118, 0, 2.7);
  if (index === 5) {
    note(f * 0.5, f * 0.5, 1.28, 0.27, 0.12);
    note(125, 37, 0.8, 0.58);
  }
}
function hurl(e, source, force) {
  let dx = e.x - source.x,
    dz = e.z - source.z,
    d = hypot(dx, dz);
  if (d < 0.01) {
    dx = 1;
    dz = 0;
    d = 1;
  }
  e.guard = e.charge = 0;
  if (e === game.general) {
    Object.assign(e, {
      knockTime: 2.37,
      knockAge: 0,
      ramX: (dx / d) * force,
      ramZ: (dz / d) * force,
      blockPose: 0,
      airTime: 1.15,
    });
    // Being hurled stops a roll in progress.
    e.body.roll = e.body.evade = 0;
    syncKnock(e);
    if (e.champion != null) {
      e.cast = -1;
      e.attack = 0;
      e.wait = 1.5;
    }
  } else
    Object.assign(e, {
      mode: 1,
      y: max(e.y, 0),
      vx: (dx / d) * force,
      vz: (dz / d) * force,
      vy: rand(12, 16),
      clock: 0,
      spin: rand(-8, 8),
      twist: rand(-4, 4),
      guard: 0,
      rockCharge: 0,
      raising: 0,
      downFor: 1.1,
    });
}
function songPulse(i) {
  if (i === 0) blast17();
  if (i === 5) {
    spirit17.flare = 0.89;
    spirit17.cx = p.x;
    spirit17.cz = p.z;
  }
  let r =
      pulseRadius(i) *
      (powered17() ? 1.25 : 1) *
      (specialWeapon201() && playerId() === 4 ? 1.2 : 1),
    hits = 0;
  gust(p, r, TAU, 'song');
  pluck(i);
  if (contested(game.town)) {
    if (i === 5 && (street25() || onWall25()))
      for (let e of game.town.siege.crew)
        if (e.health > 0 && dirDistance(e, p) <= r) impact25(game.town.siege, e, 0, true);
    if (i < 5)
      siegeAttack(
        r,
        armed19(true, null, true) * pulseScale(i) * (skill18(0, 3) ? 1.3 : 1),
        true,
        i === 4,
      );
    return;
  }
  if ((game.gate || !game.armyHere) && !enemies14() && !fieldFoes252()) return;
  function affect(e) {
    if (!e || e.health <= 0 || hypot(e.x - p.x, e.z - p.z) > r) return;
    hits++;
    hitUI(e);
    if (i === 5) {
      if (legendary19() && (!specialWeapon201() || playerId() === 2))
        e.exposed = max(specialWeapon201() ? 6 : 3, e.exposed || 0);
      else if (e.exposed <= 0.08) e.exposed = 0;
      hurl(e, p, powered17() ? rand(19, 24) : rand(12, 17));
      return;
    }
    let def = e === game.general ? captainDefense(e) : resistance(e);
    e.health = max(
      0,
      e.health -
        dmg(
          armed19(true, null) *
            pulseScale(i) *
            (skill18(0, 3) ? 1.3 : 1) *
            (e.exposed > 0 ? 1.25 : 1),
          def,
        ),
    );
    if (i === 0) e.exposed = max(e.exposed || 0, 2.51);
    if (e === game.general) staggerOfficer(e, 0.86);
    if (e.health === 0) {
      if (e === game.general) onCaptainDeath(e);
      else {
        onTroopDeath(e);
        hurl(e, p, 4);
        e.vy = 5;
      }
    }
    emit(1, e.x, 1.33, e.z, 0, 0.63, 0, 0.28, 1.02, '#46e8dc');
  }
  if (!game.gate) affect(game.general);
  if (!bout) for (let e of targets14()) affect(e);
  if (hits) {
    game.combo += hits;
    game.record = max(game.record, game.combo);
    game.comboTime = 3.35;
    game.pop = 0.21;
  }
  if (i === 5) {
    game.shake = 0.19;
    game.flash = 0.29;
    note(2147, 84, 0.65, 0.5, 0, 0.79);
  }
  capture();
}
function captainDefense(g) {
  return g.def * (g.exposed > 0 ? 0.75 : 1) * (g.dark > 0 ? 1.3 : 1);
}
function interruptRun() {
  if (keys.has('ShiftLeft') || keys.has('ShiftRight')) fighter.runLocked = true;
  fighter.running = false;
  fighter.blocking = false;
}
function blockHit(ranged) {
  if (guardHit(ranged) !== 'blocked') return false;
  if (bout) parry12();
  else parry16();
  spendGuard(ranged);
  clash(p, 1.48 + fighter.jumpY + game.ride);
  return true;
}
function stance(dt) {
  if (bout) demoGuard12();
  let guarding = keys.has('KeyN') || bout?.autoGuard;
  fighter.guardGlow = max(0, fighter.guardGlow - dt);
  if (!guarding) {
    fighter.guardBroken = false;
    fighter.guardLeft = 0;
  }
  if (!keys.has('ShiftLeft') && !keys.has('ShiftRight')) fighter.runLocked = false;
  fighter.blocking = canGuard() && !!guarding && game.ult < 0 && !game.cutTime && !game.roundEnd;
  fighter.guardPose = lerp(fighter.guardPose, +fighter.blocking, 1 - Math.exp(-22 * dt));
}
function actionHUD() {
  $('runHint').classList.toggle('down', fighter.running);
  $('guardHint').classList.toggle('down', fighter.blocking);
  $('guardMeter').hidden = !(keys.has('KeyN') || bout?.autoGuard) || game.cutTime > 0;
  $('guardMeter').classList.toggle('spent', fighter.guardBroken);
  $('guardText').textContent = fighter.guardBroken
    ? '格擋耗盡　鬆開 N'
    : fighter.blocking
      ? '防禦'
      : '待防禦';
  for (let i = 0; i < 6; i++)
    $('guardSlots').children[i].classList.toggle('filled', i < fighter.guardLeft);
  $('weak').hidden = game.exposed <= 0;
  $('qinCount').hidden = !game.scholar || (game.ult < 0 && !game.qinTail);
  $('qinCount').textContent =
    '琴音　' + '◆'.repeat(game.songIndex) + '◇'.repeat(6 - game.songIndex);
}
function resetArts() {
  fighter.running = fighter.blocking = fighter.guardBroken = fighter.runLocked = false;
  fighter.guardLeft =
    fighter.guardGlow =
    fighter.guardPose =
    game.songIndex =
    game.exposed =
    game.blown =
    game.qinTail =
      0;
  for (let q of squalls) {
    q.life = 0;
    q.sheet.visible = false;
  }
  rivalRig.hero.visible = false;
}

function hurtHero(value, ranged = false, pulse = false, projectile = false) {
  if (game.ult >= 0 || game.roundEnd || game.cutTime > 0 || fighter.evade > 0) return false;
  if (!pulse && blockHit(ranged)) return false;
  if (!pulse && fighter.invul > 0) return false;
  if (projectile && mod19(4)) value *= 0.9;
  let oldHP = game.hp;
  game.hp = max(
    0,
    game.hp -
      dmg(value, heroDefense()) *
        (spirit17.desperate ? 0.65 : 1) *
        (spirit17.shield && !bout ? 0.75 : 1) *
        (game.mounted ? 1 - steed21.guard / 100 : 1) *
        (activeBuff14(2) && !bout ? 0.7 : 1),
  );
  brink17(oldHP);
  game.hurt = 0.76;
  if (!pulse) stagger19();
  fighter.invul = bout ? 0.39 : 1.55;
  game.shake = 0.086;
  sfx('hit');
  game.energy = min(100, game.energy + 8);
  rescue18();
  if (game.hp === 0) {
    if (bout) resolve12('loss');
    warFinish(false, bout ? '單挑敗北，主角陣亡' : '主角陣亡');
  }
  return true;
}

export {
  actionHUD,
  blockHit,
  captainDefense,
  drawArts,
  gust,
  hurl,
  hurtHero,
  inFan,
  interruptRun,
  pluck,
  pulseRadius,
  pulseScale,
  resetArts,
  songPulse,
  squalls,
  stance,
  windAngle,
  windReach,
};

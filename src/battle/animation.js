import { PI, TAU, abs, clamp, hypot, lerp, max, min, sin, smooth } from '../core/math.js';
import { FIGURE, camera, rgb, v } from '../render/kit.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  BOW,
  RIDER23,
  THROWER,
  body23,
  bout,
  cloth,
  contested,
  crowd12,
  downcast,
  drawFriends,
  drawRaiders14,
  drawRanks252,
  enemies,
  finishBatches23,
  flush,
  gear,
  gearCounts,
  head,
  hero,
  horsePose,
  joint,
  ladderPose,
  motion22,
  obstruct17,
  onWall25,
  p,
  parts,
  playerRig,
  pose16,
  pose19,
  put,
  renderArrows,
  resetBatches23,
  shadows,
  showSiegeTroops,
  specialPose,
  supportVisual,
  warn23,
} from './index.js';
import { CHIBI } from '../render/style.js';

function drawMen() {
  resetBatches23();
  gearCounts.fill(0);
  game.stoneCount = game.flagCount = 0;
  let i = 0;
  put(
    shadows,
    0,
    p.x,
    0.02 + game.climbY,
    p.z,
    (2.4 + game.ride * 0.32) * FIGURE,
    (1.62 + game.ride * 3.68) * FIGURE,
    1,
    '#190e0b',
    false,
    -PI / 2,
    0,
    p.dir,
  );
  for (let e of enemies) {
    if (bout || !game.armyHere || contested(game.town)) break;
    if (!e.escaped && !e.mode && e.stage23 && !game.gate) warn23(e);
    if (e.escaped || (game.ult >= 0 && obstruct17(e))) continue;
    let scale =
      FIGURE *
      (game.gate ? clamp(game.retreatTime * 0.95) : 1) *
      e.size *
      (e.mode === 2 && e.health <= 0 ? clamp((1.36 - e.clock) * 3.6) : 1);
    let dx = e.x - p.x,
      dz = e.z - p.z;
    let hx = camera.position.x - p.x,
      hz = camera.position.z - p.z,
      dist = max(0.001, hypot(hx, hz)),
      along = (hx * dx + hz * dz) / dist,
      side = abs(hz * dx - hx * dz) / dist;
    if (game.lift13 < 0.28 && along > 0.64 && along < dist + 0.56 && side < 1.6 && e.y < 1.8)
      scale *= clamp((side - 0.58) * 1.53 + (0.84 - along) * 0.08);
    if (game.cutTime > 0 && game.general) {
      let xx = camera.position.x - game.general.x,
        zz = camera.position.z - game.general.z;
      let rx = e.x - game.general.x,
        rz = e.z - game.general.z;
      if (
        rx * xx + rz * zz > 0 &&
        abs(rx * zz - rz * xx) < 1.59 * hypot(xx, zz) &&
        hypot(rx, rz) < 6.9
      )
        continue;
    }
    if (
      scale <= 0.03 ||
      (game.lift13 < 0.28 &&
        !game.cutTime &&
        game.ult < 0 &&
        (along > dist + 1.1 || side > max(5, dist + 3.7 - along)))
    )
      continue;
    let stride = e.mode ? 0 : sin(e.run) * (game.phase === 'ready' ? 0.21 : 0.5),
      attack = e.kind === BOW ? 0 : sin(clamp((e.charge - 0.19) / 0.5) * PI);
    let c = e.charge > 0.28 && e.charge < 0.51 ? rgb('#ff9b75') : e.color;
    if (e.kind >= RIDER23) body23(e, i, c, scale, stride);
    else {
      put(
        shadows,
        i + 1,
        e.x,
        0.017,
        e.z,
        1.52 * scale,
        1.11 * scale,
        1,
        '#160b09',
        false,
        -PI / 2,
      );
      put(
        parts[0],
        i,
        e.x,
        e.y + (0.789 - stride * stride * 0.23) * scale,
        e.z,
        scale * (e.kind === THROWER ? 1.26 : 1),
        scale,
        scale,
        c,
        false,
        e.tilt - 0.16 * attack - (e.rockCharge ? 0.75 * smooth(e.rockCharge - 1.9) : 0),
        e.dir,
        e.roll,
      );
      for (let s = 0; s < 2; s++)
        joint(
          parts[1],
          2 * i + s,
          s ? 0.141 : -0.141,
          0.027,
          0,
          s ? stride : -stride,
          0,
          s ? 0.105 : -0.105,
          c,
        );
    }
    gear(e, i, c);
    if (game.morale > 0) joint(downcast, i, 0, 0, 0, 0, 0, 0, rgb('#ffffff'));
    i++;
  }
  finishBatches23();
  let enemyCount = i;
  i = bout ? crowd12() : contested(game.town) ? showSiegeTroops() : drawFriends(i);
  if (!bout && !contested(game.town)) i = drawRaiders14(i);
  if (!bout) i = drawRanks252(i);
  if (game.general && (game.general.health > 0 || game.cutTime > 0) && !game.broken) {
    put(
      shadows,
      i + 1,
      game.general.x,
      0.023,
      game.general.z,
      2.3 * FIGURE,
      1.76 * FIGURE,
      1,
      '#130a07',
      false,
      -PI / 2,
    );
    flush(shadows, i + 2);
  } else flush(shadows, i + 1);
  flush(downcast, game.morale > 0 ? enemyCount : 0);
  flush(parts[0], i);
  flush(parts[1], 2 * i);
  for (let k = 2; k <= 5; k++) flush(parts[k], gearCounts[k]);
  flush(parts[6], 2 * i);
  flush(parts[7], 2 * i);
  renderArrows();
  supportVisual();
}
function pose() {
  hero.position.set(
    p.x,
    fighter.jumpY + game.ride * 0.958 * FIGURE + game.rideBob + (onWall25() ? game.climbY : 0),
    p.z,
  );
  // Chibi legs are shorter, so the officer stands lower, except in the saddle.
  if (CHIBI) hero.position.y -= CHIBI.drop * FIGURE * (1 - game.ride);
  hero.visible = true;
  if (game.cutTime > 0 && game.cutTime < 2.62 && game.cutTime > 0.47) {
    let xx = camera.position.x - game.general.x,
      zz = camera.position.z - game.general.z,
      rx = p.x - game.general.x,
      rz = p.z - game.general.z;
    if (
      rx * xx + rz * zz > 0 &&
      abs(rx * zz - rz * xx) < 2.92 * hypot(xx, zz) &&
      hypot(rx, rz) < 7.2
    )
      hero.visible = false;
  }
  hero.rotation.set(0, p.dir, 0, 'YXZ');
  head.rotation.x = 0;
  horsePose();
  animateRig(playerRig, {
    scholar: game.scholar,
    ult: game.ult,
    attack: fighter.attack,
    streak: fighter.streak,
    swing: fighter.swing,
    walk: game.walk,
    speed: game.speed,
    ride: game.ride,
    guardPose: fighter.guardPose,
    landTime: game.landTime,
    jumpY: fighter.jumpY,
    running: fighter.running,
  });
  if (game.climb) ladderPose();
  else pose16();
  pose19();
  motion22();
}
function animateRig(rig, state) {
  let { body, head, arms, legs, beardJoint, ribbons, halberd, tassel, cape, plumes } = rig;
  let {
    scholar,
    ult,
    attack,
    streak,
    swing,
    walk,
    speed,
    ride,
    guardPose,
    landTime,
    jumpY,
    running,
  } = state;
  let airbornePose = smooth(jumpY / 0.96),
    bend = landTime / 0.17;
  beardJoint.rotation.x = -0.12 + 0.067 * sin(game.time * 3);
  ribbons.rotation.z = 0.135 * sin(game.time * 4);
  let t = game.time,
    a = attack ? clamp(1 - attack / swing) : 0,
    s = streak % 2 ? 1 : -1,
    f = attack ? sin(a * PI) : 0,
    h = ult < 0 ? 0 : smooth(ult / 0.41) * (1 - smooth((ult - 0.57) / 0.75)),
    b = sin(walk);
  let lean = attack
    ? (-0.84 * sin(min(a * 3, 1) * PI) + 1.41 * sin(clamp((a - 0.14) / 0.86) * PI)) * s
    : 0;
  if (streak === 4 && attack) lean = smooth(a) * TAU;
  body.position.y =
    1.014 + 0.014 * sin(3 * t) + speed * 0.068 * abs(b) - 0.148 * f - 0.22 * h - 0.155 * bend;
  body.rotation.set(
    -0.19 * speed - 0.115 * ride - 0.17 * f - 0.15 * h - 0.14 * airbornePose - 0.15 * bend,
    -0.21 + lean + b * 0.11 * speed,
    0.06 * f * s,
  );
  head.rotation.y = 0.19 - 0.39 * sin(lean);
  for (let { s, leg, knee } of legs) {
    knee.rotation.y = 0;
    leg.position.y = 0.964 - 0.116 * f - 0.16 * h;
    leg.rotation.z = s * (0.25 + 0.14 * f + 0.16 * h);
    leg.rotation.x = b * 0.68 * s * speed + s * 0.17 + 0.12 + 0.18 * f + 0.27 * h;
    knee.rotation.x = -0.18 - 0.72 * speed * max(0, b * s) - 0.71 * f - 0.82 * h;
  }
  for (let { s, leg, knee } of legs) {
    leg.rotation.x = lerp(leg.rotation.x, s > 0 ? 1.19 : 0.05, airbornePose) + 0.32 * bend;
    leg.rotation.x = lerp(leg.rotation.x, 0.81, ride);
    leg.rotation.z = lerp(leg.rotation.z, s * 0.773, ride);
    leg.position.x = s * (0.218 + 0.127 * ride);
    leg.position.y -= 0.146 * bend;
    knee.rotation.x = lerp(
      lerp(knee.rotation.x, s > 0 ? -1.47 : -1.22, airbornePose) - 0.7 * bend,
      -1.02,
      ride,
    );
    knee.rotation.z = -s * 0.734 * ride;
  }
  for (let { s: i, arm, elbow } of arms) {
    arm.rotation.y = 0;
    arm.rotation.z =
      i * (0.34 * airbornePose + i > 0 ? 0.46 + 0.62 * f + 0.38 * h : 0.45 + 0.32 * f);
    arm.rotation.x = i > 0 ? 0.055 + 0.46 * f + 1.96 * h : 0.31 - b * speed * 0.45 + 0.46 * f;
    elbow.rotation.x = i > 0 ? 0.85 + 0.28 * f - 0.24 * h : 1.24;
  }
  if (ride) {
    let { arm, elbow } = arms[0];
    arm.rotation.x = lerp(arm.rotation.x, 0.83, ride);
    arm.rotation.z = lerp(arm.rotation.z, 0.081, ride);
    elbow.rotation.x = lerp(elbow.rotation.x, 0.92, ride);
  }
  let grip = v(0, -0.38, 0)
    .applyQuaternion(arms[1].elbow.quaternion)
    .add(v(0, -0.394, 0))
    .applyQuaternion(arms[1].arm.quaternion)
    .add(arms[1].arm.position);
  halberd.position.copy(grip);
  halberd.rotation.order = 'YXZ';
  halberd.rotation.set(
    0.09 + 0.25 * f,
    0.22 + 0.43 * f + 0.41 * sin(lean),
    0.57 + 0.045 * sin(t * 2) - 0.56 * f + 0.96 * h,
  );
  tassel.rotation.z = 0.12 * sin(6 * t) + f * 0.73;
  specialPose(rig, state, f, a);
  cloth(t, max(speed, airbornePose * 0.9, ride * 0.62), f, cape, plumes);
}

export { animateRig, drawMen, pose };

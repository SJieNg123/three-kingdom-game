// Y-up. Yaw zero puts the lens south of the hero, looking north.
// Player yaw, orbit yaw and cinematic offsets are independent.
import { PI, abs, atan2, clamp, cos, hypot, lerp, max, min, sin, smooth } from '../core/math.js';
import { camera, scene, sun } from '../render/kit.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  autumn,
  boom251,
  bout,
  cameraClear,
  city252,
  contested,
  draw14,
  draw15,
  draw17,
  drawMen,
  drawSiege,
  duelLens12,
  effects,
  fieldVisual,
  indicators13,
  keys,
  light16,
  officerLabel,
  officerPan,
  onWall25,
  p,
  planView13,
  portal251,
  pose,
  poseOfficer,
  renderClashes,
  renderItems,
  renderer,
  sky,
  townX,
  townZ,
  watchWall,
  weather,
  windVisual,
  zones24,
} from './index.js';

const angleDelta = (a, b) => atan2(sin(a - b), cos(a - b));
const follow = {
  yaw: 0,
  view: 0,
  manual: 0,
  turn: 0,
  extra: 0,
  side: 0,
  arm: boom251,
  axis: 0,
  moveKey: 0,
  pan: 0,
  panActive: false,
};
let camX = 0,
  camZ = 7;
function resetCamera() {
  camX = p.x;
  camZ = p.z;
  Object.assign(follow, {
    yaw: p.dir,
    view: p.dir,
    manual: 0,
    turn: 0,
    extra: 0,
    side: 0,
    arm: boom251,
    axis: p.dir,
    moveKey: 0,
    lateral: 0,
    forward: 0,
    pan: 0,
    panActive: false,
  });
}
function rotateKey(k) {
  keys.add(k);
  if (game.cutTime > 0) return;
  follow.manual = 1.65;
  // Even a tap between two frames moves the lens.
  let spin = Number(keys.has('KeyO')) - Number(keys.has('KeyU'));
  follow.turn = spin;
  follow.extra = spin * 0.111;
}
function relativeMove(x, z, dt) {
  const f = follow;
  if (!x && !z) {
    f.moveKey = 0;
    f.lateral = 0;
    f.forward = 0;
    return [0, 0];
  }
  if (!f.moveKey) f.axis = f.yaw;
  if (keys.has('KeyU') || keys.has('KeyO')) f.axis = f.yaw;
  f.moveKey = x + 3 * z;
  const ease = 1 - Math.exp(-25 * dt);
  f.lateral = lerp(f.lateral || 0, x, ease);
  f.forward = lerp(f.forward || 0, z, ease);
  let a = sin(f.axis),
    b = cos(f.axis);
  return [f.lateral * b + f.forward * a, f.forward * b - f.lateral * a];
}
function registerWall(c, dx, dz, gateOpen) {
  let x = c.x + dx * 24.4,
    z = c.z + dz * 24.4;
  for (let i of gateOpen ? [-1, 1] : [0]) {
    let gap = 5.72 * portal251,
      span = gateOpen ? (24.88 - gap) / 2 : 25.5,
      mid = span + gap;
    c.walls.push({
      x: x + i * abs(dz) * mid,
      z: z + i * abs(dx) * mid,
      w: dx ? 1.32 : span,
      d: dz ? 1.32 : span,
    });
  }
}
// Horizontal swept camera boom against the padded wall strips. Gaps are
// registered from the same city graph used to build the actual gates.
function clearance(x, z, yaw, limit) {
  let vx = sin(yaw),
    vz = cos(yaw);
  let ix = 1 / (abs(vx) < 1e-8 ? 1e-8 : vx),
    iz = 1 / (abs(vz) < 1e-8 ? 1e-8 : vz);
  for (let c of game.atlas.cities) {
    if (abs(x - c.x) > limit + 27 * city252 || abs(z - c.z) > limit + 27 * city252) continue;
    for (let b of c.walls) {
      let a = (b.x - b.w - x) * ix,
        d = (b.x + b.w - x) * ix,
        l = (b.z - b.d - z) * iz,
        r = (b.z + b.d - z) * iz;
      let near = max(min(a, d), min(l, r), 0),
        far = min(max(a, d), max(l, r));
      if (near < far && near < limit) limit = near;
    }
  }
  return limit;
}
function freeBearing(x, z, dir, limit) {
  let best = dir,
    score = Infinity;
  for (let sign of [1, -1]) {
    for (let i = 1; i <= 18; i++) {
      let offset = (i * PI) / 18,
        a = dir + offset * sign;
      let free = clearance(x, z, a, limit);
      if (free < limit - 0.02) continue;
      let cost =
        offset +
        0.22 * abs(angleDelta(a, follow.yaw)) +
        (follow.side && sign !== follow.side ? 0.55 : 0);
      if (cost < score) {
        score = cost;
        best = a;
      }
      break;
    }
  }
  return best;
}
function updateOrbit(dt) {
  let f = follow,
    spin = Number(keys.has('KeyO')) - Number(keys.has('KeyU'));
  if (game.cutTime > 0 || game.roundEnd) return;
  if (spin) {
    if (spin !== f.turn) {
      f.turn = spin;
      f.extra = 0;
    }
    let amount = spin * dt * 2.32;
    f.yaw += amount;
    f.extra = spin * max(0, abs(f.extra) - abs(amount));
    f.manual = 1.65;
    f.side = 0;
  } else if (f.manual > 0) {
    f.manual = max(0, f.manual - dt);
    let advance = f.extra * (1 - Math.exp(-32 * dt));
    f.yaw += advance;
    f.extra -= advance;
  } else {
    let aim = onWall25()
      ? game.town.siege.port.yaw
      : !game.automatic && f.moveKey && !bout
        ? f.axis
        : p.dir;
    let room = onWall25() ? boom251 : clearance(p.x, p.z, aim, boom251 + 0.25);
    let x = p.x - townX(),
      z = p.z - townZ();
    let corner =
      game.town &&
      !onWall25() &&
      min(abs(x), abs(z)) > 19.55 * city252 &&
      max(abs(x), abs(z)) < 22.5 * city252;
    if (corner && clearance(p.x, p.z, p.dir + PI, 4) < (f.side ? 3.6 : 2.5)) {
      // If the player is running into the corner, show the way out along a wall.
      let outward = atan2(Math.sign(x), Math.sign(z));
      let left = outward - 1.11,
        right = outward + 1.11;
      aim = abs(angleDelta(left, f.yaw)) < abs(angleDelta(right, f.yaw)) ? left : right;
      f.side = Math.sign(angleDelta(aim, p.dir));
    } else if (room < (f.side ? 8.4 : 6.72)) {
      let swing = angleDelta(freeBearing(p.x, p.z, aim, 8.86), p.dir);
      let cap = corner && abs(swing) > PI * 0.57 ? 1.11 : PI * 0.5;
      aim = p.dir + clamp(swing, -cap, cap);
      f.side = Math.sign(angleDelta(aim, p.dir));
    } else f.side = 0;
    let gap = angleDelta(aim, f.yaw);
    let speed = game.automatic ? 3.35 : 4.65;
    f.yaw += clamp(
      gap * (1 - Math.exp(-(game.automatic ? 5.8 : 8.25) * dt)),
      -speed * dt,
      speed * dt,
    );
  }
  f.yaw = angleDelta(f.yaw, 0);
}
function lens(dt, realDt = dt) {
  let f = follow;
  if (!bout) updateOrbit(realDt);
  let u = game.scholar ? 0 : max(0, game.ult),
    zoom = smooth(u / 0.46) * (1 - smooth((u - 0.51) / 0.27)),
    pull = smooth((u - 0.53) / 0.36) * (1 - smooth((u - 1.05) / 0.58));
  let music =
    game.scholar && game.ult >= 0 ? smooth(game.ult / 0.45) * smooth((3 - game.ult) / 0.48) : 0;
  let ang = f.yaw + zoom * 0.82 + pull * 0.32 + music * (1.53 + game.ult * 0.46),
    base =
      boom251 +
      (contested(game.town) ? 2.15 : 0) -
      zoom * 9.99 +
      pull * 2.94 +
      game.ride * 2.33 -
      music * 7.82;
  let ease = 1 - Math.exp(-16 * realDt);
  camX = lerp(camX, p.x, ease);
  camZ = lerp(camZ, p.z, ease);
  let space = onWall25() ? base : clearance(p.x, p.z, ang, base);
  let desired = space >= base ? base : min(base, max(5.12, space - 0.09));
  f.arm = lerp(f.arm, desired, 1 - Math.exp(-(desired < f.arm ? 18 : 6.8) * realDt));
  let dist = min(base, f.arm);
  let height =
    6.36 +
    game.climbY +
    (contested(game.town) ? 2.16 : 0) -
    music * 3.94 +
    game.ride * 1.7 -
    zoom * 4.66 +
    pull * 3.31 +
    fighter.jumpY * (0.43 + 0.5 * zoom);
  let pitch =
    -0.186 -
    (contested(game.town) ? 0.073 : 0) +
    music * 0.027 +
    zoom * 0.262 -
    pull * 0.289 -
    0.057 * game.ride * (1 - zoom);
  // Preserve the vertical framing as the boom retracts.
  pitch += atan2(height - 1.3 - game.climbY, base) - atan2(height - 1.3 - game.climbY, dist);
  camera.position.set(
    camX + sin(ang) * dist + rand(-game.shake, game.shake),
    height + rand(-game.shake, game.shake),
    camZ + dist * cos(ang),
  );
  camera.rotation.order = 'YXZ';
  camera.rotation.set(pitch, ang, rand(-game.shake, game.shake) * 0.073);
  planView13(realDt);
  if (bout) duelLens12(realDt);
  officerPan();
  f.view = camera.rotation.y;
  let focus =
    game.cutTime > 0 && game.general && game.cutTime < 2.65 && game.cutTime > 0.35
      ? game.general
      : p;
  let range = hypot(camera.position.x - focus.x, camera.position.z - focus.z);
  // During the steep overhead shot, the depth buffer measures distance along
  // the camera's sight line, including its height above the gatehouse.
  let heroDepth =
    range * cos(camera.rotation.x) - (camera.position.y - 1.1) * sin(camera.rotation.x);
  cameraClear.value =
    game.lift13 > 0.1
      ? max(range + 0.32, heroDepth + 0.17)
      : bout
        ? max(0.35, range - 3.55)
        : max(0.35, range + 0.32);
  watchWall();
  sky.position.set(camera.position.x, 45.72, camera.position.z);
  sun.position.set(p.x - 19, 18, p.z - 29);
  sun.target.position.set(p.x, 0, p.z);
  sun.target.updateMatrixWorld();
}
function lateralOffset(x, z) {
  return (x - p.x) * cos(follow.view) - (z - p.z) * sin(follow.view);
}
function draw(dt, realDt = dt) {
  lens(dt, realDt);
  fieldVisual();
  drawSiege(dt);
  windVisual();
  weather(game.time);
  autumn(game.time);
  pose();
  camera.updateMatrixWorld();
  draw14(dt);
  draw15(dt);
  light16(dt);
  draw17(dt);
  drawMen();
  indicators13();
  zones24();
  poseOfficer();
  renderItems();
  officerLabel();
  effects(dt);
  renderClashes(dt);
  renderer.render(scene, camera);
}

export {
  angleDelta,
  camX,
  camZ,
  clearance,
  draw,
  follow,
  freeBearing,
  lateralOffset,
  lens,
  registerWall,
  relativeMove,
  resetCamera,
  rotateKey,
};

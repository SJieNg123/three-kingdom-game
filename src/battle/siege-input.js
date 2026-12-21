import { PI, abs, clamp, cos, hypot, lerp, max, sin } from '../core/math.js';
import { camera } from '../render/kit.js';
import { cancelTechnique, releaseTechnique } from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import {
  aimVolley,
  arms,
  auto25,
  body,
  cameraClear,
  city252,
  collide252,
  contested,
  deck251,
  depth11,
  follow,
  halberd,
  hero,
  inside252,
  interruptRun,
  keys,
  ladderX,
  lateral11,
  leaveWall25,
  legs,
  msg,
  occupy25,
  onWall25,
  openPath252,
  outward,
  p,
  rise252,
  siegeShot,
  street25,
  wallWalk25,
} from './index.js';

function requestSiege(k) {
  if (!contested(game.town) || game.roundEnd || game.climb || game.ult >= 0 || game.cutTime) return;
  let s = game.town.siege;
  if (s.top25) {
    if (k === 'KeyL') {
      leaveWall25(s, false);
      msg('撤回外門', 1.3);
    }
    return;
  }
  if (s.inner && k !== 'KeyF') {
    msg('擊破兩側火藥桶，或催動衝車', 1.6);
    return;
  }
  if (k === 'KeyL') {
    if (s.defend || fighter.jumpY > 0.01) return;
    if (game.mounted) {
      msg('請先按 Z 下馬', 1.4);
      return;
    }
    let u = lateral11(s.port, p),
      d = depth11(s.port, p);
    if (d > 19 * city252 || d < 0 || abs(u) > 11 * city252) {
      msg('靠近城門後再攀登', 1.3);
      return;
    }
    cancelTechnique();
    interruptRun();
    fighter.jumpBuffer = fighter.attack = fighter.jbuf = fighter.kbuf = 0;
    fighter.guardLeft = 0;
    releaseTechnique();
    keys.clear();
    game.climb = {
      s,
      t: 0,
      u,
      d,
      approach: max(0.38, hypot(u - ladderX, d - 4.76 * city252) / 8.4),
    };
    p.dir = s.port.yaw;
    follow.manual = 0;
    note(168, 344, 0.36, 0.38);
  } else if (k === 'KeyF') {
    if (s.ramCD > 0) return;
    if (s.defend) {
      s.ramCD = 4;
      aimVolley(s, s.ram ? 'ram' : 'cat', true);
      if (s.inside && !game.automatic) s.watch = 1.46;
    } else if (s.ram) {
      s.boost = 4.2;
      s.ramCD = 6;
      note(249, 106, 0.65, 0.67);
      note(119, 50, 0.4, 0.7, 0.19);
    }
  } else if (k === 'KeyH') {
    if (s.defend) {
      if (s.reloadDefense > 0) return;
      s.reloadDefense = 5.8;
      s.counter = { who: s.cat ? 'cat' : 'ram', t: 0 };
      if (s.inside && !game.automatic) s.watch = 1.84;
      note(119, 435, 0.35, 0.55, 0, 1.25);
    } else siegeShot(s);
  }
}
function traverseLadder(dt) {
  let b = game.climb,
    g = b.s.port;
  b.t += dt;
  let start = clamp(b.t / b.approach),
    rise = clamp((b.t - b.approach) / (2.18 * rise252));
  let d = lerp(b.d, 4.83 * city252, start) - 3.33 * city252 * rise;
  let q = outward(g, lerp(b.u, ladderX, start), d);
  p.x = q.x;
  p.z = q.z;
  p.dir = g.yaw;
  game.climbY = deck251 * rise;
  game.walk += dt * (rise > 0 ? 9 : 14);
  game.speed = 0.78;
  if (rise >= 1) occupy25(b.s);
}
function ladderPose() {
  hero.position.y += game.climbY;
  if (game.climb.t < game.climb.approach || game.climb.t > game.climb.approach + 2.22 * rise252)
    return;
  let t = game.walk;
  halberd.visible = false;
  body.rotation.set(-0.27, 0.08 * sin(t), 0.03 * cos(t));
  for (let { s, arm, elbow } of arms) {
    arm.rotation.x = 2.46 + 0.54 * s * sin(t);
    arm.rotation.z = s * 0.28;
    elbow.rotation.x = 0.47;
  }
  for (let { s, leg, knee } of legs) {
    leg.rotation.x = 0.7 + 0.6 * s * cos(t);
    knee.rotation.x = -0.86 - 0.55 * s * cos(t);
  }
}
function frontCollision(oldX = p.x, oldZ = p.z) {
  if (game.climb) return;
  if (onWall25()) {
    wallWalk25(game.town.siege);
    return;
  }
  for (const c of game.atlas.forts) collide252(c, p, oldX, oldZ, game.mounted ? 0.84 : 0.51, true);
  if (street25()) {
    const s = game.town.siege;
    if (inside252(game.town, p)) wallWalk25(s);
  }
}
function siegeAutomation() {
  if (onWall25()) return auto25(game.town.siege);
  let s = game.town.siege,
    port = s.port,
    l = s.defend ? (s.ram ? -1.28 : 3.02) : 1.12,
    d = s.defend ? (s.ram ? s.dist : 12) : 3.07;
  if (s.defend && s.inside) d = -3.5;
  if (
    !s.defend &&
    !inside252(game.town, p) &&
    depth11(s.inner ? s.exterior : port, p) < 1.8 &&
    abs(lateral11(port, p)) > 10
  ) {
    const t = openPath252(p, game.town)[0];
    return [t.x - p.x, t.z - p.z, false];
  }
  let q = outward(port, l, d),
    x = q.x - p.x,
    z = q.z - p.z,
    near = hypot(x, z) < 1.3;
  if (!s.ramCD) requestSiege('KeyF');
  if (!s.inner && (s.defend ? !s.reloadDefense : !s.reload)) requestSiege('KeyH');
  if (near) {
    p.dir = port.yaw + (s.inside ? PI : 0);
    x = z = 0;
  }
  return [x, z, near && !s.inside];
}

function watchWall() {
  let s = game.town?.siege;
  if (!s?.watch || !s.closed || !s.inside || game.ult >= 0 || game.speed > 0.26 || game.roundEnd)
    return;
  let g = s.port,
    cam = outward(g, -3.81, 1.87),
    target = outward(g, 0.45, 8.6);
  camera.position.set(cam.x, deck251 + 2.61, cam.z);
  camera.lookAt(target.x, 1.41, target.z);
  cameraClear.value = 0.15;
}

export { frontCollision, ladderPose, requestSiege, siegeAutomation, traverseLadder, watchWall };

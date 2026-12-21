// Cache the camera bearing for a held chord. Camera follow cannot steer the swing.
import { PI, atan2, clamp, cos, dirDistance, hypot, lerp, max, sin, smooth } from '../core/math.js';
import { beginUkemi, canUkemi, isHurt, takeHit, tickTechnique } from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  BOW,
  arms,
  body,
  border12,
  bout,
  call16,
  dodge,
  follow,
  head,
  hero,
  interruptRun,
  keys,
  p,
  smallSparks,
  war19,
} from './index.js';

function aim19() {
  let x = +keys.has('KeyD') - keys.has('KeyA'),
    z = +keys.has('KeyS') - keys.has('KeyW');
  if (game.automatic || !(x || z)) {
    fighter.aimKey = 0;
    return null;
  }
  let code = x + 3 * z;
  fighter.aimKey = code;
  fighter.aimDir = (follow.moveKey ? follow.axis : follow.yaw) + atan2(-x, -z);
  return fighter.aimDir;
}
function facing19(o) {
  let dx = p.x - o.x,
    dz = p.z - o.z;
  return game.automatic || dx * sin(p.dir) + dz * cos(p.dir) >= hypot(dx, dz) * cos(2.325);
}
function stagger19(air = false) {
  if (
    !game.hp ||
    game.roundEnd ||
    bout?.done ||
    (!air && (game.mounted || isHurt() || fighter.roll))
  )
    return;
  if (air) {
    game.mounted = game.charging = false;
    game.ride = game.runClock = 0;
  }
  takeHit(air);
}
function recover19() {
  if (!canUkemi() || game.mounted || fighter.roll) return;
  let dir = aim19() ?? p.dir;
  game.blown = 0;
  interruptRun();
  beginUkemi(atan2(sin(dir), cos(dir)));
  note(430, 65, 0.34, 0.28, 0, 1.6);
  call16('受身成功', 0.68);
  smallSparks(p, '#9beaff');
}
function pose19() {
  if (!isHurt()) return;
  let f = fighter.fall ? clamp((10 - fighter.jumpV) / 12) : smooth(fighter.down / 0.35),
    s = sin((fighter.stun * PI) / 0.36);
  hero.rotation.x = -1.47 * f;
  hero.position.y += 0.29 * f;
  body.rotation.x = 0.48 * s - 0.11 * f;
  body.rotation.z = -0.2 * s;
  head.rotation.x = 0.33 * (s + f);
  for (let { s: side, arm, elbow } of arms) {
    arm.rotation.z = side * (0.52 + 0.44 * f);
    elbow.rotation.x = 1.1;
  }
}
function officerEvade19(g, dt) {
  const b = g.body,
    rolling = b.roll > 0;
  tickTechnique(dt, b);
  if (rolling) {
    let r = smooth(1 - b.roll / b.profile.roll);
    g.x = lerp(g.startX, g.endX, r);
    g.z = lerp(g.startZ, g.endZ, r);
    if (bout) border12(g);
    if (!b.roll) {
      g.wait = max(0.4, g.wait);
      g.guardWait = max(0.54, g.guardWait);
      b.stun = 0;
    }
    return true;
  }
  if (b.rollCool > 0 || g.guard || g.cast >= 0 || g.attack > 0 || g.charge || bout?.intro)
    return false;
  let hitWindow = canUkemi(b);
  let threatened =
    fighter.attack > 0 &&
    !fighter.hit &&
    !g.knockTime &&
    dirDistance(g, p) < (game.scholar ? 11 : 6) &&
    (p.x - g.x) * sin(p.dir) + (p.z - g.z) * cos(p.dir) > 0;
  if (
    !hitWindow &&
    (!threatened ||
      (g.kind === BOW && g.champion == null) ||
      (bout && fighter.counterWindow) ||
      fighter.move?.type === 7)
  )
    return false;
  if (g.tried19 === war19.action) return false;
  g.tried19 = war19.action;
  if (rand() > (hitWindow ? [0.2, 0.38, 0.55] : [0.045, 0.085, 0.14])[game.difficulty])
    return false;
  dodge(g, hitWindow);
  if (hitWindow) {
    g.knockTime = g.airTime = 0;
    g.wait = 0.59;
    smallSparks(g, '#b5dcff');
  }
  return true;
}

export { aim19, facing19, officerEvade19, pose19, recover19, stagger19 };

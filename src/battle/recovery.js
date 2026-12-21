// Cache the camera bearing for a held chord. Camera follow cannot steer the swing.
function aim19() {
  let x = +keys.has('KeyD') - keys.has('KeyA'),
    z = +keys.has('KeyS') - keys.has('KeyW');
  if (automatic || !(x || z)) {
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
  return automatic || dx * sin(p.dir) + dz * cos(p.dir) >= hypot(dx, dz) * cos(2.325);
}
function hurtState19() {
  return fighter.stun > 0 || fighter.fall || fighter.down > 0;
}
function timing19() {
  return fighter.fall
    ? fighter.jumpV < 0 && fighter.jumpY < 1.45
    : fighter.down > 0
      ? fighter.down > 0.49
      : fighter.stun > 0.13;
}
function stagger19(air = false) {
  if (!hp || roundEnd || bout?.done || (!air && (mounted || hurtState19() || fighter.roll))) return;
  if (air) {
    mounted = charging = false;
    ride = runClock = 0;
    fighter.fall = true;
    fighter.down = 0;
  }
  fighter.stun = air ? 0 : 0.36;
  cancel16();
  fighter.attack = fighter.jumpBuffer = fighter.jbuf = fighter.kbuf = 0;
  fighter.blocking = fighter.running = false;
}
function recover19() {
  if (!timing19() || mounted || fighter.roll) return;
  let dir = aim19() ?? p.dir;
  fighter.fall = false;
  fighter.down = fighter.stun = blown = 0;
  fighter.rollCool = fighter.jumpV = fighter.jumpY = 0;
  tumble16(-sin(dir), -cos(dir));
  fighter.roll = 0.32;
  fighter.evade = 0.12;
  fighter.recovered = true;
  call16('受身成功', 0.68);
  smallSparks(p, '#9beaff');
}
function pose19() {
  if (!hurtState19()) return;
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
  if (g.rollTime > 0) {
    g.rollTime = max(0, g.rollTime - dt);
    let r = smooth(1 - g.rollTime / 0.55);
    g.x = lerp(g.startX, g.endX, r);
    g.z = lerp(g.startZ, g.endZ, r);
    if (bout) border12(g);
    if (!g.rollTime) {
      g.wait = max(0.4, g.wait);
      g.guardWait = max(0.54, g.guardWait);
      g.flinch = 0;
    }
    return true;
  }
  if (g.rollCD > 0 || g.guard || g.cast >= 0 || g.attack > 0 || g.charge || bout?.intro)
    return false;
  let hitWindow = g.knockTime > 0 ? g.knockAge >= 0.98 && g.knockAge < 1.35 : g.flinch > 0.65;
  let threatened =
    fighter.attack > 0 &&
    !fighter.hit &&
    !g.knockTime &&
    dirDistance(g, p) < (scholar ? 11 : 6) &&
    (p.x - g.x) * sin(p.dir) + (p.z - g.z) * cos(p.dir) > 0;
  if (
    !hitWindow &&
    (!threatened ||
      (g.kind === BOW && g.champion == null) ||
      bout?.counter ||
      fighter.move?.type === 7)
  )
    return false;
  if (g.tried19 === war19.action) return false;
  g.tried19 = war19.action;
  if (rand() > (hitWindow ? [0.2, 0.38, 0.55] : [0.045, 0.085, 0.14])[difficulty]) return false;
  dodge(g);
  if (hitWindow) {
    g.knockTime = g.airTime = g.flinch = 0;
    g.wait = 0.59;
    smallSparks(g, '#b5dcff');
  }
  return true;
}

import * as T from 'three';
import { $, scene, sun } from '../render/kit.js';
import { abs, atan2, clamp, cos, dirDistance, hypot, lerp, max, min, sin } from '../core/math.js';
import { canAct, cancelTechnique, isHurt } from '../combat/rules.js';
import { drums, sfx } from '../audio/sound.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  actionHUD,
  activeBuff14,
  advance14,
  areaTick,
  art16,
  battleNames22,
  blast17,
  bout,
  campaignStep,
  canCast17,
  cast17,
  challenge12,
  clock16,
  clock17,
  clock19,
  clockUI,
  contested,
  draw,
  drawTrial201,
  driveAuto14,
  enemies,
  enemyAI,
  face12,
  fieldHUD,
  fieldHud,
  fieldRanks252,
  finish,
  friendsStep,
  frontCollision,
  groundMap,
  guard15,
  guide14,
  guideWalk,
  heroBase,
  hud12,
  hud13,
  hud14,
  hud15,
  hud16,
  hud17,
  interruptRun,
  itemStatus,
  itemTimers,
  items,
  jumpStep,
  keys,
  knock,
  land251,
  landing15,
  machineTick,
  missiles,
  motion16,
  msg,
  obstacles,
  officerAI,
  officerHUD,
  officerTimers,
  onField,
  onWall25,
  p,
  pickups,
  planTrip,
  playerPace,
  projectiles,
  relativeMove,
  renderer,
  restart,
  rideStatus,
  rideStep,
  rockStep,
  rocks,
  running14,
  siegeAutomation,
  siegeHUD,
  skill18,
  skinHero,
  songPulse,
  stance,
  start16,
  steed21,
  steer12,
  stepCrew25,
  stepHaste,
  street25,
  tauntTick12,
  tick12,
  tour18,
  traveler,
  traverseLadder,
  tumble16,
  updateZone,
  warHud,
  watch252,
  within12,
} from './index.js';
import { overlay, overlayChanged } from '../state/overlay.js';

function fight(dt) {
  const lastX252 = p.x,
    lastZ252 = p.z;
  clock16(dt);
  clock17(dt);
  clock19(dt);
  game.exposed = max(0, game.exposed - dt);
  game.qinTail = max(0, game.qinTail - dt);
  stance(dt);
  if (bout) {
    if (game.roundEnd) {
      game.roundEnd -= dt;
      if (game.roundEnd <= 0) finish();
      return;
    }
    if (tick12(dt)) return;
  } else {
    watch252(dt);
    campaignStep(dt);
    fieldRanks252(dt);
    areaTick(dt);
    advance14(dt);
    if (!game.roundEnd) landing15(dt);
    tauntTick12(dt);
    if (
      game.automatic &&
      within12() &&
      game.general.notice < 3.94 &&
      dirDistance(p, game.general) < 12 &&
      (!game.pin || game.pin === game.town) &&
      challenge12(true)
    )
      return;
  }
  if (game.climb && !game.roundEnd) {
    if (contested(game.town)) machineTick(game.town, dt);
    traverseLadder(dt);
    fighter.invul = max(0.32, fighter.invul - dt);
    game.notify -= dt;
    return;
  }
  jumpStep(dt);
  if (contested(game.town) && !game.roundEnd) {
    let s = game.town.siege;
    s.reloadDefense = max(0, (s.reloadDefense || 0) - dt);
    machineTick(game.town, dt);
  } else officerAI(dt);
  if (bout && bout.done) return;
  if (game.blown > 0) {
    let f = game.blown / 0.65;
    let nx = p.x + dt * game.blowX * f,
      nz = p.z + dt * game.blowZ * f;
    if (onWall25() || onField(nx, p.z)) p.x = nx;
    if (onWall25() || onField(p.x, nz)) p.z = nz;
    game.blown = max(0, game.blown - dt);
  }
  game.autoClock += dt;
  fighter.invul -= dt;
  fighter.step -= dt;
  game.notify -= dt;
  game.comboTime -= dt;
  game.pop -= dt;
  fighter.jbuf -= dt;
  fighter.kbuf -= dt;
  if (game.comboTime <= 0) game.combo = 0;
  let x = +keys.has('KeyD') - keys.has('KeyA'),
    z = +keys.has('KeyS') - keys.has('KeyW'),
    strike = fighter.jbuf > 0 || keys.has('KeyJ'),
    bomb = fighter.kbuf > 0,
    range = 1e3,
    target,
    near = 0,
    groupSize = 0;
  if (bout) {
    [x, z, strike, bomb] = steer12(x, z);
  } else {
    if (!game.automatic) [x, z] = relativeMove(x, z, dt);
    if (!game.gate)
      for (let e of enemies) {
        if (e.health <= 0) continue;
        let d = hypot(e.x - p.x, e.z - p.z);
        if (d < 4.96) near++;
        if (d < 13) groupSize++;
        if (d < range) {
          range = d;
          target = e;
        }
      }
    if (game.automatic && !game.gate) {
      if (
        !fighter.jumpY &&
        game.ult < 0 &&
        !game.cutTime &&
        fighter.invul < 0.4 &&
        (rocks.some((r) => r.live && r.u > 0.46 && hypot(p.x - r.tx, p.z - r.tz) < 1.96) ||
          missiles.some((a) => a.active && hypot(p.x - a.x, p.z - a.z) < 4.8) ||
          (near > 6 && game.landTime === 0))
      )
        fighter.jumpBuffer = 0.12;
      strike = near > 1 || range < 3.7;
      bomb = game.energy >= 100 && groupSize >= 22 && game.autoClock > (game.kills ? 5.1 : 3.24);
      if (target && range > 3.5) {
        x = target.x - p.x;
        z = target.z - p.z;
      } else if (range > 1.95) {
        x = sin(game.time * 1.25);
        z = -0.65 * cos(game.time * 0.87);
      }
      let desired = items.find(
        (l) =>
          l.live &&
          (l.id !== 0 || game.hp <= 75) &&
          hypot(l.x - p.x, l.z - p.z) < (l.id === 0 ? 28 : 13),
      );
      if (desired) {
        x = desired.x - p.x;
        z = desired.z - p.z;
      }
      if (game.general && game.general.health > 0 && !game.broken) {
        let dx = game.general.x - p.x,
          dz = game.general.z - p.z,
          d = hypot(dx, dz);
        if (!desired || (desired.id !== 0 && game.hp > 48)) {
          x = d > 3.24 ? dx : 0;
          z = d > 3.24 ? dz : 0;
        }
        strike = strike || d < 4.94;
        bomb = game.energy >= 100 && d < 12 && game.autoClock > 2.1 && game.general.body.roll <= 0;
      }
    }
    if (game.automatic && (game.scholar || game.guest >= 5) && !game.gate && game.ult < 0) {
      let enemy = game.general?.health > 0 ? game.general : target;
      if (enemy) {
        let dx = enemy.x - p.x,
          dz = enemy.z - p.z;
        if (hypot(dx, dz) < (game.guest === 7 ? 18 : 9.9)) {
          strike = true;
          if (!fighter.attack) p.dir = atan2(-dx, -dz);
        }
      }
    }
    if (
      game.automatic &&
      game.town &&
      !game.gate &&
      max(abs(p.x - game.town.x), abs(p.z - game.town.z)) > 21.7 * land251
    ) {
      x = game.town.x - p.x;
      z = game.town.z - p.z;
      strike = bomb = false;
    }
    if (game.automatic && (game.gate || (game.pin && game.pin !== game.town))) {
      if (!game.route.length || (game.pin && game.goalTown !== game.pin)) planTrip(game.pin);
      [x, z] = guideWalk(dt);
      if (game.gate) strike = bomb = false;
      else {
        strike = near > 0 || range < 3.6;
        bomb = groupSize > 13 && game.energy >= 100 && game.autoClock > 4;
      }
    }
    if (game.automatic && contested(game.town) && !game.roundEnd) {
      [x, z, strike] = siegeAutomation();
      bomb = false;
    }
    if (
      game.automatic &&
      running14(1) &&
      game.gate &&
      guide14() &&
      (!game.pin || game.pin === game.ops14.autoRoute) &&
      !game.raidAlarm &&
      !game.roundEnd
    ) {
      [x, z, strike, bomb] = driveAuto14();
    }
  }
  if (game.roundEnd || game.cutTime || game.blown > 0 || isHurt()) {
    x = z = 0;
    strike = bomb = false;
    if (game.roundEnd && !game.cutTime) {
      game.roundEnd -= dt;
      if (game.roundEnd <= 0) {
        finish();
        return;
      }
    }
  }
  if (bomb && game.ult < 0 && canCast17() && !fighter.roll) {
    cast17();
    cancelTechnique();
    interruptRun();
    game.songIndex = 0;
    game.ult = 0;
    if (game.scholar) {
      fighter.jumpBuffer = fighter.jumpY = fighter.jumpV = game.landTime = game.hitStop = 0;
    }
    game.burst = false;
    fighter.kbuf = fighter.attack = fighter.jbuf = game.energy = 0;
    game.autoClock = 0;
    game.wave = -1;
    sfx('charge');
    msg(
      game.guest >= 5
        ? battleNames22[game.guest - 5]
        : game.scholar
          ? '空　城　絕　響'
          : game.guan
            ? '魔　關　羽'
            : '炎　爆',
      1.16,
    );
  }
  if (game.scholar && game.ult >= 0) {
    x = z = 0;
    strike = false;
    game.ult += dt;
    while (game.songIndex < 6 && game.ult + 0.000001 >= (game.songIndex + 1) * 0.5)
      songPulse(game.songIndex++);
    if (game.ult >= 3 - 0.000001) {
      game.qinTail = 0.42;
      game.ult = -1;
      game.wave = -1;
      fighter.invul = 0.42;
    }
  } else if (game.ult >= 0) {
    game.ult += dt;
    if (game.ult >= 0.52 && !game.burst) {
      game.burst = true;
      blast17();
    }
    if ((game.guest === 5 || game.guest === 7) && !game.roundEnd && !bout?.done) {
      const n = game.guest === 5 ? 3 : 4,
        gap = game.guest === 5 ? 0.36 : 0.28;
      while (game.songIndex < n && game.ult >= 0.52 + game.songIndex * gap) {
        knock(true);
        game.songIndex++;
      }
    }

    if (game.ult > 1.63) {
      game.ult = -1;
      game.wave = -1;
      fighter.invul = 0.42;
    }
  }
  if (fighter.rollQueued) tumble16(x, z);
  if (
    !game.roundEnd &&
    !game.cutTime &&
    !game.blown &&
    canAct() &&
    game.ult < 0 &&
    fighter.attack <= 0
  )
    start16(strike, x, z);
  [x, z] = motion16(dt, x, z);
  let d = hypot(x, z);
  if (fighter.attack > 0) {
    fighter.attack = max(0, fighter.attack - dt);
    if (!fighter.hit && fighter.attack < fighter.swing * 0.655) {
      knock(false);
      fighter.hit = true;
    }
    let m = fighter.move;
    if (
      game.guan &&
      m?.type === 2 &&
      !m.again &&
      fighter.attack < fighter.swing * 0.29 &&
      !game.cutTime &&
      !game.roundEnd
    ) {
      m.again = true;
      knock(false);
    }
  }
  let ox = p.x,
    oz = p.z,
    moving = d > 0.001 && game.ult < 0;
  fighter.running = !!(
    moving &&
    !fighter.attack &&
    !fighter.charge &&
    !fighter.roll &&
    !fighter.blocking &&
    !fighter.runLocked &&
    (keys.has('ShiftLeft') || keys.has('ShiftRight'))
  );
  game.speed = lerp(game.speed, +moving, 1 - Math.exp(-13 * dt));
  if (moving) {
    let angle = atan2(-x, -z),
      v =
        dt *
        (fighter.charge ? 2.85 : fighter.attack > 0 ? 4.24 : 7.68) *
        (fighter.running ? 1.15 : fighter.blocking ? 0.8 : 1) *
        (game.mounted ? steed21.pace : 1) *
        (game.haste > 0 ? 1.15 : 1) *
        playerPace *
        (activeBuff14(1) && !bout ? 1.35 : 1);
    p.dir += atan2(sin(angle - p.dir), cos(angle - p.dir)) * (1 - Math.exp(-19 * dt));
    let nx = p.x + (x / d) * v,
      nz = p.z + (z / d) * v;
    if (onWall25() || onField(nx, p.z)) p.x = nx;
    if (onWall25() || onField(p.x, nz)) p.z = nz;
    if (!game.automatic && !game.town?.post && !street25() && !onWall25())
      for (let obstacle of obstacles) {
        let dx = p.x - obstacle.x,
          dz = p.z - obstacle.z,
          len = hypot(dx, dz);
        if (len < obstacle.r && !game.gate) {
          let f = obstacle.r / (len || 1);
          p.x = obstacle.x + dx * f;
          p.z = obstacle.z + dz * f;
        }
      }
    game.walk += dt * 13.7 * (fighter.running ? 1.28 : fighter.blocking ? 0.8 : 1);
  }
  game.energy = min(
    100,
    game.energy + (game.ult < 0 ? dt * (3.6 + (game.mounted && steed21.has(1) ? 2 : 0)) : 0),
  );
  if (game.hp > 0 && game.mounted && steed21.has(7))
    game.hp = min(heroBase.health, game.hp + dt * 1.5);
  if (bout) {
    face12(dt);
    if (!bout.done) projectiles(dt);
    return;
  }
  updateZone();
  frontCollision(lastX252, lastZ252);
  traveler(dt);
  rideStep(dt, ox, oz);
  if (!game.roundEnd && (street25() || onWall25())) stepCrew25(game.town.siege, dt);
  if (!contested(game.town)) {
    friendsStep(dt);
    enemyAI(dt);
    projectiles(dt);
    rockStep(dt);
    pickups();
  }
}
function hud() {
  itemStatus();
  officerHUD();
  fieldHud();
  rideStatus();
  actionHUD();
  warHud();
  siegeHUD();
  hud12();
  hud13();
  hud14();
  hud15();
  hud16();
  hud17();
  $('clockwise').classList.toggle('pressed', keys.has('KeyU'));
  $('anticlockwise').classList.toggle('pressed', keys.has('KeyO'));
  $('hp').style.transform = 'scaleX(' + game.hp / 100 + ')';
  $('energy').style.transform =
    'scaleX(' + (game.demon ? game.demon / (skill18(0, 3) ? 28 : 20) : game.energy / 100) + ')';
  $('score').textContent = game.combo;
  $('combo').style.transform =
    'rotate(-7deg) scale(' + (1 + (0.23 * max(0, game.pop)) / 0.21) + ')';
  $('fire').classList.toggle('ready', canCast17());
  $('fire').classList.toggle('down', game.ult >= 0);
  $('move').classList.toggle('down', game.speed > 0.4);
  $('normal').classList.toggle('down', fighter.attack > 0);
  $('message').style.opacity = clamp(game.notify * 4);
  fieldHUD();
  drawTrial201();
}
let quality = 0;
function graphics() {
  quality = (quality + 1) % 3;
  let height = [1080, 720, 540][quality];
  renderer.setSize((height * 16) / 9, height, false);
  renderer.shadowMap.type = quality === 0 ? T.PCFShadowMap : T.BasicShadowMap;
  renderer.shadowMap.enabled = quality !== 2;
  sun.shadow.mapSize.setScalar(quality ? 1024 : 2048);
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  groundMap.anisotropy = quality ? 1 : 4;
  groundMap.needsUpdate = true;
  scene.traverse((o) => {
    if (o.material) o.material.needsUpdate = true;
  });
  overlay.quality = '畫質 ' + height + 'p';
  overlayChanged();
  msg('畫質 ' + height + 'p', 1.4);
}
overlay.actions.quality = graphics;
game.last = 0;
game.ready = false;
game.fromPhase = '';
game.restartIn = 0;
function simulate(delta, elapsed = delta) {
  if (art16?.open || game.ops14?.open || guard15?.open) return 0;
  let dt = delta;
  if (game.phase === 'play') {
    if (!game.roundEnd) tour18.time += delta;
    clockUI(elapsed);
    tour18.challenge.preview = max(0, tour18.challenge.preview - elapsed);
    officerTimers(elapsed);
    itemTimers(delta);
    if (game.demon > 0) {
      game.demon = max(0, game.demon - delta);
      if (game.demon < 1e-7) {
        game.demon = 0;
        skinHero();
      }
    }
    stepHaste(delta);
    game.shake *= Math.exp(-9 * dt);
    game.hurt *= Math.exp(-6 * dt);
    game.flash *= Math.exp(-8 * dt);
    if (game.hitStop > 0) {
      game.hitStop -= dt;
      if (!game.scholar || game.ult < 0) dt *= 0.075;
    }
    if (game.cutTime > 0 && !(game.scholar && game.ult >= 0)) dt *= 0.21;
    else if (!game.scholar && game.ult >= 0.52 && game.ult < 0.803) dt *= 0.31;
    let n = Math.ceil(dt / 0.0167);
    for (let i = 0; i < n && game.phase === 'play'; i++) {
      if (game.wave >= 0) game.wave += dt / n;
      fight(dt / n);
    }
  } else if (game.phase === 'ready') {
    dt *= 0.65;
    game.notify -= dt;
  } else dt = 0;
  game.time += dt;
  return dt;
}
function frame(now) {
  if (game.phase === 'lobby') {
    game.animating = false;
    return;
  }
  requestAnimationFrame(frame);
  let elapsed = max(0, (now - game.last) * 0.001),
    delta = min(0.1, elapsed);
  game.last = now;
  if (game.phase === 'end' && game.automatic) {
    game.restartIn -= delta;
    if (game.restartIn <= 0) restart(true);
  }
  if (
    game.phase === 'pause' ||
    game.phase === 'end' ||
    game.mapOpen ||
    game.ops14?.open ||
    guard15?.open ||
    art16?.open
  )
    return;
  let dt = simulate(delta, elapsed);
  if (game.phase === 'play') drums();
  draw(dt, delta);
  hud();
}

export { frame, graphics, hud, simulate };

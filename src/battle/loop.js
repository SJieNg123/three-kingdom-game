function fight(dt) {
  const lastX252 = p.x,
    lastZ252 = p.z;
  clock16(dt);
  clock17(dt);
  clock19(dt);
  exposed = max(0, exposed - dt);
  qinTail = max(0, qinTail - dt);
  stance(dt);
  if (bout) {
    if (roundEnd) {
      roundEnd -= dt;
      if (roundEnd <= 0) finish();
      return;
    }
    if (tick12(dt)) return;
  } else {
    watch252(dt);
    campaignStep(dt);
    fieldRanks252(dt);
    areaTick(dt);
    advance14(dt);
    if (!roundEnd) landing15(dt);
    if (
      automatic &&
      within12() &&
      general.notice < 3.94 &&
      dirDistance(p, general) < 12 &&
      (!pin || pin === town) &&
      challenge12(true)
    )
      return;
  }
  if (climb && !roundEnd) {
    if (contested(town)) machineTick(town, dt);
    traverseLadder(dt);
    fighter.invul = max(0.32, fighter.invul - dt);
    notify -= dt;
    return;
  }
  jumpStep(dt);
  if (contested(town) && !roundEnd) {
    let s = town.siege;
    s.reloadDefense = max(0, (s.reloadDefense || 0) - dt);
    machineTick(town, dt);
  } else officerAI(dt);
  if (bout && bout.done) return;
  if (blown > 0) {
    let f = blown / 0.65;
    let nx = p.x + dt * blowX * f,
      nz = p.z + dt * blowZ * f;
    if (onWall25() || onField(nx, p.z)) p.x = nx;
    if (onWall25() || onField(p.x, nz)) p.z = nz;
    blown = max(0, blown - dt);
  }
  autoClock += dt;
  fighter.invul -= dt;
  fighter.step -= dt;
  notify -= dt;
  comboTime -= dt;
  pop -= dt;
  fighter.jbuf -= dt;
  fighter.kbuf -= dt;
  if (comboTime <= 0) combo = 0;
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
    if (!automatic) [x, z] = relativeMove(x, z, dt);
    if (!gate)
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
    if (automatic && !gate) {
      if (
        !fighter.jumpY &&
        ult < 0 &&
        !cutTime &&
        fighter.invul < 0.4 &&
        (rocks.some((r) => r.live && r.u > 0.46 && hypot(p.x - r.tx, p.z - r.tz) < 1.96) ||
          missiles.some((a) => a.active && hypot(p.x - a.x, p.z - a.z) < 4.8) ||
          (near > 6 && landTime === 0))
      )
        fighter.jumpBuffer = 0.12;
      strike = near > 1 || range < 3.7;
      bomb = energy >= 100 && groupSize >= 22 && autoClock > (kills ? 5.1 : 3.24);
      if (target && range > 3.5) {
        x = target.x - p.x;
        z = target.z - p.z;
      } else if (range > 1.95) {
        x = sin(time * 1.25);
        z = -0.65 * cos(time * 0.87);
      }
      let desired = items.find(
        (l) =>
          l.live &&
          (l.id !== 0 || hp <= 75) &&
          hypot(l.x - p.x, l.z - p.z) < (l.id === 0 ? 28 : 13),
      );
      if (desired) {
        x = desired.x - p.x;
        z = desired.z - p.z;
      }
      if (general && general.health > 0 && !broken) {
        let dx = general.x - p.x,
          dz = general.z - p.z,
          d = hypot(dx, dz);
        if (!desired || (desired.id !== 0 && hp > 48)) {
          x = d > 3.24 ? dx : 0;
          z = d > 3.24 ? dz : 0;
        }
        strike = strike || d < 4.94;
        bomb = energy >= 100 && d < 12 && autoClock > 2.1 && general.rollTime <= 0;
      }
    }
    if (automatic && (scholar || guest >= 5) && !gate && ult < 0) {
      let enemy = general?.health > 0 ? general : target;
      if (enemy) {
        let dx = enemy.x - p.x,
          dz = enemy.z - p.z;
        if (hypot(dx, dz) < (guest === 7 ? 18 : 9.9)) {
          strike = true;
          if (!fighter.attack) p.dir = atan2(-dx, -dz);
        }
      }
    }
    if (automatic && town && !gate && max(abs(p.x - town.x), abs(p.z - town.z)) > 21.7 * land251) {
      x = town.x - p.x;
      z = town.z - p.z;
      strike = bomb = false;
    }
    if (automatic && (gate || (pin && pin !== town))) {
      if (!route.length || (pin && goalTown !== pin)) planTrip(pin);
      [x, z] = guideWalk(dt);
      if (gate) strike = bomb = false;
      else {
        strike = near > 0 || range < 3.6;
        bomb = groupSize > 13 && energy >= 100 && autoClock > 4;
      }
    }
    if (automatic && contested(town) && !roundEnd) {
      [x, z, strike] = siegeAutomation();
      bomb = false;
    }
    if (
      automatic &&
      running14(1) &&
      gate &&
      guide14() &&
      (!pin || pin === ops14.autoRoute) &&
      !raidAlarm &&
      !roundEnd
    ) {
      [x, z, strike, bomb] = driveAuto14();
    }
  }
  if (roundEnd || cutTime || blown > 0 || hurtState19()) {
    x = z = 0;
    strike = bomb = false;
    if (roundEnd && !cutTime) {
      roundEnd -= dt;
      if (roundEnd <= 0) {
        finish();
        return;
      }
    }
  }
  if (bomb && ult < 0 && canCast17() && !fighter.roll) {
    cast17();
    cancel16();
    interruptRun();
    songIndex = 0;
    ult = 0;
    if (scholar) {
      fighter.jumpBuffer = fighter.jumpY = fighter.jumpV = landTime = hitStop = 0;
    }
    burst = false;
    fighter.kbuf = fighter.attack = fighter.jbuf = energy = 0;
    autoClock = 0;
    wave = -1;
    sfx('charge');
    msg(
      guest >= 5
        ? battleNames22[guest - 5]
        : scholar
          ? '空　城　絕　響'
          : guan
            ? '魔　關　羽'
            : '炎　爆',
      1.16,
    );
  }
  if (scholar && ult >= 0) {
    x = z = 0;
    strike = false;
    ult += dt;
    while (songIndex < 6 && ult + 0.000001 >= (songIndex + 1) * 0.5) songPulse(songIndex++);
    if (ult >= 3 - 0.000001) {
      qinTail = 0.42;
      ult = -1;
      wave = -1;
      fighter.invul = 0.42;
    }
  } else if (ult >= 0) {
    ult += dt;
    if (ult >= 0.52 && !burst) {
      burst = true;
      blast17();
    }
    if ((guest === 5 || guest === 7) && !roundEnd && !bout?.done) {
      const n = guest === 5 ? 3 : 4,
        gap = guest === 5 ? 0.36 : 0.28;
      while (songIndex < n && ult >= 0.52 + songIndex * gap) {
        knock(true);
        songIndex++;
      }
    }

    if (ult > 1.63) {
      ult = -1;
      wave = -1;
      fighter.invul = 0.42;
    }
  }
  if (fighter.rollQueued) tumble16(x, z);
  if (
    !roundEnd &&
    !cutTime &&
    !blown &&
    !hurtState19() &&
    !fighter.roll &&
    ult < 0 &&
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
      guan &&
      m?.type === 2 &&
      !m.again &&
      fighter.attack < fighter.swing * 0.29 &&
      !cutTime &&
      !roundEnd
    ) {
      m.again = true;
      knock(false);
    }
  }
  let ox = p.x,
    oz = p.z,
    moving = d > 0.001 && ult < 0;
  fighter.running = !!(
    moving &&
    !fighter.attack &&
    !fighter.charge &&
    !fighter.roll &&
    !fighter.blocking &&
    !fighter.runLocked &&
    (keys.has('ShiftLeft') || keys.has('ShiftRight'))
  );
  speed = lerp(speed, +moving, 1 - Math.exp(-13 * dt));
  if (moving) {
    let angle = atan2(-x, -z),
      v =
        dt *
        (fighter.charge ? 2.85 : fighter.attack > 0 ? 4.24 : 7.68) *
        (fighter.running ? 1.15 : fighter.blocking ? 0.8 : 1) *
        (mounted ? steed21.pace : 1) *
        (haste > 0 ? 1.15 : 1) *
        playerPace *
        (activeBuff14(1) && !bout ? 1.35 : 1);
    p.dir += atan2(sin(angle - p.dir), cos(angle - p.dir)) * (1 - Math.exp(-19 * dt));
    let nx = p.x + (x / d) * v,
      nz = p.z + (z / d) * v;
    if (onWall25() || onField(nx, p.z)) p.x = nx;
    if (onWall25() || onField(p.x, nz)) p.z = nz;
    if (!automatic && !town?.post && !street25() && !onWall25())
      for (let obstacle of obstacles) {
        let dx = p.x - obstacle.x,
          dz = p.z - obstacle.z,
          len = hypot(dx, dz);
        if (len < obstacle.r && !gate) {
          let f = obstacle.r / (len || 1);
          p.x = obstacle.x + dx * f;
          p.z = obstacle.z + dz * f;
        }
      }
    walk += dt * 13.7 * (fighter.running ? 1.28 : fighter.blocking ? 0.8 : 1);
  }
  energy = min(100, energy + (ult < 0 ? dt * (3.6 + (mounted && steed21.has(1) ? 2 : 0)) : 0));
  if (hp > 0 && mounted && steed21.has(7)) hp = min(heroBase.health, hp + dt * 1.5);
  if (bout) {
    face12(dt);
    if (!bout.done) projectiles(dt);
    return;
  }
  updateZone();
  frontCollision(lastX252, lastZ252);
  traveler(dt);
  rideStep(dt, ox, oz);
  if (!roundEnd && (street25() || onWall25())) stepCrew25(town.siege, dt);
  if (!contested(town)) {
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
  $('hp').style.transform = 'scaleX(' + hp / 100 + ')';
  $('energy').style.transform =
    'scaleX(' + (demon ? demon / (skill18(0, 3) ? 28 : 20) : energy / 100) + ')';
  $('score').textContent = combo;
  $('combo').style.transform = 'rotate(-7deg) scale(' + (1 + (0.23 * max(0, pop)) / 0.21) + ')';
  $('fire').classList.toggle('ready', canCast17());
  $('fire').classList.toggle('down', ult >= 0);
  $('move').classList.toggle('down', speed > 0.4);
  $('normal').classList.toggle('down', fighter.attack > 0);
  $('message').style.opacity = clamp(notify * 4);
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
  $('quality').textContent = '畫質 ' + height + 'p';
  msg('畫質 ' + height + 'p', 1.4);
}
$('quality').onclick = graphics;
let last = 0,
  ready = false,
  fromPhase = '',
  restartIn = 0;
function simulate(delta, elapsed = delta) {
  if (art16?.open || ops14?.open || guard15?.open) return 0;
  let dt = delta;
  if (phase === 'play') {
    if (!roundEnd) tour18.time += delta;
    clockUI(elapsed);
    tour18.challenge.preview = max(0, tour18.challenge.preview - elapsed);
    officerTimers(elapsed);
    itemTimers(delta);
    if (demon > 0) {
      demon = max(0, demon - delta);
      if (demon < 1e-7) {
        demon = 0;
        skinHero();
      }
    }
    stepHaste(delta);
    shake *= Math.exp(-9 * dt);
    hurt *= Math.exp(-6 * dt);
    flash *= Math.exp(-8 * dt);
    if (hitStop > 0) {
      hitStop -= dt;
      if (!scholar || ult < 0) dt *= 0.075;
    }
    if (cutTime > 0 && !(scholar && ult >= 0)) dt *= 0.21;
    else if (!scholar && ult >= 0.52 && ult < 0.803) dt *= 0.31;
    let n = Math.ceil(dt / 0.0167);
    for (let i = 0; i < n && phase === 'play'; i++) {
      if (wave >= 0) wave += dt / n;
      fight(dt / n);
    }
  } else if (phase === 'ready') {
    dt *= 0.65;
    notify -= dt;
  } else dt = 0;
  time += dt;
  return dt;
}
function frame(now) {
  if (phase === 'lobby') {
    animating = false;
    return;
  }
  requestAnimationFrame(frame);
  let elapsed = max(0, (now - last) * 0.001),
    delta = min(0.1, elapsed);
  last = now;
  if (phase === 'end' && automatic) {
    restartIn -= delta;
    if (restartIn <= 0) restart(true);
  }
  if (
    phase === 'pause' ||
    phase === 'end' ||
    mapOpen ||
    ops14?.open ||
    guard15?.open ||
    art16?.open
  )
    return;
  let dt = simulate(delta, elapsed);
  if (phase === 'play') drums();
  draw(dt, delta);
  hud();
}

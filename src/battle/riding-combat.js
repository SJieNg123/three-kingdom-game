function clash(e, y) {
  let x = e.x - 0.34 * sin(e.dir),
    z = e.z - 0.34 * cos(e.dir);
  let f = flashes.find((f) => f.life <= 0);
  if (f) Object.assign(f, { x, y, z, life: 0.4 });
  for (let i = 0; i < 16; i++) {
    let a = (i * TAU) / 16;
    emit(
      0,
      x,
      y,
      z,
      cos(a) * 4.6,
      sin(a) * 4.6 + 1,
      rand(-2, 2),
      rand(0.18, 0.37),
      0.039,
      i % 2 ? '#4bdeff' : '#ffffff',
    );
  }
  emit(1, x, y, z, 0, 0, 0, 0.19, 1.85, '#69e5ff');
  if (time - lastClang > 0.08) {
    lastClang = time;
    note(5630, 1207, 0.174, 0.48, 0, 0.6);
    for (let hz of [761, 1499, 2273, 3491]) note(hz, hz * 0.998, 0.7, 0.155);
  }
}
function renderClashes(dt) {
  let i = 0;
  for (let f of flashes) {
    if (f.life <= 0 || cutTime > 0) continue;
    let size = 1.53 + (0.4 - f.life) * 2.1;
    put(clashBatch, i++, f.x, f.y + 0.38 + (0.4 - f.life) * 0.7, f.z, size, size, 1, null, true);
  }
  flush(clashBatch, i);
}
function jumpStep(dt) {
  if (scholar && ult >= 0) {
    fighter.jumpBuffer = fighter.jumpY = fighter.jumpV = landTime = 0;
    return;
  }
  landTime = max(0, landTime - dt);
  if (fighter.jumpBuffer > 0 && fighter.jumpY <= 0 && fighter.jumpV === 0 && !roundEnd) {
    fighter.jumpBuffer = 0;
    fighter.jumpV = 8.88 * (mounted ? steed21.jump : 1);
    note(167, 713, 0.26, 0.32, 0, 1.25);
  }
  fighter.jumpBuffer = max(0, fighter.jumpBuffer - dt);
  if (fighter.jumpV === 0 && fighter.jumpY <= 0) return;
  fighter.jumpY += fighter.jumpV * dt - 10.5 * dt * dt;
  fighter.jumpV -= 21 * dt;
  if (fighter.jumpY <= 0) {
    fighter.jumpV = fighter.jumpY = 0;
    landTime = 0.17;
    if (fighter.fall) {
      fighter.fall = false;
      fighter.down = 0.7;
      blown = 0;
    }
    note(137, 48, 0.28, 0.31);
    note(540, 106, 0.25, 0.28, 0, 0.63);
    for (let i = 0; i < 9; i++)
      emit(
        2,
        p.x,
        0.08,
        p.z,
        2.4 * cos((i * TAU) / 9),
        0.37,
        2.4 * sin((i * TAU) / 9),
        0.33,
        1.12,
        '#ebb886',
      );
  }
}

function resetRide() {
  mounted = charging = false;
  demon = ride = runClock = strideClock = hoofBeat = rideBob = 0;
  mountRoot.visible = false;
  for (let q of souls) q.life = 0;
  skinHero();
}
function toggleRide() {
  if (onWall25() || climb) {
    msg('城牆上無法騎乘', 1.2);
    return;
  }
  if (fighter.roll || fighter.charge) return;
  if (cutTime > 0 || roundEnd || ult >= 0 || fighter.jumpY > 0 || phase !== 'play') return;
  mounted = !mounted;
  runClock = 0;
  charging = false;
  for (let e of targets14()) e.contact = false;
  if (general) general.contact = false;
  if (mounted) msg(steed21.name + '　連續移動 ' + steed21.delay + ' 秒可衝刺', 2);
  note(mounted ? 183 : 340, mounted ? 491 : 119, 0.38, 0.22, 0, 0, 'triangle');
  for (let i = 0; i < 22; i++)
    emit(
      2,
      p.x + rand(-0.6, 0.6),
      0.24,
      p.z + rand(-0.9, 0.9),
      rand(-1.5, 1.5),
      rand(0.28, 1.72),
      rand(-1.5, 1.5),
      0.54,
      1.6,
      '#e4aa75',
    );
}
function rideStatus() {
  $('rideInfo').hidden = !mounted;
  $('rideInfo').classList.toggle('gallop', charging);
  $('rideFill').style.transform = 'scaleX(' + runClock / steed21.delay + ')';
  $('rideText').textContent =
    steed21.name +
    '　' +
    steed21.lvl +
    ' 級　' +
    (charging ? '衝刺中' : '減傷 ' + steed21.guard + '%');
  $('saddle').lastChild.nodeValue = mounted ? '下馬' : '上馬';
  $('saddle').classList.toggle('down', mounted);
  $('soul').hidden = !demon;
  $('soul').textContent = '魔化　' + Math.ceil(demon) + ' 秒';
}
function onTroopDeath(e) {
  rideKill21();
  kills++;
  if (e.band252) {
    takeLoss(e.band252, 1);
    if (!e.band252.men) retire(e.band252, '行軍途中潰敗');
  }
  if (!e.raider) {
    fallen231(e);
    rescue14(e);
    dealFallen(town, 1);
    dropped();
  }
  shatter(e);
}
function onCaptainDeath(g, assist = false) {
  const clue = tour18.challenge;
  if (g.champion != null) {
    if (!assist && bout?.g === g && !bout.done) clue.champion = true;
    else clue.missed = true;
  }
  if (!assist && guan && demon > 0) clue.demon = true;
  if (!assist && specialWeapon201() && playerId() === 3) {
    hp = min(heroBase.health, hp + 15);
    energy = min(100, energy + 25);
    smallSparks(p, '#7debff');
  }

  if (!assist) {
    tour18.officers++;
    rideKill21();
    build17(18);
  }
  if (bout) resolve12('win');
  if (g.champion != null) {
    g.cast = -1;
    g.attack = 0;
    g.dark = 0;
  }
  shatter(g);
  if (assist) aidKills++;
  else kills++;
  officerLost(town, g.name);
  for (let c of flashes) c.life = 0;
  follow.panActive = false;
  g.charge = g.guard = g.blockPose = 0;
  cutTime = 3;
  morale = 30;
  g.notice = 5.4;
  g.dir = atan2(g.x - p.x, g.z - p.z);
  note(215, 51, 1.32, 0.79, 0, 0, 'triangle');
  note(158, 31, 1.74, 0.66);
  note(720, 81, 1.56, 0.48, 0, 0.69);
  for (let j = 0; j < 55; j++)
    emit(0, g.x, 1.43, g.z, rand(-6, 6), rand(1, 8), rand(-5, 5), rand(0.4, 1.1), 0.04, gold);
}
function ramTarget(e, officer, ax, az) {
  if (e.health <= 0 || e.mode || e.knockTime > 0 || e.body?.roll > 0) return false;
  let dx = e.x - p.x,
    dz = e.z - p.z,
    front = dx * ax + dz * az,
    lateral = dx * az - dz * ax;
  if (front < -0.15 || front > 2.18 || abs(lateral) > steed21.width || e.contact) return false;
  e.contact = true;
  e.health = max(0, e.health - e.maxHP * steed21.impact);
  hitUI(e);
  let a = rand(1, 3) + (steed21.has(11) ? 1 : 0) + (steed21.affinity === 1 ? 0.7 : 0);
  if (steed21.affinity === 2) energy = min(100, energy + 3);
  if (steed21.affinity >= 0) smallSparks(e, ['#ff5a24', '#78deff', '#cc91ff'][steed21.affinity]);
  e.guard = e.charge = 0;
  e.wait = 0.78;
  let vx = ax * 5 + lateral * az * 3,
    vz = az * 5 - lateral * ax * 3;
  if (officer) {
    if (e.champion != null) {
      e.cast = -1;
      e.attack = 0;
    }
    e.blockPose = 0;
    if (e.health <= 0) onCaptainDeath(e);
    else {
      Object.assign(e, { knockTime: a + 0.75, knockAge: 0, ramX: vx, ramZ: vz });
      syncKnock(e);
    }
  } else {
    if (e.health <= 0) onTroopDeath(e);
    Object.assign(e, {
      mode: 1,
      clock: 0,
      rockCharge: 0,
      raising: 0,
      y: 0,
      vy: 3.96,
      vx,
      vz,
      downFor: a,
      spin: 3.37,
      twist: rand(-2, 2),
    });
  }
  strikeFX(e, false);
  return true;
}
function ram(ax, az) {
  let count = 0;
  for (let e of targets14()) {
    if (e.contact && hypot(e.x - p.x, e.z - p.z) > 2.7) e.contact = false;
    if (ramTarget(e, false, ax, az)) count++;
  }
  if (general && !gate) {
    if (general.contact && hypot(general.x - p.x, general.z - p.z) > 2.7) general.contact = false;
    if (ramTarget(general, true, ax, az)) count++;
  }
  if (count) {
    combo += count;
    record = max(record, combo);
    comboTime = 3.35;
    pop = 0.21;
    energy = min(100, energy + count * 1.5);
    shake = max(shake, 0.055);
    sfx('hit');
    capture();
  }
}
function rideStep(dt, ox, oz) {
  ride = clamp(ride + (mounted ? 1 : -1) * dt * 4.75);
  let dx = p.x - ox,
    dz = p.z - oz,
    moved = hypot(dx, dz);
  let active = mounted && moved > dt * 0.5 && !cutTime && !roundEnd;
  if (!active) {
    if (charging) {
      for (let e of targets14()) e.contact = false;
      if (general) general.contact = false;
    }
    runClock = 0;
    charging = false;
  } else {
    ride21.distance += min(moved, dt * 35);
    runClock = min(steed21.delay, runClock + dt);
    if (runClock >= steed21.delay - 1e-6) {
      runClock = steed21.delay;
      if (!charging) {
        note(153, 355, 0.54, 0.38);
        note(615, 129, 0.61, 0.38, 0, 1.1);
      }
      charging = true;
    }
    let phaseBefore = strideClock;
    strideClock += moved * 1.46;
    let hoof = Math.floor(strideClock / PI);
    if (hoof !== Math.floor(phaseBefore / PI) && fighter.jumpY < 0.2) {
      note(123, 42, 0.158, 0.46);
      note(464, 131, 0.144, 0.31, 0.044, 1.68);
      for (let i of [-1, 1])
        emit(
          2,
          p.x + 0.31 * i + 0.58 * sin(p.dir),
          0.09,
          p.z + 0.58 * cos(p.dir),
          0.18 * i,
          0.36,
          0.12,
          0.48,
          1.28,
          '#daa677',
        );
    }
    if (charging) {
      let ax = dx / moved,
        az = dz / moved;
      if (
        fighter.jumpY < 0.85 &&
        ((armyHere && !gate && !contested(town)) || enemies14() || fieldFoes252())
      )
        ram(ax, az);
      if (hoofBeat <= 0) {
        for (let i of [-1, 1]) {
          let x = p.x - i * 0.58 * az,
            z = p.z + i * 0.58 * ax;
          emit(
            0,
            x,
            0.38 + fighter.jumpY,
            z,
            -ax * 8,
            rand(0.5, 2),
            -az * 8,
            0.275,
            0.049,
            '#ffbf3c',
          );
          emit(1, x, 0.28 + fighter.jumpY, z, -ax * 2, 0.23, -az * 2, 0.29, 1.13, '#ff5216');
        }
        hoofBeat = 0.028;
      }
      hoofBeat -= dt;
    }
  }
  rideBob = ride * (0.018 * sin(time * 3) + 0.084 * speed * sin(strideClock * 2));
}

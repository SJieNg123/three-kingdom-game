window.runChecks = () => {
  let checks = [];
  function ok(tag, value) {
    if (!value)
      throw new Error(
        tag +
          ' ' +
          JSON.stringify([
            warClock,
            town?.name,
            plan24?.phase,
            plan24?.k,
            foe24?.phase,
            chronicle[0]?.text,
          ]),
      );
    checks.push(tag);
  }
  function start(i = 0, open = true) {
    if (tour18) tour18.paid = true;
    level = i;
    restart();
    if (open) {
      unseal(town, '攻城');
      if (contested(town)) unseal(town, '梯');
      p.x = town.x;
      p.z = town.z + 7;
    }
    return town;
  }
  for (let i = 0; i < 3; i++) {
    let c = start(i, false),
      team = [blueArmy[0], blueArmy[2]];
    let f = team[0];
    ok('reset ' + i, !plan24 && !foe24 && !ready24 && contested(c));
    let state = JSON.stringify([
      forces.map((u) => [u.spirit, u.goal?.id, u.at?.id, u.route.map((n) => n.site?.id)]),
      rng.seed,
    ]);
    for (let target of camps())
      for (let k = 0; k < 4; k++) ticket24(k, target, k === 3 ? team : [f]);
    ok(
      'pure preview ' + i,
      state ===
        JSON.stringify([
          forces.map((u) => [u.spirit, u.goal?.id, u.at?.id, u.route.map((n) => n.site?.id)]),
          rng.seed,
        ]),
    );
    ok('reject duplicate ' + i, !!ticket24(3, c, [f, f]).why);
    ok('reject lone unit ' + i, !!ticket24(3, c, [f]).why);
    ok('deployment ' + i, muster24(ticket24(3, c, team)));
    advance24();
    ok('cannot strike early ' + i, plan24.phase === 'road');
    for (let n = 0; n < 120 && team[1].goal; n++) {
      warClock += 0.5;
      march(team[1], 0.5);
    }
    ok('real arrival ' + i, team[1].at === c);
    let before = c.siege.hp;
    advance24();
    advance24();
    ok('single gate strike ' + i, Math.abs(before - c.siege.hp - c.siege.max * 0.28) < 0.001);
    unseal(c, '攻城');
    if (contested(c)) unseal(c, '梯');
    advance24();
    ok('joint ready ' + i, plan24.phase === 'set');
    warClock += 2;
    advance24();
    ok('joint power ' + i, team.every((a) => aid24(a) === 1.5) && aid24(blueArmy[1]) === 1);
    warClock += 12;
    advance24();
    ok('cooldown ' + i, !plan24 && ready24 === warClock + 18 && !!ticket24(0, c, [f]).why);
    warClock += 18;
    ok('can redeploy ' + i, !ticket24(0, c, [f]).why);
  }
  let c = start(),
    f = blueArmy[0];
  f.spirit = 39;
  ok('low spirit rejects', !!ticket24(0, c, [f]).why);
  f.spirit = 40;
  c.red.spirit = 81;
  ok('lure threshold', !!ticket24(2, c, [f]).why);
  c.red.spirit = 80;
  ok('lure accepted', !ticket24(2, c, [f]).why);
  ok('order flank', muster24(ticket24(0, c, [f])));
  advance24();
  for (let j = 0; j < 160; j++) friendsStep(1 / 60);
  const left = friendly.filter((s) => s.army === f && s.slot % 2 === 0),
    right = friendly.filter((s) => s.army === f && s.slot % 2);
  ok('wings split', left.every((s) => s.x < c.x - 5) && right.every((s) => s.x > c.x + 5));
  zones24();
  ok('arrows drawn', arrows24.count === 4);
  let target = enemies[2];
  target.guard = 1;
  target.guardWait = 0.3;
  warClock = 5;
  advance24();
  ok('flank shatters guard', !target.guard && target.exposed >= 5 && target.guardWait >= 3);
  ok('flank morale', c.red.spirit === 72 && aid24(f) === 1.35);
  f.spirit = 38;
  advance24();
  ok('low morale interrupts', !plan24 && aid24(f) === 1);
  c = start();
  f = blueArmy[0];
  muster24(ticket24(2, c, [f]));
  advance24();
  const o = plan24,
    e = enemies.find((e) => detachment24(e));
  for (const g of enemies) {
    g.z = c.z - 15;
    g.x = c.x;
  }
  ok('pursuit', maneuver24(e, 0.1) && e.vz > 0);
  warClock = 3;
  advance24();
  zones24();
  ok('wait for pursuers', o.phase === 'wait' && rings24.count === 2);
  e.x = o.x;
  e.z = o.z;
  advance24();
  ok(
    'lure breaks only nearby',
    o.phase === 'strike' &&
      e.exposed === 9 &&
      !enemies.find((g) => g !== e).exposed &&
      aid24(f) === 1.3,
  );
  c = start();
  f = blueArmy[0];
  muster24(ticket24(1, c, [f]));
  advance24();
  for (const g of enemies) g.z = c.z - 18;
  warClock = 3;
  advance24();
  warClock += 12;
  advance24();
  ok('no ambush on miss', !plan24 && c.red.spirit === 43);
  c = start();
  f = blueArmy[0];
  muster24(ticket24(1, c, [f]));
  advance24();
  enemies[0].x = plan24.x;
  enemies[0].z = plan24.z;
  warClock = 3;
  advance24();
  ok('local ambush', aid24(f) === 1.45 && c.red.spirit === 31);
  c = start(0, false);
  f = blueArmy[2];
  ok('home ambush deployment', muster24(ticket24(1, homeBase, [f])));
  const enemy = operations[0].f,
    n = enemy.men;
  for (let i = 0; i < 243 && plan24; i++) campaignStep(0.5);
  ok(
    'raid intercepted ' + [warClock, n, enemy.men, enemy.stopUntil],
    !plan24 && enemy.men <= n - 30 && enemy.stopUntil === warClock + 7,
  );
  c = start();
  f = blueArmy[0];
  warClock = 6;
  schemes24();
  ok('enemy plan', !!foe24 && foe24.phase === 'set');
  let red = foe24;
  ok(
    'enemy maneuvers',
    maneuver24(
      enemies.find((e) => detachment24(e)),
      0.1,
    ),
  );
  warClock += 5;
  schemes24();
  ok('enemy strike', red.phase === 'strike');
  warClock += 12;
  schemes24();
  ok('enemy once', !foe24 && c.redUsed24);
  c = start(1);
  warClock = 5;
  schemes24();
  ok('red ambush', foe24.k === 1);
  p.z = town.z + 20;
  warClock += 3;
  schemes24();
  warClock += 12;
  schemes24();
  ok('red avoided', !foe24);
  c = start();
  automatic = true;
  warClock = 6;
  schemes24();
  ok('demo orders', plan24?.auto && !!foe24);
  c = start();
  f = blueArmy[0];
  muster24(ticket24(0, c, [f]));
  advance24();
  conquered(c);
  advance24();
  ok('capture terminates', !plan24);
  c = start();
  f = blueArmy[0];
  muster24(ticket24(0, c, [f]));
  for (let i = 0; i < 420; i++) simulate(1 / 60);
  hud();
  zones24();
  ok(
    'full simulation ' + warClock,
    warClock > 5 &&
      plan24?.phase === 'strike' &&
      hp > 0 &&
      friendly.every((s) => Number.isFinite(s.x + s.z)),
  );
  return checks;
};

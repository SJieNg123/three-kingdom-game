// Enemy officers run their roll and guard through the shared combat rules.
window.runChecks = () => {
  const checks = [];
  const ok = (tag, yes, extra) => {
    if (!yes)
      throw Error(
        tag +
          ' ' +
          JSON.stringify({
            extra,
            general: general && {
              kind: general.kind,
              champion: general.champion,
              health: general.health,
              guard: general.guard,
              guardWait: general.guardWait,
              state: stateOf(general.body),
              roll: general.body.roll,
              rollCool: general.body.rollCool,
              guardLeft: general.body.guardLeft,
              guardBroken: general.body.guardBroken,
            },
          }),
      );
    checks.push(tag);
  };
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const tap = (code) => {
    key(code, true);
    key(code, false);
  };
  // freeze: keep the officer standing in front of the hero, idle and unable to
  // dodge, so only the hero's blows act on him.
  let freeze = null;
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) {
      fighter.invul = 9;
      if (freeze && general) {
        p.x = freeze.x;
        p.z = freeze.z;
        p.dir = 0;
        general.x = p.x;
        general.z = p.z - 2.5;
        general.wait = general.guardWait = 99;
        general.castCD = 99;
        general.body.rollCool = 99;
      }
      simulate(1 / 60);
    }
  };
  const seconds = (s) => tick(Math.round(s * 60));
  function field() {
    if (tour18) tour18.paid = true;
    level = 0;
    restart();
    freeze = null;
    p.dir = 0;
    for (let i = 0; i < 4 && contested(town); i++) woundGate(town, town.siege.max, '兵刃');
    for (let i = 0; i < 900 && !general; i++) simulate(1 / 60);
    return !!general;
  }
  // Every pose of the officer's model must stay a number; a missing field would
  // turn a rotation into NaN and the model would vanish.
  const finite = () => {
    poseOfficer();
    let bad = 0;
    const models = general.champion != null ? [rivalRig.hero] : captainModels;
    for (const m of models)
      (m.root || m).traverse((o) => {
        for (const v of [o.position.x, o.position.y, o.rotation.x, o.rotation.z, o.scale.y])
          if (!Number.isFinite(v)) bad++;
      });
    return bad === 0;
  };
  // One light blow; returns the damage it did.
  function light() {
    const before = general.health;
    tap('KeyJ');
    seconds(0.45);
    return before - general.health;
  }

  // ---- Roll ----
  ok('officer arrives with a body', field() && stateOf(general.body) === 'idle');
  const archer = general.kind === BOW;
  ok(
    'roll cooldown follows kind and difficulty',
    general.body.profile.rollCool === (archer ? 5 : 5.8 - 0.55 * difficulty),
  );
  dodge(general);
  const end = { x: general.endX, z: general.endZ };
  ok('dodge starts a roll', stateOf(general.body) === 'roll');
  const hp0 = general.health;
  ok('rolling officer cannot be hit', officerHit(false, 99) === 0 && general.health === hp0);
  let steps = 0;
  while (general.body.roll > 0 && steps < 60) {
    tick(1);
    steps++;
  }
  ok('roll ends after 0.55 s', general.body.roll === 0 && Math.abs(steps / 60 - 0.55) < 0.02, [
    steps,
  ]);
  ok('roll carries him to the chosen side', dirDistance(general, end) < 0.05, [
    dirDistance(general, end),
  ]);
  ok('cooldown runs after the roll', general.body.rollCool > 0);
  const cool = general.body.rollCool;
  seconds(1);
  ok('cooldown counts down', Math.abs(cool - 1 - general.body.rollCool) < 0.05);
  dodge(general);
  hurl(general, p, 5.5);
  ok('being hurled stops a roll', general.body.roll === 0 && general.knockTime > 0);

  // ---- Ordinary officer guard ----
  field();
  // Officers stay inside the town walls, so fight where he stands.
  freeze = { x: general.x, z: general.z + 2.5 };
  tick(2);
  ok('ordinary officer', general.champion == null);
  raiseOfficerGuard(general, 9);
  ok('raised guard has six slots', general.body.guardLeft === 6);
  const chip = light();
  ok('blocked blow only chips', chip > 0 && general.guard > 0 && general.body.guardLeft === 4, [
    chip,
  ]);
  light();
  ok('second block', general.guard > 0 && general.body.guardLeft === 2);
  light();
  ok('third block breaks the guard', general.guard === 0 && general.body.guardBroken);
  seconds(1.2);
  const full = light();
  ok('an open officer takes the full blow', full > chip * 2, [full, chip]);

  // ---- Champion guard ----
  field();
  initChampion(general, 0);
  // Officers stay inside the town walls, so fight where he stands.
  freeze = { x: general.x, z: general.z + 2.5 };
  tick(2);
  ok('champion gets his own body', general.body.profile.rollCool === 5.8 - 0.55 * difficulty);
  raiseOfficerGuard(general, 9);
  const hp1 = general.health;
  light();
  light();
  ok('champion guard stops blows outright', general.health === hp1 && general.body.guardLeft === 2);
  light();
  ok(
    'last slot drops his guard',
    general.health === hp1 && general.guard === 0 && general.body.guardBroken,
  );
  seconds(1.2);
  ok('then blows land', light() > 0);
  ok('champion pose is finite after a blow', finite());
  // ---- Hit reactions ----
  field();
  freeze = { x: general.x, z: general.z + 2.5 };
  tick(2);
  general.guard = 0;
  officerHit(false, 99);
  ok('a blow staggers him', stateOf(general.body) === 'stagger');
  ok('stagger pose is finite', finite());
  ok('ukemi possible early in the stagger', canUkemi(general.body));
  seconds(0.1);
  ok('but not late in it', isHurt(general.body) && !canUkemi(general.body));
  seconds(0.2);
  ok('stagger wears off', stateOf(general.body) === 'idle');
  freeze = null;
  hurl(general, p, 5.5);
  ok('a launch puts him in the air', stateOf(general.body) === 'fall' && finite());
  const at = (t) => {
    for (let i = 0; i < 400 && general.knockTime > 0 && general.knockAge < t - 1e-6; i++) {
      fighter.invul = 9;
      general.tried19 = war19.action;
      simulate(1 / 60);
    }
  };
  at(0.5);
  ok('no ukemi on the way up', !canUkemi(general.body));
  at(1.0);
  ok('ukemi on the way down, low enough', general.body.fall && canUkemi(general.body));
  at(1.2);
  ok('landed and down', stateOf(general.body) === 'down' && canUkemi(general.body) && finite());
  at(1.4);
  ok('too late to ukemi once settled', !canUkemi(general.body));
  at(3);
  ok('back on his feet', !general.knockTime && stateOf(general.body) === 'idle');
  hurl(general, p, 5.5);
  at(1.0);
  dodge(general, true);
  general.knockTime = general.airTime = 0;
  ok(
    'ukemi turns the fall into a roll',
    stateOf(general.body) === 'roll' && general.body.recovered,
  );
  ok('ukemi pose is finite', finite());
  return checks;
};

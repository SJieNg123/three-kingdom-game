// Enemy officers run their roll and guard through the shared combat rules.
import { canUkemi, isHurt, stateOf } from '../src/combat/rules.js';
import { dirDistance } from '../src/core/math.js';
import { fighter } from '../src/combat/fighter.js';
import { game } from '../src/state/game.js';
import {
  BOW,
  captainModels,
  contested,
  dodge,
  hurl,
  initChampion,
  officerHit,
  p,
  poseOfficer,
  raiseOfficerGuard,
  restart,
  rivalRig,
  simulate,
  tour18,
  war19,
  woundGate,
} from '../src/battle/index.js';

window.runChecks = () => {
  const checks = [];
  const ok = (tag, yes, extra) => {
    if (!yes)
      throw Error(
        tag +
          ' ' +
          JSON.stringify({
            extra,
            general: game.general && {
              kind: game.general.kind,
              champion: game.general.champion,
              health: game.general.health,
              guard: game.general.guard,
              guardWait: game.general.guardWait,
              state: stateOf(game.general.body),
              roll: game.general.body.roll,
              rollCool: game.general.body.rollCool,
              guardLeft: game.general.body.guardLeft,
              guardBroken: game.general.body.guardBroken,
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
      if (freeze && game.general) {
        p.x = freeze.x;
        p.z = freeze.z;
        p.dir = 0;
        game.general.x = p.x;
        game.general.z = p.z - 2.5;
        game.general.wait = game.general.guardWait = 99;
        game.general.castCD = 99;
        game.general.body.rollCool = 99;
      }
      simulate(1 / 60);
    }
  };
  const seconds = (s) => tick(Math.round(s * 60));
  function field() {
    if (tour18) tour18.paid = true;
    game.level = 0;
    restart();
    freeze = null;
    p.dir = 0;
    for (let i = 0; i < 4 && contested(game.town); i++)
      woundGate(game.town, game.town.siege.max, '兵刃');
    for (let i = 0; i < 900 && !game.general; i++) simulate(1 / 60);
    return !!game.general;
  }
  // Every pose of the officer's model must stay a number; a missing field would
  // turn a rotation into NaN and the model would vanish.
  const finite = () => {
    poseOfficer();
    let bad = 0;
    const models = game.general.champion != null ? [rivalRig.hero] : captainModels;
    for (const m of models)
      (m.root || m).traverse((o) => {
        for (const v of [o.position.x, o.position.y, o.rotation.x, o.rotation.z, o.scale.y])
          if (!Number.isFinite(v)) bad++;
      });
    return bad === 0;
  };
  // One light blow; returns the damage it did.
  function light() {
    const before = game.general.health;
    tap('KeyJ');
    seconds(0.45);
    return before - game.general.health;
  }

  // ---- Roll ----
  ok('officer arrives with a body', field() && stateOf(game.general.body) === 'idle');
  const archer = game.general.kind === BOW;
  ok(
    'roll cooldown follows kind and difficulty',
    game.general.body.profile.rollCool === (archer ? 5 : 5.8 - 0.55 * game.difficulty),
  );
  dodge(game.general);
  const end = { x: game.general.endX, z: game.general.endZ };
  ok('dodge starts a roll', stateOf(game.general.body) === 'roll');
  const hp0 = game.general.health;
  ok('rolling officer cannot be hit', officerHit(false, 99) === 0 && game.general.health === hp0);
  let steps = 0;
  while (game.general.body.roll > 0 && steps < 60) {
    tick(1);
    steps++;
  }
  ok('roll ends after 0.55 s', game.general.body.roll === 0 && Math.abs(steps / 60 - 0.55) < 0.02, [
    steps,
  ]);
  ok('roll carries him to the chosen side', dirDistance(game.general, end) < 0.05, [
    dirDistance(game.general, end),
  ]);
  ok('cooldown runs after the roll', game.general.body.rollCool > 0);
  const cool = game.general.body.rollCool;
  seconds(1);
  ok('cooldown counts down', Math.abs(cool - 1 - game.general.body.rollCool) < 0.05);
  dodge(game.general);
  hurl(game.general, p, 5.5);
  ok('being hurled stops a roll', game.general.body.roll === 0 && game.general.knockTime > 0);

  // ---- Ordinary officer guard ----
  field();
  // Officers stay inside the town walls, so fight where he stands.
  freeze = { x: game.general.x, z: game.general.z + 2.5 };
  tick(2);
  ok('ordinary officer', game.general.champion == null);
  raiseOfficerGuard(game.general, 9);
  ok('raised guard has six slots', game.general.body.guardLeft === 6);
  const chip = light();
  ok(
    'blocked blow only chips',
    chip > 0 && game.general.guard > 0 && game.general.body.guardLeft === 4,
    [chip],
  );
  light();
  ok('second block', game.general.guard > 0 && game.general.body.guardLeft === 2);
  light();
  ok('third block breaks the guard', game.general.guard === 0 && game.general.body.guardBroken);
  seconds(1.2);
  const full = light();
  ok('an open officer takes the full blow', full > chip * 2, [full, chip]);

  // ---- Champion guard ----
  field();
  initChampion(game.general, 0);
  // Officers stay inside the town walls, so fight where he stands.
  freeze = { x: game.general.x, z: game.general.z + 2.5 };
  tick(2);
  ok(
    'champion gets his own body',
    game.general.body.profile.rollCool === 5.8 - 0.55 * game.difficulty,
  );
  raiseOfficerGuard(game.general, 9);
  const hp1 = game.general.health;
  light();
  light();
  ok(
    'champion guard stops blows outright',
    game.general.health === hp1 && game.general.body.guardLeft === 2,
  );
  light();
  ok(
    'last slot drops his guard',
    game.general.health === hp1 && game.general.guard === 0 && game.general.body.guardBroken,
  );
  seconds(1.2);
  ok('then blows land', light() > 0);
  ok('champion pose is finite after a blow', finite());
  // ---- Hit reactions ----
  field();
  freeze = { x: game.general.x, z: game.general.z + 2.5 };
  tick(2);
  game.general.guard = 0;
  officerHit(false, 99);
  ok('a blow staggers him', stateOf(game.general.body) === 'stagger');
  ok('stagger pose is finite', finite());
  ok('ukemi possible early in the stagger', canUkemi(game.general.body));
  seconds(0.1);
  ok('but not late in it', isHurt(game.general.body) && !canUkemi(game.general.body));
  seconds(0.2);
  ok('stagger wears off', stateOf(game.general.body) === 'idle');
  freeze = null;
  hurl(game.general, p, 5.5);
  ok('a launch puts him in the air', stateOf(game.general.body) === 'fall' && finite());
  const at = (t) => {
    for (
      let i = 0;
      i < 400 && game.general.knockTime > 0 && game.general.knockAge < t - 1e-6;
      i++
    ) {
      fighter.invul = 9;
      game.general.tried19 = war19.action;
      simulate(1 / 60);
    }
  };
  at(0.5);
  ok('no ukemi on the way up', !canUkemi(game.general.body));
  at(1.0);
  ok('ukemi on the way down, low enough', game.general.body.fall && canUkemi(game.general.body));
  at(1.2);
  ok(
    'landed and down',
    stateOf(game.general.body) === 'down' && canUkemi(game.general.body) && finite(),
  );
  at(1.4);
  ok('too late to ukemi once settled', !canUkemi(game.general.body));
  at(3);
  ok('back on his feet', !game.general.knockTime && stateOf(game.general.body) === 'idle');
  hurl(game.general, p, 5.5);
  at(1.0);
  dodge(game.general, true);
  game.general.knockTime = game.general.airTime = 0;
  ok(
    'ukemi turns the fall into a roll',
    stateOf(game.general.body) === 'roll' && game.general.body.recovered,
  );
  ok('ukemi pose is finite', finite());
  return checks;
};

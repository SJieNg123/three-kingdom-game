// Core melee checks for the field hero (Lu Bu, the suite's default pick).
// Inputs go through the real keydown/keyup handlers and time advances with simulate().
import { abs, hypot, max } from '../src/core/math.js';
import { canUkemi, isHurt, stateOf } from '../src/combat/rules.js';
import { fighter } from '../src/combat/fighter.js';
import { game } from '../src/state/game.js';
import {
  SPEAR,
  art16,
  bout,
  clear12,
  contested,
  counter12,
  enemies,
  hurtHero,
  missiles,
  p,
  restart,
  simulate,
  tour18,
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
            hp: game.hp,
            streak: fighter.streak,
            step: fighter.step,
            attack: fighter.attack,
            blocking: fighter.blocking,
            guardLeft: fighter.guardLeft,
            guardBroken: fighter.guardBroken,
            invul: fighter.invul,
            jumpY: fighter.jumpY,
            move: fighter.move && { type: fighter.move.type, charged: fighter.move.charged },
            hold: fighter.charge,
            roll: fighter.roll,
            fade: fighter.evade,
            parry: fighter.parryWindow,
            reply: fighter.counterWindow,
            stun: fighter.stun,
            fall: fighter.fall,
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
  let pinned = null;
  // Keep a test soldier in place, idle and, when asked, raising its guard.
  const pin = (e, guard) => {
    pinned = { e, guard, x: e.x, z: e.z };
  };
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) {
      if (pinned && pinned.e.health > 0 && pinned.e.mode !== 1) {
        let e = pinned.e;
        e.x = pinned.x;
        e.z = pinned.z;
        e.vx = e.vz = e.charge = 0;
        e.wait = 9;
        if (pinned.guard) e.guard = max(e.guard, 0.5);
      }
      simulate(1 / 60);
    }
  };
  const seconds = (s) => tick(Math.round(s * 60));
  // A fresh field battle with nobody within reach, facing -z.
  function arena() {
    if (tour18) tour18.paid = true;
    game.level = 0;
    restart();
    pinned = null;
    p.dir = 0;
    // Blows go to the gate while it stands, so open it to fight the garrison in the field.
    for (let i = 0; i < 4 && contested(game.town); i++)
      woundGate(game.town, game.town.siege.max, '兵刃');
    for (let a of missiles) a.active = false;
    tick(2);
    fighter.invul = 0;
    return enemies.some((e) => e.health > 0 && hypot(e.x - p.x, e.z - p.z) < 12);
  }
  // Move one plain spearman two steps in front of the hero.
  function dummy(guard = false) {
    let e = enemies.find((u) => u.health > 0 && u.kind === SPEAR && u.mode !== 1);
    e.x = p.x;
    e.z = p.z - 2;
    e.y = e.vy = 0;
    e.health = e.maxHealth || e.health;
    pin(e, guard);
    return e;
  }

  // ---- Light attack chain ----
  ok('isolated arena', !arena() && !contested(game.town) && game.armyHere && !game.general);
  ok('hero is Lu Bu', game.guest === 0 && !game.scholar && !game.guan);
  tap('KeyJ');
  tick(2);
  ok('light starts chain', fighter.streak === 1 && fighter.attack > 0 && !fighter.move);
  seconds(0.25);
  tap('KeyJ');
  tick(2);
  ok('press during swing is buffered', fighter.streak === 1 && fighter.jbuf > 0);
  seconds(0.2);
  ok('buffered press continues chain', fighter.streak === 2);
  for (let n = 3; n <= 4; n++) {
    seconds(0.25);
    tap('KeyJ');
    seconds(0.2);
    ok('light chain step ' + n, fighter.streak === n);
  }
  seconds(1.4);
  ok('chain window expires', fighter.step <= 0 && fighter.attack === 0);
  tap('KeyJ');
  tick(2);
  ok('late press restarts chain', fighter.streak === 1);

  // ---- Light attack connects ----
  arena();
  let e = dummy(),
    before = e.health;
  tap('KeyJ');
  seconds(0.5);
  ok('light hit damages soldier', e.health < before, [before, e.health]);

  // ---- Heavy charge ----
  arena();
  key('KeyI', true);
  tick(3);
  ok('heavy starts charging', stateOf() === 'charge' && !fighter.charge.released);
  seconds(0.9);
  ok('charge caps at 0.8 s', abs(fighter.charge.t - 0.8) < 1e-9);
  key('KeyI', false);
  tick(2);
  ok(
    'full charge releases charged heavy',
    fighter.move?.charged === true && fighter.move.type === 0,
  );
  arena();
  key('KeyI', true);
  seconds(0.3);
  key('KeyI', false);
  tick(2);
  ok('short hold releases plain heavy', fighter.move && fighter.move.charged === false);

  // ---- Light into heavy (C moves) ----
  for (let n = 1; n <= 3; n++) {
    arena();
    for (let i = 0; i < n; i++) {
      tap('KeyJ');
      seconds(0.45);
    }
    key('KeyI', true);
    tick(2);
    key('KeyI', false);
    seconds(0.2);
    ok('C' + (n + 1) + ' after ' + n + ' light', fighter.move?.type === n, n);
  }

  // ---- Soldier guard: light is blocked, heavy breaks it ----
  arena();
  e = dummy(true);
  before = e.health;
  tap('KeyJ');
  seconds(0.45);
  ok('guard holds against light', e.health < before && e.guard > 0 && e.mode !== 1, [
    before,
    e.health,
    e.guard,
    e.mode,
  ]);
  let chip = before - e.health;
  arena();
  e = dummy(true);
  before = e.health;
  key('KeyI', true);
  seconds(0.2);
  key('KeyI', false);
  seconds(0.6);
  ok('heavy breaks guard', e.guard === 0 && (e.mode === 1 || e.health <= 0), [e.guard, e.mode]);
  ok('heavy outdamages blocked light', before - e.health > chip, [before - e.health, chip]);

  // ---- Hero guard ----
  arena();
  key('KeyN', true);
  seconds(0.4);
  ok('guard raised', fighter.blocking && stateOf() === 'guard' && fighter.guardLeft === 6);
  ok('guard absorbs melee', hurtHero(20) === false && game.hp === 100 && fighter.guardLeft === 4);
  ok('ranged costs one slot', hurtHero(20, true) === false && fighter.guardLeft === 3);
  hurtHero(20);
  ok('guard has 1 slot left', fighter.guardLeft === 1 && game.hp === 100);
  ok(
    'melee breaks spent guard',
    hurtHero(20) === true && game.hp < 100 && fighter.guardBroken && !fighter.blocking,
  );
  key('KeyN', false);
  tick(1);
  ok('release resets guard', !fighter.guardBroken && !fighter.blocking);

  // ---- Perfect parry and counter ----
  arena();
  key('KeyN', true);
  tick(3);
  ok('parry window open on raise', fighter.parryWindow > 0 && fighter.blocking);
  hurtHero(20);
  ok(
    'perfect parry',
    fighter.counterWindow > 0 && art16.parries === 1 && game.hitStop > 0 && game.hp === 100,
  );
  ok('hit stop slows time', simulate(1 / 60) < 0.1 / 60);
  tap('KeyJ');
  tick(2);
  ok('counter after parry', fighter.move?.type === 7 && fighter.counterWindow === 0);
  key('KeyN', false);
  arena();
  key('KeyN', true);
  seconds(0.4);
  hurtHero(20);
  ok(
    'late block is not a parry',
    fighter.counterWindow === 0 && art16.parries === 0 && fighter.guardLeft === 4,
  );
  tap('KeyJ');
  tick(2);
  ok('no counter without parry', fighter.move?.type !== 7);
  key('KeyN', false);

  // ---- Ukemi (recovery from a hit) ----
  arena();
  hurtHero(20);
  let hurtHP = game.hp;
  ok('hit staggers hero', isHurt() && stateOf() === 'stagger' && game.hp < 100);
  tick(2);
  tap('KeyY');
  tick(1);
  ok('ukemi in window', !isHurt() && fighter.recovered === true && fighter.roll > 0);
  ok('ukemi keeps damage', game.hp === hurtHP);
  arena();
  hurtHero(20);
  seconds(0.3);
  ok('still staggered late', isHurt() && !canUkemi());
  tap('KeyY');
  tick(1);
  ok('late ukemi does nothing', isHurt() && !fighter.recovered);
  seconds(0.2);
  ok('stagger ends on its own', !isHurt());
  arena();
  hurtHero(20);
  tick(2);
  key('KeyI', true);
  tick(1);
  ok('heavy key cannot ukemi', isHurt() && !fighter.charge);
  key('KeyI', false);

  // ---- Roll ----
  arena();
  tap('KeyY');
  tick(2);
  ok('roll starts', stateOf() === 'roll' && fighter.evade > 0);
  ok('roll avoids damage', hurtHero(20) === false && game.hp === 100);
  seconds(1.5);
  ok('roll ends', fighter.roll === 0 && fighter.evade === 0);

  // ---- Jump ----
  arena();
  tap('Space');
  seconds(0.2);
  ok('jump leaves ground', fighter.jumpY > 0.5);
  seconds(2);
  ok('jump lands', fighter.jumpY === 0);

  // ---- Duel guard ----
  // The field parry window (0.22 s) is shorter than the duel's (0.245 s), and only
  // the field has a cooldown before the next window.
  const parried = () => art16.parries;
  arena();
  key('KeyN', true);
  tick(14);
  let before16 = parried();
  hurtHero(10);
  ok('field: 0.233 s is too late to parry', parried() === before16 && game.hp === 100);
  key('KeyN', false);
  // Open the gate, wait for the defending officer and challenge him with E.
  function duel() {
    arena();
    for (let i = 0; i < 900 && !game.general; i++) tick(1);
    p.x = game.general.x;
    p.z = game.general.z + 4;
    tap('KeyE');
    seconds(1.4);
    fighter.invul = 0;
    return !!bout && !bout.intro && !bout.done;
  }
  ok('duel starts', duel());
  key('KeyN', true);
  tick(14);
  before16 = parried();
  hurtHero(10);
  ok('duel: 0.233 s still parries', parried() === before16 + 1 && game.hp === 100);
  ok('duel counter doubles one blow', counter12() === 2 && counter12() === 1);
  key('KeyN', false);
  tick(2);
  key('KeyN', true);
  tick(2);
  hurtHero(10);
  ok('duel: no cooldown between parries', parried() === before16 + 2);
  counter12();
  key('KeyN', false);
  tick(2);
  key('KeyN', true);
  seconds(0.4);
  hurtHero(10);
  ok('duel: late block is not a parry', parried() === before16 + 2 && counter12() === 1);
  key('KeyN', false);
  // A pending counter belongs to the fight it was earned in.
  tick(2);
  key('KeyN', true);
  tick(2);
  hurtHero(10);
  key('KeyN', false);
  clear12();
  tap('KeyJ');
  tick(2);
  ok('duel counter does not carry into the field', fighter.move?.type !== 7);
  arena();
  key('KeyN', true);
  tick(3);
  hurtHero(10);
  key('KeyN', false);
  ok('field parry before the duel', fighter.counterWindow > 0);
  for (let i = 0; i < 900 && !game.general; i++) tick(1);
  p.x = game.general.x;
  p.z = game.general.z + 4;
  tap('KeyE');
  seconds(1.4);
  ok('field counter does not carry into a duel', !!bout && counter12() === 1);

  return checks;
};

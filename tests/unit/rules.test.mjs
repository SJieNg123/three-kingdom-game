// Unit tests for the combat rules. They run in Node without a browser, since the
// rules only read and write the fighter object.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fighter, createActor, resetTechnique, resetHurt } from '../../src/combat/fighter.js';
import * as R from '../../src/combat/rules.js';

const fresh = structuredClone(fighter);
beforeEach(() => {
  Object.assign(fighter, structuredClone(fresh));
  resetTechnique();
  resetHurt();
});
const tick = (s, dt = 1 / 60) => {
  for (let t = 0; t < s - 1e-9; t += dt) {
    R.tickTechnique(dt);
    R.tickHurt(dt);
  }
};

test('state priority: hit reactions, then roll, charge, attack, guard, air', () => {
  assert.equal(R.stateOf(), 'idle');
  fighter.jumpY = 1;
  assert.equal(R.stateOf(), 'air');
  fighter.blocking = true;
  assert.equal(R.stateOf(), 'guard');
  fighter.attack = 0.3;
  assert.equal(R.stateOf(), 'attack');
  R.startCharge();
  assert.equal(R.stateOf(), 'charge');
  fighter.roll = 0.2;
  assert.equal(R.stateOf(), 'roll');
  fighter.stun = 0.2;
  assert.equal(R.stateOf(), 'stagger');
  fighter.down = 0.2;
  assert.equal(R.stateOf(), 'down');
  fighter.fall = true;
  assert.equal(R.stateOf(), 'fall');
  assert.deepEqual(R.STATES.at(-1), 'idle');
});

test('a ground hit staggers and cancels everything in progress', () => {
  fighter.attack = 0.3;
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0.1;
  fighter.blocking = fighter.running = true;
  R.startCharge();
  fighter.move = { type: 2 };
  fighter.counterWindow = 1;
  R.takeHit(false);
  assert.equal(R.stateOf(), 'stagger');
  assert.equal(fighter.stun, R.TIMING.stagger);
  assert.ok(R.isHurt() && !R.canAct());
  assert.equal(fighter.charge, null);
  assert.equal(fighter.move, null);
  assert.equal(fighter.attack + fighter.jbuf + fighter.kbuf + fighter.jumpBuffer, 0);
  assert.equal(fighter.counterWindow, 0);
  assert.ok(!fighter.blocking && !fighter.running);
  tick(R.TIMING.stagger + 0.02);
  assert.equal(R.stateOf(), 'idle');
});

test('a launching hit puts the hero in the air without a stagger', () => {
  fighter.down = 0.3;
  R.takeHit(true);
  assert.equal(R.stateOf(), 'fall');
  assert.equal(fighter.stun, 0);
  assert.equal(fighter.down, 0);
});

test('ukemi windows for stagger, knockdown and fall', () => {
  R.takeHit(false);
  assert.ok(R.canUkemi(), 'fresh stagger');
  tick(R.TIMING.stagger - R.TIMING.ukemiStagger + 0.02);
  assert.ok(!R.canUkemi(), 'late in the stagger');
  resetHurt();
  fighter.down = 0.6;
  assert.ok(R.canUkemi(), 'fresh knockdown');
  fighter.down = 0.4;
  assert.ok(!R.canUkemi(), 'late knockdown');
  resetHurt();
  R.takeHit(true);
  fighter.jumpY = 2;
  fighter.jumpV = 3;
  assert.ok(!R.canUkemi(), 'still rising');
  fighter.jumpV = -3;
  assert.ok(!R.canUkemi(), 'falling but too high');
  fighter.jumpY = 1;
  assert.ok(R.canUkemi(), 'falling low enough');
});

test('ukemi ends the hit reaction with a short evasive roll', () => {
  R.takeHit(true);
  fighter.jumpY = 1;
  fighter.jumpV = -3;
  fighter.rollQueued = 1;
  R.beginUkemi(1.2);
  assert.equal(R.stateOf(), 'roll');
  assert.ok(!R.isHurt());
  assert.equal(fighter.jumpY, 0);
  assert.equal(fighter.jumpV, 0);
  assert.equal(fighter.roll, R.TIMING.ukemiRoll);
  assert.equal(fighter.evade, R.TIMING.ukemiEvade);
  assert.equal(fighter.rollCool, R.TIMING.rollCool);
  assert.equal(fighter.rollDir, 1.2);
  assert.equal(fighter.rollQueued, 0);
  assert.equal(fighter.recovered, true);
});

test('a roll clears the light chain and buffers', () => {
  fighter.streak = 3;
  fighter.step = 0.5;
  fighter.jbuf = 0.2;
  fighter.parryWindow = 0.1;
  R.startCharge();
  R.beginRoll(0.5);
  assert.equal(R.stateOf(), 'roll');
  assert.equal(fighter.streak + fighter.step + fighter.jbuf + fighter.parryWindow, 0);
  assert.equal(fighter.charge, null);
  assert.equal(fighter.recovered, false);
  tick(R.TIMING.rollEvade + 0.02);
  assert.equal(fighter.evade, 0);
  assert.ok(fighter.roll > 0);
  tick(R.TIMING.roll);
  assert.equal(R.stateOf(), 'idle');
  assert.ok(fighter.rollCool > 0, 'cooldown outlasts the roll');
});

test('guard slots: melee costs two, ranged one, the last slot breaks the guard', () => {
  R.raiseGuard();
  assert.equal(fighter.guardLeft, R.TIMING.guardSlots);
  assert.ok(R.canGuard());
  assert.equal(R.guardHit(false), 'open', 'guard not up yet');
  fighter.blocking = true;
  assert.equal(R.guardHit(false), 'blocked');
  R.spendGuard(false);
  assert.equal(fighter.guardLeft, 4);
  assert.equal(fighter.guardGlow, R.TIMING.guardGlow);
  R.spendGuard(true);
  assert.equal(fighter.guardLeft, 3);
  R.spendGuard(false);
  assert.equal(fighter.guardLeft, 1);
  assert.equal(R.guardHit(false), 'broken');
  assert.ok(fighter.guardBroken && !fighter.blocking && fighter.guardLeft === 0);
  assert.ok(!R.canGuard());
  R.raiseGuard();
  fighter.blocking = true;
  fighter.guardLeft = 1;
  assert.equal(R.guardHit(true), 'blocked');
  R.spendGuard(true);
  assert.ok(fighter.guardBroken && !fighter.blocking, 'spending the last slot breaks it');
});

test('the guard cannot go up while hurt, rolling, charging or swinging', () => {
  R.raiseGuard();
  for (const set of [
    () => (fighter.stun = 0.1),
    () => (fighter.roll = 0.1),
    () => R.startCharge(),
    () => (fighter.attack = 0.1),
  ]) {
    resetHurt();
    resetTechnique();
    fighter.attack = 0;
    set();
    assert.ok(!R.canGuard());
  }
});

test('perfect parry: a window on raising the guard, a counter window after', () => {
  fighter.attack = 0.3;
  R.openParry();
  assert.equal(fighter.attack, 0, 'raising the guard cancels the swing');
  assert.equal(fighter.parryWindow, R.TIMING.parryWindow);
  assert.ok(R.takeParry());
  assert.equal(fighter.parryWindow, 0);
  assert.equal(fighter.counterWindow, R.TIMING.counterWindow);
  assert.ok(fighter.invul >= R.TIMING.parryInvul);
  assert.ok(!R.takeParry(), 'one parry per window');
});

test('perfect parry window closes, and cannot be reopened at once', () => {
  R.openParry();
  tick(R.TIMING.parryWindow + 0.02);
  assert.ok(!R.takeParry(), 'too late');
  R.openParry();
  assert.equal(fighter.parryWindow, 0, 'cooldown blocks a new window');
  tick(R.TIMING.parryCool);
  R.openParry();
  assert.equal(fighter.parryWindow, R.TIMING.parryWindow);
  fighter.roll = 0.1;
  assert.ok(!R.takeParry(), 'no parry while rolling');
});

test('heavy charge keeps the chain position and reports full once', () => {
  fighter.streak = 2;
  fighter.step = 0.5;
  R.startCharge();
  assert.equal(fighter.charge.chain, 2);
  let full = 0;
  for (let i = 0; i < 120; i++) if (R.growCharge(1 / 60)) full++;
  assert.equal(full, 1);
  assert.equal(fighter.charge.t, R.TIMING.chargeFull);
  resetTechnique();
  fighter.step = 0;
  fighter.jumpY = 0.5;
  R.startCharge();
  assert.equal(fighter.charge.chain, 0, 'chain expired');
  assert.equal(fighter.charge.air, true);
});

test('a finished swing drops its special move', () => {
  fighter.move = { type: 3 };
  fighter.attack = 0.1;
  R.tickTechnique(1 / 60);
  assert.ok(fighter.move);
  fighter.attack = 0;
  R.tickTechnique(1 / 60);
  assert.equal(fighter.move, null);
});

test('a counter is spent once', () => {
  R.openParry();
  R.takeParry();
  assert.ok(R.useCounter());
  assert.ok(!R.useCounter());
});

test('duel parry: longer window, no cooldown, no invulnerability', () => {
  R.openParry(R.TIMING.duelParryWindow, R.TIMING.duelParryCool);
  tick(R.TIMING.parryWindow + 0.01);
  assert.ok(fighter.parryWindow > 0, 'still open after the field window');
  assert.ok(R.takeParry(R.TIMING.duelParryInvul));
  assert.equal(fighter.invul, 0);
  R.openParry(R.TIMING.duelParryWindow, R.TIMING.duelParryCool);
  assert.equal(fighter.parryWindow, R.TIMING.duelParryWindow, 'reopens at once');
});

test('clearing the parry drops the window, cooldown and counter', () => {
  R.openParry();
  R.takeParry();
  R.clearParry();
  assert.equal(fighter.parryWindow + fighter.parryCool + fighter.counterWindow, 0);
  assert.ok(!R.useCounter());
});

test('rules apply to any actor with its own profile', () => {
  const slow = createActor({ ...R.TIMING, roll: 0.8, rollEvade: 0.8, stagger: 0.5, guardSlots: 4 });
  R.beginRoll(0, slow);
  assert.equal(slow.roll, 0.8);
  assert.equal(R.stateOf(slow), 'roll');
  assert.equal(R.stateOf(), 'idle', 'the hero is untouched');
  R.tickTechnique(0.5, slow);
  assert.ok(slow.evade > 0, 'its own i-frames');
  R.takeHit(false, slow);
  assert.equal(slow.stun, 0.5);
  R.raiseGuard(slow);
  slow.blocking = true;
  R.spendGuard(false, slow);
  R.spendGuard(false, slow);
  assert.ok(slow.guardBroken, 'four slots, two melee blocks');
  assert.equal(fighter.guardLeft, 0);
});

test('officer profiles: archers dodge every 5 s, others sooner on harder settings', async () => {
  const { officerProfile, OFFICER } = await import('../../src/combat/profiles.js');
  assert.equal(officerProfile({ archer: true, difficulty: 2 }).rollCool, 5);
  assert.equal(officerProfile({ archer: false, difficulty: 0 }).rollCool, OFFICER.rollCool);
  assert.ok(
    officerProfile({ archer: false, difficulty: 2 }).rollCool <
      officerProfile({ archer: false, difficulty: 1 }).rollCool,
  );
  const g = createActor(officerProfile({ archer: false, difficulty: 1 }));
  R.beginRoll(0, g);
  assert.equal(g.roll, 0.55);
  assert.equal(g.evade, 0.55, 'untouchable for the whole roll');
  R.raiseGuard(g);
  assert.equal(g.guardLeft, 6);
});

test('vertical reach bands', async () => {
  const { REACH, withinHeight } = await import('../../src/combat/reach.js');
  assert.ok(withinHeight(0, 2.5));
  assert.ok(!withinHeight(0, 3));
  assert.ok(withinHeight(2, 4.5), 'a jumping hero reaches higher');
  assert.ok(!withinHeight(0, 9.8, REACH.musou), 'the musou stops short of the wall walk');
  assert.ok(withinHeight(0, 9.8, REACH.ranged), 'arrows do not');
});

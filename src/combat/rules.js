// Combat rules for the hero the player controls: the explicit body states and the
// transitions between them. Everything here reads and writes only `fighter`, so it
// runs and tests without a scene, a page or a battle. The battle files add the
// world checks (cutscenes, duels, riding, the musou) and the sound, particles and
// callouts around each transition.
import { fighter } from './fighter.js';

// Timings in seconds and guard costs in slots.
export const TIMING = Object.freeze({
  chainWindow: 0.96, // a light press within this time continues the chain
  chargeFull: 0.8, // holding I this long gives the charged heavy
  lightBuffer: 0.29, // J pressed this early still starts the next light
  musouBuffer: 0.26, // K pressed this early still starts the musou
  jumpBuffer: 0.14, // Space pressed this early still jumps
  guardSlots: 6, // slots a fresh guard has
  meleeCost: 2, // slots a blocked melee hit takes
  rangedCost: 1, // slots a blocked arrow or bolt takes
  guardGlow: 0.19, // flash after a blocked hit
  parryWindow: 0.22, // a hit this soon after raising the guard is a perfect parry
  parryCool: 0.48, // raising the guard again sooner opens no new window
  counterWindow: 2, // time left to use the counter after a perfect parry
  parryInvul: 0.32, // invulnerability a perfect parry grants
  // A duel is one against one, so its parry is a little more forgiving, can be
  // tried again at once and grants no invulnerability.
  duelParryWindow: 0.245,
  duelParryCool: 0,
  duelParryInvul: 0,
  roll: 0.47, // length of a roll
  rollEvade: 0.3, // invulnerable part of a roll
  rollCool: 1.32, // time before the next roll
  ukemiRoll: 0.32, // length of the roll out of an ukemi
  ukemiEvade: 0.12, // invulnerable part of that roll
  stagger: 0.36, // a ground hit staggers this long
  ukemiStagger: 0.13, // ukemi works while more than this stagger is left
  ukemiDown: 0.49, // ukemi works while more than this knockdown is left
  ukemiHeight: 1.45, // a launched hero can ukemi once falling below this height
});

// The body state the hero is in, highest priority first. Several fields can be
// set at once, for example a charge held in the air, so the first match wins.
export const STATES = [
  'fall',
  'down',
  'stagger',
  'roll',
  'charge',
  'attack',
  'guard',
  'air',
  'idle',
];
export function stateOf(f = fighter) {
  if (f.fall) return 'fall';
  if (f.down > 0) return 'down';
  if (f.stun > 0) return 'stagger';
  if (f.roll > 0) return 'roll';
  if (f.charge) return 'charge';
  if (f.attack > 0) return 'attack';
  if (f.blocking) return 'guard';
  if (f.jumpY > 0) return 'air';
  return 'idle';
}

// Staggered, knocked down or launched by a hit.
export function isHurt() {
  return fighter.stun > 0 || fighter.fall || fighter.down > 0;
}

// Free to start an action: not reacting to a hit and not rolling.
export function canAct() {
  return !isHurt() && !fighter.roll;
}

// Whether an ukemi input now would succeed. Each hit reaction has its own window.
export function canUkemi() {
  if (fighter.fall) return fighter.jumpV < 0 && fighter.jumpY < TIMING.ukemiHeight;
  if (fighter.down > 0) return fighter.down > TIMING.ukemiDown;
  return fighter.stun > TIMING.ukemiStagger;
}

// Whether the hero's own state allows the guard to be up. The battle adds the key
// and world checks.
export function canGuard() {
  return (
    !isHurt() &&
    !fighter.roll &&
    !fighter.charge &&
    !fighter.guardBroken &&
    fighter.guardLeft > 0 &&
    fighter.attack <= 0
  );
}

// Count down the technique timers.
export function tickTechnique(dt) {
  for (const k of [
    'rollCool',
    'roll',
    'evade',
    'parryWindow',
    'counterWindow',
    'parryCool',
    'chaseWindow',
  ])
    fighter[k] = Math.max(0, fighter[k] - dt);
  if (!fighter.attack) fighter.move = null;
}

// Count down the hit reaction timers.
export function tickHurt(dt) {
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.down = Math.max(0, fighter.down - dt);
}

// Drop a held charge and any queued roll or open parry window.
export function releaseTechnique() {
  fighter.charge = null;
  fighter.rollQueued = fighter.parryWindow = 0;
}

// Also stop the current special move, roll and follow-up windows.
export function cancelTechnique() {
  releaseTechnique();
  fighter.move = null;
  fighter.chaseWindow = fighter.roll = fighter.counterWindow = fighter.evade = 0;
}

// Pressing N: a fresh guard, which cancels the swing and opens a parry window
// unless one opened too recently. Duels pass their own window and cooldown.
export function raiseGuard() {
  fighter.guardLeft = TIMING.guardSlots;
  fighter.guardBroken = false;
}
export function openParry(window = TIMING.parryWindow, cool = TIMING.parryCool) {
  fighter.charge = null;
  fighter.attack = fighter.jbuf = 0;
  fighter.move = null;
  if (!fighter.parryCool) {
    fighter.parryWindow = window;
    fighter.parryCool = cool;
  }
}

// A blocked hit inside the parry window. Returns false when it was too late.
export function takeParry(invul = TIMING.parryInvul) {
  if (!fighter.parryWindow || fighter.roll) return false;
  fighter.parryWindow = 0;
  fighter.counterWindow = TIMING.counterWindow;
  fighter.invul = Math.max(fighter.invul, invul);
  return true;
}

// Spend a pending counter. The field turns it into a counter move, a duel into
// one blow of double damage.
export function useCounter() {
  if (!fighter.counterWindow) return false;
  fighter.counterWindow = 0;
  return true;
}

// A parry or counter belongs to the fight it was earned in. Called when a duel
// starts and ends.
export function clearParry() {
  fighter.parryWindow = fighter.parryCool = fighter.counterWindow = 0;
}

// A hit against the guard. Returns 'open' when the guard is down, 'broken' when
// too few slots are left (the hit lands and breaks the guard) and 'blocked'
// otherwise. A block that spends the last slot also breaks the guard.
export function guardHit(ranged) {
  if (!fighter.blocking) return 'open';
  const cost = ranged ? TIMING.rangedCost : TIMING.meleeCost;
  if (fighter.guardLeft < cost) {
    fighter.guardBroken = true;
    fighter.blocking = false;
    fighter.guardLeft = 0;
    return 'broken';
  }
  return 'blocked';
}
export function spendGuard(ranged) {
  fighter.guardLeft -= ranged ? TIMING.rangedCost : TIMING.meleeCost;
  fighter.guardGlow = TIMING.guardGlow;
  if (!fighter.guardLeft) {
    fighter.blocking = false;
    fighter.guardBroken = true;
  }
}

// Pressing and holding I.
export function startCharge() {
  fighter.charge = {
    t: 0,
    released: false,
    air: fighter.jumpY > 0 || fighter.jumpBuffer > 0,
    chain: fighter.step > 0 ? fighter.streak : 0,
  };
}
// Returns true on the step the charge becomes full.
export function growCharge(dt) {
  const q = fighter.charge,
    old = q.t;
  q.t = Math.min(TIMING.chargeFull, q.t + dt);
  return q.t >= TIMING.chargeFull && old < TIMING.chargeFull;
}

// A roll toward dir. Clears the chain, buffers and any held or queued technique.
export function beginRoll(dir) {
  fighter.rollDir = dir;
  fighter.charge = fighter.move = null;
  fighter.recovered = false;
  fighter.roll = TIMING.roll;
  fighter.evade = TIMING.rollEvade;
  fighter.rollCool = TIMING.rollCool;
  fighter.parryWindow = fighter.chaseWindow = 0;
  fighter.attack =
    fighter.step =
    fighter.jumpBuffer =
    fighter.jbuf =
    fighter.kbuf =
    fighter.streak =
      0;
  fighter.guardPose = 0;
}

// A hit that lands. A launch knocks the hero into the air, otherwise it staggers.
export function takeHit(air) {
  if (air) {
    fighter.fall = true;
    fighter.down = 0;
  }
  fighter.stun = air ? 0 : TIMING.stagger;
  cancelTechnique();
  fighter.attack = fighter.jumpBuffer = fighter.jbuf = fighter.kbuf = 0;
  fighter.blocking = fighter.running = false;
}

// Ukemi out of a hit: the reaction ends at once and a short roll toward dir follows.
// The damage already taken stays.
export function beginUkemi(dir) {
  fighter.fall = false;
  fighter.down = fighter.stun = 0;
  fighter.rollCool = fighter.jumpV = fighter.jumpY = 0;
  fighter.rollQueued = 0;
  beginRoll(dir);
  fighter.roll = TIMING.ukemiRoll;
  fighter.evade = TIMING.ukemiEvade;
  fighter.recovered = true;
}

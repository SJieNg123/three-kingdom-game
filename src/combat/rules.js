// Combat rules: the explicit body states of a fighting actor and the transitions
// between them. Each rule takes the actor last and defaults to `fighter`, the hero
// the player controls, and reads its numbers from the actor's profile. Nothing here
// touches a scene, a page or a battle, so the rules run and test on their own. The battle files add the
// world checks (cutscenes, duels, riding, the musou) and the sound, particles and
// callouts around each transition.
import { fighter } from './fighter.js';
import { PLAYER } from './profiles.js';

// The player's profile. Battle code reads its constants, such as the input
// buffers, through this name.
export const TIMING = PLAYER;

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
export function isHurt(f = fighter) {
  return f.stun > 0 || f.fall || f.down > 0;
}

// Free to start an action: not reacting to a hit and not rolling.
export function canAct(f = fighter) {
  return !isHurt(f) && !f.roll;
}

// Whether an ukemi input now would succeed. Each hit reaction has its own window.
export function canUkemi(f = fighter) {
  if (f.fall) return f.jumpV < 0 && f.jumpY < f.profile.ukemiHeight;
  if (f.down > 0) return f.down > f.profile.ukemiDown;
  return f.stun > f.profile.ukemiStagger;
}

// Whether the hero's own state allows the guard to be up. The battle adds the key
// and world checks.
export function canGuard(f = fighter) {
  return !isHurt(f) && !f.roll && !f.charge && !f.guardBroken && f.guardLeft > 0 && f.attack <= 0;
}

// Count down the technique timers.
export function tickTechnique(dt, f = fighter) {
  for (const k of [
    'rollCool',
    'roll',
    'evade',
    'parryWindow',
    'counterWindow',
    'parryCool',
    'chaseWindow',
  ])
    f[k] = Math.max(0, f[k] - dt);
  if (!f.attack) f.move = null;
}

// Count down the hit reaction timers.
export function tickHurt(dt, f = fighter) {
  f.stun = Math.max(0, f.stun - dt);
  f.down = Math.max(0, f.down - dt);
}

// Drop a held charge and any queued roll or open parry window.
export function releaseTechnique(f = fighter) {
  f.charge = null;
  f.rollQueued = f.parryWindow = 0;
}

// Also stop the current special move, roll and follow-up windows.
export function cancelTechnique(f = fighter) {
  releaseTechnique(f);
  f.move = null;
  f.chaseWindow = f.roll = f.counterWindow = f.evade = 0;
}

// Pressing N: a fresh guard, which cancels the swing and opens a parry window
// unless one opened too recently. Duels pass their own window and cooldown.
export function raiseGuard(f = fighter) {
  f.guardLeft = f.profile.guardSlots;
  f.guardBroken = false;
}
export function openParry(window, cool, f = fighter) {
  window ??= f.profile.parryWindow;
  cool ??= f.profile.parryCool;
  f.charge = null;
  f.attack = f.jbuf = 0;
  f.move = null;
  if (!f.parryCool) {
    f.parryWindow = window;
    f.parryCool = cool;
  }
}

// A blocked hit inside the parry window. Returns false when it was too late.
export function takeParry(invul, f = fighter) {
  invul ??= f.profile.parryInvul;
  if (!f.parryWindow || f.roll) return false;
  f.parryWindow = 0;
  f.counterWindow = f.profile.counterWindow;
  f.invul = Math.max(f.invul, invul);
  return true;
}

// Spend a pending counter. The field turns it into a counter move, a duel into
// one blow of double damage.
export function useCounter(f = fighter) {
  if (!f.counterWindow) return false;
  f.counterWindow = 0;
  return true;
}

// A parry or counter belongs to the fight it was earned in. Called when a duel
// starts and ends.
export function clearParry(f = fighter) {
  f.parryWindow = f.parryCool = f.counterWindow = 0;
}

// A hit against the guard. Returns 'open' when the guard is down, 'broken' when
// too few slots are left (the hit lands and breaks the guard) and 'blocked'
// otherwise. A block that spends the last slot also breaks the guard.
export function guardHit(ranged, f = fighter) {
  if (!f.blocking) return 'open';
  const cost = ranged ? f.profile.rangedCost : f.profile.meleeCost;
  if (f.guardLeft < cost) {
    f.guardBroken = true;
    f.blocking = false;
    f.guardLeft = 0;
    return 'broken';
  }
  return 'blocked';
}
export function spendGuard(ranged, f = fighter) {
  f.guardLeft -= ranged ? f.profile.rangedCost : f.profile.meleeCost;
  f.guardGlow = f.profile.guardGlow;
  if (!f.guardLeft) {
    f.blocking = false;
    f.guardBroken = true;
  }
}

// Pressing and holding I.
export function startCharge(f = fighter) {
  f.charge = {
    t: 0,
    released: false,
    air: f.jumpY > 0 || f.jumpBuffer > 0,
    chain: f.step > 0 ? f.streak : 0,
  };
}
// Returns true on the step the charge becomes full.
export function growCharge(dt, f = fighter) {
  const q = f.charge,
    old = q.t;
  q.t = Math.min(f.profile.chargeFull, q.t + dt);
  return q.t >= f.profile.chargeFull && old < f.profile.chargeFull;
}

// A roll toward dir. Clears the chain, buffers and any held or queued technique.
export function beginRoll(dir, f = fighter) {
  f.rollDir = dir;
  f.charge = f.move = null;
  f.recovered = false;
  f.roll = f.profile.roll;
  f.evade = f.profile.rollEvade;
  f.rollCool = f.profile.rollCool;
  f.parryWindow = f.chaseWindow = 0;
  f.attack = f.step = f.jumpBuffer = f.jbuf = f.kbuf = f.streak = 0;
  f.guardPose = 0;
}

// A hit that lands. A launch knocks the hero into the air, otherwise it staggers.
export function takeHit(air, f = fighter) {
  if (air) {
    f.fall = true;
    f.down = 0;
  }
  f.stun = air ? 0 : f.profile.stagger;
  cancelTechnique(f);
  f.attack = f.jumpBuffer = f.jbuf = f.kbuf = 0;
  f.blocking = f.running = false;
}

// Ukemi out of a hit: the reaction ends at once and a short roll toward dir follows.
// The damage already taken stays.
export function beginUkemi(dir, f = fighter) {
  f.fall = false;
  f.down = f.stun = 0;
  f.rollCool = f.jumpV = f.jumpY = 0;
  f.rollQueued = 0;
  beginRoll(dir, f);
  f.roll = f.profile.ukemiRoll;
  f.evade = f.profile.ukemiEvade;
  f.recovered = true;
}

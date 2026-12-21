// Timing profiles for anything that fights by the combat rules. Each actor
// carries one; the rules read their numbers from it. Times are in seconds and
// guard costs in slots.
// The hero the player controls.
export const PLAYER = Object.freeze({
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

// Enemy officers. Their AI decides when to roll, guard or recover; these numbers
// decide what that does. Officers do not use the input buffers, the light chain
// or the parry, so those values are the player's and go unused.
export const OFFICER = Object.freeze({
  ...PLAYER,
  roll: 0.55, // a side-step of about three steps
  rollEvade: 0.55, // untouchable for the whole roll
  rollCool: 5.8, // before difficulty; see officerProfile
  guardSlots: 6, // three blocked blows, or six from light-handed heroes
  // Hit reactions. A blow staggers briefly. A launch keeps him in the air for
  // 1.15 s and down for 1.22 s after landing. His AI tries an ukemi early in a
  // stagger, on the way down below 1.4, or in the first 0.2 s on the ground.
  stagger: 1 / 5.4,
  ukemiStagger: 0.65 / 5.4,
  ukemiHeight: 1.396,
  ukemiDown: 1.02,
  ukemiRoll: 0.55, // an ukemi is the same side-step as a dodge
  ukemiEvade: 0.55,
});

// An officer's profile for this battle. Archers dodge more often; on harder
// difficulties the others do too.
export function officerProfile({ archer, difficulty }) {
  return Object.freeze({
    ...OFFICER,
    rollCool: archer ? 5 : OFFICER.rollCool - 0.55 * difficulty,
  });
}

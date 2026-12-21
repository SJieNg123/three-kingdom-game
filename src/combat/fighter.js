import { PLAYER } from './profiles.js';

// Combat state of one fighting actor. The rules in rules.js read and write these
// fields and take their numbers from the actor's profile.
export function createActor(profile) {
  return {
    profile,
    // Light chain and the swing in progress, in seconds.
    attack: 0, // time left in the current swing
    swing: 0, // full length of the current swing
    hit: false, // the current swing has already struck
    step: 0, // time left to press J and continue the light chain
    streak: 0, // position in the light chain, 0 when idle
    // Input buffers, in seconds. A press counts if its buffer is still positive.
    jbuf: 0, // light attack (J)
    kbuf: 0, // musou (K)
    jumpBuffer: 0, // jump (Space)
    // Jump height above the ground and vertical speed.
    jumpY: 0,
    jumpV: 0,
    // Guard (N).
    blocking: false, // guard is up this frame
    guardLeft: 0, // guard slots left; melee costs 2, ranged 1
    guardBroken: false, // slots ran out; release N to guard again
    guardGlow: 0, // flash after a blocked hit
    guardPose: 0, // animation blend toward the guard pose
    // Movement and damage.
    invul: 0, // seconds of invulnerability left
    running: false, // sprinting with Shift
    runLocked: false, // Shift still held after a sprint was interrupted
    // Special moves, heavy charge and roll. resetTechnique sets these each battle.
    move: null, // special technique in progress (heavy, C move, counter, chase), null for a plain light
    charge: null, // heavy charge while I is held: { t, released, air, chain }
    rollQueued: 0, // Y was pressed and the roll starts on the next step
    roll: 0, // time left in the roll
    rollCool: 0, // time before the next roll
    rollDir: 0, // direction of the roll
    evade: 0, // invulnerable part of the roll
    recovered: false, // the current roll is an ukemi out of a hit
    parryWindow: 0, // time left for a hit to count as a perfect parry
    parryCool: 0, // time before raising the guard opens a new parry window
    counterWindow: 0, // time left to press J for the counter after a perfect parry
    chaseWindow: 0, // time left to press J and chase a launched enemy into the air
    // Hit reactions and attack steering. resetHurt sets these each battle.
    stun: 0, // time left staggered on the ground
    down: 0, // time left knocked down
    fall: false, // knocked into the air and not yet landed
    aimKey: 0, // movement keys held while attacking, 0 when none
    aimDir: null, // camera-relative facing those keys ask for
  };
}

// The hero the player controls. Its fields used to be separate globals spread
// over several battle files; one object lets real modules read and write them,
// which imported bindings do not allow.
export const fighter = createActor(PLAYER);

export function resetTechnique(f = fighter) {
  Object.assign(f, {
    move: null,
    charge: null,
    rollQueued: 0,
    roll: 0,
    rollCool: 0,
    rollDir: 0,
    evade: 0,
    recovered: false,
    parryWindow: 0,
    parryCool: 0,
    counterWindow: 0,
    chaseWindow: 0,
  });
}

export function resetHurt(f = fighter) {
  Object.assign(f, { stun: 0, down: 0, fall: false, aimKey: 0, aimDir: null });
}

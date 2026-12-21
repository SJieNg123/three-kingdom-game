// Combat state of the hero the player controls. These fields used to be separate
// globals spread over several battle files. Keeping them on one object lets real
// modules read and write them, which imported bindings do not allow.
export const fighter = {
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
};

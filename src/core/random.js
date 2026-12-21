// Seeded linear congruential generator shared by the battle.
// rng.seed may be saved and restored around decorative draws so they do not
// shift the combat sequence. Tests pin rng.fixed to replay the same battle.
export const rng = { seed: 34763, fixed: null };
export function rand(a = 0, b = 1) {
  rng.seed = (1664525 * rng.seed + 1013904223) >>> 0;
  return a + ((b - a) * rng.seed) / 4294967296;
}
export const pick = (a) => a[~~rand(0, a.length)];
// Each new battle starts from a fresh seed unless a test pinned one.
export function reseed() {
  rng.seed = rng.fixed ?? (Math.random() * 4294967296) >>> 0;
}

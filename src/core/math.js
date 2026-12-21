// Shared math helpers. Pure functions with no game state, safe to import anywhere.
export const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, pow, abs, max, min, hypot, atan2, sqrt } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(x, b)),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
// Ground distance between two objects with x and z coordinates.
export const dirDistance = (a, b) => hypot(a.x - b.x, a.z - b.z);

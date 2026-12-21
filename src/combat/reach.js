// Vertical reach of a blow. A strike only lands on targets whose feet are within a
// band above and below the attacker's feet, so a sword on the ground cannot hit
// archers on a wall even when the wall is inside the strike's radius. Heights are
// in world units: the wall walk is about 9.8 above the ground, a hero about 1.8
// tall, and an officer knocked into the air rises to about 3.1.
export const REACH = Object.freeze({
  melee: 2.6, // swings, chains and heavies: about one body height
  musou: 8, // the musou sweeps enemies juggled high, but not the wall walk
  ranged: 12, // arrows reach the wall walk
});

// Whether a target standing at targetFeet is within a band of `band` above and
// below an attacker standing at attackerFeet.
export function withinHeight(attackerFeet, targetFeet, band = REACH.melee) {
  return Math.abs(targetFeet - attackerFeet) <= band;
}

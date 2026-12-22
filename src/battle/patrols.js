// Roaming squads of 20 to 30 soldiers walk from stronghold to stronghold.
// Each side keeps a few out. A squad heading for an enemy stronghold turns
// back before it arrives, so squads of both sides meet on the roads between
// them and fight until one is gone. Near the player their front ranks are
// drawn by field-columns.js, fight each other and can be cut down.
import { dirDistance, max, min } from '../core/math.js';
import { game } from '../state/game.js';
import { pick, rand } from '../core/random.js';
import {
  camps,
  contested,
  createCorps,
  edge252,
  land251,
  live,
  multipliers,
  opposite,
  report,
  retire,
  sendTo,
  strength,
  takeLoss,
} from './index.js';

// Seconds between new squads of one side, and how close squads clash.
const PATROL_EVERY = 22,
  CLASH_RANGE = 8;
const patrolLimit = () => 2 + game.level;
const holds = (c, blue) => (blue ? c.owned : !c.owned && !!c.red) && !contested(c);
const hostile = (c, blue) => (blue ? !c.owned : c.owned);
const neighbors = (c) => c.links.map((r) => opposite(r, c));

function patrolSetup() {
  game.patrolClock = [10, 16];
}
function newPatrol(blue) {
  const homes = camps().filter((c) => holds(c, blue));
  if (!homes.length) return;
  // Squads set out from the front line when there is one.
  const front = homes.filter((c) => neighbors(c).some((n) => hostile(n, blue)));
  const home = pick(front.length ? front : homes);
  const f = createCorps(
    blue ? '我方巡邏' : '敵方巡邏',
    blue,
    home,
    Math.floor(rand(20, 31)),
    Math.floor(rand(55, 72)),
    '巡邏',
  );
  // Squads take no orders and do not join the player's company.
  if (blue) game.blueArmy.splice(game.blueArmy.indexOf(f), 1);
  // aux keeps a squad out of the news; alert stops calls for help.
  f.aux = f.alert = true;
  f.patrol = { home, from: home, legs: 2 + Math.floor(rand(0, 3)), foe: null };
  f.last = home.node;
  walkOn(f, home);
}
// Choose the next stronghold to walk to, or go home when the walk is done.
function walkOn(f, at) {
  const q = f.patrol;
  q.from = at;
  if (q.legs <= 0) {
    if (at === q.home) {
      f.out = true;
      f.goal = null;
      return;
    }
    sendTo(f, q.home, false);
    return;
  }
  q.legs--;
  let next = neighbors(at).filter((c) => c !== q.back);
  if (!next.length) next = neighbors(at);
  q.back = at;
  sendTo(f, pick(next), false);
}
// Called by march() when a squad reaches a stronghold on its way.
function patrolArrive(f, c) {
  if (c !== f.goal) return;
  if (hostile(c, f.blue)) {
    sendTo(f, f.patrol.from, false);
    return;
  }
  f.at = c;
  walkOn(f, c);
}
function patrolTick(dt) {
  game.patrolClock ??= [10, 16];
  for (const blue of [false, true]) {
    const i = +blue;
    game.patrolClock[i] -= dt;
    if (game.patrolClock[i] > 0) continue;
    game.patrolClock[i] = PATROL_EVERY * rand(0.8, 1.25);
    const out = game.forces.filter((f) => f.patrol && live(f) && f.blue === blue).length;
    if (out < patrolLimit()) newPatrol(blue);
  }
  for (const f of game.forces) {
    if (!f.patrol || !live(f)) continue;
    const q = f.patrol;
    // A squad bound for an enemy stronghold turns back before its gates.
    if (f.goal && hostile(f.goal, f.blue) && dirDistance(f, f.goal) < edge252 + 18 * land251) {
      q.legs = min(q.legs, 1);
      sendTo(f, q.from, false);
    }
    if (q.foe && (!live(q.foe) || dirDistance(f, q.foe) > CLASH_RANGE * 1.6 * land251))
      q.foe = null;
    if (!q.foe)
      q.foe =
        game.forces.find(
          (b) =>
            b !== f &&
            b.blue !== f.blue &&
            live(b) &&
            b.goal &&
            dirDistance(f, b) < CLASH_RANGE * land251,
        ) || null;
    const b = q.foe;
    if (!b) continue;
    if (!q.met) {
      q.met = true;
      if (b.patrol && !f.blue) report('巡邏隊在途中交戰', 0);
    }
    f.stopUntil = b.stopUntil = game.warClock + 1;
    if (b.patrol) b.patrol.foe = f;
    // Each side loses men in proportion to the other's numbers, so two squads
    // of 25 take about twenty seconds to settle it. Difficulty weighs on ours.
    const rate = (a, d) =>
      dt *
      0.035 *
      min(a.men, 60) *
      max(0.4, strength(a)) *
      (d.blue ? multipliers[game.difficulty] : 1);
    const lossF = rate(b, f),
      lossB = rate(f, b);
    takeLoss(f, lossF);
    takeLoss(b, lossB);
    for (const [a, d] of [
      [f, b],
      [b, f],
    ])
      if (!a.out && (!a.men || !a.spirit)) {
        if (a.patrol) disband(a, (a.blue ? '我方' : '敵方') + '巡邏隊被擊潰');
        else retire(a, '途中遭擊潰');
        if (d.patrol) d.patrol.foe = null;
      }
  }
}
function disband(f, text) {
  f.out = true;
  f.men = 0;
  f.spirit = 0;
  f.goal = null;
  f.route = [];
  report(text, f.blue ? -1 : 1);
}

export { patrolArrive, patrolLimit, patrolSetup, patrolTick };

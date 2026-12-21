// Visibility graph over the four outside corners of each rampart. Gate
// approaches are temporary source/target vertices, never link two roads.
import { abs, clamp, dirDistance, hypot, lerp, max, min } from '../core/math.js';
import { game } from '../state/game.js';
import { aperture252, camps, depth11, edge252, lip252, live, outward, p, rush252, secureRoute, trackAt } from './index.js';

function inside252(c, o) {
  return max(abs(o.x - c.x), abs(o.z - c.z)) < edge252;
}
function clear252(a, b) {
  const r = edge252 + lip252 - 0.05;
  for (const c of game.atlas.forts) {
    let lo = 0,
      hi = 1;
    for (const k of ['x', 'z']) {
      const d = b[k] - a[k],
        e = c[k] - a[k];
      if (abs(d) < 1e-7) {
        if (abs(e) > r) {
          hi = -1;
          break;
        }
      } else {
        const u = (e - r) / d,
          v = (e + r) / d;
        lo = max(lo, min(u, v));
        hi = min(hi, max(u, v));
      }
      if (hi <= lo) break;
    }
    if (hi > lo) return false;
  }
  return true;
}
function graph252() {
  const pts = [],
    r = edge252 + 4;
  for (const c of game.atlas.forts)
    for (const x of [-r, r]) for (const z of [-r, r]) pts.push({ x: c.x + x, z: c.z + z });
  const cost = pts.map((a) =>
    pts.map((b) => (a === b ? 0 : clear252(a, b) ? dirDistance(a, b) : Infinity)),
  );
  const via = pts.map((a) => pts.map((b, i) => i));
  for (let k = 0; k < pts.length; k++)
    for (let i = 0; i < pts.length; i++)
      for (let j = 0; j < pts.length; j++) {
        const d = cost[i][k] + cost[k][j];
        if (d < cost[i][j]) {
          cost[i][j] = d;
          via[i][j] = via[i][k];
        }
      }
  game.atlas.graph = { pts, cost, via };
}
function openPath252(o, dest, blue = true, safe = false) {
  // In avoid-enemy mode prefer approaches supported by a friendly road.
  const approachCost = (g) => {
    if (!g || !safe) return 0;
    const r = trackAt(outward(g, 0, 12));
    let cost = r?.network === (blue ? 1 : -1) ? 0 : r ? 13 : 21;
    for (const a of game.forces)
      if (live(a) && a.blue !== blue && a.goal && dirDistance(a, g) < 45) cost += 56;
    return cost;
  };
  const start = game.atlas.forts.find((c) => inside252(c, o));
  if (start === dest) return [dest.node];
  const out = (g) => ({ ...outward(g, 0, 4.5), via252: g });
  const from = start ? start.entries.map(out) : [{ x: o.x, z: o.z }];
  const to = dest.post ? [dest.node] : dest.entries.map(out);
  const { pts, cost, via } = game.atlas.graph;
  let best = Infinity,
    path = [];
  for (const a of from)
    for (const b of to) {
      const base =
        approachCost(a.via252) +
        approachCost(b.via252) +
        dirDistance(o, a) +
        dirDistance(b, dest) +
        (a.via252?.alert ? 48 : 0) +
        (b.via252?.alert ? 21 : 0);
      const prefix = start ? [outward(a.via252, 0, -3), a] : [];
      const suffix = dest.post ? [dest.node] : [b, dest.node];
      if (clear252(a, b)) {
        const d = dirDistance(a, b) + base;
        if (d < best) {
          best = d;
          path = [...prefix, ...suffix];
        }
        continue;
      }
      for (let i = 0; i < pts.length; i++) {
        const h = dirDistance(a, pts[i]) + base;
        if (h >= best || !clear252(a, pts[i])) continue;
        for (let j = 0; j < pts.length; j++) {
          const d = h + cost[i][j] + dirDistance(pts[j], b);
          if (d >= best || !clear252(pts[j], b)) continue;
          const mid = [pts[i]];
          for (let k = i; k !== j; ) mid.push(pts[(k = via[k][j])]);
          best = d;
          path = [...prefix, ...mid, ...suffix];
        }
      }
    }
  return path.length ? path : [dest.node];
}
function legs252(o, ids, blue) {
  const result = [];
  for (const id of ids) {
    const c = camps()[id];
    result.push(...openPath252(o, c, blue));
    o = c;
  }
  return result;
}
function routeTo(dest) {
  if (!game.atlas || !dest) return [];
  return [{ x: p.x, z: p.z }, ...openPath252(p, dest, true, secureRoute)];
}
function guideTarget() {
  if (!game.goalTown || !game.route.length) return null;
  if (!game.automatic && game.warClock > game.tripClock) {
    game.tripClock = game.warClock + 0.6;
    const a = game.route[max(0, game.pathIndex - 1)],
      b = game.route[game.pathIndex],
      u = b.x - a.x,
      v = b.z - a.z;
    const t = clamp(((p.x - a.x) * u + (p.z - a.z) * v) / max(0.01, u * u + v * v));
    if (hypot(p.x - a.x - u * t, p.z - a.z - v * t) > 9) {
      game.route = routeTo(game.goalTown);
      game.pathIndex = 0;
    }
  }
  let next = game.route[game.pathIndex];
  while (game.pathIndex < game.route.length - 1 && dirDistance(next, p) < 1.4) next = game.route[++game.pathIndex];
  return next;
}
function guideWalk() {
  let next = guideTarget();
  if (!next) return [0, 0];
  return [next.x - p.x, next.z - p.z];
}
// Corps can reach a wall before the garrison has finished shutting it.
// An intercepted column takes up siege position outside the threshold.
function approach252(f, n, step) {
  if (n.via252 && depth11(n.via252, f) < 0 && aperture252(n.via252) < 0.65) {
    const d = depth11(n.via252, f);
    return min(step, max(0, (-lip252 - d) / (4.5 - d)));
  }
  const c = n.site,
    g = f.last?.via252;
  if (!c || !g || !c.entries?.includes(g)) return step;
  const d = depth11(g, f),
    after = lerp(d, -edge252, step);
  if (d < 0 || after > lip252) return step;
  if (aperture252(g) > 0.65) {
    if (after <= 0 && c.owned !== f.blue) {
      f.approachGate = g;
      if (c.owned && !c.red) {
        f.rushed252 = g;
        f.wait252 = c;
        return 1;
      }
      rush252(c, g, f.blue);
    }
    return step;
  }
  if (c.owned === f.blue) return 0;
  f.wait252 = c;
  f.approachGate = g;
  return 1;
}

function planTrip(dest = null) {
  if (!dest && game.raidAlarm) dest = game.homeBase;
  let candidates = game.atlas.cities.filter((c) => c.red);
  if (candidates.length > 1) candidates = candidates.filter((c) => c.champion == null);
  if (!dest) {
    let best = Infinity;
    for (let c of candidates) {
      let way = routeTo(c),
        sum = 0;
      for (let i = 1; i < way.length; i++)
        sum += hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z);
      if (sum < best) {
        best = sum;
        dest = c;
      }
    }
  }
  game.goalTown = dest;
  game.route = routeTo(dest);
  game.pathIndex = 0;
}

export { approach252, graph252, guideTarget, guideWalk, inside252, legs252, openPath252, planTrip };

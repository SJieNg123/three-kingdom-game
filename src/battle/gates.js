// Every gate has its own aperture. The garrison's shared siege HP and the
// inner keep survive a change of approach, as does a successful breach.
import { PI, abs, clamp, cos, dirDistance, max } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import {
  activeFriend,
  alarm252,
  ambushers14,
  arriveGate,
  close252,
  door251,
  edge252,
  enemies,
  inside252,
  lip252,
  live,
  msg,
  p,
  report,
  unseal,
} from './index.js';

function resetWatch252(c) {
  for (const g of c.entries || [])
    Object.assign(g, { open: 1, alert: false, hold: 0, passed: false });
}
function warn252(c, o, blue) {
  if (
    blue === c.owned ||
    abs(o.x - c.x) > edge252 + alarm252 + 2 ||
    abs(o.z - c.z) > edge252 + alarm252 + 2
  )
    return;
  for (const g of c.entries) {
    const dx = g.x - o.x,
      dz = g.z - o.z;
    if (dx * dx + dz * dz < alarm252 * alarm252 && depth11(g, o) > -lip252) g.hold = 0.35;
  }
}
function aperture252(g) {
  return 6 * door251 * (1 - cos(g.open * PI * 0.5));
}
function watch252(dt) {
  for (const c of game.atlas.forts) {
    const s = c.siege;
    if (c === game.town && contested(c) && !s.defend && !game.climb && !s.top25) {
      const nearest = nearest252(c, p);
      const cur = s.inner ? s.exterior : s.port;
      if (
        nearest !== cur &&
        dirDistance(p, nearest) + 2 < dirDistance(p, cur) &&
        (!s.inner || !inside252(c, p))
      ) {
        if (s.inner) arriveGate(c);
        else {
          s.port = nearest;
          s.arrows.length = 0;
          s.rock = -1;
          s.counter = null;
        }
      }
    }
    warn252(c, p, true);
    for (const f of game.forces) if (live(f) && (f.goal || f.wait252 === c)) warn252(c, f, f.blue);
    if (c === game.town && !contested(c)) {
      if (c.owned && game.armyHere) {
        for (const e of enemies) if (e.health > 0 && !e.escaped) warn252(c, e, false);
        if (game.general?.health > 0) warn252(c, game.general, false);
      } else if (!c.owned) for (const e of game.friendly) if (activeFriend(e)) warn252(c, e, true);
    }
    if (contested(c) && s.defend) s.port.hold = 0.35;
    if (c.owned) for (const e of ambushers14) if (e.shown && e.health > 0) warn252(c, e, false);
    for (const g of c.entries) {
      g.hold = max(0, g.hold - dt);
      const alert = !g.passed && g.hold > 0;
      if (alert && !g.alert && c === game.town && dirDistance(g, p) < 24) {
        note(136, 68, 0.38, 0.37);
        note(195, 89, 0.26, 0.29, 0.14);
      }
      g.alert = alert;
      const last = g.open;
      g.open = clamp(last + dt * (alert ? -1 / close252 : 1 / 1.04));
      if (last > 0 && !g.open && c === game.town && dirDistance(g, p) < 26) {
        note(94, 32, 0.54, 0.6);
        game.shake = max(game.shake, 0.071);
      }
    }
  }
}
function nearest252(c, o) {
  let best = c.entries[0],
    d = Infinity;
  for (const g of c.entries) {
    const r = (o.x - g.x) ** 2 + (o.z - g.z) ** 2;
    if (r < d) {
      best = g;
      d = r;
    }
  }
  return best;
}
function rush252(c, g, blue) {
  if (g.passed || blue === c.owned) return;
  g.passed = true;
  g.hold = 0;
  g.alert = false;
  const s = c.siege;
  if (contested(c) && !s.inner && !s.top25) {
    s.port = g;
    unseal(c, '搶門');
  }
  report(c.name + '・' + g.name + (blue ? '我軍搶門成功' : '敵軍突入'), blue ? 2 : -2);
  if (c === game.town) {
    msg(
      (blue ? '搶門成功　' : '敵軍突入　') + g.name + '開啟' + (s?.inner ? '，進攻內門' : ''),
      2.5,
    );
    note(292, 443, 0.46, 0.35);
    note(443, 666, 0.51, 0.3, 0.12);
  }
}
// Clamp only the wall normal, so holding a direction slides along masonry.
// Check the same aperture used by the visible hinges on every physics step.
function collide252(c, o, oldX, oldZ, radius, blue) {
  const x = o.x - c.x,
    z = o.z - c.z,
    extent = edge252 + lip252;
  if (abs(x) > extent + 0.8 || abs(z) > extent + 0.8) return;
  for (let axis = 0; axis < 2; axis++) {
    const u = axis ? 'z' : 'x',
      v = axis ? 'x' : 'z',
      a = o[u] - c[u],
      normal = Math.sign(a);
    const prev = ((axis ? oldZ : oldX) - c[u]) * normal - edge252;
    let d = abs(a) - edge252;
    if (abs(o[v] - c[v]) > extent - 0.001 || (abs(d) > lip252 && d * prev >= 0)) continue;
    const g = c.entries.find((g) => g['d' + u] === normal);
    if (g && abs(o[v] - c[v]) + radius < aperture252(g)) {
      if (prev >= 0 && d < 0 && (o === p || (!o.mode && o.health > 0))) rush252(c, g, blue);
      continue;
    }
    o[u] = c[u] + normal * (edge252 + (prev >= 0 ? lip252 : -lip252));
  }
}
function doorLabel252(g) {
  return g.passed
    ? '已突破'
    : g.alert
      ? g.open > 0
        ? '關閉中'
        : '已關閉'
      : g.open < 1
        ? '開啟中'
        : '開放';
}
function gateMap252(a, c, x, y) {
  if (c.post) return;
  a.save();
  a.translate(x, y);
  for (const g of c.entries) {
    a.save();
    a.rotate(-g.yaw);
    a.translate(0, game.mapOpen ? 22 : 21);
    a.fillStyle = '#20170f';
    a.fillRect(-10, -5, 20, 10);
    a.fillStyle = g.alert ? (g.open ? '#ffc14a' : '#ff4339') : '#8bffdd';
    if (g.open < 0.23) a.fillRect(-8, -2.8, 16, 5.6);
    else {
      const width = 9 - 5 * g.open;
      a.fillRect(-9, -3, width, 6);
      a.fillRect(9 - width, -3, width, 6);
    }
    a.restore();
  }
  a.restore();
}

function sideOf(c, o) {
  return nearest252(c, o);
}
function depth11(port, o) {
  return (o.x - port.x) * port.dx + (o.z - port.z) * port.dz;
}
function lateral11(port, o) {
  return (o.x - port.x) * port.dz - (o.z - port.z) * port.dx;
}
function contested(c) {
  return c?.siege?.closed && !!c.red;
}

export {
  aperture252,
  collide252,
  contested,
  depth11,
  doorLabel252,
  gateMap252,
  lateral11,
  resetWatch252,
  rush252,
  sideOf,
  warn252,
  watch252,
};

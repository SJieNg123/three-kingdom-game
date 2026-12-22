// A corps has one strategic position. In the player's sector its soldiers
// fight individually, elsewhere a half-second battle tick resolves losses.
import { clamp, dirDistance, max, min } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { BANNER, bout, chief23, enemies, knownRoad, opposite, supplyPower } from './index.js';

game.homeBase = undefined;
game.enemyBase = undefined;
game.forces = [];
game.blueArmy = [];
game.operations = [];
game.chronicle = [];
game.warClock = 0;
game.warStep = 0;
game.warEnd = '';
game.raidAlarm = false;
game.pin = null;
game.selected = -1;
game.aidKills = 0;
game.orders = 0;
let newsSerial = 0;
game.warVersion = -1;
game.friendly = [];
game.bluePower = 1;
game.redPower = 1;
game.redDrive = 1;
game.redDef = 1;
const camps = () => game.atlas.cities;
const live = (f) => f && f.men > 0 && f.spirit > 0 && !f.out;
const strength = (f) =>
  supplyPower(f) *
  (f.spirit > 80
    ? 1.25
    : f.spirit > 60
      ? 1.12
      : f.spirit > 40
        ? 1
        : f.spirit > 20
          ? 0.76
          : f.spirit > 0
            ? 0.46
            : 0);
const mood = (n) =>
  n > 80
    ? '士氣如虹'
    : n > 60
      ? '戰意高昂'
      : n > 40
        ? '平穩'
        : n > 20
          ? '士氣低落'
          : n > 0
            ? '軍心動搖'
            : '潰敗';
// A preview runs the same road search as the campaign, with one hypothetical
// ownership change. It never writes to a location, a corps, or the RNG.
game.network231 = null;
game.brief231 = false;
game.focus231 = null;
game.side231 = false;
game.dispatch231 = null;
function mapState231(flip = null) {
  const own = (c) => (c === flip ? !c.owned : c.owned);
  const linked = new Set();
  for (const root of [game.homeBase, game.enemyBase]) {
    const q = [root];
    linked.add(root);
    for (const c of q)
      for (const road of c.links) {
        const n = opposite(road, c);
        if (!linked.has(n) && own(n) === own(c)) {
          linked.add(n);
          q.push(n);
        }
      }
  }
  const grain = [false, false],
    sites = [];
  for (const c of camps()) {
    let n = {
      reach: [false, false],
      signal: [false, false],
      border: [0, 0],
      lost: [false, false],
      allies: 0,
    };
    for (const a of [c, ...c.links.map((r) => opposite(r, c))]) {
      if (!linked.has(a)) continue;
      const k = +own(a);
      n.reach[k] = true;
      if (a.post === 3) n.signal[k] = true;
      if (a !== c) {
        n.border[k]++;
        if (own(a) === own(c)) n.allies++;
        if (own(a) !== a.start231) n.lost[1 - k] = true;
      }
    }
    if (linked.has(c) && c.post === 1) grain[+own(c)] = true;
    sites[c.id] = n;
  }
  return { linked, grain, sites, own };
}
function risks231(f, net) {
  const k = +f.blue,
    c = f.at,
    n = c && net.sites[c.id];
  let road;
  if (n) road = net.own(c) === f.blue ? net.linked.has(c) : n.reach[k];
  else {
    const r = knownRoad(f);
    road = !!r && [r.a, r.b].some((a) => net.own(a) === f.blue && net.linked.has(a));
  }
  const fire = !f.blue && game.ops14?.cut > game.warClock;
  const stock = net.grain[k] && !fire;
  const lostSignal = n && !n.signal[k] && (c.seen231[k] || n.signal[1 - k]);
  const flanked = n && n.border[1 - k] >= 2 && n.lost[k];
  const flags = (!stock ? 1 : 0) | (!road ? 2 : 0) | (lostSignal ? 4 : 0) | (flanked ? 8 : 0);
  return {
    flags,
    food: stock && road,
    penalty: (!stock ? 14 : 0) + (!road ? 10 : 0) + (lostSignal ? 10 : 0) + (flanked ? 12 : 0),
    signal: n?.signal[k] || false,
  };
}
function causes231(flags) {
  return ['失糧', '孤立', '失烽', '夾擊'].filter((_, i) => flags & (1 << i)).join('、');
}
function title231(f) {
  return f.aux ? f.name + '守軍' : f.name + '軍';
}
function news231(title, text, side) {
  report(text, side);
  if (game.phase === 'play' && !game.roundEnd)
    game.dispatch231 = { title, text, until: game.warClock + 3 };
}
function shift231(f, amt) {
  if (!live(f)) return;
  const old = f.spirit;
  f.spirit = clamp(old + amt, 0, 100);
  if (f.spirit < 40 && old >= 40) {
    f.end13 = 0;
    if (!f.aux) news231('軍心動搖', title231(f) + '士氣低於 40，無法衝鋒', f.blue ? -1 : 1);
  }
}
function drain231(f, r, dt) {
  const old = f.risks231;
  f.risks231 = r.flags;
  if (!live(f)) return;
  if (old != null && old !== r.flags && !f.aux) {
    const added = r.flags & ~old;
    report(
      title231(f) + (added ? '受壓，' + causes231(added) : '解除' + causes231(old & ~r.flags)),
      !!added === f.blue ? -1 : 1,
    );
  }
  // Actual losses are booked once. Relief refunds only the outstanding
  // pressure debt, never the attrition already suffered from starvation.
  const amount = clamp(r.penalty - f.debt231, -dt * 1.35, dt * (0.56 + 0.025 * r.penalty));
  const next = clamp(f.spirit - amount, 0, 100);
  if (amount > 0) f.debt231 += f.spirit - next;
  else f.debt231 = max(0, f.debt231 + amount);
  changeSpirit(f, -amount);
}
function losses231(f, k) {
  if (!live(f) || f.lines231 >= 3) return;
  f.casualties231 += k;
  const lines = min(3, Math.floor(f.casualties231 / 25));
  if (lines <= f.lines231) return;
  const hit = lines - f.lines231;
  f.lines231 = lines;
  changeSpirit(f, -hit * 3);
  if (!f.aux && (f.at === game.town || lines === 3))
    report(title231(f) + '前隊受挫，士氣 −' + hit * 3, f.blue ? -1 : 1);
}
function fallen231(e) {
  const f = game.town?.red;
  if (!f || e.raider || e.loss231) return;
  e.loss231 = true;
  const flag = e.kind === BANNER;
  if (flag) {
    for (let u of enemies)
      if (u.health > 0 && dirDistance(u, e) <= 10) u.buff0 = u.buff1 = u.buff2 = 0;
  }
  if (!flag && !chief23(e)) return;
  // One morale award per flag/command slot per garrison. Returning to an
  // occupied site, or a replacement in the same slot, does not re-arm it.
  if (f.keys231.has(e.id) || f.keys231.size >= 4 || !live(f)) return;
  f.keys231.add(e.id);
  const amt = flag ? 4 : 3;
  changeSpirit(f, -amt);
  news231(
    flag ? '斬旗' : '破陣',
    game.town.name + (flag ? '軍旗倒下' : '精英隊長敗退') + '，守軍士氣 −' + amt,
    1,
  );
}
function shock231(c, blue) {
  const key = blue ? 'taken231' : 'lost231';
  if (c[key]) return;
  c[key] = true;
  for (let f of game.forces)
    if (live(f)) {
      if (blue) changeSpirit(f, f.blue ? (f.at === c ? 16 : 5) : -5);
      else if (f.blue) changeSpirit(f, -9);
    }
}
function moralePower231(f) {
  return !f
    ? 1
    : f.spirit > 80
      ? 1.25
      : f.spirit >= 60
        ? 1.09
        : f.spirit >= 40
          ? 1
          : f.spirit > 20
            ? 0.8
            : 0.63;
}
function guard231(f) {
  return !f
    ? 1
    : f.spirit > 80
      ? 1.24
      : f.spirit >= 60
        ? 1.11
        : f.spirit >= 40
          ? 1
          : f.spirit > 20
            ? 0.69
            : 0.44;
}
function replace231(f) {
  return f?.starving ? 4.2 : !f?.inSupply ? 2.45 : 1.36;
}
// Field support ends at the duel boundary. The commander keeps their
// difficulty-specific base attack, and receives one field modifier only.
function officerPower231(g) {
  const f = game.town?.red;
  if (bout || !f) return g.atk;
  return g.atk * moralePower231(f) * supplyPower(f);
}

const changeSpirit = shift231;
// Average morale of one side's armies still in the field, as the top bar shows it.
function averageSpirit(blue) {
  const g = game.forces.filter((f) => f.blue === blue && !f.out && !f.patrol);
  return g.length ? g.reduce((n, f) => n + f.spirit, 0) / g.length : 0;
}
function report(text, side = 0) {
  game.chronicle.unshift({ text, side, stamp: game.warClock, id: ++newsSerial });
  if (game.chronicle.length > 32) game.chronicle.pop();
  if (side === -2) {
    note(330, 165, 0.68, 0.46);
    note(330, 165, 0.7, 0.45, 0.35);
  } else if (side === 2) {
    note(392, 392, 0.46, 0.28);
    note(523, 523, 0.53, 0.28, 0.15);
  }
}

export {
  averageSpirit,
  camps,
  causes231,
  changeSpirit,
  drain231,
  fallen231,
  guard231,
  live,
  losses231,
  mapState231,
  moralePower231,
  news231,
  newsSerial,
  officerPower231,
  replace231,
  report,
  risks231,
  shock231,
  strength,
  title231,
};

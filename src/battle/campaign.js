import * as T from 'three';
import { atan2, clamp, dirDistance, lerp, max, min } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  activeBuff14,
  approach252,
  averageSpirit,
  camps,
  changeSpirit,
  connected,
  contested,
  createCorps,
  defend15,
  depth11,
  distantSiege,
  enemies,
  fell15,
  fieldPower13,
  flagColor,
  grouping13,
  joinCompany,
  knownRoad,
  land251,
  layouts,
  legs252,
  lip252,
  live,
  losses231,
  morale13,
  msg,
  multipliers,
  newSiege,
  onStation,
  openPath252,
  outward,
  p,
  patrolArrive,
  patrolTick,
  planTrip,
  report,
  roadRate,
  routOnDefeat,
  routing13,
  rush252,
  schemes24,
  serving24,
  shock231,
  sideOf,
  signal,
  spawn,
  strength,
  supplyGraph,
  supplyPower,
  supplyTick,
  tick15,
} from './index.js';

function armyPath(f, c) {
  return openPath252(f, c, f.blue, !!f.safe);
}
function sendTo(f, c, announce = true) {
  if (!live(f) || !c) return;
  if (c === f.at) {
    f.goal = null;
    f.route = [];
    return;
  }
  f.anchor13 = null;
  f.end13 = 0;
  f.next13 = 0;
  if (f.at === game.town) game.friendly = game.friendly.filter((s) => s.army !== f);
  f.wait252 = f.rushed252 = f.approachGate = null;
  f.route = armyPath(f, c);
  f.last = f.at?.node || f.last;
  f.goal = c;
  f.at = null;
  f.rest = 0;
  if (announce) report(f.name + '軍向' + c.name + '進軍', f.blue ? 1 : -1);
}
function deployRaid(op) {
  let { f, from, dest } = op;
  if (from.owned) {
    retire(f, '援路遭截斷');
    return;
  }
  if (!dest.owned) {
    dest = game.homeBase;
  }
  sendTo(f, dest, false);
  if (f.role === '奇襲' && dest === game.homeBase)
    f.route = legs252(f, layouts[game.level].raid, false);
  report(f.name + '軍突襲' + dest.name + '！', -2);
}
function retire(f, why) {
  if (!f || f.out) return;
  f.out = true;
  f.spirit = 0;
  f.goal = null;
  f.route = [];
  report(f.name + '軍' + why, f.blue ? -1 : 1);
  for (let a of game.forces)
    if (a !== f && live(a) && a.at && a.at === f.at) changeSpirit(a, f.blue === a.blue ? -7 : 6);
}
function takeLoss(f, n) {
  if (!live(f)) return;
  f.loss += n;
  let k = Math.floor(f.loss);
  if (!k) return;
  f.loss -= k;
  f.men = max(0, f.men - k);
  changeSpirit(f, (-k * 32) / f.max);
  losses231(f, k);
  if ((!f.men || !f.spirit) && f.blue) retire(f, '潰敗撤離');
  else if (f.blue && !f.alert && (f.men < 0.37 * f.max || f.spirit <= 25)) {
    f.alert = true;
    report(f.name + '軍苦戰，請支援' + (f.at?.name || '前線'), -1);
  }
}
function nextBlue(f) {
  if (serving24(f)) return;
  if (f.role === '守備' || f.hold || routing13(f) || grouping13(f)) return;
  if (f.order && f.order !== f.at) {
    sendTo(f, f.order);
    return;
  }
  if (f.at?.red) return;
  if (f.at === game.homeBase && game.raidAlarm) return;
  let target;
  if (game.raidAlarm && f.role === '右翼') target = game.homeBase;
  else if (f.role === '右翼' && !camps()[layouts[game.level].right].owned)
    target = camps()[layouts[game.level].right];
  else
    target = camps()
      .filter((c) => !c.owned)
      .sort((a, b) => {
        let score = (c) =>
          dirDistance(f, c) +
          (c.boss ? 185 : 0) +
          (connected(c, true) ? -40 : 0) +
          55 * game.blueArmy.filter((q) => q.goal === c || q.at === c).length;
        return score(a) - score(b);
      })[0];
  if (target && target !== f.at) sendTo(f, target);
}
function invade(c, f) {
  if (c.red) {
    // In a contested sector fresh troops reinforce the defending column.
    let a = c.red;
    a.men += f.men;
    a.max += f.men;
    c.required += f.men;
    changeSpirit(a, 9);
    f.out = true;
    f.merged = true;
    f.men = 0;
    report(f.name + '軍增援' + c.name, -1);
    return;
  }
  Object.assign(c, {
    red: f,
    leaders: [f.name],
    troops: [],
    ranks: [],
    officers: 1,
    duels: 0,
    fallen: 0,
    entry: 1.4,
    required: f.men,
    army: null,
    commander: null,
    duelWear: 0,
    assist: 0,
    low: 0,
    breach: 0,
  });
  f.at = c;
  f.goal = null;
  if (c === game.town) {
    if (game.pin === c) game.pin = null;
    game.route = [];
    game.goalTown = null;
    game.gate = false;
    game.armyHere = true;
    game.general = null;
    game.entryTime = 1.4;
    game.morale = 0;
    for (let e of enemies) {
      spawn(e, true);
      if (e.id >= f.men) Object.assign(e, { mode: 2, escaped: true, health: 0, clock: 2 });
    }
  }
  if (!c.post) {
    let port = f.approachGate || c.entries.find((a) => a.dz === -1) || c.entries[0];
    let s = newSiege(c, true, port);
    if (game.town === c) s.inside = depth11(port, p) < 0;
  }
  if (c.isHome) {
    game.raidAlarm = true;
    report('本陣遇襲！請即刻回援', -2);
    if (game.town !== c && (!game.pin || game.automatic)) {
      game.pin = c;
      planTrip(c);
    }
  } else report(c.name + '遭到反攻！', -2);
  if (game.gate || game.pin) planTrip(game.pin);
}
function march(f, dt) {
  if (f.stopUntil > game.warClock || !f.route.length) return;
  let speed =
    land251 *
    (f.blue ? 4.55 * (activeBuff14(1) ? 1.35 : 1) : 5.15) *
    (f.spirit > 60 ? 1.1 : f.spirit < 40 ? 0.78 : 1) *
    roadRate(knownRoad(f), f.blue) *
    (f.starving ? 0.8 : 1);
  let n = f.route[0],
    d = dirDistance(f, n),
    step = min(1, (dt * speed) / max(d, 0.00001));
  step = approach252(f, n, step);
  f.dir = atan2(f.x - n.x, f.z - n.z);
  f.x = lerp(f.x, n.x, step);
  f.z = lerp(f.z, n.z, step);
  if (step < 1) return;
  let fromNode = f.last;
  f.last = f.route.shift();
  if (f.wait252) Object.assign(f, outward(f.approachGate, 0, f.rushed252 ? -0.3 : lip252 + 0.1));
  let c = camps().find((a) => a.node === n);
  if (!c) return;
  if (f.patrol) {
    patrolArrive(f, c);
    return;
  }
  if (c !== f.goal && !f.blue && c.owned && c.post && !c.red && f.men > 82) {
    let split = createCorps(c.name, false, c, 46, f.spirit, '突擊');
    split.aux = true;
    f.men -= 46;
    invade(c, split);
    c.officers = 0;
    f.stopUntil = game.warClock + 3;
    return;
  }
  if (c !== f.goal && !(f.blue ? c.red : c.owned)) return;
  f.at = c;
  f.goal = null;
  f.route = [];
  f.rest = 3;
  if (!f.blue) {
    if (!c.post && fromNode) f.approachGate = sideOf(c, fromNode);
    invade(c, f);
    if (f.rushed252 && c.red === f) rush252(c, f.rushed252, false);
    return;
  }
  if (f.order === c) {
    f.order = null;
    f.safe = null;
    f.hold = c.owned || f.post === c;
  }
  let allies = onStation(c);
  const aid = !f.aided231.has(c);
  if (aid) {
    f.aided231.add(c);
    for (let a of allies) changeSpirit(a, 7);
    if (c.red) changeSpirit(c.red, -4);
  }
  report(f.name + '軍抵達' + c.name + (aid ? '，士氣上升' : ''), 1);
  if (c === game.town) {
    joinCompany(f);
    if (!game.gate) msg(f.name + '軍參戰', 2);
  }
}
function warFinish(win, reason) {
  if (game.roundEnd) return;
  game.victory = win;
  game.warEnd = reason;
  game.roundEnd = win ? 3.6 : 2.3;
  report(reason, win ? 2 : -2);
  msg(reason, 3);
}
function conquered(c) {
  let f = c.red;
  if (!f) return;
  let defend = c.owned;
  f.out = true;
  f.men = 0;
  f.spirit = 0;
  c.red = null;
  c.army = c.commander = null;
  c.breach = 0;
  flagColor(c, true);
  supplyGraph();
  defend15(c, defend);
  if (c.post && !defend) game.postsTaken++;
  if (game.pin === c) game.pin = null;
  if (c.isHome) game.raidAlarm = false;
  if (!defend) shock231(c, true);
  else if (!c.defended231) {
    c.defended231 = true;
    for (let a of onStation(c)) changeSpirit(a, 8);
  }
  report(c.name + (defend ? '守備成功' : '已由我軍攻占'), 2);
  for (let a of onStation(c)) {
    a.rest = 4;
    a.end13 = 0;
    a.next13 = 0;
  }
  if (c.boss) warFinish(true, '敵方本陣陷落');
  if (!game.roundEnd && (game.gate || game.goalTown === c)) {
    if (game.gate || game.pin) planTrip(game.pin);
    else {
      game.route = [];
      game.goalTown = null;
    }
  }
}
function loseFort(c) {
  if (c.isHome) {
    c.breach = 100;
    game.raidAlarm = false;
    flagColor(c, false);
    warFinish(false, '我方本陣失守');
    return;
  }
  fell15(c);
  flagColor(c, false);
  supplyGraph();
  report(c.name + '失守，敵軍重新駐防', -2);
  c.breach = 0;
  shock231(c, false);
  if (game.gate || game.pin) planTrip(game.pin);
}
function dealFallen(c, n) {
  if (!c.red) return;
  c.fallen = min(c.required, c.fallen + n);
  c.red.men = max(0, c.required - c.fallen);
  changeSpirit(c.red, (-n * 27) / c.required);
  losses231(c.red, n);
  if (c.red.spirit <= 0 && c.fallen < c.required) {
    c.fallen = c.required;
    c.red.men = 0;
    report(c.name + '守兵潰散', 1);
  }
}
// Troops that leave the stronghold count against what it still needs, not as kills.
function routed(c, n) {
  if (!c.red || n <= 0) return;
  c.required = max(c.fallen, c.required - n);
  c.red.men = max(0, c.required - c.fallen);
}
function officerLost(c, name) {
  const troops = c.troops?.[c.duels] || 0;
  c.duels++;
  c.duelWear = 0;
  c.low = 30;
  changeSpirit(c.red, -17);
  for (let a of onStation(c)) changeSpirit(a, 12);
  if (c.duels < c.officers) c.red.name = c.leaders[c.duels];
  else c.red.disarmed = true;
  if (!troops || !c.red) {
    report(name + '敗退，敵軍士氣下降', 1);
    return;
  }
  // Part of the officer's own troops leave; more stay while the enemy's morale is high.
  const r = routOnDefeat(troops, c.required - c.fallen, c.required, averageSpirit(false), rand);
  let leaving = min(r.leaving, max(0, c.required - c.fallen));
  if (c === game.town && !game.gate) {
    const here = enemies.filter((e) => e.health > 0 && !e.escaped && !e.flee),
      share = leaving / max(1, c.required - c.fallen),
      running = min(leaving, Math.round(here.length * share));
    for (let i = 0; i < running; i++) {
      const e = here.splice(Math.floor(rand(0, here.length)), 1)[0];
      e.flee = true;
      e.charge = e.guard = e.raising = e.rockCharge = 0;
    }
    // Soldiers seen running away leave the count when they get out.
    leaving -= running;
  }
  routed(c, leaving);
  report(
    name + '敗退，部下' + r.leaving + '人撤走' + (r.staying ? '，' + r.staying + '人留守' : ''),
    1,
  );
}
function sector(c, dt) {
  let enemy = c.red;
  if (!enemy) return;
  if (contested(c)) {
    if (c !== game.town) distantSiege(c, dt);
    return;
  }
  if (!enemy.spirit && c.fallen >= c.required && c.duels >= c.officers && c !== game.town) {
    conquered(c);
    return;
  }
  let blues = onStation(c),
    here = c === game.town;
  if (!here) c.low = max(0, c.low - dt);
  let factor = strength(enemy) * signal(c, false) * (c.low > 0 ? 0.75 : 1);
  if (c.owned) {
    // A siege advances faster when the garrison has been routed.
    let delta =
      (blues.length ? max(0.17, 1.03 - 0.39 * blues.length) : 1.78) *
      [0.83, 1, 1.16][game.difficulty];
    delta *= 0.24 + (0.76 * enemy.men) / enemy.max;
    if (here) delta *= 0.32;
    delta *= clamp(1 - c.watch.men * 0.006 - (c.watch.tower ? 0.21 : 0), 0.3, 1);
    c.breach = min(100, c.breach + dt * delta * (c.post ? 2 : 1) * supplyPower(enemy));
    if (c.breach >= 100) {
      loseFort(c);
      return;
    }
  }
  if (here || !blues.length) return;
  let power =
    signal(c, true) *
    blues.reduce(
      (v, f) => v + strength(f) * fieldPower13(f, enemy) * (0.36 + (0.64 * f.men) / f.max),
      0,
    );
  let retaliation =
    (2.21 * max(0.22, factor) * (0.35 + (0.65 * enemy.men) / enemy.max) +
      (c.duels < c.officers ? 0.92 : 0)) *
    multipliers[game.difficulty];
  for (let f of blues)
    takeLoss(
      f,
      (dt * retaliation * fieldPower13(enemy, f) * (f.form === 1 ? 0.73 : 1)) / blues.length,
    );
  c.assist += (dt * power * 2.32) / (multipliers[game.difficulty] * (enemy.spirit > 80 ? 1.25 : 1));
  let losses = min(Math.floor(c.assist), max(0, c.required - c.fallen));
  if (losses) {
    c.assist -= losses;
    dealFallen(c, losses);
    game.aidKills += losses;
    c.army = null;
  }
  if (c.duels < c.officers && !c.boss) {
    c.duelWear += (dt * power) / (51 * multipliers[game.difficulty]);
    if (c.commander?.health > 0) c.commander.health = max(0, c.commander.maxHP * (1 - c.duelWear));
    if (c.duelWear >= 1) {
      game.aidKills++;
      officerLost(c, enemy.name);
      c.commander = null;
      c.entry = 1.6;
    }
  }
  if (c.fallen >= c.required && c.duels >= c.officers) conquered(c);
}
function campaignStep(dt) {
  if (game.roundEnd) return;
  game.warClock += dt;
  game.warStep += dt;
  if (game.warStep < 0.5) return;
  game.warStep -= 0.5;
  supplyTick(0.5);
  tick15();
  for (let f of game.forces) morale13(f);
  for (let op of game.operations)
    if (!op.started && game.warClock >= op.at) {
      op.started = true;
      deployRaid(op);
    }
  for (let f of game.forces) {
    if (f.out) continue;
    if (!f.spirit) {
      if (f.blue || f.goal) {
        retire(f, '潰敗撤離');
        continue;
      }
      if (f.at?.red === f && f.men) dealFallen(f.at, 0);
    }
    if (routing13(f) || grouping13(f)) continue;
    if (f.goal) march(f, 0.5);
    else if (f.blue) {
      f.rest -= 0.5;
      if (f.rest <= 0) nextBlue(f);
    }
  }
  schemes24();
  patrolTick(0.5);
  // When columns meet on a road they clash, lose troops and break through.
  for (let a of game.blueArmy)
    if (a.goal && live(a)) {
      for (let op of game.operations) {
        let b = op.f;
        if (!b.goal || !live(b) || dirDistance(a, b) > 7 * land251 || op.met?.has(a)) continue;
        (op.met ??= new Set()).add(a);
        report(a.name + '軍在途中截擊' + b.name + '軍', 1);
        let lossA = 24 * strength(b) * multipliers[game.difficulty] * fieldPower13(b, a),
          lossB = 33 * strength(a) * fieldPower13(a, b);
        takeLoss(a, lossA);
        takeLoss(b, lossB);
        if (!b.men || !b.spirit) retire(b, '突圍失敗');
        a.stopUntil = game.warClock + 2.5;
        b.stopUntil = game.warClock + 5;
      }
    }
  for (let c of camps()) {
    sector(c, 0.5);
    if (game.roundEnd) return;
  }
  if (game.town) game.town.low = game.morale;
  if (!game.roundEnd && game.gate && (!game.goalTown || (!game.goalTown.red && !game.pin)))
    planTrip(game.pin);
}

const SQUAD = 14,
  FRIENDS = SQUAD * 4;
const friendsPool = Array.from({ length: FRIENDS }, (_, i) => ({ id: i, slot: i % SQUAD }));
const allyBlue = new T.Color(0.66, 1.88, 3.83),
  allySteel = new T.Color(1.8, 2.57, 4.38);

export {
  FRIENDS,
  SQUAD,
  allyBlue,
  allySteel,
  armyPath,
  campaignStep,
  conquered,
  dealFallen,
  friendsPool,
  march,
  officerLost,
  routed,
  retire,
  sendTo,
  takeLoss,
  warFinish,
};

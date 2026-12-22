import { $ } from '../render/kit.js';
import { abs, clamp, dirDistance, max, min } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  NAMED_PAIRS,
  NPC_NAMES,
  OFFICER_TROOPS,
  allied22,
  camps,
  changeSpirit,
  city252,
  createCorps,
  drain231,
  emit,
  flagColor,
  layouts,
  legs252,
  live,
  mapState231,
  news231,
  p,
  paintMap,
  patrolSetup,
  planGarrison,
  planTrip,
  postNames,
  report,
  reset24,
  risks231,
  sendTo,
  showOrders,
  trackAt,
  warriorNames,
} from './index.js';

function warSetup() {
  reset24();
  game.nCharge13 = game.nRally13 = game.nRout13 = 0;
  game.high13 = false;
  game.lift13 = 0;
  logisticsReset();
  game.brief231 = game.side231 = false;
  game.focus231 = game.dispatch231 = null;
  game.homeBase = camps().at(-1);
  game.enemyBase = camps().at(-2);
  game.forces = [];
  game.blueArmy = [];
  game.operations = [];
  game.chronicle = [];
  game.friendly = [];
  game.warClock = game.warStep = game.aidKills = game.orders = 0;
  game.warEnd = '';
  game.pin = null;
  game.raidAlarm = false;
  game.selected = -1;
  game.warVersion = -1;
  game.bluePower = game.redPower = game.redDrive = game.redDef = 1;
  const npcNames = NPC_NAMES.slice(),
    pairs = NAMED_PAIRS.map((q) => (rand() < 0.5 ? q.slice().reverse() : q.slice()));
  for (let i = npcNames.length - 1; i > 0; i--) {
    const j = Math.floor(rand(0, i + 1));
    [npcNames[i], npcNames[j]] = [npcNames[j], npcNames[i]];
  }
  for (let c of camps()) {
    c.seen231 = [false, false];
    c.start231 = c === game.homeBase || !!c.friendlyStart;
    c.taken231 = c.lost231 = false;
    c.defended231 = false;
    c.isHome = c === game.homeBase;
    c.boss = c === game.enemyBase;
    c.red = null;
    c.low = 0;
    c.repair = 0;
    c.breach = 0;
    c.duelWear = 0;
    c.assist = 0;
    c.leaders = [];
    c.troops = [];
    c.ranks = [];
    if (c.isHome || c.friendlyStart) {
      flagColor(c, true);
      if (c.isHome) c.officers = 1;
      continue;
    }
    const plan = planGarrison(
      {
        post: c.post,
        size: c.size,
        named: c.post || c.boss ? [] : pairs.shift() || [],
        boss: c.boss ? warriorNames[c.champion] : null,
      },
      rand,
      npcNames,
    );
    if (c.boss) {
      // The headquarters keeps the next pair of named officers as guards.
      const guards = pairs.shift() || [];
      for (const o of plan.officers)
        if (o.rank === 'npc' && guards.length) {
          o.rank = 'named';
          o.name = guards.shift();
          plan.required += OFFICER_TROOPS.named - o.troops;
          o.troops = OFFICER_TROOPS.named;
        }
    }
    c.required = plan.required;
    c.officers = plan.officers.length;
    c.leaders = plan.officers.map((o) => o.name);
    c.troops = plan.officers.map((o) => o.troops);
    c.ranks = plan.officers.map((o) => o.rank);
    if (c.post) {
      c.red = createCorps(c.leaders[0] || c.name, false, c, c.required, 57, '駐軍');
      c.red.aux = true;
      continue;
    }
    c.red = createCorps(c.leaders[0], false, c, c.required, c.boss ? 78 : 55 + 3 * c.id, '守城');
  }
  supplyGraph();
  createCorps(allied22(0), true, camps()[0], 268, 74, '先鋒');
  let wing = createCorps(allied22(1), true, game.homeBase, 245, 67, '左翼');
  let reserve = createCorps(allied22(2), true, game.homeBase, 212, 62, '右翼');
  createCorps('陳到', true, game.homeBase, 180, 64, '守備');
  sendTo(wing, camps()[1], false);
  // The flank follows a separate road instead of converging on the vanguard.
  wing.route = legs252(wing, layouts[game.level].left, true);
  reserve.rest = 8;
  let raider = createCorps('張遼', false, camps()[1], 224, 76, '奇襲');
  let vanguard = createCorps('夏侯惇', false, game.enemyBase, 206, 72, '反攻');
  game.operations.push(
    { f: raider, at: 13, from: camps()[1], dest: game.homeBase },
    { f: vanguard, at: 64, from: game.enemyBase, dest: camps()[0] },
  );
  report(allied22(0) + '軍出擊，進攻' + camps()[0].name, 1);
  report(allied22(1) + '軍開拔，向' + camps()[1].name + '進軍', 1);
  patrolSetup();
  supplyTick(0);
  $('dispatch').hidden = true;
  $('battleLog').replaceChildren();
}
function onStation(c) {
  return game.blueArmy.filter((f) => live(f) && f.at === c);
}
// Supply may travel through any continuous chain of friendly locations.
// An attacking army may draw supplies one road beyond the frontier,
// but it cannot pass supplies through an enemy position.
let supplyMode = true,
  secureRoute = false,
  playerRoad = null,
  playerPace = 1,
  trailTime = 0;
game.postsTaken = 0;
let beaconAtk = 1;
const SACK = 30;
function supplyGraph() {
  game.network231 = mapState231();
  for (let c of camps()) {
    const n = game.network231.sites[c.id];
    c.linked = game.network231.linked.has(c);
    c.support = n.signal;
    c.reach = n.reach;
    c.roadCount = n.allies;
    c.rideBonus = [false, false];
    if (c.post === 2 && c.linked) c.rideBonus[+c.owned] = true;
    for (let k = 0; k < 2; k++) if (n.signal[k]) c.seen231[k] = true;
  }
  for (let r of game.atlas.links) {
    r.network = r.a.owned === r.b.owned && r.a.linked && r.b.linked ? (r.a.owned ? 1 : -1) : 0;
    r.relay = [r.a, r.b].find((c) => c.post === 2 && c.linked);
  }
}
function connected(c, blue) {
  return c?.owned === blue ? c.linked : c?.reach?.[+blue] || false;
}
function roadRate(r, blue) {
  if (!r) return 1;
  return r.rate * (r.relay?.owned === blue ? 1.25 : 1);
}
function legCost(from, to, blue, goal, safe) {
  let r = from.links.get(to),
    cost = dirDistance(from, to) / roadRate(r, blue);
  if (safe) {
    let node = to.site;
    if (node && node !== goal && node.owned !== blue) cost += 220;
    if (r.network !== (blue ? 1 : -1)) cost *= 1.62;
  }
  return cost;
}
function knownRoad(f) {
  return trackAt(f);
}
function supplyCheck(f) {
  if (f.at) return connected(f.at, f.blue);
  let r = knownRoad(f);
  return !!r && [r.a, r.b].some((c) => c.owned === f.blue && c.linked);
}
function supplyTick(dt) {
  supplyGraph();
  for (let f of game.forces) {
    if (f.out) continue;
    let risk = risks231(f, game.network231);
    drain231(f, risk, dt);
    let ok = risk.food,
      camp = f.at,
      granary = ok && camp?.post === 1 && camp.owned === f.blue;
    let was = f.starving;
    f.inSupply = ok;
    f.food = clamp((f.food ?? SACK) + dt * (ok ? (granary ? 8 : 3) : -1), 0, SACK);
    f.starving = f.food <= 0;
    if (f.starving) changeSpirit(f, -dt * 0.32);
    if (f.starving !== was && was != null && !f.aux) {
      news231(
        f.starving ? '斷糧' : '援糧',
        f.name + '軍' + (f.starving ? '糧盡，補兵延遲' : '補給恢復'),
        f.starving === f.blue ? -1 : 1,
      );
    }
    if (granary && f.blue && !camp.red && f.men < f.max) {
      f.recruits = (f.recruits || 0) + dt;
      if (f.recruits >= 3) {
        f.recruits -= 3;
        f.men++;
        changeSpirit(f, 0.5);
      }
    }
  }
}
function supplyPower(f) {
  return f?.starving ? 0.7 : 1;
}
function signal(c, blue) {
  return c?.support?.[+blue] ? 1.15 : 1;
}
function logisticsReset() {
  supplyMode = true;
  secureRoute = false;
  game.postsTaken = 0;
  playerRoad = null;
  playerPace = beaconAtk = 1;
  trailTime = 0;
  for (let c of camps()) {
    c.linked = false;
    c.roadCount = 0;
  }
}
function traveler(dt) {
  playerRoad =
    game.town && max(abs(p.x - game.town.x), abs(p.z - game.town.z)) < 23 * city252
      ? null
      : trackAt(p);
  playerPace = roadRate(playerRoad, true);
  if (playerPace < 1 && game.town?.entries?.some((g) => dirDistance(g, p) < 24)) playerPace = 1;
  beaconAtk = signal(game.town, true);
  if (
    game.town?.post === 1 &&
    game.town.owned &&
    game.town.linked &&
    !game.town.red &&
    !playerRoad &&
    game.hp > 0 &&
    game.hp < 100 &&
    !game.roundEnd
  ) {
    game.hp = min(100, game.hp + dt * 2);
    if ((trailTime -= dt) <= 0) {
      trailTime = 0.16;
      emit(
        0,
        p.x + rand(-0.65, 0.65),
        0.13,
        p.z + rand(-0.65, 0.65),
        0,
        4,
        0,
        0.38,
        0.047,
        '#73ffd4',
      );
    }
  }
}
function logisticsHUD() {
  let info = $('travel10'),
    type = game.town?.post || 0;
  let label = '';
  if (playerRoad) {
    let percent = Math.round((playerPace - 1) * 100);
    label =
      playerRoad.label +
      (percent ? '　移速 ' + (percent > 0 ? '+' : '') + percent + '%' : '') +
      (playerRoad.relay?.owned ? '　驛站加速' : '');
  } else if (game.town) {
    if (type)
      label =
        postNames[type] +
        '　' +
        (game.town.owned
          ? game.town.linked
            ? ['', '休整回血', '行軍加速', '烽火支援'][type]
            : '補給中斷'
          : game.town.red?.starving
            ? '守兵斷糧'
            : '殲滅守兵');
    else if (game.town.red?.starving) label = '敵軍斷糧　戰力 −30%';
    else if (!game.town.linked) label = (game.town.owned ? '我軍' : '敵軍') + '補給中斷';
    if (beaconAtk > 1) label += (label ? '　' : '') + '烽火　攻擊 +15%';
    if (game.town.red && signal(game.town, false) > 1)
      label += (label ? '　' : '') + '敵軍烽火　攻擊 +15%';
  }
  info.hidden = !label;
  info.textContent = label;
}
function supplyText(f) {
  if (f.out) return '';
  let text = f.starving
    ? '斷糧'
    : !f.inSupply
      ? '存糧 ' + Math.ceil(f.food) + '秒'
      : f.food < SACK
        ? '補糧中'
        : '糧足';
  return '<span class="food ' + (!f.inSupply ? 'dry' : '') + '">' + text + '</span>';
}
function refresh10() {
  $('route10').textContent = secureRoute ? '行軍・避敵' : '行軍・速達';
  $('mode10').textContent = supplyMode ? '顯示地形' : '顯示補給';
  $('route10').setAttribute('aria-pressed', secureRoute);
  $('legend10').innerHTML = supplyMode
    ? '<b>補給線</b>　<span class="blue10">━ 我軍</span>　<span class="red10">━ 敵軍</span>　┄ 爭奪　<span class="warn10">× 孤立</span>'
    : '<b>行軍速度</b>　<span style="color:#efc04a">官道 +20%</span>　' +
      (game.level === 1
        ? '<span style="color:#86bdcb">棧橋 −20%</span>'
        : '<span style="color:#8fda86">林徑 −15%</span>　山隘 −25%');
  let b = camps().filter((c) => c.post && c.owned);
  $('posts10').textContent =
    '據點 ' +
    b.length +
    ' / ' +
    camps().filter((c) => c.post).length +
    '　通糧 ' +
    b.filter((c) => c.linked).length +
    '　孤立 ' +
    b.filter((c) => !c.linked).length;
}
$('mode10').onclick = () => {
  supplyMode = !supplyMode;
  refresh10();
  paintMap();
};
$('route10').onclick = () => {
  secureRoute = !secureRoute;
  if (game.pin || game.gate) planTrip(game.pin || game.goalTown);
  showOrders(secureRoute ? '優先選擇補給線附近的城門，避開敵軍' : '沿原野抄近路，繞過城牆');
};

export {
  SACK,
  beaconAtk,
  connected,
  knownRoad,
  logisticsHUD,
  onStation,
  playerPace,
  refresh10,
  roadRate,
  secureRoute,
  signal,
  supplyGraph,
  supplyMode,
  supplyPower,
  supplyText,
  supplyTick,
  traveler,
  warSetup,
};

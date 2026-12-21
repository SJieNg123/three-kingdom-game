import { $ } from '../render/kit.js';
import { abs, atan2, cos, max, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  COUNT,
  arriveGate,
  bout,
  buildField,
  cancel23,
  captainModels,
  clearSupport,
  columns252,
  conquered,
  contested,
  enemies,
  guard15,
  init15,
  items,
  land251,
  leafBatch,
  missiles,
  msg,
  obstacles,
  onWall25,
  p,
  paintMap,
  planTrip,
  post21,
  propsRoot,
  reset14,
  resetSieges,
  resetWatch252,
  spawn,
  syncFriends,
  targetRing,
  warSetup,
} from './index.js';

function flagColor(c, owned) {
  if (c.owned !== owned) resetWatch252(c);
  c.owned = owned;
  for (let f of c.banners)
    f.material.map = owned
      ? game.scholar
        ? game.zhuCloth
        : game.guan
          ? game.guanCloth
          : game.blueCloth
      : game.redCloth;
}
function moveScenery(c) {
  propsRoot.position.set(c.x, 0, c.z);
  for (let o of propsRoot.children) if (o.name === 'maples') o.visible = !c.post;
  for (let i = 0; i < obstacles.length; i++)
    Object.assign(obstacles[i], {
      x: c.x + game.localObstacles[i].x,
      z: c.z + game.localObstacles[i].z,
    });
  leafBatch.scale.set(land251, 1, land251);
  leafBatch.position.copy(propsRoot.position);
}
function changeTown(c) {
  if (c === game.town) return;
  if (onWall25()) {
    game.town.siege.top25 = false;
    game.climbY = 0;
    game.climb = null;
  }
  if (game.town) {
    game.town.low = game.morale;
    game.town.commander = game.general;
    game.town.entry = game.entryTime;
    if (game.general?.health > 0) game.town.duelWear = 1 - game.general.health / game.general.maxHP;
    for (let e of enemies) if (e.stage23) cancel23(e);
    game.town.army = enemies.map((e) => ({ ...e }));
  }
  for (let a of missiles) a.active = false;
  for (let m of captainModels) m.root.visible = false;
  targetRing.visible = false;
  if (guard15) guard15.shot.length = 0;
  game.town = c;
  game.gate = !c || !c.red;
  game.armyHere = !!c && !game.gate;
  game.morale = c?.low || 0;
  if (game.pin === c) game.pin = null;
  game.general = c && !game.gate ? c.commander : null;
  game.entryTime = c?.entry ?? 1.6;
  clearSupport();
  for (let q of items) {
    if (q.live && q.id !== 3) {
      q.live = q.root.visible = false;
      q.label.hidden = true;
    }
  }
  if (c) {
    moveScenery(c);
    if (!game.gate) {
      if (c.army) for (let i = 0; i < COUNT; i++) Object.assign(enemies[i], c.army[i]);
      else
        for (let e of enemies) {
          spawn(e, true);
          if (e.id >= c.red.men) Object.assign(e, { mode: 2, escaped: true, health: 0, clock: 2 });
        }
      msg(
        c.name +
          (c.owned ? '　迎擊敵軍' : c.boss ? '　敵方本陣' : c.post ? '　殲滅守兵' : '　奪取城池'),
        1.8,
      );
      game.route = [];
      game.goalTown = null;
    } else planTrip(game.pin);
  } else planTrip(game.pin || game.goalTown);
  if (game.pin) planTrip(game.pin);
  syncFriends();
  arriveGate(c);
  paintMap();
}
function updateZone() {
  if (game.cutTime > 0 || game.roundEnd) return;
  if (
    game.town &&
    max(abs(p.x - game.town.x), abs(p.z - game.town.z)) < (game.town.post ? 36 : 49) * land251
  )
    return;
  let c =
    game.atlas.cities.find(
      (c) => max(abs(p.x - c.x), abs(p.z - c.z)) < (c.post ? 33.8 : 47.8) * land251,
    ) || null;
  if (c !== game.town) changeTown(c);
}
function startField() {
  buildField();
  columns252.length = 0;
  game.tripClock = 0;
  game.mapOpen = false;
  $('mapWrap').classList.remove('large');
  $('mapHint').textContent = 'Tab　戰場圖';
  for (let c of game.atlas.cities) {
    flagColor(c, false);
    let last = c.id === game.atlas.cities.length - 2;
    Object.assign(c, {
      champion: last ? Math.floor(rand(0, 3)) : null,
      required: c.post ? Math.floor(rand(32, 55)) : Math.floor(rand(200, 301)),
      officers: c.post ? 0 : last ? 1 : Math.floor(rand(1, 3)),
      fallen: 0,
      duels: 0,
      entry: 1.6,
      commander: null,
      army: null,
    });
  }
  game.town = null;
  game.goalTown = null;
  game.route = [];
  game.haste = game.retreatTime = 0;
  game.mapAge = 0;
  game.pathIndex = 0;
  game.ops14 = null;
  warSetup();
  init15();
  resetSieges();
  reset14();
  changeTown(game.atlas.cities[0]);
  post21();
}
function capture() {
  if (
    bout ||
    !game.town ||
    !game.town.red ||
    contested(game.town) ||
    game.roundEnd ||
    game.town.fallen < game.town.required ||
    game.town.duels < game.town.officers
  )
    return;
  game.gate = true;
  game.retreatTime = 5.1;
  game.haste = 30;
  game.energy = 100;
  conquered(game.town);
  for (let e of enemies) {
    e.charge = e.guard = e.raising = e.rockCharge = 0;
    let a = atan2(e.z - game.town.z, e.x - game.town.x);
    e.escapeX = cos(a);
    e.escapeZ = sin(a);
  }
  clearSupport();
  for (let m of missiles) m.active = false;
  for (let i = 0; i < 4; i++)
    note([246, 294, 370, 494][i], [246, 294, 370, 494][i], 1.18, 0.23, 0.13 * i, 0, 'triangle');
  if (!game.roundEnd) msg(game.town.name + (game.town.isHome ? '　守備成功' : '　占領成功'), 3);
  paintMap();
}
function areaTick(dt) {
  if (!game.town || game.roundEnd) return;
  if (game.gate) {
    game.retreatTime = max(0, game.retreatTime - dt);
    if (game.retreatTime === 0) game.armyHere = false;
    return;
  }
  if (
    game.general &&
    game.general.health <= 0 &&
    game.cutTime <= 0 &&
    game.town.duels < game.town.officers
  ) {
    game.general = null;
    for (let m of captainModels) m.root.visible = false;
    game.entryTime = 1.5;
  }
  capture();
}

export { areaTick, capture, changeTown, flagColor, startField, updateZone };

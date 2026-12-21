function flagColor(c, owned) {
  if (c.owned !== owned) resetWatch252(c);
  c.owned = owned;
  for (let f of c.banners)
    f.material.map = owned ? (scholar ? zhuCloth : guan ? guanCloth : blueCloth) : redCloth;
}
function moveScenery(c) {
  propsRoot.position.set(c.x, 0, c.z);
  for (let o of propsRoot.children) if (o.name === 'maples') o.visible = !c.post;
  for (let i = 0; i < obstacles.length; i++)
    Object.assign(obstacles[i], { x: c.x + localObstacles[i].x, z: c.z + localObstacles[i].z });
  leafBatch.scale.set(land251, 1, land251);
  leafBatch.position.copy(propsRoot.position);
}
function changeTown(c) {
  if (c === town) return;
  if (onWall25()) {
    town.siege.top25 = false;
    climbY = 0;
    climb = null;
  }
  if (town) {
    town.low = morale;
    town.commander = general;
    town.entry = entryTime;
    if (general?.health > 0) town.duelWear = 1 - general.health / general.maxHP;
    for (let e of enemies) if (e.stage23) cancel23(e);
    town.army = enemies.map((e) => ({ ...e }));
  }
  for (let a of missiles) a.active = false;
  for (let m of captainModels) m.root.visible = false;
  targetRing.visible = false;
  if (guard15) guard15.shot.length = 0;
  town = c;
  gate = !c || !c.red;
  armyHere = !!c && !gate;
  morale = c?.low || 0;
  if (pin === c) pin = null;
  general = c && !gate ? c.commander : null;
  entryTime = c?.entry ?? 1.6;
  clearSupport();
  for (let q of items) {
    if (q.live && q.id !== 3) {
      q.live = q.root.visible = false;
      q.label.hidden = true;
    }
  }
  if (c) {
    moveScenery(c);
    if (!gate) {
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
      route = [];
      goalTown = null;
    } else planTrip(pin);
  } else planTrip(pin || goalTown);
  if (pin) planTrip(pin);
  syncFriends();
  arriveGate(c);
  paintMap();
}
function updateZone() {
  if (cutTime > 0 || roundEnd) return;
  if (town && max(abs(p.x - town.x), abs(p.z - town.z)) < (town.post ? 36 : 49) * land251) return;
  let c =
    atlas.cities.find(
      (c) => max(abs(p.x - c.x), abs(p.z - c.z)) < (c.post ? 33.8 : 47.8) * land251,
    ) || null;
  if (c !== town) changeTown(c);
}
function startField() {
  buildField();
  columns252.length = 0;
  tripClock = 0;
  mapOpen = false;
  $('mapWrap').classList.remove('large');
  $('mapHint').textContent = 'Tab　戰場圖';
  for (let c of atlas.cities) {
    flagColor(c, false);
    let last = c.id === atlas.cities.length - 2;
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
  town = null;
  goalTown = null;
  route = [];
  haste = retreatTime = 0;
  mapAge = 0;
  pathIndex = 0;
  ops14 = null;
  warSetup();
  init15();
  resetSieges();
  reset14();
  changeTown(atlas.cities[0]);
  post21();
}
function capture() {
  if (
    bout ||
    !town ||
    !town.red ||
    contested(town) ||
    roundEnd ||
    town.fallen < town.required ||
    town.duels < town.officers
  )
    return;
  gate = true;
  retreatTime = 5.1;
  haste = 30;
  energy = 100;
  conquered(town);
  for (let e of enemies) {
    e.charge = e.guard = e.raising = e.rockCharge = 0;
    let a = atan2(e.z - town.z, e.x - town.x);
    e.escapeX = cos(a);
    e.escapeZ = sin(a);
  }
  clearSupport();
  for (let m of missiles) m.active = false;
  for (let i = 0; i < 4; i++)
    note([246, 294, 370, 494][i], [246, 294, 370, 494][i], 1.18, 0.23, 0.13 * i, 0, 'triangle');
  if (!roundEnd) msg(town.name + (town.isHome ? '　守備成功' : '　占領成功'), 3);
  paintMap();
}
function areaTick(dt) {
  if (!town || roundEnd) return;
  if (gate) {
    retreatTime = max(0, retreatTime - dt);
    if (retreatTime === 0) armyHere = false;
    return;
  }
  if (general && general.health <= 0 && cutTime <= 0 && town.duels < town.officers) {
    general = null;
    for (let m of captainModels) m.root.visible = false;
    entryTime = 1.5;
  }
  capture();
}

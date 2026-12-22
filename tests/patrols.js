import { game } from '../src/state/game.js';
import { dirDistance } from '../src/core/math.js';
import {
  averageSpirit,
  campaignStep,
  camps,
  createCorps,
  live,
  patrolArrive,
  patrolLimit,
  patrolTick,
  restart,
  tour18,
} from '../src/battle/index.js';

window.runChecks = () => {
  const checks = [];
  const test = (name, ok) => {
    if (!ok) throw Error(name);
    checks.push(name);
  };
  function start(i) {
    if (tour18) tour18.paid = true;
    game.level = i;
    restart();
    return camps();
  }
  const squads = (blue) => game.forces.filter((f) => f.patrol && live(f) && f.blue === blue);
  function squad(blue, at, men = 25) {
    const f = createCorps(blue ? '我方巡邏' : '敵方巡邏', blue, at, men, 65, '巡邏');
    if (blue) game.blueArmy.splice(game.blueArmy.indexOf(f), 1);
    f.aux = f.alert = true;
    f.patrol = { home: at, from: at, legs: 2, foe: null };
    f.last = at.node;
    return f;
  }

  for (const level of [0, 2]) {
    let c = start(level);
    for (let t = 0; t < 240; t++) campaignStep(0.5);
    for (const blue of [false, true]) {
      const s = squads(blue);
      test(level + ' squads go out ' + blue, s.length > 0);
      test(level + ' at most the limit ' + blue, s.length <= patrolLimit());
      test(
        level + ' 20 to 30 men ' + blue,
        game.forces
          .filter((f) => f.patrol && f.blue === blue)
          .every((f) => f.max >= 20 && f.max <= 30),
      );
    }
    test(level + ' squads take no orders', !game.blueArmy.some((f) => f.patrol));
    const corps = game.forces.filter((f) => !f.blue && !f.out && !f.patrol);
    test(
      level + ' squads stay out of the morale gauge',
      Math.abs(averageSpirit(false) - corps.reduce((n, f) => n + f.spirit, 0) / corps.length) <
        1e-9,
    );
  }

  // A squad bound for an enemy stronghold turns back before it gets there.
  let c = start(2);
  for (const f of game.forces) if (f.patrol) f.out = true;
  const blueHome = c.find((q) => q.owned && q.links.some((r) => !(r.a.owned && r.b.owned)));
  const enemy = blueHome.links.map((r) => (r.a === blueHome ? r.b : r.a)).find((q) => !q.owned);
  let f = squad(true, blueHome);
  game.patrolClock = [1e9, 1e9];
  f.goal = enemy;
  f.route = [enemy.node];
  f.at = null;
  Object.assign(f, {
    x: enemy.x + (blueHome.x - enemy.x) * 0.25,
    z: enemy.z + (blueHome.z - enemy.z) * 0.25,
  });
  patrolTick(0.5);
  test('turns back before an enemy stronghold', f.goal === blueHome);
  patrolArrive(f, enemy);
  test('never enters an enemy stronghold', f.at !== enemy);

  // A squad reaching its own stronghold walks on; with no legs left at home it disbands.
  f = squad(true, blueHome);
  f.goal = blueHome;
  f.patrol.legs = 1;
  patrolArrive(f, blueHome);
  test('walks on from its own stronghold', !!f.goal && f.goal !== blueHome && f.patrol.legs === 0);
  f.goal = blueHome;
  patrolArrive(f, blueHome);
  test('disbands at home after its walk', f.out);

  // Squads that meet fight until one of them is gone.
  const a = squad(true, blueHome),
    b = squad(false, blueHome);
  for (const q of [a, b]) {
    q.goal = enemy;
    q.route = [enemy.node];
    q.at = null;
    q.x = blueHome.x + 40;
    q.z = blueHome.z;
  }
  b.x += 6;
  let steps = 0;
  while (live(a) && live(b) && steps < 200) {
    a.x = blueHome.x + 40;
    b.x = a.x + 6;
    patrolTick(0.5);
    steps++;
  }
  test('squads clash when they meet', a.patrol.met && b.patrol.met);
  test('one squad is wiped out', !live(a) || !live(b));
  test('both sides lose men', a.men < 25 && b.men < 25);
  test('a clash of two squads lasts a while', steps * 0.5 >= 12 && steps * 0.5 <= 45);
  test(
    'apart squads do not clash',
    (() => {
      const x = squad(true, blueHome),
        y = squad(false, blueHome);
      x.goal = y.goal = enemy;
      x.x = blueHome.x;
      y.x = blueHome.x + 60;
      x.z = y.z = blueHome.z;
      patrolTick(0.5);
      return !x.patrol.foe && x.men === 25 && dirDistance(x, y) > 20;
    })(),
  );
  return checks;
};

import { game } from '../src/state/game.js';
import { rng } from '../src/core/random.js';
import {
  BANNER,
  camps,
  canRush13,
  challenge12,
  changeSpirit,
  charging13,
  chief23,
  conquered,
  contested,
  enemies,
  enterOfficer,
  fallen231,
  flagColor,
  losses231,
  mapState231,
  morale13,
  muster13,
  onCaptainDeath,
  p,
  preview231,
  priority231,
  replace231,
  restart,
  routing13,
  shock231,
  spawn,
  supplyGraph,
  supplyTick,
  tour18,
  unseal,
} from '../src/battle/index.js';

window.runChecks = () => {
  const checks = [];
  const test = (name, ok) => {
    if (!ok) throw Error(name);
    checks.push(name);
  };
  function start(i = 0) {
    if (tour18) tour18.paid = true;
    game.level = i;
    restart();
    return camps();
  }
  let c = start(),
    b = game.blueArmy[0],
    f = c[0].red;
  const baseline =
    game.forces.map((g) => [g.spirit, g.food, g.debt231, g.at?.id]).join() +
    c.map((o) => o.owned).join() +
    rng.seed;
  for (let a of c) if (!a.boss && !a.isHome) preview231(a);
  test(
    'pure preview',
    baseline ===
      game.forces.map((g) => [g.spirit, g.food, g.debt231, g.at?.id]).join() +
        c.map((o) => o.owned).join() +
        rng.seed,
  );
  const red = game.enemyBase.red,
    goal = preview231(c[5]).rows.find((v) => v.f === red).b.after;
  conquered(c[5]);
  for (let i = 0; i < 40; i++) supplyTick(0.5);
  test('forecast vs settlement ' + goal + ' ' + red.spirit, Math.abs(red.spirit - goal) < 0.01);
  test('stock drained', red.food === 10 && !red.inSupply && !red.starving);
  for (let i = 0; i < 21; i++) supplyTick(0.5);
  test('starvation', red.starving && red.food === 0 && replace231(red) > 4);
  const low = red.spirit;
  // Recover via another allied granary and road, without retaking the lost one.
  flagColor(c[2], false);
  for (let i = 0; i < 28; i++) supplyTick(0.5);
  test(
    'alternate route',
    red.inSupply && !red.starving && red.spirit > low + 13 && red.debt231 < 0.01,
  );
  test('hostile AI wants depot', priority231(c[5]) > 0);
  const cutoff = c[1].red;
  flagColor(c[0], true);
  flagColor(c[2], true);
  flagColor(c[4], true);
  flagColor(c[6], true);
  supplyTick(0.5);
  test('flanked and road isolated', (cutoff.risks231 & 10) === 10);
  flagColor(c[6], false);
  supplyTick(0.5);
  test('route reopened', !(cutoff.risks231 & 2));
  c = start();
  f = game.town.red;
  b = game.blueArmy[0];
  const t = enemies.find((e) => e.kind === BANNER),
    u = enemies[0];
  u.x = t.x;
  u.z = t.z;
  u.buff0 = u.buff1 = u.buff2 = 9;
  let prev = f.spirit;
  fallen231(t);
  fallen231(t);
  test('banner + no duplicate', f.spirit === prev - 4 && !u.buff0 && !u.buff1 && !u.buff2);
  spawn(t, false);
  fallen231(t);
  test('replacement no farming', f.spirit === prev - 4);
  const captain = enemies.find(chief23);
  fallen231(captain);
  test('elite', f.spirit === prev - 7);
  losses231(f, 80);
  losses231(f, 160);
  test('line cap', f.spirit === prev - 16);
  const r0 = b.spirit;
  shock231(c[4], true);
  shock231(c[4], true);
  shock231(c[4], false);
  shock231(c[4], false);
  test('retake cap', b.spirit === r0 + 5 - 9);
  unseal(game.town, '攻城');
  if (contested(game.town)) unseal(game.town, '梯');
  f.spirit = 50;
  f.end13 = game.warClock + 3;
  changeSpirit(f, -11);
  test('stop at 39', !canRush13(f) && !charging13(f));
  f.spirit = 40;
  f.chargeReady = 0;
  test('charge at 40', canRush13(f));
  f.spirit = 20;
  morale13(f);
  test('rout', routing13(f));
  b.spirit = 20;
  morale13(b);
  test('allied rout', routing13(b));
  muster13(b, true);
  test('muster rescues', b.spirit >= 40 && !routing13(b));
  const restored = b.spirit;
  muster13(b, true);
  test('cooldown', b.spirit === restored);
  c = start();
  b = game.blueArmy[0];
  f = game.town.red;
  unseal(game.town, '攻城');
  if (contested(game.town)) unseal(game.town, '梯');
  p.z = 8;
  p.x = 0;
  enterOfficer();
  f.spirit = b.spirit = 60;
  let other = game.blueArmy[2],
    initial = other.spirit;
  test('challenge', challenge12(false));
  onCaptainDeath(game.general, false);
  test(
    'duel counted once ' + [b.spirit, f.spirit, other.spirit],
    b.spirit === 72 && f.spirit === 43 && other.spirit === initial + 10,
  );
  test('low remains', game.morale === 30);
  for (let i = 0; i < 3; i++) {
    c = start(i);
    b = game.blueArmy[3];
    let depot = c.find((q) => q.owned && q.post === 1);
    let begin = b.spirit;
    flagColor(depot, false);
    shock231(depot, false);
    for (let j = 0; j < 64; j++) supplyTick(0.5);
    let trough = b.spirit;
    test('mirror cut ' + i, b.starving && b.debt231 > 13 && trough < begin - 22);
    flagColor(depot, true);
    for (let j = 0; j < 48; j++) supplyTick(0.5);
    test(
      'mirror relief ' + [i, b.debt231, b.spirit, b.risks231],
      !b.starving && b.debt231 < 0.01 && b.spirit > trough + 13,
    );
    for (const q of c)
      if (!q.boss && !q.isHome) {
        const graph = mapState231(q);
        flagColor(q, !q.owned);
        supplyGraph();
        test(
          'links ' + i + ' ' + q.id,
          c.every(
            (item) =>
              item.linked === graph.linked.has(item) &&
              item.support.join() === graph.sites[item.id].signal.join(),
          ),
        );
        flagColor(q, !q.owned);
        supplyGraph();
      }
  }
  return checks;
};

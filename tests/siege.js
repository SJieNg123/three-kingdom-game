import { abs } from '../src/core/math.js';
import { game } from '../src/state/game.js';
import {
  advance24,
  camps,
  changeTown,
  contested,
  depth11,
  door251,
  frontCollision,
  lateral11,
  layered25,
  mode,
  muster24,
  newSiege,
  onStation,
  onWall25,
  outward,
  p,
  plan24,
  restart,
  siegeAttack,
  simulate,
  ticket24,
  tour18,
  unseal,
  woundGate,
} from '../src/battle/index.js';

window.runChecks = () => {
  let checks = [];
  const ok = (tag, yes) => {
    if (!yes)
      throw Error(
        tag +
          ' ' +
          JSON.stringify([
            p,
            game.climbY,
            game.town?.name,
            game.town?.siege?.hp,
            game.town?.siege?.inner,
            game.town?.siege?.crew?.filter((e) => e.health > 0).length,
            game.breaches,
            game.hp,
            game.warClock,
          ]),
      );
    checks.push(tag);
  };
  const tick = (t) => {
    for (let j = 0; j < t; j++) simulate(1 / 60);
  };
  function start(i = 0) {
    if (tour18) tour18.paid = true;
    game.level = i;
    restart();
    return game.town.siege;
  }
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const tap = (k) => {
    key(k, true);
    key(k, false);
  };
  for (let l = 0; l < 3; l++) {
    const s = start(l),
      c = game.town;
    ok('fresh ' + l, contested(c) && !s.inner && !onWall25() && game.climbY === 0);
    tap('KeyL');
    tick(427);
    ok('ladder ' + l, onWall25() && abs(game.climbY - 9.8189) < 0.001 && s.crew.length === 5);
    tap('KeyZ');
    ok('no mounting on wall ' + l, !game.mounted);
    const squad = s.crew,
      one = s.crew[0];
    key('KeyJ', true);
    tick(47);
    key('KeyJ', false);
    ok('melee hits guards ' + l, one.health < one.maxHP);
    const hpGuard = one.health;
    tap('KeyL');
    ok('withdrawal ' + l, !s.top25 && s.closed && game.climbY === 0);
    tick(15);
    tap('KeyL');
    tick(382);
    ok('reclimb persists ' + l, onWall25() && s.crew === squad && one.health === hpGuard);
    tap('KeyK');
    tick(132);
    key('KeyD', true);
    key('KeyJ', true);
    for (let j = 0; j < 460 && onWall25(); j++) tick(1);
    key('KeyD', false);
    key('KeyJ', false);
    ok('winch reached ' + l, s.inner && s.closed && !game.climbY && s.crew.length === 15);
    ok(
      'combat deferred ' + l,
      game.breaches === 0 && !game.general && game.town === c && contested(c),
    );
    let gross = s.hp;
    let k = s.kegs[0];
    Object.assign(p, outward(s.port, k.l, k.d + 0.8));
    siegeAttack(2, 65, true);
    ok('powder ' + l, k.hp === 0 && abs(gross - s.hp - s.max * 0.34) < 0.01);
    let val = s.hp;
    siegeAttack(2, 65, true);
    ok('one blast ' + l, s.hp === val);
    Object.assign(p, outward(s.port, 15, -1));
    frontCollision();
    ok(
      'gate collision ' + l,
      depth11(s.port, p) > 1.55 && abs(lateral11(s.port, p)) <= 7.07 * door251,
    );
    tap('KeyL');
    ok('no inner bypass ' + l, !game.climb && !onWall25());
    changeTown(null);
    Object.assign(p, outward(s.exterior, 0, 14));
    changeTown(c);
    ok('return to siege ' + l, s.inner && s.hp === val && !s.kegs[0].hp);
    woundGate(c, s.max, '兵刃');
    ok('breach ' + l, !contested(c) && game.breaches === 1 && s.hp === 0);
    tick(200);
    ok('battle resumed ' + l, !!game.general && game.armyHere && onStation(c).length > 0);
    const boss = game.enemyBase,
      b = boss.siege;
    ok('boss ' + l, b.closed && !b.inner && layered25(boss));
    let doors = boss.entries.length;
    woundGate(boss, b.hp, '攻城');
    ok('distant layer ' + l, b.inner && contested(boss) && b.crew.length === 25 && b.hp === b.max);
    for (let i = 0; i < doors; i++) {
      changeTown(null);
      let g = boss.entries[i];
      Object.assign(p, outward(g, 0, 14));
      changeTown(boss);
      ok(
        'correct approach ' + l + ' ' + i,
        b.exterior === g &&
          b.port.dx === g.dx &&
          b.port.dz === g.dz &&
          abs(depth11(b.port, p) - 48.09) < 0.1,
      );
    }
    let outpost = camps()[1];
    unseal(outpost, '攻城');
    ok('single gate ' + l, !outpost.siege.closed && !outpost.siege.inner);
    const ds = newSiege(game.homeBase, true);
    unseal(game.homeBase, '衝車');
    ok('defense unchanged ' + l, !ds.inner && !ds.closed && tour18.challenge.gateLost);
  }
  let s = start();
  tap('KeyL');
  tick(425);
  mode(true);
  for (let j = 0; j < 650 && contested(game.town); j++) simulate(0.1);
  ok(
    'auto takes over wall',
    !contested(game.town) && !onWall25() && game.breaches >= 1 && game.hp > 0,
  );
  s = start();
  mode(true);
  for (let j = 0; j < 600 && contested(game.town); j++) simulate(0.1);
  ok('auto clears two gates', s.inner && !s.closed && game.breaches === 1 && game.hp > 0);
  s = start();
  const f = game.blueArmy[0];
  muster24(ticket24(0, game.town, [f]));
  advance24();
  unseal(game.town, '衝車');
  advance24();
  ok('tactics wait through street', plan24.phase === 'gate');
  unseal(game.town, '衝車');
  advance24();
  ok('tactics resume', plan24.phase === 'set');
  return checks;
};

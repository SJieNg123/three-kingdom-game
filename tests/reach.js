// Blows only land on targets within their vertical reach.
import { REACH, withinHeight } from '../src/combat/reach.js';
import { fighter } from '../src/combat/fighter.js';
import { game } from '../src/state/game.js';
import {
  SPEAR,
  airHeight,
  contested,
  deck251,
  enemies,
  heroFeet,
  hurl,
  knock,
  officerHit,
  outward,
  p,
  restart,
  siegeAttack,
  simulate,
  tour18,
  woundGate,
} from '../src/battle/index.js';

window.runChecks = () => {
  const checks = [];
  const ok = (tag, yes, extra) => {
    if (!yes) throw Error(tag + ' ' + JSON.stringify(extra ?? null));
    checks.push(tag);
  };
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const tap = (code) => {
    key(code, true);
    key(code, false);
  };
  const seconds = (s) => {
    for (let i = 0; i < Math.round(s * 60); i++) {
      fighter.invul = 9;
      simulate(1 / 60);
    }
  };
  function battle() {
    if (tour18) tour18.paid = true;
    game.level = 0;
    restart();
    p.dir = 0;
    fighter.invul = 9;
  }

  // ---- Archers on the wall walk ----
  battle();
  const s = game.town.siege,
    a = s.archers[0];
  const under = outward(s.port, a.l, 0.5);
  p.x = under.x;
  p.z = under.z;
  ok('wall walk is out of melee reach', !withinHeight(heroFeet(), deck251, REACH.melee));
  const gate0 = s.hp;
  siegeAttack(12.95, 10, true, true);
  ok(
    'a musou under the wall spares its archers',
    s.archers.every((x) => x.hp === 2),
    {
      hp: s.archers.map((x) => x.hp),
    },
  );
  ok('but still strikes the gate', s.hp < gate0);
  siegeAttack(6.37, 10, true, false);
  ok('a ground swing spares them too', a.hp === 2);
  game.guest = 7;
  siegeAttack(6.37, 10, true, false);
  ok('arrows reach the wall walk', a.hp < 2);
  game.guest = 0;
  a.hp = 2;
  fighter.jumpY = deck251 - 1;
  siegeAttack(6.37, 10, true, false);
  ok('a blow from wall height lands', a.hp < 2);
  fighter.jumpY = 0;

  // ---- Soldiers in the air ----
  battle();
  for (let i = 0; i < 4 && contested(game.town); i++)
    woundGate(game.town, game.town.siege.max, '兵刃');
  const e = enemies.find((u) => u.health > 0 && u.kind === SPEAR);
  const hold = (y) => {
    e.x = p.x;
    e.z = p.z - 2;
    e.y = y;
    e.vy = 0;
    e.mode = 0;
    e.wait = 9;
  };
  hold(3.4);
  fighter.streak = 1;
  fighter.attack = fighter.swing = 0.4;
  let h0 = e.health;
  knock(false);
  ok('a swing passes under a soldier 3.4 up', e.health === h0, { h0, h: e.health });
  hold(2);
  knock(false);
  ok('a soldier 2 up is within reach', e.health < h0);
  hold(7);
  h0 = e.health;
  knock(true);
  ok('the musou reaches 7 up', e.health < h0);
  hold(9);
  h0 = e.health;
  knock(true);
  ok('but not 9 up', e.health === h0);

  // ---- Officers knocked into the air ----
  battle();
  for (let i = 0; i < 4 && contested(game.town); i++)
    woundGate(game.town, game.town.siege.max, '兵刃');
  for (let i = 0; i < 900 && !game.general; i++) simulate(1 / 60);
  p.x = game.general.x;
  p.z = game.general.z + 2;
  hurl(game.general, p, 5.5);
  for (let i = 0; i < 90 && airHeight(game.general) < 2.8; i++) simulate(1 / 60);
  ok('officer rises above reach', airHeight(game.general) > REACH.melee, airHeight(game.general));
  ok('a ground swing misses him', officerHit(false, 99) === 0);
  for (let i = 0; i < 120 && game.general.airTime > 0; i++) simulate(1 / 60);
  game.general.guard = 0;
  game.general.body.evade = 0;
  ok('once down he can be struck', officerHit(false, 99) > 0);
  return checks;
};

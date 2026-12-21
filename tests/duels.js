// Enemy officers calling the hero out to a duel.
import { $ } from '../src/render/kit.js';
import { dirDistance } from '../src/core/math.js';
import { fighter } from '../src/combat/fighter.js';
import { game } from '../src/state/game.js';
import {
  averageSpirit,
  bout,
  challenge12,
  contested,
  hud12,
  initChampion,
  mode,
  p,
  restart,
  simulate,
  taunt12,
  tour18,
  within12,
  woundGate,
} from '../src/battle/index.js';

window.runChecks = () => {
  const checks = [];
  const ok = (tag, yes, extra) => {
    if (!yes)
      throw Error(
        tag +
          ' ' +
          JSON.stringify({
            extra,
            taunt: taunt12 && { name: taunt12.g.name, left: taunt12.left, reason: taunt12.reason },
            bout: !!bout,
            general: game.general && {
              name: game.general.name,
              wait: game.general.tauntWait,
              taunted: game.general.taunted,
              d: dirDistance(game.general, p),
            },
            blue: averageSpirit(true),
            red: averageSpirit(false),
          }),
      );
    checks.push(tag);
  };
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const tap = (code) => {
    key(code, true);
    key(code, false);
  };
  // Keep the hero unhurt and next to the officer so only the taunt rules decide.
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) {
      fighter.invul = 9;
      if (game.general && !bout) {
        p.x = game.general.x;
        p.z = game.general.z + 4;
      }
      simulate(1 / 60);
    }
  };
  const seconds = (s) => tick(Math.round(s * 60));
  const setSpirit = (blue, red) => {
    for (const f of game.forces) if (!f.out) f.spirit = f.blue ? blue : red;
  };
  // A field battle at the first town with its gate open and its officer arrived.
  function field(blue, red) {
    if (tour18) tour18.paid = true;
    game.level = 0;
    restart();
    for (let i = 0; i < 4 && contested(game.town); i++)
      woundGate(game.town, game.town.siege.max, '兵刃');
    for (let i = 0; i < 900 && !game.general; i++) simulate(1 / 60);
    setSpirit(blue, red);
    return !!game.general && game.general.champion == null;
  }

  ok('ordinary officer arrives', field(60, 60));
  seconds(6);
  ok('even morale: no call', !taunt12 && !game.general.taunted);
  ok('even morale: plain invite', $('ask12').textContent === '陣前單挑');

  field(80, 60);
  seconds(2.5);
  ok('a call waits for the hero to stand within reach', !taunt12);
  seconds(0.6);
  ok('our lead of 15: the officer calls out', taunt12?.reason === 'desperate');
  tick(1);
  hud12();
  ok('the call is shown', $('ask12').textContent.startsWith(game.general.name + '叫陣'));
  ok('the call shows the deadline', $('invite12').classList.contains('taunt'));
  tap('KeyE');
  tick(1);
  ok('E answers the call', !!bout && bout.g === game.general && !taunt12);

  field(80, 60);
  seconds(3.2);
  ok('second battle, call again', !!taunt12);
  let blue = averageSpirit(true),
    red = averageSpirit(false);
  while (taunt12 && taunt12.left > 1 / 30) tick(1);
  blue = averageSpirit(true);
  red = averageSpirit(false);
  tick(3);
  ok('silence refuses the duel', !taunt12 && !bout && game.general.taunted);
  const lost = blue - averageSpirit(true),
    gained = averageSpirit(false) - red;
  ok('refusing costs our morale', Math.abs(lost - 5) < 0.6 && Math.abs(gained - 5) < 0.6, [
    lost,
    gained,
  ]);
  seconds(6);
  ok('an officer calls out once', !taunt12);
  ok('the hero may still challenge him', within12() && challenge12() && !!bout);

  field(60, 60);
  initChampion(game.general, 0);
  setSpirit(60, 60);
  seconds(3.2);
  ok('a champion calls out at even morale', taunt12?.reason === 'pride');
  blue = averageSpirit(true);
  game.general.health = 0;
  tick(2);
  ok('the call lapses when the officer falls', !taunt12);
  ok('a lapsed call costs nothing', Math.abs(averageSpirit(true) - blue) < 0.6);

  // Auto mode already challenges an officer within 12 steps on its own, so stand
  // 14 steps off: within reach of a call, outside its own challenge range.
  field(80, 60);
  mode(true);
  setSpirit(80, 60);
  for (let i = 0; i < 400 && !bout; i++) {
    fighter.invul = 9;
    p.x = game.general.x;
    p.z = game.general.z + 14;
    simulate(1 / 60);
  }
  ok('auto mode answers a call', !!bout && game.general.taunted);
  return checks;
};

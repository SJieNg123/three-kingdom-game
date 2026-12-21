// Enemy officers calling the hero out to a duel.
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
            general: general && {
              name: general.name,
              wait: general.tauntWait,
              taunted: general.taunted,
              d: dirDistance(general, p),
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
      if (general && !bout) {
        p.x = general.x;
        p.z = general.z + 4;
      }
      simulate(1 / 60);
    }
  };
  const seconds = (s) => tick(Math.round(s * 60));
  const setSpirit = (blue, red) => {
    for (const f of forces) if (!f.out) f.spirit = f.blue ? blue : red;
  };
  // A field battle at the first town with its gate open and its officer arrived.
  function field(blue, red) {
    if (tour18) tour18.paid = true;
    level = 0;
    restart();
    for (let i = 0; i < 4 && contested(town); i++) woundGate(town, town.siege.max, '兵刃');
    for (let i = 0; i < 900 && !general; i++) simulate(1 / 60);
    setSpirit(blue, red);
    return !!general && general.champion == null;
  }

  ok('ordinary officer arrives', field(60, 60));
  seconds(6);
  ok('even morale: no call', !taunt12 && !general.taunted);
  ok('even morale: plain invite', $('ask12').textContent === '陣前單挑');

  field(80, 60);
  seconds(2.5);
  ok('a call waits for the hero to stand within reach', !taunt12);
  seconds(0.6);
  ok('our lead of 15: the officer calls out', taunt12?.reason === 'desperate');
  tick(1);
  hud12();
  ok('the call is shown', $('ask12').textContent.startsWith(general.name + '叫陣'));
  ok('the call shows the deadline', $('invite12').classList.contains('taunt'));
  tap('KeyE');
  tick(1);
  ok('E answers the call', !!bout && bout.g === general && !taunt12);

  field(80, 60);
  seconds(3.2);
  ok('second battle, call again', !!taunt12);
  let blue = averageSpirit(true),
    red = averageSpirit(false);
  while (taunt12 && taunt12.left > 1 / 30) tick(1);
  blue = averageSpirit(true);
  red = averageSpirit(false);
  tick(3);
  ok('silence refuses the duel', !taunt12 && !bout && general.taunted);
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
  initChampion(general, 0);
  setSpirit(60, 60);
  seconds(3.2);
  ok('a champion calls out at even morale', taunt12?.reason === 'pride');
  blue = averageSpirit(true);
  general.health = 0;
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
    p.x = general.x;
    p.z = general.z + 14;
    simulate(1 / 60);
  }
  ok('auto mode answers a call', !!bout && general.taunted);
  return checks;
};

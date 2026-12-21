window.runChecks = () => {
  const result = [],
    ok = (name, v) => {
      if (!v)
        throw Error(
          name +
            ' ' +
            JSON.stringify([level, p, warClock, town?.name, town?.siege?.port.open, steed21.pace]),
        );
      result.push(name);
    };
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const tick = (n) => {
    for (let j = 0; j < n; j++) simulate(1 / 60);
  };
  const reset = (i) => {
    if (tour18) tour18.paid = true;
    level = i;
    restart();
    return town.siege;
  };
  for (let i = 0; i < 3; i++) {
    const s = reset(i),
      g = s.port,
      c = town;
    townRoot.updateMatrixWorld(true);
    let total = 0,
      passes = 0,
      offroad = 0;
    for (const f of atlas.forts) {
      if (f.entries.length !== (f === c || f.isHome || f.boss ? 4 : 2)) throw Error('count');
      let size = f.fort.getWorldScale(new V());
      if (abs((size.x / 1.3) ** 2 - 1.3) > 0.0001 || abs(size.y / 1.3 - 1.3) > 0.001)
        throw Error('scale');
      for (const a of f.entries) {
        if (dirDistance(a, a.frame.getWorldPosition(new V())) > 0.001) throw Error('misaligned');
        total++;
      }
    }
    for (const f of camps())
      for (const b of camps()) {
        if (f === b) continue;
        let last = f;
        for (const next of openPath252(f, b)) {
          for (let j = 1; j <= 120; j++) {
            const q = { x: lerp(last.x, next.x, j / 120), z: lerp(last.z, next.z, j / 120) };
            if (!onField(q.x, q.z)) throw Error('outside');
            if (!trackAt(q) && !atlas.forts.some((a) => inside252(a, q))) offroad++;
            for (const a of atlas.forts) {
              const d = max(abs(a.x - q.x), abs(a.z - q.z));
              if (abs(d - edge252) < 0.85 && !a.entries.some((t) => dirDistance(t, q) < 6))
                throw Error('route hits wall ' + [i, f.name, b.name, a.name, JSON.stringify(q)]);
            }
          }
          last = next;
        }
        passes++;
      }
    ok('geometry ' + [total, passes, offroad], offroad > 500);
    tick(20);
    ok('quiet ' + i, g.open === 1 && !g.alert);
    key('KeyW', true);
    tick(70);
    ok(
      'closing ' + i,
      g.open > 0 && g.open < 1 && g.alert && c.entries.filter((a) => a.alert).length === 1,
    );
    tick(126);
    key('KeyW', false);
    ok('blocked ' + i, g.open === 0 && !s.inner && depth11(g, p) >= 1.77);
    key('KeyS', true);
    tick(260);
    key('KeyS', false);
    ok('reopens ' + i, g.open === 1 && !g.alert);
    let b = reset(i),
      a = b.port;
    toggleRide();
    key('KeyW', true);
    tick(125);
    key('KeyW', false);
    ok('mounted rush ' + i, !!b.inner && a.passed && depth11(a, p) < 0);
    tick(100);
    ok('held open ' + i, a.open === 1 && b.closed && b.inner && b.crew.length > 0);
    reset(i);
    const side = camps()[1],
      h = side.entries[0];
    Object.assign(p, outward(h, 0, 21));
    p.dir = h.yaw;
    resetCamera();
    changeTown(side);
    toggleRide();
    key('ShiftLeft', true);
    key('KeyW', true);
    tick(138);
    key('KeyW', false);
    key('ShiftLeft', false);
    ok('side fort ' + i, h.passed && !contested(side) && inside252(side, p));
    reset(i);
    const a1 = homeBase.entries[0],
      foe = operations[0].f;
    Object.assign(foe, outward(a1, 0, 10));
    foe.goal = homeBase;
    for (let j = 0; j < 160; j++) watch252(1 / 60);
    ok(
      'red closes blue ' + i,
      a1.open === 0 && homeBase.entries.every((g) => g === a1 || g.open === 1),
    );
    foe.goal = null;
    for (let j = 0; j < 120; j++) watch252(1 / 60);
    ok('blue reopens ' + i, a1.open === 1);
  }
  reset(0);
  key('KeyD', true);
  let last = p.x;
  for (let j = 0; j < 360; j++) {
    tick(1);
    lens(1 / 60, 1 / 60);
    if (p.x <= last) throw Error('D stopped ' + j);
    last = p.x;
  }
  key('KeyD', false);
  ok('linear D ' + p.x, p.x > 45 && abs(p.z - 57.2) < 0.1 && !trackAt(p));
  key('KeyA', true);
  tick(360);
  key('KeyA', false);
  ok('linear A ' + p.x, abs(p.x) < 1.6);
  reset(0);
  key('KeyA', true);
  tick(131);
  key('KeyA', false);
  key('KeyW', true);
  tick(240);
  key('KeyW', false);
  ok('solid masonry', p.z > edge252 && !town.siege.inner);
  reset(0);
  const home = homeBase,
    a = home.entries[0],
    f = operations[0].f;
  Object.assign(f, outward(a, 0, 2.2));
  f.goal = home;
  f.last = { via252: a };
  f.at = null;
  f.route = [home.node];
  watch252(0.1);
  march(f, 0.5);
  ok('enemy rush', home.siege && !home.siege.closed && a.passed);
  reset(0);
  p.x = 60;
  p.z = 66;
  updateZone();
  resetCamera();
  const patrol = operations[0].f;
  Object.assign(patrol, { x: 60, z: 63, dir: 0, at: null, goal: homeBase, route: [homeBase.node] });
  fieldRanks252(1 / 60);
  const e = columns252.find((e) => e.band252 === patrol),
    men = patrol.men;
  ok('open ground soldier', !town && !!e && e.health > 0);
  e.health = 1;
  knock(true);
  ok('field intercept', e.health <= 0 && patrol.men < men && kills > 0);
  draw(0.016, 0.016);
  hud();
  ok('field frame', gl.getError() === 0);
  reset(0);
  let h = town.siege.port;
  Object.assign(p, outward(h, 0, 9));
  watch252(0.1);
  const before = h.open;
  phase = 'pause';
  simulate(0.1);
  ok('pause stops closing', h.open === before);
  phase = 'play';
  const east = town.entries.find((g) => g.dx === 1);
  Object.assign(p, outward(east, 0, 14));
  watch252(0.1);
  ok('flank swaps siege', town.siege.port === east && east.alert);
  const height = town.fort.getWorldScale(new V()).y;
  reset(0);
  ok(
    'retry scale',
    town.fort.getWorldScale(new V()).y === height &&
      town.entries.every((g) => g.open === 1 && !g.passed),
  );
  return result;
};

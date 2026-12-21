// Reserve troops have a single owner. Time is measured in campaign seconds.
import * as T from 'three';
import { $, Model, boxG, rgb, scene, v, wood } from '../render/kit.js';
import {
  PI,
  TAU,
  atan2,
  clamp,
  cos,
  dirDistance,
  hypot,
  lerp,
  max,
  min,
  sin,
} from '../core/math.js';
import { ac, note, unlock } from '../audio/sound.js';
import { cancelTechnique, releaseTechnique } from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  BOW,
  SACK,
  batch,
  bout,
  camps,
  capture,
  changeSpirit,
  changeTown,
  conquered,
  contested,
  createCorps,
  dealFallen,
  dmg,
  dummy,
  emit,
  enemies,
  facility,
  fallen231,
  flush,
  fortMaterial,
  hurl,
  hurtMachine,
  keys,
  knownRoad,
  land251,
  live,
  mapState231,
  mode,
  msg,
  multipliers,
  officerLost,
  onStation,
  openPath252,
  opposite,
  outward,
  p,
  paintMap,
  postNames,
  report,
  resetCamera,
  resistance,
  risks231,
  roadRate,
  showOrders,
  smallSparks,
  toggleChart,
  warTime,
} from './index.js';

let guard15 = null;
function stock15() {
  return {
    men: 0,
    incoming: 0,
    arrive: 0,
    build: 0,
    tower: false,
    loss: 0,
    shot: 0,
    siegeTime: 0,
    pressure: 0,
    captain: 0,
  };
}
function init15() {
  guard15 = {
    open: false,
    selected: null,
    reserve: 120,
    wood: 2,
    recall: 0,
    held: 0,
    lost: 0,
    blocked: 0,
    paid: new Set(),
    wave: 0,
    next: 0,
    plan: null,
    autoThink: 0,
    last: null,
    shot: [],
  };
  for (let c of camps()) {
    c.watch = stock15();
    if (c.owned) guard15.paid.add(c);
  }
  $('screen15').hidden = true;
}
function defend15(c, wasOurs) {
  let d = guard15;
  if (wasOurs) {
    d.held++;
    c.watch.captain = 0;
    c.watch.siegeTime = 0;
  } else {
    if (!d.paid.has(c)) {
      d.paid.add(c);
      d.reserve += 20;
    }
    if (!c.post && !c.boss && !d.next && !d.wave) d.next = game.warClock + 3;
  }
}
function fell15(c) {
  guard15.lost++;
  let w = c.watch;
  if (w.incoming) {
    guard15.reserve += w.incoming;
    report(c.name + '失守，援隊撤回', -1);
  }
  c.watch = stock15();
}
function spot15(c) {
  if (!c?.owned) return null;
  if (c.red)
    return { kind: 3, name: c.red.name, text: contested(c) ? '城門受攻' : '據點交戰', sec: 0 };
  let f = game.forces.find((a) => !a.blue && live(a) && a.goal === c);
  if (f) {
    let length = 0,
      last = f;
    for (let n of f.route) {
      length += dirDistance(last, n);
      last = n;
    }
    let v =
      land251 *
      5.15 *
      (f.spirit > 60 ? 1.1 : f.spirit < 40 ? 0.78 : 1) *
      roadRate(knownRoad(f), false) *
      (f.starving ? 0.8 : 1);
    return {
      kind: 2,
      name: f.name,
      text: '敵軍進逼',
      sec: Math.ceil(length / v + max(0, (f.stopUntil || 0) - game.warClock)),
    };
  }
  let g = guard15.plan;
  if (g?.target === c)
    return {
      kind: 1,
      name: g.name,
      text: '敵軍集結',
      sec: Math.ceil(max(0, g.at - game.warClock)),
    };
  return null;
}
function urgent15() {
  let best = null,
    score = 0;
  for (let c of camps()) {
    let a = spot15(c);
    if (!a) continue;
    let v = a.kind * 100 + (c.isHome ? 35 : 0) + c.breach * 0.5 - a.sec * 0.2;
    if (v > score) {
      best = c;
      score = v;
    }
  }
  return best;
}
function priority231(c) {
  const future = mapState231(c);
  let worst = 0;
  for (const f of game.blueArmy)
    if (live(f)) {
      worst = max(worst, risks231(f, future).penalty - risks231(f, game.network231).penalty);
    }
  return min(18, worst) + (c.post === 1 ? 6 : c.post === 3 ? 4 : 0);
}
function forecast15() {
  let d = guard15,
    choices = [];
  for (let c of camps()) {
    if (!c.owned || c.isHome || spot15(c) || c.boss) continue;
    for (let road of c.links) {
      let from = opposite(road, c);
      if (from.owned || !from.red || !from.linked || !live(from.red)) continue;
      let score =
        priority231(c) +
        (c.post ? 0 : 12) +
        c.roadCount * 1.9 -
        onStation(c).length * 1.5 -
        c.watch.men / 32 -
        (c === d.last ? 20 : 0) -
        (from.boss ? 5 : 0) +
        rand(0, 4);
      choices.push({ target: c, from, road, score });
    }
  }
  if (!choices.length) {
    d.next = game.warClock + 4;
    return;
  }
  let q = choices.sort((a, b) => b.score - a.score)[0];
  d.wave++;
  d.last = q.target;
  q.name = ['曹仁', '于禁', '樂進', '李典'][(game.level + d.wave - 1) % 4];
  q.at = game.warClock + [17, 14, 11][game.difficulty];
  q.size = 88 + game.level * 12 + game.difficulty * 24 + (d.wave - 1) * 15;
  d.plan = q;
  d.next = 0;
  report(q.name + '於' + q.from.name + '集結，將襲' + q.target.name, -2);
}
function advanceFront15() {
  let d = guard15,
    q = d.plan;
  if (!q) {
    if (d.next && game.warClock >= d.next) forecast15();
    return;
  }
  let c = q.target;
  if (q.from.owned || !q.from.linked || !live(q.from.red) || !c.owned || c.red) {
    if (q.from.owned || !q.from.linked || !live(q.from.red)) {
      d.blocked++;
      report(q.from.name + '援路被截，' + q.name + '退兵', 2);
      for (let f of game.blueArmy) changeSpirit(f, 5);
    } else report(q.name + '軍取消出擊', 1);
  } else if (game.warClock >= q.at) {
    const f = createCorps(q.name, false, q.from, q.size, 69, '反撲');
    f.assault15 = true;
    f.food = SACK;
    f.last = q.from.node;
    f.at = null;
    f.goal = c;
    f.route = openPath252(f, c, false);
    game.operations.push({ f, from: q.from, dest: c, started: true });
    report(q.name + '率兵來襲，速援' + c.name, -2);
  } else return;
  d.plan = null;
  if (d.wave < game.level + 1) d.next = game.warClock + 55;
}
function cost15(c) {
  let w = c.watch;
  return min(40, 80 - w.men, guard15.reserve);
}
function valid15(c, k) {
  if (!c) return '請選擇據點';
  if (!c.owned) return '尚未占領';
  let w = c.watch,
    d = guard15;
  if (!c.linked) return '補給線已中斷';
  if (k === 0)
    return w.incoming
      ? '援兵行軍中'
      : w.men >= 80
        ? '駐兵已滿'
        : d.reserve <= 0
          ? '預備兵不足'
          : '';
  if (k === 1) return w.tower ? '箭樓已落成' : w.build ? '施工中' : !d.wood ? '木材不足' : '';
  if (k === 2)
    return c.red ? '交戰中無法撤防' : w.incoming ? '援兵行軍中' : !w.men ? '目前無駐兵' : '';
  if (k === 3)
    return c === game.town
      ? '已在此地'
      : !spot15(c)
        ? '暫無敵情'
        : d.recall > game.warClock
          ? '冷卻 ' + Math.ceil(d.recall - game.warClock) + ' 秒'
          : game.ult >= 0 || game.blown > 0 || game.cutTime || game.climb || bout
            ? '動作結束後可用'
            : '';
  return '';
}
function dispatch15(c, k) {
  if (valid15(c, k) || game.roundEnd || bout) return false;
  let w = c.watch,
    d = guard15;
  if (!k) {
    w.incoming = cost15(c);
    d.reserve -= w.incoming;
    w.arrive = game.warClock + 6;
    report(w.incoming + ' 名援兵馳援' + c.name, 1);
  }
  if (k === 1) {
    d.wood--;
    w.build = game.warClock + 8;
    report(c.name + '動工修築箭樓', 1);
  }
  if (k === 2) {
    d.reserve += w.men;
    w.men = 0;
    w.loss = 0;
    report(c.name + '駐兵撤回本陣', 1);
  }
  if (k === 3) {
    if (d.open) panel15(false);
    if (game.mapOpen) toggleChart();
    if (game.automatic) mode(false);
    cancelTechnique();
    d.recall = game.warClock + 60;
    game.pin = null;
    game.ops14.autoRoute = null;
    game.ops14.track = false;
    fighter.jumpY =
      fighter.jumpV =
      fighter.jumpBuffer =
      game.runClock =
      fighter.attack =
      fighter.step =
      game.hitStop =
      fighter.jbuf =
      fighter.kbuf =
        0;
    game.charging = fighter.running = fighter.blocking = false;
    releaseTechnique();
    keys.clear();
    if (contested(c)) {
      let g = c.siege.port;
      Object.assign(p, outward(g, 0, -5.4), { dir: g.yaw + PI });
    } else Object.assign(p, { x: c.x, z: c.z + 8, dir: 0 });
    changeTown(c);
    resetCamera();
    fighter.invul = max(fighter.invul, 2.2);
    game.flash = 0.45;
    report('主將親赴' + c.name + '回援', 2);
    msg('烽火回援　' + c.name, 2.5);
  }
  if (d.open) show15();
  return true;
}
function auto15() {
  let d = guard15;
  if (!game.automatic || game.warClock < d.autoThink) return;
  d.autoThink = game.warClock + 3;
  let c = urgent15();
  if (!c) return;
  if (c.watch.men < 40) dispatch15(c, 0);
  if (c === game.homeBase || d.plan?.target === c || (c.red && !c.post)) dispatch15(c, 1);
}
function sentry15(c, n) {
  let side = n % 2 === 0 ? 1 : -1;
  return {
    x: c.x + side * (4.9 + Math.floor(n / 2) * 1.37),
    z: c.z + 12 + Math.floor(n / 2) * 0.42,
  };
}
function fort15(c) {
  return { x: c.x - 16 * land251, z: c.z + 4 * land251 };
}
function drawGuard15(show) {
  if (!game.town?.owned || !game.town.watch?.men) return;
  let w = game.town.watch;
  for (let n = 0; n < Math.ceil(w.men / 10); n++) {
    let o = sentry15(game.town, n);
    let aim = game.town.red ? clamp((w.shot - 1.46) * 1.8) : 0;
    show({ kind: BOW, id: 200 + n, guard: 0, charge: aim, run: 0 }, o.x, o.z, 0, 0, aim, false, {
      end13: 0,
    });
  }
}
function launch15(c, engine, target, i) {
  let w = c.watch,
    tower = w.tower && (!w.men || i % 2 === 0),
    o = tower ? fort15(c) : sentry15(c, i % max(1, Math.ceil(w.men / 10)));
  let a = {
    from: o,
    sy: tower ? 6.42 : 1.38,
    target,
    engine,
    c,
    t: 0,
    flight: clamp(dirDistance(o, target) / 47, 0.31, 1.12),
  };
  guard15.shot.push(a);
}
function landing15(dt) {
  let d = guard15;
  for (let j = d.shot.length - 1; j >= 0; j--) {
    let a = d.shot[j],
      c = a.c,
      e = a.target;
    a.t += dt / a.flight;
    if (c !== game.town || !c.red || !c.owned) {
      d.shot.splice(j, 1);
      continue;
    }
    if (a.t < 1) continue;
    d.shot.splice(j, 1);
    if (a.engine) {
      if (contested(c)) hurtMachine(c, a.engine, a.damage);
    } else if (!contested(c) && e.health > 0 && !e.escaped) {
      e.health = max(0, e.health - dmg(a.damage, resistance(e)));
      smallSparks(e, '#6fdbff');
      if (!e.health) {
        fallen231(e);
        dealFallen(c, 1);
        game.aidKills++;
        hurl(e, a.from, 3);
        e.vy = 4;
        capture();
      }
    }
  }
}
function barrage15(c) {
  let d = guard15,
    w = c.watch,
    r = c.red;
  let shots = Math.ceil(w.men / 20) + (w.tower ? 3 : 0);
  if (!shots) return;
  let strength = c.linked ? 1 : 0.66;
  if (contested(c)) {
    let g = c.siege,
      k = g.ram ? 'ram' : 'cat';
    if (c !== game.town) hurtMachine(c, k, shots * 8 * strength);
    else
      for (let i = 0; i < shots; i++) {
        let o = outward(g, (k === 'ram' ? -1.28 : 3.02) + sin(i) * 0.53, k === 'ram' ? g.dist : 12);
        launch15(c, k, o, i);
        d.shot.at(-1).damage = 8 * strength;
      }
  } else if (c === game.town) {
    let grunts = enemies.filter((e) => e.health > 0 && !e.escaped);
    if (!grunts.length) return;
    for (let i = 0; i < shots; i++) {
      launch15(c, null, grunts[((i + w.siegeTime * 2) | 0) % grunts.length], i);
      d.shot.at(-1).damage = 115 * strength;
    }
  } else {
    w.pressure += (shots * strength * 0.88) / multipliers[game.difficulty];
    let n = min(Math.floor(w.pressure), max(0, c.required - c.fallen));
    w.pressure -= Math.floor(w.pressure);
    if (n) {
      dealFallen(c, n);
      game.aidKills += n;
      c.army = null;
    }
    if (c.fallen >= c.required && c.duels < c.officers && w.men) {
      w.captain += w.men / 40 + (w.tower ? 1 : 0);
      if (w.captain >= 10) {
        w.captain = 0;
        officerLost(c, r.name);
        c.commander = null;
        game.aidKills++;
      }
    }
    if (c.fallen >= c.required && c.duels >= c.officers) conquered(c);
  }
  if (c === game.town) note(1630, 372, 0.26, 0.13, 0, 1.1);
}
function tick15() {
  advanceFront15();
  auto15();
  for (let c of camps()) {
    if (!c.owned) continue;
    let w = c.watch;
    if (w.incoming && w.arrive <= game.warClock) {
      if (c.linked) {
        w.men += w.incoming;
        report(c.name + '駐兵抵達', 1);
      } else {
        guard15.reserve += w.incoming;
        report(c.name + '補給中斷，援兵折返', -1);
      }
      w.incoming = 0;
      w.arrive = 0;
    }
    if (w.build && w.build <= game.warClock) {
      w.build = 0;
      w.tower = true;
      if (contested(c)) {
        let g = c.siege;
        g.max *= 1.25;
        g.hp += g.max * 0.2;
      }
      report(c.name + '箭樓落成', 1);
    }
    if (!c.red || (!w.men && !w.tower)) continue;
    w.siegeTime += 0.5;
    w.shot += 0.5;
    if (w.men) {
      w.loss += (contested(c) ? 0.088 : 0.34) * multipliers[game.difficulty] * (w.tower ? 0.65 : 1);
      if (w.loss >= 1) {
        w.loss -= 1;
        w.men--;
      }
    }
    if (w.shot >= 2.5) {
      w.shot = 0;
      barrage15(c);
    }
  }
}

const posts15 = (() => {
  let m = new Model(),
    oak = '#70412a',
    beam = '#a26943',
    eave = '#0e3347',
    trim = '#f6b947';
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let x = i * 1.24,
        z = j * 1.24;
      m.box(oak, x, 3.82, z, 0.23, 7.6, 0.23);
      m.box('#534541', x, 0.36, z, 0.52, 0.71, 0.52);
      for (let y of [0.76, 2.6, 5.16, 7.21]) m.box(trim, x, y, z, 0.32, 0.14, 0.32);
      m.line(beam, v(x, 0.62, z), v(x, 5, -z), 0.11);
      m.line(beam, v(x, 0.62, z), v(-x, 5, z), 0.11);
    }
  for (let i of [-1, 1]) {
    m.box(eave, 0, 5.72, i * 1.47, 3.1, 0.68, 0.14);
    m.box(eave, i * 1.47, 5.72, 0, 0.14, 0.68, 3.1);
    m.box(trim, 0, 6.1, i * 1.48, 3.21, 0.092, 0.18);
    m.box(trim, i * 1.48, 6.1, 0, 0.17, 0.092, 3.21);
    m.box('#13518c', 0, 4.39, i * 1.57, 1.13, 2.57, 0.05);
    m.box(trim, 0, 4.44, i * 1.61, 0.62, 0.62, 0.03, 0, 0, PI / 4);
    m.box('#16486d', 0, 4.44, i * 1.64, 0.41, 0.41, 0.03, 0, 0, PI / 4);
    for (let j of [-1, 1]) m.line(trim, v(0, 8.62, 0), v(i * 2.25, 7.43, j * 2.25), 0.07);
  }
  m.box(beam, 0, 5.21, 0, 3.43, 0.35, 3.43);
  m.box(wood, 0, 7.41, 0, 3.64, 0.31, 3.64);
  for (let i = 0; i < 9; i++)
    m.box(i === 0 ? trim : eave, 0, 7.51 + i * 0.13, 0, 4.41 - i * 0.45, 0.155, 4.41 - i * 0.45);
  m.cyl(trim, 0, 8.94, 0, 0.008, 0.22, 0.93, 7);
  m.ball(trim, 0, 8.64, 0, 0.25, 0.25, 0.25);
  let towers = [m.add(scene, fortMaterial, false), m.add(scene, fortMaterial, false)];
  for (let o of towers) o.visible = false;
  return towers;
})();
const shafts15 = batch(boxG, new T.MeshBasicMaterial(), 16);
function draw15(dt) {
  let n = 0,
    b = 0;
  for (let o of posts15) o.visible = false;
  if (!bout)
    for (let c of camps()) {
      let w = c.watch;
      if (!c.owned || (!w.tower && !w.build) || n >= posts15.length) continue;
      let t = posts15[n++],
        o = fort15(c);
      if (dirDistance(o, p) > 105) continue;
      t.visible = true;
      t.position.set(o.x, 0, o.z);
      t.scale.y = w.build ? clamp(1 - (w.build - game.warClock) / 8, 0.05, 1) : 1;
      if (dt && dirDistance(o, p) < 43) {
        if (w.build)
          emit(
            2,
            o.x + 1.6 * sin(game.time * 13),
            t.scale.y * 7,
            o.z + 1.63 * cos(game.time * 18),
            0.05,
            1,
            0.6,
            0.72,
            1.15,
            '#d0b492',
          );
        else if (spot15(c)) {
          emit(1, o.x, 9.24, o.z, 0, 2, 0, 0.52, 1.86, '#ff862b');
          emit(2, o.x, 9.43, o.z, 1.25, 3, 0, 2.41, 1.8, '#403431');
        }
      }
    }
  if (!bout)
    for (let a of guard15.shot) {
      if (a.c !== game.town || b >= 16) continue;
      let e = a.target,
        g = a.from,
        u = a.t,
        dy = (e.y || 0) + 1.3 - a.sy;
      let x = lerp(g.x, e.x, u),
        z = lerp(g.z, e.z, u),
        y = a.sy + dy * u + u * (1 - u) * 24;
      let pitch = -atan2(dy + 24 * (1 - 2 * u), dirDistance(g, e));
      dummy.position.set(x, y, z);
      dummy.rotation.set(pitch, atan2(e.x - g.x, e.z - g.z), 0, 'YXZ');
      dummy.scale.set(0.069, 0.069, 2.31);
      dummy.updateMatrix();
      shafts15.setMatrixAt(b, dummy.matrix);
      shafts15.setColorAt(b++, rgb('#94ecff'));
      if (dt) emit(1, x, y, z, 0, 0.04, 0, 0.14, 0.6, '#4cd5ff');
    }
  dummy.rotation.order = 'XYZ';
  flush(shafts15, b);
}
function trace15(a, X, Y) {
  if (!guard15) return;
  a.save();
  let q = guard15.plan;
  if (q) {
    a.setLineDash([10, 7]);
    a.lineWidth = 6;
    a.strokeStyle = '#ff783b';
    a.beginPath();
    for (let o of q.road.line) a.lineTo(X(o.x), Y(o.z));
    a.stroke();
    a.setLineDash([]);
  }
  for (let c of camps()) {
    if (!c.owned) continue;
    let x = X(c.x),
      y = Y(c.z);
    if (spot15(c)) {
      a.strokeStyle = '#ff8c4b';
      a.lineWidth = 4;
      a.beginPath();
      a.arc(x, y, 35 + sin(game.warClock * 6) * 4, 0, TAU);
      a.stroke();
    }
    if (c.watch?.tower) {
      a.fillStyle = '#89f0ff';
      a.strokeStyle = '#0e1a29';
      a.lineWidth = 3;
      a.beginPath();
      a.moveTo(x - 32, y - 23);
      a.lineTo(x - 15, y - 23);
      a.lineTo(x - 16, y - 11);
      a.lineTo(x - 24, y - 4);
      a.lineTo(x - 31, y - 11);
      a.closePath();
      a.fill();
      a.stroke();
    }
  }
  a.restore();
}

function hud15() {
  let d = guard15;
  if (!d || bout) return;
  let c = urgent15(),
    a = spot15(c);
  $('open15').classList.toggle('active15', !!c);
  $('alert15').textContent = c ? c.name + '・' + a.text : '部署預備兵';
  $('detail15').textContent = c
    ? a.kind === 3
      ? contested(c)
        ? '城門 ' + Math.ceil((c.siege.hp / c.siege.max) * 100) + '%'
        : '守備 ' + Math.ceil(100 - c.breach) + '%'
      : a.name + (a.kind === 1 ? ' 出發 ' : ' 約 ') + a.sec + ' 秒' + (a.kind === 2 ? '抵達' : '')
    : '兵 ' + d.reserve + '　木材 ' + d.wood;
}
function panel15(open) {
  let d = guard15;
  if (
    !d ||
    (open &&
      (game.phase !== 'play' ||
        bout ||
        game.ops14.open ||
        game.cutTime ||
        game.roundEnd ||
        game.climb))
  )
    return;
  d.open = open;
  releaseTechnique();
  keys.clear();
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
  game.last = performance.now();
  $('screen15').hidden = !open;
  if (open) {
    if (ac) ac.suspend();
    d.selected =
      urgent15() ||
      (game.pin?.owned ? game.pin : null) ||
      (game.town?.owned ? game.town : null) ||
      game.homeBase;
    show15();
  } else {
    document.activeElement?.blur();
    if (game.mapOpen) showOrders();
    if (game.phase === 'play') unlock();
    paintMap();
    hud15();
  }
}
function show15() {
  let d = guard15,
    c = d.selected,
    w = c.watch,
    t = spot15(c),
    q = d.plan;
  $('exit15').textContent = game.mapOpen ? '返回軍議　P' : '返回戰場　P';
  $('region15').textContent = game.mission.name + '　' + warTime(game.warClock);
  $('men15').textContent = d.reserve;
  $('wood15').textContent = d.wood;
  $('type15').textContent =
    (c.owned ? '我軍' : '敵軍') + '　／　' + (c.isHome || c.boss ? '本陣' : postNames[c.post]);
  $('name15').textContent = c.name;
  $('supply15').textContent = c.linked ? '補給暢通' : '孤立無援';
  $('supply15').classList.toggle('cut15', !c.linked);
  $('status15').classList.toggle('danger15', !!t);
  let at = c.red,
    teams = onStation(c);
  $('status15').textContent = t
    ? t.name +
      '軍　' +
      (t.kind === 1
        ? t.sec + ' 秒後出發'
        : t.kind === 2
          ? '約 ' + t.sec + ' 秒後抵達'
          : contested(c)
            ? '攻城中　城門 ' + Math.ceil((c.siege.hp / c.siege.max) * 100) + '%'
            : '交戰中　守備 ' + Math.ceil(100 - c.breach) + '%')
    : c.owned
      ? teams.length
        ? '軍團駐守　' + teams.map((f) => f.name).join('、')
        : '暫無敵情　可部署城防'
      : q?.from === c
        ? q.name + '集結中　占領此地可阻止反攻'
        : '敵方控制　守軍 ' + (at?.men || 0) + ' 人';
  $('num15').textContent = c.owned
    ? '駐兵 ' + w.men + ' / 80' + (w.incoming ? '　增援 ' + w.incoming + ' 人' : '')
    : '我軍尚未占領';
  $('tower15').textContent = !c.owned
    ? ''
    : w.tower
      ? '箭樓已落成'
      : w.build
        ? '箭樓施工 ' + Math.ceil(w.build - game.warClock) + ' 秒'
        : '未建箭樓';
  $('bar15').firstElementChild.style.transform = 'scaleX(' + w.men / 80 + ')';
  $('actions15').children[1].querySelector('small').textContent = c.post
    ? '自動齊射，減緩據點失守'
    : '自動齊射，城門耐久增加 25%';
  let labels = [cost15(c) + ' 人', '木材 1', '撤回 ' + w.men + ' 人', '立即回援'];
  Array.from($('actions15').children).forEach((b, i) => {
    let why = valid15(c, i);
    b.disabled = !!why;
    b.lastElementChild.textContent = why || labels[i];
    if (!i && w.incoming)
      b.lastElementChild.textContent = Math.ceil(w.arrive - game.warClock) + ' 秒抵達';
    if (i === 1 && !why) b.lastElementChild.textContent = '木材 1　8 秒';
  });
  let urgent = urgent15(),
    v = spot15(urgent);
  $('intel15').textContent = q
    ? q.name + '正於' + q.from.name + '集結，出發前攻占或孤立該地可阻止反攻。'
    : urgent
      ? v.name + '軍威脅' + urgent.name + '，點選該地即可調兵或回援。'
      : '點選藍色據點部署防禦。補給線中斷時無法增兵或回援。';
  atlas15();
}
$('open15').onclick = $('map15').onclick = () => panel15(true);
$('exit15').onclick = () => panel15(false);
Array.from($('actions15').children).forEach(
  (b, i) => (b.onclick = () => dispatch15(guard15.selected, i)),
);
$('nodes15').onclick = (e) => {
  let b = e.target.closest('[data-node]');
  if (b) {
    guard15.selected = camps()[+b.dataset.node];
    show15();
  }
};
function atlas15() {
  const d = guard15,
    a = $('land15').getContext('2d');
  let sites = camps(),
    points = game.atlas.links.flatMap((r) => r.line);
  let lo = Math.min(...points.map((o) => o.x)),
    hi = Math.max(...points.map((o) => o.x)),
    top = Math.min(...points.map((o) => o.z)),
    end = Math.max(...points.map((o) => o.z));
  let X = (x) => 113 + (708 * (x - lo)) / (hi - lo),
    Y = (z) => 58 + (489 * (z - top)) / (end - top);
  let bg = a.createRadialGradient(465, 305, 52, 465, 305, 542);
  bg.addColorStop(0, game.level === 1 ? '#203643' : '#3c3628');
  bg.addColorStop(1, '#14130f');
  a.fillStyle = bg;
  a.fillRect(0, 0, 952, 666);
  function path(pts, ink, size) {
    a.beginPath();
    for (let [x, y] of pts) a.lineTo(x, y);
    a.lineWidth = size;
    a.strokeStyle = ink;
    a.stroke();
  }
  a.lineCap = 'round';
  a.lineJoin = 'round';
  for (let k = 0; k < 118; k++) {
    let x = ((k * 167 + 81) % 975) - 11,
      z = (k * 93 + 73) % 650,
      y = 12 + ((k * 19) % 30);
    if (game.level === 1) {
      for (let j = 0; j < 4; j++)
        path(
          [
            [x - 27, z + j * 6],
            [x - 12, z + j * 6 - 3],
            [x + 5, z + j * 6 + 1],
            [x + 21, z + j * 6 - 2],
          ],
          '#86c1db17',
          1,
        );
    } else {
      path(
        [
          [x - y, z],
          [x - 0.4 * y, z - y * 0.46],
          [x, z - y],
          [x + y * 0.37, z - y * 0.36],
          [x + y, z],
        ],
        '#dab67928',
        1.4,
      );
      for (let j = 1; j < 6; j++)
        path(
          [
            [x, z - y + j * y * 0.15],
            [x + j * 0.17 * y, z],
          ],
          '#ddbd8821',
          1.5,
        );
    }
  }
  for (let j = 0; j < 955; j += 40) {
    path(
      [
        [j, 0],
        [j, 665],
      ],
      '#ecd9a610',
      1,
    );
    path(
      [
        [0, j],
        [952, j],
      ],
      '#ecd9a610',
      1,
    );
  }
  for (let r of game.atlas.links) {
    let pts = r.line.map((o) => [X(o.x), Y(o.z)]);
    path(pts, '#120d0a', 11);
    path(pts, '#605244', 7);
    if (!r.network) a.setLineDash([6, 8]);
    path(pts, r.network === 1 ? '#64b8db' : r.network === -1 ? '#c96446' : '#c1a975', 3);
    a.setLineDash([]);
  }
  function arrow(nodes) {
    for (let i = 1; i < nodes.length; i++) {
      let x = X(nodes[i - 1].x),
        z = Y(nodes[i - 1].z),
        u = X(nodes[i].x),
        v = Y(nodes[i].z);
      a.save();
      a.translate(x, z);
      a.rotate(atan2(v - z, u - x));
      let w = hypot(x - u, z - v);
      if (w > 8) {
        path(
          [
            [0, 0],
            [w, 0],
          ],
          '#871911',
          11,
        );
        path(
          [
            [0, 0],
            [w, 0],
          ],
          '#f96832',
          5,
        );
        for (let pos = w * 0.5; pos < w - 16; pos += 48)
          path(
            [
              [pos - 9, -9],
              [pos, 0],
              [pos - 9, 9],
            ],
            '#ffba66',
            5,
          );
      }
      a.restore();
    }
  }
  if (d.plan)
    arrow(d.plan.road.a === d.plan.from ? d.plan.road.line : [...d.plan.road.line].reverse());
  for (let f of game.forces) if (!f.blue && f.goal && live(f)) arrow([f, ...f.route]);
  a.save();
  a.translate(891, 60);
  for (let j = 0; j < 4; j++) {
    a.rotate(PI / 2);
    path(
      [
        [-6, 0],
        [0, -28],
        [6, 0],
      ],
      '#c09a62',
      1.7,
    );
  }
  a.fillStyle = '#f0c784';
  a.font = '22px war';
  a.textAlign = 'center';
  a.fillText('北', 0, -34);
  a.restore();
  let x = X(p.x),
    z = Y(p.z);
  if (game.town && hypot(x - X(game.town.x), z - Y(game.town.z)) < 49) {
    x = X(game.town.x) - 47;
    z = Y(game.town.z);
  }
  a.save();
  a.translate(x, z);
  a.rotate(PI / 4);
  a.fillStyle = '#ffe488';
  a.shadowColor = '#ffba36';
  a.shadowBlur = 11;
  a.fillRect(-8, -8, 16, 16);
  a.restore();
  $('nodes15').innerHTML = sites
    .map((c) => {
      let w = c.watch,
        o = spot15(c),
        hint = [w.tower ? '樓' : w.build ? '築' : '', w.men || (w.incoming ? '援' : '')]
          .filter(Boolean)
          .join(' · ');
      return (
        '<button data-node="' +
        c.id +
        '" style="left:' +
        X(c.x) +
        'px;top:' +
        Y(c.z) +
        'px" class="' +
        (c.owned ? 'blue15 ' : '') +
        (c.post ? 'post15 ' : '') +
        (o ? 'threat15' : '') +
        '" aria-pressed="' +
        (c === d.selected) +
        '"><i>' +
        (c.isHome || c.boss ? '帥' : facility[c.post]) +
        '</i><b>' +
        c.name +
        '</b>' +
        (hint ? '<em>' + hint + '</em>' : '') +
        '</button>'
      );
    })
    .join('');
}

export {
  defend15,
  draw15,
  drawGuard15,
  fell15,
  guard15,
  hud15,
  init15,
  landing15,
  panel15,
  priority231,
  spot15,
  tick15,
  trace15,
};

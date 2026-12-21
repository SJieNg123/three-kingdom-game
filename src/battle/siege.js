import { TAU, clamp, cos, dirDistance, hypot, max, min, sin } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { rand } from '../core/random.js';
import { withinHeight } from '../combat/reach.js';
import {
  attack22,
  build17,
  camps,
  changeSpirit,
  city252,
  clearSupport,
  connected,
  conquered,
  contested,
  deck251,
  depth11,
  door251,
  emit,
  enemies,
  fieldPower13,
  heroFeet,
  hitUI,
  hurtHero,
  inFan,
  incident14,
  inner25,
  innerDepth251,
  lateral11,
  layered25,
  leaveWall25,
  missiles,
  msg,
  multipliers,
  onStation,
  outward,
  p,
  report,
  resetWatch252,
  rise252,
  sideOf,
  smallSparks,
  strength,
  strike25,
  strikeBand,
  syncFriends,
  takeLoss,
  tour18,
  within16,
  wreck,
} from './index.js';

function newSiege(c, defend = false, port = null) {
  let maxHP =
    (c.isHome ? 1620 : c.boss ? 1870 : 1250) * (defend ? 1 : [0.87, 1, 1.19][game.difficulty]);
  if (defend && c.watch?.tower) maxHP *= 1.25;
  let state = {
    closed: true,
    defend,
    port: port || c.entries.find((a) => a.dz === 1) || c.entries[0],
    hp: maxHP,
    max: maxHP,
    ram: 480,
    cat: 380,
    dist: 9.1,
    clock: 0,
    swing: 0,
    rock: -1,
    reload: 0,
    counter: null,
    watch: 0,
    reloadDefense: 0,
    boost: 0,
    hit: 0,
    arrowCD: 1,
    volley: 0,
    arrows: [],
    rebuild: 0,
    opened: 0,
    ramCD: 0,
    forced: false,
    archers: [-5.18, -3.12, 3.12, 5.18].map((l, i) => ({
      l: l * door251,
      hp: 2,
      aim: 0,
      next: 2.6 + i * 1.31,
    })),
  };
  c.siege = state;
  return state;
}
function resetSieges() {
  game.climb = null;
  game.climbY = game.gateKick = game.breaches = game.defences = 0;
  for (let q of wreck) q.life = 0;
  for (let c of camps()) {
    c.siege = null;
    resetWatch252(c);
    if (!c.post && !c.owned) newSiege(c);
  }
}
function arriveGate(c) {
  if (!contested(c)) return;
  let s = c.siege;
  if (s.inner) {
    let g = (s.exterior = sideOf(c, p));
    s.port = { ...outward(g, 0, -innerDepth251), dx: g.dx, dz: g.dz, yaw: g.yaw, name: '內城門' };
    for (let e of s.crew) Object.assign(e, outward(s.port, e.l, e.d));
    return;
  }
  if (!s.defend) {
    s.port = sideOf(c, p);
    s.arrows = [];
    for (let e of s.crew || []) Object.assign(e, outward(s.port, e.l, e.d));
  } else s.inside = depth11(s.port, p) < 0;
}
function portBurst(port, l, d, y, force = 1) {
  let q = outward(port, l, d);
  for (let k = 0; k < 52; k++) {
    let a = rand(0, TAU),
      v0 = rand(1, 10) * force;
    emit(
      k % 3 === 0 ? 2 : 0,
      q.x + rand(-0.85, 0.85),
      y + rand(-0.4, 0.4),
      q.z + rand(-0.65, 0.65),
      sin(a) * v0,
      rand(1, 7),
      cos(a) * v0,
      rand(0.29, 1.05),
      k % 3 === 0 ? 2.81 : 0.042,
      k % 3 === 0 ? '#c69e74' : '#ffb849',
    );
  }
}
function woodBlast(port, l, d, full) {
  let pt = outward(port, l, d);
  for (let i = 0; i < (full ? 78 : 24); i++) {
    let q = wreck[i],
      u = rand(-5.67, 5.67) * (full ? door251 : 0.24);
    Object.assign(q, {
      x: pt.x + u * port.dz,
      z: pt.z - u * port.dx,
      y: rand(0.44, full ? 5 * rise252 : 2.16),
      vx: rand(-6, 6),
      vz: rand(-6, 6),
      vy: rand(1, 10),
      w: rand(0.08, 0.31),
      h: rand(0.42, full ? 2.85 : 1.04),
      spin: rand(-9, 9),
      life: rand(1.5, 3.6),
      age: rand(0, 0.26),
    });
  }
  portBurst(port, l, d, 2, 1.23);
  sfx('boom');
  game.gateKick = 0.46;
  game.shake = 0.21;
  game.flash = 0.43;
}

function unseal(c, how) {
  const s = c.siege;
  if (!s.closed) return;
  if (!s.inner) {
    s.port.passed = true;
    s.port.hold = 0;
    s.port.alert = false;
  }
  if (!s.defend && !s.inner && layered25(c)) return inner25(c, s, how);
  if (c === game.town && (s.top25 || game.climb)) leaveWall25(s, true);
  if (c === game.homeBase && s.defend) tour18.challenge.gateLost = true;
  for (const f of game.forces)
    if (f.wait252 === c) {
      f.wait252 = null;
      f.x = c.x;
      f.z = c.z;
    }
  s.closed = false;
  s.watch = 0;
  s.hp = 0;
  s.opened = 0;
  s.forced = how !== '梯' && how !== '搶門';
  s.arrows = [];
  if (c === game.town) {
    syncFriends();
    if (s.forced) woodBlast(s.port, 0, 0, true);
    else {
      note(86, 36, 0.9, 0.7);
      note(402, 120, 0.71, 0.64, 0, 1.6);
      game.shake = 0.08;
    }
    for (let e of enemies) if (e.health > 0) e.wait = max(e.wait, 1.36);
    game.entryTime = 2.5;
    fighter.invul = max(fighter.invul, 1.75);
    msg(
      s.defend
        ? '城門失守　迎擊敵軍'
        : s.inner
          ? '內門已破　攻占城池'
          : s.forced
            ? '城門已破　全軍突擊'
            : '登城成功　開門迎軍',
      2.3,
    );
  }
  if (!s.defend) game.breaches++;
  changeSpirit(c.red, s.defend ? 9 : s.inner ? -8 : -12);
  for (let a of onStation(c)) changeSpirit(a, s.defend ? -8 : 10);
  report(
    c.name + (s.defend ? '城門遭突破' : s.forced ? '城門已破' : '城門由內開啟'),
    s.defend ? -2 : 2,
  );
}
function woundGate(c, amount, how) {
  let s = c.siege;
  if (!s?.closed) return;
  s.hp = max(0, s.hp - amount);
  s.hit = 0.22;
  if (game.town === c) {
    let pt = outward(s.port, how === '衝車' ? -1.28 : 0, 0.49);
    smallSparks(pt, '#ffa832');
    game.shake = max(game.shake, how === '兵刃' ? 0.049 : 0.139);
    note(172, 35, 0.44, 0.67);
    note(930, 90, 0.31, 0.56, 0, 1.82);
    if (how !== '兵刃') portBurst(s.port, -0.77, 0.5, 1.86, 0.59);
  }
  if (s.hp <= 0) unseal(c, how);
}
function hurtMachine(c, key, n) {
  let s = c.siege;
  if (!s.closed || s[key] <= 0) return;
  s[key] = max(0, s[key] - n);
  if (c === game.town) {
    let l = key === 'ram' ? -1.28 : 3.02,
      d = key === 'ram' ? s.dist : 12;
    if (!s[key]) woodBlast(s.port, l, d, false);
    else {
      smallSparks(outward(s.port, l, d), '#f8e772');
      note(124, 38, 0.29, 0.49);
    }
  }
  if (!s.defend) {
    if (!s.ram && !s.rebuild) {
      s.rebuild = 12;
      report(c.name + '衝車損毀，正在整修', -1);
    }
    return;
  }
  if (!s.ram && !s.cat) {
    s.watch = 0;
    game.defences++;
    s.closed = false;
    s.opened = 3;
    s.arrows = [];
    if (c === game.town) {
      game.gate = true;
      game.armyHere = false;
      game.general = null;
      game.entryTime = 1.6;
      clearSupport();
      for (let m of missiles) m.active = false;
      msg('摧毀攻城器械　敵軍撤退', 2.8);
    }
    conquered(c);
  }
}
function siegeAttack(r, damage, radial = false, large = false) {
  if (!contested(game.town)) return false;
  let s = game.town.siege,
    g = s.port,
    landed = false;
  if (s.top25 || s.inner) return strike25(s, r, damage, radial, large);
  function reaches(l, d, y = 0) {
    let t = outward(g, l, d);
    return (
      hypot(t.x - p.x, t.z - p.z) <= r &&
      withinHeight(heroFeet(), y, strikeBand(large)) &&
      (game.guest === 7
        ? large || within16(fighter.move || attack22(false), t)
        : !game.scholar || radial || inFan(p, t, fighter.streak))
    );
  }
  if (s.defend) {
    if (depth11(g, p) > -0.5) {
      for (let [key, l, d] of [
        ['ram', -1.28, s.dist],
        ['cat', 3.02, 12],
      ]) {
        if (s[key] > 0 && reaches(l, d)) {
          hurtMachine(game.town, key, damage);
          landed = true;
          hitUI(s, {
            title: key === 'ram' ? '衝車' : '投石機',
            unit: '攻城軍團',
            key,
            total: key === 'ram' ? 480 : 380,
          });
        }
      }
    }
  } else {
    let x = clamp(lateral11(g, p), -5.91 * door251, 5.91 * door251);
    for (let a of s.archers)
      if (a.hp && reaches(a.l, 1.15 * city252, deck251)) {
        a.hp = max(0, a.hp - (large ? 2 : 1));
        landed = true;
        hitUI(a, { title: '弓箭兵', unit: '城樓守軍', key: 'hp', total: 2 });
        if (!a.hp) {
          portBurst(g, a.l, 1.15 * city252, deck251 + 0.25, 0.42);
          game.kills++;
        }
      }
    if (reaches(x, 0.55)) {
      woundGate(game.town, damage * 0.72, '兵刃');
      landed = true;
    }
  }
  if (landed) {
    build17(6);
    game.energy = min(100, game.energy + 4);
    game.combo++;
    game.comboTime = 3.35;
    game.record = max(game.record, game.combo);
    game.pop = 0.17;
  }
  return true;
}
function aimVolley(s, who, focused = false) {
  let g = s.port;
  for (let a of s.archers) {
    if (!a.hp) continue;
    let o = outward(g, a.l, 1.12 * city252),
      t = who === 'hero' ? p : who === 'ram' ? outward(g, -1.28, s.dist) : outward(g, 3.02, 12);
    let d = max(1, dirDistance(o, t));
    s.arrows.push({
      who,
      focused,
      x: o.x,
      z: o.z,
      y: deck251 + 1.05,
      tx: t.x,
      tz: t.z,
      ty: who === 'hero' ? 1.22 + game.ride + game.climbY : 1.45,
      duration: 0.35 + d / 21,
      t: 0,
    });
    a.aim = 0.5;
    if (who === 'hero') break;
  }
  note(1900, 310, 0.29, 0.19, 0, 1.68);
}
function bowTick(c, dt) {
  let s = c.siege,
    g = s.port;
  s.arrowCD -= dt;
  if (s.arrowCD <= 0 && s.archers.some((a) => a.hp)) {
    s.volley++;
    let target = s.defend
      ? s.ram > 0
        ? 'ram'
        : 'cat'
      : s.volley % 3 === 0 && s.ram > 0
        ? 'ram'
        : 'hero';
    if (target === 'hero') {
      let a = s.archers.shift();
      s.archers.push(a);
    }
    aimVolley(s, target);
    s.arrowCD = s.defend ? 2.3 : c.linked ? 1.51 : 2.22;
  }
  for (let a of s.archers) a.aim = max(0, a.aim - dt);
  for (let a of s.arrows) {
    a.t += dt / a.duration;
    if (a.t >= 1) {
      if (a.who === 'hero') {
        if (!game.climb && fighter.jumpY < 1.21 && hypot(p.x - a.tx, p.z - a.tz) < 1.01)
          hurtHero(
            4.45 * multipliers[game.difficulty] * (incident14(0) ? 0.5 : 1),
            true,
            false,
            true,
          );
      } else hurtMachine(c, a.who, a.focused ? 29.7 : s.defend ? 2.2 : incident14(0) ? 7.5 : 15);
    }
  }
  s.arrows = s.arrows.filter((a) => a.t < 1);
}
function siegeShot(s) {
  if (!s.cat || s.reload > 0 || s.rock >= 0) return;
  s.rock = 0;
  s.reload = s.defend ? 8.5 : connected(game.town, true) ? 7 : 11;
  note(171, 508, 0.42, 0.59, 0, 1.35);
}
function machineTick(c, dt) {
  const s = c.siege;
  if (
    !s.inner &&
    !s.defend &&
    !s.top25 &&
    !s.port.alert &&
    !s.boost &&
    s.rock < 0 &&
    !game.automatic
  )
    return;
  if (s.top25) {
    s.hit = max(0, s.hit - dt);
    bowTick(c, dt);
    return;
  }
  if (game.climb && !s.defend) return;
  s.watch = game.speed > 0.26 || game.ult >= 0 ? 0 : max(0, s.watch - dt);
  if (s.counter) {
    let q = s.counter;
    q.t += dt / 1.18;
    if (q.t >= 1) {
      s.counter = null;
      if (s[q.who]) {
        hurtMachine(c, q.who, 156);
        portBurst(
          s.port,
          q.who === 'ram' ? -1.28 : 3.02,
          q.who === 'ram' ? s.dist : 12,
          1.44,
          0.78,
        );
        sfx('boom');
        game.shake = 0.115;
      }
      if (!s.closed) return;
    }
  }
  s.clock += dt;
  s.hit = max(0, s.hit - dt);
  s.boost = max(0, s.boost - dt);
  s.ramCD = max(0, s.ramCD - dt);
  s.reload = max(0, s.reload - dt);
  if (s.rebuild > 0) {
    s.rebuild = max(0, s.rebuild - dt);
    if (!s.rebuild) {
      s.ram = 480;
      s.dist = 9.1;
      report(c.name + '衝車整修完成', 1);
    }
  }
  if (s.rock >= 0) {
    s.rock += dt;
    if (s.rock >= 1.67) {
      s.rock = -1;
      if (!s.defend) {
        let a = s.archers.find((a) => a.hp);
        if (a) {
          a.hp = 0;
          portBurst(s.port, a.l, city252, deck251 + 0.5, 0.57);
          game.kills++;
        }
      }
      woundGate(c, s.defend ? 169 : 284, '投石');
      sfx('boom');
    }
  }
  if (!s.closed) return;
  if (s.ram > 0) {
    let movement = s.boost ? 2.7 : 1;
    if (s.dist > 3.61) s.dist = max(3.61, s.dist - dt * movement * 1.05);
    else {
      let old = s.swing;
      s.swing += (dt * (s.boost ? 1.68 : 1)) / (s.defend ? 3.67 : 3.21);
      if (old < 0.72 && s.swing >= 0.72) woundGate(c, s.defend ? 133 : s.boost ? 236 : 146, '衝車');
      if (s.swing >= 1) s.swing--;
    }
  }
  if (!s.closed) return;
  if (s.defend || game.automatic || (onStation(c).length && s.clock > 6)) siegeShot(s);
  bowTick(c, dt);
}
function distantSiege(c, dt) {
  let s = c.siege,
    teams = onStation(c),
    foe = c.red;
  if (!s.defend && !teams.length) return;
  s.clock += dt;
  let power = s.defend
    ? strength(foe) * multipliers[game.difficulty]
    : teams.reduce((n, f) => n + strength(f) * fieldPower13(f, foe), 0);
  let assault = power * (s.ram > 0 ? 27 : 0) + power * (s.cat > 0 ? 17 : 0);
  let defense = s.defend
    ? teams.reduce((n, f) => n + strength(f) * fieldPower13(f, foe), 0)
    : strength(foe);
  if (!s.defend) {
    for (let f of teams) takeLoss(f, (dt * 0.42 * defense) / teams.length);
    if (!s.ram && s.rebuild > 0) {
      s.rebuild -= dt;
      if (s.rebuild <= 0) {
        s.ram = 480;
        s.rebuild = 0;
      }
    }
  } else if (defense > 0) {
    hurtMachine(c, s.ram ? 'ram' : 'cat', dt * defense * 5);
  }
  if (s.closed && assault) woundGate(c, dt * assault, '攻城');
}
const ladderX = -4.38 * city252;

export {
  aimVolley,
  arriveGate,
  distantSiege,
  hurtMachine,
  ladderX,
  machineTick,
  newSiege,
  portBurst,
  resetSieges,
  siegeAttack,
  siegeShot,
  unseal,
  woodBlast,
  woundGate,
};

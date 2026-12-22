import * as T from 'three';
import { $, FIGURE, Model, camera, gold, matte, rgb, v, wood } from '../render/kit.js';
import { PI, abs, clamp, cos, dirDistance, hypot, max, min, sin, sqrt } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  BOLT23,
  BOW,
  FRIENDS,
  IRON23,
  RIDER23,
  SPEAR,
  SQUAD,
  allyBlue,
  allySteel,
  batch,
  beats13,
  bonus13,
  captainDefense,
  changeSpirit,
  charging13,
  clash,
  collide252,
  contested,
  dealFallen,
  dmg,
  drawGuard15,
  emit,
  enemies,
  fallen231,
  flush,
  friendsPool,
  front23,
  gear,
  grouping13,
  guard231,
  hurl,
  joint,
  leaders13,
  lineOrigin13,
  live,
  matchup13,
  moralePower231,
  news231,
  obstruct17,
  onCaptainDeath,
  onStation,
  p,
  parts,
  position13,
  put,
  rescue14,
  resistance,
  roles13,
  routing13,
  shadows,
  signal,
  slots13,
  station13,
  strength,
  supplyPower,
  takeLoss,
} from './index.js';

function joinCompany(f) {
  if (
    !game.town ||
    !live(f) ||
    !f.blue ||
    game.friendly.some((s) => s.army === f && s.sector === game.town)
  )
    return;
  let center = game.blueArmy.indexOf(f),
    pos = center === 0 ? 0 : center === 1 ? -5 : 5;
  f.anchor13 = null;
  for (let i = 0; i < SQUAD; i++) {
    let s = friendsPool[center * SQUAD + i],
      side = i % 2 ? -1 : 1;
    Object.assign(s, {
      army: f,
      sector: game.town,
      x: game.town.x + pos + (i ? side * (2.98 + Math.floor((i - 1) / 4) * 1.71) : -2.65),
      z: game.town.z + (game.town.isHome ? 8 : 5.7) + (i % 4 < 2 ? -0.55 : 2.1) + rand(-0.6, 0.6),
      y: 0,
      dir: 0,
      run: 0,
      charge: 0,
      wait: rand(0.12, 0.69),
      kind: roles13[i],
      tx13: null,
      tz13: null,
      rush13: 0,
      size: i ? 1 : 1.25,
      mode: 0,
      guard: 0,
      leader: !i,
      health: i ? 94 : 620,
      respawn: 0,
      think: 0,
      aim: null,
      tilt: 0,
      roll: 0,
      rockCharge: 0,
    });
    if (!contested(game.town)) {
      let a = lineOrigin13(
        f,
        game.town,
        onStation(game.town).indexOf(f),
        onStation(game.town).length,
      );
      a.sin = sin(a.yaw);
      a.cos = cos(a.yaw);
      position13(s, f);
      s.x = s.tx13;
      s.z = s.tz13;
      s.dir = a.yaw;
    }
    game.friendly.push(s);
  }
}
function syncFriends() {
  game.friendly.length = 0;
  if (game.town) for (let f of onStation(game.town)) joinCompany(f);
  for (let e of enemies) {
    e.mark = null;
    e.pickAt = 0;
  }
}
function soldierTarget(e) {
  if (
    !game.friendly.length ||
    e.id % 4 === 0 ||
    ((e.kind === BOW || e.kind === BOLT23) && e.id % 2 === 0)
  )
    return p;
  if (e.mark && (!activeFriend(e.mark) || e.mark.sector !== game.town)) e.mark = null;
  if (e.pickAt > game.time) return e.mark || p;
  e.pickAt = game.time + rand(0.3, 0.65);
  let best = (e.x - p.x) ** 2 + (e.z - p.z) ** 2;
  best *= e.id % 3 === 0 ? 2.2 : 0.88;
  let target = null;
  for (let s of game.friendly)
    if (activeFriend(s)) {
      let d = (s.x - e.x) ** 2 + (s.z - e.z) ** 2;
      if (beats13(e.kind, s.kind)) d *= 0.59;
      if (s.leader && game.town.red?.spirit >= 60) d *= 0.66;
      if (d < best) {
        target = s;
        best = d;
      }
    }
  e.mark = target;
  return target || p;
}
function activeFriend(s) {
  return (
    s.army.at === game.town &&
    s.sector === game.town &&
    s.health > 0 &&
    live(s.army) &&
    s.slot < s.army.men
  );
}
function smallSparks(o, color) {
  for (let i = 0; i < 4; i++)
    emit(0, o.x, 1.25, o.z, rand(-3, 3), rand(0.8, 4), rand(-3, 3), 0.22, 0.028, color);
}
function hurtFriend(s, value, e = null) {
  if (!activeFriend(s)) return;
  if (e && game.town?.red) {
    value *=
      matchup13(e.kind, s.kind) * bonus13(game.town.red, e.kind) * (s.army.form === 1 ? 0.73 : 1);
    if (s.guard && e.kind !== SPEAR && !(s.army.spirit < 40 && e.kind >= RIDER23)) {
      value *= 0.28;
      clash(s, 1.14);
    }
  }
  s.health -= value / guard231(s.army);
  smallSparks(s, '#70ceff');
  if (s.health <= 0) {
    let f = s.army;
    takeLoss(f, s.leader ? 20 : 1);
    if (s.leader) {
      changeSpirit(f, -18);
      news231('折旗', f.name + '負傷退陣，士氣 −18', -1);
    }
    s.respawn = (s.leader ? 15 : 3) * (f.starving ? 3 : !f.inSupply ? 1.8 : 1);
  }
}
function allyStrike(s, e, arrow = false) {
  if (
    !e ||
    e.health <= 0 ||
    (!arrow && dirDistance(s, e) > 3.55) ||
    (e === game.general && game.cutTime > 0)
  )
    return;
  if (e === game.general && e.body.roll > 0) return;
  let block = e.guard > 0 && s.kind !== SPEAR && (e.kind !== IRON23 || front23(e, s));
  let hit =
    bonus13(s.army, s.kind) *
    (e === game.general ? 1 : matchup13(s.kind, e.kind)) *
    signal(game.town, true) *
    supplyPower(s.army) *
    (s.leader ? 107 : 38) *
    moralePower231(s.army) *
    (block ? 0.23 : 1);
  smallSparks(e, block ? '#87e0ff' : '#ffbc62');
  if (e === game.general) {
    e.health = max(e.champion != null ? 1 : 0, e.health - dmg(hit * 0.61, captainDefense(e)));
    if (e.health <= 0) onCaptainDeath(e, true);
    return;
  }
  e.health -= dmg(hit, resistance(e));
  if (e.health <= 0) {
    fallen231(e);
    rescue14(e);
    dealFallen(game.town, 1);
    game.aidKills++;
    hurl(e, s, 2.8);
    e.vy = 3.66;
  } else if (s.leader && !block && e.mode === 0) {
    hurl(e, s, 3);
    e.vy = 3.85;
    e.downFor = 0.28;
  }
}
function friendsStep(dt) {
  if (!game.town || game.roundEnd) return;
  let red = game.town.red;
  game.redDrive = red ? strength(red) : 1;
  game.redDef = guard231(red);
  game.redPower = moralePower231(red) * signal(game.town, false) * supplyPower(red);
  leaders13(dt, game.town);
  for (let s of game.friendly) {
    let f = s.army;
    if (!live(f) || f.at !== game.town || s.slot >= f.men) continue;
    if (s.health <= 0) {
      if ((s.respawn -= dt) > 0) continue;
      s.health = s.leader ? 620 : 94;
      s.x = game.town.x + rand(-6, 6);
      s.z = game.town.z + 18;
      s.charge = 0;
      s.aim = null;
    }
    const ox = s.x,
      oz = s.z;
    station13(s, dt);
    if (!game.town.post) collide252(game.town, s, ox, oz, 0.4, true);
  }
  for (let i = 0; i < game.friendly.length; i++) {
    let a = game.friendly[i];
    if (!activeFriend(a)) continue;
    for (let j = i + 1; j < game.friendly.length; j++) {
      let b = game.friendly[j];
      if (!activeFriend(b)) continue;
      let x = b.x - a.x,
        z = b.z - a.z,
        d = x * x + z * z;
      if (d < 1 && d > 0.0001) {
        let k = (1 / sqrt(d) - 1) * 0.39;
        a.x -= k * x;
        b.x += k * x;
        a.z -= k * z;
        b.z += k * z;
      }
    }
  }
}
const livery = (() => {
  let b = new Model();
  b.cyl('#127fee', 0, 0.057, 0, 0.234, 0.339, 0.38, 8, 0.89);
  b.cyl('#94edff', 0, -0.098, 0, 0.33, 0.345, 0.041, 8, 0.89);
  b.box('#087ccc', 0, 0.51, 0.22, 0.51, 0.22, 0.086);
  b.box('#9be9ff', 0, 0.55, 0.267, 0.45, 0.046, 0.015);
  b.line('#5acaff', v(0, 1.04, 0), v(0.051, 1.22, 0.22), 0.095, 0.051);
  b.line('#1885ef', v(0.05, 1.22, 0.22), v(0.08, 1, 0.51), 0.083, 0.026);
  for (let s of [-1, 1]) b.cyl('#157ae1', 0.31 * s, 0.566, 0, 0.139, 0.193, 0.14, 7);
  return batch(b.geo(), matte, FRIENDS);
})();
const commandFlags = (() => {
  let b = new Model();
  b.cyl(wood, -0.29, 0.87, 0.31, 0.022, 0.031, 2.15, 6);
  b.cyl(gold, -0.29, 2, 0.31, 0.001, 0.071, 0.21, 5);
  b.box('#0764c2', -0.62, 1.47, 0.31, 0.624, 0.84, 0.058);
  for (let h of [1.082, 1.863]) b.box(gold, -0.62, h, 0.31, 0.65, 0.053, 0.066);
  b.box('#cbf6ff', -0.62, 1.48, 0.31, 0.328, 0.328, 0.069, 0, 0, 0.785);
  b.box('#194081', -0.62, 1.48, 0.31, 0.187, 0.187, 0.073, 0, 0, 0.785);
  return batch(b.geo(), matte, 8);
})();
const blueDots = batch(
  new T.OctahedronGeometry(1),
  new T.MeshBasicMaterial({ color: 0x6fecff }),
  FRIENDS,
);
const unitTags = Array.from({ length: 4 }, () => {
  let el = document.createElement('span');
  el.className = 'friendlyTag';
  $('hud').appendChild(el);
  return el;
});
function drawFriends(i) {
  let j = 0,
    k = 0;
  for (let tag of unitTags) tag.hidden = true;
  function show(s, x, z, dir, run, charge, leader, f, far = false) {
    let dx = x - p.x,
      dz = z - p.z,
      hx = camera.position.x - p.x,
      hz = camera.position.z - p.z;
    let along = (hx * dx + hz * dz) / max(0.1, hypot(hx, hz)),
      side = abs(hz * dx - hx * dz) / max(0.1, hypot(hx, hz));
    if (game.ult >= 0 && obstruct17({ x, z })) return;
    if (
      (game.lift13 < 0.28 &&
        ((along > 0.5 && along < hypot(hx, hz) + 1 && side < 1.64) ||
          side > 19 - along ||
          along > 11)) ||
      j >= FRIENDS
    )
      return;
    let sz = (leader ? 1.22 : 0.96) * FIGURE,
      c = charging13(f) ? allySteel : leader ? allySteel : allyBlue,
      step = 0.47 * sin(run),
      swing = sin(clamp((charge - 0.15) / 0.5) * PI);
    put(shadows, i + 1, x, 0.016, z, 1.57 * sz, 1.22 * sz, 1, '#101523', false, -PI / 2);
    put(
      parts[0],
      i,
      x,
      (0.79 - 0.25 * step * step) * sz,
      z,
      sz,
      sz,
      sz,
      c,
      false,
      -0.19 * swing,
      dir,
      0,
    );
    joint(livery, j, 0, 0, 0, 0, 0, 0, rgb('#ffffff'));
    if (leader) {
      joint(commandFlags, k++, 0, 0, 0, 0, 0.24 * sin(game.time * 4), 0, rgb('#ffffff'));
      let tag = unitTags[game.blueArmy.indexOf(f)],
        q = v(x, 3.41, z).project(camera);
      if (
        !far &&
        q.z > 0 &&
        q.z < 1 &&
        abs(q.x) < 0.61 &&
        q.y < 0.58 &&
        q.y > -0.46 &&
        !game.cutTime &&
        game.ult < 0
      ) {
        tag.hidden = false;
        tag.style.left = 960 + q.x * 960 + 'px';
        tag.style.top = 510 - q.y * 540 + 'px';
        tag.textContent =
          f.name +
          (charging13(f) ? '・衝鋒' : routing13(f) ? '・潰逃' : grouping13(f) ? '・集結' : '');
      }
    }
    for (let h = 0; h < 2; h++)
      joint(
        parts[1],
        2 * i + h,
        h ? 0.141 : -0.141,
        0.027,
        0,
        h ? step : -step,
        0,
        h ? 0.105 : -0.105,
        c,
      );
    gear(s, i, c);
    put(blueDots, j++, x, leader ? 2.76 : 2.08, z, 0.082, 0.12, 0.082, null);
    i++;
  }
  for (let s of game.friendly)
    if (activeFriend(s)) show(s, s.x, s.z, s.dir, s.run, s.charge, s.leader, s.army);
  for (let f of game.blueArmy)
    if (live(f) && f.goal && dirDistance(f, p) < 36) {
      for (let n = 0; n < min(9, f.men); n++) {
        let [u, w] = slots13[f.form][n];
        let x = f.x + cos(f.dir) * u + sin(f.dir) * w,
          z = f.z - sin(f.dir) * u + cos(f.dir) * w;
        show(
          { kind: roles13[n], id: n, charge: 0, run: game.time * 12 + n },
          x,
          z,
          f.dir,
          game.time * 12 + n,
          0,
          n === 1,
          f,
          true,
        );
      }
    }
  drawGuard15(show);
  flush(livery, j);
  flush(blueDots, j);
  flush(commandFlags, k);
  return i;
}

const warTime = (n) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ' : ' + String(Math.floor(n % 60)).padStart(2, '0');

export {
  activeFriend,
  allyStrike,
  blueDots,
  commandFlags,
  drawFriends,
  friendsStep,
  hurtFriend,
  joinCompany,
  livery,
  smallSparks,
  soldierTarget,
  syncFriends,
  unitTags,
  warTime,
};

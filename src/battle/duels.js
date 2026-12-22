// A cloth-and-gold field marking and a cheering crowd reuse the infantry batches.
import * as T from 'three';
import { $, FIGURE, camera, canvas, group, mesh, rgb, scene, tex } from '../render/kit.js';
import {
  PI,
  TAU,
  abs,
  atan2,
  clamp,
  cos,
  dirDistance,
  hypot,
  lerp,
  max,
  min,
  sin,
  smooth,
} from '../core/math.js';
import {
  TIMING,
  cancelTechnique,
  clearParry,
  isHurt,
  openParry,
  raiseGuard,
  releaseTechnique,
  takeParry,
  useCounter,
} from '../combat/rules.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note, sfx } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  BANNER,
  BOW,
  FRIENDS,
  SHIELD,
  SPEAR,
  SWORD,
  allyBlue,
  angleDelta,
  art16,
  averageSpirit,
  blueDots,
  canCast17,
  cancel23,
  capture,
  changeSpirit,
  chest19,
  clearSupport,
  commandFlags,
  contested,
  emit,
  enemies,
  flashes,
  flush,
  follow,
  gear,
  gust,
  joint,
  keys,
  live,
  livery,
  missiles,
  mode,
  obstacles,
  p,
  parry17,
  particles,
  parts,
  playerId,
  put,
  report,
  resetCamera,
  shadows,
  squalls,
  syncKnock,
  tour18,
  unitTags,
  warriorNames,
} from './index.js';

const arena12 = (() => {
  const root = group(scene),
    ctx = canvas(1024, 1024);
  ctx.translate(512, 512);
  function arc(r, w, color, start = 0, end = TAU) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.arc(0, 0, r, start, end);
    ctx.stroke();
  }
  arc(466, 39, '#30100599');
  arc(465, 23, '#8e2113dd', -PI * 0.5, PI * 0.5);
  arc(465, 23, '#113b63dc', PI * 0.5, PI * 1.5);
  for (let i of [443, 450, 480, 488]) arc(i, i === 443 ? 5 : 2, '#ffe08e');
  for (let j = 0; j < 48; j++) {
    ctx.rotate(TAU / 48);
    ctx.strokeStyle = '#ffd381';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-17, 458, 34, 14);
    if (j % 6 === 0) {
      ctx.save();
      ctx.translate(0, 464);
      ctx.rotate(PI / 4);
      ctx.fillStyle = '#2c100b';
      ctx.fillRect(-19, -19, 38, 38);
      ctx.strokeRect(-19, -19, 38, 38);
      ctx.fillStyle = '#efc56a';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 0.44;
  arc(156, 7, '#733514');
  arc(170, 3, '#793014');
  for (let j = 0; j < 8; j++) {
    ctx.rotate(PI / 4);
    for (let i = 0; i < 3; i++) {
      let y = 179 + 13 * i;
      ctx.fillStyle = '#5c220f';
      if (j & (1 << i)) {
        ctx.fillRect(-40, y, 35, 9);
        ctx.fillRect(5, y, 35, 9);
      } else ctx.fillRect(-40, y, 80, 9);
    }
  }
  ctx.fillStyle = '#712409';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '208px war';
  ctx.fillText('武', 0, 8);
  let floor = mesh(
    new T.PlaneGeometry(19.12, 19.12),
    new T.MeshBasicMaterial({ transparent: true, map: tex(ctx), depthWrite: false }),
    root,
    false,
  );
  floor.rotation.x = -PI / 2;
  root.visible = false;
  return root;
})();
const red12 = new T.Color(2.93, 0.72, 0.55);
function crowd12() {
  let b = bout,
    i = 0,
    blueCount = 0,
    nFlags = 0;
  for (let t of unitTags) t.hidden = true;
  for (let k = 0; k < 112; k++) {
    let a = (TAU * ((k % 56) + (k >= 56 ? 0.5 : 0))) / 56;
    let radius = (k >= 56 ? 11.61 : 9.87) + 0.1 * sin(k * 1.05);
    let x = b.x + sin(a) * radius,
      z = b.z + cos(a) * radius;
    let dx = x - camera.position.x,
      dz = z - camera.position.z,
      d = dirDistance(camera.position, { x, z });
    let forward = -dx * sin(follow.view) - dz * cos(follow.view);
    if (
      d < 3.42 ||
      forward <= 2.25 ||
      abs(dx * cos(follow.view) - dz * sin(follow.view)) > forward * 1.15 + 1
    )
      continue;
    if (!game.cutTime && forward < 6.7 && abs(dx * cos(follow.view) - dz * sin(follow.view)) < 5.6)
      continue;
    if (obstacles.some((o) => hypot(x - o.x, z - o.z) < o.r + 0.12)) continue;
    let blue = sin(a - 0.03) < 0,
      cheer = b.done && blue === (b.done === 'win') ? 1.8 : 1;
    let lift = 0.5 + 0.5 * sin(game.time * 5.7 + floorOffset(k) + sin(a * 4) * 1.76),
      sc = (0.95 + 0.065 * cos(k * 122)) * FIGURE;
    let flag = k % 7 === 3 && k >= 56,
      kind = flag ? (blue ? SPEAR : BANNER) : k % 5 === 0 ? SHIELD : k % 3 === 0 ? SPEAR : SWORD;
    let c = blue ? allyBlue : red12;
    put(shadows, i + 1, x, 0.024, z, 1.5 * FIGURE, 1.14 * FIGURE, 1, '#1d0f0c', false, -PI / 2);
    put(
      parts[0],
      i,
      x,
      0.79 * sc + 0.066 * lift * cheer,
      z,
      sc,
      sc,
      sc,
      c,
      false,
      -0.09 * lift,
      a + 0.13 * sin(game.time * 2.5 + k),
      0.027 * cos(k + game.time * 4),
    );
    for (let m = 0; m < 2; m++)
      joint(parts[1], 2 * i + m, m ? 0.14 : -0.14, 0.03, 0, m ? 0.1 : -0.1, 0, m ? 0.16 : -0.16, c);
    if (blue && blueCount < FRIENDS) {
      joint(livery, blueCount++, 0, 0, 0, 0, 0, 0, rgb('#ffffff'));
      if (flag && nFlags < 4)
        joint(
          commandFlags,
          nFlags++,
          0,
          0,
          0,
          0,
          sin(game.time * 3) * 0.28,
          sin(game.time * 5 + k) * 0.2,
          rgb('#ffffff'),
        );
    }
    gear(
      {
        id: k,
        kind,
        run: game.time + k,
        guard: 0,
        charge: 0.08 + lift * 0.26,
        raising: game.time * 0.42 + k,
      },
      i,
      c,
    );
    i++;
  }
  flush(livery, blueCount);
  flush(blueDots, 0);
  flush(commandFlags, nFlags);
  return i;
}
function floorOffset(k) {
  return ((k * 23) % 17) * 0.17;
}

// Duels have their own combat clock. The strategic simulation and both
// formations stay intact until the crowd releases the two combatants.
let bout = null;
game.wins12 = 0;
game.losses12 = 0;
const limit12 = 45,
  radius12 = 8.25;
function offer12() {
  return !!(
    game.phase === 'play' &&
    !game.mapOpen &&
    !bout &&
    !game.roundEnd &&
    !game.cutTime &&
    !game.climb &&
    !game.gate &&
    !game.broken &&
    game.town?.red &&
    !contested(game.town) &&
    game.general?.health > 0 &&
    !game.general.challenged
  );
}
function clear12() {
  bout = null;
  taunt12 = null;
  clearParry();
  arena12.visible = false;
  $('hud').classList.remove('duelling');
  $('invite12').hidden = $('duel12').hidden = true;
}
// An enemy officer may call the hero out instead of waiting to be challenged.
// Named champions do so out of pride. Others do when their side's morale trails
// ours, as a gamble to turn the battle. Each officer calls out at most once. The
// hero answers with E; staying silent or walking away counts as refusing, which
// costs our side morale. The call lapses without a cost when the duel can no
// longer happen (a cutscene, the officer falls, the hero is already duelling).
const TAUNT12 = Object.freeze({
  delay: 3, // seconds the hero must stand within reach before the call
  answer: 5, // seconds to answer
  gap: 15, // morale lead of ours that makes an ordinary officer call out
  cost: 5, // morale each side gains or loses when the hero refuses
});
let taunt12 = null;
function tauntReason12(g) {
  if (g.champion != null) return 'pride';
  if (averageSpirit(true) - averageSpirit(false) >= TAUNT12.gap) return 'desperate';
  return '';
}
function tauntTick12(dt) {
  if (taunt12) {
    if (bout || !offer12() || taunt12.g !== game.general) {
      taunt12 = null;
      return;
    }
    if (game.automatic) {
      challenge12(true);
      return;
    }
    taunt12.left -= dt;
    if (taunt12.left <= 0) refuse12();
    return;
  }
  let g = game.general;
  if (!offer12() || g.taunted) return;
  // Time counts only while the hero could answer, so it pauses during a stagger.
  if (within12()) g.tauntWait = (g.tauntWait || 0) + dt;
  if ((g.tauntWait || 0) < TAUNT12.delay) return;
  let reason = tauntReason12(g);
  if (!reason) return;
  g.taunted = true;
  taunt12 = { g, reason, left: TAUNT12.answer };
  report(g.name + (reason === 'pride' ? '傲然叫陣' : '不甘敗退，陣前叫陣'), -1);
  note(196, 98, 0.9, 0.55);
  note(147, 73, 1.1, 0.4, 0.18);
}
function refuse12() {
  let g = taunt12.g;
  taunt12 = null;
  for (let f of game.forces) if (live(f)) changeSpirit(f, f.blue ? -TAUNT12.cost : TAUNT12.cost);
  report('拒絕' + g.name + '的單挑，我軍士氣下降', -1);
}
function within12() {
  return (
    offer12() &&
    dirDistance(game.general, p) < 16 &&
    game.ult < 0 &&
    fighter.jumpY === 0 &&
    !isHurt() &&
    game.blown <= 0
  );
}
function silence12() {
  clearSupport();
  for (let m of missiles) m.active = false;
  for (let f of flashes) f.life = 0;
  for (let q of squalls) q.life = 0;
  for (let a of particles) a.life = 0;
  for (let e of enemies) {
    cancel23(e);
    e.charge = e.rockCharge = e.raising = 0;
    e.wait = max(0.85, e.wait);
    e.mark = null;
  }
}
function challenge12(auto = false) {
  if (!within12()) return false;
  taunt12 = null;
  cancelTechnique();
  clearParry();
  let g = game.general;
  if (!auto && game.automatic) mode(false);
  let b = (bout = {
    g,
    x: game.town.x,
    z: game.town.z,
    wasMounted: game.mounted,
    left: limit12,
    intro: 1.32,
    done: '',
    out: 0,
    turn: 0,
    alert: 0,
    drum: 0,
    axis: -0.95,
    yaw: 0,
  });
  Object.assign(g, {
    challenged: true,
    x: b.x + 2.91,
    z: b.z - 2.08,
    dir: PI + b.axis,
    wait: 0.74,
    guard: 0,
    guardWait: 2.2,
    charge: 0,
    attack: 0,
    cast: -1,
    knockTime: 0,
    airTime: 0,
    blockPose: 0,
    notice: 0,
    contact: false,
  });
  g.body.roll = g.body.evade = g.body.stun = 0;
  syncKnock(g);
  Object.assign(p, { x: b.x - 2.91, z: b.z + 2.08, dir: b.axis });
  resetCamera();
  follow.yaw = follow.view = 0;
  game.mounted = game.charging = fighter.blocking = fighter.running = false;
  game.runClock =
    game.ride =
    game.rideBob =
    fighter.guardLeft =
    fighter.guardPose =
    fighter.attack =
    fighter.jumpBuffer =
    fighter.jumpV =
    fighter.jbuf =
    fighter.kbuf =
    game.hitStop =
    game.combo =
    game.comboTime =
    fighter.guardGlow =
    game.speed =
    fighter.streak =
    fighter.step =
    game.landTime =
    game.shake =
    game.notify =
      0;
  fighter.invul = 0.16;
  game.wave = -1;
  releaseTechnique();
  keys.clear();
  silence12();
  arena12.position.set(b.x, 0.036, b.z);
  arena12.visible = true;
  note(178, 39, 0.87, 0.93);
  note(237, 49, 0.55, 0.48, 0.49);
  note(270, 550, 0.53, 0.36, 0.13, 0, 'triangle');
  report(g.name + '應戰，兩軍退至陣外');
  return true;
}
function resolve12(result) {
  let b = bout;
  if (!b || b.done) return;
  let win = result === 'win',
    delta = win ? 10 : -10;
  b.done = result;
  b.out = win ? 3 : 2.45;
  if (win) game.wins12++;
  else game.losses12++;
  if (!win && b.g.champion != null) tour18.challenge.missed = true;
  if (win && game.wins12 === 1) chest19();
  // The defeated officer already settles the local swing in officerLost.
  for (let f of game.forces)
    if (live(f) && !(win && (f === game.town.red || (f.blue && f.at === game.town))))
      changeSpirit(f, f.blue ? delta : -delta);
  report(
    (win ? '單挑勝利，擊敗' : result === 'time' ? '單挑逾時，未能擊敗' : '單挑敗北，負於') +
      b.g.name +
      '，全軍士氣' +
      (win ? '上升' : '下降'),
    win ? 2 : -2,
  );
  for (let a of missiles) a.active = false;
  releaseTechnique();
  keys.clear();
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
  if (!win) {
    note(169, 35, 1.4, 0.9);
    note(187, 59, 1.57, 0.56, 0.24);
  } else {
    for (let i = 0; i < 4; i++)
      note(271 * 1.23 ** i, 272 * 1.23 ** i, 0.85, 0.26, 0.13 * i, 0, 'triangle');
  }
}
function release12() {
  cancelTechnique();
  let b = bout;
  for (let e of [...enemies, ...game.friendly]) {
    let x = e.x - b.x,
      z = e.z - b.z,
      d = hypot(x, z);
    if (d < 10) {
      let a = d > 0.1 ? atan2(x, z) : e.id * 2.4,
        r = 10 + (e.id % 7) * 0.61;
      e.x = b.x + r * sin(a);
      e.z = b.z + r * cos(a);
    }
  }
  silence12();
  let g = b.g;
  g.charge = g.attack = g.guard = 0;
  g.cast = -1;
  g.wait = 1.1;
  if (b.wasMounted && game.hp > 0) game.mounted = true;
  p.dir = atan2(p.x - g.x, p.z - g.z);
  fighter.invul = max(fighter.invul, 1.8);
  releaseTechnique();
  fighter.stun = fighter.down = 0;
  fighter.fall = false;
  keys.clear();
  fighter.attack = fighter.jumpBuffer = fighter.jbuf = fighter.kbuf = game.blown = 0;
  if (game.ult >= 0) {
    game.ult = -1;
    game.wave = -1;
    game.qinTail = 0;
  }
  clear12();
  resetCamera();
  capture();
}
function parry12() {
  let b = bout;
  if (!b || b.done || !takeParry(TIMING.duelParryInvul)) return;
  art16.parries++;
  parry17();
  b.alert = 0.55;
  game.shake = 0.12;
  game.hitStop = 0.09;
  b.g.guard = 0;
  b.g.wait = max(b.g.wait, 0.92);
  game.energy = min(100, game.energy + 14);
  for (let i = 0; i < 25; i++)
    emit(0, p.x, 1.5, p.z, rand(-6, 6), rand(-1, 8), rand(-6, 6), 0.45, 0.049, '#7ffaff');
  note(1850, 590, 0.47, 0.28);
  note(2650, 1160, 0.51, 0.16, 0.045);
}
function counter12() {
  if (!bout || !useCounter()) return 1;
  bout.alert = 0;
  game.shake = 0.17;
  gust(p, 5, TAU, 'gold');
  note(332, 52, 0.48, 0.63);
  return 2;
}
function tick12(dt) {
  let b = bout;
  if (b.done) {
    if (!game.roundEnd) {
      b.out -= dt;
      if (b.done === 'win' ? !game.cutTime : b.out <= 0) release12();
    }
    return true;
  }
  if (b.intro > 0) {
    b.intro = max(0, b.intro - dt);
    if (!b.intro) {
      sfx('swish');
      note(169, 36, 0.61, 0.67);
    }
    return true;
  }
  b.left = max(0, b.left - dt);
  if (b.left < 1e-6) {
    resolve12('time');
    return true;
  }
  b.alert = max(0, b.alert - dt);
  b.drum -= dt;
  if (b.drum <= 0) {
    note(132, 44, 0.35, 0.31);
    b.drum = b.left < 10 ? 0.5 : 1.08;
  }
  return false;
}
function border12(o) {
  let x = o.x - bout.x,
    z = o.z - bout.z,
    r = hypot(x, z);
  if (r > radius12) {
    o.x = bout.x + (x * radius12) / r;
    o.z = bout.z + (z * radius12) / r;
  }
}
function face12(dt) {
  let b = bout,
    g = b.g;
  let d = dirDistance(p, g);
  if (d < 1.55 && g.body.roll <= 0 && !g.knockTime) {
    let a = d > 0.01 ? atan2(p.x - g.x, p.z - g.z) : b.axis;
    let dx = sin(a) * (1.55 - d) * 0.52,
      dz = cos(a) * (1.55 - d) * 0.52;
    p.x += dx;
    p.z += dz;
    g.x -= dx;
    g.z -= dz;
  }
  border12(p);
  border12(g);
  b.axis = atan2(p.x - g.x, p.z - g.z);
  if (game.ult < 0 && (game.automatic || (!fighter.attack && !fighter.charge && !fighter.roll)))
    p.dir = b.axis;
}
function steer12(x, z) {
  let b = bout,
    g = b.g,
    ang = atan2(p.x - g.x, p.z - g.z);
  let d = dirDistance(p, g),
    reach = game.guest === 7 ? 8 : game.scholar ? 7.2 : 3.12;
  if (game.automatic) {
    if (b.autoGuard) return [0, 0, false, false];
    let u = d > reach ? g.x - p.x : 0,
      w = d > reach ? g.z - p.z : 0;
    return [
      u,
      w,
      d < (game.guest === 7 ? 14 : game.scholar ? 9 : 4.88),
      d < 11 && canCast17() && g.body.roll <= 0,
    ];
  }
  return [
    x * cos(ang) + z * sin(ang),
    z * cos(ang) - x * sin(ang),
    (!fighter.blocking && keys.has('KeyJ')) || fighter.jbuf > 0,
    fighter.kbuf > 0,
  ];
}
function duelLens12(dt) {
  let b = bout,
    g = b.g;
  let spin = +keys.has('KeyO') - keys.has('KeyU');
  b.turn += spin * dt * 1.85;
  if (!spin && follow.extra) {
    let n = follow.extra * (1 - Math.exp(-22 * dt));
    b.turn += n;
    follow.extra -= n;
  }
  let aim = b.axis + 0.99 + b.turn;
  b.yaw += angleDelta(aim, b.yaw) * (1 - Math.exp(-6.5 * dt));
  let sep = dirDistance(g, p),
    intro = smooth(b.intro / 1.32),
    focusX = lerp(p.x, g.x, 0.46),
    focusZ = lerp(p.z, g.z, 0.46);
  let a = b.yaw - 0.51 * intro + 0.34 * sin(PI * clamp(game.ult / 1.53));
  let dist = 10.48 + max(0, sep - 7) * 0.62 + intro * 3.7;
  let y = 4.52 + intro * 3.4 + max(0, sep - 7) * 0.35;
  camera.position.set(
    focusX + sin(a) * dist + rand(-game.shake, game.shake),
    y + rand(-game.shake, game.shake),
    focusZ + cos(a) * dist,
  );
  camera.lookAt(focusX, 1.21 + fighter.jumpY * 0.25, focusZ);
  follow.yaw = a;
}
function duelHint12(b) {
  let g = b.g;
  if (b.done)
    return b.done === 'win'
      ? '我軍士氣上升十點　・　敵軍士氣下降十點'
      : '我軍士氣下降十點　・　敵軍士氣上升十點';
  if (b.intro > 0) return '四十五秒內擊敗對手';
  if (fighter.counterWindow > 0) return '完美格擋　按 J 反擊，傷害加倍';
  if (g.cast >= 0)
    return g.champion === 1
      ? '魔化！　留意強攻'
      : g.champion === 2
        ? '琴音六連擊！　按住 N 防禦'
        : '炎爆！　按 N 防禦';
  if (g.guard > 0) return '對手防禦中　連擊破防';
  if (
    (g.attack > 0 && !g.hit) ||
    (g.charge > 0 && g.charge < (g.kind === BOW ? 0.67 : 0.48)) ||
    missiles.some((m) => m.active)
  )
    return '來襲！　按 N 格擋';
  if (g.body.roll > 0) return '對手閃避中';
  return '命中前按 N 完美格擋，再按 J 反擊';
}
function hud12() {
  let b = bout,
    off = offer12(),
    inv = $('invite12');
  $('hud').classList.toggle('duelling', !!b);
  inv.hidden = !off;
  inv.classList.toggle('taunt', !!taunt12);
  if (off) {
    $('ask12').textContent = taunt12
      ? taunt12.g.name + '叫陣 ・ ' + Math.ceil(taunt12.left) + ' 秒內應戰'
      : dirDistance(p, game.general) >= 16
        ? '靠近敵將單挑'
        : game.ult >= 0 || fighter.jumpY > 0
          ? '招式結束後單挑'
          : '陣前單挑';
    inv.querySelector('small').textContent = taunt12
      ? '拒絕則我軍士氣 −' + TAUNT12.cost
      : '勝者全軍士氣上升';
    inv.disabled = !within12();
  }
  $('duel12').hidden = !b;
  if (!b) return;
  $('clock12').textContent = Math.ceil(b.left);
  $('clock12').classList.toggle('urgent', b.left <= 10);
  $('ally12').textContent = warriorNames[playerId()];
  $('foe12').textContent = b.g.name;
  $('me12').style.transform = 'scaleX(' + game.hp / 100 + ')';
  $('them12').style.transform = 'scaleX(' + b.g.health / b.g.maxHP + ')';
  $('hpa12').textContent = Math.ceil(game.hp) + ' / 100';
  $('hpb12').textContent = Math.ceil(b.g.health) + ' / ' + Math.ceil(b.g.maxHP);
  $('hint12').textContent = duelHint12(b);
  $('hint12').className = fighter.counterWindow
    ? 'parried'
    : $('hint12').textContent.includes('！')
      ? 'incoming'
      : '';
  $('move12').hidden = !!b.done;
  $('banner12').hidden = !b.intro && !b.done;
  $('banner12').textContent = b.done
    ? b.done === 'win'
      ? '單挑勝利'
      : b.done === 'time'
        ? '逾時敗北'
        : '單挑敗北'
    : '兩軍列陣';
}
$('invite12').onclick = () => {
  challenge12();
  $('invite12').blur();
};
function readyGuard12() {
  // A committed swing can be cancelled with a new guard input, never a special.
  if (!bout || bout.done || bout.intro || game.ult >= 0 || game.blown > 0) return;
  openParry(TIMING.duelParryWindow, TIMING.duelParryCool);
}
function demoGuard12() {
  let b = bout,
    g = b.g;
  let nearbyArrow = missiles.some((a) => a.active && dirDistance(p, a) < 2.6);
  let danger =
    (g.charge > max(0.1, 0.48 - 0.16 * g.will) && g.charge < 0.48 && g.kind !== BOW) ||
    (g.attack > 0 && !g.hit && g.attack < g.swing * 0.96) ||
    (g.champion === 0 && g.cast > 0.36 && g.cast < 0.52) ||
    (g.champion === 2 && g.cast >= 0 && g.pulses < 6 && (g.pulses + 1) * 0.5 - g.cast < 0.16) ||
    nearbyArrow;
  let defend = game.automatic && !b.done && !b.intro && game.ult < 0 && danger;
  if (defend && !b.autoGuard) {
    raiseGuard();
    readyGuard12();
  }
  b.autoGuard = defend;
}

export {
  border12,
  bout,
  challenge12,
  clear12,
  counter12,
  crowd12,
  demoGuard12,
  duelLens12,
  face12,
  hud12,
  parry12,
  readyGuard12,
  resolve12,
  steer12,
  taunt12,
  tauntTick12,
  tick12,
  within12,
};

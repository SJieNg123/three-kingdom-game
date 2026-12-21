// Combat time is shared with movement, hit stop, duels and paused strategy views.
import * as T from 'three';
import { $, camera, canvas, mesh, scene, tex } from '../render/kit.js';
import { PI, TAU, cos, dirDistance, lerp, max, min, sin, smooth } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  activeFriend,
  allied22,
  art16,
  awakened22,
  batch,
  battleNames22,
  bout,
  capture,
  contested,
  dealFallen,
  demonPower,
  dmg,
  echo19,
  emit,
  enemies,
  enemies14,
  fallen231,
  flush,
  guard15,
  gust,
  heroBase,
  hitUI,
  hurl,
  knock,
  legendary19,
  linkTime19,
  mod19,
  mode,
  msg,
  p,
  palette22,
  playerId,
  put,
  report,
  resistance,
  school16,
  shatter,
  skill18,
  smallSparks,
  specialWeapon201,
  tips22,
  warriorNames,
} from './index.js';

let spirit17;
const names17 = ['飛將', '武聖', '洞察'],
  skills17 = ['焚天裂地', '紫電龍吟', '八陣天音'];
const links17 = {
  趙統: '龍槍破甲',
  關平: '虎嘯震軍',
  嚴顏: '穿雲箭雨',
  趙雲: '龍槍破甲',
  張飛: '虎嘯震軍',
  黃忠: '穿雲箭雨',
  陳到: '白毦護陣',
};
const id17 = () => (game.scholar ? 2 : game.guan ? 1 : 0);
const powered17 = () => (game.ult >= 0 ? spirit17?.super : spirit17?.awake > 0);
const canCast17 = () =>
  game.energy >= 100 && (!game.demon || (spirit17?.recast && spirit17.awake > 0));
function reset17() {
  spirit17 = {
    meter: 0,
    awake: 0,
    desperate: 0,
    saved: false,
    trait: 0,
    shield: 0,
    recast: false,
    super: false,
    casts: 0,
    wakes: 0,
    links: 0,
    breaks: 0,
    linkCD: 0,
    ally: null,
    linkName: '',
    show: 0,
    flare: 0,
    lock: 0,
    halo: 0,
  };
  $('reveal17').hidden = true;
  $('face17').style.backgroundImage = getComputedStyle($('cover')).backgroundImage;
  $('hud').style.setProperty('--hue17', school16().color);
}
function build17(n) {
  let a = spirit17;
  if (!a || a.awake > 0 || a.meter >= 100 || powered17()) return;
  a.meter = min(100, a.meter + n * (skill18(2, 1) ? 1.25 : 1) * (mod19(5) ? 1.12 : 1));
  if (a.meter >= 100) {
    note(684, 975, 0.27, 0.28);
    note(975, 1320, 0.4, 0.26, 0.13);
  }
}
function parry17() {
  if (game.guan && (game.demon > 0 || specialWeapon201())) echo19(true);
  if (skill18(1, 2)) game.hp = min(heroBase.health, game.hp + 6);
  build17(14);
  if (game.guan) {
    game.hp = min(heroBase.health, game.hp + 8);
    spirit17.trait = 6;
    smallSparks(p, '#69ffbc');
  }
}
function brink17(old) {
  let a = spirit17;
  if (game.hp <= 0) return;
  build17((old - game.hp) * 0.75);
  if (old > 25 && game.hp <= 25 && !a.saved) {
    a.saved = true;
    a.desperate = 8;
    game.energy = 100;
    build17(100);
    gust(p, 6, TAU, 'fire');
    note(96, 36, 0.8, 0.65);
    note(244, 493, 0.66, 0.34, 0.11, 0, 'triangle');
    msg('背水一戰　攻勢提升・減傷', 2);
  }
}
function power17() {
  let a = spirit17;
  return !a
    ? 1
    : (powered17() ? 1.25 : 1) *
        (a.desperate ? 1.25 : 1) *
        (a.trait && !game.scholar ? (game.guan ? 1.2 : 1.18) : 1);
}
function wake17(auto = false) {
  let a = spirit17;
  if (
    !a ||
    game.phase !== 'play' ||
    game.mapOpen ||
    guard15?.open ||
    game.ops14?.open ||
    art16?.open ||
    game.roundEnd ||
    game.cutTime ||
    game.climb ||
    game.blown ||
    fighter.roll ||
    game.ult >= 0 ||
    bout?.done ||
    bout?.intro > 0 ||
    a.awake > 0
  )
    return;
  if (a.meter < 100) {
    if (!auto) msg('命中敵人或完美格擋，累積覺醒', 1.35);
    return;
  }
  if (!auto && game.automatic) mode(false);
  a.awake = 15;
  a.wakes++;
  a.meter = 0;
  a.recast = true;
  game.energy = 100;
  gust(p, 6.1, TAU, school16().kind);
  game.flash = max(game.flash, 0.23);
  game.shake = 0.095;
  for (let i = 0; i < 63; i++) {
    let t = i * 2.4;
    emit(
      0,
      p.x + sin(t) * 1.7,
      0.2,
      p.z + cos(t) * 1.7,
      -sin(t),
      rand(4, 10),
      -cos(t),
      0.76,
      0.044,
      i % 2 ? school16().color : '#ffefa2',
    );
  }
  for (let i = 0; i < 3; i++)
    note(220 * (1 + i * 0.5), 440 * (1 + i * 0.5), 0.65, 0.24, i * 0.08, 0, 'triangle');
  msg(
    '覺 醒　・　' +
      (game.guest >= 5 ? ['龍膽', '猛虎', '鷹眼'][game.guest - 5] : names17[id17()]) +
      '降臨',
    1.19,
  );
}
function clock17(dt) {
  let a = spirit17;
  for (let k of [
    'awake',
    'desperate',
    'trait',
    'linkCD',
    'show',
    'flare',
    'lock',
    'shield',
    'halo',
  ])
    a[k] = max(0, a[k] - dt);
  if (
    game.automatic &&
    a.meter >= 100 &&
    (bout || contested(game.town) || (!game.gate && game.armyHere) || enemies14())
  )
    wake17(true);
}
function near17() {
  if (
    bout ||
    game.gate ||
    !game.armyHere ||
    !game.town?.red ||
    contested(game.town) ||
    spirit17.linkCD
  )
    return null;
  let best = null,
    range = 18;
  for (let s of game.friendly) {
    if (!s.leader || !activeFriend(s) || !links17[s.army.name]) continue;
    let d = dirDistance(s, p);
    if (d <= range) {
      range = d;
      best = s;
    }
  }
  return best;
}
function cast17() {
  let a = spirit17;
  a.super = a.awake > 0;
  a.recast = false;
  if (a.super) a.casts++;
  a.ally = near17();
  a.linkName = '';
  a.show = game.scholar ? 1.32 : 0.97;
  $('artName17').textContent =
    game.guest >= 5
      ? (a.super ? awakened22 : battleNames22)[game.guest - 5]
      : a.super
        ? skills17[id17()]
        : ['炎爆', '魔關羽', '空城絕響'][id17()];
  $('seal17').textContent = a.super ? '真' : '武';
  $('who17').textContent =
    warriorNames[playerId()] + '　・　' + (a.super ? '覺醒無雙' : '無雙絕技');
  $('link17').textContent = '';
  note(110, 58, 0.49, 0.42);
  note(233, 699, 0.49, 0.2, 0.01, 0, 'triangle');
}
function join17() {
  let a = spirit17,
    s = a.ally;
  a.ally = null;
  if (
    !s ||
    bout ||
    game.gate ||
    !game.armyHere ||
    !game.town?.red ||
    contested(game.town) ||
    !activeFriend(s) ||
    dirDistance(s, p) > 18 ||
    a.linkCD
  )
    return;
  let name = s.army.name;
  a.linkName = name;
  a.linkCD = linkTime19();
  a.links++;
  $('link17').textContent = name + '合擊　' + links17[name];
  report(name + '聯手　' + links17[name], 1);
  a.sx = s.x;
  a.sz = s.z;
  a.halo = 0.78;
  let effect = name === allied22(0) ? 0 : name === allied22(1) ? 1 : name === allied22(2) ? 2 : 3;
  gust(s, 6, TAU, 'song', 0.62);
  gust(p, effect === 2 ? 19 : 13, TAU, effect === 1 ? 'gold' : 'song', 0.24);
  note(496, 992, 0.32, 0.3);
  note(748, 1496, 0.34, 0.22, 0.12);
  if (effect === 3) {
    game.hp = min(heroBase.health, game.hp + 15);
    a.shield = 8;
    return;
  }
  for (let e of enemies) {
    if (e.health <= 0 || e.escaped || dirDistance(e, p) > (effect === 2 ? 19 : 13)) continue;
    if (effect === 0) {
      e.exposed = max(6, e.exposed || 0);
      e.guard = 0;
      smallSparks(e, '#66eaff');
    }
    if (effect === 1) {
      hurl(e, p, 6);
      e.downFor = 2.4;
    }
    if (effect === 2) {
      emit(0, e.x + 1.5, 6, e.z, -5, -18, 0, 0.33, 0.059, '#fff6bd');
      hitUI(e);
      e.health = max(0, e.health - dmg(112, resistance(e)));
      if (!e.health) {
        fallen231(e);
        game.aidKills++;
        dealFallen(game.town, 1);
        hurl(e, p, 4);
        e.vy = 5;
        shatter(e);
      }
    }
  }
}
function blast17() {
  let a = spirit17;
  a.flare = 0.89;
  a.cx = p.x;
  a.cz = p.z;
  join17();
  if (a.super) note(92, 23, 1.21, 0.74, 0, 0.45);
  if (game.guest >= 5) {
    knock(true);
    game.songIndex++;
    return;
  }
  if (game.scholar) return;
  if (game.guan) {
    demonPower();
    if (a.super) knock(true);
    else capture();
  } else {
    echo19(false);
    knock(true);
  }
}
function impact17(e, m, big, blocked, boss) {
  let a = spirit17;
  if (blocked) {
    a.breaks++;
    if (game.guest === 6 && legendary19()) {
      game.hp = min(heroBase.health, game.hp + (specialWeapon201() ? 5 : 3));
      if (specialWeapon201()) game.energy = min(100, game.energy + 6);
    }
    if (boss) {
      e.guard = 0;
      e.body.guardLeft = 0;
      e.body.guardBroken = true;
      e.guardWait = 3.5;
    }
    smallSparks(e, '#ffffc9');
    if (!a.lock) {
      a.lock = 0.15;
      note(1900, 455, 0.24, 0.31, 0, 0.23);
      note(167, 47, 0.24, 0.46);
      game.shake = max(game.shake, 0.09);
    }
  }
  if (e.health <= 0) return;
  if (game.scholar && !m && fighter.streak === 4) {
    a.trait = 4;
    e.exposed = max(4, e.exposed || 0);
  }
  let strong = big || m?.charged || m?.type === 9 || (powered17() && game.finale);
  if (!strong || m?.type === 1 || (game.scholar && m?.type === 2)) return;
  if (boss) {
    if (((big && powered17()) || blocked) && !e.knockTime) hurl(e, p, 5.5);
  } else {
    let f = powered17() ? 1.38 : 1.13;
    e.vx *= f;
    e.vz *= f;
    e.vy = min(18, e.vy * f);
    e.downFor = max(0.62, e.downFor || 0);
  }
}

// Two shared ground seals and a single batched set of light shards.
function sealMap17() {
  const c = canvas(512, 512);
  c.translate(256, 256);
  c.strokeStyle = c.fillStyle = '#fff';
  c.shadowColor = '#fff';
  c.shadowBlur = 5;
  for (let r of [149, 158, 217, 226, 244]) {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.lineWidth = r === 226 ? 5 : 2;
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4);
    c.save();
    c.beginPath();
    c.moveTo(0, -247);
    c.lineTo(9, -231);
    c.lineTo(0, -213);
    c.lineTo(-9, -231);
    c.closePath();
    c.fill();
    for (let j = 0; j < 3; j++) {
      let y = -211 + j * 16;
      if (i & (1 << j)) {
        c.fillRect(-46, y, 39, 9);
        c.fillRect(7, y, 39, 9);
      } else c.fillRect(-46, y, 92, 9);
    }
    c.rotate(PI / 8);
    c.beginPath();
    c.moveTo(0, -211);
    c.lineTo(10, -155);
    c.lineTo(0, -112);
    c.lineTo(-10, -155);
    c.closePath();
    c.stroke();
    c.restore();
  }
  return tex(c);
}
const sigil17 = sealMap17(),
  circles17 = [0, 1].map(() => {
    let q = mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({
        map: sigil17,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      scene,
      false,
    );
    q.rotation.x = -PI / 2;
    q.visible = false;
    return q;
  });
const shards17 = batch(
  new T.OctahedronGeometry(1),
  new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
  64,
);
shards17.count = 0;
function draw17(dt) {
  let a = spirit17,
    base = circles17[0],
    blast = circles17[1],
    n = 0;
  let hue =
      game.guest >= 5
        ? palette22[game.guest - 5]
        : game.scholar
          ? '#4effcd'
          : game.guan
            ? '#cb85ff'
            : '#ff9625',
    tone = a.desperate ? '#ff5434' : game.demon ? hue : school16().color;
  let hot = powered17(),
    chant = game.scholar && game.ult >= 0,
    charge = game.ult >= 0 && game.ult < 0.52;
  base.visible = !!(hot || a.desperate || a.shield || chant || charge);
  if (base.visible) {
    let r = chant
      ? 4.5 + sin(game.ult * TAU * 2) * 0.48
      : charge
        ? 4.8 - game.ult * 5
        : game.mounted
          ? 2.2
          : 1.6;
    base.position.set(p.x, 0.087, p.z);
    base.scale.setScalar(r);
    base.rotation.z = game.time * (chant ? 1.27 : 0.57);
    base.material.color.set(chant ? hue : a.shield && !hot ? '#66caff' : tone);
    base.material.opacity = chant ? 0.82 : 0.59 + 0.18 * sin(game.time * 5);
    for (let i = 0; i < 12; i++) {
      let t = i * 2.4 + game.time * 1.68,
        u = (game.time * 1.12 + i / 12) % 1,
        d = 1.23 + u * 0.41,
        h = sin(PI * u);
      put(
        shards17,
        n++,
        p.x + d * sin(t),
        0.25 + u * 2.36 + game.ride,
        p.z + d * cos(t),
        0.036,
        0.23 * h,
        0.036,
        charge ? hue : tone,
        false,
        cos(t) * 0.3,
        t,
        0.33,
      );
    }
  }
  blast.visible = a.flare > 0;
  if (blast.visible) {
    let u = 1 - a.flare / 0.89,
      r = (a.super ? 12 : 8) * (0.18 + 0.82 * (1 - (1 - u) ** 3));
    blast.position.set(a.cx, 0.099, a.cz);
    blast.scale.setScalar(r);
    blast.rotation.z = -game.time * 0.64;
    blast.material.color.set(hue);
    blast.material.opacity = 0.94 * (1 - u);
    for (let i = 0; i < 24; i++) {
      let t = (i * TAU) / 24 + u * (game.guan ? 1.6 : 0.34),
        d = r * (0.8 + 0.17 * sin(i * 16)),
        l = sin(u * PI) * (a.super ? 3.1 : 1.72) * (0.82 + 0.37 * sin(9 * i));
      put(
        shards17,
        n++,
        a.cx + sin(t) * d,
        l * 0.73 + 0.1,
        a.cz + cos(t) * d,
        0.09,
        l,
        0.09,
        i % 3 ? hue : '#fff5bc',
        false,
        game.scholar ? 1.46 : 0.46,
        t,
        game.guan ? 0.76 : 0.17,
      );
    }
  }
  if (a.halo > 0) {
    for (let i = 0; i < 17; i++) {
      let t = (i / 17 + 1 - a.halo / 0.78) % 1;
      put(
        shards17,
        n++,
        lerp(a.sx, p.x, t),
        1.13 + 1.6 * sin(t * PI),
        lerp(a.sz, p.z, t),
        0.095,
        0.13,
        0.095,
        '#8affff',
      );
    }
  }
  flush(shards17, n);
}
// Suppress near-plane occluders only in the rendered view. Combat positions stay intact.
function obstruct17(o) {
  let dx = o.x - camera.position.x,
    dz = o.z - camera.position.z;
  if (dx * dx + dz * dz < 5.76) return true;
  if (game.ult < 0) return false;
  let u = p.x - camera.position.x,
    v = p.z - camera.position.z,
    len = u * u + v * v;
  let t = (dx * u + dz * v) / max(0.01, len);
  if (t < 0 || t > 0.92) return false;
  let cross = dx * v - dz * u;
  return cross * cross < len * 2.8;
}

$('wake17').onclick = function () {
  this.blur();
  wake17();
};
function hud17() {
  let a = spirit17,
    button = $('wake17'),
    active = a.awake > 0,
    ready = a.meter >= 100;
  button.className = active ? 'on17' : ready ? 'full17' : '';
  button.style.setProperty('--fill17', (active ? (a.awake / 15) * 100 : a.meter) + '%');
  $('points17').textContent = active
    ? Math.ceil(a.awake) + ' 秒'
    : ready
      ? '可發動'
      : Math.floor(a.meter) + '%';
  let lines = [],
    s = near17();
  if (a.desperate) lines.push('背水一戰 ' + Math.ceil(a.desperate) + '秒');
  if (a.trait)
    lines.push(
      (game.guest >= 5 ? ['龍膽', '猛虎', '鷹眼'][game.guest - 5] : names17[id17()]) +
        ' ' +
        Math.ceil(a.trait) +
        '秒',
    );
  if (a.shield && !bout) lines.push('護陣 ' + Math.ceil(a.shield) + '秒');
  if (s) lines.push('K　' + s.army.name + '合擊');
  else if (a.linkCD && !bout) lines.push('合擊 ' + Math.ceil(a.linkCD) + '秒');
  $('ribbon17').textContent = lines.join('　·　');
  $('ribbon17').hidden = !lines.length || game.lootNoteTime > 0 || !$('qinCount').hidden;
  let q = $('reveal17');
  q.hidden = !(a.show > 0);
  $('hud').classList.toggle('casting17', !q.hidden);
  if (!q.hidden) {
    let u = smooth(((game.scholar ? 1.32 : 0.97) - a.show) / 0.16);
    q.style.opacity = min(u, smooth(a.show / 0.19));
    q.style.transform = 'translateX(' + (u - 1) * 230 + 'px) rotate(-4deg)';
    $('face17').style.transform = 'scale(' + (1.04 + a.show * 0.12) + ')';
  }
}
function closeGuide23() {
  $('guide23').hidden = true;
  $('view23').textContent = '兵種圖鑑　B';
  $('view23').setAttribute('aria-pressed', 'false');
}
function toggleGuide23() {
  if (!$('guide23').hidden) {
    closeGuide23();
    return;
  }
  $('guide23').hidden = false;
  $('view23').textContent = '返回武藝　B';
  $('view23').setAttribute('aria-pressed', 'true');
}
$('view23').onclick = toggleGuide23;

function page17(second) {
  closeGuide23();
  $('lore17').hidden = !second;
  $('moves16').hidden = second;
  $('swap17').textContent = second ? '連招與身法' : '覺醒與合擊';
  if (!second) return;
  if (game.guest >= 5) {
    $('trait17').textContent = tips22[game.guest - 5];
    $('super17').textContent =
      awakened22[game.guest - 5] +
      '　・　' +
      [
        '三輪龍捲覆蓋半徑擴大 25%。',
        '震退半徑擴大 25%，護身減傷 25%。',
        '四輪箭雨半徑再擴大 25%。',
      ][game.guest - 5];
    return;
  }
  let skill = skills17[id17()];
  $('trait17').textContent =
    (game.guest >= 5 ? ['龍膽', '猛虎', '鷹眼'][game.guest - 5] : names17[id17()]) +
    '　・　' +
    [
      '一擊命中八名敵人，攻擊提高 18%，持續 5 秒。',
      '完美格擋回復 8 點生命，攻擊提高 20%，持續 6 秒。',
      '第四段風壓使敵人減防 25% 共 4 秒。對減防敵人增傷 25%。',
    ][id17()];
  $('super17').textContent =
    skill +
    '　・　' +
    [
      skill18(0, 3) ? '炎爆擴至二十一餘步，震飛周圍守軍。' : '炎爆擴至十七步，震飛周圍守軍。',
      '紫雷震裂守陣，進入魔化。魔化中覺醒可再施放一次。',
      '六次琴音範圍再增 25%，尾音將敵人遠遠震飛。',
    ][id17()];
}
$('swap17').onclick = () => page17($('lore17').hidden);

export {
  blast17,
  brink17,
  build17,
  canCast17,
  cast17,
  clock17,
  draw17,
  hud17,
  id17,
  impact17,
  obstruct17,
  page17,
  parry17,
  power17,
  powered17,
  reset17,
  spirit17,
  toggleGuide23,
  wake17,
};

import { $, Model, gold, ivory, matte, v } from '../render/kit.js';
import { PI, TAU, cos, dirDistance, max, min, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import { resetHurt } from '../combat/fighter.js';
import { tickHurt } from '../combat/rules.js';
import {
  armory22,
  art16,
  bout,
  captainDefense,
  capture,
  contested,
  detailsUI,
  dmg,
  dragonArm,
  emit,
  fan,
  flights22,
  gust,
  halberd,
  heroAttack,
  hitUI,
  hurl,
  oldBlade,
  onCaptainDeath,
  onTroopDeath,
  p,
  palette22,
  playerId,
  report,
  resistance,
  ride21,
  skill18,
  spirit17,
  staggerOfficer,
  strikeFX,
  targets14,
  titles14,
  tour18,
} from './index.js';
import { overlay, overlayChanged } from '../state/overlay.js';

function trialSnapshot201() {
  const t = tour18.challenge;
  const missed = game.ops14.result.indexOf(-1);
  return {
    hero: playerId(),
    rank: game.difficulty,
    stage: game.level,
    demo: tour18.demo,
    won: game.victory,
    kills: game.kills,
    duels: game.wins12,
    orders: game.ops14.result.filter((n) => n > 0).length,
    peak: game.record,
    trial: {
      rescue: game.ops14.result[0],
      breaks: spirit17.breaks,
      mounted: ride21.kos,
      parries: art16.parries,
      raid: game.ops14.result[2],
      lostOrder: titles14[missed],
      gateLost: t.gateLost,
      demon: t.demon,
      champion: t.champion,
      missed: t.missed,
    },
  };
}
function toggleTrial201() {
  if (game.phase !== 'play') return;
  let t = tour18.challenge;
  t.pinned = !t.pinned;
  t.preview = 0;
  detailsUI(false);
  $('track201').blur();
  drawTrial201();
}
$('track201').onclick = toggleTrial201;
function drawTrial201() {
  const t = tour18.challenge,
    box = $('trial201');
  const active = game.phase === 'play' && (t.pinned || t.preview > 0);
  const control = $('track201'),
    hide = !$('hud').classList.contains('details');
  if (control.hidden !== hide) control.hidden = hide;
  if (!hide && control.dataset.pinned !== String(t.pinned)) {
    control.dataset.pinned = t.pinned;
    control.textContent = t.pinned ? 'F3　隱藏秘武' : 'F3　秘武進度';
  }
  if (box.hidden === active) box.hidden = !active;
  if (!active) return;
  const r = trialSnapshot201(),
    a = window.secret201.verdict(r),
    title = window.secret201.clue(r.hero);
  const status = t.has
    ? '已永久收藏'
    : a.invalid || (a.ok ? '條件齊備　請手動通關' : '同一場手動通關');
  let label = '<b>秘武　' + title + '</b>';
  if (!t.has && t.match)
    for (let [name, x, n] of a.tasks)
      label +=
        '<div class="' +
        (x >= n ? 'done201' : '') +
        '">' +
        name +
        '<span>' +
        (x >= n ? '達成' : x + ' / ' + n) +
        '</span></div>';
  label +=
    '<small class="' + (a.invalid && !t.has ? 'miss201' : '') + '">' + status + '　 F3</small>';
  if (t.last !== label) {
    box.innerHTML = label;
    t.last = label;
  }
}
function resetTrial201() {
  const api = window.secret201,
    i = playerId(),
    has = api.has(i);
  const match = api.stage(i) === game.level && game.difficulty === 2;
  tour18.challenge = {
    has,
    match,
    preview: match && !has ? 4 : 0,
    pinned: false,
    gateLost: false,
    champion: false,
    demon: false,
    missed: false,
  };
  $('trial201').hidden = true;
  overlay.report = '';
  overlay.relic = null;
  overlayChanged();
}
function endTrial201(r, result) {
  const t = tour18.challenge;
  $('trial201').hidden = $('track201').hidden = true;
  overlay.report = '';
  if (result.found) {
    overlay.report = '秘武已收入珍藏　・　前往武器庫裝備';
    window.secret201.discover(r.hero);
    for (let i = 0; i < 5; i++)
      note(
        [196, 294, 392, 493, 784][i],
        [196, 294, 392, 493, 784][i],
        1.5,
        0.23,
        0.12 * i,
        0,
        'triangle',
      );
  } else if (t.match && !t.has) {
    const a = window.secret201.verdict(r);
    overlay.report =
      '秘武未解封　・　' + (a.invalid || (!r.won ? '戰役失敗　' : '') + (a.ok ? '' : a.reason));
  }
  overlayChanged();
}
const specialWeapon201 = () => war19?.w.tier === 5;
const relicHues201 = ['#ff3619', '#14fc8c', '#30fbfb', '#388aff', '#ff941c', ...palette22];
// Independent geometry is attached after the enemy rig has been cloned.
const jewels201 = relicHues201.map((hue, i) => {
  const m = new Model(),
    plume = i === 2 || i === 4;
  if (i === 7) {
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++) {
        let y = 0.33 + j * 0.113;
        m.line(
          j % 2 ? hue : ivory,
          v(0, y * s, 0.24 * y),
          v(0, (y + 0.39) * s, -0.32 + j * 0.06),
          0.081,
          0.004,
        );
      }
  } else if (plume) {
    for (let j = -5; j <= 5; j++) {
      let a = j * 0.129,
        l = (i === 2 ? 1.31 : 1.43) - 0.012 * j * j;
      const pt = (f) => v(0.19 + cos(a) * l * f, sin(a) * l * f, 0.095);
      m.line(gold, pt(0.15), pt(0.84), 0.013, 0.006);
      m.line(hue, pt(0.78), pt(1), 0.047, 0.002);
      const gem = pt(0.82);
      m.stone(ivory, gem.x, gem.y, gem.z, 0.035, 0.035, 0.02);
    }
  } else {
    for (let sign of [-1, 1]) {
      const tip = i === 1 ? 2.44 : i === 3 ? 2.72 : 2.61;
      let prev = v(1.56, 0, 0);
      for (let j = 1; j <= 12; j++) {
        let t = j / 12,
          a = (i === 1 ? 0.26 : i === 3 && sign === -1 ? 0.16 : 0.52) * sin(PI * t);
        const q = v(1.56 + (tip - 1.56) * t, sign * a, 0.097);
        m.line(j % 3 ? hue : gold, prev, q, 0.037, 0.025);
        if (j === 5 || j === 8)
          m.line(gold, q, v(q.x - 0.16, q.y + sign * 0.15, 0.09), 0.066, 0.001);
        prev = q;
      }
    }
    m.stone(hue, 1.83, 0, 0.15, 0.23, 0.14, 0.087);
  }
  const mat = matte.clone();
  mat.emissive.set(hue);
  mat.emissiveIntensity = 0.45;
  const mesh = m.add(plume ? fan : halberd, mat);
  mesh.visible = false;
  return mesh;
});
let war19;
const mod19 = (n) => !!war19?.w.mods.includes(n);
const legendary19 = () => war19?.w.tier === 4 || specialWeapon201();
function armed19(big, m, fort = false, riposte = false) {
  let bonus = war19.w.bonus;
  if (!big && (!m || m.type >= 8) && mod19(0)) bonus += 8;
  if (m?.charged && mod19(1)) bonus += 12;
  if (fort && mod19(2)) bonus += 20;
  if ((m?.type === 7 || riposte) && mod19(3)) bonus += 15;
  if (m?.type === 5 && mod19(7)) bonus += 15;
  return heroAttack() * (1 + min(25, bonus) / 100);
}
const linkTime19 = () => (skill18(2, 2) ? 14 : 20) - (mod19(6) ? 2 : 0);
function updateChest19() {
  $('case19').hidden = !war19.chests || tour18.demo;
  $('case19').textContent = '武器匣 × ' + war19.chests;
}
function chest19() {
  if (tour18.paid || tour18.demo) return;
  war19.chests++;
  updateChest19();
  let o = bout?.g || p;
  war19.beam = { x: o.x, z: o.z, left: 1.25 };
  for (let i = 0; i < 42; i++) {
    let a = i * 2.4,
      r = 0.11 + i * 0.014;
    emit(
      i % 3 ? 0 : 1,
      o.x + r * cos(a),
      0.2 + rand(0, 2),
      o.z + r * sin(a),
      0,
      rand(4, 11),
      0,
      0.82,
      i % 3 ? 0.065 : 0.9,
      '#ffe281',
    );
  }
  note(659, 659, 0.4, 0.27);
  note(988, 1319, 0.7, 0.31, 0.16);
  report('已收取武器匣　戰後鑑定', 1);
}
function risk19() {
  return tour18 && !tour18.demo && !tour18.paid && (war19.chests > 0 || ride21.saddle);
}
function abandon19(auto = false) {
  return (
    !risk19() ||
    confirm(
      (auto ? '切換展示' : '離開本戰') +
        '將放棄武器匣 ' +
        war19.chests +
        ' 個、軍馬鞍 ' +
        Number(ride21.saddle) +
        ' 副與本戰培育經驗。確定繼續？',
    )
  );
}
function init19() {
  for (const a of flights22) a.life = 0;
  resetHurt();
  // Equipped weapon, chest progress and weapon effects for this battle.
  war19 = {
    w: window.career18.weapon(playerId()),
    chests: 0,
    action: 0,
    echo: null,
    thunder: 0,
  };
  updateChest19();
  tintBlade19();
}
const enamel19 = new Map();
function tintBlade19() {
  jewels201.forEach((o, i) => (o.visible = specialWeapon201() && playerId() === i));

  for (let [obj, pair] of enamel19) if (obj.material === pair[1]) obj.material = pair[0];
  if (!legendary19()) return;
  let root =
    game.guest >= 5
      ? armory22[game.guest - 5]
      : game.scholar
        ? fan
        : game.guan
          ? dragonArm
          : oldBlade;
  root.traverse((o) => {
    if (!o.isMesh || !o.material?.emissive) return;
    let pair = enamel19.get(o);
    if (!pair) {
      pair = [o.material, o.material.clone()];
      pair[1].onBeforeCompile = o.material.onBeforeCompile;
      enamel19.set(o, pair);
    }
    let mat = pair[1];
    mat.emissive.set(
      specialWeapon201()
        ? relicHues201[playerId()]
        : game.scholar
          ? '#00aa85'
          : game.guan
            ? game.demon
              ? '#8c27da'
              : '#3675cd'
            : '#ff5916',
    );
    mat.emissiveIntensity = 0.62;
    o.material = mat;
  });
}
function echo19(lightning) {
  if (specialWeapon201() && playerId() === 3) return;
  if (
    !legendary19() ||
    game.gate ||
    contested(game.town) ||
    game.roundEnd ||
    (lightning && war19.thunder > 0)
  )
    return;
  if (lightning) war19.thunder = specialWeapon201() ? 3 : 5;
  war19.echo = {
    x: p.x,
    z: p.z,
    dir: p.dir,
    town: game.town,
    bout,
    lightning,
    delay: lightning ? 0 : 0.8,
    power: armed19(true, null) * (lightning ? 1.4 : 0.96),
  };
}
function detonate19(q) {
  if (
    q.town !== game.town ||
    q.bout !== bout ||
    bout?.done ||
    game.roundEnd ||
    game.gate ||
    contested(game.town)
  )
    return;
  let thunder = q.lightning,
    r = thunder ? 7 : specialWeapon201() ? 10 : 8,
    span = thunder ? PI * 0.87 : TAU,
    hits = 0;
  gust(q, r, span, thunder ? 'dark' : 'fire', thunder ? 0.65 : 0.06);
  note(thunder ? 851 : 149, 38, 0.56, 0.53, 0, 0.93);
  function affect(e) {
    if (!e || e.health <= 0 || e.escaped || e.body?.roll > 0) return;
    let d = dirDistance(q, e),
      boss = e === game.general;
    if (
      d > r ||
      (thunder && (q.x - e.x) * sin(q.dir) + (q.z - e.z) * cos(q.dir) < d * cos(span / 2))
    )
      return;
    hits++;
    hitUI(e);
    e.health = max(0, e.health - dmg(q.power, boss ? captainDefense(e) : resistance(e)));
    strikeFX(e, false);
    if (boss) {
      if (!e.health) onCaptainDeath(e);
      else staggerOfficer(e, 0.8);
    } else if (!e.health) {
      onTroopDeath(e);
      hurl(e, q, 6);
    }
  }
  affect(game.general);
  if (!bout) for (let e of targets14()) affect(e);
  if (hits) {
    game.combo += hits;
    game.record = max(game.record, game.combo);
    game.comboTime = 3.35;
    game.pop = 0.19;
    game.shake = max(game.shake, 0.09);
    capture();
  }
}
function clock19(dt) {
  let a = war19;
  tickHurt(dt);
  a.thunder = max(0, a.thunder - dt);
  if (a.echo && (a.echo.delay -= dt) <= 0) {
    let q = a.echo;
    a.echo = null;
    detonate19(q);
  }
}

export {
  abandon19,
  armed19,
  chest19,
  clock19,
  drawTrial201,
  echo19,
  endTrial201,
  init19,
  legendary19,
  linkTime19,
  mod19,
  resetTrial201,
  risk19,
  specialWeapon201,
  tintBlade19,
  toggleTrial201,
  trialSnapshot201,
  updateChest19,
  war19,
};

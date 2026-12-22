import * as T from 'three';
import { $, FIGURE, Model, camera, rgb, scene, up, v } from '../render/kit.js';
import { PI, abs, atan2, clamp, cos, dirDistance, lerp, max, sin, smooth } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  BOW,
  SHIELD,
  SPEAR,
  SWORD,
  allyBlue,
  assaultRam,
  blueDots,
  camps,
  canvasSize,
  city252,
  commandFlags,
  contested,
  counter11,
  cracks,
  deck251,
  depth11,
  door251,
  drawCrew25,
  dummy,
  emit,
  flush,
  follow,
  gear,
  guideTarget,
  heroView,
  joint,
  ladderX,
  lateralOffset,
  line25,
  livery,
  mode,
  outward,
  p,
  paintMap,
  parts,
  placeAt,
  put,
  renderer,
  requestSiege,
  rise252,
  scene25,
  shadows,
  siegeRock,
  slinger,
  splinters,
  steps11,
  targetGlow,
  unitTags,
  wallFlight,
  wreck,
} from './index.js';

function drawSiege(dt) {
  game.gateKick = max(0, game.gateKick - dt);
  let s = game.town?.siege,
    active = contested(game.town);
  scene25(s, active);
  for (let c of camps())
    if (!c.post) {
      let w = c.siege;
      if (w && !w.closed) w.opened += dt;
      if (!c.fort.visible) continue;
      for (let a of c.entries) {
        const deckHere = active && w === s && s.port === a && !s.defend && !s.inner && !s.top25;
        a.sign.position.set(0, deckHere ? 5.92 : 5.88, deckHere ? 5.44 : 1.47);
        for (let { hinge, s: sign } of a.doors) {
          hinge.visible = true;
          hinge.rotation.y = -sign * a.open * PI * 0.5;
          hinge.position.z = 0.03 + (!a.open && w?.port === a ? w.hit * cos(w.hit * 65) * 0.57 : 0);
        }
      }
    }
  counter11.visible =
    siegeRock.visible =
    steps11.visible =
    cracks.visible =
    assaultRam.base.visible =
    slinger.base.visible =
      false;
  let j = 0;
  if (active) {
    let g = s.port;
    camera.updateMatrixWorld();
    let screen = heroView.value
      .set(p.x, 1.39 + game.climbY + game.ride + fighter.jumpY, p.z)
      .applyMatrix4(camera.matrixWorldInverse);
    let d = -screen.z,
      w = renderer.domElement.width,
      h = renderer.domElement.height;
    canvasSize.value.set(w, h);
    screen.applyMatrix4(camera.projectionMatrix);
    screen.set((1 + screen.x) * w * 0.5, (1 + screen.y) * h * 0.5, s.watch && s.inside ? 0 : d);
    if (s.counter) {
      let { who, t } = s.counter;
      counter11.visible = true;
      placeAt(
        counter11,
        g,
        lerp(1, who === 'ram' ? -1.28 : 3.02, t),
        lerp(deck251 + 0.84, 1.5, t) + 10 * t * (1 - t),
        lerp(1.55, who === 'ram' ? s.dist : 12, t),
      );
      counter11.rotation.z = game.time * 8;
      let { x, y, z } = counter11.position;
      if (dt) {
        emit(2, x, y, z, 0, 0.9, 0, 0.4, 1.27, '#ff7232');
        emit(1, x, y, z, 0, 0.1, 0, 0.21, 1.33, '#ffc02c');
      }
    }
    steps11.visible = !s.defend && !s.inner;
    steps11.scale.set(1, rise252, city252);
    placeAt(steps11, g, ladderX, 0, 0);
    if (s.hp < s.max * 0.77) {
      cracks.visible = true;
      placeAt(cracks, g, 0, 0, 0.595 * city252);
      let k = 1.05 - s.hp / s.max;
      cracks.scale.set(1.38 * k * door251, rise252, 1);
    }
    if (s.ram) {
      assaultRam.base.visible = true;
      placeAt(assaultRam.base, g, -1.28, 0, s.dist);
      for (let a of assaultRam.wheels) a.rotation.x = s.dist / 0.53;
      let t = s.swing;
      assaultRam.pivot.rotation.x =
        t < 0.49
          ? -0.29 * smooth(t / 0.49)
          : t < 0.72
            ? -0.29 + 0.55 * smooth((t - 0.49) / 0.23)
            : 0.26 * (1 - smooth((t - 0.72) / 0.28));
    }
    let t = s.rock;
    if (s.cat) {
      slinger.base.visible = true;
      placeAt(slinger.base, g, 3.02, 0, 12);
      slinger.pivot.rotation.x =
        t < 0 ? 0.43 : 0.43 - 2.37 * smooth(t / 0.46) + 2.37 * smooth((t - 0.72) / 0.86);
      if ((t < 0.46 && s.reload < 0.01) || (t >= 0 && t < 0.46)) {
        let l = slinger.pivot.localToWorld(v(0, 0.69, 3.03));
        siegeRock.position.copy(l);
        siegeRock.visible = true;
      }
    }
    if (t >= 0.46) {
      let u = clamp((t - 0.46) / 1.21);
      siegeRock.visible = true;
      placeAt(
        siegeRock,
        g,
        3.02 * (1 - u),
        lerp(5.24, 3.45 * rise252, u) + 12 * u * (1 - u),
        10.26 * (1 - u) + 0.41,
      );
      siegeRock.rotation.x = game.time * 7;
      siegeRock.rotation.z = game.time * 4;
      let { x, y, z } = siegeRock.position;
      if (dt) emit(2, x, y, z, 0, 0.6, 0, 0.46, 1.26, '#c1aa8e');
    }
    for (let a of s.arrows) {
      if (j === 56) break;
      let t = clamp(a.t),
        x = lerp(a.x, a.tx, t),
        y = lerp(a.y, a.ty, t) + 3 * t * (1 - t),
        z = lerp(a.z, a.tz, t);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1.25);
      dummy.quaternion.setFromUnitVectors(
        up,
        v(a.tx - a.x, a.ty - a.y + 3 - 6 * t, a.tz - a.z).normalize(),
      );
      dummy.updateMatrix();
      wallFlight.setMatrixAt(j, dummy.matrix);
      put(targetGlow, j++, x, y, z, 0.55, 0.55, 1, '#ffbb4c', true);
    }
  }
  flush(wallFlight, j);
  flush(targetGlow, j);
  j = 0;
  for (let q of wreck)
    if (q.life > 0) {
      q.age += dt;
      q.life -= dt;
      q.vy -= 19.62 * dt;
      q.x += dt * q.vx;
      q.z += dt * q.vz;
      q.y += dt * q.vy;
      if (q.y < 0.12) {
        q.y = 0.12;
        q.vy = abs(q.vy) * 0.24;
        q.vx *= 0.62;
        q.vz *= 0.62;
      }
      let k = clamp(q.life * 2);
      put(
        splinters,
        j++,
        q.x,
        q.y,
        q.z,
        q.w * k,
        q.h * k,
        0.17 * k,
        q.spin > 0 ? '#982d16' : '#802e19',
        false,
        q.y < 0.24 ? PI / 2 : q.spin * q.age,
        q.spin,
        q.age * 0.29,
      );
    }
  flush(splinters, j);
}
function showSiegeTroops() {
  let i = 0,
    s = game.town.siege,
    g = s.port;
  function unit(l, d, y, dir, blue, kind, t, cycle) {
    let q = outward(g, l, d),
      c = blue ? allyBlue : rgb('#ffae89');
    if (
      !y &&
      !s.watch &&
      (dirDistance(q, p) < 1.05 ||
        (abs(lateralOffset(q.x, q.z)) < 0.92 &&
          (q.x - p.x) * sin(follow.view) + (q.z - p.z) * cos(follow.view) > 0))
    )
      return;
    let step = sin(cycle) * 0.4,
      id = i;
    if (!y)
      put(
        shadows,
        i + 1,
        q.x,
        0.013,
        q.z,
        1.6 * FIGURE,
        1.12 * FIGURE,
        1,
        '#201409',
        false,
        -PI / 2,
      );
    else put(shadows, i + 1, q.x, -0.5, q.z, 0, 0, 0, '#201409', false, -PI / 2);
    put(
      parts[0],
      i,
      q.x,
      y + 0.79 * FIGURE,
      q.z,
      FIGURE,
      FIGURE,
      FIGURE,
      c,
      false,
      kind === BOW ? -0.12 : 0,
      dir,
      0,
    );
    for (let j = 0; j < 2; j++)
      joint(
        parts[1],
        2 * i + j,
        j ? 0.141 : -0.141,
        0.027,
        0,
        j ? step : -step,
        0,
        j ? 0.105 : -0.105,
        c,
      );
    gear({ kind, id, charge: t, guard: 0, run: cycle }, i, c);
    i++;
  }
  for (let a of s.archers)
    if (a.hp) {
      let q = outward(g, a.l, 0.85 * city252);
      let ang = s.defend ? g.yaw + PI : atan2(q.x - p.x, q.z - p.z);
      unit(
        a.l,
        0.86 * city252,
        deck251 - 0.02,
        ang,
        s.defend,
        BOW,
        a.aim > 0.01 ? 0.68 : 0.27 + 0.2 * sin(game.time * 3 + a.l),
        0,
      );
    }
  if (s.inner || s.defend || s.port.alert || s.top25) {
    if (s.ram)
      for (let side of [-1, 1])
        for (let k = 0; k < 3; k++)
          unit(
            -1.28 + side * 1.5,
            s.dist + 1.34 * k - 0.87,
            0,
            g.yaw,
            !s.defend,
            k === 0 ? SHIELD : SWORD,
            0.21,
            s.dist > 3.61 ? game.time * 11 + k : 0,
          );
    if (s.cat)
      for (let h of [-1, 1]) unit(3.02 + h * 1.54, 12.75, 0, g.yaw, !s.defend, SPEAR, 0.1, 0);
    for (let side of [-1, 1])
      for (let k = 0; k < 3; k++)
        unit(
          side * 4.06,
          6.1 + 1.26 * k,
          0,
          g.yaw + 0.16 * sin(game.time + k + side),
          !s.defend,
          k ? SPEAR : SHIELD,
          0.18 + 0.1 * sin(2 * game.time + k + side),
          0,
        );
  }
  for (let tag of unitTags) tag.hidden = true;
  flush(livery, 0);
  flush(blueDots, 0);
  flush(commandFlags, 0);
  if (s.top25 || s.inner) i = drawCrew25(s, i);
  return i;
}
function siegeHUD() {
  let active = !!contested(game.town);
  $('hud').classList.toggle('assault', active);
  $('siege11').hidden = !active;
  if (!active) return;
  let s = game.town.siege,
    def = s.defend;
  $('mission').textContent = game.town.name + '・' + s.port.name;
  $('durability11').textContent =
    (def ? '守城' : '攻城') + '　' + Math.ceil(s.hp) + ' / ' + Math.ceil(s.max);
  $('gate11').style.transform = 'scaleX(' + s.hp / s.max + ')';
  $('gate11').style.background = def
    ? 'linear-gradient(#c3efff,#0282ca)'
    : 'linear-gradient(#ffd78a,#cc3821)';
  $('arch11').textContent =
    '弓手 ' +
    s.archers.filter((a) => a.hp).length +
    '　' +
    (def ? '敵' : '') +
    '衝車 ' +
    Math.ceil(s.ram / 4.8) +
    '%　投石機 ' +
    Math.ceil(s.cat / 3.8) +
    '%';
  function textKey(id, label, cd) {
    $(id).textContent = label + (cd > 0 ? ' ' + Math.ceil(cd) + ' 秒' : '');
    $(id).parentElement.classList.toggle('idle11', cd > 0);
  }
  textKey(
    'ram11',
    def ? '集中射擊' : s.rebuild > 0 ? '修復衝車' : s.boost > 0 ? '強襲中' : '催動衝車',
    def ? s.ramCD : s.rebuild || s.ramCD,
  );
  textKey('cat11', def ? '反制投石' : '投石轟門', def ? s.reloadDefense : s.reload);
  textKey('ladder11', game.climb ? '攀登中' : game.mounted ? '下馬後攀登' : '攀登雲梯', 0);
  $('ladder11').parentElement.hidden = !!(def || s.inner);
  $('cat11').parentElement.hidden = !!(s.top25 || s.inner);
  $('ram11').parentElement.hidden = !!s.top25;
  if (s.top25) textKey('ladder11', '撤回外門', 0);
  if (s.inner || s.top25) {
    $('arch11').textContent = s.inner
      ? '巷戰　衝車 ' + Math.ceil(s.ram / 4.8) + '%'
      : '城牆戰　奪取絞盤';
    $('siegeHint').textContent = line25(s);
    return;
  }
  $('siegeHint').textContent = def
    ? s.watch
      ? '城樓觀戰　移動返回'
      : '擊毀兩部敵械，逼退攻城軍'
    : game.climb
      ? '登上城牆，奪取絞盤'
      : depth11(s.port, p) > 19 * city252
        ? '沿官道接近城門'
        : '靠近按 J 破門，按住 N 格擋';
}

for (let b of $('keys11').querySelectorAll('button')) {
  b.onclick = () => {
    if (game.phase === 'play' && !game.mapOpen) {
      if (game.automatic) mode(false);
      requestSiege(b.dataset.code);
      b.blur();
    }
  };
}
function fieldHud() {
  $('kills').textContent = game.kills;
  $('mission').textContent = game.town
    ? game.town.name +
      (game.town.owned ? (game.town.red ? '　防衛戰' : '　我軍') : game.town.boss ? '　敵本陣' : '')
    : game.goalTown
      ? '前往' + game.goalTown.name
      : '行軍中';
  let c = game.town || game.goalTown || game.enemyBase;
  $('siegeBars').style.display = c.red ? '' : 'none';
  $('troops').style.transform = 'scaleX(' + clamp(c.fallen / c.required) + ')';
  $('duels').style.transform = 'scaleX(' + clamp(c.duels / max(1, c.officers)) + ')';
  $('siegeBars').classList.toggle('postBars', !c.officers);
  $('haste').hidden = game.haste <= 0;
  $('haste').textContent = '疾行 +15%　' + Math.ceil(game.haste) + '秒';
  let next = guideTarget();
  $('waypoint').hidden = !game.goalTown || !next || (!game.gate && !game.pin);
  if (next && game.goalTown) {
    let a = atan2(next.x - p.x, p.z - next.z) + follow.view;
    $('waypoint').firstElementChild.style.transform = 'rotate(' + a + 'rad)';
    $('dest').textContent = game.goalTown.name;
  }
  if (game.time - game.mapAge > 0.095 || game.mapAge === 0) {
    paintMap();
    game.mapAge = game.time;
  }
}
function stepHaste(dt) {
  game.haste = max(0, game.haste - dt);
  if (game.haste > 0 && dt > 0) {
    let a = game.time * 8;
    for (let i of [-1, 1]) {
      emit(
        1,
        p.x + 0.63 * sin(a) * i,
        0.23 + fighter.jumpY,
        p.z + 0.63 * cos(a) * i,
        0,
        0.49,
        0,
        0.24,
        0.44,
        '#6cffff',
      );
      if (game.speed > 0.08)
        emit(
          0,
          p.x + cos(p.dir) * 0.22 * i,
          0.31 + fighter.jumpY,
          p.z + 0.24 * i,
          4 * sin(p.dir),
          0.58,
          4 * cos(p.dir),
          0.24,
          0.037,
          '#55eaff',
        );
    }
  }
}
const breeze = (() => {
  let lines = new Model();
  for (let i = 0; i < 3; i++) {
    let angle = i * 2.094;
    function q(t, edge) {
      let a = angle + t * 2.14,
        r = 1.08 + 0.23 * sin(t * PI) + 0.12 * i;
      return v(r * sin(a), 0.06 + 0.29 * t + 0.06 * i + edge * 0.066 * sin(t * PI), r * cos(a));
    }
    for (let j = 0; j < 24; j++) {
      let t = j / 24,
        h = (j + 1) / 24;
      lines.quad(q(t, 0), q(h, 0), q(h, 1), q(t, 1), j < 14 ? '#36d2ff' : '#d3ffff');
    }
  }
  let b = lines.add(
    scene,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    false,
  );
  b.visible = false;
  return b;
})();
function windVisual() {
  breeze.visible = game.haste > 0;
  breeze.position.set(p.x, fighter.jumpY, p.z);
  breeze.rotation.y = game.time * 5.75;
}

export { drawSiege, fieldHud, showSiegeTroops, siegeHUD, stepHaste, windVisual };

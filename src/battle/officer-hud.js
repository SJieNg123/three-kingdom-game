import * as T from 'three';
import { $, Model, camera, canvas, tex, v } from '../render/kit.js';
import { PI, TAU, atan2, clamp, cos, hypot, lerp, max, sin, smooth } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  COUNT,
  batch,
  captainModels,
  clearance,
  follow,
  freeBearing,
  lateralOffset,
  sprites,
  targetRing,
  weaponNames,
} from './index.js';

function officerHUD() {
  let g = game.general,
    alive = g && g.health > 0 && !game.broken;
  $('hud').classList.toggle('cut', game.cutTime > 0);
  $('officerPanel').hidden = !g || (!alive && (g.health > 0 || g.notice <= 0));
  $('rout').hidden = game.morale <= 0;
  if (game.morale > 0) $('rout').textContent = '敵軍士氣低落　' + Math.ceil(game.morale) + ' 秒';
  $('jump').classList.toggle('down', fighter.jumpY > 0);
  $('officerTag').hidden = !alive;
  if (!g) return;
  $('officerTitle').textContent =
    (g.champion != null ? '主將' : g.female ? '女將' : '敵將') + '・' + g.name;
  $('officerInfo').textContent =
    (g.champion != null ? ['方天畫戟', '青龍偃月刀', '白羽扇'][g.champion] : weaponNames[g.kind]) +
    '　' +
    Math.ceil(g.health) +
    ' / ' +
    Math.ceil(g.maxHP);
  $('officerBar').firstElementChild.style.transform = 'scaleX(' + g.health / g.maxHP + ')';
  $('officerNotice').textContent = !alive
    ? g.name + '武將已被擊敗'
    : g.cast >= 0
      ? ['炎爆', '魔化', '空城絕響'][g.champion]
      : g.dark > 0
        ? '魔關羽　' + Math.ceil(g.dark) + ' 秒'
        : g.exposed > 0
          ? '防禦 −25%'
          : g.notice > 0
            ? g.name + '武將出現，盡速擊敗'
            : g.body.roll
              ? '翻滾受身'
              : g.guard
                ? '舉兵格擋'
                : '';
}
function officerLabel() {
  let g = game.general;
  if (!g || g.health <= 0 || game.broken) return;
  let tag = $('officerTag'),
    q = v(g.x, 3.03, g.z).project(camera);
  let x = 960 + 960 * q.x,
    y = 540 - 540 * q.y,
    txt = g.name;
  if (q.z > 1 || q.z < -1 || y > 904) {
    x = 960 + lateralOffset(g.x, g.z) * 60;
    y = 904;
    txt = '↓ ' + txt;
  } else if (x < 106 || x > 1814) txt = (x < 106 ? '← ' : '→ ') + txt;
  if (x > 1490 && y < 510) x = 1480;
  if (x < 510 && y < 210) x = 510;
  tag.style.left = clamp(x, 100, 1810) + 'px';
  tag.style.top = clamp(y, 171, 901) + 'px';
  tag.firstElementChild.textContent = txt;
}
function officerPan() {
  if (!game.cutTime) {
    follow.panActive = false;
    return;
  }
  let t = (3 - game.cutTime) / 3,
    blend = smooth(t / 0.19) * smooth((1 - t) / 0.235);
  let g = game.general,
    slide = lerp(-3.34, 3.34, smooth(t)),
    height = lerp(2.04, 1.65, t);
  if (!follow.panActive) {
    follow.panActive = true;
    follow.pan =
      clearance(g.x, g.z, follow.yaw, 5.8) < 4.6
        ? freeBearing(g.x, g.z, follow.yaw, 5.8)
        : follow.yaw;
  }
  let focus = v(g.x, 1.39 - 0.91 * smooth(t), g.z);
  let a = follow.pan + atan2(slide, 4.75),
    dist = hypot(slide, 4.75);
  dist = max(3.75, clearance(g.x, g.z, a, dist));
  camera.position.lerp(v(g.x + sin(a) * dist, height, g.z + cos(a) * dist), blend);
  let start = camera.quaternion.clone();
  camera.lookAt(focus);
  let end = camera.quaternion.clone();
  camera.quaternion.copy(start).slerp(end, blend);
}
function officerTimers(dt) {
  for (let c of flashes) c.life = max(0, c.life - dt);
  if (game.general) {
    game.general.notice = max(0, game.general.notice - dt);
  }
  game.morale = max(0, game.morale - dt);
  game.cutTime = max(0, game.cutTime - dt);
  if (game.cutTime < 1e-7) game.cutTime = 0;
  if (game.morale < 1e-7) game.morale = 0;
}
function resetEncounter() {
  for (let m of captainModels) m.root.visible = false;
  game.general = null;
  targetRing.visible = false;
  game.entryTime = 1.6;
  game.cutTime =
    game.morale =
    fighter.jumpBuffer =
    fighter.jumpY =
    fighter.jumpV =
    game.landTime =
    game.airSlash =
      0;
  for (let c of flashes) c.life = 0;
}
const lines = new Model();
for (let j = -3; j <= 3; j++) {
  let x = 0.035 * j,
    y = 0.759 - 0.013 * cos(j * 4);
  lines.box('#071347', x, y, -0.194, 0.019, 0.128 + 0.017 * cos(j * 4), 0.012);
  lines.box('#2258b9', x + 0.006, y + 0.005, -0.203, 0.007, 0.122, 0.004);
}
const downcast = batch(lines.geo(), new T.MeshBasicMaterial({ vertexColors: true }), COUNT);
const clashMap = (() => {
  let a = canvas(256, 256);
  a.textAlign = 'center';
  a.fillStyle = '#fff6d1';
  a.shadowColor = '#095ecc';
  a.shadowBlur = 10;
  a.font = 'bold 45px serif';
  a.fillText('格擋', 128, 74);
  a.strokeStyle = '#b9ffff';
  a.lineWidth = 6;
  a.beginPath();
  a.ellipse(128, 154, 80, 60, -0.35, 0, TAU);
  a.stroke();
  a.lineWidth = 3;
  a.beginPath();
  a.ellipse(128, 154, 68, 51, -0.35, 0, PI * 1.6);
  a.stroke();
  return tex(a);
})();
const clashBatch = sprites(clashMap, 32, 0.94);
clashBatch.renderOrder = 8;
clashBatch.material.depthTest = false;
const flashes = Array.from({ length: 32 }, () => ({ life: 0 }));
game.lastClang = -10;

export {
  clashBatch,
  downcast,
  flashes,
  officerHUD,
  officerLabel,
  officerPan,
  officerTimers,
  resetEncounter,
};

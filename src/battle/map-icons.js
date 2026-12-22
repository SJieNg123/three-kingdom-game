import { $ } from '../render/kit.js';
import { PI, TAU, clamp, hypot, max } from '../core/math.js';
import { game } from '../state/game.js';
import { bonuses, camps, contested, facility, layered25, supplyMode, trackInfo } from './index.js';

function nodeAt(x, y) {
  let c = camps().find((c) => hypot(c.mapX - x, c.mapY - y) < max(29, c.mapW * 0.65));
  return c;
}
function nodeTip(c) {
  let d = c.owned ? '我方' : '敵方',
    extra = contested(c)
      ? (c.siege.inner ? '內門' : !c.siege.defend && layered25(c) ? '外門' : '城門') +
        '耐久 ' +
        Math.ceil(c.siege.hp) +
        ' / ' +
        Math.ceil(c.siege.max)
      : c.post
        ? bonuses[c.post]
        : c.isHome
          ? '本陣失守即戰敗'
          : c.boss
            ? '攻占本陣即可獲勝'
            : '擊退守軍及守將';
  return (
    c.name +
    '　' +
    d +
    '・' +
    (c.linked ? '通糧' : c.red?.starving ? '斷糧' : '孤立') +
    '　' +
    extra
  );
}
function pointerSite(e) {
  let r = $('chart').getBoundingClientRect();
  return nodeAt(((e.clientX - r.left) * 536) / r.width, ((e.clientY - r.top) * 520) / r.height);
}
game.tipBack = null;
$('chart').onpointermove = (e) => {
  if (!game.mapOpen || game.brief231 || game.board24) return;
  let c = pointerSite(e),
    r = $('orderText');
  if (c) {
    if (game.tipBack == null) game.tipBack = r.textContent;
    r.textContent = nodeTip(c);
  } else restoreTip();
};
function restoreTip() {
  if (game.tipBack != null) $('orderText').textContent = game.tipBack;
  game.tipBack = null;
}
$('chart').onpointerleave = restoreTip;
function mapRoads(a, X, Y) {
  for (let r of game.atlas.links) {
    let color = supplyMode
      ? r.network === 1
        ? '#56cfff'
        : r.network === -1
          ? '#ec6248'
          : '#d7c093'
      : trackInfo[r.type][2];
    a.beginPath();
    for (let [i, n] of r.line.entries()) i ? a.lineTo(X(n.x), Y(n.z)) : a.moveTo(X(n.x), Y(n.z));
    a.lineWidth = 12;
    a.strokeStyle = '#0c0809';
    a.stroke();
    a.lineWidth = 8;
    a.strokeStyle = '#504535';
    a.stroke();
    if (supplyMode && !r.network) a.setLineDash([4, 9]);
    a.lineWidth = game.mapOpen ? 4 : 6;
    a.strokeStyle = color;
    a.stroke();
    a.setLineDash([]);
  }
}
function drawSite(a, c, x, y, w) {
  let hue = c.owned ? '#55d6ff' : '#ff755b',
    outer = c === game.town ? '#ffe091' : hue;
  a.save();
  a.translate(x, y);
  // Small, medium and large strongholds are drawn at different sizes.
  const k = c.isHome ? 1 : [0.86, 1, 1.15][c.size] || 1;
  a.scale(k, k);
  if (c.post) {
    let size = game.mapOpen ? 17 : 18;
    a.save();
    a.rotate(PI / 4);
    a.lineWidth = 5;
    a.strokeStyle = '#19110a';
    a.fillStyle = c.owned ? '#104e79' : '#8f241b';
    a.fillRect(-size, -size, size * 2, size * 2);
    a.strokeRect(-size, -size, size * 2, size * 2);
    a.lineWidth = 2.6;
    a.strokeStyle = outer;
    a.strokeRect(-size, -size, size * 2, size * 2);
    a.restore();
    a.textAlign = 'center';
    a.fillStyle = '#fff5d0';
    a.font = 'bold 23px serif';
    a.fillText(facility[c.post], 0, 8);
  } else {
    let s = game.mapOpen ? 22 : 21;
    a.fillStyle = c.owned ? '#164167' : '#6d1918';
    a.strokeStyle = outer;
    a.lineWidth = 3;
    a.fillRect(-s, -s, 2 * s, 2 * s);
    a.strokeRect(-s, -s, 2 * s, 2 * s);
    for (let i of [-s, s])
      for (let j of [-s, s]) {
        a.fillStyle = hue;
        a.fillRect(i - 4, j - 4, 8, 8);
      }
    a.fillStyle = hue;
    a.beginPath();
    a.moveTo(-10, -14);
    a.lineTo(16, -14);
    a.lineTo(10, -6);
    a.lineTo(16, 2);
    a.lineTo(-10, 2);
    a.fill();
    a.fillStyle = '#fff5d8';
    a.fillRect(-12, -16, 4, 31);
    if (c.boss || c.isHome) {
      a.fillStyle = '#ffdc87';
      a.beginPath();
      for (let [i, [u, v]] of [
        [-15, -39],
        [-7, -33],
        [0, -43],
        [7, -33],
        [15, -39],
        [12, -27],
        [-12, -27],
      ].entries())
        i ? a.lineTo(u, v) : a.moveTo(u, v);
      a.closePath();
      a.fill();
    }
  }
  if (!c.linked) {
    a.fillStyle = '#261a0e';
    a.beginPath();
    a.arc(20, -19, 12, 0, TAU);
    a.fill();
    a.textAlign = 'center';
    a.fillStyle = '#ffbf53';
    a.font = 'bold 29px serif';
    a.fillText('×', 20, -10);
  }
  if (game.mapOpen || !c.post) {
    let label = c.isHome ? '本陣' : c.name;
    a.font = 'bold ' + (game.mapOpen ? 20 : 23) + 'px serif';
    a.textAlign = 'center';
    a.lineWidth = 5;
    a.strokeStyle = '#160e08';
    a.fillStyle = '#140e0ad9';
    a.fillRect(-a.measureText(label).width / 2 - 3, 26, a.measureText(label).width + 6, 23);
    a.strokeText(label, 0, 44);
    a.fillStyle = '#ffe7bd';
    a.fillText(label, 0, 44);
  }
  if (game.mapOpen && contested(c)) {
    a.fillStyle = '#120b07';
    a.fillRect(-25, 20, 50, 7);
    if (!c.siege.defend && layered25(c)) {
      a.fillStyle = '#ffc66b';
      a.fillRect(-24, 21, c.siege.inner ? 0 : 22 * clamp(c.siege.hp / c.siege.max), 5);
      a.fillStyle = '#ff7864';
      a.fillRect(2, 21, c.siege.inner ? 22 * clamp(c.siege.hp / c.siege.max) : 22, 5);
    } else {
      a.fillStyle = '#ffb63f';
      a.fillRect(-24, 21, 48 * clamp(c.siege.hp / c.siege.max), 5);
    }
  } else if (game.mapOpen && c.red && (c.duels || c.fallen)) {
    a.fillStyle = '#170d08';
    a.fillRect(-24, 21, 48, 6);
    a.fillStyle = '#68d7ff';
    a.fillRect(-23, 22, 46 * clamp(c.fallen / c.required), 4);
  }
  a.restore();
}

export { drawSite, mapRoads, nodeAt };

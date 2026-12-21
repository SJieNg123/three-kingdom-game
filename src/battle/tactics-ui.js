import { $ } from '../render/kit.js';
import { TAU, max } from '../core/math.js';
import { game } from '../state/game.js';
import {
  arts24,
  bout,
  camps,
  contested,
  finish24,
  foe24,
  full24,
  live,
  muster24,
  plan24,
  route24,
  showOrders,
  stage24,
  ticket24,
  toggleChart,
} from './index.js';

function status24(o) {
  const label = o.phase === 'gate' && !o.c.red ? '待伏' : stage24[o.phase];
  const sec =
    o.phase === 'road' || (o.phase === 'gate' && o.c.red)
      ? ''
      : ' ' + Math.ceil(max(0, o.ends - game.warClock)) + '秒';
  return label + sec;
}
function warSignal24() {
  const el = $('signal24');
  el.hidden = game.mapOpen || bout || (!plan24 && !foe24);
  if (el.hidden) return;
  const text = [plan24, foe24]
    .filter(Boolean)
    .map(
      (o) =>
        '<div class="' +
        (o.blue ? 'our24' : 'red24') +
        '">' +
        (o.blue ? '我' : '敵') +
        '　' +
        arts24[o.k][0] +
        '・' +
        o.c.name +
        '　' +
        status24(o) +
        '</div>',
    )
    .join('');
  if (el.prev !== text) {
    el.innerHTML = text;
    el.prev = text;
  }
}
function uiMode24() {
  $('dispatch').classList.toggle('ops24', game.board24);
  $('open24').textContent = game.board24 ? '軍團調度　F' : '戰術部署　F';
  $('open24').setAttribute('aria-pressed', game.board24);
  $('choices24').hidden = $('planInfo24').hidden = !game.board24;
}
function toggleBoard24() {
  if (!game.mapOpen) return;
  game.board24 = !game.board24;
  game.brief231 = false;
  if (game.board24) {
    if (plan24) {
      game.kind24 = plan24.k;
      game.site24 = plan24.c;
      game.unit24 = game.blueArmy.indexOf(plan24.team[0]);
      if (game.kind24 === 3) game.mate24 = game.blueArmy.indexOf(plan24.team[1]);
    } else {
      game.site24 = game.town || game.pin || camps().find((c) => live(c.red)) || game.homeBase;
      const avail = game.blueArmy.slice(0, 3).filter(full24);
      const f =
        game.selected >= 0 && game.blueArmy.slice(0, 3).includes(game.forces[game.selected])
          ? game.forces[game.selected]
          : avail.find((f) => f.at === game.site24) || avail[0] || game.blueArmy[0];
      game.unit24 = game.blueArmy.indexOf(f);
      game.mate24 = game.blueArmy.indexOf(
        avail.find((g) => g !== f) || game.blueArmy[(game.unit24 + 1) % 3],
      );
    }
  }
  game.selected = -1;
  showOrders();
}
function team24() {
  return game.kind24 === 3
    ? [game.blueArmy[game.unit24], game.blueArmy[game.mate24]]
    : [game.blueArmy[game.unit24]];
}
function select24(act) {
  if (act === 'cancel' && plan24) {
    finish24(plan24, '撤回軍令', plan24.phase === 'strike');
    showOrders();
    return;
  }
  if (plan24) return;
  if (act === 'issue') {
    if (muster24(ticket24(game.kind24, game.site24, team24()))) toggleChart();
    else showOrders();
    return;
  }
  const n = act.endsWith('-') ? -1 : 1;
  if (act.startsWith('site')) {
    const all = camps();
    game.site24 = all[(all.indexOf(game.site24) + n + all.length) % all.length];
  } else if (act.startsWith('unit')) {
    game.unit24 = (game.unit24 + n + 3) % 3;
    if (game.mate24 === game.unit24) game.mate24 = (game.mate24 + 3 - n) % 3;
  } else if (act.startsWith('mate')) {
    do {
      game.mate24 = (game.mate24 + n + 3) % 3;
    } while (game.mate24 === game.unit24);
  } else if (act.startsWith('kind')) game.kind24 = (game.kind24 + 4 + n) % 4;
  else if (/^[0-3]$/.test(act)) game.kind24 = +act;
  showOrders();
}
function key24(k, repeat) {
  if (!game.mapOpen) return false;
  if (k === 'KeyF') {
    if (!repeat) toggleBoard24();
    return true;
  }
  if (!game.board24) return false;
  const a = {
    ArrowLeft: 'site-',
    ArrowRight: 'site+',
    ArrowUp: 'kind-',
    ArrowDown: 'kind+',
    KeyQ: 'unit-',
    KeyE: 'unit+',
    KeyR: 'mate+',
    Enter: 'issue',
    Backspace: 'cancel',
  }[k];
  if (a || /^Digit[1-4]$/.test(k)) {
    if (!repeat) select24(a || String(+k.slice(-1) - 1));
    return true;
  }
  return false;
}
function glyph24(i) {
  const lines = [
    'M12 65 Q0 20 32 21 L24 13 M32 21 L23 29 M68 65 Q80 20 48 21 L56 13 M48 21 L57 29',
    'M7 15 L7 49 L30 35 L19 33 M30 35 L26 46 M73 15 L73 49 L50 35 L61 33 M50 35 L54 46',
    'M12 63 L16 44 L33 59 L23 59 M33 59 L31 49 M68 63 L64 44 L47 59 L57 59 M47 59 L49 49',
    'M10 67 L10 50 L33 32 L22 32 M33 32 L32 43 M70 67 L70 50 L47 32 L58 32 M47 32 L48 43',
  ][i];
  return (
    '<svg viewBox="0 0 80 80" width="81" height="81" aria-hidden="true"><g fill="none" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"><path stroke="#ff9576" fill="#902d19" d="M40 11l9 9-9 9-9-9z"/><path stroke="#f58562" stroke-dasharray="3 6" d="M40 32v' +
    [11, 31, 36, 5][i] +
    '"/><path stroke="#85e6ff" d="' +
    lines +
    '"/></g></svg>'
  );
}
function selector24(act, label, value) {
  const btn = (n, arrow) =>
    plan24
      ? ''
      : '<button data-act="' +
        act +
        n +
        '" aria-label="' +
        label +
        arrow +
        '">' +
        arrow +
        '</button>';
  return (
    '<div class="picker24"><small>' +
    label +
    '</small>' +
    btn('-', '‹') +
    '<b>' +
    value +
    '</b>' +
    btn('+', '›') +
    '</div>'
  );
}
function showBoard24() {
  const c = game.site24,
    t = team24(),
    q = ticket24(game.kind24, c, t),
    a = arts24[game.kind24],
    amb = game.kind24 === 1 && c.owned && !c.red;
  $('choices24').innerHTML =
    '<h3>兵 法 四 策</h3>' +
    arts24
      .map(
        (v, i) =>
          '<button data-act="' +
          i +
          '" aria-pressed="' +
          (game.kind24 === i) +
          '" ' +
          (plan24 ? 'disabled' : '') +
          '>' +
          glyph24(i) +
          '<span>' +
          v[0] +
          '<small>' +
          v[1] +
          '</small></span><i>0' +
          (i + 1) +
          '</i></button>',
      )
      .join('') +
    '<p>↑ ↓ 選策　　← → 切換據點</p>';
  const row = (f, i) =>
    selector24(
      i ? 'mate' : 'unit',
      i ? '協軍' : '主軍',
      f.name + '<small>士氣 ' + Math.round(f.spirit) + '</small>',
    );
  let info = amb ? '在敵軍抵達前設伏，削減兵力並阻敵七秒。' : a[2];
  if (game.kind24 === 3 && !contested(c)) info = '兩軍到齊後，同時向守軍發起突擊。';
  const effect = amb
    ? '截斷進軍　敵軍士氣 −12'
    : game.kind24 === 3 && !contested(c)
      ? '士氣 −10　軍團攻擊 +50%'
      : a[3];
  const eta = q.eta ? '行軍約 ' + q.eta + ' 秒' : '已在據點';
  const label = plan24
    ? '軍令執行中　・　' + status24(plan24)
    : q.why ||
      eta + (amb ? '　待伏 120 秒' : contested(c) ? '　破門後列陣' : '　列陣 ' + a[5] + ' 秒');
  $('planInfo24').innerHTML =
    '<h3>' +
    a[0] +
    '<em>' +
    (amb ? '守勢' : '突擊 ' + a[6] + ' 秒') +
    '</em></h3>' +
    selector24(
      'site',
      '目標',
      c.name + '<small>' + (c.red ? '敵軍 ' + Math.round(c.red.spirit) : '我方') + '</small>',
    ) +
    t.map(row).join('') +
    '<div class="tips24">' +
    info +
    '<strong>' +
    effect +
    '</strong></div><p class="' +
    (q.why && !plan24 ? 'deny24' : '') +
    '">' +
    label +
    '</p>' +
    (plan24
      ? '<button id="cancel24" data-act="cancel">撤回軍令</button>'
      : '<button id="issue24" data-act="issue" ' +
        (q.why ? 'disabled' : '') +
        '>下達軍令　Enter</button>');
  $('legend10').innerHTML =
    '<span style="color:#83e6ff">主軍</span>　' +
    (game.kind24 === 3 ? '<span style="color:#ffd378">協軍</span>　' : '') +
    '虛線為行軍路線';
  $('orderText').textContent = plan24
    ? '軍議暫停戰局　・　Tab 返回戰場'
    : '點選地圖據點　・　F 返回調度';
  $('objectives9').innerHTML =
    '軍團士氣須達 40。' +
    (game.kind24 === 2
      ? '敵軍士氣 80 以下才會追擊。'
      : game.kind24 === 3
        ? '兩軍合攻一次，削減城門最大耐久的 28%。'
        : game.kind24 === 1
          ? '我方據點可攔截來軍，交戰區則引敵入藍圈。'
          : '破門後兵分兩翼，合圍時打斷敵兵防禦。') +
    '<br>Q / E 切換主軍　' +
    (game.kind24 === 3 ? 'R 切換協軍　' : '') +
    '戰術結束後整備 18 秒。<br>' +
    (foe24
      ? '敵情　' + foe24.c.name + '・' + arts24[foe24.k][0] + '　' + status24(foe24)
      : '藍色標記為我軍部署，紅色為敵軍威脅。');
}
$('open24').onclick = toggleBoard24;
for (let name of ['choices24', 'planInfo24'])
  $(name).onclick = (e) => {
    const b = e.target.closest('button[data-act]');
    if (b && !b.disabled) select24(b.dataset.act);
  };
function paint24(a, X, Y) {
  if (!game.site24) return;
  a.save();
  const t = team24();
  t.forEach((f, i) => {
    const path = plan24 ? f.route : route24(f, game.site24).path;
    let col = i ? '#ffd573' : '#69edff';
    a.beginPath();
    a.moveTo(X(f.x), Y(f.z));
    for (const n of path) a.lineTo(X(n.x), Y(n.z));
    if (path.length) {
      a.strokeStyle = '#130d0a';
      a.lineWidth = 7;
      a.stroke();
      a.setLineDash([7, 6]);
      a.strokeStyle = col;
      a.lineWidth = 4;
      a.stroke();
      a.setLineDash([]);
    }
    let x = X(f.x) + (i ? 22 : -22),
      y = Y(f.z) - 18;
    a.fillStyle = '#101a20';
    a.strokeStyle = col;
    a.lineWidth = 2;
    a.beginPath();
    a.arc(x, y, 13, 0, TAU);
    a.fill();
    a.stroke();
    a.fillStyle = col;
    a.font = 'bold 16px war';
    a.textAlign = 'center';
    a.fillText(i ? '協' : '主', x, y + 5);
  });
  a.strokeStyle = '#ffdb79';
  a.lineWidth = 3;
  a.beginPath();
  a.arc(X(game.site24.x), Y(game.site24.z), 34, 0, TAU);
  a.stroke();
  a.restore();
}

export { key24, paint24, showBoard24, uiMode24, warSignal24 };

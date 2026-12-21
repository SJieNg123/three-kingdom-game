import { $ } from '../render/kit.js';
import { TAU, abs, clamp, dirDistance, hypot, max } from '../core/math.js';
import { game } from '../state/game.js';
import {
  SACK,
  averageSpirit,
  camps,
  causes231,
  facility,
  finish24,
  live,
  logisticsHUD,
  map13,
  mapState231,
  newsSerial,
  nodeAt,
  noticeUI,
  onStation,
  paintMap,
  plan24,
  planTrip,
  postNames,
  refresh10,
  report,
  risks231,
  routing13,
  secureRoute,
  sendTo,
  serving24,
  showBoard24,
  spot15,
  stance13,
  supplyText,
  title231,
  toggleChart,
  uiMode24,
  warSignal24,
  warTime,
  warriorNames,
} from './index.js';

function warHud() {
  warSignal24();
  noticeUI(averageSpirit(true), averageSpirit(false));
  $('spBlue').style.transform = 'scaleX(' + averageSpirit(true) / 100 + ')';
  $('spRed').style.transform = 'scaleX(' + averageSpirit(false) / 100 + ')';
  $('alarm').hidden = !game.raidAlarm;
  if (game.raidAlarm)
    $('alarm').textContent =
      '本陣遇襲　守備 ' + Math.ceil(100 - game.homeBase.breach) + '%　｜　Tab 調兵';
  logisticsHUD();
  let list = game.chronicle.filter((x) => game.warClock - x.stamp < 7.8).slice(0, 3);
  let mark = newsSerial * 10 + list.length;
  if (game.warVersion !== mark) {
    $('battleLog').innerHTML = list
      .map((r) => '<span class="' + (r.side < 0 ? 'loss' : 'gain') + '">' + r.text + '</span>')
      .join('');
    game.warVersion = mark;
  }
}
function uiMode231() {
  uiMode24();
  const u = $('dispatch');
  u.classList.toggle('intel231', game.brief231);
  $('brief231').textContent = game.brief231 ? '軍團調度　V' : '戰場弱點　V';
  $('brief231').setAttribute('aria-pressed', game.brief231);
  $('pick231').hidden = $('effects231').hidden = !game.brief231;
}
function toggle231() {
  game.board24 = false;
  game.brief231 = !game.brief231;
  game.selected = -1;
  if (game.brief231) {
    game.side231 = false;
    game.focus231 = null;
  }
  showOrders();
}
$('brief231').onclick = toggle231;
function select231(c) {
  if (!c) return;
  if (c.isHome || c.boss) {
    $('orderText').textContent = c.isHome
      ? '我方本陣失守即戰敗，請保護鄰近要地'
      : '擊敗主將、攻占本陣即可獲勝';
    return;
  }
  game.focus231 = c;
  game.side231 = c.owned;
  showOrders();
}
// Forecast 20 s at rest, without mutating or advancing the campaign.
function forecast231(f, net, site) {
  let r = risks231(f, net),
    delta = r.penalty - f.debt231;
  let drift = clamp(delta, -27, 20 * (0.56 + 0.025 * r.penalty));
  let shock = 0;
  if (site && !site.owned && !site.taken231) shock = f.blue ? (f.at === site ? 16 : 5) : -5;
  else if (site?.owned && !site.lost231 && f.blue) shock = -9;
  const starving = r.food ? 0 : max(0, 20 - (f.food ?? SACK) + 0.5);
  const after = clamp(clamp(f.spirit + shock, 0, 100) - drift - starving * 0.32, 0, 100);
  return { ...r, after };
}
function preview231(c) {
  const net = mapState231(c),
    rows = [];
  for (let f of game.forces) {
    if (!live(f) || (f === c.red && !c.owned)) continue;
    const a = forecast231(f, game.network231, null),
      b = forecast231(f, net, c);
    let loss = a.after - b.after;
    const score =
      (f.blue === c.owned ? 1 : -1) * loss + (a.signal !== b.signal ? 4 : 0) + (f.aux ? -2 : 0);
    if (abs(loss) < 0.01 && a.flags === b.flags && a.signal === b.signal) continue;
    rows.push({ f, a, b, score });
  }
  rows.sort((a, b) => b.score - a.score || a.f.id - b.f.id);
  return { c, rows, score: rows.reduce((t, q) => t + max(q.score, 0), 0) + (spot15(c) ? 30 : 0) };
}
function symbol231(c) {
  return c.isHome || c.boss ? '帥' : facility[c.post];
}
function reason231(q) {
  const { a, b } = q,
    added = b.flags & ~a.flags,
    relieved = a.flags & ~b.flags;
  let reason = added
    ? causes231(added)
    : relieved
      ? '解除' + causes231(relieved)
      : a.signal !== b.signal
        ? b.signal
          ? '烽火支援'
          : '失去烽火'
        : '戰線易手';
  if (b.after <= 20) reason += '・恐潰逃';
  else if (b.after < 40) reason += '・禁衝鋒';
  else if (!b.food) reason += '・停補給';
  return reason;
}
let current231 = null;
function showForecast231() {
  const all = camps()
    .filter((c) => c.owned === game.side231 && !c.isHome && !c.boss)
    .map(preview231)
    .sort((a, b) => b.score - a.score);
  current231 = all.find((a) => a.c === game.focus231) || all[0];
  const c = (game.focus231 = current231?.c);
  const pick = $('pick231'),
    info = $('effects231');
  pick.innerHTML =
    '<div class="tabs231"><button data-side="0" aria-pressed="' +
    !game.side231 +
    '">攻敵弱點</button><button data-side="1" aria-pressed="' +
    game.side231 +
    '">我方要地</button></div><div class="choices231">' +
    all
      .map(({ c, rows }) => {
        const warn = spot15(c);
        return (
          '<button data-place="' +
          c.id +
          '" aria-pressed="' +
          (game.focus231 === c) +
          '"><i>' +
          symbol231(c) +
          '</i><b>' +
          c.name +
          '</b><small>' +
          (warn ? warn.text : c.post ? postNames[c.post] : '側翼城池') +
          '</small><span>›</span></button>'
        );
      })
      .join('') +
    '</div><p>推演不計後續交戰與增援</p>';
  $('objectives9').innerHTML =
    '擊倒旗兵可清除附近鼓舞，擊破精英隊長可削弱衛士。<br>士氣低於 40 無法衝鋒，降至 20 可能潰逃。';
  $('legend10').innerHTML =
    '<b>金圈</b>　推演目標　　　<span class="warn10">虛線</span>　受影響軍團';
  $('orderText').textContent = '← →　攻守　　↑ ↓　據點　　Enter　設定指引';
  if (!c) {
    info.innerHTML = '<h3>軍情</h3><p>本方只餘本陣，請查看對方據點。</p>';
    return;
  }
  let note =
    c.post === 1
      ? '失去最後一座通糧的糧倉，全軍改用存糧。'
      : c.post === 3
        ? '切斷相鄰烽火，守軍失去支援。其他通糧的烽臺可接替。'
        : '切斷道路可孤立守軍。兩處相鄰敵據點可形成夾擊。';
  const warn = spot15(c);
  if (warn)
    note =
      warn.name +
      '軍' +
      warn.text +
      '，' +
      (warn.sec ? '約 ' + warn.sec + ' 秒後抵達。' : '請立即派兵增援。');
  info.innerHTML =
    '<h3><em>' +
    (game.side231 ? '失守' : '攻取') +
    '</em>' +
    c.name +
    '</h3><p>' +
    note +
    '</p><div class="label231">推演二十秒<span>士氣　目前　›　預估</span></div><div class="rows231">' +
    (current231.rows
      .map((q) => {
        let f = q.f,
          u = Math.round(f.spirit),
          w = Math.round(q.b.after);
        return (
          '<div class="row231 ' +
          (f.blue ? 'own231' : '') +
          '"><b>' +
          title231(f) +
          '</b><strong>' +
          u +
          '　›　' +
          w +
          '</strong><i style="--was:' +
          u +
          '%;--next:' +
          w +
          '%"></i><small>' +
          reason231(q) +
          '</small></div>'
        );
      })
      .join('') || '<p>其餘軍團的士氣及補給狀況不變。</p>') +
    '</div><button id="guideAim231">' +
    (game.side231 ? '設定救援指引' : '設定進攻指引') +
    '</button>';
  $('guideAim231').onclick = () => {
    game.pin = c === game.town ? null : c;
    if (game.pin || game.gate) planTrip(game.pin);
    game.brief231 = false;
    game.selected = -1;
    showOrders((game.pin ? '指引已設定　' : '目前位於　') + c.name + '　・　可選左側軍團增援');
  };
  const chosen = pick.querySelector('[data-place][aria-pressed="true"]');
  if (chosen) chosen.parentElement.scrollTop = max(0, chosen.offsetTop - 220);
}
$('pick231').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.side != null) {
    game.side231 = !!Number(b.dataset.side);
    game.focus231 = null;
    showOrders();
  } else select231(camps()[+b.dataset.place]);
};
function mark231(a, X, Y) {
  if (!game.focus231) return;
  const x = X(game.focus231.x),
    y = Y(game.focus231.z);
  a.save();
  a.strokeStyle = '#ffdb77';
  a.lineWidth = 3;
  a.beginPath();
  a.arc(x, y, 32, 0, TAU);
  a.stroke();
  const seen = new Set();
  for (const q of current231.rows) {
    const f = q.f;
    if (
      !f.at ||
      seen.has(f.at) ||
      f.at === game.focus231 ||
      (q.a.flags === q.b.flags && q.a.signal === q.b.signal)
    )
      continue;
    seen.add(f.at);
    const u = X(f.at.x),
      v = Y(f.at.z),
      d = hypot(u - x, v - y) || 1;
    a.setLineDash([5, 6]);
    a.lineWidth = 2.8;
    a.strokeStyle = '#ffe8a6';
    a.beginPath();
    a.moveTo(x + (32 * (u - x)) / d, y + (32 * (v - y)) / d);
    a.lineTo(u - (30 * (u - x)) / d, v - (30 * (v - y)) / d);
    a.stroke();
    a.setLineDash([]);
    a.strokeStyle = f.blue ? '#7bdbff' : '#ff8856';
    a.beginPath();
    a.arc(u, v, 29, 0, TAU);
    a.stroke();
  }
  a.restore();
}
function browse231(k) {
  if (k === 'ArrowLeft' || k === 'ArrowRight') {
    game.side231 = k === 'ArrowRight';
    game.focus231 = null;
    showOrders();
    return;
  }
  if (k === 'Enter') {
    $('guideAim231')?.click();
    return;
  }
  const rows = [...$('pick231').querySelectorAll('[data-place]')];
  const i = rows.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
  if (i >= 0) rows[(i + (k === 'ArrowUp' ? -1 : 1) + rows.length) % rows.length].click();
}

function lineUp(f) {
  let state = f.merged
    ? '併入援軍'
    : f.out
      ? '已撤離'
      : f.stopUntil > game.warClock
        ? '途中交戰'
        : f.goal
          ? '前往' + f.goal.name
          : f.at?.red && (onStation(f.at).length || f.at === game.town)
            ? '交戰・' + f.at.name
            : (f.hold ? '駐守・' : '') + (f.at?.name || '行軍');
  let count = f.men;
  let tag = f.blue && f.role !== '守備' && live(f) ? 'button' : 'div';
  return (
    '<' +
    tag +
    ' data-unit="' +
    f.id +
    '" class="force ' +
    (game.selected === f.id ? 'chosen ' : '') +
    (f.out ? 'out' : '') +
    '" style="--army:' +
    (f.blue ? '#81dcff' : '#ff977b') +
    ';--fill:' +
    f.spirit +
    '%"><b><span class="squadName">' +
    f.name +
    '</span>' +
    state +
    '<em>' +
    count +
    ' 兵</em></b><small>' +
    (f.disarmed ? '殘軍' : f.role) +
    '<i></i>士氣 ' +
    Math.ceil(f.spirit) +
    '　<span class="formation13 ' +
    (routing13(f) ? 'flee' : '') +
    '">' +
    (f.out ? '' : stance13(f)) +
    '</span>' +
    supplyText(f) +
    '</small></' +
    tag +
    '>'
  );
}
function showOrders(tip = '') {
  uiMode231();
  game.tipBack = null;
  refresh10();
  map13();
  $('warTime').textContent = warTime(game.warClock);
  $('unsetPin').textContent = game.selected >= 0 ? '恢復軍團自主行動' : '恢復自動指引';
  $('battleTitle').textContent = game.mission.name + '　・　曠野奇襲';
  $('ourForces').innerHTML = game.blueArmy.map(lineUp).join('');
  $('theirForces').innerHTML = game.forces
    .filter((f) => !f.blue && !f.aux)
    .sort((a, b) => +a.out - +b.out)
    .map(lineUp)
    .join('');
  $('history9').innerHTML = game.chronicle
    .map(
      (r) =>
        '<div class="' +
        (r.side < 0 ? 'loss' : 'gain') +
        '"><time>' +
        warTime(r.stamp) +
        '</time>' +
        r.text +
        '</div>',
    )
    .join('');
  $('objectives9').innerHTML =
    '攻占' +
    game.enemyBase.name +
    '，擊敗主將' +
    warriorNames[game.enemyBase.champion] +
    '。我方本陣失守或主角陣亡即敗。<br>本陣守備 ' +
    Math.ceil(100 - game.homeBase.breach) +
    '%　　指引目標　' +
    (game.pin?.name || game.goalTown?.name || '自動');
  $('orderText').textContent =
    tip ||
    (game.selected >= 0
      ? '已選 ' + game.forces[game.selected].name + ' 軍　・　點選城池或據點派遣'
      : '點地圖設定指引　・　先選左側軍團可調兵');
  if (game.board24) showBoard24();
  else if (game.brief231) showForecast231();
  paintMap();
}
$('ourForces').onclick = (e) => {
  let b = e.target.closest('button[data-unit]');
  if (!b) return;
  let id = +b.dataset.unit;
  game.selected = game.selected === id ? -1 : id;
  showOrders();
};
$('fold').onclick = () => toggleChart();
$('unsetPin').onclick = () => {
  if (game.selected >= 0) {
    let f = game.forces[game.selected];
    if (serving24(f)) finish24(plan24, '改派軍團，撤回軍令', plan24.phase === 'strike');
    f.order = null;
    f.post = null;
    f.safe = null;
    f.hold = false;
    f.rest = 0;
    if (f.goal) {
      let c = camps()
        .filter((c) => !c.owned)
        .sort((a, b) => dirDistance(f, a) - dirDistance(f, b))[0];
      if (c) sendTo(f, c, false);
    }
    game.selected = -1;
    report(f.name + '軍恢復自主行動', 1);
    showOrders(f.name + '軍恢復自主行動');
    return;
  }
  game.pin = null;
  game.selected = -1;
  if (game.gate) planTrip();
  else {
    game.route = [];
    game.goalTown = null;
  }
  showOrders('已恢復自動指引');
};
function chooseMap(e) {
  if (!game.mapOpen) {
    toggleChart();
    return;
  }
  let r = $('chart').getBoundingClientRect();
  let x = ((e.clientX - r.left) * 536) / r.width,
    z = ((e.clientY - r.top) * 520) / r.height;
  let c = nodeAt(x, z);
  if (game.board24) {
    if (c && !plan24) {
      game.site24 = c;
      showOrders();
    }
    return;
  }
  if (game.brief231) {
    if (c) select231(c);
    return;
  }
  if (!c) {
    if (game.selected !== -1) {
      game.selected = -1;
      showOrders();
    } else toggleChart();
    return;
  }
  let text;
  if (game.selected >= 0) {
    let f = game.forces[game.selected];
    if (serving24(f)) finish24(plan24, '改派軍團，撤回軍令', plan24.phase === 'strike');
    f.hold = false;
    f.order = c;
    f.safe = secureRoute;
    f.post = c.owned ? c : null;
    if (c !== f.at) sendTo(f, c);
    else {
      f.hold = true;
      f.rest = 0;
      report(f.name + '軍留守' + c.name, 1);
    }
    game.orders++;
    text = f.name + '軍奉命' + (f.at === c ? '留守' : '前往') + c.name;
    game.selected = -1;
  } else {
    game.pin = c === game.town ? null : c;
    if (game.pin || game.gate) planTrip(game.pin);
    else {
      game.route = [];
      game.goalTown = null;
    }
    text = game.pin ? '指引已設定　・　' + c.name : '已抵達' + c.name;
  }
  showOrders(text);
}

export { browse231, chooseMap, mark231, preview231, showOrders, toggle231, uiMode231, warHud };

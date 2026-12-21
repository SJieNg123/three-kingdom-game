// Per-hit candidates are committed once per render. A swept attack can contact
// many soldiers in one frame, so prefer the officer, then the closest in front.
import { $ } from '../render/kit.js';
import { canUkemi } from '../combat/rules.js';
import { clamp, cos, hypot, max, min, sin } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import {
  bout,
  chief23,
  contested,
  doorLabel252,
  heroBase,
  layered25,
  line25,
  onWall25,
  p,
  playerId,
  spirit17,
  street25,
  taunt12,
  wake17,
  warriorNames,
} from './index.js';

const fieldUI = { unit: null, next: null, seconds: 0, blue: null, red: null, news: 0, age: 0 };
const ranksUI = [
  '長矛兵',
  '持劍兵',
  '弓箭兵',
  '盾牌兵',
  '舉旗兵',
  '投石兵',
  '騎兵',
  '重甲兵',
  '弩兵',
  '精英衛士',
];
function hitUI(e, fixture) {
  if (!e || (!game.town && !e.raider)) return;
  let boss = e === game.general;
  let dx = p.x - e.x,
    dz = p.z - e.z,
    d = hypot(dx, dz);
  let cost = fixture ? 20 : boss ? -100 : d - 0.62 * (sin(p.dir) * dx + cos(p.dir) * dz);
  if (fieldUI.next && fieldUI.next.cost < cost) return;
  let key = fixture?.key || 'health';
  fieldUI.next = {
    e,
    key,
    cost,
    birth: e.generation,
    zone: game.town,
    title:
      fixture?.title ||
      (boss ? e.name : chief23(e) ? '精英隊長' : e.unhorsed23 ? '落馬騎兵' : ranksUI[e.kind]),
    unit:
      fixture?.unit ||
      (boss
        ? e.champion != null
          ? '守城主將'
          : '守城武將'
        : e.band252
          ? e.band252.name + '軍'
          : e.raider
            ? '伏兵軍團'
            : game.town?.red?.name && !game.town.red.aux
              ? game.town.red.name + '軍'
              : (game.town?.name || '據點') + '守軍'),
    face: boss ? (e.champion ?? (e.female ? '將' : 6)) : fixture?.unit === '攻城軍團' ? '攻' : 5,
    total: fixture?.total || e.maxHP,
    life: e[key],
  };
}
function renderEnemyUI() {
  let ui = fieldUI,
    card = $('hitCard');
  if (ui.next) {
    let u = (ui.unit = ui.next);
    ui.next = null;
    ui.seconds = u.life <= 0 ? 0.94 : 2.65;
    card.querySelector('strong').textContent = u.title;
    card.querySelector('small').textContent = u.unit;
    card.querySelector('.headShot').dataset.face = u.face;
  }
  let u = ui.unit;
  if (!u || ui.seconds <= 0 || bout) {
    card.hidden = true;
    return;
  }
  if (game.town !== u.zone) {
    card.hidden = true;
    ui.unit = null;
    return;
  }
  if (u.e.generation === u.birth) u.life = u.e[u.key];
  else u.life = 0;
  if (u.life <= 0) ui.seconds = min(0.94, ui.seconds);
  card.querySelector('.jadeFrame i').style.transform = 'scaleX(' + clamp(u.life / u.total) + ')';
  card.style.opacity = clamp(ui.seconds / 0.24);
  card.hidden = false;
}
function detailsUI(on) {
  $('hud').classList.toggle('details', on);
  let b = $('fieldSwitch').firstElementChild;
  b.setAttribute('aria-pressed', on);
  b.title = (on ? '收起' : '展開') + '戰場指令（F2）';
  b.lastElementChild.textContent = on ? '收起' : '戰令';
}
$('fieldSwitch').firstElementChild.onclick = (e) => {
  detailsUI(!$('hud').classList.contains('details'));
  e.currentTarget.blur();
};
$('spiritAction').onclick = (e) => {
  wake17();
  e.currentTarget.blur();
};
function resetUI() {
  Object.assign(fieldUI, {
    unit: null,
    next: null,
    seconds: 0,
    blue: null,
    red: null,
    news: 0,
    age: 0,
  });
  detailsUI(false);
  $('warriorHud').querySelector('strong').textContent = warriorNames[playerId()];
  $('warriorHud').querySelector('.headShot').dataset.face = playerId();
  $('spiritNews').querySelector('.headShot').dataset.face = playerId();
  $('spiritNews').querySelector('b').textContent = warriorNames[playerId()];
  $('hitCard').hidden = $('spiritNews').hidden = true;
}
function clockUI(dt) {
  const u = fieldUI;
  u.age += dt;
  u.seconds = max(0, u.seconds - dt);
  u.news = max(0, u.news - dt);
}
// Small fractional changes from casualties and supply are combined at whole
// morale points. Both announcements use the same averages as the gauge.
function noticeUI(ours, theirs) {
  const u = fieldUI,
    n = $('spiritNews');
  let share = ours + theirs ? ours / (ours + theirs) : 0.5;
  $('spiritHud').style.setProperty('--share', 100 * share + '%');
  let b = Math.round(ours),
    r = Math.round(theirs);
  if (u.blue === null) {
    u.blue = b;
    u.red = r;
  }
  if (b !== u.blue || r !== u.red) {
    let first = b - u.blue,
      second = r - u.red;
    if (
      !u.news ||
      u.age - u.last > 1.1 ||
      Math.sign(u.a) * first < 0 ||
      Math.sign(u.z) * second < 0
    ) {
      u.a = u.z = 0;
      u.last = u.age;
      n.animate(
        [
          { opacity: 0, translate: '-48px 0' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 190, easing: 'ease-out' },
      );
    }
    u.a += first;
    u.z += second;
    u.blue = b;
    u.red = r;
    u.news = 3;
    let line = (name, x) => (x ? name + '士氣' + (x > 0 ? '上升 ' + x : '下降 ' + -x) : '');
    n.querySelector('span').textContent = [line('我軍', u.a), line('敵軍', u.z)]
      .filter(Boolean)
      .join('　');
    n.querySelector('.headShot').dataset.face = u.a ? playerId() : 'foe';
    n.querySelector('b').textContent = u.a ? warriorNames[playerId()] : '敵軍';
  }
  if (game.dispatch231 && game.warClock < game.dispatch231.until) {
    n.hidden = false;
    n.style.opacity = clamp((game.dispatch231.until - game.warClock) / 0.32);
    n.querySelector('b').textContent = game.dispatch231.title;
    n.querySelector('span').textContent = game.dispatch231.text;
    n.querySelector('.headShot').dataset.face = game.dispatch231.side > 0 ? playerId() : 'foe';
    return;
  }
  if (game.dispatch231) {
    game.dispatch231 = null;
    u.news = 0;
  }
  n.hidden = u.news <= 0;

  n.style.opacity = clamp(u.news / 0.32);
}
function fieldHUD() {
  let c = game.town || game.goalTown,
    bar = $('holdFill'),
    name = $('holdName');
  let siege = contested(game.town),
    fill = 0;
  if (siege) {
    let s = game.town.siege;
    name.textContent =
      game.town.name +
      '・' +
      (s.top25
        ? '城牆'
        : s.inner
          ? '內門'
          : !s.defend && layered25(game.town)
            ? '外門'
            : s.port.name) +
      (!s.top25 && !s.inner ? '　' + doorLabel252(s.port) : '');
    fill = s.top25
      ? s.crew.reduce((n, e) => n + e.health, 0) / s.crew.reduce((n, e) => n + e.maxHP, 0)
      : clamp(s.hp / s.max);
  } else if (c) {
    name.textContent = (game.town ? '' : '前往 ') + c.name;
    let army = clamp(c.fallen / max(1, c.required));
    fill = !c.red ? 1 : !c.officers ? army : 0.75 * army + 0.25 * clamp(c.duels / c.officers);
  } else name.textContent = '行軍中';
  bar.parentElement.hidden = !c;
  bar.style.transform = 'scaleX(' + fill + ')';
  bar.className =
    siege && !game.town.siege.defend ? 'gateFill' : c?.owned && !c.red ? 'blueFill' : '';
  $('lifeJade').style.transform = 'scaleX(' + clamp(game.hp / heroBase.health) + ')';
  $('chiJade').style.transform = $('energy').style.transform;
  let a = spirit17,
    amount = a.awake ? a.awake / 15 : a.meter / 100;
  let btn = $('spiritAction');
  btn.classList.toggle('available', amount >= 1 || a.awake > 0);
  for (let i = 0; i < 5; i++)
    btn.children[i].style.setProperty('--charge', 100 * clamp(amount * 5 - i) + '%');
  $('countHud').firstElementChild.textContent = game.kills;
  $('combo').hidden = game.combo <= 1 || game.comboTime <= 0;
  $('combo').style.opacity = clamp(game.comboTime / 0.42);
  let hint = $('cue198');
  const arrival = game.general?.notice > 0 && game.general.health > 0 && !bout;
  const ask = $('ask12');
  if (arrival && !taunt12 && !$('invite12').hidden)
    ask.textContent = game.general.name + '出陣 ・ ' + ask.textContent;
  let line =
    canUkemi() || fighter.charge || fighter.counterWindow || fighter.chaseWindow
      ? $('next16').textContent
      : $('alarm').hidden
        ? ''
        : $('alarm').textContent;
  if (!line && game.general?.notice > 0 && game.general.health <= 0 && !bout)
    line = game.general.name + '已被擊敗';
  if (
    !line &&
    siege &&
    (fieldUI.age < 7 || onWall25() || street25() || game.town.siege.port.open > 0)
  )
    line = line25(game.town.siege);
  if (!line && game.automatic) line = '自動展示　 T  接管';
  hint.textContent = line;
  hint.hidden = !line;
  renderEnemyUI();
}

export { clockUI, detailsUI, fieldHUD, hitUI, noticeUI, ranksUI, resetUI };

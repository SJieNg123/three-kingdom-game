import { $ } from '../render/kit.js';
import { TAU, cos, max, sin } from '../core/math.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { note } from '../audio/sound.js';
import { rand } from '../core/random.js';
import {
  allied22,
  emit,
  endTrial201,
  guard15,
  gust,
  init19,
  leave,
  msg,
  p,
  playerId,
  prepare21,
  report,
  resetTrial201,
  ride21,
  spirit17,
  trialSnapshot201,
} from './index.js';

let tour18;
function prepare18() {
  document.querySelectorAll('.pairs17 b').forEach((e, i) => {
    if (i < 3) e.textContent = allied22(i);
  });
  prepare21();
  let tree = window.career18.load(playerId());
  tour18 = { tree, demo: false, paid: false, alive: true, time: 0, officers: 0 };
  if (tree[2] >= 3) spirit17.meter = 50;
  resetTrial201();
  init19();
}
function skill18(path, step) {
  return (tour18?.tree[path] || 0) >= step;
}
function rescue18() {
  if (game.hp > 0 || !tour18.alive || !skill18(1, 3)) return;
  tour18.alive = false;
  game.hp = 30;
  fighter.invul = max(fighter.invul, 2);
  game.flash = 0.32;
  msg('不　屈　・　回復生命', 1.6);
  report('不屈發動　免死一次', 1);
  note(196, 588, 0.53, 0.4);
  note(392, 784, 0.62, 0.38, 0.15);
  gust(p, 5, TAU, 'song', 0.25);
  for (let i = 0; i < 40; i++)
    emit(0, p.x + sin(i * 2.4), 0.21, p.z + cos(i * 2.4), 0, rand(4, 10), 0, 0.72, 0.05, '#80ffdd');
}
function award18() {
  let t = tour18;
  if (t.paid) return;
  t.paid = true;
  const snapshot = trialSnapshot201();
  const result = window.career18.settle({
    ...snapshot,
    ride21,
    officers: t.officers,
    held: guard15.held,
    breaches: game.breaches,
    posts: game.postsTaken,
    time: max(1, Math.floor(t.time)),
  });
  let { badge, reward, note, title, rise, points, xp, next, stored } = result;
  window.career18.show(result.prizes, playerId());
  endTrial201(snapshot, result);
  window.mount21.report(result.stable);
  $('award18').hidden = false;
  $('mark18').textContent = badge || (t.demo ? '演' : '敗');
  $('prize18').textContent =
    '戰功 +' + reward + '　' + note + (result.metals ? '　｜　' + result.metals : '');
  $('promotion18').textContent =
    (rise ? '晉升　' : '') +
    title +
    '　' +
    xp +
    (next ? ' / ' + next : '　滿階') +
    '　・　可用 ' +
    points +
    ' 點' +
    (stored ? '' : '　請匯出存檔');
  $('train18').hidden = false;
  if (!game.automatic && rise) {
    noteRise18();
  }
}
function noteRise18() {
  for (let i = 0; i < 4; i++)
    note([294, 370, 440, 587][i], [294, 370, 440, 587][i], 0.63, 0.29, 0.125 * i, 0, 'triangle');
}
$('train18').onclick = () => leave('school');

export { award18, prepare18, rescue18, skill18, tour18 };

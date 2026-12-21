import { $ } from '../render/kit.js';
import { TIMING, canAct, raiseGuard, releaseTechnique } from '../combat/rules.js';
import { ac, master, sfx, unlock } from '../audio/sound.js';
import { fighter } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { reseed } from '../core/random.js';
import {
  abandon19,
  art16,
  award18,
  bout,
  browse231,
  challenge12,
  choose14,
  clear12,
  contested,
  detailsUI,
  doors,
  follow,
  frame,
  graphics,
  guard15,
  guard16,
  hud,
  items,
  key24,
  keys,
  land251,
  manual16,
  missiles,
  msg,
  order13,
  orderKeys13,
  p,
  panel14,
  panel15,
  particles,
  playerId,
  point14,
  prepare18,
  press16,
  rankNames,
  requestSiege,
  reset16,
  reset17,
  resetArts,
  resetCamera,
  resetEncounter,
  resetItems,
  resetRide,
  resetUI,
  risk19,
  rotateKey,
  season,
  spirit17,
  startField,
  toggle231,
  toggleChart,
  toggleGuide23,
  toggleHigh13,
  toggleRide,
  toggleTrial201,
  tour18,
  updateChest19,
  wake17,
  warTime,
  world,
} from './index.js';

function mode(auto) {
  if (auto && !abandon19(true)) return;
  if (auto && tour18) {
    items[3].live = false;
    if (!tour18.demo && tour18.challenge.match && !tour18.challenge.has)
      tour18.challenge.preview = 4;
    tour18.demo = true;
    updateChest19();
  }
  follow.moveKey = 0;
  game.automatic = auto;
  $('mode').textContent = auto ? '手動接管' : '自動展示';
  $('auto').classList.toggle('active', auto);
  if (game.phase === 'ready') game.phase = 'play';
  game.autoClock = 0;
  releaseTechnique();
  keys.clear();
}
function menu(title, info, end) {
  if (!end) $('drops19').hidden = $('loot19').hidden = true;
  $('overlay').inert = !$('unlock201').hidden;
  if (!end) $('earned21').hidden = $('award18').hidden = $('report201').hidden = true;
  $('nextLevel').hidden = !end || !game.victory || game.level === 2;
  $('overlay').hidden = false;
  $('result').textContent = title;
  $('detail').textContent = info;
  $('resume').style.display = end ? 'none' : '';
  $('reset').classList.toggle('active', end);
  releaseTechnique();
  keys.clear();
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
}
function finish() {
  game.phase = 'end';
  game.restartIn = 4.5;
  game.shake = 0;
  game.flash = game.hurt = 0;
  award18();
  if (game.victory) sfx('win');
  menu(
    game.victory ? ['楓林大捷', '水寨大捷', '破城大捷'][game.level] : '兵敗赤霞關',
    game.warEnd +
      '　・　' +
      warTime(tour18.time) +
      '\n個人擊破 ' +
      game.kills +
      '　　友軍擊破 ' +
      game.aidKills +
      '　　奪取據點 ' +
      game.postsTaken +
      '\n攻破城池 ' +
      game.breaches +
      '　　擊退攻城 ' +
      game.defences +
      '　　最高連擊 ' +
      game.record +
      '\n陣前決鬥　' +
      game.wins12 +
      ' 勝　' +
      game.losses12 +
      ' 敗\n友軍衝鋒 ' +
      game.nCharge13 +
      '　　集結 ' +
      game.nRally13 +
      '　　敵軍潰逃 ' +
      game.nRout13 +
      '\n完成軍令 ' +
      game.ops14.result.filter((n) => n > 0).length +
      ' / 3　　施計 ' +
      game.ops14.casts +
      ' 次\n守住據點 ' +
      guard15.held +
      '　　失守 ' +
      guard15.lost +
      '　　阻止反攻 ' +
      guard15.blocked +
      '\n最高連斬 ' +
      art16.peak +
      ' 段　　重擊 ' +
      art16.heavies +
      '　　浮空追擊 ' +
      art16.chases +
      '　　完美格擋 ' +
      art16.parries +
      '\n覺醒 ' +
      spirit17.wakes +
      '　　覺醒絕技 ' +
      spirit17.casts +
      '　　合擊 ' +
      spirit17.links +
      '　　破防 ' +
      spirit17.breaks +
      (game.automatic ? '　　即將再次展示' : ''),
    true,
  );
}
function pause() {
  if (art16?.open) manual16(false);
  if (guard15?.open) panel15(false);
  if (game.ops14?.open) panel14(false);
  if (game.mapOpen) toggleChart();
  if (game.phase === 'end') return;
  if (game.phase === 'pause') {
    game.phase = game.fromPhase;
    $('overlay').hidden = true;
    game.last = performance.now();
    unlock();
    return;
  }
  game.fromPhase = game.phase;
  game.phase = 'pause';
  if (ac) ac.suspend();
  menu(
    '暫停',
    game.mission.hint +
      '\nP 城防部署　增派駐兵、修築箭樓，或用烽火回援受威脅據點。\nC 軍師計策　V 軍令指引　X 下馬後於金圈內按住點火\n1 魚鱗突擊　2 方圓護衛　3 雁行齊射　Q 衝鋒　R 集結　｜　矛剋盾、盾剋弓、弓剋矛\nB 切換俯瞰，Tab 可指定軍團。衝鋒需要士氣 40，集結可恢復 15 點士氣。\n靠近敵將按 E 單挑，45 秒內擊敗對手。勝方全軍士氣 +10，敗方 −10。\n單挑時 W / S 進退、A / D 繞行，命中前按 N 格擋後按 J 反擊。\n攻城　F 衝車　H 投石　L 攀梯（步行）　｜　守城　F 齊射　H 反制\nU 順時針、O 逆時針轉鏡頭　｜　4 覺醒　K 絕技　／ 查閱武藝譜\n按 Z 上下馬，連續騎行可衝撞，首城拾鞍可獲軍馬。　F3 秘武進度\n按住 Shift 奔跑，攻擊時中斷。按住 N 防禦，近戰消耗兩格，遠程消耗一格。',
    false,
  );
}
function restart(auto = false) {
  if (game.phase !== 'lobby' && !abandon19()) return;
  if (tour18?.paid && game.phase === 'end' && window.mount21.full()) {
    leave('stable');
    return;
  }
  if (tour18?.paid && game.phase === 'end' && window.career18.full(playerId())) {
    window.leave19();
    return;
  }
  $('drops19').hidden = $('loot19').hidden = true;
  clear12();
  game.wins12 = game.losses12 = 0;
  unlock();
  Object.assign(p, { x: game.mission.x * land251, z: game.mission.z * land251, dir: 0 });
  resetCamera();
  reseed();
  game.seconds = game.mission.goal;
  game.victory = false;
  for (let a of missiles) a.active = false;
  resetItems();
  resetEncounter();
  resetRide();
  resetArts();
  reset16();
  reset17();
  prepare18();
  game.combo =
    game.kills =
    game.record =
    game.comboTime =
    game.pop =
    fighter.streak =
    fighter.step =
    game.walk =
    fighter.invul =
    game.speed =
    fighter.attack =
    game.roundEnd =
    game.hitStop =
    game.shake =
    game.hurt =
    game.notify =
    game.flash =
    fighter.jbuf =
    fighter.kbuf =
      0;
  game.gate = game.broken = false;
  game.doorTime = 0;
  for (let { hinge } of doors) hinge.rotation.y = 0;
  game.ult = game.wave = -1;
  game.hp = game.energy = 100;
  for (let q of particles) q.life = 0;
  startField();
  $('overlay').hidden = true;
  resetUI();
  releaseTechnique();
  keys.clear();
  game.phase = 'play';
  mode(auto);
  game.last = performance.now();
}
function toggleAudio() {
  game.muted = !game.muted;
  if (ac) master.gain.setTargetAtTime(game.muted ? 0 : 0.51, ac.currentTime, 0.02);
  $('waves').setAttribute(
    'd',
    game.muted ? 'M22 12l7 8M29 12l-7 8' : 'M21 11q5 5 0 10M25 7q9 9 0 18',
  );
  $('sound').title = game.muted ? '開啟音效（M）' : '關閉音效（M）';
}
$('pause').onclick = pause;
$('resume').onclick = pause;
$('reset').onclick = () => restart();
$('sound').onclick = toggleAudio;
$('auto').onclick = () => mode(!game.automatic);
addEventListener('pointerdown', () => {
  if (
    game.phase !== 'pause' &&
    game.phase !== 'lobby' &&
    !guard15?.open &&
    !game.ops14?.open &&
    !art16?.open
  )
    unlock();
});
addEventListener('keydown', (e) => {
  if (game.phase === 'lobby' || e.repeat || !game.ready || e.ctrlKey || e.altKey || e.metaKey)
    return;
  let k = e.code;
  if (!$('unlock201').hidden) {
    e.preventDefault();
    if (['Enter', 'Space', 'Escape'].includes(k)) $('continue201').click();
    return;
  }
  if (
    k === 'F3' &&
    game.phase === 'play' &&
    !game.mapOpen &&
    !guard15?.open &&
    !game.ops14?.open &&
    !art16?.open
  ) {
    e.preventDefault();
    toggleTrial201();
    return;
  }
  if (!$('result21').hidden) {
    if (k === 'Escape') $('return21').click();
    if (k === 'Tab') {
      e.preventDefault();
      (document.activeElement === $('return21') ? $('yard21') : $('return21')).focus();
    }
    return;
  }
  if (!$('loot19').hidden) {
    if (k === 'Escape') $('close19').click();
    if (k === 'Tab') {
      let buttons = [...$('loot19').querySelectorAll('button:not([hidden])')],
        i = buttons.indexOf(document.activeElement);
      e.preventDefault();
      buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
    return;
  }
  if (art16?.open) {
    e.preventDefault();
    if (k === 'KeyB' && !e.repeat) toggleGuide23();
    else if (k === 'Escape' || k === 'Slash') manual16(false);
    return;
  }
  if (k === 'F2' && game.phase === 'play' && !game.mapOpen && !guard15?.open && !game.ops14?.open) {
    e.preventDefault();
    detailsUI(!$('hud').classList.contains('details'));
    return;
  }
  if (k === 'Slash' && game.phase === 'play' && !game.mapOpen) {
    e.preventDefault();
    manual16(true);
    return;
  }
  if (guard15?.open) {
    e.preventDefault();
    if (['Escape', 'KeyP', 'Tab'].includes(k)) panel15(false);
    return;
  }
  if (k === 'KeyP' && game.phase === 'play' && !game.ops14?.open) {
    e.preventDefault();
    panel15(true);
    return;
  }
  if (game.ops14?.open) {
    e.preventDefault();
    if (k === 'Escape' || k === 'KeyC') panel14(false);
    if (/^Digit[123]$/.test(k)) choose14(+k.slice(-1) - 1);
    return;
  }
  if (game.phase === 'play' && !game.mapOpen && !bout && ['KeyC', 'KeyV', 'KeyX'].includes(k)) {
    e.preventDefault();
    if (k === 'KeyC') panel14(true);
    else if (k === 'KeyV') point14();
    else {
      if (game.automatic) mode(false);
      keys.add(k);
    }
    return;
  }
  if (key24(k, e.repeat)) {
    e.preventDefault();
    return;
  }
  if (game.phase === 'play' && orderKeys13.includes(k)) {
    e.preventDefault();
    order13(orderKeys13.indexOf(k));
    return;
  }
  if (
    game.mapOpen &&
    game.brief231 &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(k)
  ) {
    e.preventDefault();
    browse231(k);
    return;
  }
  if (game.mapOpen && k === 'KeyV') {
    e.preventDefault();
    if (!e.repeat) toggle231();
    return;
  }
  if (k === 'Tab' || game.mapOpen) {
    e.preventDefault();
    if (k === 'Tab' || k === 'Escape') toggleChart();
    return;
  }
  if (k === 'Escape') {
    e.preventDefault();
    pause();
    return;
  }
  if (k === 'KeyG') {
    graphics();
    return;
  }
  if (k === 'KeyM') {
    toggleAudio();
    return;
  }
  if (
    (game.phase === 'pause' || game.phase === 'end') &&
    e.target.tagName === 'BUTTON' &&
    (k === 'Enter' || k === 'Space')
  )
    return;
  if (game.phase === 'end' && k === 'Enter') {
    unlock();
    restart();
    return;
  }
  if (game.phase === 'pause' || game.phase === 'end') return;
  unlock();
  if (k === 'KeyT') {
    mode(!game.automatic);
    releaseTechnique();
    keys.clear();
    return;
  }
  if (game.climb) {
    e.preventDefault();
    return;
  }
  if (['KeyF', 'KeyH', 'KeyL'].includes(k) && contested(game.town)) {
    e.preventDefault();
    if (game.automatic) mode(false);
    requestSiege(k);
    return;
  }
  if (['KeyI', 'KeyY', 'Comma'].includes(k)) {
    e.preventDefault();
    if (game.phase === 'ready' || game.automatic) mode(false);
    keys.add(k);
    press16(k);
    return;
  }
  if (k === 'Digit4' || k === 'Numpad4') {
    e.preventDefault();
    wake17();
    return;
  }
  if (k === 'KeyB') {
    e.preventDefault();
    toggleHigh13();
    return;
  }
  if (k === 'KeyE') {
    e.preventDefault();
    challenge12();
    return;
  }
  if (k === 'KeyZ') {
    e.preventDefault();
    if (!bout && canAct()) toggleRide();
    return;
  }
  if (k === 'KeyU' || k === 'KeyO') {
    e.preventDefault();
    rotateKey(k);
    return;
  }
  if (
    ![
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'KeyJ',
      'KeyK',
      'Space',
      'KeyN',
      'ShiftLeft',
      'ShiftRight',
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (game.phase === 'ready' || game.automatic) mode(false);
  if (k === 'KeyN' && !keys.has('KeyN')) {
    raiseGuard();
    guard16();
  }
  if (k === 'ShiftLeft' || k === 'ShiftRight')
    fighter.runLocked = fighter.attack > 0 || game.ult >= 0;
  keys.add(k);
  if (k === 'Space' && canAct() && fighter.jumpY === 0 && !game.cutTime && !fighter.charge)
    fighter.jumpBuffer = TIMING.jumpBuffer;
  if (k === 'KeyJ') fighter.jbuf = TIMING.lightBuffer;
  if (k === 'KeyK') {
    fighter.kbuf = TIMING.musouBuffer;
    if (game.demon && !(spirit17.recast && spirit17.awake)) {
      fighter.kbuf = 0;
      msg('魔化中');
    } else if (game.energy < 100 && game.ult < 0)
      msg(game.scholar ? '琴音蓄力中' : game.guan ? '魔化蓄力中' : '炎爆蓄力中');
  }
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'KeyI' && fighter.charge) fighter.charge.released = true;
  if (e.code === 'KeyN') {
    fighter.blocking = false;
    fighter.guardBroken = false;
    fighter.guardLeft = 0;
  }
  if (!keys.has('ShiftLeft') && !keys.has('ShiftRight')) {
    fighter.running = false;
    fighter.runLocked = false;
  }
});
addEventListener('blur', () => {
  releaseTechnique();
  keys.clear();
  if (game.phase === 'play' && !game.automatic) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.phase === 'play') pause();
});
game.animating = false;
window.toYard21 = (id) => {
  window.pickHorse21 = id;
  leave('stable');
  window.pickHorse21 = null;
};
window.leave19 = (id) => {
  window.selected19 = id;
  leave('arm');
};
addEventListener('beforeunload', (e) => {
  if (game.phase !== 'lobby' && risk19()) {
    e.preventDefault();
    e.returnValue = true;
  }
});
function leave(to) {
  if (!abandon19()) return;
  $('loot19').hidden = true;
  game.mapOpen = false;
  game.phase = 'lobby';
  releaseTechnique();
  keys.clear();
  game.automatic = false;
  $('overlay').hidden = true;
  if (ac && ac.state === 'running') ac.suspend();
  window.campaign[to]();
}
$('mainMenu').onclick = () => leave('home');
$('nextLevel').onclick = () => leave('advance');
$('levels').onclick = () => leave('select');
window.startMission = (id, data, rank = 1, warrior = 0) => {
  game.guest = warrior >= 3 ? warrior : 0;
  game.scholar = warrior === 2 || warrior === 4;
  game.guan = warrior === 1;
  game.difficulty = rank;
  $('badge').textContent = rankNames[rank];
  game.level = id;
  game.mission = data;
  game.GOAL = id === 1 ? Infinity : data.goal;
  $('sub').textContent = data.name;
  document.querySelector('#overlay .label').textContent =
    '赤霞關・' + data.name + '　' + rankNames[rank];
  season();
  restart(false);
  hud();
  msg(data.info, 2.6);
  if (!game.animating) {
    game.animating = true;
    requestAnimationFrame(frame);
  }
};
document.fonts
  .load('40px war')
  .then(() => {
    world();
    game.ready = true;
    window.campaign.deploy();
  })
  .catch((e) => {
    console.error(e);
    window.campaign.failure();
  });

export { finish, leave, mode, restart };

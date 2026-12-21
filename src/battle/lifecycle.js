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
  automatic = auto;
  $('mode').textContent = auto ? '手動接管' : '自動展示';
  $('auto').classList.toggle('active', auto);
  if (phase === 'ready') phase = 'play';
  autoClock = 0;
  release16();
  keys.clear();
}
function menu(title, info, end) {
  if (!end) $('drops19').hidden = $('loot19').hidden = true;
  $('overlay').inert = !$('unlock201').hidden;
  if (!end) $('earned21').hidden = $('award18').hidden = $('report201').hidden = true;
  $('nextLevel').hidden = !end || !victory || level === 2;
  $('overlay').hidden = false;
  $('result').textContent = title;
  $('detail').textContent = info;
  $('resume').style.display = end ? 'none' : '';
  $('reset').classList.toggle('active', end);
  release16();
  keys.clear();
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
}
function finish() {
  phase = 'end';
  restartIn = 4.5;
  shake = 0;
  flash = hurt = 0;
  award18();
  if (victory) sfx('win');
  menu(
    victory ? ['楓林大捷', '水寨大捷', '破城大捷'][level] : '兵敗赤霞關',
    warEnd +
      '　・　' +
      warTime(tour18.time) +
      '\n個人擊破 ' +
      kills +
      '　　友軍擊破 ' +
      aidKills +
      '　　奪取據點 ' +
      postsTaken +
      '\n攻破城池 ' +
      breaches +
      '　　擊退攻城 ' +
      defences +
      '　　最高連擊 ' +
      record +
      '\n陣前決鬥　' +
      wins12 +
      ' 勝　' +
      losses12 +
      ' 敗\n友軍衝鋒 ' +
      nCharge13 +
      '　　集結 ' +
      nRally13 +
      '　　敵軍潰逃 ' +
      nRout13 +
      '\n完成軍令 ' +
      ops14.result.filter((n) => n > 0).length +
      ' / 3　　施計 ' +
      ops14.casts +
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
      (automatic ? '　　即將再次展示' : ''),
    true,
  );
}
function pause() {
  if (art16?.open) manual16(false);
  if (guard15?.open) panel15(false);
  if (ops14?.open) panel14(false);
  if (mapOpen) toggleChart();
  if (phase === 'end') return;
  if (phase === 'pause') {
    phase = fromPhase;
    $('overlay').hidden = true;
    last = performance.now();
    unlock();
    return;
  }
  fromPhase = phase;
  phase = 'pause';
  if (ac) ac.suspend();
  menu(
    '暫停',
    mission.hint +
      '\nP 城防部署　增派駐兵、修築箭樓，或用烽火回援受威脅據點。\nC 軍師計策　V 軍令指引　X 下馬後於金圈內按住點火\n1 魚鱗突擊　2 方圓護衛　3 雁行齊射　Q 衝鋒　R 集結　｜　矛剋盾、盾剋弓、弓剋矛\nB 切換俯瞰，Tab 可指定軍團。衝鋒需要士氣 40，集結可恢復 15 點士氣。\n靠近敵將按 E 單挑，45 秒內擊敗對手。勝方全軍士氣 +10，敗方 −10。\n單挑時 W / S 進退、A / D 繞行，命中前按 N 格擋後按 J 反擊。\n攻城　F 衝車　H 投石　L 攀梯（步行）　｜　守城　F 齊射　H 反制\nU 順時針、O 逆時針轉鏡頭　｜　4 覺醒　K 絕技　／ 查閱武藝譜\n按 Z 上下馬，連續騎行可衝撞，首城拾鞍可獲軍馬。　F3 秘武進度\n按住 Shift 奔跑，攻擊時中斷。按住 N 防禦，近戰消耗兩格，遠程消耗一格。',
    false,
  );
}
function restart(auto = false) {
  if (phase !== 'lobby' && !abandon19()) return;
  if (tour18?.paid && phase === 'end' && window.mount21.full()) {
    leave('stable');
    return;
  }
  if (tour18?.paid && phase === 'end' && window.career18.full(playerId())) {
    window.leave19();
    return;
  }
  $('drops19').hidden = $('loot19').hidden = true;
  clear12();
  wins12 = losses12 = 0;
  unlock();
  Object.assign(p, { x: mission.x * land251, z: mission.z * land251, dir: 0 });
  resetCamera();
  reseed();
  seconds = mission.goal;
  victory = false;
  for (let a of missiles) a.active = false;
  resetItems();
  resetEncounter();
  resetRide();
  resetArts();
  reset16();
  reset17();
  prepare18();
  combo =
    kills =
    record =
    comboTime =
    pop =
    fighter.streak =
    fighter.step =
    walk =
    fighter.invul =
    speed =
    fighter.attack =
    roundEnd =
    hitStop =
    shake =
    hurt =
    notify =
    flash =
    fighter.jbuf =
    fighter.kbuf =
      0;
  gate = broken = false;
  doorTime = 0;
  for (let { hinge } of doors) hinge.rotation.y = 0;
  ult = wave = -1;
  hp = energy = 100;
  for (let q of particles) q.life = 0;
  startField();
  $('overlay').hidden = true;
  resetUI();
  release16();
  keys.clear();
  phase = 'play';
  mode(auto);
  last = performance.now();
}
function toggleAudio() {
  muted = !muted;
  if (ac) master.gain.setTargetAtTime(muted ? 0 : 0.51, ac.currentTime, 0.02);
  $('waves').setAttribute('d', muted ? 'M22 12l7 8M29 12l-7 8' : 'M21 11q5 5 0 10M25 7q9 9 0 18');
  $('sound').title = muted ? '開啟音效（M）' : '關閉音效（M）';
}
$('pause').onclick = pause;
$('resume').onclick = pause;
$('reset').onclick = () => restart();
$('sound').onclick = toggleAudio;
$('auto').onclick = () => mode(!automatic);
addEventListener('pointerdown', () => {
  if (phase !== 'pause' && phase !== 'lobby' && !guard15?.open && !ops14?.open && !art16?.open)
    unlock();
});
addEventListener('keydown', (e) => {
  if (phase === 'lobby' || e.repeat || !ready || e.ctrlKey || e.altKey || e.metaKey) return;
  let k = e.code;
  if (!$('unlock201').hidden) {
    e.preventDefault();
    if (['Enter', 'Space', 'Escape'].includes(k)) $('continue201').click();
    return;
  }
  if (
    k === 'F3' &&
    phase === 'play' &&
    !mapOpen &&
    !guard15?.open &&
    !ops14?.open &&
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
  if (k === 'F2' && phase === 'play' && !mapOpen && !guard15?.open && !ops14?.open) {
    e.preventDefault();
    detailsUI(!$('hud').classList.contains('details'));
    return;
  }
  if (k === 'Slash' && phase === 'play' && !mapOpen) {
    e.preventDefault();
    manual16(true);
    return;
  }
  if (guard15?.open) {
    e.preventDefault();
    if (['Escape', 'KeyP', 'Tab'].includes(k)) panel15(false);
    return;
  }
  if (k === 'KeyP' && phase === 'play' && !ops14?.open) {
    e.preventDefault();
    panel15(true);
    return;
  }
  if (ops14?.open) {
    e.preventDefault();
    if (k === 'Escape' || k === 'KeyC') panel14(false);
    if (/^Digit[123]$/.test(k)) choose14(+k.slice(-1) - 1);
    return;
  }
  if (phase === 'play' && !mapOpen && !bout && ['KeyC', 'KeyV', 'KeyX'].includes(k)) {
    e.preventDefault();
    if (k === 'KeyC') panel14(true);
    else if (k === 'KeyV') point14();
    else {
      if (automatic) mode(false);
      keys.add(k);
    }
    return;
  }
  if (key24(k, e.repeat)) {
    e.preventDefault();
    return;
  }
  if (phase === 'play' && orderKeys13.includes(k)) {
    e.preventDefault();
    order13(orderKeys13.indexOf(k));
    return;
  }
  if (
    mapOpen &&
    brief231 &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(k)
  ) {
    e.preventDefault();
    browse231(k);
    return;
  }
  if (mapOpen && k === 'KeyV') {
    e.preventDefault();
    if (!e.repeat) toggle231();
    return;
  }
  if (k === 'Tab' || mapOpen) {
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
    (phase === 'pause' || phase === 'end') &&
    e.target.tagName === 'BUTTON' &&
    (k === 'Enter' || k === 'Space')
  )
    return;
  if (phase === 'end' && k === 'Enter') {
    unlock();
    restart();
    return;
  }
  if (phase === 'pause' || phase === 'end') return;
  unlock();
  if (k === 'KeyT') {
    mode(!automatic);
    release16();
    keys.clear();
    return;
  }
  if (climb) {
    e.preventDefault();
    return;
  }
  if (['KeyF', 'KeyH', 'KeyL'].includes(k) && contested(town)) {
    e.preventDefault();
    if (automatic) mode(false);
    requestSiege(k);
    return;
  }
  if (['KeyI', 'KeyY', 'Comma'].includes(k)) {
    e.preventDefault();
    if (phase === 'ready' || automatic) mode(false);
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
    if (!bout && !hurtState19() && !fighter.roll) toggleRide();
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
  if (phase === 'ready' || automatic) mode(false);
  if (k === 'KeyN' && !keys.has('KeyN')) {
    fighter.guardLeft = 6;
    fighter.guardBroken = false;
    guard16();
  }
  if (k === 'ShiftLeft' || k === 'ShiftRight') fighter.runLocked = fighter.attack > 0 || ult >= 0;
  keys.add(k);
  if (
    k === 'Space' &&
    !hurtState19() &&
    fighter.jumpY === 0 &&
    !cutTime &&
    !fighter.roll &&
    !fighter.charge
  )
    fighter.jumpBuffer = 0.14;
  if (k === 'KeyJ') fighter.jbuf = 0.29;
  if (k === 'KeyK') {
    fighter.kbuf = 0.26;
    if (demon && !(spirit17.recast && spirit17.awake)) {
      fighter.kbuf = 0;
      msg('魔化中');
    } else if (energy < 100 && ult < 0)
      msg(scholar ? '琴音蓄力中' : guan ? '魔化蓄力中' : '炎爆蓄力中');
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
  release16();
  keys.clear();
  if (phase === 'play' && !automatic) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && phase === 'play') pause();
});
let animating = false;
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
  if (phase !== 'lobby' && risk19()) {
    e.preventDefault();
    e.returnValue = true;
  }
});
function leave(to) {
  if (!abandon19()) return;
  $('loot19').hidden = true;
  mapOpen = false;
  phase = 'lobby';
  release16();
  keys.clear();
  automatic = false;
  $('overlay').hidden = true;
  if (ac && ac.state === 'running') ac.suspend();
  window.campaign[to]();
}
$('mainMenu').onclick = () => leave('home');
$('nextLevel').onclick = () => leave('advance');
$('levels').onclick = () => leave('select');
window.startMission = (id, data, rank = 1, warrior = 0) => {
  guest = warrior >= 3 ? warrior : 0;
  scholar = warrior === 2 || warrior === 4;
  guan = warrior === 1;
  difficulty = rank;
  $('badge').textContent = rankNames[rank];
  level = id;
  mission = data;
  GOAL = id === 1 ? Infinity : data.goal;
  $('sub').textContent = data.name;
  document.querySelector('#overlay .label').textContent =
    '赤霞關・' + data.name + '　' + rankNames[rank];
  season();
  restart(false);
  hud();
  msg(data.info, 2.6);
  if (!animating) {
    animating = true;
    requestAnimationFrame(frame);
  }
};
document.fonts
  .load('40px war')
  .then(() => {
    world();
    ready = true;
    window.campaign.deploy();
  })
  .catch((e) => {
    console.error(e);
    window.campaign.failure();
  });

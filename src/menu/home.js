import { chooseRank } from './index.js';

const el = (id) => document.getElementById(id),
  front = el('front');
function resize() {
  el('frame').style.transform =
    'scale(' + Math.min(innerWidth / 1920, innerHeight / 1080) + ') translate(-50%,-50%)';
}
resize();
addEventListener('resize', resize);
const missions = [
  {
    name: '楓林突圍',
    info: '楓林曲徑・五處據點',
    goal: 3,
    x: 0,
    z: 44,
    hint: '可穿越原野繞襲城門。按 Z 上馬，在關門前衝入即可搶門。\n按 Tab 查看各門開合與調兵。守住我方本陣，攻陷敵方本陣。',
  },
  {
    name: '月夜鏖戰',
    info: '江上棧橋・六處據點',
    goal: 4,
    x: 0,
    z: 44,
    hint: '可穿越原野繞襲城門。按 Z 上馬，在關門前衝入即可搶門。\n按 Tab 查看各門開合與調兵。守住我方本陣，攻陷敵方本陣。',
  },
  {
    name: '赤霞破城',
    info: '群山隘道・七處據點',
    goal: 5,
    x: 0,
    z: 44,
    hint: '可穿越原野繞襲城門。按 Z 上馬，在關門前衝入即可搶門。\n按 Tab 查看各門開合與調兵。守住我方本陣，攻陷敵方本陣。',
  },
];
let settings = { volume: 5, brightness: 3, music: true },
  choice = 0,
  page = 'home';
try {
  let s = JSON.parse(localStorage.getItem('chixia.ui.1'));
  if (s) {
    for (let [k, n] of [
      ['volume', 10],
      ['brightness', 5],
    ])
      if (Number.isInteger(s[k]) && s[k] > 0 && s[k] <= n) settings[k] = s[k];
    if (typeof s.music === 'boolean') settings.music = s.music;
  }
} catch {}
function save() {
  try {
    localStorage.setItem('chixia.ui.1', JSON.stringify(settings));
  } catch {}
}
let audio,
  bus,
  when = 0,
  index = 0;
// A repeating pentatonic melody, plucked strings and sustained bass.
const melody = [
  62, 69, 72, 74, 0, 69, 67, 65, 62, 0, 57, 60, 62, 0, 0, 0, 65, 67, 69, 72, 74, 0, 77, 74, 72, 0,
  69, 67, 69, 0, 0, 0, 74, 0, 81, 79, 77, 0, 74, 72, 69, 72, 74, 0, 67, 0, 65, 0, 62, 0, 65, 67, 69,
  0, 60, 0, 62, 0, 0, 0, 57, 0, 60, 0,
];
function string(t, n, len, amp, soft = false) {
  let hz = 440 * 2 ** ((n - 69) / 12);
  for (let [mult, gain] of [
    [1, 1],
    [2.003, 0.34],
    [3.002, 0.15],
  ]) {
    let o = audio.createOscillator(),
      v = audio.createGain();
    o.frequency.value = hz * mult;
    v.gain.setValueAtTime(0.00001, t);
    v.gain.exponentialRampToValueAtTime(gain * amp, t + (soft ? 0.31 : 0.012));
    v.gain.exponentialRampToValueAtTime(0.00001, t + len);
    o.connect(v);
    v.connect(bus);
    o.start(t);
    o.stop(t + len + 0.05);
  }
}
function rhythm() {
  if (!audio || audio.state !== 'running' || !settings.music || document.hidden) return;
  let now = audio.currentTime;
  if (when < now) when = now + 0.035;
  while (when < now + 0.43) {
    let n = melody[index];
    if (n) {
      string(when, n, 2.6, 0.127);
      string(when + 0.48, n, 1.55, 0.031);
    }
    if (index % 8 === 0) {
      let root = [38, 36, 41, 43, 38, 36, 34, 38][index / 8];
      string(when, root, 5.8, 0.16, true);
      string(when, root + 7, 4.9, 0.072, true);
    }
    if (index % 4 === 0) string(when, [50, 45, 48, 43][(index / 4) % 4], 2.9, 0.073);
    when += 0.405;
    index = (index + 1) % 64;
  }
}
function gain() {
  if (bus)
    bus.gain.setTargetAtTime(
      settings.music && !document.hidden
        ? (settings.volume / 10) * (page === 'battle' ? 0.61 : 1)
        : 0,
      audio.currentTime,
      0.035,
    );
}
function enable() {
  if (!settings.music || document.hidden) return;
  try {
    if (!audio) {
      let C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      audio = new C();
      bus = audio.createGain();
      bus.gain.value = 0;
      bus.connect(audio.destination);
      gain();
      audio.onstatechange = rhythm;
      setInterval(rhythm, 135);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    rhythm();
  } catch {}
}
function update() {
  document.documentElement.style.setProperty(
    '--light',
    [0, 0.65, 0.82, 1, 1.16, 1.33][settings.brightness],
  );
  let on = settings.music;
  el('music').setAttribute('aria-pressed', on);
  el('music').title = (on ? '關閉' : '開啟') + '音樂（M）';
  for (let [k, n] of [
    ['volume', 10],
    ['brightness', 5],
  ]) {
    let row = el(k),
      v = settings[k];
    row.querySelector('output').value = v;
    row.querySelector('.ticks').innerHTML =
      '<i class="lit"></i>'.repeat(v) + '<i></i>'.repeat(n - v);
    let buttons = row.querySelectorAll('button');
    buttons[0].disabled = v === 1;
    buttons[1].disabled = v === n;
  }
  gain();
}
function music() {
  settings.music = !settings.music;
  update();
  save();
  enable();
}
el('music').onclick = music;
function adjust(k, d) {
  settings[k] = Math.max(1, Math.min(k === 'volume' ? 10 : 5, settings[k] + d));
  update();
  save();
}
for (let key of ['brightness', 'volume'])
  el(key)
    .querySelectorAll('button')
    .forEach((b, i) => (b.onclick = () => adjust(key, 2 * i - 1)));
for (let i = 0; i < 83; i++) {
  let dot = document.createElement('i');
  dot.style.cssText =
    'left:' +
    Math.random() * 99 +
    '%;bottom:' +
    (-23 + Math.random() * 82) +
    '%;width:' +
    (1 + Math.random() * 3) +
    'px;height:' +
    (2 + Math.random() * 7) +
    'px;animation-delay:-' +
    Math.random() * 14 +
    's;animation-duration:' +
    (5 + Math.random() * 9) +
    's';
  el('sparks').append(dot);
}
let cards = missions.map((m, i) => {
  let c = document.createElement('button');
  c.className = 'card';
  c.innerHTML =
    '<span class="art"></span><em>第' +
    '一二三'[i] +
    '關</em><strong>' +
    m.name +
    '</strong><small>' +
    m.info +
    '</small>';
  c.onclick = () => {
    choose(i);
    chooseRank();
  };
  el('cards').append(c);
  return c;
});
function choose(i) {
  choice = (i + missions.length) % missions.length;
  cards.forEach((c, j) => c.setAttribute('aria-pressed', j === choice));
}
function show(dest) {
  page = dest;
  front.dataset.page = dest;
  front.hidden = dest === 'battle';
  el('hud').hidden = dest !== 'battle';
  for (let k of [
    'home',
    'heroes',
    'select',
    'school18',
    'stable21',
    'settings',
    'difficulty',
    'loading',
  ])
    el(k).hidden = dest !== k;
  document.activeElement?.blur();
  gain();
}
function home() {
  show('home');
}
const portraits = [
  ['呂布', '奉先　・　方天畫戟', '炎爆', '引爆烈焰，震飛周圍敵軍。'],
  ['關羽', '雲長　・　青龍偃月刀', '魔關羽', '化身魔關羽 20 秒，傷害與防禦提升 30%。'],
  ['諸葛亮', '孔明　・　白羽扇', '空城絕響', '琴音六震，首波削弱防禦，尾聲擊飛敵軍。'],
];
portraits.push(
  ['張遼', '文遠　・　鉤月戟', '炎爆', '奮力擊地，爆焰震飛周遭敵軍。'],
  ['周瑜', '公瑾　・　流雲扇', '空城絕響', '琴音六震，首波削弱防禦，尾聲擊飛敵軍。'],
);
portraits.push(
  ['趙雲', '子龍　・　龍膽槍', '龍翔九霄', '以青龍之勢連掃三輪，末擊挑飛敵軍。'],
  ['張飛', '翼德　・　丈八蛇矛', '長坂怒吼', '一吼震破敵陣，獲得 6 秒護身。'],
  ['黃忠', '漢升　・　鐵胎弓', '百步穿楊', '引落四輪箭雨，末輪震飛周圍敵軍。'],
);
const schoolOf = (i) => [0, 1, 2, 0, 2, 3, 4, 5][i];

export {
  adjust,
  audio,
  bus,
  cards,
  choice,
  choose,
  el,
  enable,
  front,
  gain,
  home,
  missions,
  music,
  page,
  portraits,
  schoolOf,
  settings,
  show,
  string,
  update,
};

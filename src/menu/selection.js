import { ui } from '../state/menu.js';
import {
  adjust,
  badge18,
  canDeploy19,
  cards,
  choice,
  choose,
  close18,
  el,
  enable,
  enter18,
  front,
  gain,
  home,
  keys20,
  keys21,
  missions,
  music,
  open21,
  openVault19,
  page,
  portraits,
  render18,
  show,
  update,
} from './index.js';

let loaded = false;
const realms = [
  { title: '魏', tint: '#164383', members: [3] },
  { title: '蜀', tint: '#126442', members: [1, 2, 5, 6, 7] },
  { title: '吳', tint: '#96271d', members: [4] },
  { title: '其他', tint: '#674072', members: [0] },
];
const stories = [
  '并州飛將，弓馬無雙。手中一柄方天畫戟，曾令關東群雄在虎牢關前止步。',
  '河東解良人，與劉備情同手足。白馬坡上，他單騎直入敵陣，斬顏良而還。',
  '隆中隱士，人稱臥龍。劉備三顧茅廬後出山，以一紙隆中對籌劃天下三分。',
  '雁門馬邑人，曹操麾下名將。合肥一戰，率八百勇士突入吳營，威震逍遙津。',
  '江東名將，少與孫策交好。赤壁之戰統率水軍，借東風火攻大破曹軍。',
];
stories.push(
  '常山真定人，白馬銀槍。長坂坡亂軍之中，懷抱幼主突圍，護得母子平安。',
  '涿郡猛將，與劉備、關羽情同手足。長坂橋上據水斷橋，橫矛喝退追兵。',
  '南陽老將，弓馬嫻熟。定軍山一戰，乘勢出擊，斬夏侯淵於陣前。',
);
let realm = 0,
  pickHouse = true;
const preferred = realms.map((r) => r.members[0]);
const tabs = portraits.map(([name], i) => {
  const b = document.createElement('button');
  b.innerHTML = '<i class="headShot" data-face="' + i + '"></i><span>' + name + '</span>';
  b.onclick = () => {
    chooseWarrior(i);
    b.blur();
  };
  el('heroTabs').append(b);
  return b;
});
const flags = realms.map((r, i) => {
  const b = document.createElement('button');
  b.innerHTML = '<span><b>' + r.title + '</b></span>';
  b.style.setProperty('--color', r.tint);
  b.onclick = () => {
    chooseWarrior(preferred[i]);
    selectStep(false);
  };
  el('houses').append(b);
  return b;
});
function chooseWarrior(index) {
  ui.chosen = (index + portraits.length) % portraits.length;
  realm = realms.findIndex((r) => r.members.includes(ui.chosen));
  const r = realms[realm];
  preferred[realm] = ui.chosen;
  front.dataset.hero = ui.chosen;
  el('heroes').style.setProperty('--house', r.tint);
  el('warlord').dataset.portrait = ui.chosen;
  el('warlord')
    .getAnimations()
    .forEach((a) => a.cancel());
  el('warlord').animate(
    [
      { opacity: 0.56, translate: '18px 0' },
      { opacity: 1, translate: '0 0' },
    ],
    { duration: 300, easing: 'ease-out' },
  );
  el('story').textContent = stories[ui.chosen];
  el('badgeHouse').textContent = r.title === '其他' ? '群雄' : r.title + '軍';
  el('sealHouse').textContent = r.title;
  for (let [i, id] of ['heroName', 'epithet', 'ultimateName', 'heroDesc'].entries())
    el(id).textContent = portraits[ui.chosen][i];
  flags.forEach((b, i) => b.setAttribute('aria-pressed', i === realm));
  tabs.forEach((t, j) => {
    t.setAttribute('aria-pressed', j === ui.chosen);
    t.hidden = !r.members.includes(j);
  });
  el('heroPrev').hidden = el('heroNext').hidden = r.members.length === 1;
  if (page === 'school18') render18();
  else badge18();
  pickText();
}
function pickText() {
  el('heroes').dataset.step = pickHouse ? 'house' : 'hero';
  el('pickTitle').textContent = pickHouse ? '勢力選擇' : '武將選擇';
  el('chooseHero').firstElementChild.textContent = pickHouse ? '確認勢力' : '選擇關卡';
  el('heroBack').lastElementChild.textContent = pickHouse ? '返回選單' : '選擇勢力';
  el('pickHint').innerHTML = pickHouse
    ? '<kbd>↑</kbd><kbd>↓</kbd> 切換勢力'
    : realms[realm].members.length > 1
      ? '<kbd>←</kbd><kbd>→</kbd> 切換武將'
      : '<kbd>↑</kbd><kbd>↓</kbd> 切換勢力';
}
function selectStep(isHouse) {
  pickHouse = isHouse;
  show('heroes');
  pickText();
}
function stepHouse(dir) {
  chooseWarrior(preferred[(realm + dir + realms.length) % realms.length]);
  document.activeElement?.blur();
}
function stepWarrior(dir) {
  let list = realms[realm].members;
  chooseWarrior(list[(list.indexOf(ui.chosen) + dir + list.length) % list.length]);
  document.activeElement?.blur();
}
chooseWarrior(preferred[0]);
el('heroPrev').onclick = () => stepWarrior(-1);
el('heroNext').onclick = () => stepWarrior(1);
el('play').onclick = () => selectStep(true);
el('return').onclick = () => selectStep(false);
el('heroBack').onclick = () => (pickHouse ? home() : selectStep(true));
el('chooseHero').onclick = () => (pickHouse ? selectStep(false) : show('select'));
let swipeStart;
el('heroes').addEventListener('pointerdown', (e) => {
  swipeStart = e.target.closest('button') ? null : [e.clientX, e.clientY];
});
el('heroes').addEventListener('pointerup', (e) => {
  if (!swipeStart) return;
  let x = swipeStart[0] - e.clientX,
    y = swipeStart[1] - e.clientY;
  swipeStart = null;
  if (Math.abs(y) > Math.abs(x) && Math.abs(y) > 42) stepHouse(Math.sign(y));
  else if (!pickHouse && Math.abs(x) > 42) stepWarrior(Math.sign(x));
});
el('options').onclick = () => show('settings');
el('back').onclick = el('retry').onclick = home;
el('prev').onclick = () => choose(choice - 1);
el('next').onclick = () => choose(choice + 1);
let drag;
el('cards').addEventListener('pointerdown', (e) => (drag = e.clientX));
el('cards').addEventListener('pointerup', (e) => {
  if (drag != null && Math.abs(e.clientX - drag) > 48) {
    choose(choice + (drag > e.clientX ? 1 : -1));
    el('cards').addEventListener('click', (e) => e.stopImmediatePropagation(), {
      capture: true,
      once: true,
      signal: AbortSignal.timeout(180),
    });
  }
  drag = null;
});
const ranks = Array.from(el('ranks').children);
let difficulty = 1;
function setRank(i) {
  difficulty = (i + 3) % 3;
  ranks.forEach((b, k) => b.setAttribute('aria-pressed', k === difficulty));
}
function chooseRank() {
  el('missionName').textContent =
    portraits[ui.chosen][0] + '　・　' + missions[choice].name + '　・　' + missions[choice].info;
  setRank(difficulty);
  show('difficulty');
}
ranks.forEach(
  (b, i) =>
    (b.onclick = () => {
      setRank(i);
      b.blur();
    }),
);
el('pickAgain').onclick = () => show('select');
el('chooseRank').onclick = chooseRank;
function launch() {
  if (page !== 'difficulty') return;
  if (window.mount21.full()) {
    open21();
    return;
  }
  if (!canDeploy19()) return;
  show('loading');
  el('loadingText').textContent = missions[choice].name + '　整軍待發';
  el('retry').hidden = true;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      try {
        if (!loaded) {
          window.mountBattle();
          loaded = true;
        } else deploy();
      } catch (e) {
        console.error(e);
        failure();
      }
    }),
  );
}
function failure() {
  el('loadingText').textContent = '無法載入戰場，請確認瀏覽器支援 WebGL 2 並開啟硬體加速';
  el('retry').hidden = false;
}
function deploy() {
  try {
    window.startMission(choice, missions[choice], difficulty, ui.chosen);
    show('battle');
  } catch (e) {
    console.error(e);
    failure();
  }
}
window.campaign = {
  stable: () => open21('select', '', window.pickHorse21),
  home,
  school: enter18,
  inspect: (id) => {
    el('loot19').hidden = true;
    window.leave19(id);
  },
  arm: () => openVault19(window.selected19),
  select: () => show('select'),
  deploy,
  failure,
  advance: () => {
    choose(choice + 1);
    show('select');
  },
};
el('launch').onclick = launch;
addEventListener('pointerdown', enable);
addEventListener(
  'keydown',
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    enable();
    if (page === 'battle') return;
    e.stopImmediatePropagation();
    if (page === 'loading' || e.repeat) return;
    let k = e.code,
      dir = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0;
    if (page === 'stable21') {
      keys21(e, k, dir);
      return;
    }
    if (page === 'school18') {
      if (!el('shop20').hidden) {
        keys20(e, k, dir);
        return;
      }
      if (!el('confirm18').hidden) {
        if (k === 'Escape') close18();
        if (k === 'Tab') {
          e.preventDefault();
          (document.activeElement === el('cancel18') && !el('accept18').hidden
            ? el('accept18')
            : el('cancel18')
          ).focus();
        }
        return;
      }
      if (k === 'Escape') selectStep(false);
      else if (dir) {
        e.preventDefault();
        chooseWarrior(ui.chosen + dir);
      } else if (k === 'KeyM') music();
      return;
    }
    if (k === 'KeyM') music();
    else if (k === 'Escape') {
      if (page === 'difficulty') show('select');
      else if (page === 'select') selectStep(false);
      else if (page === 'heroes' && !pickHouse) selectStep(true);
      else home();
    } else if (page === 'heroes' && (k === 'ArrowUp' || k === 'ArrowDown')) {
      e.preventDefault();
      stepHouse(k === 'ArrowDown' ? 1 : -1);
    } else if (page === 'heroes' && dir && !pickHouse) {
      e.preventDefault();
      stepWarrior(dir);
    } else if (page === 'difficulty' && (dir || k === 'ArrowUp' || k === 'ArrowDown')) {
      e.preventDefault();
      setRank(difficulty + (dir || (k === 'ArrowDown' ? 1 : -1)));
      document.activeElement.blur();
    } else if (page === 'select' && dir) {
      choose(choice + dir);
      if (cards.includes(document.activeElement)) cards[choice].focus();
    } else if (page === 'settings' && dir) {
      let r = document.activeElement.closest('.row');
      adjust(r ? r.id : 'volume', dir);
    } else if (k === 'Enter' && document.activeElement.tagName !== 'BUTTON') {
      e.preventDefault();
      if (page === 'home') selectStep(true);
      else if (page === 'heroes') el('chooseHero').click();
      else if (page === 'select') chooseRank();
      else if (page === 'difficulty') launch();
      else home();
    }
  },
  true,
);
document.addEventListener('visibilitychange', () => {
  gain();
  enable();
});
update();
choose(0);
home();
enable();

export { chooseRank, chooseWarrior, selectStep, setRank };

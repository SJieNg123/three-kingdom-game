import { ui } from '../state/menu.js';
import {
  archive18,
  badge21,
  battlePay20,
  cards,
  checkGear19,
  chooseWarrior,
  el,
  grades18,
  held19,
  missions,
  page,
  paths18,
  pay21,
  portraits,
  prize19,
  ranks18,
  readYard21,
  relicFor,
  renderVault19,
  schoolOf,
  scroll18,
  seals18,
  selectStep,
  show,
  thresholds18,
  tint19,
  titles18,
  total20,
  verdict201,
  weaponLabel19,
  yard21,
} from './index.js';

const blank18 = () => ({
  format: 'chixia-7',
  stable: yard21(),
  stock: { iron: 12, coal: 2 },
  heroes: portraits.map(() => ({
    relic: null,
    gear: [],
    equip: 0,
    serial: 0,
    xp: 0,
    tree: [0, 0, 0],
    kills: 0,
    wins: 0,
    peak: 0,
    duels: 0,
    stages: Array.from({ length: 9 }, () => ({ medal: 0, time: 0, demo: false })),
  })),
});
const grade18 = (h) => thresholds18.filter((v) => h.xp >= v).length;
const spare18 = (h) => grade18(h) - h.tree.reduce((a, b) => a + b, 0);
function parse18(text) {
  let raw = JSON.parse(text),
    out = blank18();
  function int(n, limit = 999999999) {
    if (!Number.isInteger(n) || n < 0 || n > limit) throw Error();
    return n;
  }
  function list(x, k) {
    if (!Array.isArray(x) || x.length !== k) throw Error();
    return x;
  }
  if (
    !['chixia-1', 'chixia-2', 'chixia-3', 'chixia-4', 'chixia-5', 'chixia-6', out.format].includes(
      raw.format,
    )
  )
    throw Error();
  if (raw.format === out.format || raw.format === 'chixia-6')
    out.stable = readYard21(raw.stable, int);
  const current =
      raw.format === out.format || raw.format === 'chixia-6' || raw.format === 'chixia-5',
    modern = current || raw.format === 'chixia-4';
  if (modern) out.stock = { iron: int(raw.stock.iron), coal: int(raw.stock.coal) };
  list(
    raw.heroes,
    raw.format === out.format ? portraits.length : modern || raw.format === 'chixia-3' ? 5 : 3,
  ).forEach((src, i) => {
    let h = out.heroes[i];
    if (current && src.relic !== null) {
      const q = src.relic,
        valid = relicFor(i, int(q.temper, 5));
      for (const k of ['hero', 'id', 'power', 'tier', 'locked', 'fresh', 'bonus'])
        if (q[k] !== valid[k]) throw Error();
      if (!list(q.mods, 4).every((n, j) => n === valid.mods[j])) throw Error();
      h.relic = valid;
    }
    if (raw.format !== 'chixia-1') checkGear19(src, h, i, int, list, modern);
    for (let key of ['xp', 'kills', 'wins', 'peak', 'duels']) h[key] = int(src[key]);
    h.tree = list(src.tree, 3).map((n) => int(n, 3));
    if (spare18(h) < 0) throw Error();
    list(src.stages, 9).forEach((s, j) => {
      if (typeof s.demo !== 'boolean' || !!s.medal !== !!s.time) throw Error();
      h.stages[j] = { time: int(s.time), medal: int(s.medal, 4), demo: s.demo };
    });
  });
  return out;
}
let book18 = blank18(),
  local18 = true,
  corrupt18 = false,
  import18 = null;
try {
  let text =
    localStorage.getItem(archive18) ??
    localStorage.getItem('chixia.growth.6') ??
    localStorage.getItem('chixia.growth.5') ??
    localStorage.getItem('chixia.growth.4') ??
    localStorage.getItem('chixia.growth.3') ??
    localStorage.getItem('chixia.growth.2') ??
    localStorage.getItem('chixia.growth.1');
  if (text)
    try {
      book18 = parse18(text);
    } catch {
      corrupt18 = true;
      local18 = false;
    }
} catch {
  local18 = false;
}
function save18() {
  if (!corrupt18)
    try {
      localStorage.setItem(archive18, JSON.stringify(book18));
      local18 = true;
    } catch {
      local18 = false;
    }
  storeLabel18();
}
function storeLabel18() {
  el('storage18').textContent = local18
    ? '本機自動儲存　・　全軍共用一份存檔'
    : corrupt18
      ? '舊檔無法讀取，請匯出新進度'
      : '瀏覽器未儲存，關閉前請匯出';
}
function badge18() {
  badge21();
  let h = book18.heroes[ui.chosen];
  let w = held19(h);
  el('quick19').textContent =
    '武器庫　・　' +
    weaponLabel19(w, ui.chosen) +
    '　攻擊 +' +
    total20(w) +
    '%' +
    (h.gear.length > 30 ? '　待整理' : '');
  el('quick19').style.color = tint19(w);
  el('heroDesc').textContent =
    h.tree[0] === 3
      ? [
          '炎爆範圍擴大 25%，震飛周圍敵軍。',
          '化身魔關羽 28 秒，傷害與防禦提升 30%。',
          '前五震傷害提升 30%，尾聲擊飛敵軍。',
          '青龍三連掃，傷害提升 30%。',
          '震退敵軍，獲得 10 秒護身。',
          '四輪箭雨，覆蓋半徑擴大 25%。',
        ][schoolOf(ui.chosen)]
      : portraits[ui.chosen][3];
  el('profile18').textContent = titles18[grade18(h) - 1] + '　・　戰功 ' + h.xp;
  el('points18').textContent = spare18(h) ? '可用 ' + spare18(h) + ' 點' : '查看天賦';
  for (let i = 0; i < 3; i++) {
    let best = Math.max(...h.stages.slice(i * 3, i * 3 + 3).map((s) => s.medal));
    let m = cards[i].querySelector('.medal18');
    if (!m) {
      m = document.createElement('b');
      m.className = 'medal18';
      cards[i].append(m);
    }
    m.hidden = !best;
    m.textContent = grades18[best];
    m.title = '手動最高評價';
  }
}
function clock18(n) {
  return String(Math.floor(n / 60)).padStart(2, '0') + '′' + String(n % 60).padStart(2, '0') + '″';
}
function render18(message = '') {
  renderVault19();
  let h = book18.heroes[ui.chosen],
    g = grade18(h),
    spare = spare18(h),
    top = thresholds18[g];
  badge18();
  storeLabel18();
  el('officer18').textContent = portraits[ui.chosen][0];
  el('title18').textContent = titles18[g - 1] + '　' + '一二三四五六七'[g - 1] + '階';
  el('total18').textContent = '戰功 ' + h.xp + (top ? ' / ' + top : '　滿階');
  el('merit18').style.width =
    (top ? (100 * (h.xp - thresholds18[g - 1])) / (top - thresholds18[g - 1]) : 100) + '%';
  el('balance18').textContent = spare;
  el('clear18').disabled = spare === g;
  let list = scroll18(ui.chosen);
  if (!el('branches18').children.length) {
    paths18.forEach((name, i) => {
      let row = document.createElement('div');
      row.className = 'path18';
      row.innerHTML = '<div><em>' + seals18[i] + '</em>' + name + '</div>';
      for (let j = 0; j < 3; j++) {
        let b = document.createElement('button');
        b.innerHTML = '<i></i><b></b><small></small>';
        b.onclick = () => {
          let h = book18.heroes[ui.chosen];
          if (h.tree[i] > j) h.tree[i] = j;
          else if (h.tree[i] < j)
            return render18('先修習「' + scroll18(ui.chosen)[i][j - 1][0] + '」，再學下一招。');
          else if (!spare18(h)) return render18('點數不足。可退還其他天賦，或累積戰功晉階。');
          else h.tree[i]++;
          save18();
          render18((h.tree[i] > j ? '已習得　' : '已退還　') + scroll18(ui.chosen)[i][j][0]);
        };
        row.append(b);
      }
      el('branches18').append(row);
    });
  }
  for (let i = 0; i < 3; i++) {
    let nodes = el('branches18').children[i].querySelectorAll('button');
    nodes.forEach((b, j) => {
      let on = h.tree[i] > j,
        next = !on && h.tree[i] === j && spare > 0;
      b.setAttribute('aria-pressed', on);
      b.className = on ? 'learned18' : next ? 'choice18' : 'idle18';
      b.children[0].textContent = on ? '✓' : next ? '＋' : '一二三'[j];
      b.children[1].textContent = list[i][j][0];
      b.children[2].textContent = list[i][j][1];
    });
  }
  el('status18').textContent =
    message ||
    (top
      ? '再得 ' +
        (top - h.xp) +
        ' 戰功晉升' +
        titles18[g] +
        '。勝利、擊破、單挑及完成軍令均可獲得戰功。'
      : '已達最高軍階。可自由調整七點天賦，挑戰各關神級評價。');
  el('summary18').textContent =
    '手動勝場 ' +
    h.wins +
    '　　累計擊破 ' +
    h.kills +
    '　　單挑勝利 ' +
    h.duels +
    '　　最高連擊 ' +
    h.peak;
  el('entries18').innerHTML =
    '<div class="names18"><b>戰役</b>' +
    ranks18.map((n) => '<b>' + n + '</b>').join('') +
    '</div>' +
    missions
      .map(
        (m, i) =>
          '<div><strong>' +
          m.name +
          '</strong>' +
          h.stages
            .slice(3 * i, 3 * i + 3)
            .map(
              (s) =>
                '<span>' +
                (s.medal
                  ? '<em>' + grades18[s.medal] + '</em>' + clock18(s.time)
                  : s.demo
                    ? '展示通關'
                    : '未通關') +
                '</span>',
            )
            .join('') +
          '</div>',
      )
      .join('');
}
function tab18(history) {
  el('arm19').hidden = true;
  el('armTab19').setAttribute('aria-pressed', false);
  el('history18').hidden = !history;
  el('tree18').hidden = history;
  el('ledger18').setAttribute('aria-pressed', history);
  el('talents18').setAttribute('aria-pressed', !history);
}
function enter18() {
  show('school18');
  tab18(false);
  render18();
}
el('open18').onclick = enter18;
el('prev18').onclick = () => chooseWarrior(ui.chosen - 1);
el('next18').onclick = () => chooseWarrior(ui.chosen + 1);
el('return18').onclick = () => selectStep(false);
el('deploy18').onclick = () => show('select');
el('ledger18').onclick = () => tab18(true);
el('talents18').onclick = () => tab18(false);
el('clear18').onclick = () => {
  book18.heroes[ui.chosen].tree = [0, 0, 0];
  save18();
  render18('已退還全部天賦點。');
};
el('write18').onclick = () => {
  let a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([JSON.stringify(book18)], { type: 'application/json' }));
  a.href = url;
  a.download = '赤霞關-V25.2-全軍戰功.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};
el('read18').onclick = () => el('file18').click();
function close18() {
  import18 = null;
  el('confirm18').hidden = true;
  el('folio18').inert = false;
  el('read18').focus();
}
el('cancel18').onclick = close18;
el('accept18').onclick = () => {
  if (!import18) return;
  book18 = import18;
  ui.lastOfficer19 = -1;
  corrupt18 = false;
  save18();
  close18();
  render18('所有武將的進度已匯入。');
};
el('file18').onchange = async (e) => {
  let file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  import18 = null;
  try {
    if (file.size > 131072) throw Error();
    import18 = parse18(await file.text());
    el('importTitle18').textContent = '匯入全軍存檔';
    el('preview18').textContent =
      import18.heroes
        .map(
          (h, i) =>
            portraits[i][0] +
            '　' +
            titles18[grade18(h) - 1] +
            '　戰功 ' +
            h.xp +
            '　武器 ' +
            h.gear.length +
            (h.relic ? '　秘武已獲得' : ''),
        )
        .join('\n') +
      '\n玄鐵 ' +
      import18.stock.iron +
      '　赤炭 ' +
      import18.stock.coal +
      '\n軍馬 ' +
      import18.stable.horses.length +
      ' 匹　匯入將取代全軍裝備、軍馬、材料與進度。';
  } catch {
    el('importTitle18').textContent = '無法匯入';
    el('preview18').textContent = '存檔內容或格式不符。原有進度已保留。';
  }
  if (page !== 'school18') return;
  el('accept18').hidden = !import18;
  el('confirm18').hidden = false;
  el('folio18').inert = true;
  el('cancel18').focus();
};
function settle18(r) {
  let h = book18.heroes[r.hero],
    old = grade18(h),
    s = h.stages[r.stage * 3 + r.rank],
    reward = 0,
    note = '',
    badge = '';
  if (r.demo) {
    reward = r.won && !s.demo ? 150 : 0;
    if (r.won) s.demo = true;
    note = reward ? '首次展示通關' : '自動參戰，未列入手動紀錄';
  } else {
    let score =
      (r.won ? 250 : 0) +
      Math.floor(r.kills * 0.5) +
      r.officers * 50 +
      r.duels * 80 +
      r.orders * 70 +
      r.held * 50 +
      (r.breaches + r.posts) * 30 +
      Math.floor(r.peak * 0.2);
    let medal = r.won ? (score >= 850 ? 4 : score >= 650 ? 3 : score >= 450 ? 2 : 1) : 0,
      first = !s.medal && r.won;
    let best = r.won && (!s.time || r.time < s.time);
    reward =
      Math.floor(Math.min(score, r.won ? 1200 : 300) * [1, 1.25, 1.5][r.rank]) + (first ? 150 : 0);
    h.kills += r.kills;
    h.wins += +r.won;
    h.duels += r.duels;
    h.peak = Math.max(h.peak, r.peak);
    if (r.won) {
      badge = grades18[medal];
      if (best) s.time = r.time;
      s.medal = Math.max(s.medal, medal);
    }
    note = '戰評 ' + score + ' 分' + (first ? '　含首勝 150' : best ? '　最快通關' : '');
  }
  h.xp += reward;
  let g = grade18(h);
  const found = !!r.trial && !h.relic && verdict201(r).won;
  if (found) h.relic = relicFor(r.hero);
  let prizes = prize19(h, r),
    metals = battlePay20(r),
    stable = pay21(r);
  save18();
  badge18();
  return {
    stable,
    found,
    prizes,
    metals,
    badge,
    reward,
    note,
    title: titles18[g - 1],
    rise: g - old,
    points: spare18(h),
    xp: h.xp,
    next: thresholds18[g],
    stored: local18,
  };
}

export { badge18, book18, close18, enter18, local18, render18, save18, settle18, tab18 };

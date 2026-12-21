const $ = (id) => document.getElementById(id),
  files = JSON.parse($('files').textContent);
const node = (type, label) => {
  const n = document.createElement(type);
  n.textContent = label || '';
  return n;
};
const byName = new Map(),
  definitions = new Map();
for (const f of files) {
  byName.set(f.file, f);
  f.lines = f.text.trimEnd().split('\n');
  f.func = [];
  f.lines.forEach((s, i) => {
    const m = s.match(/^(?:export )?(?:async )?(?:function\s*\*?\s+|class\s+)([\w$]+)/);
    if (!m) return;
    f.func.push([m[1], i + 1]);
    if (!definitions.has(m[1])) definitions.set(m[1], [f.file, i + 1]);
  });
}
let current = null,
  focus = 1;
const go = (file, line = 1) => {
  const h = '#' + file + '@' + line;
  if (location.hash === h) render();
  else location.hash = h;
  $('side').classList.remove('shown');
};
for (const [label, name] of [
  ['主迴圈', 'loop'],
  ['原野尋路', 'navigation'],
  ['城門', 'gates'],
  ['鏡頭', 'camera'],
  ['攻擊', 'combat'],
  ['存檔', 'saves'],
]) {
  const b = node('button', label);
  b.dataset.file = 'src/' + (name === 'saves' ? 'menu' : 'battle') + '/' + name + '.js';
  b.onclick = () => go(b.dataset.file);
  $('quick').append(b);
}
function entry(f, line, preview) {
  const b = node('button');
  b.dataset.file = f.file;
  b.append(
    node('b', f.file.split('/').pop() + (line ? ' · ' + line : '')),
    node('small', preview || f.label),
  );
  b.title = f.file + '　' + (preview || f.label);
  b.onclick = () => go(f.file, line || 1);
  return b;
}
function selectFile() {
  for (const el of document.querySelectorAll('[data-file]'))
    el.classList.toggle(
      el.parentNode === $('quick') ? 'here' : 'selected',
      el.dataset.file === current?.file,
    );
  if (!$('find').value) {
    const item = $('list').querySelector('.selected');
    if (item) {
      item.parentNode.open = true;
      item.scrollIntoView({ block: 'nearest' });
    }
  }
}
function search() {
  let q = $('find').value.trim().toLowerCase();
  const list = $('list');
  list.replaceChildren();
  if (!q) {
    $('info').textContent = files.length + ' 份原始檔案　·　依組裝順序';
    for (const g of new Set(files.map((f) => f.group))) {
      const d = node('details'),
        label = node('summary', g),
        set = files.filter((f) => f.group === g);
      label.append(node('span', set.length));
      d.append(label);
      for (const f of set) d.append(entry(f));
      list.append(d);
    }
  } else {
    let results = [];
    for (const f of files) {
      if ((f.file + ' ' + f.label).toLowerCase().includes(q)) results.push([f, 0, f.label, 0]);
      f.lines.forEach((s, i) => {
        if (s.toLowerCase().includes(q))
          results.push([f, i + 1, s.trim(), /^(function|class|const|let) /.test(s) ? 1 : 2]);
      });
    }
    results.sort((a, b) => a[3] - b[3]);
    for (const [f, n, s] of results.slice(0, 200)) list.append(entry(f, n, s));
    $('info').textContent =
      results.length + ' 筆結果' + (results.length > 200 ? '　·　顯示前 200 筆' : '');
  }
  $('index').scrollTop = 0;
  selectFile();
}
function render() {
  const [file, line] = location.hash.slice(1).split('@');
  const f = byName.get(file) || byName.get('src/battle/loop.js');
  const sheet = $('sheet'),
    view = $('view');
  if (f !== current) {
    current = f;
    $('title').textContent = f.label;
    $('path').textContent = f.file;
    const symbols = $('symbols');
    symbols.replaceChildren(new Option('跳至函式', ''));
    for (const [key, n] of f.func) symbols.add(new Option(key + '  ·  ' + n, n));
    symbols.hidden = !f.func.length;
    const lang = f.file.split('.').pop().replace(/^(mjs|jsx)$/, 'js');
    sheet.replaceChildren();
    const frag = document.createDocumentFragment();
    for (const s of f.lines) {
      const r = node('span');
      r.className = 'row';
      // The bundled highlighter knows these languages. Other files show as plain text.
      if (s.length)
        if (['js', 'css', 'html', 'json'].includes(lang)) r.innerHTML = window.syntax(s, lang);
        else r.textContent = s;
      frag.append(r);
    }
    sheet.append(frag);
  }
  selectFile();
  focus = Math.max(1, Math.min(f.lines.length, Number(line) || 1));
  const row = sheet.children[focus - 1];
  sheet.querySelector('.focus')?.classList.remove('focus');
  row.classList.add('focus');
  view.scrollTop = Math.max(0, row.offsetTop - 70);
  view.scrollLeft = 0;
  $('pos').textContent = 'L' + focus + ' / ' + f.lines.length + '　·　UTF-8';
}
$('drawer').onclick = () => $('side').classList.toggle('shown');
$('find').oninput = search;
$('find').onkeydown = (e) => {
  if (e.key === 'Enter') $('list').querySelector('button')?.click();
};
$('symbols').onchange = (e) => {
  if (e.target.value) go(current.file, +e.target.value);
  e.target.selectedIndex = 0;
};
$('sheet').onclick = (e) => {
  const r = e.target.closest('.row');
  if (r && e.clientX < r.getBoundingClientRect().left + parseFloat(getComputedStyle(r).paddingLeft))
    go(current.file, [...$('sheet').children].indexOf(r) + 1);
};
$('sheet').ondblclick = () => {
  const target = definitions.get(getSelection().toString().trim());
  if (target) go(...target);
};
$('wrap').onclick = () => {
  const state = $('sheet').classList.toggle('wrap');
  $('wrap').textContent = state ? '取消換行' : '自動換行';
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(current.text);
    $('copy').textContent = '已複製';
  } catch {
    const a = node('textarea');
    a.value = current.text;
    document.body.append(a);
    a.select();
    $('copy').textContent = document.execCommand('copy') ? '已複製' : '無法複製';
    a.remove();
  }
  setTimeout(() => ($('copy').textContent = '複製檔案'), 1500);
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $('find').value = '';
    search();
    $('find').blur();
    $('side').classList.remove('shown');
  }
  if (e.key === '/' && e.target !== $('find')) {
    e.preventDefault();
    $('side').classList.add('shown');
    $('find').focus();
    $('find').select();
  }
});
addEventListener('hashchange', render);
search();
render();

// Formation overview. The actual battle keeps running, including order cooldowns.
let high13 = false,
  lift13 = 0;
const footprint13 = batch(
  new T.RingGeometry(0.78, 1, 24),
  new T.MeshBasicMaterial({
    depthWrite: false,
    transparent: true,
    opacity: 0.92,
    side: T.DoubleSide,
  }),
  FRIENDS * 2 + 2,
);
const surge13 = batch(
  new T.PlaneGeometry(1, 1),
  new T.MeshBasicMaterial({
    map: glowMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  }),
  FRIENDS * 2,
);
function canLook13() {
  return !!(
    town &&
    !contested(town) &&
    !bout &&
    !climb &&
    !roundEnd &&
    !cutTime &&
    onStation(town).length
  );
}
function toggleHigh13() {
  if (phase === 'play' && !mapOpen && canLook13()) {
    high13 = !high13;
    note(high13 ? 277 : 440, high13 ? 490 : 259, 0.26, 0.16);
  }
}
let hi13 = document.createElement('button');
hi13.id = 'high13';
hi13.innerHTML = '<kbd>B</kbd><strong>俯瞰戰場</strong><small></small>';

hi13.onclick = () => {
  toggleHigh13();
  hi13.blur();
};
function planView13(dt) {
  if (high13 && (!town || contested(town) || !onStation(town).length)) high13 = false;
  let allow = high13 && canLook13() && ult < 0;
  lift13 = lerp(lift13, +allow, 1 - Math.exp(-7.8 * dt));
  if (bout || cutTime || climb) {
    lift13 = 0;
    return;
  }
  if (lift13 < 0.002) {
    lift13 = 0;
    return;
  }
  let x = sin(follow.yaw),
    z = cos(follow.yaw);
  let aimX = camX - 2 * x,
    aimZ = camZ - 2 * z;
  camera.position.lerp(v(aimX + x * 17.5, 27.5, aimZ + z * 17.5), lift13);
  camera.rotation.x = lerp(camera.rotation.x, -0.98, lift13);
}
function indicators13() {
  let mark = 0,
    j = 0;
  if (town && !bout && !contested(town) && !cutTime) {
    if (lift13 > 0.15) {
      let radius = 1.19 + 0.082 * sin(time * 6);
      put(footprint13, mark++, p.x, 0.085, p.z, radius, radius, 1, '#ffe569', false, -PI / 2);
    }
    for (let s of friendly) {
      if (!activeFriend(s) || s.tx13 == null) continue;
      let f = s.army,
        run = charging13(f),
        group = grouping13(f),
        rout = routing13(f);
      let color = rout ? '#ffaa54' : run ? '#ffdf77' : group ? '#7efcc2' : '#6fddff';
      if (lift13 > 0.15 || run || group || rout) {
        let radius = (s.leader ? 0.95 : 0.59) + 0.073 * sin(time * 6 + s.slot * 0.17);
        put(footprint13, mark++, s.x, 0.06, s.z, radius, radius, 1, color, false, -PI / 2);
      }
      if (lift13 > 0.2 && !run && !rout && hypot(s.tx13 - s.x, s.tz13 - s.z) > 0.8)
        put(
          footprint13,
          mark++,
          s.tx13,
          0.059,
          s.tz13,
          0.31,
          0.31,
          1,
          '#a2eaff',
          false,
          -PI / 2,
          0,
          PI / 4,
        );
      if (run || group) {
        let dx = sin(s.dir),
          dz = cos(s.dir);
        for (let d of [-0.23, 0.23])
          put(
            surge13,
            j++,
            s.x + dx * 0.83 + dz * d,
            0.24,
            s.z + dz * 0.83 - dx * d,
            0.29,
            2.65,
            1,
            run ? '#5edfff' : '#66ffb6',
            false,
            -PI / 2,
            0,
            s.dir,
          );
      }
    }
  }
  flush(footprint13, mark);
  flush(surge13, j);
}

function controls13(el) {
  let desc = [
    '長矛領攻，衝鋒威力更強',
    '環繞主角護衛，受到傷害降低',
    '展開兩翼，弓手射得更快更遠',
    '士氣 40 以上，與敵軍交戰時衝鋒',
    '恢復士氣並重新整隊',
  ];
  el.innerHTML =
    '<header></header><section>' +
    [...form13, '衝鋒', '集結']
      .map((name, i) => {
        let art =
          i < 3
            ? '<svg viewBox="0 0 32 27">' +
              plates13[i]
                .map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.35"/>')
                .join('') +
              '</svg>'
            : '';
        return (
          '<button title="' +
          desc[i] +
          '" data-rank="' +
          i +
          '">' +
          art +
          '<span><kbd>' +
          '123QR'[i] +
          '</kbd>' +
          name +
          '</span><small>' +
          (work13[i] || '') +
          '</small></button>'
        );
      })
      .join('') +
    '</section>';
  el.onclick = (e) => {
    let t = e.target.closest('button[data-rank]');
    if (t) {
      order13(+t.dataset.rank);
      t.blur();
    }
  };
}
for (let id of ['rank13', 'orders13']) controls13($(id));
$('rank13').appendChild(hi13);
function rankUI13(el, list, chart) {
  let h = el.firstElementChild,
    f = list[0],
    name = list.length > 1 ? '友軍 × ' + list.length : f ? f.name + '軍' : '';
  let status = f ? stance13(f) : '';
  let routed = list.find(routing13),
    rush = list.find(charging13),
    grouped = list.find(grouping13);
  let active = routed || rush || grouped || f;
  if (active) status = stance13(active);
  if (chart && !f) h.textContent = '選擇軍團後變陣　或點選地圖調兵';
  else if (f) {
    let foe = f.at?.red;
    h.textContent =
      name +
      '　' +
      status +
      (foe && foe.men ? '　敵・' + stance13(foe) : chart ? '　士氣 ' + Math.ceil(f.spirit) : '');
    h.className = routed ? 'flee' : rush ? 'rush' : '';
  }
  let i = 0;
  for (let b of el.querySelector('section').children) {
    b.classList.toggle('current', !!f && list.every((u) => u.form === i));
    b.disabled = !f;
    if (i > 2) {
      let ready = i === 3 ? list.some(canRush13) : list.some((u) => u.rallyReady <= warClock);
      let timer = min(...list.map((u) => (i === 3 ? u.chargeReady : u.rallyReady) - warClock));
      let label = !f
        ? '待命'
        : ready
          ? '可用'
          : timer > 0
            ? Math.ceil(timer) + ' 秒'
            : i === 3 && !list.some(active13)
              ? '待戰'
              : list.every((u) => u.spirit < 40)
                ? '士氣不足'
                : '整隊';
      b.lastElementChild.textContent = label;
      b.classList.toggle('available', ready);
      b.disabled = !ready;
    }
    i++;
  }
}
function hud13() {
  let el = $('rank13');
  let list = town && !bout && !roundEnd && !mapOpen && !climb && !cutTime ? onStation(town) : [];
  el.hidden = !list.length;
  if (list.length) {
    rankUI13(el, list, false);
    hi13.hidden = !!contested(town);
    hi13.setAttribute('aria-pressed', high13);
    hi13.querySelector('strong').textContent = high13 ? '返回追蹤' : '俯瞰戰場';
    hi13.querySelector('small').textContent =
      '士氣 ' + Math.ceil(min(...list.map((f) => f.spirit)));
  }
}
function map13() {
  let f = selected >= 0 ? forces[selected] : null;
  rankUI13($('orders13'), f ? [f] : [], true);
}

function createCorps(name, blue, c, men, spirit, role) {
  let f = {
    id: forces.length,
    name,
    blue,
    at: c,
    men,
    max: men,
    spirit,
    role,
    x: c.x,
    z: c.z,
    goal: null,
    route: [],
    out: false,
    rest: 0,
    alert: false,
    loss: 0,
    damage: 0,
    dir: 0,
    order: null,
  };
  Object.assign(f, {
    debt231: 0,
    risks231: null,
    lines231: 0,
    casualties231: 0,
    keys231: new Set(),
    aided231: new Set(),
  });
  initialize13(f);
  forces.push(f);
  if (blue) blueArmy.push(f);
  return f;
}
const allied22 = (i) => (guest === i + 5 ? ['趙統', '關平', '嚴顏'][i] : warriorNames[i + 5]);

function markers(a, X, Y) {
  for (let f of forces) {
    if (f.out || !f.goal) continue;
    let x = X(f.x),
      y = Y(f.z),
      color = f.blue ? '#6aeaff' : '#ff7350';
    if (mapOpen) {
      a.save();
      a.beginPath();
      a.moveTo(x, y);
      for (let n of f.route) a.lineTo(X(n.x), Y(n.z));
      a.setLineDash([5, 6]);
      a.lineWidth = 3;
      a.strokeStyle = color;
      a.globalAlpha = 0.67;
      a.stroke();
      a.restore();
    }
    a.save();
    a.translate(x, y);
    a.rotate(-f.dir);
    a.beginPath();
    a.moveTo(0, -13);
    a.lineTo(10, 11);
    a.lineTo(0, 6);
    a.lineTo(-10, 11);
    a.closePath();
    a.strokeStyle = '#1d0e07';
    a.lineWidth = 4;
    a.stroke();
    a.fillStyle = color;
    a.fill();
    a.restore();
  }
  for (let c of camps()) {
    let x = X(c.x),
      y = Y(c.z);
    if (c === pin || (c.red && (c.owned || c === town || onStation(c).length))) {
      a.lineWidth = c === pin ? 4 : 3;
      a.strokeStyle = c === pin ? '#fff58f' : c.owned ? '#ff7947' : '#ffc580';
      a.beginPath();
      a.arc(x, y, c.mapW * 0.65 + 2, 0, TAU);
      a.stroke();
    }
  }
}

function paintMap() {
  if (!atlas) return;
  const a = $('chart').getContext('2d'),
    L = atlas.limits,
    scale = min(488 / (L[2] - L[0]), 465 / (L[3] - L[1]));
  const X = (x) => 268 + (x - (L[0] + L[2]) * 0.5) * scale,
    Y = (z) => 255 + (z - (L[1] + L[3]) * 0.5) * scale;
  a.clearRect(0, 0, 536, 520);
  a.lineCap = 'round';
  a.lineJoin = 'round';
  a.fillStyle = mapOpen ? ['#211d14', '#0d1d2b', '#241614'][level] : '#0c110fc9';
  a.fillRect(0, 0, 536, 520);
  a.strokeStyle = '#cda16619';
  a.lineWidth = 1;
  for (let i = 0; i < 536; i += 29) {
    a.beginPath();
    a.moveTo(i, 0);
    a.lineTo(i, 520);
    a.moveTo(0, i);
    a.lineTo(536, i);
    a.stroke();
  }
  if (mapOpen)
    for (let j = 0; j < 86; j++) {
      let x = (j * 139) % 530,
        z = (j * 83 + 9) % 510;
      a.strokeStyle = level === 1 ? '#5591a72d' : '#dfba7730';
      a.lineWidth = 2;
      a.beginPath();
      if (level === 1) {
        a.moveTo(x, z);
        a.quadraticCurveTo(x + 8, z - 6, x + 18, z);
        a.quadraticCurveTo(x + 26, z - 6, x + 34, z);
      } else {
        a.moveTo(x - 11, z + 9);
        a.lineTo(x, z - 6);
        a.lineTo(x + 12, z + 9);
        a.moveTo(x - 4, z + 7);
        a.lineTo(x + 8, z - 2);
        a.lineTo(x + 17, z + 7);
      }
      a.stroke();
    }
  function segment(x, z, u, w, color, size) {
    a.strokeStyle = color;
    a.lineWidth = size;
    a.beginPath();
    a.moveTo(X(x), Y(z));
    a.lineTo(X(u), Y(w));
    a.stroke();
  }
  mapRoads(a, X, Y);
  if (route.length && (!town || gate || pin)) {
    a.setLineDash([6, 12]);
    for (let i = max(1, pathIndex); i < route.length; i++)
      segment(route[i - 1].x, route[i - 1].z, route[i].x, route[i].z, '#ffdd6b', 5);
    a.setLineDash([]);
  }
  for (let c of atlas.cities) {
    let x = X(c.x),
      y = Y(c.z),
      w = scale * 43,
      col = c.owned ? '#52bdff' : '#ff6553';
    c.mapX = x;
    c.mapY = y;
    c.mapW = c.post ? 36 : 44;
    drawSite(a, c, x, y, w);
    gateMap252(a, c, x, y);
  }
  if (mapOpen && !board24 && !brief231) {
    a.save();
    a.textAlign = 'left';
    a.font = 'bold 17px serif';
    a.fillStyle = '#8bffdd';
    a.fillText('開門', 14, 26);
    a.fillStyle = '#ffc14a';
    a.fillText('關閉中', 61, 26);
    a.fillStyle = '#ff614a';
    a.fillText('閉門', 126, 26);
    a.restore();
  }
  if (mapOpen && board24) paint24(a, X, Y);
  else if (mapOpen && brief231) mark231(a, X, Y);
  else {
    markers(a, X, Y);
    map14(a, X, Y);
    trace15(a, X, Y);
  }
  a.save();
  if (!brief231 && !board24) pin21(a, X, Y);
  a.translate(X(p.x), Y(p.z));
  a.rotate(-follow.view);
  a.fillStyle = '#fff5a844';
  a.beginPath();
  a.moveTo(0, 0);
  a.arc(0, 0, 42, -PI * 0.72, -PI * 0.28);
  a.closePath();
  a.fill();
  a.strokeStyle = '#fff3a6';
  a.lineWidth = 2;
  a.beginPath();
  a.arc(0, 0, 42, -PI * 0.72, -PI * 0.28);
  a.stroke();
  a.rotate(follow.view - p.dir);
  a.fillStyle = '#fff59a';
  a.strokeStyle = '#251407';
  a.lineWidth = 4;
  a.beginPath();
  a.moveTo(0, -21);
  a.lineTo(14, 14);
  a.lineTo(0, 8);
  a.lineTo(-14, 14);
  a.closePath();
  a.stroke();
  a.fill();
  a.restore();
  a.fillStyle = '#efce83';
  a.font = '25px war';
  a.textAlign = 'center';
  a.fillText('北', 502, 56);
  a.beginPath();
  a.moveTo(495, 27);
  a.lineTo(502, 10);
  a.lineTo(509, 27);
  a.fill();
}
function toggleChart() {
  board24 = false;
  if (phase !== 'play' || bout) return;
  brief231 = false;
  focus231 = null;
  side231 = false;
  uiMode231();
  mapOpen = !mapOpen;
  $('mapWrap').classList.toggle('large', mapOpen);
  $('mapHint').textContent = mapOpen ? 'Tab　收起地圖' : 'Tab　戰場圖';
  $('dispatch').hidden = !mapOpen;
  selected = -1;
  if (mapOpen) {
    releaseTechnique();
    keys.clear();
    fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
    showOrders();
  }
  paintMap();
  last = performance.now();
}
$('mapWrap').onclick = chooseMap;

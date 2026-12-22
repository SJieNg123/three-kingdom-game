import * as T from 'three';
import {
  Model,
  brick,
  camera,
  canvas,
  gold,
  group,
  matte,
  mesh,
  rim,
  scene,
  tex,
  tile,
  tone,
  v,
  wood,
} from '../render/kit.js';
import { abs, atan2, cos, dirDistance, hypot, max, min, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  addRoute,
  bannerMap,
  bout,
  brazier,
  city252,
  enemies14,
  expand251,
  fires,
  fortPort,
  graph252,
  ground,
  groundMap,
  guide14,
  guideTarget,
  land251,
  layRoad,
  layouts,
  leaves,
  makePost,
  mapleMap,
  navNodes,
  nearTerrain,
  obstacles,
  p,
  point,
  portal251,
  propsRoot,
  registerWall,
  relayHorses,
  rise252,
  routeDecor,
  terrain252,
  terrainPiece,
  tower,
  townRoot,
  tree,
  trunks,
  walkZones,
} from './index.js';

function makeFort(c, groupRoot) {
  c.entries = [];
  let stone = new Model();
  function at(m, x, z, r = 0) {
    let copy = m.clone();
    copy.position.set(x, 0, z);
    copy.rotation.y = r;
    groupRoot.add(copy);
    return copy;
  }
  const open = c.node.edges.map((n) => [Math.sign(n.x - c.x), Math.sign(n.z - c.z)]);
  for (let [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, -1],
    [0, 1],
  ]) {
    let major = c.id === 0 || c.id >= game.atlas.cities.length - 2;
    let gap = major || dz !== 0;
    registerWall(c, dx, dz, gap);
    if (gap) c.entries.push(fortPort(c, dx, dz));
    for (let i = -23; i <= 23; i += 2) {
      if (gap && abs(i) < 7) continue;
      const cut = gap && abs(i) === 7 ? 6 * (portal251 - 1) : 0,
        offset = i + (Math.sign(i) * cut) / 2;
      let x = dx * 24.4 + offset * abs(dz),
        z = dz * 24.4 + offset * abs(dx);
      let h = (dz === -1 ? 5.6 : 3.72) + (game.level === 2 ? 0.84 : 0);
      for (let j = 0; j < 6; j++)
        stone.box(
          tone(game.level === 1 ? '#4c5263' : '#68544e', rand(0.77, 1.21)),
          x,
          ((j + 0.5) * h) / 6,
          z,
          dx ? 1.42 : 1.984 - cut,
          h / 6 - 0.021,
          dz ? 1.42 : 1.984 - cut,
        );
      stone.box('#907766', x, h, z, dx ? 1.66 : 2 - cut, 0.22, dz ? 1.66 : 2 - cut);
      stone.box(brick, x, h + 0.45, z, dx ? 1.4 : 1.29, 0.87, dz ? 1.4 : 1.29);
    }
    if (gap)
      for (let s of [-1, 1]) {
        let x = dx * 24.4 + s * 6.85 * portal251 * abs(dz),
          z = dz * 24.4 + s * 6.85 * portal251 * abs(dx);
        stone.box(wood, x, 2.94, z, 1.22, 5.88, 1.22);
        for (let y of [0.36, 5.3]) stone.box(rim, x, y, z, 1.43, 0.26, 1.43);
        stone.box(tile, x, 6.03, z, 2.32, 0.45, 2.32);
        stone.cyl(gold, x, 6.63, z, 0.04, 0.35, 1, 6);
      }
  }
  let north = c.entries.some((n) => n.dz === -1);
  let t = at(game.towerPrefab, north ? -14 : 0, -25.3);
  let sc = north ? 0.78 : 1;
  t.scale.setScalar(sc);
  let a = canvas(640, 168);
  a.fillStyle = '#271716';
  a.fillRect(0, 0, 640, 168);
  a.strokeStyle = '#f3be6c';
  a.lineWidth = 8;
  a.strokeRect(7, 7, 626, 154);
  a.fillStyle = '#ffe6a2';
  a.font = '129px war';
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.fillText(c.name, 320, 86);
  let board = mesh(
    new T.PlaneGeometry(4.94 * sc, 1.26 * sc),
    new T.MeshBasicMaterial({ map: tex(a) }),
    groupRoot,
    false,
  );
  board.material.onBeforeCompile = hideForeground;
  board.position.set(t.position.x, 6.48 * sc, -25.3 + 3.65 * sc);
  if (north) at(game.towerPrefab, 14, -25.3).scale.setScalar(0.78);
  if (game.level === 2 || !north)
    for (let s of [-1, 1]) at(game.towerPrefab, s * 21.55, -23.9).scale.setScalar(0.49);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = 23.92 * sx,
        z = 23.92 * sz,
        h = game.level === 2 ? 6.65 : 5.98;
      stone.box('#665152', x, h / 2, z, 3.3, h, 3.3);
      for (const y of [0.42, h - 0.26, h])
        stone.box(y === h ? rim : wood, x, y, z, 3.55, 0.17, 3.55);
      for (const dx of [-1, 1])
        for (const dz of [-1, 1])
          stone.box('#902a1a', x + 1.38 * dx, h + 1.23, z + 1.38 * dz, 0.24, 2.48, 0.24);
      for (const side of [-1, 1]) {
        stone.box('#24303d', x, h + 2.72, z + 1.13 * side, 4.72, 0.28, 2.51, side * 0.31);
        stone.box('#b57a36', x, h + 2.29, z + 2.34 * side, 4.82, 0.15, 0.16);
        stone.line(
          rim,
          v(x + side * 1.83, h + 3.17, z),
          v(x + side * 2.6, h + 3.61, z),
          0.14,
          0.046,
        );
      }
      stone.box(tile, x, h + 3.17, z, 4.76, 0.22, 0.24);
    }
  let stoneWall = stone.add(groupRoot, fortMaterial, false);
  let pad = mesh(new T.BoxGeometry(48.8, 1.8, 48.8), ground.material, groupRoot, false);
  pad.position.y = -0.901;
  pad.receiveShadow = true;
  for (let [x, z] of [
    [-18, -21],
    [18, -21],
    [-5.4, -11],
    [5.4, -11],
    [-9, 7],
    [9, 7],
    [-7, 21],
    [7, 21],
  ]) {
    let pole = new Model(),
      h = 6.8;
    pole.line(wood, v(x, 0, z), v(x, h + 0.41, z), 0.074);
    pole.line(gold, v(x, h + 0.39, z), v(x, h + 0.92, z), 0.157, 0.004);
    pole.line(rim, v(x - 1.3, h, z), v(x + 1.3, h, z), 0.046);
    pole.add(groupRoot, fortMaterial, false);
    let f = mesh(
      new T.PlaneGeometry(2.27, 4.48, 8, 12),
      new T.MeshLambertMaterial({ map: game.redCloth, side: T.DoubleSide, alphaTest: 0.35 }),
      groupRoot,
      false,
    );
    f.material.onBeforeCompile = hideForeground;
    f.position.set(x, h - 2.24, z);
    f.rotation.y = x > 0 ? -0.29 : 0.29;
    c.banners.push(f);
  }
}
const fortMaterial = matte.clone();
const cameraClear = { value: 8 };
function hideForeground(s) {
  s.uniforms.cameraClear = cameraClear;
  s.fragmentShader =
    'uniform float cameraClear;\n' +
    s.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      'if(1.0/gl_FragCoord.w<cameraClear)discard;',
    );
}
fortMaterial.onBeforeCompile = hideForeground;
function buildField() {
  if (game.atlas && game.atlas.id === game.level) return;
  if (game.atlas) {
    townRoot.traverse((o) => {
      if (o.geometry && !o.userData.shared) o.geometry.dispose();
      if (
        o.material &&
        o.material !== matte &&
        o.material !== ground.material &&
        o.material !== fortMaterial &&
        !o.userData.shared
      ) {
        if (
          o.material.map &&
          o.material.map !== game.redCloth &&
          o.material.map !== game.blueCloth &&
          o.material.map !== game.guanCloth &&
          o.material.map !== game.zhuCloth
        )
          o.material.map.dispose();
        o.material.dispose();
      }
    });
    townRoot.clear();
  }
  navNodes.length = walkZones.length = 0;
  let template = layouts[game.level];
  game.atlas = {
    id: game.level,
    tiles: [],
    links: [],
    cities: template.cities.map(([name, x, z, post = 0, friendlyStart = false, size = 0], id) => ({
      id,
      name,
      x,
      z,
      post,
      size,
      friendlyStart,
      links: [],
      node: point(x, z),
      banners: [],
      walls: [],
      fort: group(townRoot),
    })),
  };
  for (let c of game.atlas.cities) c.node.site = c;
  for (let c of game.atlas.cities) walkZones.push({ x: c.x, z: c.z, w: 22.35, d: 22.35 });
  for (let data of template.roads) {
    let link = addRoute(...data);
    for (let i = 1; i < link.line.length; i++) {
      let a = link.line[i - 1],
        b = link.line[i];
      let roads = new Model();
      layRoad(a, b, roads, link);
      if (link.type === 2 || link.type === 3) {
        let edge = new Model();
        routeDecor(link, a, b, edge);
        if (dirDistance(a, b) > 51)
          terrainPiece(
            edge.add(townRoot, fortMaterial, false),
            min(a.x, b.x),
            min(a.z, b.z),
            abs(b.x - a.x),
            abs(b.z - a.z),
          );
      } else routeDecor(link, a, b, roads);
      terrainPiece(
        roads.add(townRoot, matte, false),
        min(a.x, b.x),
        min(a.z, b.z),
        abs(b.x - a.x),
        abs(b.z - a.z),
      );
    }
  }
  for (let c of game.atlas.cities) {
    c.fort.position.set(c.x, 0, c.z);
    if (c.post) makePost(c, c.fort);
    else {
      c.fort.scale.set(city252 / land251, rise252 / land251, city252 / land251);
      makeFort(c, c.fort);
    }
  }
  game.atlas.limits = [
    min(...navNodes.map((n) => n.x)) - 62,
    min(...navNodes.map((n) => n.z)) - 62,
    max(...navNodes.map((n) => n.x)) + 62,
    max(...navNodes.map((n) => n.z)) + 62,
  ];
  terrain252();
  expand251();
  game.atlas.forts = game.atlas.cities.filter((c) => !c.post);
  graph252();
}
function world() {
  game.redCloth = bannerMap();
  game.blueCloth = bannerMap(true);
  game.guanCloth = bannerMap(true, '關');
  game.zhuCloth = bannerMap(true, '葛');
  let before = scene.children.length;
  tower(0, 0, 1, false);
  game.towerPrefab = scene.children[before];
  scene.remove(game.towerPrefab);
  game.towerPrefab.userData.shared = true;
  game.towerPrefab.material = fortMaterial;
  ground.visible = false;
  groundMap.repeat.set(7, 7);
  before = scene.children.length;
  for (let s of [-1, 1]) {
    for (let [x, z] of [
      [8.35, 7],
      [6.36, -17],
      [12, -6],
      [8, 19],
    ])
      brazier(x * s * land251, z * land251);
    for (let [x, z, k] of [
      [12, 8, 1.2],
      [13, -6, 1.29],
      [17, -15, 1.41],
      [20, 9, 1.28],
      [17, 17, 1.44],
      [9, -13, 0.9],
    ])
      tree(x * s * land251, z * land251, k * rand(0.92, 1.11));
  }
  trunks.add(scene, fortMaterial).name = 'maples';
  fires.add(scene, fortMaterial);
  let g = leaves.geo(),
    uv = [];
  for (let i = 0; i < g.attributes.position.count; i += 6)
    uv.push(0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  let canopy = new T.MeshLambertMaterial({
    vertexColors: true,
    map: mapleMap(),
    alphaTest: 0.42,
    side: T.DoubleSide,
  });
  canopy.onBeforeCompile = fortMaterial.onBeforeCompile;
  mesh(g, canopy).name = 'maples';
  for (let obj of scene.children.slice(before)) propsRoot.add(obj);
  game.localObstacles = obstacles.map((o) => ({ ...o }));
  let a = new Model();
  for (let s of [-1, 1]) a.line('#ffec84', v(s * 0.41, 0, 0.24), v(0, 0, -0.31), 0.077);
  game.guide = a.add(scene, new T.MeshBasicMaterial({ vertexColors: true }), false);
}
function fieldVisual() {
  nearTerrain();
  relayHorses();
  for (let c of game.atlas.cities) {
    c.fort.visible = hypot(c.x - p.x, c.z - p.z) < 112 * land251;
    if (!c.fort.visible) continue;
    for (let f of c.banners) {
      f.visible =
        hypot(
          f.position.x * (c.post ? land251 : city252) + c.x - camera.position.x,
          f.position.z * (c.post ? land251 : city252) + c.z - camera.position.z,
        ) > min(5, cameraClear.value);
      let a = f.geometry.attributes.position;
      for (let i = 0; i < a.count; i++)
        a.setZ(
          i,
          (2.24 - a.getY(i)) * 0.126 * sin(a.getX(i) * 2.1 + a.getY(i) * 1.7 + game.time * 4),
        );
      a.needsUpdate = true;
      f.geometry.computeVertexNormals();
    }
  }
  let alt = guide14(),
    next = alt || guideTarget();
  game.guide.visible =
    !bout &&
    !!next &&
    (game.gate || !game.town || !!game.pin || !!alt) &&
    !game.victory &&
    (!alt || (dirDistance(alt, p) > 4 && !enemies14()));
  if (game.guide.visible) {
    let ang = atan2(p.x - next.x, p.z - next.z);
    game.guide.position.set(
      p.x - 2.08 * sin(ang),
      0.18 + 0.06 * sin(game.time * 5),
      p.z - 2.08 * cos(ang),
    );
    game.guide.rotation.y = ang;
  }
}

export { buildField, cameraClear, fieldVisual, fortMaterial, hideForeground, world };

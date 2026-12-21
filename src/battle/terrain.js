// Roads are orthogonal. Every crossing is an explicit junction on the
// navigation graph, shared by armies, route previews and the supply network.
// Static meshes are authored in atlas units. Convert the navigation graph,
// collision bounds and ports once per new atlas, never on a retry. Characters,
// weapons, reach and movement speed continue to use world units.
import * as T from 'three';
import { Model, canvas, matte, mesh, tex, v, wood } from '../render/kit.js';
import { PI, TAU, abs, cos, sin } from '../core/math.js';
import { game } from '../state/game.js';
import { pick, rand, rng } from '../core/random.js';
import { fortMaterial, navNodes, terrainPiece, townRoot, walkZones } from './index.js';

const land251 = 1.3,
  portal251 = 1.08;
// The atlas remains the logistics graph. For travel it describes a continuous
// rectangle punctuated by forts. Keep the decorative seed out of combat RNG.
const city252 = land251 * Math.sqrt(1.3),
  rise252 = land251 * 1.3,
  edge252 = 24.4 * city252;
const close252 = 2.42,
  alarm252 = 19,
  lip252 = 1.78;
function terrain252() {
  const old = rng.seed;
  rng.seed = 21432 + game.level;
  const [left, top, right, bottom] = game.atlas.limits;
  const palette = [
    ['#94713c', '#bd9957', '#825132', '#cbaa62', '#dc6e24'],
    ['#506d65', '#547e72', '#987b4d', '#c1b575', '#588d98'],
    ['#85634b', '#946d4b', '#a97a53', '#c18345', '#9b4430'],
  ][game.level];
  const a = canvas(768, 768);
  a.fillStyle = palette[0];
  a.fillRect(0, 0, 768, 768);
  for (let k = 0; k < 850; k++) {
    const x = rand(0, 768),
      y = rand(0, 768),
      r = rand(6, 68);
    a.fillStyle = pick(palette);
    a.globalAlpha = rand(0.025, 0.14);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (abs(x + i * 768 - 384) > 384 + r || abs(y + j * 768 - 384) > 384 + r) continue;
        a.beginPath();
        a.ellipse(x + i * 768, y + j * 768, r, r * 0.56, 0.41, 0, TAU);
        a.fill();
      }
  }
  for (let i = 0; i < 42000; i++) {
    a.globalAlpha = rand(0.08, 0.34);
    a.fillStyle = i % 3 ? '#4b3021' : '#ffe7ae';
    a.fillRect(rand(0, 768), rand(0, 768), rand(0.5, 4), rand(0.4, 1.4));
  }
  const t = tex(a);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(20, 20);
  t.anisotropy = 4;
  const w = right - left + 100,
    h = bottom - top + 100;
  const plane = mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshLambertMaterial({ map: t }),
    townRoot,
    false,
  );
  plane.receiveShadow = true;
  plane.rotation.x = -PI / 2;
  plane.position.set((left + right) / 2, -0.067, (top + bottom) / 2);
  for (let i = left - 48; i < right + 32; i += 48)
    for (let j = top - 48; j < bottom + 32; j += 48) {
      const m = new Model();
      for (let k = 0; k < 125; k++) {
        const x = rand(i, i + 48),
          z = rand(j, j + 48);
        if (x < left - 2 || x > right + 2 || z < top - 2 || z > bottom + 2) {
          if (k % 6 === 0 && (x < left - 7 || x > right + 7 || z < top - 7 || z > bottom + 7))
            m.stone(
              pick(['#553f3e', '#60493e', '#735443']),
              x,
              -2,
              z,
              rand(5, 10),
              rand(8, 27),
              rand(5, 12),
            );
          continue;
        }
        if (walkZones.some((q) => abs(q.x - x) < q.w + 2 && abs(q.z - z) < q.d + 2)) continue;
        const patch = sin(x * 0.23 + z * 0.09) + cos(z * 0.17);
        const high = patch > 0.4;
        let height = rand(0.14, 0.48) * (high ? 1.55 : 0.72);
        for (let n = 0; n < 6; n++) {
          let dx = x + rand(-0.64, 0.64),
            dz = z + rand(-0.32, 0.32),
            l = rand(-0.3, 0.32),
            y = height * rand(0.62, 1.26);
          m.tri(
            v(dx - 0.07, -0.07, dz),
            v(dx + 0.07, -0.07, dz + 0.09),
            v(dx + l, y, dz + 0.09),
            palette[(n % 3) + 1],
          );
        }
        if (k % 20 === 0) m.stone(palette[2], x, -0.21, z, 0.49, 0.36, 0.54);
        if (
          high &&
          k % 17 === 0 &&
          !walkZones.some((q) => abs(q.x - x) < q.w + 6 && abs(q.z - z) < q.d + 6)
        ) {
          let size = rand(2.7, 5.6);
          m.line('#502c20', v(x, -0.2, z), v(x + 0.24, size, z), 0.21, 0.12, 5);
          for (let n = -1; n <= 1; n++)
            m.stone(
              game.level === 1
                ? pick(['#4c6146', '#797949', '#98933f'])
                : pick(['#e66c21', '#ab3419', '#c64d16']),
              x + 1.55 * n,
              size - 0.7 * abs(n),
              z + rand(-1, 1),
              2.2,
              1.62,
              2.4,
            );
        }
      }
      if (m.p.length) terrainPiece(m.add(townRoot, matte, false), i - 10, j - 10, 68, 68);
    }
  // Marker posts outline the playable boundary.
  const b = new Model();
  for (const x of [left, right])
    for (let z = top; z <= bottom; z += 6) b.cyl(wood, x, 1.1, z, 0.13, 0.15, 2.25, 5);
  for (const z of [top, bottom])
    for (let x = left; x <= right; x += 6) b.cyl(wood, x, 1.1, z, 0.13, 0.15, 2.25, 5);
  b.add(townRoot, fortMaterial, false);
  rng.seed = old;
}
function onField(x, z) {
  const [x0, z0, x1, z1] = game.atlas.limits;
  return x >= x0 && z >= z0 && x <= x1 && z <= z1;
}

const door251 = city252 * portal251;
const deck251 = 5.81 * rise252,
  innerDepth251 = 23 * city252;
const boom251 = 14.8;
function expand251() {
  const fields = (item, keys) => {
    for (const k of keys) item[k] *= land251;
  };
  const aprons = [];
  townRoot.scale.setScalar(land251);
  for (const n of navNodes) fields(n, ['x', 'z']);
  for (const c of game.atlas.cities) {
    if (!c.post) {
      const k = city252 / land251;
      for (const b of [...c.entries, ...c.walls]) {
        b.x = c.x + (b.x - c.x) * k;
        b.z = c.z + (b.z - c.z) * k;
        if (b.w) {
          b.w *= k;
          b.d *= k;
        }
      }
    }
    fields(c, ['x', 'z']);
    for (const b of c.walls) fields(b, ['x', 'z', 'w', 'd']);
    for (const port of c.entries || []) {
      fields(port, ['x', 'z']);
      // Extend the walkable road through the wider doorway, inside the railings.
      const { x, z, dx, dz } = port,
        clear = 5.46 * door251,
        depth = 2.45 * land251;
      aprons.push({ x, z, w: dx ? depth : clear, d: dz ? depth : clear });
    }
  }
  for (const zone of walkZones) fields(zone, ['x', 'z', 'w', 'd']);
  walkZones.push(...aprons);
  for (const tile of game.atlas.tiles) fields(tile, ['x', 'z', 'w', 'h']);
  for (const road of game.atlas.links) {
    road.length *= land251;
    for (const bounds of road.sections) fields(bounds, [0, 1, 2, 3]);
  }
  fields(game.atlas.limits, [0, 1, 2, 3]);
}

export {
  alarm252,
  boom251,
  city252,
  close252,
  deck251,
  door251,
  edge252,
  expand251,
  innerDepth251,
  land251,
  lip252,
  onField,
  portal251,
  rise252,
  terrain252,
};

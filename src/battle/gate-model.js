// Each passage has its own outward-facing coordinate system. Siege strength
// belongs to the fort. Once a passage falls, the garrison abandons the rest.
import * as T from 'three';
import {
  Model,
  boxG,
  canvas,
  gold,
  group,
  matte,
  mesh,
  scene,
  tex,
  v,
  wood,
} from '../render/kit.js';
import { PI, abs, atan2, cos, sin } from '../core/math.js';
import { game } from '../state/game.js';
import {
  arrowModel,
  batch,
  fortMaterial,
  glowMap,
  hideForeground,
  portal251,
  sprites,
} from './index.js';

function fortPort(c, dx, dz) {
  let yaw = atan2(dx, dz),
    frame = group(c.fort, 24.4 * dx, 0, 24.4 * dz);
  frame.rotation.y = yaw;
  frame.scale.x = portal251;
  let wall = new Model();
  wall.box('#452525', 0, 5.47, 0, 13.6, 0.6, 2.48);
  wall.box('#e0a05a', 0, 5.23, 0, 13.63, 0.13, 2.52);
  for (let s of [-1, 1]) {
    wall.box('#70231d', s * 6.24, 2.7, 0.1, 0.53, 5.42, 1.66);
    for (let y of [0.34, 1, 4.8]) wall.box('#a6723e', s * 6.24, y, 0.1, 0.61, 0.29, 1.74);
    wall.box('#571915', s * 6.18, 6.92, -0.6, 0.29, 3.13, 0.29);
    wall.box('#ad3020', s * 6.18, 8.27, -0.41, 1.24, 0.31, 1.48);
    wall.cyl('#d99445', 5.76 * s, 4.33, 1.21, 0.29, 0.29, 0.69, 9);
    for (let y of [3.98, 4.68]) wall.cyl('#742710', 5.76 * s, y, 1.21, 0.34, 0.34, 0.09);
    wall.line(gold, v(s * 5, 9.38, 0), v(s * 8.41, 10, 0), 0.11, 0.04);
  }
  for (let i = -7; i <= 7; i++) {
    let x = i * 0.97,
      h = 1.55 + 0.57 * (i / 7) ** 4;
    wall.box('#25303b', x, 7.45 + h, -0.31, 1.05, 0.37, 3.39, -0.1);
    wall.box('#bb753a', x, 7.28 + h, 1.35, 1.04, 0.18, 0.17);
    wall.line('#63606a', v(x, 7.96 + h, -1.92), v(x, 7.59 + h, 1.35), 0.09);
    if (abs(i) > 1 && abs(i) < 6) wall.box('#7c4531', x, 5.9, 1.11, 0.74, 0.4, 0.24);
  }
  wall.box(wood, 0, 8.27, -0.8, 12.4, 0.33, 0.4);
  wall.box('#542719', 0, 5.88, 1.37, 3.87, 1.07, 0.15);
  for (let y of [5.34, 6.4]) wall.box(gold, 0, y, 1.48, 3.93, 0.058, 0.07);
  wall.add(frame, fortMaterial, false);
  let a = canvas(512, 144);
  a.fillStyle = '#281713';
  a.fillRect(0, 0, 512, 144);
  a.strokeStyle = '#d39954';
  a.lineWidth = 5;
  a.strokeRect(4, 5, 504, 134);
  a.font = '108px war';
  a.textAlign = 'center';
  a.fillStyle = '#ffdf82';
  a.fillText(c.name, 256, 109);
  let sign = mesh(
    new T.PlaneGeometry(3.76, 1),
    new T.MeshBasicMaterial({ map: tex(a) }),
    frame,
    false,
  );
  sign.material.onBeforeCompile = hideForeground;
  sign.position.set(0, 5.88, 1.47);
  let doors = [];
  for (let s of [-1, 1]) {
    let hinge = group(frame, s * 6, 0, 0.03),
      d = new Model();
    for (let i = 0; i < 9; i++) {
      let x = -s * (i + 0.5) * 0.655;
      d.box(i % 2 ? '#b32818' : '#9d1e17', x, 2.55, 0, 0.647, 5.12, 0.58);
      for (let y of [0.63, 1.68, 3.56, 4.56]) d.stone('#ffcb5a', x, y, 0.38, 0.094, 0.096, 0.076);
    }
    for (let y of [0.26, 1.26, 3.98, 4.98]) {
      d.box('#4e241c', -s * 2.96, y, 0.32, 5.9, 0.21, 0.13);
      d.box('#ba7c30', -s * 2.96, y + 0.092, 0.409, 5.89, 0.034, 0.021);
    }
    for (let x of [0.19, 5.72]) d.box('#7e4520', -s * x, 2.58, 0.333, 0.25, 5.14, 0.149);
    let x = -s * 4.84;
    d.box('#632307', x, 2.64, 0.36, 1.04, 1.04, 0.18, 0, 0, PI / 4);
    d.stone('#f1ad32', x, 2.69, 0.53, 0.54, 0.5, 0.29);
    for (let h of [-1, 1]) d.stone('#452122', x + 0.18 * h, 2.76, 0.77, 0.08, 0.048, 0.07);
    for (let i = 0; i < 12; i++) {
      let u = (i * PI) / 6;
      d.line(
        '#e9b33c',
        v(x + 0.32 * sin(u), 2.16 + 0.32 * cos(u), 0.7),
        v(x + 0.32 * sin(u + PI / 6), 2.16 + 0.32 * cos(u + PI / 6), 0.7),
        0.053,
      );
    }
    for (let y of [0.46, 2.45, 4.61]) {
      d.box('#66311a', -s * 2.96, y, -0.36, 5.88, 0.29, 0.2);
      for (let x of [0.55, 2.99, 5.36]) d.box('#bb8044', -s * x, y, -0.49, 0.21, 0.35, 0.11);
    }
    for (let x of [0.21, 5.72]) d.box('#682d1a', -s * x, 2.55, -0.332, 0.23, 5.06, 0.114);
    d.box('#3b2a22', -s * 4.78, 2.6, -0.5, 0.45, 0.83, 0.31);
    d.box('#bb8044', -s * 4.78, 2.55, -0.64, 0.38, 0.3, 0.13);
    d.add(hinge, fortMaterial, true);
    doors.push({ hinge, s });
  }
  return {
    frame,
    doors,
    sign,
    dx,
    dz,
    yaw,
    name: dx > 0 ? '東門' : dx < 0 ? '西門' : dz > 0 ? '南門' : '北門',
    x: c.x + 24.4 * dx,
    z: c.z + 24.4 * dz,
  };
}
const oak = '#845031',
  bark = '#452523',
  iron11 = '#333141',
  bronze = '#dba14e';
const equipmentMat = matte.clone(),
  heroView = { value: new T.Vector3() },
  canvasSize = { value: new T.Vector2() };
equipmentMat.onBeforeCompile = (shader) => {
  shader.uniforms.heroView = heroView;
  shader.uniforms.canvasSize = canvasSize;
  shader.fragmentShader =
    'uniform vec3 heroView; uniform vec2 canvasSize;\n' +
    shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `
 if(1.0/gl_FragCoord.w < heroView.z+.7) {
 vec2 delta=(gl_FragCoord.xy-heroView.xy)/canvasSize.y;
 float mask=smoothstep(.096,.24,length(delta*vec2(1.,.61)));
 float dither=fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if(dither > .03+.97*mask)discard;
 }`,
    );
};
function siegeEngine(isRam) {
  let base = group(scene),
    chassis = new Model(),
    wheels = [];
  const length = isRam ? 1.67 : 1.46,
    w = isRam ? 0.97 : 1;
  for (let s of [-1, 1]) {
    chassis.box(oak, 0.84 * s, 0.66, 0, 0.24, 0.28, 2 * length + 0.72);
    chassis.box(oak, 0, 0.68, s * length, 2.16, 0.28, 0.33);
    if (isRam) {
      for (let t of [-1, 1]) {
        chassis.box(bark, 0.81 * s, 1.61, t * 1.3, 0.18, 2.1, 0.24);
        chassis.line(bronze, v(s * 0.81, 1.01, t * 0.79), v(s * 0.81, 1.7, t * 1.25), 0.061);
        chassis.line('#38201c', v(s * 0.81, 2.37, t * 1.32), v(0, 2.37 + 0.28, t * 1.32), 0.12);
      }
      chassis.box('#422426', 0.82 * s, 2.48, 0, 0.22, 0.28, 4.39);
      for (let k = 0; k < 10; k++) {
        let z = -2.29 + 0.51 * k;
        chassis.box(
          k % 2 ? '#613e2e' : '#71452a',
          s * 0.62,
          2.63,
          z,
          1.46,
          0.13,
          0.49,
          0,
          0,
          -s * 0.51,
        );
      }
      for (let z of [-2.35, 0, 2.35])
        chassis.box(iron11, s * 0.62, 2.72, z, 1.52, 0.1, 0.2, 0, 0, -s * 0.51);
      chassis.box(bronze, s * 1.29, 2.31, 0, 0.127, 0.12, 4.96);
      chassis.box('#653722', s * 0.88, 1.34, 0, 0.16, 0.16, 4.6);
    } else {
      for (let t of [-1, 1]) {
        chassis.line(oak, v(s * 0.84, 0.74, t * length), v(s * 0.56, 2.81, 0), 0.145);
        chassis.line(bronze, v(s * 0.56, 2.81, 0), v(s * 0.56, 2.43, t * 0.31), 0.16);
      }
      chassis.line(iron11, v(-0.91, 2.68, 0), v(0.91, 2.68, 0), 0.146);
      chassis.box(oak, s * 0.87, 1.09, 0, 0.23, 0.24, 2.33);
    }
    for (let t of [-1, 1]) {
      let roller = group(base, w * s, 0.565, length * t),
        b = new Model();
      for (let i = 0; i < 12; i++) {
        let q = (i * PI) / 6,
          x = v(0, 0.525 * cos(q), 0.525 * sin(q)),
          y = v(0, 0.525 * cos(q + PI / 6), 0.525 * sin(q + PI / 6));
        b.line(iron11, x, y, 0.106);
        if (i % 2 === 0) b.line(oak, v(0, 0, 0), x, 0.069);
      }
      b.line(bronze, v(-0.21, 0, 0), v(0.21, 0, 0), 0.156);
      wheels.push(roller);
      b.add(roller, equipmentMat, false);
    }
  }
  chassis.add(base, equipmentMat);
  let pivot = group(base, 0, isRam ? 2.56 : 2.68, 0),
    m = new Model();
  if (isRam) {
    for (let z of [-1.17, 1.17])
      for (let s of [-1, 1]) m.line('#a27d46', v(0.5 * s, 0, z), v(0.24 * s, -1.16, z), 0.04);
    m.line(oak, v(0, -1.15, 2.32), v(0, -1.15, -2.59), 0.34, 0.36, 12);
    for (let z of [-2.34, -1, 1.05, 2.16])
      m.line(iron11, v(0, -1.15, z), v(0, -1.15, z + 0.17), 0.38, 0.38, 12);
    m.line('#a8a3a0', v(0, -1.15, -2.55), v(0, -1.15, -3.09), 0.4, 0.24, 9);
    m.line(bronze, v(0, -1.15, -2.83), v(0, -1.15, -3.06), 0.31, 0.26, 9);
  } else {
    m.line(oak, v(0, 0, -1.27), v(0, 0, 3.06), 0.186, 0.12, 7);
    m.box(iron11, 0, -0.26, -1.14, 0.94, 0.91, 0.86);
    m.box(bronze, 0, -0.3, -1.14, 0.98, 0.148, 0.9);
    m.cyl('#58301d', 0, 0.06, 3.01, 0.6, 0.31, 0.44, 9);
    m.cyl(bronze, 0, 0.28, 3.01, 0.61, 0.59, 0.07, 9);
  }
  m.add(pivot, equipmentMat);
  base.visible = false;
  return { base, pivot, wheels };
}
const assaultRam = siegeEngine(true),
  slinger = siegeEngine(false);
const siegeRock = mesh(
  new T.DodecahedronGeometry(0.54, 0),
  new T.MeshStandardMaterial({ color: 0x514743, flatShading: true }),
  scene,
  true,
);
const counter11 = mesh(
  new T.IcosahedronGeometry(0.4, 0),
  new T.MeshBasicMaterial({ color: 0xffca45 }),
  scene,
);
counter11.visible = false;
const steps11 = (() => {
  let b = new Model();
  for (let s of [-1, 1]) {
    b.line(oak, v(s * 0.55, 0.03, 4.43), v(s * 0.55, 6.47, 1.32), 0.103);
    for (let h = 0; h <= 6; h += 2)
      b.line(bronze, v(s * 0.55, h, 4.44 - 0.48 * h), v(s * 0.55, h + 0.23, 4.33 - 0.48 * h), 0.12);
    b.line(iron11, v(s * 0.55, 6.47, 1.32), v(s * 0.55, 6.26, 0.68), 0.11);
  }
  for (let i = 0; i < 15; i++) {
    let h = 0.26 + 0.426 * i;
    b.line('#d8a163', v(-0.59, h, 4.43 - 0.48 * h), v(0.59, h, 4.43 - 0.48 * h), 0.066, 0.066, 6);
  }
  return b.add(scene, matte);
})();
const cracks = (() => {
  let m = new Model();
  for (let n = 0; n < 19; n++) {
    let a = (PI * 2 * n) / 19,
      x = 0,
      y = 2.46;
    for (let i = 0; i < 6; i++) {
      let nx = x + 0.62 * cos(a) + 0.19 * sin(i * 17 + n),
        ny = y + 0.44 * sin(a) + 0.12 * cos(n + i * 113);
      m.line('#200f09', v(x, y, 0), v(nx, ny, 0), 0.044 - i * 0.005);
      x = nx;
      y = ny;
    }
  }
  return m.add(scene, matte, false);
})();
const wreck = Array.from({ length: 78 }, () => ({ life: 0 })),
  splinters = batch(boxG, new T.MeshLambertMaterial(), 78);
const wallFlight = batch(arrowModel(), new T.MeshBasicMaterial({ vertexColors: true }), 56);
const targetGlow = sprites(glowMap, 56, 0.78, true);
game.climb = null;
game.climbY = 0;
game.breaches = 0;
game.defences = 0;
game.gateKick = 0;
function outward(port, l, d) {
  return { x: port.x + port.dz * l + port.dx * d, z: port.z - port.dx * l + port.dz * d };
}
function placeAt(o, port, l, y, d) {
  const q = outward(port, l, d);
  o.position.set(q.x, y, q.z);
  o.rotation.y = port.yaw;
}

export {
  assaultRam,
  canvasSize,
  counter11,
  cracks,
  fortPort,
  heroView,
  outward,
  placeAt,
  siegeRock,
  slinger,
  splinters,
  steps11,
  targetGlow,
  wallFlight,
  wreck,
};

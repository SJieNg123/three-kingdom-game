// Three.js toolkit shared by the battle: the scene, camera and lights, materials,
// geometry helpers, the Model mesh builder and the palette. Building these objects
// touches no GPU, so the module is safe to load early. The WebGL context, the
// renderer and the sky stay in src/battle/rendering.js, which runs at mount.
import * as T from 'three';
import { TAU, abs, lerp, max, min, pow } from '../core/math.js';
import { rand } from '../core/random.js';
import './style.js';

export const $ = (n) => document.getElementById(n),
  V = T.Vector3,
  M = T.Matrix4,
  v = (x, y, z) => new V(x, y, z),
  up = v(0, 1, 0);
export function fit() {
  let s = min(innerWidth / 1920, innerHeight / 1080);
  $('frame').style.transform = 'scale(' + s + ') translate(-50%,-50%)';
}
export function canvas(w, h) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}
export function ink(name, c) {
  let a = canvas(780, 220);
  for (let i = 0; i < 540; i++) {
    let y = rand(-1, 1),
      x = rand(0, 115) + 90 * y * y,
      k = rand(565, 770) - 80 * y * y;
    a.strokeStyle = c;
    a.globalAlpha = rand(0.05, 0.47) * (1 - y * y);
    a.lineWidth = rand(0.55, 8);
    a.beginPath();
    a.moveTo(x, 119 + y * 102);
    a.quadraticCurveTo(320, 92 + y * 93, k, 100 + y * 84 + rand(-10, 10));
    a.stroke();
  }
  for (let i = 0; i < 280; i++) {
    a.fillStyle = c;
    a.globalAlpha = rand(0.1, 0.9);
    a.beginPath();
    a.arc(rand(40, 760), rand(25, 200), rand(0.3, 3), 0, TAU);
    a.fill();
  }
  document.documentElement.style.setProperty(name, 'url(' + a.canvas.toDataURL() + ')');
}
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 16 / 9, 0.13, 250);
scene.fog = new T.Fog(0xf49c6a, 15, 102);
export const sun = new T.DirectionalLight(0xffd399, 3.05),
  hemi = new T.HemisphereLight(0xffead9, 0xe1a18d, 1.74);
sun.position.set(-18, 18, -29);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.022;
export const fill = new T.DirectionalLight(0xc3d9ff, 1.05);
fill.position.set(4, 7, 3);
export const flare = new T.PointLight(0xff7814, 0, 15, 1.55);
scene.add(sun, sun.target, hemi, fill, flare);
export function tex(a) {
  let t = new T.CanvasTexture(a.canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 1;
  return t;
}
export function mesh(g, m, parent = scene, shadow = true) {
  let o = new T.Mesh(g, m);
  o.castShadow = shadow;
  o.receiveShadow = shadow;
  parent.add(o);
  return o;
}
export function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
export function wrapHorizon(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `
 #include <map_fragment>
 float edge=smoothstep(.46,.5,abs(vMapUv.x-.5));
 diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vec2(1.-vMapUv.x,vMapUv.y)).rgb,.5*edge);
 `,
  );
}
export const matte = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export function armor(shiny = 1) {
  let a = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 26,
    specular: 0x967957,
    side: T.DoubleSide,
  });
  a.onBeforeCompile = (s) =>
    (s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
float rim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);
outgoingLight+=rim*vec3(1.,.49,.12)*${shiny.toFixed(2)}*max(.1,.45-.58*normal.x+.45*normal.y);
#include <opaque_fragment>`,
    ));
  return a;
}
export const gilt = armor();
export const boxG = new T.BoxGeometry(1, 1, 1),
  ballG = new T.SphereGeometry(1, 10, 7),
  rockG = new T.DodecahedronGeometry(1),
  cache = {},
  colors = {};
export function rgb(c) {
  if (typeof c !== 'string') return c;
  return (colors[c] ??= new T.Color(c));
}
export function tone(c, f) {
  return rgb(c).clone().multiplyScalar(f);
}
export class Model {
  constructor() {
    this.p = [];
    this.c = [];
    this.n = [];
  }
  pt(p, n, c) {
    this.p.push(p.x, p.y, p.z);
    this.c.push(c.r, c.g, c.b);
    this.n.push(n.x, n.y, n.z);
  }
  tri(a, b, c, col) {
    let n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(),
      k = rgb(col);
    this.pt(a, n, k);
    this.pt(b, n, k);
    this.pt(c, n, k);
  }
  quad(a, b, c, d, col) {
    this.tri(a, b, d, col);
    this.tri(b, c, d, col);
  }
  obj(g, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    let q = rx?.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      m = new M().compose(v(x, y, z), q, v(w, h, d)),
      nm = new T.Matrix3().getNormalMatrix(m),
      a = g.attributes,
      p = v(),
      n = v(),
      co = rgb(c);
    for (let i = 0; i < (g.index?.count ?? a.position.count); i++) {
      let j = g.index ? g.index.array[i] : i;
      this.pt(
        p.fromBufferAttribute(a.position, j).applyMatrix4(m),
        n.fromBufferAttribute(a.normal, j).applyNormalMatrix(nm),
        co,
      );
    }
  }
  box(c, ...a) {
    this.obj(boxG, c, ...a);
  }
  ball(c, ...a) {
    this.obj(ballG, c, ...a);
  }
  stone(c, ...a) {
    this.obj(rockG, c, ...a);
  }
  cyl(c, x, y, z, r1, r2, h, n = 10, d = 1, rx = 0, ry = 0, rz = 0) {
    let k = n + ':' + r1 / r2;
    this.obj(
      (cache[k] ??= new T.CylinderGeometry(r1 / r2, 1, 1, n)),
      c,
      x,
      y,
      z,
      r2,
      h,
      r2 * d,
      rx,
      ry,
      rz,
    );
  }
  line(c, a, b, r, s = r, n = 6) {
    let d = b.clone().sub(a),
      mid = a.clone().lerp(b, 0.5);
    this.cyl(
      c,
      mid.x,
      mid.y,
      mid.z,
      s,
      r,
      d.length(),
      n,
      1,
      new T.Quaternion().setFromUnitVectors(up, d.normalize()),
    );
  }
  geo() {
    let g = new T.BufferGeometry();
    for (let [k, a] of [
      ['position', this.p],
      ['color', this.c],
      ['normal', this.n],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    return g;
  }
  add(parent = scene, m = matte, shadow = true) {
    return mesh(this.geo(), m, parent, shadow);
  }
}
export function plane(t, x, y, z, w, h, ry = 0, lit = false) {
  let m = new (lit ? T.MeshLambertMaterial : T.MeshBasicMaterial)({
      map: t,
      side: T.DoubleSide,
      alphaTest: 0.3,
    }),
    o = mesh(new T.PlaneGeometry(w, h), m, scene, false);
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}
// People and their horses are drawn this much bigger than their footprint in
// the battle's rules; hit ranges, heights and spacing do not change.
export const FIGURE = 1.15;
export const brick = '#675450',
  tile = '#283041',
  rim = '#be803a',
  red = '#b52618',
  wood = '#582224',
  coal = '#20191e',
  gold = '#ffbf48',
  ivory = '#fff4c5',
  deep = '#121318',
  silver = '#ccd8dd',
  black = '#1f2231';

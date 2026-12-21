// All attack timings use the same slowed combat clock as the original moves.
import * as T from 'three';
import { $, mesh, scene, v } from '../render/kit.js';
import {
  PI,
  TAU,
  atan2,
  clamp,
  cos,
  dirDistance,
  hypot,
  lerp,
  max,
  min,
  sin,
  smooth,
} from '../core/math.js';
import {
  TIMING,
  beginRoll,
  canUkemi,
  growCharge,
  isHurt,
  openParry,
  releaseTechnique,
  startCharge,
  takeParry,
  tickTechnique,
  useCounter,
} from '../combat/rules.js';
import { ac, note, sfx, unlock } from '../audio/sound.js';
import { fighter, resetTechnique } from '../combat/fighter.js';
import { game } from '../state/game.js';
import { rand } from '../core/random.js';
import {
  RIDER23,
  aim19,
  arms,
  battleBook22,
  body,
  border12,
  bout,
  cancel23,
  contested,
  emit,
  fan,
  guard15,
  gust,
  halberd,
  head,
  hero,
  hurl,
  interruptRun,
  keys,
  legs,
  linkTime19,
  onField,
  onWall25,
  p,
  page17,
  parry17,
  playerId,
  range22,
  readyGuard12,
  recover19,
  skill18,
  smallSparks,
  syncKnock,
  targets14,
  tour18,
  war19,
  warriorNames,
} from './index.js';

const scrolls16 = [
  {
    weapon: '方天畫戟',
    color: '#ffad48',
    kind: 'gold',
    names: [
      '破甲戟',
      '挑雲式',
      '轅門穿雲',
      '八荒震地',
      '赤風突陣',
      '凌空追斬',
      '墜星擊',
      '破陣反戟',
      '橫掃千軍',
      '無雙裂地',
    ],
    style: '突陣破甲',
    pair: '向前突進，長戟貫穿一線敵兵並破防。',
    fin: '震裂地面，將身邊敵人向外震飛。',
  },
  {
    weapon: '青龍偃月刀',
    color: '#8be0c6',
    kind: 'song',
    names: [
      '斷金斬',
      '龍抬頭',
      '回龍雙斬',
      '青龍捲海',
      '策刀破浪',
      '騰龍追刃',
      '青龍墜',
      '偃月還擊',
      '蒼龍迴旋',
      '長河斷流',
    ],
    style: '迴旋連斬',
    pair: '轉身連劈兩刀，命中兩次可分別累積連擊。',
    fin: '旋斬周圍敵兵。魔化時轉為紫黑色刀氣。',
  },
  {
    weapon: '白羽扇',
    color: '#80ff9e',
    kind: 'wind',
    names: [
      '破陣風',
      '扶搖起',
      '八陣引風',
      '天風四起',
      '御風疾行',
      '凌風追襲',
      '天風墜',
      '借勢還風',
      '千羽穿林',
      '風雷八方',
    ],
    style: '控場削弱',
    pair: '捲起旋風，把敵兵拉近並降低 25% 防禦 4 秒。',
    fin: '向四周釋放大範圍風壓，擊退包圍的敵兵。',
  },
];
const school16 = () =>
  game.guest >= 5 ? battleBook22[game.guest - 5] : scrolls16[game.scholar ? 2 : game.guan ? 1 : 0];
const cap16 = () => (game.combo >= 50 ? 8 : game.combo >= 20 ? 6 : 4);
let art16;
function reset16() {
  resetTechnique();
  // Callouts, the move book and per-battle technique statistics.
  art16 = {
    tag: '',
    linger: 0,
    open: false,
    peak: 0,
    parries: 0,
    chases: 0,
    heavies: 0,
    autoAt: 2.5,
  };
  $('book16').hidden = true;
  hero.rotation.set(0, p.dir, 0, 'YXZ');
}
function call16(t, d = 0.72) {
  art16.tag = t;
  art16.linger = d;
}
function guard16() {
  if (game.ult >= 0 || game.blown || fighter.roll || game.cutTime || bout?.intro || bout?.done)
    return;
  if (bout) readyGuard12();
  else openParry();
}
function parry16() {
  if (bout || !takeParry()) return;
  art16.parries++;
  parry17();
  game.energy = min(100, game.energy + 12);
  game.shake = 0.092;
  game.hitStop = 0.09;
  call16('完美格擋', 0.56);
  note(1840, 610, 0.37, 0.42);
  note(2910, 1120, 0.44, 0.22, 0.052);
  for (let i = 0; i < 25; i++)
    emit(
      0,
      p.x,
      fighter.jumpY + game.ride + 1.38,
      p.z,
      rand(-7, 7),
      rand(-1, 9),
      rand(-7, 7),
      0.38,
      0.05,
      '#83faff',
    );
  gust(p, 2.9, TAU, 'song', 0.45);
}
function clock16(dt) {
  tickTechnique(dt);
  art16.linger = max(0, art16.linger - dt);
  if (game.ult >= 0 || game.blown > 0 || game.roundEnd || game.cutTime) {
    releaseTechnique();
    fighter.roll = fighter.evade = 0;
  }
  // The charge sounds once, on the step it becomes full.
  if (fighter.charge && keys.has('KeyI') && !fighter.charge.released && growCharge(dt)) {
    note(422, 1280, 0.32, 0.25);
    note(650, 1920, 0.32, 0.17, 0.05);
    smallSparks(p, school16().color);
  }
}
function press16(k) {
  if (isHurt()) {
    if (
      k !== 'KeyI' &&
      !game.cutTime &&
      !game.roundEnd &&
      !bout?.done &&
      !bout?.intro &&
      game.ult < 0 &&
      !game.climb
    )
      recover19();
    return;
  }
  if (
    game.roundEnd ||
    game.cutTime ||
    game.blown > 0 ||
    game.ult >= 0 ||
    bout?.done ||
    bout?.intro ||
    game.climb
  )
    return;
  if (k === 'KeyI') {
    if (!fighter.roll && !fighter.charge) {
      startCharge();
      interruptRun();
    }
  } else {
    if (game.mounted) {
      call16('下馬後可翻滾');
      return;
    }
    if (fighter.rollCool || fighter.jumpY > 0 || fighter.jumpBuffer) return;
    fighter.rollQueued = 1;
    fighter.charge = null;
  }
}
function tumble16(x, z) {
  fighter.rollQueued = 0;
  if (game.mounted || fighter.jumpY > 0 || fighter.rollCool) return;
  const dir = hypot(x, z) > 0.01 ? atan2(-x, -z) : p.dir;
  interruptRun();
  beginRoll(dir);
  call16('翻滾閃避', 0.42);
  note(430, 65, 0.34, 0.28, 0, 1.6);
}
function airTarget16() {
  let best = null,
    dist = game.scholar ? 14.5 : 9.3;
  function consider(e) {
    if (
      !e ||
      e.health <= 0 ||
      e.escaped ||
      !(e === game.general ? e.body.fall : e.mode === 1 && e.y > 0.1)
    )
      return;
    let l = dirDistance(p, e);
    if (l < dist) {
      dist = l;
      best = e;
    }
  }
  if (!game.gate) consider(game.general);
  if (!bout) for (let e of targets14()) consider(e);
  return best;
}
function technique16(type, charged = false) {
  let w = school16(),
    r = game.scholar ? 12 : game.guan ? 6.6 : 5.95,
    span = game.scholar ? PI * 0.7 : PI * 1.22;
  let power = 1.96,
    length = 0.53,
    travel = 0,
    kind = w.kind,
    pierce = true;
  switch (type) {
    case 1:
      r = game.scholar ? 13 : 8;
      span = game.scholar ? PI * 0.87 : PI * 1.56;
      power = 0.29;
      length = 0.43;
      break;
    case 2:
      if (game.scholar) {
        r = 13.4;
        span = TAU;
        power = 0.64;
        kind = 'wind';
      } else if (game.guan) {
        r = 7.4;
        span = TAU;
        power = 1.38;
        length = 0.72;
      } else {
        travel = 4.3;
        r = 9.4;
        span = PI * 0.49;
        power = 3.27;
      }
      break;
    case 3:
      r = game.scholar ? 14 : game.guan ? 9.3 : 8.6;
      span = TAU;
      power = 3.45;
      length = 0.69;
      break;
    case 4:
      r = game.scholar ? 12 : 6.6;
      span = game.scholar ? PI * 0.82 : PI * 1.16;
      travel = game.scholar ? 2.3 : 4.25;
      power = 1.57;
      length = 0.47;
      break;
    case 5:
      r = game.scholar ? 14.8 : 9.6;
      span = TAU;
      power = 1.21;
      length = 0.345;
      break;
    case 6:
      r = game.scholar ? 12 : 8.7;
      span = TAU;
      power = 3.1;
      length = 0.57;
      break;
    case 7:
      r = game.scholar ? 13.2 : 7.4;
      span = TAU;
      power = 2;
      length = 0.43;
      break;
    case 8:
      r = game.scholar ? 13 : 7.2;
      span = game.scholar ? PI * 0.9 : TAU;
      power = 2.1;
      length = 0.44;
      break;
    case 9:
      r = game.scholar ? 15 : 9.1;
      span = TAU;
      power = 3.49;
      length = 0.58;
      break;
  }
  if (game.guest === 5) {
    if (type === 2) {
      travel = 6.2;
      r = 11;
      span = 1.04;
    }
    r += range22();
  } else if (game.guest === 6) {
    if (type === 2) {
      travel = 0;
      r = 8.7;
      span = PI * 1.65;
    }
    power *= 1.16;
    length *= 1.09;
  } else if (game.guest === 7) {
    if (type !== 6) {
      r = (type === 2 ? 24 : type === 3 || type === 9 ? 14 : 18) + range22();
      span = type === 3 || (type >= 5 && type !== 8) ? TAU : type === 2 ? 0.94 : 1.46;
    }
    if (type === 2) travel = 0;
  }
  if (charged) {
    power *= 1.62;
    r *= 1.22 * (skill18(0, 2) ? 1.2 : 1);
  }
  if (game.guan && game.demon) kind = 'dark';
  return {
    type,
    kind,
    r,
    span,
    power,
    length,
    travel,
    charged,
    pierce,
    again: false,
    progress: 0,
    dir: p.dir,
    x: p.x,
    z: p.z,
  };
}
function launch16(m) {
  let a = art16;
  interruptRun();
  fighter.parryWindow = 0;
  fighter.guardPose = 0;
  fighter.move = m;
  fighter.charge = null;
  war19.action++;
  fighter.attack = fighter.swing = m.length;
  fighter.hit = false;
  fighter.jbuf = 0;
  if (m.type < 8) {
    fighter.streak = 0;
    fighter.step = 0;
  }
  if (m.type === 5) {
    fighter.chaseWindow = 0;
    if (!game.mounted) {
      fighter.jumpY = max(0.05, fighter.jumpY);
      fighter.jumpV = fighter.jumpY < 0.22 ? 8.8 : 2.25;
    }
    a.chases++;
  }
  if (m.type === 6) {
    fighter.jumpV = -15;
    game.airSlash = 0;
  }
  if (m.type <= 3 || m.type === 6) a.heavies++;
  call16((m.charged ? '蓄力・' : '') + school16().names[m.type], 0.79);
  sfx('swish');
  if (m.charged || m.type === 6) note(188, 37, 0.42, 0.45, 0.064, 0.81);
}
function start16(strike, x, z) {
  let a = art16,
    q = fighter.charge;
  if (q && q.air && !fighter.jumpY && !fighter.jumpBuffer) q.air = false;
  if (q && (q.released || q.air) && !(fighter.jbuf > 0 && !fighter.streak && !q.air)) {
    let idx = q.air ? 6 : min(q.chain, 3);
    launch16(technique16(idx, q.t >= TIMING.chargeFull - 0.001 && !q.air));
    return;
  }
  if (
    !strike ||
    (q && !fighter.jbuf) ||
    (fighter.blocking && !fighter.jbuf && !fighter.counterWindow)
  )
    return;
  if (!bout && useCounter()) {
    launch16(technique16(7));
    return;
  }
  let target = fighter.chaseWindow && !game.mounted && airTarget16();
  if (target) {
    if (aim19() === null) p.dir = atan2(p.x - target.x, p.z - target.z);
    launch16(technique16(5));
    return;
  }
  if (
    game.automatic &&
    !game.gate &&
    !fighter.jumpY &&
    !bout &&
    fighter.step > 0 &&
    fighter.streak === 2 &&
    game.time >= a.autoAt &&
    !contested(game.town)
  ) {
    a.autoAt = game.time + 5.8;
    launch16(technique16(2));
    return;
  }
  if (fighter.running && !game.mounted && fighter.jumpY === 0 && hypot(x, z) > 0.01) {
    p.dir = atan2(-x, -z);
    launch16(technique16(4));
    return;
  }
  interruptRun();
  fighter.parryWindow = 0;
  fighter.streak = fighter.step > 0 ? (fighter.streak % cap16()) + 1 : 1;
  fighter.step = TIMING.chainWindow;
  if (q) q.chain = fighter.streak;
  a.peak = max(a.peak, fighter.streak);
  if (fighter.streak === 6 || fighter.streak === 8) {
    launch16(technique16(fighter.streak === 6 ? 8 : 9));
    return;
  }
  fighter.move = null;
  war19.action++;
  fighter.attack = fighter.swing =
    game.guest === 5
      ? fighter.streak === 4
        ? 0.485
        : 0.317
      : game.guest === 6
        ? fighter.streak === 4
          ? 0.72
          : 0.524
        : game.guest === 7
          ? fighter.streak === 4
            ? 0.55
            : 0.39
          : fighter.streak === 4
            ? 0.62
            : fighter.streak > 4
              ? 0.337
              : 0.412;
  fighter.hit = false;
  fighter.jbuf = 0;
  sfx('swish');
}
function motion16(dt, x, z) {
  let m = fighter.move;
  if ((fighter.attack > 0 || fighter.charge) && !fighter.roll && game.ult < 0) {
    let turn = aim19();
    if (turn !== null) {
      p.dir = turn;
      if (m) m.dir = turn;
      let speed = hypot(x, z);
      x = -sin(turn) * speed;
      z = -cos(turn) * speed;
    }
  } else fighter.aimKey = 0;
  let dist = 0,
    dir = p.dir;
  if (fighter.roll) {
    dir = fighter.rollDir;
    let u = clamp(1 - fighter.roll / (fighter.recovered ? 0.32 : 0.47));
    dist = dt * (fighter.recovered ? 7 : 6.7 + 9.3 * sin(PI * u));
    x = z = 0;
    if (rand() < 0.45) emit(2, p.x, 0.16, p.z, 0, 0.81, 0, 0.31, 0.94, '#bf9766');
  } else if (m && fighter.attack > 0 && m.travel && !game.mounted) {
    let v = smooth(clamp((1 - fighter.attack / fighter.swing) / 0.42));
    dist = m.travel * (v - m.progress);
    m.progress = v;
    dir = m.dir;
    x = z = 0;
  }
  if (dist > 0 && !game.cutTime && !game.roundEnd) {
    let nx = p.x - dist * sin(dir),
      nz = p.z - dist * cos(dir);
    if (onWall25() || onField(nx, p.z)) p.x = nx;
    if (onWall25() || onField(p.x, nz)) p.z = nz;
    if (bout) border12(p);
    if (m?.travel && !fighter.hit && !fighter.roll) {
      m.path ??= new Set();
      let touch = (e) => {
        if (e && e.health > 0 && !e.body?.roll && dirDistance(p, e) < 1.8) m.path.add(e);
      };
      touch(game.general);
      if (!bout) for (let e of targets14()) touch(e);
    }
  }
  return [x, z];
}
function within16(m, o) {
  let d = dirDistance(p, o);
  if (m.path?.has(o)) return true;
  return (
    d <= m.r &&
    (d < 1.55 ||
      m.span === TAU ||
      (p.x - o.x) * sin(p.dir) + (p.z - o.z) * cos(p.dir) >= d * cos(m.span * 0.5))
  );
}
function onContact16(m, e, boss) {
  if (!m || e.health <= 0) return;
  if (m.type === 1) {
    hurl(e, p, 0.68);
    if (!boss) {
      e.y = max(0, e.y);
      e.vy = 10.74;
      e.tilt = 0;
      e.spin = 4.2;
      e.twist = 0.53;
    }
    fighter.chaseWindow = 1.02;
  } else if (m.type === 2 && game.scholar) {
    e.exposed = max(4, e.exposed || 0);
    let d = dirDistance(p, e);
    if (!boss) {
      hurl(e, p, -max(0, d - 2) * 1.85);
      e.vy = 5.4;
      e.downFor = 0.22;
    } else if (!e.knockTime) {
      if (e.kind >= RIDER23) cancel23(e);
      e.wait = max(e.wait, 0.52);
      e.charge = 0;
    }
  } else if (m.type === 6 || m.type === 7) {
    if (boss && m.type === 6 && e.airTime > 0) {
      e.airTime = 0;
      e.knockTime = 0.62;
      e.knockAge = 0.72;
      syncKnock(e);
    }
    if (!boss) {
      e.vy = m.type === 6 ? 3.1 : 6.1;
      e.y = 0;
      e.downFor = 0.62;
    }
  } else if (m.type === 5 && !boss) {
    e.vy = 2.76;
    e.vx *= 0.4;
    e.vz *= 0.4;
  } else if (m.type === 2 && game.guan && !m.again && !boss) {
    e.vy = 3.7;
    e.vx *= 0.25;
    e.vz *= 0.25;
  }
}
function impact16(m) {
  let color = m.kind === 'dark' ? '#c48cff' : school16().color;
  let y = fighter.jumpY + game.ride * 0.81;
  gust(p, m.r, m.span, m.kind, y);
  if (m.charged || [3, 6, 9].includes(m.type)) {
    gust(p, m.r * 0.77, TAU, m.kind === 'wind' ? 'song' : m.kind, 0.68);
    game.shake = max(game.shake, 0.14);
    note(147, 31, 0.53, 0.58, 0, 0.86);
  }
  if (m.type === 1 || m.type === 6 || (m.type === 2 && game.scholar)) {
    for (let i = 0; i < 32; i++) {
      let ang = p.dir + m.span * (i / 31 - 0.5),
        r = m.type === 2 ? m.r : rand(1, m.r * 0.7);
      let v = m.type === 2 ? r * 1.89 : 1.2;
      emit(
        0,
        p.x - sin(ang) * r,
        0.64,
        p.z - cos(ang) * r,
        sin(ang) * v,
        rand(4, 12),
        cos(ang) * v,
        0.59,
        0.053,
        color,
      );
    }
  }
}

function pose16() {
  const m = fighter.move;
  if (fighter.roll) {
    let u = clamp(1 - fighter.roll / (fighter.recovered ? 0.32 : 0.47)),
      k = sin(PI * u),
      turn = -TAU * smooth(u),
      h = 0.89;
    hero.rotation.set(turn, fighter.rollDir, 0, 'YXZ');
    hero.position.y += h * (1 - cos(turn)) - 0.13 * k;
    hero.position.x -= h * sin(turn) * sin(fighter.rollDir);
    hero.position.z -= h * sin(turn) * cos(fighter.rollDir);
    body.rotation.set(-0.57 * k, 0, 0);
    head.rotation.x = -0.44 * k;
    for (let { s, leg, knee } of legs) {
      leg.rotation.x = lerp(leg.rotation.x, 1.84 + s * 0.16, k);
      leg.rotation.z = s * 0.2;
      knee.rotation.x = lerp(knee.rotation.x, -2.29, k);
    }
    for (let { s, arm, elbow } of arms) {
      arm.rotation.set(0.62 + 0.52 * k, 0, 0.15 * s);
      elbow.rotation.x = 1.66;
    }
    halberd.rotation.set(0, 0, 1.48);
  } else if (fighter.charge && !fighter.attack) {
    let t = smooth(fighter.charge.t / 0.8),
      f = 0.42 + 0.58 * t;
    body.rotation.y -= f * 0.91;
    body.rotation.x += 0.18 * f;
    body.position.y -= 0.135 * f;
    for (let { s, arm, elbow } of arms) {
      arm.rotation.x += f * (s > 0 ? 1.45 : 0.52);
      arm.rotation.z += s * 0.43 * f;
      elbow.rotation.x += f * 0.55;
    }
    halberd.rotation.set(-0.52 * f, -0.88 * f, game.scholar ? 0.74 : 0.06);
  } else if (m && fighter.attack > 0 && game.ult < 0) {
    let t = clamp(1 - fighter.attack / fighter.swing),
      u = sin(t * PI),
      sw = smooth((t - 0.03) / 0.71),
      f = m.type;
    let lift = f === 1 || f === 5,
      spin = f === 3 || f === 8 || f === 9 || (f === 2 && game.guan);
    if (spin) body.rotation.y = -0.21 + TAU * (f === 2 ? 2 : 1) * smooth(t);
    else if (f === 4 || (f === 2 && !game.scholar)) {
      body.rotation.set(-0.45 * u, -0.21 - 0.6 * u, -0.13 * u);
    } else if (lift) {
      body.rotation.x += 0.48 * u;
      body.position.y += 0.23 * u;
    } else if (f === 6) {
      body.rotation.x -= 0.53 * u;
      body.position.y -= 0.11 * u;
    }
    let right = arms[1].arm,
      el = arms[1].elbow;
    right.rotation.x += u * (lift ? 1.91 * sw : f === 4 ? 0.83 : 1.42 - 1.24 * sw);
    right.rotation.z += u * (spin ? 0.28 : -0.32);
    el.rotation.x -= 0.66 * u;
    arms[0].arm.rotation.x += 0.51 * u;
    if (game.scholar) {
      fan.rotation.x += 0.49 * u;
      halberd.rotation.y += 0.71 * sin(TAU * t);
    } else {
      halberd.rotation.x += (lift ? -1 : 1) * u * (sw * 2.48 - 1.38);
      halberd.rotation.y += spin ? -0.67 * u : 0.16 * u;
      halberd.rotation.z += u * (lift ? 0.7 : spin ? 0.04 : 0.35);
    }
  } else return;
  halberd.position.copy(
    v(0, -0.38, 0)
      .applyQuaternion(arms[1].elbow.quaternion)
      .add(v(0, -0.394, 0))
      .applyQuaternion(arms[1].arm.quaternion)
      .add(arms[1].arm.position),
  );
}
const pulse16 = mesh(
  new T.RingGeometry(0.924, 1, 64),
  new T.MeshBasicMaterial({
    color: 0xffcf71,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  }),
  scene,
  false,
);
pulse16.rotation.x = -PI / 2;
pulse16.visible = false;
function light16(dt) {
  let q = fighter.charge,
    hue = game.demon ? '#c577ff' : school16().color;
  pulse16.visible = !!(q && q.t > 0.115 && !fighter.attack && game.ult < 0 && !game.cutTime);
  if (!pulse16.visible) return;
  let k = clamp(q.t / 0.8),
    r = 2.6 - 1.45 * k + 0.066 * cos(game.time * 14);
  pulse16.position.set(p.x, 0.063, p.z);
  pulse16.scale.setScalar(r);
  pulse16.material.color.set(k > 0.99 ? '#fffad2' : hue);
  if (!dt) return;
  for (let j = 0; j < 3; j++) {
    let angle = game.time * 7.8 + (TAU * j) / 3,
      x = sin(angle) * r,
      z = cos(angle) * r;
    emit(1, p.x + x, 0.17 + game.ride, p.z + z, -3 * x, 3.85, -3 * z, 0.37, 0.49, hue);
    if (k > 0.99)
      emit(0, p.x + x, 0.18 + game.ride, p.z + z, 0, rand(2, 7), 0, 0.37, 0.042, '#fff9b7');
  }
}

const blocks16 = $('row16');
blocks16.innerHTML = '<i></i>'.repeat(8);
function hud16() {
  let a = art16,
    t = cap16(),
    w = school16(),
    q = fighter.charge,
    reply = fighter.counterWindow;
  let now = fighter.step > 0 ? min(fighter.streak, t) : 0;
  $('form16').style.setProperty('--lit', game.demon ? '#d69aff' : w.color);
  $('stage16').textContent = ['四段', '六段', '八段'][t / 2 - 2];
  for (let i = 0; i < 8; i++) {
    let el = blocks16.children[i];
    el.className = i >= t ? 'shut' : i < now ? 'lit' : '';
  }
  let title = q
    ? q.air
      ? '空中重擊'
      : q.t >= 0.799
        ? '蓄力全滿・鬆開 I'
        : q.t > 0.12
          ? '蓄力 ' + Math.floor(q.t * 125) + '%'
          : '準備重擊'
    : reply > 0
      ? 'J　完美反擊'
      : fighter.chaseWindow && !game.mounted && airTarget16()
        ? 'J　浮空追擊'
        : a.linger > 0
          ? a.tag
          : fighter.jumpY > 0.04
            ? 'I　' + w.names[6]
            : fighter.running && !game.mounted
              ? 'J　' + w.names[4]
              : now
                ? 'I　' + w.names[min(3, now)]
                : t === 8
                  ? '連斬全開'
                  : (t === 4 ? 20 : 50) + ' 連擊解鎖' + (t === 4 ? '六' : '八') + '段';
  $('next16').textContent = isHurt()
    ? canUkemi()
      ? 'Y　立即受身'
      : fighter.fall
        ? '即將落地　準備受身'
        : '重整架勢'
    : title;
  let bar = $('gauge16').firstElementChild;
  bar.style.transform =
    'scaleX(' + clamp(q ? q.t / 0.8 : reply ? reply / 2 : game.comboTime / 3.35) + ')';
  bar.style.background = q ? '#fff499' : reply ? '#7fefff' : 'var(--lit)';
  $('strong16').classList.toggle('down', !!q || !!(fighter.move && fighter.attack));
  $('evade16').classList.toggle('down', fighter.roll > 0);
  $('evade16').classList.toggle('off16', fighter.rollCool > 0 || game.mounted);
  $('evade16').lastChild.nodeValue = game.mounted
    ? '步戰'
    : fighter.rollCool > 0
      ? fighter.rollCool.toFixed(1) + '秒'
      : '翻滾';
}
function manual16(open) {
  let a = art16;
  if (
    !a ||
    (open &&
      (game.phase !== 'play' ||
        guard15.open ||
        game.ops14.open ||
        game.roundEnd ||
        game.mapOpen ||
        game.cutTime ||
        bout?.done))
  )
    return;
  a.open = open;
  releaseTechnique();
  keys.clear();
  fighter.jbuf = fighter.kbuf = fighter.jumpBuffer = 0;
  game.last = performance.now();
  $('book16').hidden = !open;
  if (!open) {
    document.activeElement?.blur();
    unlock();
    return;
  }
  if (ac) ac.suspend();
  page17(false);
  let talents = window.career18.names(playerId(), tour18.tree);
  if (war19.w.id) talents.push('武器 +' + war19.w.bonus + '%　' + window.career18.traits(war19.w));
  $('book16').querySelector('footer span').textContent = talents.length
    ? '本戰天賦　' +
      talents.map((n) => (n === '不屈' && !tour18.alive ? '不屈（已用）' : n)).join('・')
    : '按住 J 自動連斬　・　地面長按 I 蓄力，滿 0.8 秒後鬆開';
  $('lore17').querySelector('.cue17').textContent =
    '城內交戰時，在友將十八步內施放 K，最近的友將會助戰。冷卻 ' +
    linkTime19() +
    ' 秒，單挑時停用。';
  let w = school16(),
    n = w.names;
  $('hero16').textContent =
    warriorNames[playerId()] + '　・　' + window.career18.label(war19.w, playerId());
  $('style16').textContent = w.style;
  $('image16').style.backgroundImage = getComputedStyle($('cover')).backgroundImage;
  $('book16').style.setProperty('--lit', w.color);
  function row(input, name, effect) {
    let keys = input
      .split(' ')
      .map((x) => '<kbd>' + x + '</kbd>')
      .join('<i>›</i>');
    return (
      '<div class="line16"><div>' +
      keys +
      '</div><b>' +
      name +
      '</b><span>' +
      effect +
      '</span></div>'
    );
  }
  $('list16').innerHTML =
    row('I', n[0], '重擊破防。長按蓄力可擴大範圍並提高傷害。') +
    row('J I', n[1], '挑空敵人，再按 J 自動起跳追擊。') +
    row('J J I', n[2], w.pair) +
    row('J J J I', n[3], w.fin) +
    row('長按 J', '連斬絕技', 'WASD 攻擊轉向。第六段「' + n[8] + '」、第八段「' + n[9] + '」。');
  $('foot16').innerHTML =
    row('奔跑 J', n[4], '按住 Shift 移動，再按 J 向前突擊。') +
    row('空中 I', n[6], '急速落地，震倒四周敵人。可接在追擊後。') +
    row('Y', '翻滾／受身', '步戰翻滾。踉蹌、落地前或剛倒地時按下受身。') +
    row('N J', bout ? '單挑反擊' : n[7], '攻擊命中前瞬間防禦，兩秒內按 J 雙倍反擊。');
}
$('open16').onclick = () => manual16(true);
$('close16').onclick = () => manual16(false);

export {
  art16,
  call16,
  clock16,
  guard16,
  hud16,
  impact16,
  light16,
  manual16,
  motion16,
  onContact16,
  parry16,
  pose16,
  press16,
  reset16,
  school16,
  start16,
  tumble16,
  within16,
};

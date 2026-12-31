//the nightmare werewolf
import {Blob} from './blob.js';
import {mixColors} from './materials.js';
import {addClaws, addFur, addHalo, eye, toothShape} from './organic.js';
import {addBall, addPart, addTaper} from './plates.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, bellCurve, clamp, cos, lerp, max, sin, smoothStep, vec3} from '../../../models/maths.js';

//nightmare werewolf: a hulking wolf with burning claws
export function werewolf() {
  const b = new Blob()
    .ell(0, 5, -1, 1.55, 1.35, 1.35, 0.8)
    .ell(0, 6.7, -0.5, 1.45, 1.6, 1.15, 0.8)
    .ell(0, 9, 0.1, 2.75, 2.15, 1.95, 0.9)
    .ell(0, 10.7, -0.5, 3, 1.75, 2.1, 0.9)
    .two('ell', 1.2, 9.15, 1.55, 1.4, 1.05, 0.8, 0.35)
    .cap([0, 10.7, 0.6], [0, 11.5, 2.5], 1.75, 1.35, 0.7)
    .two('ell', 3.3, 10.4, 0.1, 1.65, 1.65, 1.6, 0.6)
    .two('cap', [3.5, 10.2, 0.1], [5, 7.6, 0.5], 1.25, 0.95, 0.5)
    .two('ell', 4, 8.9, 0.95, 0.95, 1.15, 0.8, 0.35)
    .two('cap', [5, 7.6, 0.5], [5.3, 4.9, 2.9], 1.05, 0.85, 0.45)
    .two('ell', 5.25, 6.6, 1, 0.95, 1.2, 0.95, 0.4)
    .two('ell', 5.3, 4.2, 3.6, 1.05, 0.75, 1.05, 0.4)
    .ell(0, 11.75, 3.1, 1.45, 1.25, 1.35, 0.5)
    .two('ell', 0.95, 11.15, 3, 0.7, 0.75, 0.95, 0.4)
    .cap([0, 11.45, 3.9], [0, 11, 6.1], 0.85, 0.52, 0.4)
    .ell(0, 11.85, 4.4, 0.42, 0.3, 1.2, 0.3)
    .two('ell', 0.72, 12.25, 3.95, 0.62, 0.3, 0.5, 0.25)
    .cap([0, 10.45, 3.3], [0, 9.75, 5.35], 0.72, 0.42, 0.35)
    .two('cap', [1.25, 4.9, -0.8], [2.3, 3.4, 1], 1.5, 0.95, 0.6)
    .two('cap', [2.3, 3.4, 1], [2.1, 1.6, -1.2], 0.85, 0.5, 0.4)
    .two('cap', [2.1, 1.5, -1.2], [2.25, 0.55, 0.4], 0.52, 0.5, 0.3)
    .two('ell', 2.3, 0.42, 1.2, 0.85, 0.45, 1.2, 0.35)
    .cap([0, 5, -2], [0, 3.4, -4.4], 0.8, 0.75, 0.5)
    .cap([0, 3.4, -4.4], [0.6, 2.6, -6.2], 0.75, 0.12, 0.4);
  for (let i = 0; i < 3; i++) {
    b.two('ell', 0.52, 7.75 - i * 0.7, 0.5 - i * 0.12, 0.5, 0.36, 0.34, 0.3);
  }
  b.cap([0, 10.78, 3.5], [0, 10.4, 6.3], 0.42, 0.44, 0.14, 1)
    .two('cap', [0.55, 10.85, 3.6], [0.85, 11.05, 4.7], 0.2, 0.24, 0.12, 1)
    .two('ell', 0.74, 11.95, 4.2, 0.34, 0.24, 0.3, 0.12, 1);
  const seg = (p, a, b) => {
    const d = vec3(...b).sub(vec3(...a));
    const q = vec3(abs(p.x), p.y, p.z).sub(vec3(...a));
    const t = clamp(q.dot(d) / d.lengthSq(), 0, 1);
    return q.addScaledVector(d, -t).length();
  };
  const mk = (p) =>
    p.z < 3.1 || p.y > 11.6
      ? 0
      : max(
          1 - smoothStep(seg(p, [0, 10.78, 3.5], [0, 10.4, 6.3]), 0.44, 0.6),
          1 - smoothStep(seg(p, [0.55, 10.85, 3.6], [0.85, 11.05, 4.7]), 0.24, 0.4)
        );
  const ear = () => false;
  const mouth = (p) => mk(p) > 0.3;
  const heat = (p) => (abs(p.x) > 3.6 ? clamp((7.4 - p.y) / 3.2, 0, 1) * smoothStep(abs(p.x), 3.6, 4.2) : 0);
  const crk = (p) =>
    0.5 + 0.5 * sin(p.x * 4.1 + 3 * sin(p.y * 2.3 + p.z * 1.7)) * sin(p.y * 3.7 + 2 * sin(p.z * 3.1));
  const shade = (p, n) => clamp(0.16 + n.y * 0.4 + (p.y - 6) * 0.035, 0, 1);
  const skin = (p, n) => {
    const h = heat(p);
    const c = mixColors('#07080c', '#474f63', shade(p, n));
    const m = mk(p);
    if (m > 0) {
      return mixColors(c, mixColors('#8c0a08', '#f02412', smoothStep(p.z, 3.4, 5.6)), m);
    }
    return h > 0 ? mixColors(c, '#e01a0c', clamp(h * 1.35 * (crk(p) * 1.1 + h * 0.25) - 0.12, 0, 1)) : c;
  };
  const g = b.mesh([-7.2, -0.1, -6.8], [7.2, 15.2, 6.9], 0.12, 'wbody', skin, 0.03);
  const face = (p) => p.z > 2.9 && p.y > 10;
  const front = (p) => p.z > 0.55 && p.y < 10.2 && p.y > 5.4 && abs(p.x) < 2.5;
  const hand = (p) => abs(p.x) > 4 && p.y < 5.1 && p.z > 2.4;
  const noeye = (p) => !(p.z > 3.6 && Math.hypot((abs(p.x) - 0.74) / 0.42, (p.y - 11.95) / 0.3) < 1);
  const bare = (p, n) => mouth(p, n) || p.z > 5.75;
  const furC = (p, n) => {
    const h = heat(p);
    let t = shade(p, n) + (random() - 0.5) * 0.3;
    if (p.y > 10 && n.y > 0.35) {
      t += 0.1;
    }
    t *= 0.86;
    const c =
      t < 0.5 ? mixColors('#040508', '#232938', t * 2) : mixColors('#232938', '#a9bbdc', (t - 0.5) * 1.7);
    return h > 0.12
      ? mixColors(
          c,
          random() < 0.25 ? '#ff3a18' : '#b8100a',
          clamp(h * 1.2 * (0.2 + random() * 0.95) - 0.15, 0, 1)
        )
      : c;
  };
  const flow = (p) =>
    face(p)
      ? vec3(p.x * 0.7, (p.y - 11.2) * 0.5, -1.1)
      : p.y > 12.6
        ? vec3(p.x * 0.15, 1, -0.25)
        : p.y > 9.4 && p.z < 1.6
          ? vec3(p.x * 0.28, 0.25, -1.1)
          : abs(p.x) > 3.2
            ? vec3(p.x * 0.12, -1, -0.35)
            : vec3(p.x * 0.1, -1, -0.3);
  addFur(g, 11500, {
    mat: 'wfur',
    keep: (p, n) =>
      !bare(p, n) &&
      !hand(p) &&
      noeye(p) &&
      !(front(p) && random() < 0.93) &&
      !(p.z > 0.2 && p.y < 10 && random() < 0.35),
    flow,
    len: (p, n) =>
      face(p)
        ? p.z > 4.4
          ? 0.16
          : 0.42
        : ear(p)
          ? 0.3
          : front(p)
            ? 0.36
            : p.y > 9.4 && n.y > -0.2 && p.z < 1.8
              ? 1.45
              : p.y < 1.4
                ? 0.3
                : 0.72,
    wid: (p) => (face(p) ? 0.09 : ear(p) ? 0.1 : front(p) ? 0.12 : p.y > 9.4 ? 0.3 : 0.17),
    lift: 0.2,
    curve: 0.42,
    col: furC
  });
  //the great ruff: long black spikes, lit along their tips
  addFur(g, 900, {
    mat: 'wfur',
    keep: (p, n) => p.y > 9.6 && p.z < 2.4 && n.y > -0.1 && !ear(p) && abs(p.x) < 4.4,
    flow: (p) => vec3(p.x * 0.35, 0.55, -1),
    len: () => 2.7,
    wid: () => 0.62,
    lift: 0.55,
    curve: 0.4,
    col: (p, n) => mixColors('#07080d', '#6f82a8', random() ** 3 * 0.9)
  });
  addFur(g, 3200, {
    mat: 'wfur',
    keep: (p, n) => face(p) && !bare(p, n) && noeye(p),
    flow,
    len: (p) => (p.z > 4.4 ? 0.13 : 0.3),
    wid: () => 0.06,
    lift: 0.22,
    curve: 0.25,
    col: furC
  });
  for (const s of [-1, 1]) {
    eye(s * 0.74, 11.93, 4.16, 0.27, vec3(s * 0.42, -0.05, 1));
    addPart(
      addTaper(
        [vec3(s * 0.18, 11.86, 4.95), vec3(s * 0.62, 12.22, 4.72), vec3(s * 1.2, 12.5, 4)],
        (t) => 0.2 * sin(PI * (0.12 + t * 0.8)) + 0.01,
        {flat: 0.7, seg: 12}
      ),
      'shadow'
    );
    addPart(
      addTaper(
        [
          vec3(s * 0.95, 12.2, 2.5),
          vec3(s * 1.25, 13.2, 2.45),
          vec3(s * 1.5, 14.35, 2.2),
          vec3(s * 1.55, 15.1, 1.95)
        ],
        (t) => 0.72 * (1 - t) ** 0.75 * (1 - 0.25 * bellCurve(t, 0.15)) + 0.006,
        {sides: 12, seg: 16, flat: 0.5}
      ),
      'shadow'
    );
    addPart(
      addTaper(
        [
          vec3(s * 0.98, 12.45, 2.86),
          vec3(s * 1.25, 13.2, 2.8),
          vec3(s * 1.45, 14.1, 2.52),
          vec3(s * 1.5, 14.6, 2.3)
        ],
        (t) => 0.42 * (1 - t) ** 0.75 + 0.005,
        {sides: 9, seg: 12, flat: 0.4}
      ),
      'gum'
    );
    sculptor.currentTag = sculptor.currentRig ? 'hand' + (s < 0 ? 'R' : 'L') : null;
    addClaws(vec3(s * 5.3, 3.95, 4.4), vec3(-s * 0.12, -0.25, 1), vec3(1, 0, 0), 4, 2.3, 0.3, 'hot');
    addClaws(vec3(s * 4.5, 4.2, 3.6), vec3(-s * 0.9, -0.3, 0.6), vec3(0, 0, 1), 1, 1.7, 0.27, 'hot');
    addHalo(vec3(s * 5.25, 4, 4.7), 5.2, 0.34);
    sculptor.currentTag = null;
    addClaws(vec3(s * 2.3, 0.4, 2.2), vec3(0, 0, 1), vec3(1, 0, 0), 4, 1, 0.2);
  }
  addBall(0, 11.22, 6.42, 0.36, 'nose', 1.15, 0.8, 0.7);
  addHalo(vec3(0, 10.5, 5.2), 3, 0.32);
  addPart(
    addTaper(
      [vec3(0, 10.15, 3.6), vec3(0, 10.2, 4.6), vec3(0, 10.05, 5.5), vec3(0.12, 9.75, 6)],
      (t) => 0.36 * sin(PI * (0.25 + 0.62 * t)),
      {sides: 10, flat: 0.4, seg: 16}
    ),
    'tongue'
  );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const x = s * lerp(0.24, 0.98, t ** 1.3);
      const z = lerp(6.15, 3.95, t);
      const big = i == 1 ? 0.95 : i % 3 == 0 ? 0.5 : 0.36;
      toothShape(x, lerp(10.78, 11.02, t), z, big, big > 0.8 ? 0.17 : 0.105, vec3(-s * 0.12, -1, 0.02));
      toothShape(
        x * 0.86,
        lerp(10.05, 10.55, t),
        z - 0.45,
        big * 0.85,
        big > 0.8 ? 0.15 : 0.095,
        vec3(s * 0.05, 1, 0.05)
      );
    }
  }
  //a few embers of torn dream caught in the fur
  if (!sculptor.currentRig) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * PI;
      const r = 6 + random() * 1.4;
      const y = 2 + random() * 9;
      addPart(
        addTaper(
          [
            vec3(cos(a) * r, y, sin(a) * r),
            vec3(cos(a + 0.09) * r, y + 0.35, sin(a + 0.09) * r),
            vec3(cos(a + 0.16) * r, y + 0.9, sin(a + 0.16) * r)
          ],
          (t) => 0.13 * sin(PI * (t * 0.96 + 0.02)) + 0.003,
          {sides: 5, seg: 8, flat: 0.4}
        ),
        'glowred'
      );
    }
  }
}

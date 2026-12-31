//the ghoul
import {Blob} from './blob.js';
import {mixColors} from './materials.js';
import {addClaws, addCloth, addFur, eye, toothShape} from './organic.js';
import {addBall, addPart, addTaper} from './plates.js';
import {random} from '../textures.js';
import {PI, abs, clamp, sin, vec3} from '../../../models/maths.js';

//ghoul: a hunched, white-maned beast with sweeping horns
export function ghoul() {
  const b = new Blob()
    .ell(0, 5.9, -1, 2.7, 2.35, 2.6, 0.8)
    .ell(0, 4, -0.5, 1.9, 1.9, 1.9, 0.8)
    .ell(0, 6.9, -0.2, 2.2, 1.5, 1.7, 0.8)
    .cap([0, 6.4, 0.6], [0, 6, 2.2], 1.7, 1.45, 0.8)
    .ell(0, 5.95, 3, 1.72, 1.42, 1.45, 0.5)
    .ell(0, 4.75, 3.6, 1.3, 0.85, 1, 0.5)
    .ell(0, 6.5, 3.9, 1.2, 0.5, 0.6, 0.4)
    .two('ell', 2.5, 6.3, -0.1, 1.35, 1.4, 1.4, 0.8)
    .cap([2.9, 6, 0.2], [4.1, 4.6, 1.7], 1.15, 0.85, 0.5)
    .cap([4.1, 4.6, 1.7], [3.6, 4, 3.7], 0.85, 0.62, 0.4)
    .ell(3.5, 3.75, 4.15, 0.75, 0.5, 0.7, 0.35)
    .cap([-2.9, 6, 0.2], [-4, 3.6, 0.9], 1.15, 0.85, 0.5)
    .cap([-4, 3.6, 0.9], [-3.5, 1, 2.4], 0.85, 0.62, 0.4)
    .ell(-3.45, 0.55, 2.8, 0.78, 0.46, 0.85, 0.35)
    .two('cap', [1.2, 3.6, -1], [2.1, 2.3, 0.3], 1.25, 0.85, 0.6)
    .two('cap', [2.1, 2.3, 0.3], [1.9, 0.9, -1.1], 0.8, 0.5, 0.4)
    .two('cap', [1.9, 0.85, -1.1], [2, 0.4, 0.3], 0.5, 0.45, 0.4)
    .cap([0, 3.6, -2], [-1, 2, -4.2], 1.3, 0.85, 0.7)
    .cap([-1, 2, -4.2], [-3, 1.1, -6], 0.85, 0.5, 0.5)
    .cap([-3, 1.1, -6], [-5.4, 1.5, -6.4], 0.5, 0.12, 0.4);
  b.ell(0, 5.12, 4.45, 1.32, 0.66, 1.15, 0.14, 1)
    .two('ell', 1.1, 5.56, 4.15, 0.52, 0.34, 0.8, 0.12, 1, 0.55)
    .two('ell', 0.82, 6.32, 4.35, 0.42, 0.36, 0.4, 0.12, 1);
  const top = (p, n) => clamp(0.36 + n.y * 0.5 + (p.y - 5.2) * 0.12, 0, 1);
  const base = (p, n) => {
    if ((p.x / 1.46) ** 2 + ((p.y - 5.12) / 0.82) ** 2 + ((p.z - 4.45) / 1.42) ** 2 < 1 && n.z < 0.75) {
      return '#140305';
    }
    return mixColors('#0e1017', '#6d7587', top(p, n));
  };
  const g = b.mesh([-6.2, -0.1, -7], [5.4, 9.4, 5.6], 0.115, 'body', base, 0.05);
  const face = (p) => p.z > 2.2 && p.y > 4.4 && p.y < 7.2 && abs(p.x) < 1.9;
  addFur(g, 7600, {
    keep: (p) =>
      !((p.x / 1.52) ** 2 + ((p.y - 5.12) / 0.84) ** 2 + ((p.z - 4.45) / 1.5) ** 2 < 1) &&
      !(p.z > 3.9 && abs(abs(p.x) - 0.82) < 0.5 && abs(p.y - 6.32) < 0.42),
    flow: (p, n) =>
      face(p)
        ? vec3(p.x * 0.5, 0.35 + (p.y - 5.6) * 0.5, -1)
        : p.y > 5.6
          ? vec3(p.x * 0.12, 0.75, -1)
          : p.z < -2.6
            ? vec3(-0.4, -0.3, -1)
            : vec3(p.x * 0.08, -1, -0.35),
    len: (p) => (face(p) ? 0.34 : p.y > 6.6 ? 1.25 : p.y < 1.5 ? 0.4 : 0.8),
    wid: (p) => (face(p) ? 0.17 : p.y > 6.6 ? 0.42 : 0.33),
    lift: 0.42,
    curve: 0.42,
    col: (p, n) => {
      const t = top(p, n) + (random() - 0.5) * 0.28;
      if (random() < 0.06) {
        return mixColors('#4a2024', '#8a5a55', random());
      }
      return t < 0.5
        ? mixColors('#11131b', '#555d6f', t * 2)
        : mixColors('#555d6f', '#f1f4fa', (t - 0.5) * 2);
    }
  });
  addFur(g, 2600, {
    keep: (p) =>
      face(p) &&
      !((p.x / 1.5) ** 2 + ((p.y - 5.12) / 0.82) ** 2 + ((p.z - 4.45) / 1.45) ** 2 < 1) &&
      !(p.z > 3.7 && Math.hypot((abs(p.x) - 0.82) / 0.46, (p.y - 6.28) / 0.38) < 1),
    flow: (p) => vec3(p.x * 0.7, (p.y - 5.7) * 0.6, -1),
    len: () => 0.26,
    wid: () => 0.11,
    lift: 0.3,
    curve: 0.3,
    col: (p, n) => mixColors('#1a1d28', '#c9d0de', top(p, n) + (random() - 0.5) * 0.35)
  });
  //mane: long pale flames down the spine
  addFur(g, 620, {
    keep: (p) => p.y > 6.9 && abs(p.x) < 2.2 && p.z < 2.4,
    flow: (p) => vec3(p.x * 0.2, 1.2, -0.9),
    len: () => 2.1,
    wid: () => 0.5,
    lift: 0.75,
    curve: 0.6,
    col: () => mixColors('#aab2c4', '#ffffff', random())
  });
  for (const s of [-1, 1]) {
    addPart(
      addTaper(
        [
          vec3(s * 1.15, 6.8, 2.9),
          vec3(s * 2.4, 7.2, 3.4),
          vec3(s * 3.5, 8.4, 3.7),
          vec3(s * 3.7, 10.1, 3.3),
          vec3(s * 3, 11.7, 2.7),
          vec3(s * 2.3, 12.6, 2.5)
        ],
        (t) => 0.52 * (1 - t) ** 0.72 * (1 + 0.09 * sin(t * 46)) + 0.012,
        {sides: 12, seg: 46}
      ),
      'phorn'
    );
    addPart(
      addTaper(
        [vec3(s * 1.5, 6.3, 2.8), vec3(s * 2.2, 6.4, 2.6), vec3(s * 2.7, 6.9, 2.2)],
        (t) => 0.24 * (1 - t) + 0.01,
        {seg: 12}
      ),
      'phorn'
    );
    addPart(
      addTaper(
        [vec3(s * 0.75, 7.2, 3), vec3(s * 0.95, 7.8, 2.7), vec3(s * 1, 8.3, 2.2)],
        (t) => 0.2 * (1 - t) + 0.01,
        {seg: 12}
      ),
      'phorn'
    );
    eye(s * 0.82, 6.28, 4.13, 0.31, vec3(s * 0.28, 0.02, 1), 0, 0);
    addPart(
      addTaper(
        [vec3(s * 0.3, 6.55, 4.45), vec3(s * 0.85, 6.78, 4.42), vec3(s * 1.4, 6.95, 4)],
        (t) => 0.2 * sin(PI * (0.15 + t * 0.8)) + 0.01,
        {flat: 0.8, seg: 12}
      ),
      'phorn'
    );
  }
  addPart(
    addTaper(
      [vec3(1.6, 7.4, -1.4), vec3(2.4, 8.8, -1.8), vec3(2.7, 10.4, -1.6), vec3(2.5, 11.6, -1)],
      (t) => 0.5 * (1 - t) ** 0.75 * (1 + 0.1 * sin(t * 40)) + 0.012,
      {sides: 10, seg: 34}
    ),
    'phorn'
  );
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const z = -2 - t * 4;
    const y = 5.8 - t * 4;
    const x = -t * t * 3.4;
    addPart(
      addTaper(
        [vec3(x, y - 0.2, z), vec3(x * 1.02, y + 0.6, z - 0.35), vec3(x * 1.05, y + 1.15, z - 1)],
        (q) => 0.3 * (1 - t * 0.6) * (1 - q) + 0.01,
        {seg: 10}
      ),
      'phorn'
    );
  }
  //the grin
  for (let i = 0; i < 15; i++) {
    const a = (i / 14 - 0.5) * 2;
    const x = a * 1.38;
    const z = 4.72 - abs(a) ** 2.2 * 0.95;
    const big = i % 3 == 1 ? 1.5 : 1;
    toothShape(
      x,
      5.66 + abs(a) ** 2 * 0.24,
      z,
      0.34 * big * (1 - 0.3 * abs(a)),
      0.115,
      vec3(-a * 0.1, -1, 0.05)
    );
    if (i < 14) {
      const c = ((i + 0.5) / 14 - 0.5) * 2;
      toothShape(
        c * 1.22,
        4.5 + abs(c) ** 2 * 0.62,
        4.62 - abs(c) ** 2.2 * 0.85,
        0.32 * (i % 3 == 0 ? 1.5 : 1),
        0.105,
        vec3(-c * 0.1, 1, 0.08)
      );
    }
  }
  addBall(0, 4.62, 3.9, 0.6, 'tongue', 1.15, 0.35, 1.2);
  addClaws(vec3(3.5, 3.6, 4.7), vec3(-0.1, -0.35, 1), vec3(1, 0.1, 0), 4, 1.35, 0.2);
  addClaws(vec3(2.75, 3.7, 4.1), vec3(-1, -0.3, 0.5), vec3(0, 0, 1), 1, 1, 0.18);
  addClaws(vec3(-3.4, 0.5, 3.5), vec3(0.05, 0, 1), vec3(1, 0, 0), 4, 1.15, 0.2, 'claw', vec3(0, -1, 0));
  for (const s of [-1, 1]) {
    addClaws(vec3(s * 2, 0.35, 0.7), vec3(s * 0.1, 0, 1), vec3(1, 0, 0), 3, 0.75, 0.17);
  }
  //torn red membrane under the tail
  addCloth(
    (u, v) => {
      const t = u;
      return vec3(
        -t * t * 5 - 0.2 + v * 0.3,
        3 - t * 2 - v * (1.2 - 0.5 * t) + 0.1 * sin(u * 17),
        -2.3 - t * 4 + 0.25 * sin(v * 4 + u * 9)
      );
    },
    'scrap',
    {nu: 46, nv: 8, tear: 0.95}
  );
}

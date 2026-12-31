//the ghoul brute
import {Blob} from './blob.js';
import {mixColors} from './materials.js';
import {addFur, addTendril, eye, toothShape} from './organic.js';
import {addPart, addTaper, addTube, transform, withTransform} from './plates.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, cos, lerp, max, sin, vec3} from '../../../models/maths.js';

//ghoul brute: a tower of living shadow with two mismatched eyes
export function ghoulBrute() {
  const b = new Blob()
    .ell(0, 8.6, -0.3, 2.6, 2.5, 1.9, 0.9)
    .ell(0, 6.4, -0.2, 1.9, 2.3, 1.5, 1)
    .ell(0, 4, -0.2, 1.45, 2, 1.25, 1)
    .ell(-0.25, 11.7, 0.7, 2.15, 1.75, 1.75, 0.8)
    .ell(0.55, 10.2, 1.15, 1.65, 1.35, 1.35, 0.7)
    .ell(-0.85, 12, 1.9, 0.95, 0.9, 0.7, 0.4)
    .two('ell', 2.7, 9.3, -0.2, 1.35, 1.4, 1.3, 0.9)
    .two('cap', [2.9, 9.2, -0.1], [4.6, 6.4, 0.7], 1, 0.7, 0.7)
    .two('cap', [4.6, 6.4, 0.7], [4.9, 3.4, 2], 0.75, 0.5, 0.5)
    .two('ell', 4.9, 2.9, 2.3, 0.62, 0.75, 0.5, 0.4)
    .cap([0, 2.8, -0.2], [0, 0.6, -0.2], 1.2, 1.7, 0.9);
  b.ell(-0.35, 11, 2.55, 1.35, 0.56, 1.2, 0.12, 1, -0.5).ell(0.75, 9.62, 2.5, 1.28, 0.52, 1.1, 0.12, 1, 0.32);
  const inM = (p) => {
    const q = (x, y, c, s, a, h) => {
      const X = p.x - x;
      const Yy = p.y - y;
      return ((X * c + Yy * s) / a) ** 2 + ((-X * s + Yy * c) / h) ** 2 < 1;
    };
    return p.z > 1.3 && (q(-0.35, 11, 0.878, -0.479, 1.42, 0.64) || q(0.75, 9.62, 0.949, 0.315, 1.36, 0.6));
  };
  const g = b.mesh(
    [-6.2, -0.1, -3],
    [6.2, 14.2, 4],
    0.125,
    'body',
    (p, n) => (inM(p) ? '#1a0407' : mixColors('#050609', '#161a26', 0.25 + n.y * 0.4 + n.x * 0.1)),
    0.09
  );
  const eyeAt = [
    [-0.9, 12.05, 0.72],
    [1.55, 10.35, 0.5]
  ];
  addFur(g, 6400, {
    keep: (p) =>
      !inM(p) && !(p.z > 1.4 && eyeAt.some((e) => Math.hypot(p.x - e[0], p.y - e[1]) < e[2] * 0.95)),
    flow: (p, n) =>
      p.y > 10 ? vec3(p.x * 0.5 + 0.1, 0.1 + (p.y - 11) * 0.55, -1) : vec3(p.x * 0.18, -1, 0.1),
    len: (p) => (p.y > 10 ? 0.95 : p.y < 3 ? 1.9 : 1.55),
    wid: (p) => (p.y > 10 ? 0.2 : 0.27),
    lift: 0.46,
    curve: 0.62,
    mat: 'fur',
    col: (p, n) =>
      mixColors('#05060a', random() < 0.14 ? '#47546f' : '#1a2031', max(0, n.y) * 0.6 + random() * 0.5)
  });
  eye(-0.9, 12.05, 2.34, 0.66, vec3(-0.12, 0.04, 1), 0, 0);
  eye(1.55, 10.35, 2.22, 0.44, vec3(0.3, -0.02, 1), 0, 1);
  for (const [x, y, z, r] of [
    [-0.9, 12.05, 2.25, 0.78],
    [1.55, 10.35, 2.12, 0.54]
  ]) {
    const q = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * 2 * PI;
      q.push(vec3(x + cos(a) * r * (1 + 0.09 * sin(i * 3)), y + sin(a) * r * 0.95, z + 0.08 * cos(i * 2)));
    }
    addPart(addTube(q, 0.13, false, 48), 'shadow');
  }
  //two crooked jaws
  const jaw = (cx, cy, rz, half, up, dn, n) =>
    withTransform(transform(cx, cy, 0, 0, 0, rz), () => {
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 2;
        const x = a * half;
        const z = 2.52 - a * a * 0.62;
        toothShape(
          x,
          up * (1 - a * a * 0.6),
          z,
          0.42 * (0.65 + random() * 0.95) * (1 - 0.35 * a * a),
          0.115,
          vec3((random() - 0.5) * 0.25, -1, 0.12)
        );
        if (i < n - 1) {
          const c = a + 1 / n;
          toothShape(
            c * half * 0.96,
            -dn * (1 - c * c * 0.6),
            2.5 - c * c * 0.6,
            0.42 * (0.65 + random() * 0.95) * (1 - 0.35 * c * c),
            0.115,
            vec3((random() - 0.5) * 0.25, 1, 0.12)
          );
        }
      }
    });
  jaw(-0.35, 11, -0.5, 1.22, 0.5, 0.5, 13);
  jaw(0.75, 9.62, 0.32, 1.15, 0.46, 0.46, 14);
  const horn = (p, r) =>
    addPart(
      addTaper(
        p.map((q) => vec3(...q)),
        (t) => r * (1 - t) ** 0.8 * (1 + 0.14 * sin(t * 24)) + 0.01,
        {sides: 9, seg: 38, flat: 0.8}
      ),
      'shadow'
    );
  horn(
    [
      [-1.5, 12.6, 0.5],
      [-2.3, 13.8, 0.4],
      [-2.4, 15.2, 0.2],
      [-1.7, 16.4, 0.1],
      [-0.9, 16.6, 0.2]
    ],
    0.62
  );
  horn(
    [
      [1.3, 12.5, 0.3],
      [2, 13.4, 0.2],
      [2.7, 14.9, 0],
      [3.6, 15.9, 0],
      [4.3, 15.7, 0.2]
    ],
    0.66
  );
  horn(
    [
      [-2.1, 11.6, 0.6],
      [-3.2, 11.9, 0.7],
      [-4.3, 12.8, 0.6],
      [-4.9, 14, 0.5]
    ],
    0.42
  );
  horn(
    [
      [-2, 10.7, 0.7],
      [-3, 10.7, 0.9],
      [-3.7, 11.4, 0.9]
    ],
    0.36
  );
  horn(
    [
      [2, 11.2, 0.4],
      [3.3, 11.4, 0.4],
      [4.4, 12.3, 0.3],
      [4.8, 11.4, 0.3]
    ],
    0.38
  );
  for (let i = 0, n = sculptor.modelDetail < 1 ? 20 : 44; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 4.6 + PI / 2;
    const p = vec3(cos(a) * 1.8 - 0.1, 11.5 + sin(a) * 1.35, -0.3);
    addTendril(
      p,
      vec3(cos(a), sin(a) + 0.25, -0.3 + random() * 0.3),
      2.4 + random() * 3.2,
      0.2 + random() * 0.16,
      'shadow',
      {thorns: 0.6}
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < (sculptor.modelDetail < 1 ? 8 : 24); i++) {
      const t = random();
      const p = vec3(s * lerp(2.4, 4.9, t), lerp(9.8, 4, t), -0.2 + t * 1.4);
      addTendril(
        p,
        vec3(s * (0.8 + random() * 0.5), 0.5 - random() * 0.8, -0.5 + random() * 0.5),
        2 + random() * 3.4,
        0.18 + random() * 0.17,
        'shadow',
        {thorns: 0.65}
      );
    }
  }
  for (let i = 0; i < (sculptor.modelDetail < 1 ? 4 : 10); i++) {
    addTendril(
      vec3((random() - 0.5) * 3, 7 + random() * 3, -1.6),
      vec3((random() - 0.5) * 2, 0.5, -1),
      3 + random() * 2.5,
      0.24
    );
  }
  //roots instead of feet
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * 2 * PI;
    const d = vec3(cos(a), 0, sin(a));
    const p = d
      .clone()
      .multiplyScalar(1)
      .add(vec3(0, 1.5, -0.2));
    const L = 2.4 + random() * 2.4;
    addPart(
      addTaper(
        [
          p,
          p
            .clone()
            .addScaledVector(d, L * 0.35)
            .setY(0.55),
          p
            .clone()
            .addScaledVector(d, L * 0.7)
            .setY(0.12),
          p
            .clone()
            .addScaledVector(d, L)
            .add(vec3(random() - 0.5, 0, random() - 0.5))
            .setY(0.1 + random() * 0.7)
        ],
        (t) => 0.42 * (1 - t) ** 0.8 + 0.01,
        {sides: 7, seg: 18, flat: 0.8}
      ),
      'shadow'
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const k = i - 2;
      const p = vec3(s * (4.9 + k * 0.2), 2.6, 2.4 + 0.1 * k);
      addPart(
        addTaper(
          [
            p,
            vec3(s * (5 + k * 0.42), 1.7, 2.9),
            vec3(s * (5 + k * 0.5), 0.8, 2.8),
            vec3(s * (4.9 + k * 0.46), 0.15, 2.2)
          ],
          (t) => 0.2 * (1 - t) ** 0.7 + 0.01,
          {sides: 7, seg: 16}
        ),
        'claw'
      );
    }
  }
}

//the nightmare bear
import {Blob} from './blob.js';
import {mixColors} from './materials.js';
import {addClaws, addCloth, addFur, addHalo, eye, toothShape} from './organic.js';
import {addBall, addPart, addTaper} from './plates.js';
import {random} from '../textures.js';
import {PI, abs, clamp, cos, sin, vec3} from '../../../models/maths.js';

//nightmare bear: rearing up, jaws wide
export function bear() {
  const b = new Blob()
    .ell(0, 3.5, -0.3, 2.3, 2.2, 2, 0.9)
    .ell(0, 5.5, 0.1, 2.55, 2.4, 2.2, 0.9)
    .ell(0, 7.9, -0.1, 2.7, 2.1, 2, 0.9)
    .ell(0, 9.4, 0.4, 1.75, 1.5, 1.55, 0.8)
    .ell(0, 10.95, 0.95, 1.78, 1.5, 1.5, 0.6)
    .two('ell', 1.15, 10.45, 1.35, 0.85, 0.85, 0.85, 0.5)
    .two('ell', 0.72, 11.55, 2, 0.62, 0.4, 0.5, 0.4)
    .cap([0, 10.75, 2], [0, 10.55, 3.35], 0.88, 0.62, 0.5)
    .ell(0, 10.95, 2.9, 0.55, 0.42, 0.75, 0.35)
    .cap([0, 9.65, 1.5], [0, 8.95, 2.75], 0.82, 0.5, 0.45)
    .two('ell', 1.42, 12.35, 0.35, 0.72, 0.75, 0.34, 0.3)
    .two('ell', 2.5, 8.4, 0.1, 1.25, 1.35, 1.3, 0.8)
    .two('cap', [2.7, 8.3, 0.2], [4.1, 6.5, 1.4], 1.15, 0.92, 0.6)
    .two('cap', [4.1, 6.5, 1.4], [3.5, 7.2, 3.6], 0.9, 0.72, 0.5)
    .two('ell', 3.45, 7.35, 4, 0.85, 0.62, 0.75, 0.4)
    .two('cap', [1.4, 3.2, -0.2], [1.9, 1.9, 0.8], 1.45, 1.05, 0.7)
    .two('cap', [1.9, 1.9, 0.8], [1.8, 0.7, 0.1], 1, 0.75, 0.5)
    .two('ell', 1.85, 0.45, 0.9, 0.85, 0.5, 1.35, 0.4)
    .ell(0, 3.4, -2.3, 0.55, 0.5, 0.5, 0.4);
  b.cap([0, 10.02, 1.8], [0, 9.75, 3.7], 0.55, 0.72, 0.16, 1)
    .two('cap', [0.75, 10.05, 1.75], [0.9, 9.95, 2.5], 0.26, 0.3, 0.14, 1)
    .two('ell', 1.42, 12.42, 0.72, 0.42, 0.48, 0.3, 0.14, 1)
    .two('ell', 0.78, 11.12, 2.3, 0.38, 0.3, 0.32, 0.16, 1);
  const mouth = (p) => p.z > 1.5 && abs(p.x) < 1.08 && p.y > 9.15 && p.y < 10.5;
  const inner = (p, n) =>
    mouth(p) &&
    b.f(p.x, p.y, p.z) > -9 &&
    ((p.y > 9.8 && n.y < -0.15) || (p.y <= 9.95 && n.y > 0.2) || p.z < 2.2);
  const patch = (p) => p.z > 1.6 && Math.hypot((abs(p.x) - 0.85) / 0.72, (p.y - 11.05) / 0.55) < 1;
  const snout = (p) => p.z > 2.2 && p.y > 10.55;
  const shade = (p, n) => clamp(0.24 + n.y * 0.42 + (p.y - 6) * 0.03, 0, 1);
  const g = b.mesh([-5.5, -0.1, -3.4], [5.5, 13.5, 5.2], 0.1, 'body', (p, n) =>
    inner(p, n) ? '#3a080e' : patch(p) ? '#0d0f16' : mixColors('#0a0c12', '#4b566c', shade(p, n))
  );
  const near = (p) => p.z > 1.2 && p.y > 9 && p.y < 12.4;
  const furCol = (p, n) => {
    if (patch(p)) {
      return mixColors('#07080d', '#1a1f2c', random());
    }
    let t = shade(p, n) + (random() - 0.5) * 0.24;
    if (snout(p) && n.y > 0.1) {
      t += 0.3;
    }
    return t < 0.55
      ? mixColors('#0b0d14', '#46526a', t * 1.8)
      : mixColors('#46526a', '#e9eff9', (t - 0.55) * 2.1);
  };
  addFur(g, 21000, {
    keep: (p, n) =>
      !inner(p, n) &&
      !(p.z > 3.1 && abs(p.x) < 0.5 && p.y > 10.6 && p.y < 11.2) &&
      !(p.z > 2 && Math.hypot((abs(p.x) - 0.82) / 0.4, (p.y - 11.1) / 0.34) < 1),
    flow: (p) =>
      near(p)
        ? vec3(p.x * 0.9, (p.y - 10.7) * 0.55, -1.1)
        : p.y > 11.6
          ? vec3(p.x * 0.3, 0.4, -0.9)
          : vec3(p.x * 0.12, -1, -0.05),
    len: (p) => (near(p) ? (p.z > 2.4 ? 0.15 : 0.27) : p.y > 11.7 ? 0.27 : p.y < 0.9 ? 0.25 : 0.58),
    wid: (p) => (near(p) || p.y > 11.7 ? 0.06 : 0.12),
    lift: 0.27,
    curve: 0.3,
    col: (p, n) => {
      if (patch(p)) {
        return mixColors('#090a10', '#1d2230', random());
      }
      let t = shade(p, n) + (random() - 0.5) * 0.24;
      if (snout(p) && n.y > 0.1) {
        t += 0.3;
      }
      if (p.y > 11.7 && n.y > 0.3) {
        t += 0.18;
      }
      return t < 0.55
        ? mixColors('#0b0d14', '#46526a', t * 1.8)
        : mixColors('#46526a', '#e9eff9', (t - 0.55) * 2.1);
    }
  });
  addFur(g, 15000, {
    keep: (p, n) =>
      (near(p) || p.y > 11.6) &&
      !inner(p, n) &&
      !(p.z > 3.3 && abs(p.x) < 0.46 && p.y > 10.7 && p.y < 11.3) &&
      !(p.z > 2 && Math.hypot((abs(p.x) - 0.8) / 0.38, (p.y - 11.1) / 0.33) < 1),
    flow: (p) => (p.y > 11.8 ? vec3(p.x * 0.3, 0.4, -0.9) : vec3(p.x * 0.9, (p.y - 10.7) * 0.55, -1.1)),
    len: (p) => (p.z > 2.6 ? 0.13 : 0.24),
    wid: () => 0.05,
    lift: 0.2,
    curve: 0.25,
    col: furCol
  });
  //brow, eyes, nose, tongue, teeth
  for (const s of [-1, 1]) {
    eye(s * 0.78, 11.1, 2.33, 0.33, vec3(s * 0.2, 0.02, 1), 1, 0);
    //hot cracks tearing back from the corners of the mouth
    for (const [y, l, r] of [
      [10.22, 0.85, 0.055],
      [9.88, 1, 0.07],
      [9.55, 0.7, 0.05]
    ]) {
      const q = [];
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const x = s * (0.85 + t * l * 0.75);
        const yy = y + t * 0.55 + (i % 2 ? 0.06 : -0.05);
        let z = 3.2;
        while (z > -1 && b.f(x, yy, z) > 0.02) {
          z -= 0.05;
        }
        q.push(vec3(x, yy, z + 0.05));
      }
      addPart(
        addTaper(q, (t) => r * (1 - t * 0.8), {sides: 6, seg: 22}),
        'glowred'
      );
    }
    addHalo(vec3(s * 1.05, 9.95, 2.2), 1.7, 0.45);
  }
  addBall(0, 11.02, 3.82, 0.42, 'nose', 1.15, 0.78, 0.7);
  for (const s of [-1, 1]) {
    addBall(s * 0.2, 10.93, 4.05, 0.12, 'dark', 1.1, 0.8, 0.6);
  }
  addPart(
    addTaper(
      [vec3(0, 9.35, 1.7), vec3(0, 9.45, 2.4), vec3(0, 9.42, 2.95), vec3(0, 9.2, 3.3)],
      (t) => 0.46 * sin(PI * (0.25 + 0.62 * t)),
      {sides: 12, flat: 0.45, seg: 18}
    ),
    'tongue'
  );
  for (let i = 0; i < 11; i++) {
    const a = (i / 10 - 0.5) * 2;
    const x = a * 0.66;
    const z = 3.72 - a * a * 1.15;
    const fang = i == 2 || i == 8;
    toothShape(x, 10.22 - a * a * 0.02, z, fang ? 0.78 : 0.34, fang ? 0.15 : 0.1, vec3(0, -1, 0.08));
    if (i < 10) {
      const c = ((i + 0.5) / 10 - 0.5) * 2;
      const f = i == 2 || i == 7;
      toothShape(
        c * 0.52,
        9.3 + c * c * 0.3,
        3.02 - c * c * 1,
        f ? 0.72 : 0.32,
        f ? 0.14 : 0.095,
        vec3(0, 1, 0.12)
      );
    }
  }
  for (const s of [-1, 1]) {
    addClaws(vec3(s * 3.45, 7.45, 4.55), vec3(-s * 0.05, 0.15, 1), vec3(1, 0, 0), 5, 1.25, 0.17);
    addClaws(vec3(s * 1.85, 0.35, 2), vec3(0, 0, 1), vec3(1, 0, 0), 5, 0.7, 0.15);
  }
  //torn red scraps of the dream drifting round it
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 2 * PI + 0.3;
    const r = 4.8 + random() * 1.8;
    const y = 2.5 + random() * 9.5;
    const ph = random() * 6;
    const L = 0.7 + random() * 1.4;
    addCloth(
      (u, v) => {
        const t = a + u * L * 0.55;
        return vec3(
          cos(t) * (r + 0.4 * sin(u * 7 + ph)),
          y +
            u * L * 1.1 * (i % 2 ? 1 : -1) +
            (v - 0.5) * (0.28 + 0.5 * sin(PI * u)) +
            0.25 * sin(u * 9 + ph),
          sin(t) * (r + 0.3 * cos(u * 6)) - 0.2
        );
      },
      'scrap',
      {nu: 30, nv: 5, tear: 0.85, t: ph}
    );
  }
}

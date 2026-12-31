//the support knight
import * as THREE from 'three';
import {addHips, addLimbs, patchOnSurface, visorSlot, weapon} from './armorParts.js';
import {addCloth, addHalo} from './organic.js';
import {
  addPart,
  addPlate,
  addTube,
  curvedSheet,
  plateStyle,
  ringSurface,
  transform,
  withTransform
} from './plates.js';
import {sculptor} from './state.js';
import {HELM_RINGS, addBladeSword, pointOnRing, shellShape, standPose} from './suitParts.js';
import {addBelt, addSwirls, addWhiteLimbs, wrapAround} from './supportParts.js';
import {PI, abs, bellCurve, clamp, cos, lerp, sin, vec3} from '../../../models/maths.js';

export function supportKnight() {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'silver';
  const o = {
    mat: 'wsteel',
    ...standPose(),
    bulk: 1.1,
    fR: [-0.9, 0.42, -0.1],
    fL: [0.85, 0.42, 0.5],
    R: {...standPose().R, hand: [-1.95, 4.35, 1.75], up: [-0.3, 0.3, -0.9], fwd: [0.2, 0.9, 0.35]}
  };
  addHips('wsteel', 4.15, 0.98);
  addLimbs(o);
  const C = [
    [4.62, 0.8, 0.68, 0.03],
    [5, 0.92, 0.82, 0.07],
    [5.5, 1.2, 1.06, 0.12],
    [6, 1.36, 1.16, 0.12],
    [6.5, 1.26, 0.98, 0.04],
    [6.86, 0.86, 0.68, -0.02]
  ];
  const CH = ringSurface(C, {keel: 0.06, kw: 0.3, lo: (t) => -0.2 * bellCurve(t, 0.6)});
  const at = pointOnRing(CH, 4.62, 6.86);
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.3, 0.68, 0.56],
        [5, 0.8, 0.64],
        [6.2, 1.2, 0.76],
        [6.8, 0.6, 0.5],
        [7.3, 0.42, 0.42]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(CH, {mat: 'wsteel', closed: true, nu: 120, nv: 30, t: 0.06, trim: 'lo hi', r: 0.032});
  addSwirls(at, [
    [-0.45, 6, 0.5, 1.2, -1],
    [0.45, 6, 0.5, PI - 1.2, 1],
    [-0.3, 5.35, 0.36, 2.2, -1],
    [0.3, 5.35, 0.36, PI - 2.2, 1],
    [-0.75, 5.6, 0.3, 0.4, -1],
    [0.75, 5.6, 0.3, PI - 0.4, 1]
  ]);
  {
    const q = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      q.push(at(lerp(-0.95, 0.72, t), lerp(6.55, 4.75, t)).add(vec3(0, 0, 0.07)));
    }
    addPart(addTube(q, 0.075, false, 36), 'leather');
    for (const t of [0.35, 0.7]) {
      const p = at(lerp(-0.95, 0.72, t), lerp(6.55, 4.75, t));
      addPart(
        new THREE.TorusGeometry(0.12, 0.03, 6, 4).rotateZ(0.8).translate(p.x, p.y, p.z + 0.15),
        'silver'
      );
    }
  }
  sculptor.currentTag = 'hips';
  addBelt(4.3, 0.98, 0.86);
  addBelt(4.02, 1.08, 0.95, 'leather', 0.12);
  addPart(new THREE.TorusGeometry(0.15, 0.035, 6, 4).rotateZ(PI / 4).translate(0.1, 4.06, 1.02), 'silver');
  for (const s of [-1, 1]) {
    for (const [m, w] of [
      [s * 0.62, 0.46],
      [s * 1.5, 0.5]
    ]) {
      addPlate(
        ringSurface(
          [
            [2.75, 1.3, 1.2],
            [3.5, 1.14, 1.06],
            [4.15, 0.92, 0.84]
          ],
          {a0: m - w, a1: m + w, lo: (t) => -0.24 * bellCurve(t - m, 0.28)}
        ),
        {mat: 'wsteel', nu: 28, nv: 12, t: 0.045, trim: 'lo l rr', r: 0.026}
      );
    }
  }
  addCloth(
    (u, v) => vec3((u - 0.5) * (0.8 + 0.3 * v), 4.1 - v * 3, 0.9 + 0.12 * v + 0.05 * sin(u * 13 + v * 2) * v),
    'gcloth',
    {nu: 26, nv: 22, tear: 0.14}
  );
  addWhiteLimbs(o);
  sculptor.currentTag = 'chest';
  wrapAround(7.05, 0.74, 'wcloth', 5);
  if (!sculptor.currentRig) {
    addCloth(
      (u, v) => {
        const a = (u - 0.5) * 2;
        return vec3(
          a * lerp(1.4, 3.4, v ** 0.85) + 0.6 * v,
          6.85 - v * 6.4 + 0.14 * a * a,
          -1 - 1.1 * sin(v * PI * 0.5) + 0.2 * sin(u * 15 + v * 3) * v
        );
      },
      'gcloth',
      {nu: 70, nv: 36, tear: 0.2}
    );
  }
  weapon([0.55, 6.1, -1.15], [-0.55, -1, 0], [0, 0, 1], () =>
    withTransform(transform(0, -1.4, 0, 0, 0, 0, 0.92), () =>
      addBladeSword({w: 0.42, mat: 'wsteel', guard: 'silver', core: null, gem: null})
    )
  );
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.32, 0.12, 0.05, 0, 0, 1.02), () => {
    const F = HELM_RINGS(
      [
        [-0.36, 0.4, 0.5, 0.1],
        [-0.1, 0.56, 0.64, 0.06],
        [0.32, 0.66, 0.76, 0],
        [0.74, 0.62, 0.74, -0.04],
        [1.12, 0.42, 0.52, -0.08],
        [1.42, 0.18, 0.22, -0.1],
        [1.62, 0.01, 0.01, -0.1]
      ],
      {keel: 0.07, kw: 0.16}
    );
    const B = (T, y, g) => {
      const p = F(T, y, g);
      const q = bellCurve(T, 0.6);
      const w = clamp((0.6 - y) / 0.9, 0, 1);
      p.z += (q * 0.3 + bellCurve(T, 0.18) * 0.12) * w ** 0.8;
      p.y -= q * 0.22 * w;
      return p;
    };
    shellShape(F, -0.36, 1.62, 'wsteel');
    patchOnSurface(
      (t, y) => B(t, y, 0.05),
      -1.35,
      1.35,
      (t) => -0.36 + 0.18 * abs(t) ** 1.3,
      (t) => 0.42 + 0.06 * abs(t),
      {mat: 'wsteel', nu: 84, nv: 18, t: 0.05, trim: 'lo hi l rr', r: 0.028}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.02),
      -1.1,
      1.1,
      (t) => 0.32,
      (t) => 0.7,
      {mat: 'dark', nu: 50, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.07),
      -1.38,
      1.38,
      (t) => 0.58 + 0.12 * abs(t) - 0.14 * bellCurve(t, 0.2),
      (t) => 0.98 - 0.05 * abs(t) + 0.24 * bellCurve(t, 0.24),
      {mat: 'wsteel', nu: 80, nv: 11, t: 0.05, trim: 'lo hi l rr', r: 0.028}
    );
    for (const s of [-1, 1]) {
      const ey = (t) => 0.5 + 0.16 * (t - 0.3);
      patchOnSurface(
        (t, y) => B(s * t, y, 0.05),
        0.14,
        0.72,
        (t) => ey(t) - 0.07 * sin(PI * clamp((t - 0.14) / 0.58, 0, 1)) ** 0.6,
        (t) => ey(t) + 0.08 * sin(PI * clamp((t - 0.14) / 0.58, 0, 1)) ** 0.6,
        {mat: 'wglow', nu: 24, nv: 4, t: 0.005}
      );
      addHalo(B(s * 0.42, 0.5, 0.16), 1.2, 0.6, 1);
      for (let i = 0; i < 4; i++) {
        visorSlot(
          [0, 0.5, 1].map((k) => B(s * (0.16 + i * 0.13), 0.24 - 0.03 * i - k * 0.24, 0.075)),
          'dark',
          0.022
        );
      }
      const sw = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const a = t * 5.5;
        sw.push(F(s * (0.5 + cos(a) * 0.24 * (1 - t * 0.7)), 0.98 + 0.17 * sin(a) * (1 - t * 0.7), 0.02));
      }
      addPart(addTube(sw, 0.017, false, 26), 'gunm');
    }
  });
  sculptor.currentTag = 'handR';
  weapon([-1.98, 4.12, 2.05], [0.06, 0.42, 1], [1, 0, 0.1], () =>
    addBladeSword({w: 0.42, len: 5.6, mat: 'wsteel', guard: 'silver', core: null, gem: null})
  );
  plateStyle.trimMaterial = T0;
}

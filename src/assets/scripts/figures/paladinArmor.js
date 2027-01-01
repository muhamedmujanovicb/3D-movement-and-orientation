//paladin armor, wave 5
import * as THREE from 'three';
import {OUTWARD, addLames, addLimbs, flareShape, patchOnSurface, weapon} from './armorParts.js';
import {addCloth, addHalo} from './organic.js';
import {
  addBall,
  addPart,
  addPlate,
  addTaper,
  curvedSheet,
  plateStyle,
  ringSurface,
  transform,
  withTransform
} from './plates.js';
import {crescentShape} from './props.js';
import {sculptor} from './state.js';
import {
  HELM_RINGS,
  addArms,
  addBladeSword,
  addDecal,
  addHipBox,
  addPack,
  addShowCape,
  addSwordInHand,
  pointOnRing,
  restOptions,
  ringPath,
  shellShape,
  standPose
} from './suitParts.js';
import {PI, abs, bellCurve, clamp, sin, vec3} from '../../../models/maths.js';

//paladin armor: dark chipped plate, crescent brow, winged temples
export function paladinArmor(rest = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'nedge';
  const o = {mat: 'crag', ...standPose(), bulk: 1.26};
  if (rest) {
    restOptions(o);
  }
  const rt = (t, e = 'hips') => {
    sculptor.currentTag = rest ? t : e;
  };
  addHipBox('crag');
  addLimbs(o);
  const jag = (t, k = 1) => k * (0.05 * sin(t * 11 + 1) + 0.04 * sin(t * 23));
  const C = [
    [5.25, 1.12, 1, 0.1],
    [5.6, 1.4, 1.2, 0.14],
    [6.05, 1.56, 1.3, 0.12],
    [6.5, 1.46, 1.06, 0.03],
    [6.9, 0.98, 0.76, -0.02]
  ];
  const CH = ringSurface(C, {keel: 0.09, kw: 0.26, lo: (t) => -0.2 * bellCurve(t, 0.5) + jag(t)});
  const at = pointOnRing(CH, 5.25, 6.9);
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.3, 0.7, 0.56],
        [5, 0.86, 0.7],
        [6.3, 1.35, 0.8],
        [6.9, 0.6, 0.5],
        [7.3, 0.44, 0.44]
      ]),
      {closed: true, t: 0}
    ),
    'suit'
  );
  addPlate(CH, {mat: 'crag', closed: true, nu: 130, nv: 26, t: 0.08, trim: 'lo hi', r: 0.034});
  addDecal(crescentShape(0.52), at, -0.46, 6.1, 0.1, 'cyan', 2.6);
  addHalo(vec3(-0.46, 6.1, 1.6), 2.3, 0.6, 1);
  for (let j = 0; j < 4; j++) {
    sculptor.currentTag = j < 2 ? 'chest' : 'hips';
    const y = 5.28 - j * 0.31;
    addPlate(
      ringSurface(
        [
          [y - 0.42, 1 - 0.05 * j, 0.92 - 0.05 * j],
          [y - 0.1, 0.98 - 0.05 * j, 0.9 - 0.05 * j],
          [y + 0.06, 0.86, 0.8]
        ],
        {lo: (t) => -0.12 * bellCurve(t, 0.35) + jag(t + j, 0.8)}
      ),
      {mat: 'crag', closed: true, nu: 80, nv: 6, t: 0.045, trim: 'lo', r: 0.022}
    );
  }
  sculptor.currentTag = 'hips';
  addPlate(
    ringSurface(
      [
        [3.6, 1.08, 1],
        [3.95, 1.08, 1],
        [4.28, 0.96, 0.9]
      ],
      {lo: (t) => -0.34 * bellCurve(t, 0.3) + jag(t)}
    ),
    {mat: 'crag', closed: true, nu: 70, nv: 7, t: 0.06, trim: 'lo hi', r: 0.03}
  );
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'tasL' : 'tasR');
    for (let j = 0; j < 2; j++) {
      const y = 3.8 - j * 0.55;
      const m = s * (PI / 2 - 0.25);
      addPlate(
        ringSurface(
          [
            [y - 0.85, 1.34 + 0.08 * j, 1.22 + 0.08 * j],
            [y - 0.2, 1.2 + 0.06 * j, 1.1 + 0.06 * j],
            [y + 0.1, 0.98, 0.92]
          ],
          {a0: m - 0.9, a1: m + 0.9, lo: (t) => -0.22 * bellCurve(t - m, 0.4) + jag(t * 1.3 + j, 1.4)}
        ),
        {mat: 'crag', nu: 54, nv: 8, t: 0.055, trim: 'lo l rr', r: 0.028}
      );
    }
  }
  rt('tabF');
  addCloth(
    (u, v) =>
      vec3((u - 0.5) * (1.15 + 0.3 * v), 3.9 - v * 3.15, 1.04 + 0.1 * v + 0.07 * sin(u * 14 + v * 2) * v),
    'wcloth',
    {nu: 32, nv: 24, tear: 0.1}
  );
  rt('tabB');
  addCloth(
    (u, v) => vec3((u - 0.5) * (1.7 + 0.8 * v), 4 - v * 3, -0.9 - 0.3 * v + 0.09 * sin(u * 15) * v),
    'gcloth',
    {nu: 30, nv: 22, tear: 0.2, t: 2}
  );
  addArms(o, (q) => {
    q.pad(() => {
      for (let i = 2; i >= 0; i--) {
        const y = -0.32 - i * 0.36;
        const k = 1.46 * (1 - 0.09 * i);
        addPlate(
          ringSurface(
            [
              [y - 0.5, 0.86 * k, 0.92 * k],
              [y, 0.78 * k, 0.86 * k],
              [y + 0.22, 0.66 * k, 0.74 * k]
            ],
            {
              x: 0.12,
              a0: OUTWARD - 1.7,
              a1: OUTWARD + 1.7,
              lo: (t) => flareShape(t) - 0.16 * bellCurve(t - OUTWARD, 0.4) + jag(t + i, 1.5)
            }
          ),
          {mat: 'crag', nu: 60, nv: 7, t: 0.055, trim: 'lo l rr', r: 0.028}
        );
      }
      addPlate(
        ringSurface(
          [
            [-0.36, 1.24, 1.32],
            [0.1, 1.26, 1.38],
            [0.52, 1.06, 1.18],
            [0.86, 0.68, 0.78],
            [1.02, 0.02, 0.02]
          ],
          {x: 0.2, lo: (t) => 0.4 * (1 - sin(t)) * 0.5 + jag(t, 1.6), keel: 0.05, ka: OUTWARD, kw: 0.3}
        ),
        {mat: 'crag', closed: true, nu: 100, nv: 26, t: 0.07, trim: 'lo', r: 0.04}
      );
      for (const [z, x, l] of [
        [0.55, 0.55, 0.95],
        [0, 0.75, 1.25],
        [-0.55, 0.6, 0.9]
      ]) {
        addPart(
          addTaper(
            [
              vec3(x, 0.5, z),
              vec3(x + 0.35, 0.95 + l * 0.12, z * 1.1),
              vec3(x + 0.42, 1.05 + l * 0.6, z * 1.15)
            ],
            (t) => 0.24 * (1 - t) ** 0.85 + 0.008,
            {sides: 6, seg: 9, flat: 0.55}
          ),
          'crag'
        );
      }
    });
    q.fore(() => {
      addLames('crag', 0.3, 3, 0.66, 0.27, {pt: 0.42, trim: 'lo'});
      for (let i = 0; i < 3; i++) {
        const y = -0.45 - i * 0.28;
        addPart(
          addTaper(
            [vec3(0.34, y, 0), vec3(0.62, y + 0.1, 0), vec3(0.86, y + 0.38, -0.04)],
            (t) => 0.13 * (1 - t) + 0.006,
            {sides: 6, seg: 8, flat: 0.55}
          ),
          'crag'
        );
      }
    });
    q.shin(() => {
      addLames('crag', 0.4, 3, 0.68, 0.27, {mid: 0, pt: 0.34, w: 0.8, trim: 'lo'});
    });
    q.leg(() => addLames('crag', -0.35, 2, 0.66, 0.34, {mid: 0.6, pt: 0.2, w: 0.9, trim: 'lo'}));
  });
  sculptor.currentTag = 'chest';
  for (const [y, k] of [
    [6.78, 1.24],
    [7.02, 1.1]
  ]) {
    ringPath(
      [
        [y - 0.12, 0.9 * k, 0.84 * k],
        [y + 0.16, 0.72 * k, 0.7 * k],
        [y + 0.44, 0.72 * k, 0.72 * k]
      ],
      {lo: (t) => jag(t), hi: (t) => 0.12 * bellCurve(abs(t) - 1.3, 0.5)},
      {mat: 'crag', trim: 'lo hi', r: 0.03}
    );
  }
  addBall(0.45, 7.08, 0.8, 0.06, 'cyan');
  addPack('crag', 'dnavy');
  addShowCape('wcloth', {side: -0.7, w1: 4.9});
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.36, 0.12, rest ? 0 : 0.08, rest ? 0 : -0.1, 0, 1.06), () => {
    const F = HELM_RINGS(
      [
        [-0.44, 0.24, 0.42, 0.2],
        [-0.16, 0.54, 0.68, 0.08],
        [0.26, 0.68, 0.78, 0],
        [0.72, 0.7, 0.8, -0.03],
        [1.1, 0.55, 0.66, -0.05],
        [1.36, 0.28, 0.34, -0.07],
        [1.44, 0.01, 0.01, -0.07]
      ],
      {keel: 0.08, kw: 0.18}
    );
    const B = (T, y, g) => {
      const p = F(T, y, g);
      const q = bellCurve(T, 0.5);
      const w = clamp((0.55 - y) / 0.95, 0, 1);
      p.z += q * 0.24 * w;
      p.y -= q * 0.16 * w;
      return p;
    };
    shellShape(F, -0.44, 1.44, 'crag');
    patchOnSurface(
      (t, y) => B(t, y, 0.04),
      -1.3,
      1.3,
      (t) => -0.42 + 0.24 * abs(t) ** 1.3,
      (t) => 0.42 + 0.04 * abs(t),
      {mat: 'crag', nu: 80, nv: 18, t: 0.06, trim: 'lo hi l rr', r: 0.028}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.02),
      -1.1,
      1.1,
      (t) => 0.3,
      (t) => 0.72,
      {mat: 'dark', nu: 50, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.08),
      -1.4,
      1.4,
      (t) => 0.6 + 0.14 * abs(t) - 0.16 * bellCurve(t, 0.2),
      (t) => 1.16 - 0.1 * abs(t) + 0.2 * bellCurve(t, 0.25),
      {mat: 'crag', nu: 80, nv: 12, t: 0.07, trim: 'lo hi l rr', r: 0.03}
    );
    for (const s of [-1, 1]) {
      const ey = (t) => 0.5 + 0.2 * (t - 0.3);
      patchOnSurface(
        (t, y) => B(s * t, y, 0.06),
        0.14,
        0.78,
        (t) => ey(t) - 0.09 * sin(PI * clamp((t - 0.14) / 0.64, 0, 1)) ** 0.6,
        (t) => ey(t) + 0.1 * sin(PI * clamp((t - 0.14) / 0.64, 0, 1)) ** 0.6,
        {mat: 'cyan', nu: 26, nv: 4, t: 0.005}
      );
      addHalo(B(s * 0.45, 0.52, 0.16), 1.3, 0.7, 1);
      for (const [y, z, l, r] of [
        [0.9, -0.05, 1, 0.17],
        [0.62, -0.28, 0.72, 0.14],
        [0.32, -0.34, 0.55, 0.12],
        [0.05, -0.2, 0.4, 0.1]
      ]) {
        addPart(
          addTaper(
            [
              vec3(s * 0.66, y - 0.14, z),
              vec3(s * 0.98, y + l * 0.16, z - 0.1),
              vec3(s * (1.02 + 0.06 * l), y + l * 0.6, z - 0.18),
              vec3(s * (0.92 + 0.02 * l), y + l, z - 0.2)
            ],
            (t) => r * (1 - t) ** 0.8 + 0.006,
            {seg: 12, flat: 0.55}
          ),
          'crag'
        );
      }
    }
    {
      const g = new THREE.ShapeGeometry(crescentShape(0.23), 10).rotateZ(1.2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const q = F(p.getX(i) / 0.72, p.getY(i) + 1, 0.12);
        p.setXYZ(i, q.x, q.y, q.z + 0.03);
      }
      g.computeVertexNormals();
      addPart(g, 'cyan');
    }
    addPart(
      addTaper(
        [vec3(0, 1.16, 0.52), vec3(0, 1.44, 0.22), vec3(0, 1.56, -0.22), vec3(0, 1.5, -0.72)],
        (t) => 0.13 * sin(PI * clamp(t * 0.86 + 0.1, 0, 1)) ** 0.7 + 0.01,
        {sides: 7, seg: 24, flat: 0.4}
      ),
      'crag'
    );
  });
  //a second greatsword rides on his back
  sculptor.currentTag = 'chest';
  weapon([0.75, 6, -1.98], [0.62, -1, 0], [0, 0, 1], () =>
    withTransform(transform(0, -1.2, 0), () =>
      addBladeSword({w: 0.6, mat: 'crag', guard: 'worn', core: null, gem: null, len: 5.6})
    )
  );
  addSwordInHand(o, rest, () => addBladeSword({w: 0.7, mat: 'dnavy', guard: 'crag', thick: 0.075}));
  plateStyle.trimMaterial = T0;
}

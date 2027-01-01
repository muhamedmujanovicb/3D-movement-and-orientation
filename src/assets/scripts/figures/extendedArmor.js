//extended armor, wave 3
import {OUTWARD, addLames, addLimbs, addRondel, flareShape, patchOnSurface} from './armorParts.js';
import {addCloth, addHalo} from './organic.js';
import {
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
import {PI, abs, bellCurve, sin, vec3} from '../../../models/maths.js';

//extended armor: polished royal blue, overlapping lames, a V of light
export function extendedArmor(rest = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'droyal';
  const o = {mat: 'royal', ...standPose(), bulk: 1.2};
  if (rest) {
    restOptions(o);
  }
  const rt = (t, e = 'hips') => {
    sculptor.currentTag = rest ? t : e;
  };
  addHipBox('royal');
  addLimbs(o);
  const C = [
    [4.98, 0.92, 0.8, 0.08],
    [5.4, 1.24, 1.1, 0.13],
    [5.95, 1.48, 1.24, 0.12],
    [6.45, 1.4, 1.02, 0.04],
    [6.86, 0.92, 0.72, -0.02]
  ];
  const CH = ringSurface(C, {keel: 0.05, kw: 0.3, lo: (t) => -0.12 * bellCurve(t, 0.7)});
  const at = pointOnRing(CH, 4.98, 6.86);
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.3, 0.7, 0.56],
        [5, 0.84, 0.68],
        [6.3, 1.3, 0.8],
        [6.9, 0.6, 0.5],
        [7.3, 0.42, 0.42]
      ]),
      {closed: true, t: 0}
    ),
    'suit'
  );
  addPlate(CH, {mat: 'royal', closed: true, nu: 120, nv: 30, t: 0.07, trim: 'lo hi', r: 0.034});
  addDecal(crescentShape(0.44), at, 0.42, 6.08, 0.09, 'cyan', 0.5);
  addHalo(vec3(0.42, 6.08, 1.5), 2, 0.55, 1);
  //pointed lames down the belly, each row tucked under the last
  for (let j = 0; j < 5; j++) {
    sculptor.currentTag = j < 2 ? 'chest' : 'hips';
    const y = 5.12 - j * 0.235;
    const rx = 0.98 - 0.045 * j;
    const rz = 0.9 - 0.045 * j;
    for (const m of j % 2 ? [-0.5, 0.5] : [0, -1, 1]) {
      addPlate(
        ringSurface(
          [
            [y - 0.3, rx, rz],
            [y - 0.05, rx - 0.05, rz - 0.05],
            [y + 0.06, rx - 0.12, rz - 0.12]
          ],
          {a0: m - 0.62, a1: m + 0.62, lo: (t) => -0.13 * bellCurve(t - m, 0.28)}
        ),
        {mat: 'royal', nu: 24, nv: 5, t: 0.035, trim: 'lo', r: 0.018}
      );
    }
  }
  sculptor.currentTag = 'hips';
  for (const s of [-1, 1]) {
    addPlate(
      ringSurface(
        [
          [3.8, 1, 0.92],
          [4.12, 0.98, 0.9],
          [4.32, 0.88, 0.8]
        ],
        {a0: s * 0.95 - 0.62, a1: s * 0.95 + 0.62, lo: (t) => -0.12 * bellCurve(t - s * 0.95, 0.3)}
      ),
      {mat: 'royal', nu: 30, nv: 6, t: 0.06, trim: 'lo hi l rr', r: 0.028}
    );
  }
  addPlate(
    ringSurface(
      [
        [3.55, 1.02, 0.98],
        [3.95, 1.02, 0.98],
        [4.3, 0.92, 0.88]
      ],
      {a0: -0.42, a1: 0.42, lo: (t) => -0.28 * bellCurve(t, 0.22)}
    ),
    {mat: 'royal', nu: 24, nv: 7, t: 0.07, trim: 'lo hi l rr', r: 0.03}
  );
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'tasL' : 'tasR');
    for (let j = 0; j < 2; j++) {
      const y = 3.95 - j * 0.62;
      const m = s * (PI / 2 - 0.2);
      addPlate(
        ringSurface(
          [
            [y - 0.95, 1.28 + 0.1 * j, 1.18 + 0.1 * j],
            [y - 0.4, 1.12 + 0.08 * j, 1.04 + 0.08 * j],
            [y + 0.05, 0.92 + 0.05 * j, 0.86 + 0.05 * j]
          ],
          {a0: m - 0.95, a1: m + 0.95, lo: (t) => -0.42 * bellCurve(t - m - s * 0.35, 0.4)}
        ),
        {mat: 'royal', nu: 44, nv: 10, t: 0.05, trim: 'lo l rr', r: 0.028}
      );
    }
  }
  rt('tabF');
  addCloth(
    (u, v) =>
      vec3((u - 0.5) * (0.95 + 0.35 * v), 3.95 - v * 3.1, 0.98 + 0.12 * v + 0.06 * sin(u * 13 + v * 2) * v),
    'gcloth',
    {nu: 30, nv: 24, tear: 0.08}
  );
  rt('tabB');
  addCloth(
    (u, v) => vec3((u - 0.5) * (1.5 + 0.7 * v), 4 - v * 3, -0.86 - 0.3 * v + 0.08 * sin(u * 15) * v),
    'gcloth',
    {nu: 30, nv: 22, tear: 0.1, t: 2}
  );
  addArms(o, (q) => {
    q.pad(() => {
      for (let i = 2; i >= 0; i--) {
        const y = -0.3 - i * 0.34;
        const k = 1.34 * (1 - 0.1 * i);
        addPlate(
          ringSurface(
            [
              [y - 0.44, 0.82 * k, 0.88 * k],
              [y, 0.76 * k, 0.84 * k],
              [y + 0.2, 0.66 * k, 0.74 * k]
            ],
            {
              x: 0.1,
              a0: OUTWARD - 1.7,
              a1: OUTWARD + 1.7,
              lo: (t) => flareShape(t) - 0.1 * bellCurve(t - OUTWARD, 0.5)
            }
          ),
          {mat: 'royal', nu: 48, nv: 7, t: 0.05, trim: 'lo l rr', r: 0.03}
        );
      }
      addPlate(
        ringSurface(
          [
            [-0.34, 1.12, 1.2],
            [0.1, 1.16, 1.26],
            [0.5, 1, 1.1],
            [0.82, 0.64, 0.74],
            [0.98, 0.02, 0.02]
          ],
          {x: 0.14, lo: (t) => 0.4 * (1 - sin(t)) * 0.5}
        ),
        {mat: 'royal', closed: true, nu: 90, nv: 26, t: 0.06, trim: 'lo', r: 0.045}
      );
    });
    q.fore(() => {
      addLames('royal', 0.24, 2, 0.58, 0.26, {pt: 0.34, trim: 'lo'});
    });
    q.shin(() => addLames('royal', 0.36, 2, 0.6, 0.27, {mid: 0, pt: 0.3, w: 0.8, trim: 'lo'}));
  });
  sculptor.currentTag = 'chest';
  for (const [y, k] of [
    [6.74, 1.16],
    [6.96, 1.04]
  ]) {
    ringPath(
      [
        [y - 0.1, 0.88 * k, 0.82 * k],
        [y + 0.14, 0.7 * k, 0.68 * k],
        [y + 0.38, 0.66 * k, 0.66 * k]
      ],
      {lo: (t) => -0.1 * bellCurve(t, 0.5)},
      {mat: 'royal', trim: 'lo hi', r: 0.03}
    );
  }
  addPack('royal', 'droyal');
  addShowCape('wcloth');
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.28, 0.12, rest ? 0 : 0.07, 0, 0, 1.06), () => {
    const F = HELM_RINGS(
      [
        [-0.42, 0.4, 0.5, 0.1],
        [-0.12, 0.6, 0.7, 0.05],
        [0.3, 0.7, 0.8, 0],
        [0.74, 0.7, 0.8, -0.03],
        [1.1, 0.56, 0.66, -0.05],
        [1.34, 0.3, 0.36, -0.06],
        [1.42, 0.01, 0.01, -0.06]
      ],
      {keel: 0.05, kw: 0.16}
    );
    shellShape(F, -0.42, 1.42, 'royal', {trim: 'lo', r: 0.03});
    const c = [];
    for (let i = 0; i <= 22; i++) {
      c.push(F(0, 0.62 + (i / 22) * 0.79, 0.02));
    }
    for (let i = 1; i < 10; i++) {
      c.push(F(PI, 1.4 - (i / 9) * 1.2, 0.02));
    }
    addPart(
      addTaper(c, (t) => 0.045, {sides: 7, seg: 50, flat: 0.8}),
      'droyal'
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.02),
      -1.02,
      1.02,
      (t) => 0.2 + 0.24 * abs(t) - 0.03,
      (t) => 0.44 + 0.26 * abs(t) + 0.02,
      {mat: 'dark', nu: 50, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.045),
      -0.93,
      0.93,
      (t) => 0.235 + 0.25 * abs(t),
      (t) => 0.4 + 0.2 * abs(t) + 0.05 * bellCurve(t, 0.2),
      {mat: 'cyan', nu: 50, nv: 3, t: 0.01}
    );
    for (const s of [-1, 1]) {
      const q = F(s * 0.5, 0.48, 0.1);
      addHalo(q, 1.1, 0.6, 1);
      addRondel(s * 0.76, 0.42, -0.02, 0.27, [s, 0, 0.1], 'royal');
      addPart(
        addTaper(
          [vec3(s * 0.74, 0.45, -0.1), vec3(s * 0.98, 0.7, -0.2), vec3(s * 1.02, 1.02, -0.32)],
          (t) => 0.13 * (1 - t) + 0.006,
          {seg: 9, flat: 0.6}
        ),
        'royal'
      );
      addPlate(
        ringSurface(
          [
            [-0.4, 0.62, 0.76, 0.05],
            [0, 0.72, 0.84, 0.04],
            [0.26, 0.73, 0.84, 0.02]
          ],
          {a0: s * 1.05 - 0.62, a1: s * 1.05 + 0.62}
        ),
        {mat: 'royal', nu: 24, nv: 8, t: 0.05, trim: 'lo hi l rr', r: 0.026}
      );
    }
  });
  addSwordInHand(o, rest, () =>
    addBladeSword({w: 0.86, mat: 'droyal', guard: 'royal', core: null, thick: 0.08})
  );
  plateStyle.trimMaterial = T0;
}

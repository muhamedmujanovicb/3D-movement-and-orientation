//power armor, wave 7. its thick limbs are reused by the terminator
import * as THREE from 'three';
import {OUTWARD, addLimbs, patchOnSurface} from './armorParts.js';
import {addCloth, addHalo} from './organic.js';
import {
  addBall,
  addEdge,
  addLathe,
  addPart,
  addPlate,
  addTaper,
  addTube,
  curvedSheet,
  extrude,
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
  addHipBox,
  addShowCape,
  addSwordInHand,
  pointOnRing,
  restOptions,
  shellShape,
  standPose
} from './suitParts.js';
import {PI, abs, bellCurve, clamp, cos, lerp, min, sign, sin, vec3} from '../../../models/maths.js';

//heavy parts: thick smooth casings over black joints
const HEAVY = {
  upperArm:
    (mat) =>
    (m, L = 1.42) => {
      addPart(
        curvedSheet(
          ringSurface([
            [-L - 0.05, 0.3, 0.32],
            [-0.6, 0.36, 0.38],
            [0.25, 0.42, 0.44]
          ]),
          {closed: true, t: 0}
        ),
        'suit'
      );
      for (let i = 0; i < 4; i++) {
        addPart(
          new THREE.TorusGeometry(0.35, 0.05, 6, sculptor.modelDetail < 1 ? 12 : 26)
            .rotateX(PI / 2)
            .translate(0, -0.62 - i * 0.17, 0),
          'suit'
        );
      }
      addPlate(
        ringSurface([
          [-0.86, 0.44, 0.46, 0, 2.6],
          [-0.55, 0.5, 0.53, 0, 2.8],
          [-0.1, 0.5, 0.53, 0, 2.8]
        ]),
        {mat, closed: true, nu: 44, nv: 8, t: 0.05, trim: 'lo'}
      );
    },
  foreArm:
    (mat) =>
    (m, L = 1.4) => {
      addBall(0, 0, 0, 0.4, 'suit');
      addPart(
        curvedSheet(
          ringSurface([
            [-L, 0.24, 0.26],
            [-0.5, 0.34, 0.36],
            [0, 0.36, 0.38]
          ]),
          {closed: true, t: 0}
        ),
        'suit'
      );
      addPlate(
        ringSurface(
          [
            [-L + 0.05, 0.38, 0.42, 0, 2.8],
            [-L + 0.22, 0.48, 0.53, 0, 3],
            [-0.62, 0.6, 0.66, 0, 3.2],
            [-0.28, 0.58, 0.64, 0, 3],
            [-0.12, 0.48, 0.54, 0, 2.8]
          ],
          {hi: (t) => 0.16 * bellCurve(t - OUTWARD, 0.7)}
        ),
        {mat, closed: true, nu: 64, nv: 16, t: 0.07, trim: 'lo hi', r: 0.034}
      );
      withTransform(transform(0.42, 0, -0.05), () => {
        addPart(
          addLathe(
            [
              [0.001, 0.14],
              [0.24, 0.12],
              [0.32, 0.03],
              [0.34, -0.08]
            ],
            24
          ).rotateZ(-PI / 2),
          mat
        );
        addBall(0.12, 0, 0, 0.08, 'gunm');
      });
    },
  thigh: (mat) => () => {
    addPart(
      curvedSheet(
        ringSurface([
          [-1.9, 0.34, 0.36],
          [-0.9, 0.46, 0.5],
          [0.1, 0.54, 0.56]
        ]),
        {closed: true, t: 0}
      ),
      'suit'
    );
    addPlate(
      ringSurface([
        [-1.56, 0.5, 0.55, 0, 2.8],
        [-1.32, 0.62, 0.68, 0, 3],
        [-0.55, 0.7, 0.78, 0, 3.2],
        [-0.12, 0.64, 0.7, 0, 3],
        [0.04, 0.52, 0.58, 0, 2.8]
      ]),
      {mat, closed: true, nu: 64, nv: 16, t: 0.07, trim: 'lo', r: 0.034}
    );
  },
  shin: (mat) => () => {
    addBall(0, 0, 0, 0.42, 'suit');
    addPlate(
      ringSurface(
        [
          [-0.42, 0.48, 0.6, 0.04, 2.8],
          [-0.2, 0.5, 0.7, 0.05, 3],
          [0.18, 0.5, 0.7, 0.05, 3],
          [0.42, 0.42, 0.56, 0.03, 2.8]
        ],
        {a0: -1.5, a1: 1.5, keel: 0.06, kw: 0.3}
      ),
      {mat, nu: 50, nv: 12, t: 0.08, trim: 'lo hi l rr', r: 0.03}
    );
    addPlate(
      ringSurface(
        [
          [-1.84, 0.58, 0.64, 0.02, 2.8],
          [-1.55, 0.54, 0.6, 0, 3],
          [-0.85, 0.64, 0.72, -0.04, 3.2],
          [-0.48, 0.62, 0.7, -0.05, 3.2],
          [-0.32, 0.52, 0.58, -0.04, 2.8]
        ],
        {keel: 0.05, kw: 0.3}
      ),
      {mat, closed: true, nu: 70, nv: 20, t: 0.07, trim: 'lo hi', r: 0.034}
    );
  },
  foot: (mat) => () => {
    const S5 = [
      [-0.7, 0.01, 0.01],
      [-0.68, 0.4, 0.44],
      [-0.4, 0.5, 0.62],
      [0.05, 0.52, 0.66],
      [0.55, 0.54, 0.5],
      [1, 0.5, 0.4],
      [1.3, 0.4, 0.3],
      [1.36, 0.01, 0.01]
    ];
    const c = (k, v) => {
      const q = v * 7;
      const i = min(6, q | 0);
      const t = q - i;
      return lerp(S5[i][k], S5[i + 1][k], i == 0 || i == 6 ? t : t * t * (3 - 2 * t));
    };
    const f = (u, v) => {
      const T = PI * u;
      const e = 0.6;
      return vec3(sign(cos(T)) * abs(cos(T)) ** e * c(1, v), 0.14 + sin(T) ** e * c(2, v), c(0, v));
    };
    addPlate(f, {mat, nu: 36, nv: 40, t: 0});
    for (const v of [0.6, 0.78]) {
      addPart(
        addEdge((u, w) => f(u, v), 'lo', 0.03),
        plateStyle.trimMaterial
      );
    }
    const s = new THREE.Shape();
    [
      [-0.7, 0.42],
      [-0.3, 0.52],
      [0.55, 0.56],
      [1.05, 0.52],
      [1.36, 0.36]
    ].forEach(([z, w], i) => s[i ? 'lineTo' : 'moveTo'](w, z));
    [
      [1.36, 0.36],
      [1.05, 0.52],
      [0.55, 0.56],
      [-0.3, 0.52],
      [-0.7, 0.42]
    ].forEach(([z, w]) => s.lineTo(-w, z));
    addPart(
      extrude(s, 0.13, 0.02)
        .rotateX(PI / 2)
        .translate(0, 0.14, 0),
      'gunm'
    );
  }
};

export const addHeavyLimb = (mat, x = {}) => ({
  ...Object.fromEntries(Object.entries(HEAVY).map(([k, f]) => [k, f(mat)])),
  ...x
});

//power armor: wide rounded casings, battered steel rims, moon marks
export function powerArmor(rest = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'dnavy';
  const o = {mat: 'power', ...standPose(), bulk: 1.2, parts: addHeavyLimb('power'), hw: 0.74, sw: 1.84};
  if (rest) {
    restOptions(o);
  }
  const rt = (t, e = 'hips') => {
    sculptor.currentTag = rest ? t : e;
  };
  addHipBox('power');
  addLimbs(o);
  const C = [
    [5, 1.05, 0.92, 0.08, 2.8],
    [5.3, 1.38, 1.22, 0.14, 3],
    [5.95, 1.64, 1.42, 0.14, 3.1],
    [6.5, 1.56, 1.18, 0.05, 3],
    [6.92, 1.1, 0.86, 0, 2.8]
  ];
  const CH = ringSurface(C, {lo: (t) => -0.1 * bellCurve(t, 0.6)});
  const at = pointOnRing(CH, 5, 6.92);
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.2, 0.78, 0.66],
        [5, 0.92, 0.78],
        [6.3, 1.4, 0.9],
        [7, 0.6, 0.5]
      ]),
      {closed: true, t: 0}
    ),
    'suit'
  );
  addPlate(CH, {mat: 'power', closed: true, nu: 120, nv: 28, t: 0.09, trim: 'lo hi', r: 0.05});
  //a great moon medallion in worn steel, with rays instead of any emblem
  {
    const q = at(0, 6.02);
    withTransform(transform(0, 6.02, q.z + 0.05), () => {
      addPart(new THREE.TorusGeometry(0.5, 0.06, 8, 40), 'worn');
      addPart(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 40).rotateX(PI / 2), 'dnavy');
      addPart(extrude(crescentShape(0.4), 0.05, 0.012).rotateZ(0.7).translate(0, 0, 0.03), 'cyan');
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 2 * PI;
        addPart(
          addTaper(
            [
              vec3(cos(a) * 0.52, sin(a) * 0.52, 0),
              vec3(cos(a) * 0.7, sin(a) * 0.7, 0.03),
              vec3(cos(a) * (0.84 + 0.14 * (i % 2)), sin(a) * (0.84 + 0.14 * (i % 2)), 0)
            ],
            (t) => 0.075 * (1 - t) + 0.006,
            {sides: 5, seg: 6, flat: 0.6}
          ),
          'worn'
        );
      }
    });
    addHalo(vec3(0, 6.02, q.z + 0.4), 1.8, 0.5, 1);
  }
  for (let j = 0; j < 4; j++) {
    sculptor.currentTag = j < 2 ? 'chest' : 'hips';
    const y = 4.96 - j * 0.24;
    addPlate(
      ringSurface([
        [y - 0.13, 0.92, 0.82, 0.03, 2.6],
        [y, 0.98, 0.88, 0.04, 2.6],
        [y + 0.12, 0.92, 0.82, 0.03, 2.6]
      ]),
      {mat: j % 2 ? 'suit' : 'dnavy', closed: true, nu: 50, nv: 6, t: 0}
    );
  }
  sculptor.currentTag = 'hips';
  addPlate(
    ringSurface([
      [3.5, 0.5, 0.72, 0, 2.6],
      [3.8, 1, 0.96, 0, 2.8],
      [4.2, 1.08, 1, 0, 2.8],
      [4.38, 0.98, 0.9, 0, 2.8]
    ]),
    {mat: 'power', closed: true, nu: 72, nv: 12, t: 0.06, trim: 'hi', r: 0.04}
  );
  withTransform(transform(0, 4, 1.04), () => {
    addPart(new THREE.CylinderGeometry(0.36, 0.4, 0.14, 8).rotateX(PI / 2), 'worn');
    addPart(extrude(crescentShape(0.24), 0.05, 0.01).rotateZ(0.7).translate(0, 0, 0.07), 'cyan');
  });
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'tasL' : 'tasR');
    const m = s * (PI / 2 - 0.15);
    addPlate(
      ringSurface(
        [
          [2.75, 1.38, 1.24, 0, 3],
          [3.1, 1.4, 1.26, 0, 3],
          [3.9, 1.22, 1.1, 0, 3],
          [4.1, 1.06, 0.98, 0, 2.8]
        ],
        {a0: m - 0.72, a1: m + 0.72}
      ),
      {mat: 'power', nu: 40, nv: 12, t: 0.08, trim: 'lo hi l rr', r: 0.036}
    );
    addPlate(
      ringSurface(
        [
          [2.8, 1.45, 1.32, 0, 3],
          [3.02, 1.45, 1.32, 0, 3]
        ],
        {a0: m - 0.68, a1: m + 0.68}
      ),
      {mat: 'worn', nu: 30, nv: 3, t: 0.05}
    );
  }
  rt('tabF');
  addCloth(
    (u, v) =>
      vec3((u - 0.5) * (0.8 + 0.2 * v), 3.7 - v * 2.7, 1.06 + 0.08 * v + 0.05 * sin(u * 12 + v * 2) * v),
    'wcloth',
    {nu: 26, nv: 22, tear: 0.06}
  );
  rt('tabB');
  addCloth(
    (u, v) => vec3((u - 0.5) * (1.4 + 0.5 * v), 3.9 - v * 2.8, -0.95 - 0.2 * v + 0.07 * sin(u * 13) * v),
    'gcloth',
    {nu: 26, nv: 20, tear: 0.08, t: 2}
  );
  addArms(o, (q) => {
    q.pad(() => {
      const f = ringSurface(
        [
          [-0.95, 1.3, 1.42, 0, 2.7],
          [-0.55, 1.46, 1.58, 0, 2.7],
          [0.1, 1.44, 1.56, 0, 2.6],
          [0.62, 1.16, 1.28, 0, 2.4],
          [0.98, 0.7, 0.8],
          [1.12, 0.02, 0.02]
        ],
        {x: 0.34, lo: (t) => 0.62 * (1 - sin(t)) * 0.5}
      );
      addPlate(f, {mat: 'power', closed: true, nu: 120, nv: 34, t: 0.1, trim: '', r: 0.05});
      addPart(addEdge(f, 'lo', 0.11, true), 'worn');
      for (let i = 0; i < 16; i++) {
        const p = f((i + 0.5) / 16, 0.09);
        addBall(p.x, p.y, p.z, 0.05, 'gunm');
      }
      //the moon on each shoulder
      const g = new THREE.ShapeGeometry(crescentShape(0.52), 12).rotateZ(q.sd > 0 ? 0.9 : 2.2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const T = OUTWARD - p.getX(i) * 0.62 * q.sd;
        const v = 0.42 + p.getY(i) * 0.2;
        const c = f((T + PI) / (2 * PI), v);
        const n = vec3(sin(T), 0.35, cos(T)).normalize();
        c.addScaledVector(n, 0.045);
        p.setXYZ(i, c.x, c.y, c.z);
      }
      g.computeVertexNormals();
      addPart(g, 'cyan');
    });
    q.fore(() => {
      addPart(new THREE.BoxGeometry(0.05, 0.5, 0.1).translate(0.66, -0.72, 0), 'bglow');
    });
  });
  sculptor.currentTag = 'chest';
  const col = ringSurface(
    [
      [6.72, 1.14, 0.98, 0, 2.6],
      [6.98, 1, 0.94, 0, 2.4],
      [7.34, 1.02, 1, 0, 2.2],
      [7.44, 1.05, 1.03, 0, 2.2]
    ],
    {hi: (t) => -0.26 * bellCurve(t, 0.8) + 0.16 * bellCurve(abs(t) - PI, 1)}
  );
  addPlate(col, {mat: 'power', closed: true, nu: 80, nv: 14, t: 0.09, trim: 'hi', r: 0.05});
  //turbine pack: two upright drums either side of a finned block
  addPlate(
    ringSurface([
      [4.7, 0.01, 0.01, -1.3],
      [4.75, 0.6, 0.34, -1.3, 4],
      [5.4, 0.74, 0.52, -1.36, 4.4],
      [6.7, 0.7, 0.5, -1.34, 4.4],
      [7.02, 0.4, 0.3, -1.24, 4],
      [7.05, 0.01, 0.01, -1.24]
    ]),
    {mat: 'power', closed: true, nu: 60, nv: 24, t: 0}
  );
  for (let i = 0; i < 5; i++) {
    addPart(new THREE.BoxGeometry(0.7, 0.07, 0.12).translate(0, 5.15 + i * 0.17, -1.88), 'gunm');
  }
  addPart(extrude(crescentShape(0.3), 0.05, 0.015).rotateY(PI).translate(0, 6.35, -1.86), 'cyan');
  for (const s of [-1, 1]) {
    sculptor.currentTag = rest ? (s > 0 ? 'podL' : 'podR') : 'chest';
    withTransform(transform(s * 1.12, 5.95, -1.5, 0, 0, s * 0.1), () => {
      addPart(
        addLathe(
          [
            [0.001, 1.2],
            [0.26, 1.16],
            [0.44, 0.95],
            [0.5, 0.6],
            [0.5, -0.55],
            [0.4, -0.86],
            [0.3, -0.92],
            [0.4, -1.16],
            [0.32, -1.16],
            [0.14, -0.9]
          ],
          32
        ),
        'power'
      );
      for (const y of [0.62, -0.5]) {
        addPart(new THREE.TorusGeometry(0.51, 0.05, 8, 32).rotateX(PI / 2).translate(0, y, 0), 'worn');
      }
      addPart(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 20).translate(0, -0.96, 0), 'bglow');
      for (let i = 0; i < 3; i++) {
        addPart(new THREE.BoxGeometry(0.06, 0.5, 0.06).translate((i - 1) * 0.16, 0.05, -0.5), 'bglow');
      }
    });
  }
  addShowCape('wcloth', {w0: 2.1, w1: 5.2, z: -1.5});
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.42, 0.16, rest ? 0 : 0.12, 0, 0, 1.02), () => {
    const F = HELM_RINGS(
      [
        [-0.4, 0.46, 0.56, 0.08],
        [-0.1, 0.66, 0.74, 0.04],
        [0.34, 0.74, 0.82, 0],
        [0.78, 0.72, 0.8, -0.03],
        [1.12, 0.56, 0.64, -0.05],
        [1.34, 0.28, 0.34, -0.06],
        [1.42, 0.01, 0.01, -0.06]
      ],
      {}
    );
    shellShape(F, -0.4, 1.42, 'power', {trim: 'lo', r: 0.04});
    patchOnSurface(
      (t, y) => F(t, y, 0.05),
      -1.25,
      1.25,
      (t) => 0.58 - 0.1 * bellCurve(t, 0.3) + 0.05 * abs(t),
      (t) => 0.84 - 0.02 * abs(t),
      {mat: 'power', nu: 60, nv: 6, t: 0.09, trim: 'lo hi l rr', r: 0.03}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.012),
      -1,
      1,
      (t) => 0.32,
      (t) => 0.62,
      {mat: 'dark', nu: 40, nv: 3, t: 0.01}
    );
    for (const s of [-1, 1]) {
      patchOnSurface(
        (t, y) => F(s * t, y, 0.03),
        0.16,
        0.74,
        (t) => 0.41 + 0.1 * (t - 0.3) - 0.05 * sin(PI * clamp((t - 0.16) / 0.58, 0, 1)) ** 0.6,
        (t) => 0.45 + 0.16 * (t - 0.2) + 0.05 * sin(PI * clamp((t - 0.16) / 0.58, 0, 1)) ** 0.6,
        {mat: 'cyan', nu: 20, nv: 3, t: 0.005}
      );
      addHalo(F(s * 0.45, 0.46, 0.14), 1.2, 0.65, 1);
      withTransform(transform(s * 0.78, 0.38, -0.02, 0, (s * PI) / 2, 0), () => {
        addPart(new THREE.CylinderGeometry(0.24, 0.27, 0.16, 24).rotateX(PI / 2), 'worn');
        addPart(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 16).rotateX(PI / 2), 'gunm');
      });
      //a round filter mask, slotted down its cheeks
      for (let i = 0; i < 3; i++) {
        const a = F(s * (0.24 + i * 0.15), 0.2 - 0.03 * i, 0.17);
        const b = F(s * (0.22 + i * 0.13), -0.2 + 0.02 * i, 0.15);
        addPart(
          addTube(
            [
              a,
              a
                .clone()
                .lerp(b, 0.5)
                .add(vec3(0, 0, 0.02)),
              b
            ],
            0.028,
            false,
            8
          ),
          'dark'
        );
      }
      addPart(
        new THREE.CylinderGeometry(0.13, 0.15, 0.2, 18)
          .rotateX(PI / 2)
          .rotateY(s * 0.5)
          .translate(s * 0.36, -0.2, 0.72),
        'gunm'
      );
    }
    patchOnSurface(
      (t, y) => F(t, y, 0.12),
      -0.78,
      0.78,
      (t) => -0.34 + 0.12 * abs(t),
      (t) => 0.3 - 0.02 * abs(t),
      {mat: 'power', nu: 44, nv: 10, t: 0.07, trim: 'lo hi l rr', r: 0.026}
    );
    {
      const g = new THREE.ShapeGeometry(crescentShape(0.25), 10).rotateZ(1.1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const q = F(p.getX(i) / 0.74, p.getY(i) + 1.02, 0.03);
        p.setXYZ(i, q.x, q.y + 0.01, q.z + 0.01);
      }
      g.computeVertexNormals();
      addPart(g, 'cyan');
    }
  });
  addSwordInHand(o, rest, () =>
    addBladeSword({w: 0.74, mat: 'silver', guard: 'worn', core: 'dnavy', gem: null, thick: 0.07})
  );
  plateStyle.trimMaterial = T0;
}

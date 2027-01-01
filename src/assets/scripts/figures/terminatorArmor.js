//heavy terminator armor, wave 9, with its gun, flamethrower and rockets
import * as THREE from 'three';
import {OUTWARD, addLimbs, patchOnSurface} from './armorParts.js';
import {addHalo} from './organic.js';
import {
  addBall,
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
import {addHeavyLimb} from './powerArmor.js';
import {crescentShape} from './props.js';
import {sculptor} from './state.js';
import {
  HELM_RINGS,
  addArms,
  addDecal,
  addHipBox,
  addShowCape,
  pointOnRing,
  restOptions,
  shellShape,
  standPose
} from './suitParts.js';
import {PI, abs, bellCurve, cos, sin, vec3} from '../../../models/maths.js';

//heavy terminator armor: a walking fortress with a gun for one hand and a flamethrower for the other
//both arm weapons hang down -y from the wrist, muzzle at the far end
function heavyGun(mat = 'tblue') {
  addPart(
    curvedSheet(
      ringSurface([
        [-0.1, 0.4, 0.44, 0, 3],
        [0.25, 0.5, 0.54, 0, 3],
        [0.5, 0.46, 0.5, 0, 3]
      ]),
      {closed: true, t: 0}
    ),
    'gunm'
  );
  addPlate(
    ringSurface([
      [-0.75, 0.56, 0.6, 0, 2.8],
      [-0.5, 0.64, 0.68, 0, 3],
      [0.18, 0.66, 0.7, 0, 3],
      [0.42, 0.54, 0.58, 0, 2.8]
    ]),
    {mat, closed: true, nu: 60, nv: 14, t: 0.07, trim: 'lo hi', r: 0.036}
  );
  for (let i = 0; i < 4; i++) {
    addPart(
      new THREE.TorusGeometry(0.47, 0.06, 8, 30).rotateX(PI / 2).translate(0, -0.86 - i * 0.17, 0),
      i % 2 ? 'gunm' : 'suit'
    );
  }
  addPart(new THREE.CylinderGeometry(0.44, 0.44, 0.8, 28).translate(0, -1.1, 0), 'gunm');
  addPlate(
    ringSurface([
      [-2.55, 0.5, 0.5, 0, 2.2],
      [-2.35, 0.6, 0.6, 0, 2.2],
      [-1.75, 0.62, 0.62, 0, 2.2],
      [-1.5, 0.5, 0.5, 0, 2.2]
    ]),
    {mat, closed: true, nu: 48, nv: 12, t: 0}
  );
  addPart(
    addLathe(
      [
        [0.36, -2.62],
        [0.52, -2.6],
        [0.54, -2.48],
        [0.5, -2.38]
      ],
      32
    ),
    'gunm'
  );
  addPart(
    addLathe(
      [
        [0.36, -2.62],
        [0.33, -2.2],
        [0.3, -1.7],
        [0.001, -1.7]
      ],
      28
    ),
    'dark'
  );
  addPart(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 20).translate(0, -1.74, 0), 'bglow');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * PI;
    addPart(new THREE.BoxGeometry(0.09, 0.5, 0.12).translate(0, -2, 0.62).rotateY(a), 'gunm');
  }
  addPart(new THREE.BoxGeometry(0.3, 0.75, 0.36).translate(0.68, -0.45, 0), 'gunm');
  addPart(new THREE.BoxGeometry(0.05, 0.5, 0.1).translate(0.85, -0.45, 0), 'cyan');
  addHalo(vec3(0, -2.7, 0), 1.1, 0.35, 1);
}

function flamer(mat = 'tblue') {
  addPart(
    curvedSheet(
      ringSurface([
        [-0.1, 0.4, 0.44, 0, 3],
        [0.25, 0.5, 0.54, 0, 3],
        [0.5, 0.46, 0.5, 0, 3]
      ]),
      {closed: true, t: 0}
    ),
    'gunm'
  );
  addPlate(
    ringSurface([
      [-0.7, 0.54, 0.58, 0, 2.8],
      [-0.45, 0.62, 0.66, 0, 3],
      [0.18, 0.66, 0.7, 0, 3],
      [0.42, 0.54, 0.58, 0, 2.8]
    ]),
    {mat, closed: true, nu: 60, nv: 14, t: 0.07, trim: 'lo hi', r: 0.036}
  );
  addPart(new THREE.CylinderGeometry(0.36, 0.42, 1.5, 28).translate(0, -1.35, 0), 'gunm');
  addPart(
    addLathe(
      [
        [0.36, -2],
        [0.5, -2.05],
        [0.52, -2.5],
        [0.44, -2.62],
        [0.34, -2.62]
      ],
      30
    ),
    mat
  );
  addPart(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 26).translate(0, -2.56, 0), 'dark');
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * 2 * PI;
    const r = i < 6 ? 0.21 : 0;
    addPart(
      new THREE.TorusGeometry(0.075, 0.022, 6, 14).rotateX(PI / 2).translate(cos(a) * r, -2.6, sin(a) * r),
      'worn'
    );
  }
  //twin fuel bottles and their hoses
  for (const s of [-1, 1]) {
    addPart(new THREE.CapsuleGeometry(0.17, 0.72, 6, 16).translate(0.5, -1.15, s * 0.24), 'redtip');
    for (const y of [-0.86, -1.44]) {
      addPart(new THREE.TorusGeometry(0.18, 0.03, 6, 20).rotateX(PI / 2).translate(0.5, y, s * 0.24), 'gunm');
    }
    addPart(
      addTube(
        [vec3(0.5, -1.62, s * 0.24), vec3(0.52, -1.9, s * 0.24), vec3(0.4, -2.1, s * 0.12)],
        0.05,
        false,
        12
      ),
      'suit'
    );
  }
  addPart(
    addTaper([vec3(0, -2.5, 0.42), vec3(0, -2.72, 0.38), vec3(0, -2.86, 0.2)], (t) => 0.04, {seg: 8}),
    'worn'
  );
  addBall(0, -2.88, 0.16, 0.05, 'glowred');
}

export function rocket() {
  addPart(
    addLathe(
      [
        [0.001, 1.05],
        [0.05, 0.98],
        [0.14, 0.72],
        [0.19, 0.44],
        [0.2, 0.4]
      ],
      20
    ),
    'redtip'
  );
  addPart(
    addLathe(
      [
        [0.2, 0.4],
        [0.21, 0.36],
        [0.21, -0.62],
        [0.17, -0.72],
        [0.12, -0.72]
      ],
      20
    ),
    'olive'
  );
  for (const y of [0.3, -0.35]) {
    addPart(new THREE.TorusGeometry(0.213, 0.018, 6, 20).rotateX(PI / 2).translate(0, y, 0), 'gunm');
  }
  for (let i = 0; i < 4; i++) {
    addPart(new THREE.BoxGeometry(0.2, 0.34, 0.025).translate(0.27, -0.56, 0).rotateY((i * PI) / 2), 'gunm');
  }
  addPart(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 14).translate(0, -0.76, 0), 'dark');
}

//where the eight rockets sit: [side, row, column]
const ROCKET_SPOTS = [-1, 1].flatMap((s) => [0, 1].flatMap((i) => [0, 1].map((j) => [s, i, j])));
const rocketMatrix = (s) => transform(s * 1.72, 7.75, -1.75, -0.12, 0, -s * 0.55, 1.22);
export function terminatorArmor(rest = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'dtblue';
  const o = {
    mat: 'tblue',
    ...standPose(),
    bulk: 1.34,
    parts: addHeavyLimb('tblue', {
      hand: (m, a, sd) =>
        withTransform(transform(0, 0.06, 0, 0, 0, 0, 0.92), () => (sd < 0 ? heavyGun() : flamer()))
    }),
    hw: 0.84,
    sw: 2.05,
    sy: 6.3,
    fR: [-1.25, 0.42, 0.1],
    fL: [1.3, 0.42, 0.3],
    toe: 0.2,
    R: {
      hand: [-2.75, 4.3, 1],
      pl: 0,
      ps: 0.01,
      up: [-0.15, 0.62, -0.75],
      fwd: [0.2, 0.75, 0.6],
      pole: [-1, -0.1, -0.5]
    },
    L: {
      hand: [2.8, 4.2, 0.95],
      pl: 0,
      ps: 0.01,
      up: [0.15, 0.62, -0.75],
      fwd: [-0.2, 0.75, 0.6],
      pole: [1, -0.1, -0.5]
    }
  };
  if (rest) {
    restOptions(o);
    o.fist = false;
  }
  const rt = (t, e = 'hips') => {
    sculptor.currentTag = rest ? t : e;
  };
  addHipBox('tblue');
  addLimbs(o);
  //torso: a broad wedge of blocks around a small armoured collar
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.2, 0.86, 0.74],
        [5, 1.05, 0.9],
        [6.3, 1.6, 1],
        [7.1, 0.7, 0.6]
      ]),
      {closed: true, t: 0}
    ),
    'suit'
  );
  const CH = ringSurface(
    [
      [5.15, 1.3, 1.12, 0.1, 3],
      [5.45, 1.6, 1.4, 0.16, 3.4],
      [6.1, 1.86, 1.58, 0.16, 3.6],
      [6.62, 1.74, 1.3, 0.06, 3.4],
      [6.95, 1.24, 0.96, 0, 3]
    ],
    {lo: (t) => -0.12 * bellCurve(t, 0.7)}
  );
  const at = pointOnRing(CH, 5.15, 6.95);
  addPlate(CH, {mat: 'tblue', closed: true, nu: 120, nv: 28, t: 0.1, trim: 'lo hi', r: 0.05});
  for (const s of [-1, 1]) {
    addPlate(
      ringSurface(
        [
          [5.75, 1.96, 1.72, 0.14, 3.6],
          [6.05, 2, 1.76, 0.14, 3.6],
          [6.5, 1.88, 1.5, 0.08, 3.4]
        ],
        {a0: s * 0.52 - 0.42, a1: s * 0.52 + 0.42}
      ),
      {mat: 'tblue', nu: 30, nv: 9, t: 0.12, trim: 'lo hi l rr', r: 0.036}
    );
    for (let i = 0; i < 3; i++) {
      const p = at(s * (0.42 + i * 0.2), 5.5);
      addPart(new THREE.BoxGeometry(0.12, 0.26, 0.08).translate(p.x, p.y, p.z + 0.02), 'gunm');
    }
  }
  addDecal(
    crescentShape(0.4),
    (x, y) => {
      const q = at(x, y);
      return vec3(x, y, q.z + 0.2);
    },
    -0.62,
    6.14,
    0.06,
    'cyan',
    0.6
  );
  addHalo(vec3(-0.62, 6.14, 1.95), 1.7, 0.5, 1);
  {
    const p = at(0.62, 6.2);
    addPart(new THREE.BoxGeometry(0.5, 0.09, 0.05).translate(0.62, 6.2, p.z + 0.24), 'cyan');
  }
  for (let j = 0; j < 3; j++) {
    sculptor.currentTag = j < 1 ? 'chest' : 'hips';
    const y = 4.98 - j * 0.27;
    addPlate(
      ringSurface([
        [y - 0.17, 1.06, 0.94, 0.03, 3],
        [y - 0.02, 1.14, 1.02, 0.04, 3],
        [y + 0.13, 1.06, 0.94, 0.03, 3]
      ]),
      {mat: j % 2 ? 'suit' : 'dtblue', closed: true, nu: 50, nv: 6, t: 0}
    );
  }
  sculptor.currentTag = 'hips';
  addPlate(
    ringSurface([
      [3.35, 0.5, 0.78, 0, 2.8],
      [3.7, 1.16, 1.08, 0, 3.2],
      [4.2, 1.28, 1.16, 0, 3.2],
      [4.42, 1.14, 1.04, 0, 3]
    ]),
    {mat: 'tblue', closed: true, nu: 72, nv: 12, t: 0.07, trim: 'hi', r: 0.045}
  );
  {
    const s = new THREE.Shape();
    s.moveTo(-0.42, 0.42);
    s.lineTo(0.42, 0.42);
    s.lineTo(0.34, -0.45);
    s.lineTo(0, -0.72);
    s.lineTo(-0.34, -0.45);
    s.closePath();
    addPart(extrude(s, 0.22, 0.05).translate(0, 3.98, 1), 'tblue');
  }
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'tasL' : 'tasR');
    const m = s * (PI / 2 - 0.12);
    addPlate(
      ringSurface(
        [
          [2.6, 1.6, 1.42, 0, 3.4],
          [2.95, 1.66, 1.48, 0, 3.4],
          [3.85, 1.46, 1.3, 0, 3.4],
          [4.1, 1.24, 1.1, 0, 3]
        ],
        {a0: m - 0.66, a1: m + 0.66}
      ),
      {mat: 'tblue', nu: 40, nv: 12, t: 0.1, trim: 'lo hi l rr', r: 0.04}
    );
    withTransform(transform(s * 1.64, 3.25, 0, 0, (s * PI) / 2, 0), () => {
      addPart(new THREE.BoxGeometry(0.5, 0.34, 0.16), 'dtblue');
      addPart(new THREE.BoxGeometry(0.32, 0.12, 0.05).translate(0, 0.02, 0.1), 'cyan');
    });
  }
  rt('tabF');
  addPart(new THREE.BoxGeometry(0.01, 0.01, 0.01).translate(0, 3.9, 0.9), 'dark');
  rt('tabB');
  addPart(new THREE.BoxGeometry(0.01, 0.01, 0.01).translate(0, 3.9, -0.7), 'dark');
  addArms(o, (q) => {
    q.pad(() => {
      const f = ringSurface(
        [
          [-1.1, 1.4, 1.5, 0, 3],
          [-0.7, 1.6, 1.72, 0, 3],
          [0.15, 1.6, 1.7, 0, 3],
          [0.7, 1.34, 1.44, 0, 2.7],
          [1.04, 0.84, 0.92, 0, 2.4],
          [1.18, 0.02, 0.02]
        ],
        {x: 0.42, lo: (t) => 0.7 * (1 - sin(t)) * 0.5}
      );
      addPlate(f, {mat: 'tblue', closed: true, nu: 110, nv: 32, t: 0.12, trim: 'lo', r: 0.07});
      addPlate(
        ringSurface(
          [
            [-0.95, 1.68, 1.8, 0, 3],
            [-0.62, 1.74, 1.86, 0, 3],
            [-0.2, 1.72, 1.82, 0, 3]
          ],
          {x: 0.42, a0: OUTWARD - 0.95, a1: OUTWARD + 0.95}
        ),
        {mat: 'tblue', nu: 44, nv: 8, t: 0.1, trim: 'lo hi l rr', r: 0.036}
      );
      for (const z of [-0.8, 0.8]) {
        const p = f((OUTWARD + z + PI) / (2 * PI), 0.62);
        addBall(p.x, p.y, p.z, 0.09, 'gunm');
      }
      const g = new THREE.ShapeGeometry(crescentShape(0.5), 12).rotateZ(q.sd > 0 ? 0.9 : 2.2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const T = OUTWARD - p.getX(i) * 0.55 * q.sd;
        const c = f((T + PI) / (2 * PI), 0.56 + p.getY(i) * 0.17);
        c.addScaledVector(vec3(sin(T), 0.5, cos(T)).normalize(), 0.05);
        p.setXYZ(i, c.x, c.y, c.z);
      }
      g.computeVertexNormals();
      addPart(g, 'moon');
    });
    q.fore(() => {
      withTransform(transform(0.6, -0.55, 0), () => addPart(new THREE.BoxGeometry(0.16, 0.6, 0.5), 'dtblue'));
      addPart(new THREE.BoxGeometry(0.05, 0.4, 0.12).translate(0.7, -0.55, 0), 'cyan');
    });
    q.shin(() => {
      addPlate(
        ringSurface(
          [
            [-1.7, 0.72, 0.86, 0.04, 3.2],
            [-1.3, 0.7, 0.84, 0.02, 3.2],
            [-0.9, 0.74, 0.86, 0, 3.2]
          ],
          {a0: -0.8, a1: 0.8}
        ),
        {mat: 'tblue', nu: 30, nv: 8, t: 0.08, trim: 'lo hi l rr', r: 0.034}
      );
    });
  });
  //collar and small deep-set head
  sculptor.currentTag = 'chest';
  addPlate(
    ringSurface(
      [
        [6.8, 1.24, 1.02, 0, 3],
        [7.05, 1.12, 1.04, 0, 2.8],
        [7.5, 1.1, 1.06, -0.04, 2.6],
        [7.62, 1.14, 1.1, -0.04, 2.6]
      ],
      {hi: (t) => -0.42 * bellCurve(t, 0.85) + 0.24 * bellCurve(abs(t) - PI, 1.1)}
    ),
    {mat: 'tblue', closed: true, nu: 80, nv: 14, t: 0.11, trim: 'hi', r: 0.055}
  );
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.4, 0.22, rest ? 0 : 0.06, 0, 0, 1), () => {
    const F = HELM_RINGS(
      [
        [-0.42, 0.5, 0.6, 0.06, 2.6],
        [-0.1, 0.68, 0.78, 0.03, 2.8],
        [0.4, 0.74, 0.84, 0, 2.8],
        [0.82, 0.7, 0.8, -0.03, 2.6],
        [1.12, 0.52, 0.62, -0.05, 2.4],
        [1.28, 0.3, 0.36, -0.06],
        [1.34, 0.01, 0.01, -0.06]
      ],
      {}
    );
    shellShape(F, -0.42, 1.34, 'tblue', {trim: 'lo', r: 0.04});
    addPart(new THREE.BoxGeometry(0.34, 0.18, 0.9).translate(0, 1.24, -0.02), 'dtblue');
    patchOnSurface(
      (t, y) => F(t, y, 0.015),
      -1.12,
      1.12,
      (t) => 0.12,
      (t) => 0.68,
      {mat: 'dark', nu: 50, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.04),
      -0.98,
      0.98,
      (t) => 0.26 + 0.05 * abs(t) - 0.12 * bellCurve(t, 0.16),
      (t) => 0.58 - 0.04 * abs(t),
      {mat: 'cyan', nu: 50, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.09),
      -1.25,
      1.25,
      (t) => 0.6 - 0.04 * abs(t),
      (t) => 0.86 - 0.05 * abs(t),
      {mat: 'tblue', nu: 54, nv: 6, t: 0.09, trim: 'lo hi l rr', r: 0.03}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.1),
      -0.7,
      0.7,
      (t) => -0.38 + 0.1 * abs(t),
      (t) => 0.14 + 0.06 * abs(t),
      {mat: 'dtblue', nu: 40, nv: 9, t: 0.08, trim: 'lo hi l rr', r: 0.028}
    );
    addHalo(F(-0.4, 0.44, 0.15), 1.3, 0.6, 1);
    addHalo(F(0.4, 0.44, 0.15), 1.3, 0.6, 1);
    for (const s of [-1, 1]) {
      withTransform(transform(s * 0.8, 0.36, 0, 0, (s * PI) / 2, 0), () => {
        addPart(new THREE.CylinderGeometry(0.26, 0.3, 0.18, 8).rotateX(PI / 2), 'dtblue');
        addPart(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 16).rotateX(PI / 2), 'gunm');
      });
      addPart(
        new THREE.CylinderGeometry(0.1, 0.12, 0.18, 14)
          .rotateX(PI / 2)
          .rotateY(s * 0.5)
          .translate(s * 0.3, -0.16, 0.84),
        'gunm'
      );
    }
  });
  //power block and the two rocket pads: four tubes each, angled out over the shoulders
  sculptor.currentTag = 'chest';
  addPlate(
    ringSurface([
      [4.6, 0.01, 0.01, -1.45],
      [4.66, 0.9, 0.46, -1.45, 4],
      [5.3, 1.06, 0.62, -1.5, 4.6],
      [6.6, 1.04, 0.6, -1.5, 4.6],
      [7, 0.7, 0.4, -1.42, 4],
      [7.05, 0.01, 0.01, -1.42]
    ]),
    {mat: 'tblue', closed: true, nu: 60, nv: 24, t: 0}
  );
  for (let i = 0; i < 4; i++) {
    addPart(new THREE.BoxGeometry(1.1, 0.08, 0.12).translate(0, 5 + i * 0.18, -2.12), 'gunm');
  }
  addPart(extrude(crescentShape(0.32), 0.05, 0.015).rotateY(PI).translate(0, 6.3, -2.12), 'cyan');
  for (const s of [-1, 1]) {
    sculptor.currentTag = 'chest';
    withTransform(rocketMatrix(s), () => {
      addPart(new THREE.BoxGeometry(1.24, 1.2, 1.24).translate(0, -0.1, 0), 'gunm');
      for (const y of [-0.55, 0.42]) {
        addPart(new THREE.BoxGeometry(1.34, 0.14, 1.34).translate(0, y, 0), 'dtblue');
      }
      for (const [a, b] of [
        [-0.3, -0.3],
        [0.3, -0.3],
        [-0.3, 0.3],
        [0.3, 0.3]
      ]) {
        addPart(new THREE.CylinderGeometry(0.27, 0.27, 1, 20, 1, true).translate(a, 0.4, b), 'olive');
        addPart(new THREE.TorusGeometry(0.27, 0.04, 6, 22).rotateX(PI / 2).translate(a, 0.9, b), 'gunm');
      }
    });
    sculptor.currentTag = rest ? (s > 0 ? 'podL' : 'podR') : 'chest';
    withTransform(transform(s * 0.95, 5.05, -1.85, 0, 0, s * 0.12), () => {
      addPart(
        addLathe(
          [
            [0.001, 0.75],
            [0.24, 0.68],
            [0.34, 0.4],
            [0.34, -0.3],
            [0.26, -0.6],
            [0.36, -0.86],
            [0.28, -0.86],
            [0.12, -0.6]
          ],
          28
        ),
        'tblue'
      );
      addPart(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18).translate(0, -0.66, 0), 'bglow');
    });
  }
  ROCKET_SPOTS.forEach(([s, i, j], n) => {
    sculptor.currentTag = rest ? 'rk' + n : 'chest';
    withTransform(rocketMatrix(s).multiply(transform((i - 0.5) * 0.6, 0.62, (j - 0.5) * 0.6)), rocket);
  });
  addShowCape('wcloth', {w0: 2.3, w1: 4.8, len: 6.9, z: -2});
  plateStyle.trimMaterial = T0;
}

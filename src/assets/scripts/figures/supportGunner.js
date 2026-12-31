//the support gunner and his rifle
import * as THREE from 'three';
import {addHips, addLimbs, addRondel, patchOnSurface, visorSlot, weapon} from './armorParts.js';
import {materials} from './materials.js';
import {addCloth, addHalo} from './organic.js';
import {
  addBall,
  addPart,
  addPlate,
  addTube,
  curvedSheet,
  plateStyle,
  ringSurface,
  sphereShape,
  transform,
  withTransform
} from './plates.js';
import {sculptor} from './state.js';
import {HELM_RINGS, addArms, addBladeSword, pointOnRing, shellShape, standPose} from './suitParts.js';
import {addBelt, addWhiteLimbs, wrapAround} from './supportParts.js';
import {PI, abs, bellCurve, clamp, cos, lerp, sin, vec3} from '../../../models/maths.js';

//support gunner: chipped white armour and a long plasma rifle
function rifleProp() {
  const Z = (g, z) => g.rotateX(PI / 2).translate(0, 0, z);
  const bx = (w, h, d, x, y, z, m) => addPart(new THREE.BoxGeometry(w, h, d).translate(x, y, z), m);
  //stock behind, muzzle along +z, grip at the origin
  bx(0.26, 0.5, 1, 0, 0.2, -1.15, 'gunm');
  bx(0.3, 0.72, 0.16, 0, 0.12, -1.66, 'suit');
  bx(0.3, 0.5, 1.7, 0, 0.28, 0.15, 'gunm');
  bx(0.2, 0.62, 0.24, 0, -0.22, -0.05, 'suit');
  bx(0.22, 0.7, 0.34, 0, -0.25, 0.62, 'gunm');
  bx(0.18, 0.14, 1.9, 0, 0.6, 0.35, 'suit');
  for (let i = 0; i < 8; i++) {
    bx(0.22, 0.05, 0.09, 0, 0.69, -0.45 + i * 0.22, 'gunm');
  }
  addPart(Z(new THREE.CylinderGeometry(0.12, 0.14, 0.55, 16), -0.1).translate(0, 0.86, 0), 'gunm');
  addPart(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14).rotateX(PI / 2).translate(0, 0.86, 0.2), 'bglow');
  for (const s of [-1, 1]) {
    bx(0.04, 0.12, 0.7, s * 0.165, 0.34, 0.2, 'bglow');
  }
  //open plasma chamber held in a white cage
  addPart(Z(new THREE.CylinderGeometry(0.17, 0.17, 1.35, 18), 1.75).translate(0, 0.3, 0), 'bglow');
  addPart(Z(new THREE.CylinderGeometry(0.09, 0.09, 1.36, 12), 1.75).translate(0, 0.3, 0), 'moon');
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4;
    addPart(
      new THREE.BoxGeometry(0.13, 0.07, 1.4).translate(0, 0.24, 0).rotateZ(a).translate(0, 0.3, 1.75),
      'wsteel'
    );
  }
  for (const z of [1.02, 1.75, 2.45]) {
    addPart(new THREE.TorusGeometry(0.25, 0.06, 8, 24).translate(0, 0.3, z), 'wsteel');
  }
  addPart(Z(new THREE.CylinderGeometry(0.12, 0.17, 1, 18), 2.95).translate(0, 0.3, 0), 'wsteel');
  for (let i = 0; i < 4; i++) {
    addPart(new THREE.TorusGeometry(0.15, 0.035, 6, 20).translate(0, 0.3, 3.3 + i * 0.12), 'gunm');
  }
  addPart(Z(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 16, 1, true), 3.5).translate(0, 0.3, 0), 'gunm');
  addHalo(vec3(0, 0.3, 1.75), 1.7, 0.5, 1);
}

export function supportGunner(aim = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'worn';
  const o = {
    mat: 'wsteel',
    ...standPose(),
    bulk: 1.18,
    sw: 1.74,
    fR: [-0.8, 0.42, -0.75],
    fL: [0.95, 0.42, 0.75]
  };
  //rifle at the shoulder in the game, held across the chest in the viewer
  const G0 = aim ? vec3(-0.95, 5.85, 1.35) : vec3(-0.75, 4.55, 1.75);
  const D = aim ? vec3(0.04, 0, 1) : vec3(1, -0.52, 0.42).normalize();
  const at_ = (z) => G0.clone().addScaledVector(D, z);
  const h1 = at_(-0.02).add(vec3(0, -0.12, 0));
  const h2 = at_(1.25).add(vec3(0, 0.02, 0.05));
  Object.assign(o.R, {
    hand: h1.toArray(),
    grip: 1,
    up: aim ? [-0.25, 0.35, -0.9] : [-0.75, 0.55, -0.35],
    fwd: aim ? [0.1, 0.9, 0.3] : [0.45, 0.35, 1],
    pole: [-1, -0.55, -0.2]
  });
  Object.assign(o.L, {
    hand: h2.toArray(),
    grip: 0.8,
    up: aim ? [0.75, -0.35, -0.55] : [0.8, 0.35, -0.5],
    fwd: aim ? [-0.4, 0.3, 1] : [-0.3, 0.5, 1],
    pole: [1, -0.75, 0.1]
  });
  addHips('wsteel', 4.15, 1.02);
  addLimbs(o);
  const C = [
    [4.6, 0.86, 0.74, 0.04],
    [5, 1, 0.9, 0.08],
    [5.5, 1.3, 1.14, 0.12],
    [6, 1.46, 1.22, 0.12],
    [6.5, 1.34, 1.02, 0.04],
    [6.86, 0.9, 0.72, -0.02]
  ];
  const CH = ringSurface(C, {lo: (t) => -0.14 * bellCurve(t, 0.6)});
  const at = pointOnRing(CH, 4.6, 6.86);
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.2, 0.74, 0.62],
        [5, 0.86, 0.7],
        [6.2, 1.28, 0.8],
        [6.8, 0.6, 0.5],
        [7.3, 0.42, 0.42]
      ]),
      {closed: true, t: 0}
    ),
    'suit'
  );
  addPlate(CH, {mat: 'wsteel', closed: true, nu: 110, nv: 28, t: 0.07, trim: 'lo hi', r: 0.032});
  for (const s of [-1, 1]) {
    const q = [];
    for (let i = 0; i <= 8; i++) {
      q.push(at(s * lerp(0.06, 1.05, i / 8), lerp(5.1, 5.85, (i / 8) ** 1.4)).add(vec3(0, 0, 0.02)));
    }
    addPart(addTube(q, 0.02, false, 18), 'dark');
  }
  for (const s of [-1, 1]) {
    const q = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      q.push(at(s * lerp(0.98, 0.62, t), lerp(6.6, 4.7, t)).add(vec3(0, 0, 0.07)));
    }
    addPart(addTube(q, 0.08, false, 30), 'suit');
    for (let i = 0; i < 2; i++) {
      const p = at(s * (0.9 - 0.12 * i), 6.1 - i * 0.55);
      addPart(new THREE.BoxGeometry(0.24, 0.34, 0.16).translate(p.x, p.y, p.z + 0.12), 'suit');
    }
  }
  sculptor.currentTag = 'hips';
  addBelt(4.35, 1.02, 0.9, 'suit');
  addBelt(4.14, 1.06, 0.94, 'suit');
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.42;
    addPart(
      new THREE.BoxGeometry(0.3, 0.36, 0.18).rotateY(a).translate(sin(a) * 1.14, 4.2, cos(a) * 1.02),
      'gunm'
    );
  }
  for (const s of [-1, 1]) {
    const m = s * 1.35;
    addPlate(
      ringSurface(
        [
          [2.7, 1.34, 1.22],
          [3.4, 1.2, 1.1],
          [4, 1, 0.9]
        ],
        {a0: m - 0.62, a1: m + 0.62, lo: (t) => -0.12 * bellCurve(t - m, 0.4)}
      ),
      {mat: 'wsteel', nu: 34, nv: 12, t: 0.05, trim: 'lo l rr', r: 0.026}
    );
    addPart(new THREE.BoxGeometry(0.2, 0.5, 0.36).translate(s * 1.36, 3.1, 0.2), 'suit');
  }
  addCloth(
    (u, v) => vec3((u - 0.5) * (0.95 + 0.25 * v), 4 - v * 3, 0.95 + 0.1 * v + 0.05 * sin(u * 13 + v * 2) * v),
    'wcloth',
    {nu: 26, nv: 22, tear: 0.14}
  );
  addWhiteLimbs(o, 1.08);
  addArms(o, (q) => {
    q.pad(() => {
      for (const z of [-0.5, 0.55]) {
        addRondel(1.12, -0.05, z, 0.19, [1, 0.1, z * 0.4], 'worn');
      }
    });
    if (q.sd > 0) {
      q.pad(() => {
        addPart(sphereShape(0.2, 14, 10).scale(0.7, 1.5, 1).translate(1.2, 0.22, 0), 'bglow');
        addHalo(vec3(1.35, 0.25, 0), 1.2, 0.55, 1);
      });
    }
  });
  sculptor.currentTag = 'chest';
  wrapAround(7, 0.86, 'wcloth', 6);
  if (!sculptor.currentRig) {
    addCloth(
      (u, v) => {
        const a = (u - 0.5) * 2;
        return vec3(
          a * lerp(1.6, 4, v ** 0.85),
          6.8 - v * 6.5 + 0.14 * a * a,
          -1.1 - 1.2 * sin(v * PI * 0.5) + 0.2 * sin(u * 15 + v * 3) * v
        );
      },
      'wcloth',
      {nu: 70, nv: 36, tear: 0.12}
    );
  }
  weapon([-0.5, 6.3, -1.2], [0.35, -1, 0], [0, 0, 1], () =>
    withTransform(transform(0, -1.5, 0, 0, 0, 0, 0.8), () =>
      addBladeSword({w: 0.36, mat: 'gunm', guard: 'gunm', core: null, gem: null})
    )
  );
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.36, 0.14, aim ? 0.04 : 0.14, aim ? 0.12 : -0.1, aim ? 0.1 : 0, 1.04), () => {
    const F = HELM_RINGS(
      [
        [-0.42, 0.42, 0.54, 0.1],
        [-0.12, 0.58, 0.7, 0.06],
        [0.3, 0.7, 0.8, 0.01],
        [0.74, 0.72, 0.82, -0.03],
        [1.1, 0.58, 0.68, -0.05],
        [1.36, 0.3, 0.36, -0.06],
        [1.44, 0.01, 0.01, -0.06]
      ],
      {}
    );
    const B = (T, y, g) => {
      const p = F(T, y, g);
      const q = bellCurve(T, 0.6);
      const w = clamp((0.45 - y) / 0.85, 0, 1);
      p.z += q * 0.14 * w;
      return p;
    };
    shellShape(F, -0.42, 1.44, 'wsteel', {trim: 'lo', r: 0.028});
    patchOnSurface(
      (t, y) => B(t, y, 0.05),
      -1.12,
      1.12,
      (t) => -0.42 + 0.12 * abs(t),
      (t) => 0.36 + 0.1 * abs(t),
      {mat: 'wsteel', nu: 70, nv: 16, t: 0.05, trim: 'lo hi l rr', r: 0.026}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.02),
      -1,
      1,
      (t) => 0.3,
      (t) => 0.66,
      {mat: 'dark', nu: 44, nv: 4, t: 0.01}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.07),
      -1.2,
      1.2,
      (t) => 0.54 + 0.12 * abs(t) - 0.1 * bellCurve(t, 0.25),
      (t) => 0.82 + 0.06 * abs(t),
      {mat: 'wsteel', nu: 64, nv: 8, t: 0.05, trim: 'lo hi l rr', r: 0.026}
    );
    for (const s of [-1, 1]) {
      const ey = (t) => 0.46 + 0.18 * (t - 0.3);
      patchOnSurface(
        (t, y) => B(s * t, y, 0.045),
        0.16,
        0.74,
        (t) => ey(t) - 0.06 * sin(PI * clamp((t - 0.16) / 0.58, 0, 1)) ** 0.6,
        (t) => ey(t) + 0.07 * sin(PI * clamp((t - 0.16) / 0.58, 0, 1)) ** 0.6,
        {mat: 'bglow', nu: 24, nv: 4, t: 0.005}
      );
      addHalo(B(s * 0.44, 0.47, 0.16), 1.2, 0.65, 1);
      for (let i = 0; i < 4; i++) {
        visorSlot(
          [0, 0.5, 1].map((k) => B(s * (0.08 + i * 0.12), 0.2 - k * (0.34 - 0.04 * i), 0.075)),
          'dark',
          0.026
        );
      }
      withTransform(transform(s * 0.72, 0.42, -0.04, 0, (s * PI) / 2, 0), () => {
        addPart(new THREE.CylinderGeometry(0.2, 0.23, 0.14, 20).rotateX(PI / 2), 'worn');
        addPart(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 14).rotateX(PI / 2), 'gunm');
      });
      for (let i = 0; i < 3; i++) {
        const p = F(s * (0.5 + i * 0.3), 1, 0.03);
        addBall(p.x, p.y, p.z, 0.035, 'gunm');
      }
    }
    const c = [];
    for (let i = 0; i <= 16; i++) {
      c.push(F(0, 0.84 + (i / 16) * 0.59, 0.015));
    }
    for (let i = 1; i < 9; i++) {
      c.push(F(PI, 1.42 - (i / 8) * 1.1, 0.015));
    }
    addPart(addTube(c, 0.03, false, 40), 'worn');
  });
  sculptor.currentTag = 'handR';
  withTransform(new THREE.Matrix4().lookAt(D, vec3(0, 0, 0), vec3(0, 1, 0)).setPosition(G0), rifleProp);
  plateStyle.trimMaterial = T0;
}

for (const k in materials) {
  materials[k].name = k;
}

for (const k of ['eyeA', 'eyeB', 'glowred', 'moon', 'bglow', 'cyan', 'wglow']) {
  materials[k].fog = false;
}

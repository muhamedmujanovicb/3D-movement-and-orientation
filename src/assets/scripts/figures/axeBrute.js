//the axe brute
import * as THREE from 'three';
import {addBreastplate, addCape, addHips, addLimbs, patchOnSurface, visorSlot, weapon} from './armorParts.js';
import {addCloth, eye} from './organic.js';
import {
  addBall,
  addPart,
  addPlate,
  addTaper,
  addTube,
  ringSurface,
  transform,
  withTransform
} from './plates.js';
import {sculptor} from './state.js';
import {PI, abs, bellCurve, clamp, cos, sin, smoothStep, vec3} from '../../../models/maths.js';

//axe brute: a wall of plate with a crescent of blood-red steel
export function axeBrute() {
  const o = {
    mat: 'steel',
    bulk: 1.62,
    sw: 2.25,
    sy: 7.95,
    ua: 1.9,
    fa: 1.75,
    hw: 0.92,
    hy: 4.9,
    th: 2.25,
    sh: 2.15,
    tl: 5,
    fR: [-1.6, 0.6, 0.4],
    fL: [1.65, 0.6, 0.1],
    R: {
      hand: [-3.2, 4.35, 1.75],
      pl: 3,
      ps: 1.75,
      grip: 1,
      up: [-0.1, 0.8, -0.7],
      fwd: [-0.15, 0.75, 0.6],
      pole: [-1, -0.2, -0.5]
    },
    L: {hand: [3.75, 4.4, 0.6], pl: 5, ps: 2.6, grip: 1, fwd: [-0.1, 0, 1], pole: [1, 0.1, -0.5]}
  };
  addHips('steel', 5.2, 1.75);
  withTransform(transform(0, 6.15, 0, 0.05, 0, 0, vec3(1.58, 1.2, 1.42)), () =>
    addBreastplate('steel', 1.12, 0.05)
  );
  addLimbs(o);
  sculptor.currentTag = 'hips';
  addPart(
    new THREE.TorusGeometry(1, 0.13, 8, sculptor.modelDetail < 1 ? 20 : 60)
      .rotateX(PI / 2)
      .scale(1.52, 1.6, 1.2)
      .translate(0, 5.12, 0.05),
    'leather'
  );
  {
    const g = new THREE.TorusGeometry(0.26, 0.06, 4, 4)
      .rotateZ(PI / 4)
      .scale(1.15, 0.95, 1)
      .translate(0, 5.12, 1.36);
    addPart(g, 'gold');
    addPart(new THREE.BoxGeometry(0.06, 0.4, 0.08).translate(0.03, 5.12, 1.41), 'gold');
  }
  addCloth(
    (u, v) =>
      vec3((u - 0.5) * (1.35 + 0.35 * v), 5 - v * 3.7, 1.2 + 0.16 * v + 0.09 * sin(u * 13 + v * 2) * v),
    'red',
    {nu: 36, nv: 30, tear: 0.28}
  );
  sculptor.currentTag = 'chest';
  addCape(8.2, 2, 4.3, 7.6, -1.35, 'cloth', {tear: 0.25});
  sculptor.currentTag = 'hips';
  addCape(5, 1.2, 1.7, 3.4, -1, 'red', {nu: 36, tear: 0.3});
  //chain collar and a scrap of fur at the throat
  sculptor.currentTag = 'chest';
  addPlate(
    ringSurface(
      [
        [-0.25, 1.15, 0.95],
        [0.15, 0.86, 0.8],
        [0.5, 0.66, 0.66],
        [0.75, 0.6, 0.62]
      ].map((r) => [r[0] + 8.15, r[1], r[2]])
    ),
    {mat: 'mail', closed: true, nu: 60, t: 0}
  );
  for (let i = 0; i < 5; i++) {
    const q = [];
    for (let j = 0; j <= 40; j++) {
      const a = (j / 40) * 2 * PI;
      const k = 1 - i * 0.08;
      q.push(vec3(sin(a) * k * 1.05, 8.2 + i * 0.12 + 0.02 * sin(j * 2.4), cos(a) * k * 0.95));
    }
    addPart(addTube(q, 0.045, false, 80), 'iron');
  }
  sculptor.currentTag = 'head';
  withTransform(transform(-0.12, 8.55, 0.3, 0.05, -0.25, 0, 1.28), () => {
    const H = ringSurface(
      [
        [-0.1, 0.42, 0.5, 0.1],
        [0.25, 0.52, 0.62, 0.08],
        [0.7, 0.56, 0.62, 0.02],
        [1.05, 0.52, 0.56, -0.03],
        [1.35, 0.38, 0.4, -0.06],
        [1.52, 0.18, 0.2, -0.07],
        [1.56, 0.01, 0.01, -0.07]
      ],
      {}
    );
    const F = (T, y, g = 0) => {
      const p = H((T + PI) / (2 * PI), clamp((y + 0.1) / 1.66, 0, 1));
      const q = bellCurve(T, 0.75);
      const w = clamp((0.85 - y) / 0.95, 0, 1);
      p.z += q * 0.34 * w ** 0.8;
      p.y -= q * 0.16 * w;
      return p.addScaledVector(vec3(sin(T), 0, cos(T)), g);
    };
    addPlate((u, v) => F((u - 0.5) * 2 * PI, -0.1 + v * 1.66), {
      mat: 'steel',
      closed: true,
      nu: 100,
      nv: 40,
      t: 0.05,
      trim: 'lo',
      r: 0.035
    });
    patchOnSurface(
      (t, y) => F(t, y, 0.014),
      -1,
      1,
      (t) => 0.62,
      (t) => 0.86,
      {mat: 'dark', nu: 44, t: 0.01}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.07),
      -1.35,
      1.35,
      (t) => -0.02 + 0.06 * abs(t),
      (t) => 0.63 + 0.05 * bellCurve(t, 0.3) - 0.02 * abs(t),
      {mat: 'steel', nu: 64, nv: 14, t: 0.05, trim: 'lo hi l rr', r: 0.03}
    );
    patchOnSurface(
      (t, y) => F(t, y, 0.07),
      -1.5,
      1.5,
      (t) => 0.84 - 0.05 * bellCurve(t, 0.25),
      (t) => 1.08 + 0.06 * bellCurve(t, 0.4),
      {mat: 'steel', nu: 60, nv: 8, t: 0.05, trim: 'lo hi l rr', r: 0.028}
    );
    for (const s of [-1, 1]) {
      const p = F(s * 0.36, 0.735, -0.03);
      eye(p.x, p.y, p.z, 0.095, vec3(s * 0.3, 0, 1));
      for (let i = 0; i < 5; i++) {
        visorSlot(
          [0, 0.5, 1].map((k) => F(s * (0.16 + i * 0.14), 0.47 - k * 0.17, 0.078)),
          'dark',
          0.026
        );
      }
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const q = F(s * (0.2 + i * 0.17), 0.17 - j * 0.12, 0.075);
          addBall(q.x, q.y, q.z, 0.03, 'dark');
        }
      }
      const q = F(s * 1.42, 0.62, 0.08);
      addPart(
        new THREE.CylinderGeometry(0.13, 0.15, 0.08, 20).rotateZ(PI / 2).translate(q.x, q.y, q.z),
        'edge'
      );
    }
    const c = [];
    for (let i = 0; i <= 14; i++) {
      c.push(F(0, 1 + (i / 14) * 0.5, 0.03));
    }
    for (let i = 1; i < 8; i++) {
      c.push(F(PI, 1.5 - (i / 7) * 0.7, 0.03));
    }
    addPart(addTube(c, 0.075, false, 40), 'steel');
  });
  //the axe rests on his shoulder
  sculptor.currentTag = 'handR';
  weapon([-3, 3.8, 2.1], [0.27, 1, -0.4], [0, 0.35, 1], () => {
    const hf = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      hf.push(vec3(0.05 * sin(t * 7), -3.4 + t * 9.6, 0.04 * sin(t * 5)));
    }
    addPart(
      addTaper(hf, (t) => 0.14 + 0.05 * smoothStep(t, 0.6, 1), {sides: 12, seg: 50}),
      'blood'
    );
    if (sculptor.modelDetail == 1) {
      for (let i = 0; i < 8; i++) {
        addPart(
          new THREE.TorusGeometry(0.155, 0.03, 6, 18).rotateX(PI / 2).translate(0, -0.5 + i * 0.15, 0),
          'leather'
        );
      }
    }
    addPart(
      addTaper([vec3(0, -3.3, 0), vec3(0, -3.7, 0), vec3(0, -4.1, 0)], (t) => 0.17 * (1 - t) + 0.01, {
        seg: 7
      }),
      'steel'
    );
    withTransform(transform(0, 5.2, 0, 0, 0, 0, 1.12), () => {
      const red = new THREE.Shape();
      red.moveTo(0.18, -0.55);
      red.bezierCurveTo(-0.5, -0.5, -0.9, -0.95, -1.2, -1.6);
      red.bezierCurveTo(-1.35, -2.2, -1.3, -2.7, -1.2, -3.1);
      red.bezierCurveTo(-2.4, -2, -2.9, -0.8, -2.75, 0.5);
      red.bezierCurveTo(-2.6, 1.6, -1.9, 2.3, -0.95, 2.7);
      red.bezierCurveTo(-1.35, 2.1, -1.35, 1.6, -1.05, 1.15);
      red.bezierCurveTo(-0.75, 0.8, -0.3, 0.6, 0.18, 0.55);
      red.closePath();
      addPart(
        new THREE.ExtrudeGeometry(red, {
          depth: 0.16,
          bevelSize: 0.08,
          bevelThickness: 0.09,
          bevelSegments: 2,
          curveSegments: 18
        }).translate(0, 0, -0.08),
        'blood'
      );
      const rim = new THREE.Shape();
      rim.moveTo(-1, -3.65);
      rim.bezierCurveTo(-2.9, -2.4, -3.6, -0.9, -3.4, 0.6);
      rim.bezierCurveTo(-3.2, 2.1, -2.1, 3, -0.55, 3.15);
      rim.bezierCurveTo(-1.7, 2.6, -2.5, 1.8, -2.68, 0.5);
      rim.bezierCurveTo(-2.85, -0.8, -2.35, -2, -1, -3.65);
      addPart(
        new THREE.ExtrudeGeometry(rim, {
          depth: 0.05,
          bevelSize: 0.05,
          bevelThickness: 0.07,
          bevelSegments: 1,
          curveSegments: 22
        }).translate(0, 0, -0.025),
        'edge'
      );
      addPart(
        addTaper([vec3(0.15, 0, 0), vec3(0.7, 0.12, 0), vec3(1.25, -0.1, 0)], (t) => 0.26 * (1 - t) + 0.01, {
          seg: 10,
          flat: 0.6
        }),
        'steel'
      );
    });
  });
}

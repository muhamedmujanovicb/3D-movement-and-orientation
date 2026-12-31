//the red blade knight
import * as THREE from 'three';
import {
  addBreastplate,
  addCape,
  addGrip,
  addHips,
  addLimbs,
  addScarf,
  patchOnSurface,
  weapon
} from './armorParts.js';
import {addCloth, addTendril, eye} from './organic.js';
import {addBall, addPart, addPlate, addTaper, ringSurface, transform, withTransform} from './plates.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, bellCurve, clamp, cos, sin, vec3} from '../../../models/maths.js';

//nightmare knight, second form: spiked helm, tattered cloak, blood-red blade
export function redBlade() {
  const o = {
    mat: 'dsteel',
    bulk: 1.3,
    sw: 1.62,
    sy: 6.95,
    ua: 1.65,
    fa: 1.5,
    hw: 0.56,
    hy: 4.5,
    th: 2.1,
    sh: 1.95,
    tl: 4,
    fR: [-1, 0.45, 0.3],
    fL: [0.85, 0.45, -0.05],
    R: {hand: [-2.35, 3.95, 0.75], pl: 5, ps: 1.85, grip: 0.12, claw: 1, fwd: [0.3, 0, 1]},
    L: {
      hand: [1.35, 4.65, 1.55],
      pl: 3,
      ps: 1.45,
      grip: 1,
      up: [0.9, 0.75, -0.5],
      fwd: [-0.45, 0.9, 0.35],
      pole: [1, -0.3, -0.4]
    }
  };
  addHips('dsteel', 4.7);
  addLimbs(o);
  withTransform(transform(0, 5.5, 0, 0.04, 0, 0), () => addBreastplate('dsteel', 1.24, 0.12));
  addScarf(7.55, 0.68, 5);
  addCape(7.4, 1.6, 3.7, 7.2, -0.8, 'cloth', {tear: 0.42, nu: 90});
  addCape(7.2, 1.5, 2.6, 5.6, -1.15, 'cloth', {tear: 0.55, nu: 60, t: 3});
  sculptor.currentTag = 'hips';
  for (const s of [-1, 1]) {
    addCloth(
      (u, v) =>
        vec3(
          s * (0.35 + u * 0.75 + v * 0.25),
          4.6 - v * 3.5,
          0.62 - u * 0.55 + 0.16 * v + 0.08 * sin(u * 16 + v * 3) * v
        ),
      'cloth',
      {nu: 24, nv: 24, tear: 0.45, t: s + 2}
    );
  }
  //living red blade
  sculptor.currentTag = 'handL';
  weapon([1.12, 4.45, 1.75], [0.42, -1, 0.32], [-0.4, 0.1, 1], () => {
    addGrip(1, 0.075, 'iron');
    for (const s of [-1, 1]) {
      addPart(
        addTaper(
          [vec3(0, 0.55, 0), vec3(s * 0.38, 0.6, 0), vec3(s * 0.75, 0.42, 0), vec3(s * 1, 0.62, 0)],
          (t) => 0.13 * (1 - t * 0.85),
          {seg: 16, flat: 0.7}
        ),
        'dsteel'
      );
      addPart(
        addTaper(
          [vec3(s * 0.3, 0.58, 0), vec3(s * 0.45, 0.85, 0), vec3(s * 0.42, 1.12, 0)],
          (t) => 0.08 * (1 - t) + 0.004,
          {seg: 9}
        ),
        'dsteel'
      );
      addPart(
        addTaper(
          [vec3(0, -0.45, 0), vec3(s * 0.16, -0.62, 0), vec3(s * 0.12, -0.85, 0)],
          (t) => 0.07 * (1 - t) + 0.004,
          {seg: 8}
        ),
        'dsteel'
      );
    }
    addBall(0, 0.56, 0.06, 0.13, 'glowred');
    const L = 5;
    const b = new THREE.Shape();
    const e = [];
    for (let i = 0; i <= 15; i++) {
      const t = i / 15;
      const w = 0.34 * (1 - t ** 2.6) + 0.02;
      e.push([w * (i % 2 ? 1.18 : 0.82), 0.65 + t * L]);
    }
    b.moveTo(-e[0][0], e[0][1]);
    for (const [w, y] of e) {
      b.lineTo(-w, y + (random() - 0.5) * 0.1);
    }
    for (const [w, y] of [...e].reverse()) {
      b.lineTo(w, y + (random() - 0.5) * 0.1);
    }
    b.closePath();
    addPart(
      new THREE.ExtrudeGeometry(b, {
        depth: 0.03,
        bevelSize: 0.05,
        bevelThickness: 0.08,
        bevelSegments: 1
      }).translate(0, 0, -0.015),
      'blood'
    );
  });
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.55, 0.2, 0.14, -0.04, 0, 1.12), () => {
    const H = ringSurface(
      [
        [-0.08, 0.36, 0.42, 0.08],
        [0.25, 0.5, 0.58, 0.08],
        [0.65, 0.56, 0.64, 0.02],
        [1.05, 0.5, 0.58, -0.05],
        [1.42, 0.32, 0.36, -0.1],
        [1.72, 0.08, 0.09, -0.12],
        [1.78, 0.01, 0.01, -0.12]
      ],
      {}
    );
    const F = (T, y) => {
      const p = H((T + PI) / (2 * PI), clamp((y + 0.08) / 1.86, 0, 1));
      const q = bellCurve(T, 0.5);
      const w = clamp((1 - y) / 1, 0, 1);
      p.z += q * 0.5 * w ** 0.8 + bellCurve(T, 0.13) * 0.07;
      p.y -= q * 0.42 * w ** 1.4;
      p.x *= 1 - 0.3 * q * w;
      return p;
    };
    addPlate((u, v) => F((u - 0.5) * 2 * PI, -0.08 + v * 1.86), {
      mat: 'dsteel',
      closed: true,
      nu: 110,
      nv: 44,
      t: 0.05,
      trim: 'lo',
      r: 0.03
    });
    //brow plate split by a raised keel, a black gap for the eyes, and a toothed jaw
    patchOnSurface(
      (t, y) => F(t, y).addScaledVector(vec3(sin(t), 0, cos(t)), 0.05),
      -1.25,
      1.25,
      (t) => 0.66 + 0.12 * abs(t) - 0.1 * bellCurve(t, 0.2),
      (t) => 1.15 + 0.25 * bellCurve(t, 0.3),
      {mat: 'dsteel', nu: 60, nv: 10, t: 0.05, trim: 'lo hi l rr', r: 0.026}
    );
    patchOnSurface(
      (t, y) => F(t, y).addScaledVector(vec3(sin(t), 0, cos(t)), 0.012),
      -0.95,
      0.95,
      (t) => 0.2,
      (t) => 0.72 + 0.1 * abs(t),
      {mat: 'dark', nu: 50, nv: 8, t: 0.01}
    );
    for (const s of [-1, 1]) {
      const p = F(s * 0.4, 0.54);
      eye(p.x, p.y, p.z + 0, 0.13, vec3(s * 0.35, -0.05, 1));
      for (let i = 0; i < 4; i++) {
        const t = s * (0.12 + i * 0.17);
        const q = F(t, 0.33).addScaledVector(vec3(sin(t), 0, cos(t)), 0.05);
        addPart(
          addTaper(
            [q, q.clone().add(vec3(0, -0.14, 0.03)), q.clone().add(vec3(0, -0.27, 0))],
            (k) => 0.055 * (1 - k) + 0.004,
            {sides: 6, seg: 6}
          ),
          'edge'
        );
      }
      for (const [a, b, c, r] of [
        [[0.42, 1.05, 0], [1, 1.7, -0.1], [0.95, 2.9, -0.3], 0.2],
        [[0.5, 0.85, 0.05], [1.25, 1.15, 0], [1.6, 2, -0.1], 0.16],
        [[0.25, 1.4, -0.1], [0.5, 2, -0.3], [0.35, 2.7, -0.6], 0.13],
        [[0.5, 0.5, 0.05], [1, 0.45, 0], [1.35, 0.8, -0.1], 0.11]
      ]) {
        addPart(
          addTaper(
            [
              vec3(s * a[0], a[1], a[2]),
              vec3(s * (a[0] * 0.45 + b[0] * 0.55), (a[1] + b[1]) / 2 - 0.05, b[2] * 0.5),
              vec3(s * b[0], b[1], b[2]),
              vec3((s * (b[0] + c[0])) / 2 + s * 0.1, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2),
              vec3(s * c[0], c[1], c[2])
            ],
            (t) => r * (1 - t) ** 0.8 + 0.006,
            {sides: 9, seg: 28}
          ),
          'horn'
        );
      }
    }
  });
  sculptor.currentTag = 'chest';
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1;
    addTendril(
      vec3(s * (0.4 + random() * 1.7), 5.8 + random() * 2, -1),
      vec3(s * (0.7 + random() * 1.1), 0.2 + random() * 1.1, -0.6 - random() * 0.6),
      3.2 + random() * 3.8,
      0.17 + random() * 0.15,
      'shadow',
      {thorns: 0.7, k: 3.2 + random() * 3.4}
    );
  }
}

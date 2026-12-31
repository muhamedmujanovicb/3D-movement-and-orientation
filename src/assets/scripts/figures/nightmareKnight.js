//the nightmare knight
import * as THREE from 'three';
import {
  addBreastplate,
  addCape,
  addHips,
  addLimbs,
  addScarf,
  addSword,
  visorSlot,
  weapon
} from './armorParts.js';
import {addCloth, addTendril, eye} from './organic.js';
import {addPart, addPlate, addTaper, addTube, ringSurface, transform, withTransform} from './plates.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, bellCurve, clamp, lerp, sin, vec3} from '../../../models/maths.js';

//nightmare knight: pale beaked helm, great horns, two planted swords
export function knight() {
  const o = {
    mat: 'steel',
    bulk: 1.2,
    sw: 1.42,
    sy: 6.45,
    ua: 1.5,
    fa: 1.4,
    hw: 0.52,
    hy: 4.15,
    th: 1.95,
    sh: 1.8,
    tl: 3,
    fR: [-0.75, 0.42, 0.15],
    fL: [0.8, 0.42, 0.55],
    R: {hand: [-1.15, 5, 2.15], pl: 2, ps: 1.2, grip: 1, up: [-0.2, 0.35, -1], fwd: [0, 1, 0.2]},
    L: {
      hand: [0.1, 4.95, 1.95],
      pl: 4,
      ps: 1.62,
      grip: 0.75,
      up: [1, 0.25, -0.45],
      fwd: [0.2, 0.5, 1],
      pole: [1, -0.35, 0.3]
    }
  };
  withTransform(transform(0, 0, 0), () => {
    addHips('steel', 4.3);
    addLimbs(o);
    withTransform(transform(0, 5.05, 0, 0.16, 0, 0), () => addBreastplate('steel', 1.14));
    sculptor.currentTag = 'handR';
    weapon([-1.15, 4.55, 2.42], [0, -1, 0.05], [0, 0, 1], () => addSword(4.5, 0.24));
    sculptor.currentTag = 'handL';
    weapon([-0.32, 4.75, 2.35], [0.03, -1, 0.02], [0, 0, 1], () => addSword(4.7, 0.3));
    sculptor.currentTag = 'chest';
    addScarf(7.05, 0.66, 6);
    addCape(6.9, 1.5, 2.6, 6.2, -0.75);
    addCape(4.2, 0.75, 1, 2.6, -0.7, 'cloth', {nu: 30});
    sculptor.currentTag = 'hips';
    addCloth(
      (u, v) => vec3((u - 0.5) * (1.1 + 0.5 * v), 4.2 - v * 2.7, 0.72 + 0.12 * v + 0.07 * sin(u * 15) * v),
      'cloth',
      {nu: 26, nv: 20, tear: 0.4}
    );
    sculptor.currentTag = 'head';
    withTransform(transform(0, 7.05, 0.32, 0.34, 0.05, 0.06, 1.12), () => {
      const H = ringSurface(
        [
          [-0.12, 0.34, 0.44, 0.1, 2],
          [0.2, 0.5, 0.62, 0.1, 2],
          [0.62, 0.58, 0.68, 0.02, 2],
          [1.05, 0.55, 0.62, -0.06, 2],
          [1.42, 0.38, 0.42, -0.12, 2],
          [1.62, 0.14, 0.16, -0.14, 2],
          [1.66, 0.01, 0.01, -0.14, 2]
        ],
        {}
      );
      //the face runs down and forward into a beak
      const beak = (T, y) => {
        const v = clamp((y + 0.12) / 1.78, 0, 1);
        const p = H((T + PI) / (2 * PI), v);
        const q = bellCurve(T, 0.62);
        const k = bellCurve(T, 0.16) * 0.05;
        const w = clamp((1.25 - y) / 1.25, 0, 1);
        p.z += q * (0.55 * w ** 0.9) + k;
        p.y -= q * 0.46 * w ** 1.6;
        p.x *= 1 - 0.35 * q * w;
        return p;
      };
      addPlate((u, v) => beak((u - 0.5) * 2 * PI, -0.12 + v * 1.78), {
        mat: 'psteel',
        closed: true,
        nu: 120,
        nv: 46,
        t: 0.05,
        trim: 'lo',
        r: 0.03
      });
      const ridge = [];
      for (let i = 0; i <= 16; i++) {
        ridge.push(beak(0, -0.05 + (i / 16) * 1.6).add(vec3(0, 0.01, 0.02)));
      }
      for (let i = 1; i < 9; i++) {
        ridge.push(beak(PI, 1.55 - (i / 8) * 1.3).add(vec3(0, 0, -0.02)));
      }
      addPart(addTube(ridge, 0.045, false, 60), 'edge');
      for (const s of [-1, 1]) {
        const E = (t) => beak(t, 0);
        const ey = (t) => 0.58 + 0.34 * (abs(t) - 0.2);
        addPlate(
          (u, v) => {
            const a = lerp(0.2, 0.86, u);
            const w = 0.17 * sin(PI * clamp(u * 0.92 + 0.04, 0, 1)) ** 0.7;
            const p = beak(s * a, ey(a) + lerp(-w, w, v));
            const n = vec3(s * 0.45, 0.05, 0.9).normalize();
            return p.addScaledVector(n, 0.035);
          },
          {mat: 'dark', nu: 24, nv: 6, t: 0.01}
        );
        const a = 0.5;
        const p = beak(s * a, ey(a));
        eye(p.x, p.y, p.z - 0.05, 0.155, vec3(s * 0.5, -0.05, 0.85));
        for (let i = 0; i < 4; i++) {
          const t = 0.24 + i * 0.11;
          const q = [0, 0.33, 0.66, 1].map((k) =>
            beak(s * t, 0.28 - i * 0.015 - k * 0.2).addScaledVector(vec3(s * 0.5, 0, 0.85), 0.022)
          );
          visorSlot(q, 'dark', 0.026);
        }
        //great horns
        addPart(
          addTaper(
            [
              vec3(s * 0.5, 1, -0.05),
              vec3(s * 1.05, 1.15, 0.05),
              vec3(s * 1.7, 1.75, 0.1),
              vec3(s * 1.95, 2.75, 0),
              vec3(s * 1.75, 3.75, -0.15),
              vec3(s * 1.4, 4.35, -0.2)
            ],
            (t) => 0.25 * (1 - t) ** 0.72 * (1 + 0.07 * sin(t * 60)) + 0.008,
            {sides: 9, seg: 40}
          ),
          'horn'
        );
        addPart(
          new THREE.TorusGeometry(0.27, 0.05, 8, 22)
            .rotateY(PI / 2)
            .rotateZ(s * 0.25)
            .translate(s * 0.62, 1.03, -0.04),
          'edge'
        );
      }
      for (let i = 0; i < 13; i++) {
        addTendril(
          vec3((random() - 0.5) * 0.6, 1.3 - random() * 0.9, -0.5),
          vec3((random() - 0.5) * 1.4, 0.7 + random() * 0.4, -1),
          1 + random() * 1.1,
          0.09 + random() * 0.06,
          'shadow',
          {thorns: 0.3}
        );
      }
    });
    sculptor.currentTag = 'chest';
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      addTendril(
        vec3(s * (0.5 + random() * 1.2), 5.6 + random() * 1.6, -0.9),
        vec3(s * (0.6 + random()), 0.35 + random() * 0.7, -0.9),
        2.4 + random() * 2.8,
        0.13 + random() * 0.11,
        'shadow',
        {thorns: 0.45}
      );
    }
  });
}

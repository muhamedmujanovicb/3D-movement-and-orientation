//moon knight's first armor and his sword
import * as THREE from 'three';
import {
  OUTWARD,
  addGrip,
  addHips,
  addLames,
  addLimbs,
  addRondel,
  flareShape,
  patchOnSurface,
  tagJoint,
  weapon
} from './armorParts.js';
import {addBone, addCloth, addHalo, bendPath} from './organic.js';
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
import {crescentShape} from './props.js';
import {sculptor} from './state.js';
import {PI, abs, bellCurve, clamp, cos, lerp, sin, smoothStep, vec3} from '../../../models/maths.js';

//moon knight. rest=true hangs his limbs straight down, ready for the game's skeleton
export function moonKnight(rest = false) {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'nedge';
  const o = {
    mat: 'navy',
    bulk: 1.14,
    sw: 1.66,
    sy: 6.2,
    ua: 1.42,
    fa: 1.4,
    hw: 0.66,
    hy: 4.08,
    th: 1.84,
    sh: 1.76,
    tl: 0,
    fR: [-0.92, 0.42, 0.1],
    fL: [0.95, 0.42, 0.35],
    R: {
      hand: [-1.95, 3.95, 1.35],
      pl: 0,
      ps: 1.3,
      grip: 1,
      up: [-0.55, 0.62, -0.45],
      fwd: [0.35, 0.45, 1],
      pole: [-1, -0.2, -0.6]
    },
    L: {hand: [2.35, 3.55, 0.45], pl: 0, ps: 1.3, grip: 0.55, fwd: [-0.25, 0, 1], pole: [1, 0, -0.5]}
  };
  //straight down, with every joint where the game's skeleton has it
  if (rest) {
    Object.assign(o, {
      sw: 1.78,
      sy: 6.12,
      ua: 1.32,
      fa: 1.42,
      hw: 0.68,
      hy: 4.05,
      th: 1.78,
      sh: 1.72,
      fist: true,
      fR: [-0.68, 0.55, 0],
      fL: [0.68, 0.55, 0],
      R: {...o.R, hand: [-1.78, 3.38, 0], up: [0, 1, 0], fwd: [0, 0, 1]},
      L: {...o.L, hand: [1.78, 3.38, 0], up: [0, 1, 0], fwd: [0, 0, 1]}
    });
  }
  const rt = (t, e = 'hips') => {
    sculptor.currentTag = rest ? t : e;
  };
  addHips('navy', 4.15, 0.96);
  addPlainLimbs(o);
  //cuirass: one smooth deep plate that runs to a point
  const CH = ringSurface(
    [
      [4.55, 0.74, 0.62, 0.02],
      [4.95, 0.86, 0.76, 0.06],
      [5.45, 1.16, 1.02, 0.12],
      [6, 1.36, 1.16, 0.12],
      [6.5, 1.28, 0.98, 0.04],
      [6.86, 0.86, 0.68, -0.02]
    ],
    {keel: 0.075, kw: 0.32, lo: (t) => -0.3 * bellCurve(t, 0.6)}
  );
  const at = (x, y) => {
    const v = clamp((y - 4.55) / 2.31, 0, 1);
    let a = -1.4;
    let b = 1.4;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (CH((m + PI) / (2 * PI), v).x < x) {
        a = m;
      } else {
        b = m;
      }
    }
    return CH(((a + b) / 2 + PI) / (2 * PI), v);
  };
  sculptor.currentTag = 'chest';
  addPart(
    curvedSheet(
      ringSurface([
        [4.3, 0.66, 0.54],
        [5, 0.78, 0.62],
        [6.2, 1.2, 0.75],
        [6.8, 0.6, 0.5],
        [7.3, 0.42, 0.42]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(CH, {mat: 'navy', closed: true, nu: 130, nv: 34, t: 0.07, trim: 'lo hi', r: 0.036});
  {
    const g = new THREE.ShapeGeometry(crescentShape(0.43), 10);
    const p = g.attributes.position;
    for (const d of [0.03]) {
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) - 0.5;
        const y = p.getY(i) + 6;
        p.setXYZ(i, x, y, at(x, y).z + 0.075 + d);
      }
    }
    g.computeVertexNormals();
    addPart(g, 'moon');
    addHalo(vec3(-0.5, 6, 1.45), 1.9, 0.55, 1);
  }
  for (const s of [-1, 1]) {
    addRondel(s * 1.42, 6.42, 0.86, 0.36, [s * 0.35, 0.12, 1], 'navy');
    const q = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      q.push(at(s * (0.95 - 0.62 * t), 5.1 + 0.34 * t * t - 0.1).add(vec3(0, 0, 0.02)));
    }
    addPart(addTube(q, 0.02, false, 18), 'dark');
  }
  for (const [y, k] of [
    [6.78, 1.1],
    [6.98, 1]
  ]) {
    addPlate(
      ringSurface(
        [
          [y - 0.1, 0.86 * k, 0.8 * k],
          [y + 0.12, 0.68 * k, 0.66 * k],
          [y + 0.34, 0.62 * k, 0.62 * k]
        ],
        {lo: (t) => -0.12 * bellCurve(t, 0.5), hi: (t) => 0.05 * bellCurve(t, 0.6)}
      ),
      {mat: 'navy', closed: true, nu: 72, nv: 8, t: 0.05, trim: 'lo hi', r: 0.03}
    );
  }
  //belly lames, belt, faulds and hanging tassets
  sculptor.currentTag = 'hips';
  for (let i = 0; i < 3; i++) {
    addPlate(
      ringSurface(
        [
          [4.5 - i * 0.24, 0.78 + 0.05 * i, 0.68 + 0.05 * i],
          [4.72 - i * 0.24, 0.74 + 0.03 * i, 0.64 + 0.03 * i]
        ],
        {lo: (t) => -0.1 * bellCurve(t, 0.4)}
      ),
      {mat: 'navy', closed: true, nu: 64, nv: 4, t: 0.04, trim: 'lo', r: 0.022}
    );
  }
  addPart(
    new THREE.TorusGeometry(0.9, 0.1, 8, sculptor.modelDetail < 1 ? 20 : 56)
      .rotateX(PI / 2)
      .scale(1.02, 1.5, 0.9)
      .translate(0, 4.12, 0.02),
    'leather'
  );
  addPart(extrude(crescentShape(0.24), 0.07, 0.02).translate(0, 4.12, 0.84), 'silver');
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      rt(s > 0 ? 'tasL' : 'tasR');
      const y = 3.95 - j * 0.42;
      addPlate(
        ringSurface(
          [
            [y - 0.5, 0.98 + 0.07 * j, 0.92 + 0.07 * j],
            [y + 0.05, 0.88 + 0.06 * j, 0.84 + 0.06 * j]
          ],
          {
            a0: (s * PI) / 2 - 0.98,
            a1: (s * PI) / 2 + 0.98,
            lo: (t) => -0.16 * bellCurve(t - (s * PI) / 2, 0.45)
          }
        ),
        {mat: 'navy', nu: 40, nv: 6, t: 0.045, trim: 'lo l rr', r: 0.026}
      );
    }
  }
  rt('tabF');
  addCloth(
    (u, v) => vec3((u - 0.5) * (1 + 0.75 * v), 4 - v * 3, 0.86 + 0.2 * v + 0.09 * sin(u * 15 + v * 2) * v),
    'bcloth',
    {nu: 34, nv: 26, tear: 0.26}
  );
  rt('tabB');
  addCloth(
    (u, v) => vec3((u - 0.5) * (2 + 1.3 * v), 4 - v * 3.2, -0.72 - 0.45 * v + 0.13 * sin(u * 19 + v * 2) * v),
    'bcloth',
    {nu: 46, nv: 26, tear: 0.3, t: 2}
  );
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'tasL' : 'tasR');
    addCloth(
      (u, v) =>
        vec3(
          s * (0.92 + 0.3 * v + 0.05 * sin(u * 14) * v),
          4 - v * 2.8,
          lerp(-0.75, 0.75, u) * (1 + 0.35 * v)
        ),
      'bcloth',
      {nu: 28, nv: 24, tear: 0.32, t: 4 + s}
    );
  }
  sculptor.currentTag = 'hips';
  //moon pack: a slim hull with two small burners, and a broken ring of moonlight floating behind it
  sculptor.currentTag = 'chest';
  addPlate(
    ringSurface([
      [4.95, 0.01, 0.01, -1.2],
      [5, 0.34, 0.2, -1.2, 3],
      [5.5, 0.62, 0.4, -1.22, 3.4],
      [6.4, 0.68, 0.44, -1.2, 3.4],
      [6.75, 0.4, 0.26, -1.12, 3],
      [6.8, 0.01, 0.01, -1.12]
    ]),
    {mat: 'dnavy', closed: true, nu: 64, nv: 22, t: 0}
  );
  addPart(extrude(crescentShape(0.36), 0.05, 0.015).rotateY(PI).translate(0, 5.98, -1.66), 'moon');
  for (const s of [-1, 1]) {
    rt(s > 0 ? 'podL' : 'podR', 'chest');
    addPart(
      addLathe(
        [
          [0.001, 0.95],
          [0.16, 0.86],
          [0.26, 0.5],
          [0.27, -0.3],
          [0.2, -0.62],
          [0.27, -0.86],
          [0.2, -0.86],
          [0.1, -0.6]
        ],
        28
      )
        .rotateZ(s * 0.12)
        .translate(s * 0.78, 5.75, -1.38),
      'navy'
    );
    for (const y of [0.45, -0.3]) {
      addPart(
        new THREE.TorusGeometry(0.275, 0.028, 6, 28)
          .rotateX(PI / 2)
          .translate(0, y, 0)
          .rotateZ(s * 0.12)
          .translate(s * 0.78, 5.75, -1.38),
        'nedge'
      );
    }
    addPart(
      new THREE.CylinderGeometry(0.15, 0.15, 0.03, 18)
        .translate(0, -0.68, 0)
        .rotateZ(s * 0.12)
        .translate(s * 0.78, 5.75, -1.38),
      'bglow'
    );
  }
  sculptor.currentTag = sculptor.currentRig ? 'ring' : null;
  if (sculptor.currentRig) {
    tagJoint('ring', 'chest', vec3(0, 6, -1.9), vec3(0, 8, -1.9));
  }
  for (const [a, b, R, w] of [
    [1.2, 3.05, 3.55, 0.16],
    [-0.95, 0.62, 3.65, 0.13]
  ]) {
    const q = [];
    for (let i = 0; i <= 30; i++) {
      const t = lerp(a, b, i / 30);
      q.push(vec3(cos(t + 0.45) * R, 6 + sin(t + 0.45) * R, -1.95));
    }
    addPart(
      addTaper(q, (t) => w * sin(PI * clamp(t * 0.98 + 0.01, 0, 1)) ** 0.8 + 0.004, {
        sides: 8,
        seg: 60,
        flat: 0.35
      }),
      'moon'
    );
  }
  //helm: round skull, a visor drawn to a beak, a wide slit of blue light, hinge disks with a small fin
  sculptor.currentTag = 'head';
  withTransform(transform(0, 7.28, 0.12, rest ? 0 : 0.06, rest ? 0 : -0.16, 0, 1.04), () => {
    const H = ringSurface(
      [
        [-0.32, 0.5, 0.56, 0.06],
        [-0.1, 0.6, 0.66, 0.05],
        [0.3, 0.68, 0.78, 0],
        [0.72, 0.68, 0.8, -0.03],
        [1.08, 0.54, 0.64, -0.05],
        [1.32, 0.28, 0.34, -0.06],
        [1.4, 0.01, 0.01, -0.06]
      ],
      {}
    );
    const F = (T, y, g = 0) => {
      const p = H((T + PI) / (2 * PI), clamp((y + 0.32) / 1.72, 0, 1));
      return p.addScaledVector(vec3(sin(T), 0, cos(T)), g);
    };
    addPlate((u, v) => F((u - 0.5) * 2 * PI, -0.32 + v * 1.72), {
      mat: 'navy',
      closed: true,
      nu: 96,
      nv: 36,
      t: 0.05
    });
    const crest = [];
    for (let i = 0; i <= 20; i++) {
      const a = lerp(0.35, PI - 0.55, i / 20);
      crest.push(vec3(0, 0.42 + sin(a) * 1, -0.05 + cos(a) * 0.83));
    }
    addPart(
      addTaper(crest, (t) => 0.05 + 0.035 * sin(PI * t), {sides: 7, seg: 40, flat: 0.7}),
      'nedge'
    );
    //visor: lower half juts to a point, upper lip hangs over the slit
    const B = (T, y, g) => {
      const p = F(T, y, g);
      const q = bellCurve(T, 0.75);
      const w = 1 - smoothStep(y, 0.28, 0.62) * 0.45;
      const d = smoothStep(y, -0.42, 0.05);
      p.z += (q * 0.34 + bellCurve(T, 0.24) * 0.2) * w * (0.3 + 0.7 * d);
      p.y -= q * 0.1;
      p.x *= 1 - 0.1 * q * (1 - d);
      return p;
    };
    patchOnSurface(
      (t, y) => B(t, y, 0.05),
      -1.42,
      1.42,
      (t) => -0.42 + 0.16 * abs(t) ** 1.4 - 0.1 * bellCurve(t, 0.25),
      (t) => 0.36 - 0.03 * abs(t),
      {mat: 'navy', nu: 84, nv: 20, t: 0.06, trim: 'lo hi l rr', r: 0.034}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.02),
      -1.2,
      1.2,
      (t) => 0.3,
      (t) => 0.62 - 0.02 * abs(t),
      {mat: 'dark', nu: 60, nv: 5, t: 0.01}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.05),
      -1.06,
      1.06,
      (t) => 0.38 + 0.02 * abs(t),
      (t) => 0.52 - 0.035 * abs(t),
      {mat: 'bglow', nu: 60, nv: 3, t: 0.01}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.062),
      -0.92,
      0.92,
      (t) => 0.425 + 0.015 * abs(t),
      (t) => 0.475 - 0.02 * abs(t),
      {mat: 'moon', nu: 60, nv: 2, t: 0.005}
    );
    patchOnSurface(
      (t, y) => B(t, y, 0.085),
      -1.42,
      1.42,
      (t) => 0.56 - 0.03 * abs(t) - 0.05 * bellCurve(t, 0.2),
      (t) => 0.92 - 0.08 * abs(t) + 0.2 * bellCurve(t, 0.3),
      {mat: 'navy', nu: 84, nv: 12, t: 0.06, trim: 'lo hi l rr', r: 0.034}
    );
    for (const s of [-1, 1]) {
      addRondel(s * 0.76, 0.46, -0.02, 0.31, [s, 0, 0.12], 'navy');
      for (const [y, z, l] of [
        [0.98, -0.12, 0.42],
        [0.74, -0.42, 0.34],
        [0.4, -0.52, 0.26]
      ]) {
        addPart(
          addTaper(
            [
              vec3(s * 0.68, y - 0.12, z),
              vec3(s * 0.84, y + l * 0.35, z - 0.08),
              vec3(s * 0.86, y + l, z - 0.22)
            ],
            (t) => 0.12 * (1 - t) + 0.006,
            {seg: 9, flat: 0.55}
          ),
          'navy'
        );
      }
      for (let i = 0; i < 5; i++) {
        const q = B(s * (0.2 + i * 0.13), -0.02 - 0.03 * (i % 2), 0.075);
        addBall(q.x, q.y, q.z, 0.026, 'dark');
      }
      const q = B(s * 0.42, 0.45, 0.12);
      addHalo(q, 1, 0.6, 1);
    }
    addHalo(B(0, 0.45, 0.15), 1.7, 0.55, 1);
  });
  //sword: wide spiral guard, spear-point pommel, a line of moonlight down the blade
  sculptor.currentTag = 'handR';
  if (!rest) {
    weapon([-1.98, 3.72, 1.62], [0.34, -1, -0.02], [0.35, 0.1, 1], moonSword);
  } else {
    sculptor.currentTag = 'sword';
    weapon([0, 0, 0], [0, 0, 1], [1, 0, 0], moonSword);
  }
  plateStyle.trimMaterial = T0;
}

function moonSword() {
  addGrip(1.5, 0.075, 'dnavy');
  addPart(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 12).translate(0, -0.78, 0), 'nedge');
  addPart(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.7, 0.55).translate(0, -1.1, 0), 'silver');
  for (const s of [-1, 1]) {
    addPart(
      addTaper(
        [
          vec3(0, 0.86, 0),
          vec3(s * 0.35, 0.96, 0.03),
          vec3(s * 0.72, 0.84, -0.03),
          vec3(s * 1.08, 0.98, 0),
          vec3(s * 1.42, 0.86, 0)
        ],
        (t) => 0.15 * (1 - t * 0.35) * (1 + 0.18 * sin(t * 26)),
        {sides: 8, seg: 34, flat: 0.75}
      ),
      'silver'
    );
    addBall(s * 1.42, 0.87, 0, 0.14, 'silver', 1, 1.2, 0.8);
    addPart(
      addTaper(
        [vec3(s * 0.12, 0.95, 0), vec3(s * 0.3, 1.35, 0), vec3(s * 0.16, 1.75, 0)],
        (t) => 0.09 * (1 - t) + 0.005,
        {seg: 9}
      ),
      'silver'
    );
  }
  const L = 6.1;
  const w = 0.5;
  const b = new THREE.Shape();
  b.moveTo(-w * 0.5, 0.95);
  b.lineTo(-w * 0.42, L - 0.9);
  b.lineTo(0, L);
  b.lineTo(w * 0.42, L - 0.9);
  b.lineTo(w * 0.5, 0.95);
  b.closePath();
  {
    const g = new THREE.ExtrudeGeometry(b, {
      depth: 0.01,
      bevelSize: 0.07,
      bevelThickness: 0.055,
      bevelSegments: 1
    });
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) {
      u.setXY(i, u.getX(i) * 0.3, u.getY(i) * 0.12);
    }
    addPart(g, 'silver');
  }
  addPart(new THREE.BoxGeometry(w * 0.16, L * 0.62, 0.13).translate(0, 0.98 + L * 0.31, 0.005), 'bglow');
  addPart(
    extrude(crescentShape(0.17), 0.16, 0.01)
      .rotateZ(PI / 2)
      .translate(0, 0.98, -0.08),
    'moon'
  );
}

//smooth knight limbs with layered shoulders and spiked lames, in place of the monsters' plain ones
function addPlainLimbs(o) {
  addLimbs({...o, R: {...o.R, pl: 0, ps: 0.01}, L: {...o.L, pl: 0, ps: 0.01}});
  const save = sculptor.currentTag;
  for (const sd of [-1, 1]) {
    const sfx = sd < 0 ? 'R' : 'L';
    const a = sd < 0 ? o.R : o.L;
    const S = vec3(sd * o.sw, o.sy, 0);
    const h = vec3(...a.hand);
    const E = bendPath(S, h, o.ua, o.fa, vec3(...(a.pole || [sd * 0.7, -0.4, -0.8])));
    const out = vec3(sd, 0.1, 0);
    sculptor.currentTag = sculptor.currentRig ? 'pad' + sfx : null;
    if (sculptor.currentRig) {
      tagJoint('pad' + sfx, 'chest', S, S.clone().add(vec3(sd, 0, 0)));
    }
    withTransform(
      addBone(
        S,
        S.clone()
          .lerp(E, 0.45)
          .add(vec3(sd * 0.12, -0.8, 0)),
        out,
        sd
      ),
      () => {
        for (let i = 2; i >= 0; i--) {
          const y = -0.12 - i * 0.33;
          const q = 1.36 * (1 - 0.09 * i);
          addPlate(
            ringSurface(
              [
                [y - 0.42, 0.8 * q, 0.86 * q],
                [y, 0.74 * q, 0.82 * q],
                [y + 0.2, 0.64 * q, 0.72 * q]
              ],
              {
                x: 0.1,
                a0: OUTWARD - 1.62,
                a1: OUTWARD + 1.62,
                lo: (t) => flareShape(t) - 0.12 * bellCurve(t - OUTWARD, 0.45)
              }
            ),
            {mat: o.mat, nu: 52, nv: 8, t: 0.05, trim: 'lo l rr', r: 0.034}
          );
        }
        addPlate(
          ringSurface(
            [
              [-0.2, 1.06, 1.14],
              [0.16, 1.06, 1.16],
              [0.52, 0.86, 0.96],
              [0.76, 0.5, 0.58],
              [0.86, 0.02, 0.02]
            ],
            {
              x: 0.1,
              lo: (t) => 0.34 * (1 - sin(t)) * 0.5 - 0.1 * bellCurve(t - OUTWARD, 0.5),
              keel: 0.06,
              ka: OUTWARD,
              kw: 0.3
            }
          ),
          {mat: o.mat, closed: true, nu: 90, nv: 24, t: 0.06, trim: 'lo', r: 0.042}
        );
        addPlate(
          ringSurface(
            [
              [0.5, 0.8, 1.02],
              [0.78, 0.62, 0.86],
              [0.98, 0.56, 0.8]
            ],
            {
              x: -0.02,
              a0: OUTWARD - 1.15,
              a1: OUTWARD + 1.15,
              hi: (t) => -0.22 * smoothStep(abs(t - OUTWARD), 0.3, 1.15)
            }
          ),
          {mat: o.mat, nu: 44, nv: 7, t: 0.05, trim: 'hi l rr', r: 0.03}
        );
      }
    );
    sculptor.currentTag = 'arm' + sfx;
    withTransform(addBone(S, E, out, sd), () => addLames(o.mat, -0.72, 2, 0.5, 0.27, {pt: 0.26}));
    sculptor.currentTag = 'fore' + sfx;
    withTransform(addBone(E, h, out, sd), () => {
      addLames(o.mat, 0.3, 3, 0.56, 0.24, {pt: 0.42});
      addLames(o.mat, -0.78, 2, 0.44, 0.25, {pt: 0.22, w: 0.8});
    });
    const H = vec3(sd * o.hw, o.hy, 0);
    const f = vec3(...(sd < 0 ? o.fR : o.fL));
    const K = bendPath(H, f, o.th, o.sh, vec3(sd * 0.25, 0, 1));
    sculptor.currentTag = 'shin' + sfx;
    withTransform(addBone(K, f, vec3(sd, 0, -0.12), sd), () =>
      addLames(o.mat, 0.34, 2, 0.56, 0.26, {mid: 0, pt: 0.24, w: 0.75})
    );
  }
  sculptor.currentTag = save;
}

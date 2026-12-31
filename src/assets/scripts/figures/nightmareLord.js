//the nightmare lord
import * as THREE from 'three';
import {addBreastplate, addHips, addLimbs, patchOnSurface, tagJoint, weapon} from './armorParts.js';
import {addCloth, addHalo, bendPath} from './organic.js';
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
import {BONES_OF, bonePair} from './skeletons.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, bellCurve, clamp, cos, lerp, sin, smoothStep, vec3} from '../../../models/maths.js';

//nightmare lord: horned, winged, clad in black scale, with a broken giant of a sword
function addFeather(p, d, len, w, nr, mat, bendy = 0.18) {
  const y = d.clone().normalize();
  const z = nr.clone().addScaledVector(y, -nr.dot(y)).normalize();
  const x = vec3(0, 0, 0).crossVectors(y, z);
  const nv = sculptor.modelDetail < 1 ? 10 : 7;
  addPart(
    curvedSheet(
      (u, v) => {
        const k = (u - 0.5) * 2;
        const W = w * (0.55 + 0.6 * v) * (1 - smoothStep(v, 0.72, 1) * 0.98);
        return p
          .clone()
          .addScaledVector(y, v * len)
          .addScaledVector(x, k * W * 0.5 + v * v * len * bendy * 0.35)
          .addScaledVector(z, (1 - k * k) * 0.09 * w - v * v * len * 0.05);
      },
      {nu: sculptor.modelDetail < 1 ? 3 : 4, nv, t: 0}
    ),
    mat
  );
}

function addWing(s) {
  const sfx = s < 0 ? 'R' : 'L';
  const A = vec3(s * 0.75, 8.1, -1.15);
  const B = vec3(s * 3.4, 11.3, -2.3);
  const C = vec3(s * 6.6, 12.6, -2.2);
  const D = vec3(s * 9, 10.8, -1.7);
  const nr = vec3(-s * 0.12, 0.05, 1);
  if (sculptor.currentRig) {
    tagJoint('wing' + sfx, 'chest', A, B);
    tagJoint('wingt' + sfx, 'wing' + sfx, B, D);
  }
  const arm = new THREE.CatmullRomCurve3([A, B, C, D]);
  const at = (t) => arm.getPointAt(t);
  const tag = (t) => {
    sculptor.currentTag = 'wing' + (t > 0.36 ? 't' : '') + sfx;
  };
  for (const [a, c] of [
    [0, 0.36],
    [0.36, 1]
  ]) {
    tag((a + c) / 2);
    const q = [];
    for (let i = 0; i <= 8; i++) {
      q.push(at(lerp(a, c, i / 8)));
    }
    addPart(
      addTaper(q, (t) => lerp(0.42, 0.2, lerp(a, c, t)), {sides: 8, seg: 20}),
      'feather'
    );
  }
  const dirAt = (t) => vec3(s * lerp(0.12, 0.62, smoothStep(t, 0.2, 1)), -1, lerp(-0.1, 0.12, t)).normalize();
  for (let i = 0, n = 21; i < n; i++) {
    const t = (i + 0.5) / n;
    tag(t);
    addFeather(
      at(t).add(vec3(0, -0.1, -0.12 - 0.012 * (i % 3))),
      dirAt(t).add(vec3(0, 0, (random() - 0.5) * 0.08)),
      lerp(4.6, 8.4, sin(PI * (t * 0.62 + 0.12))) * (0.9 + random() * 0.2),
      1.05,
      nr,
      'feather'
    );
  }
  for (let i = 0, n = 19; i < n; i++) {
    const t = (i + 0.4) / n;
    tag(t);
    addFeather(
      at(t).add(vec3(0, 0.05, 0.06 + 0.01 * (i % 2))),
      dirAt(t).add(vec3((random() - 0.5) * 0.14, 0, 0)),
      lerp(2.8, 4.3, t) * (0.85 + random() * 0.3),
      0.86,
      nr,
      'feather'
    );
  }
  for (let i = 0, n = 22; i < n; i++) {
    const t = (i + 0.5) / n;
    tag(t);
    addFeather(
      at(t).add(vec3(0, 0.16, 0.2)),
      dirAt(t).add(vec3((random() - 0.5) * 0.3, 0, 0.1)),
      1.5 + random() * 0.7,
      0.62,
      nr,
      i % 3 ? 'feather' : 'pfeather'
    );
  }
  for (let i = 0, n = 26; i < n; i++) {
    const t = (i + 0.5) / n;
    tag(t);
    const p = at(t);
    addPart(
      addTaper(
        [
          p.clone().add(vec3(0, 0.05, 0.1)),
          p.clone().add(vec3(s * 0.18, 0.5 + random() * 0.25, 0.05)),
          p.clone().add(vec3(s * (0.55 + random() * 0.4), 0.62 + random() * 0.6, -0.15))
        ],
        (k) => 0.17 * (1 - k) + 0.006,
        {sides: 6, seg: 8, flat: 0.5}
      ),
      'pale'
    );
  }
}

function addLordSword() {
  for (let i = 0; i < 16; i++) {
    addPart(
      new THREE.TorusGeometry(0.13, 0.05, 6, 14).rotateX(PI / 2 + 0.35).translate(0, -2.7 + i * 0.2, 0),
      i % 2 ? 'iron' : 'bedge'
    );
  }
  addPart(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 12).translate(0, -1.2, 0), 'black');
  addPart(new THREE.OctahedronGeometry(0.34).scale(0.85, 1.6, 0.6).translate(0, -3.3, 0), 'pale');
  withTransform(transform(0, 0.95, 0), () => {
    addPart(new THREE.OctahedronGeometry(0.4).scale(1, 1.15, 0.7).translate(0, 0.05, 0.18), 'hot');
    addHalo(vec3(0, 0.05, 0.6), 2, 0.6);
    for (const s of [-1, 1]) {
      for (const [a, b, c, r] of [
        [[0.2, 0], [1, 0.1], [1.55, 0.95], 0.3],
        [[0.2, 0.2], [0.7, 0.75], [0.55, 1.45], 0.22],
        [[0.2, -0.1], [0.8, -0.45], [1.35, -0.35], 0.18]
      ]) {
        addPart(
          addTaper(
            [
              vec3(s * a[0], a[1], 0),
              vec3((s * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2 - 0.08, 0),
              vec3(s * b[0], b[1], 0),
              vec3(s * c[0], c[1], 0)
            ],
            (t) => r * (1 - t) ** 0.8 + 0.01,
            {sides: 8, seg: 16, flat: 0.7}
          ),
          'pale'
        );
      }
    }
  });
  //blade: thick, chipped, with a wound of red light near the guard
  const L = 8.6;
  const b = new THREE.Shape();
  const l = [];
  const q = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const w = lerp(0.86, 0.72, t) * (1 - smoothStep(t, 0.86, 1) * 0.92);
    const n = (random() < 0.3 ? 0.16 : 0.03) * (t < 0.9 ? 1 : 0);
    l.push([-w - (i % 5 == 2 && t < 0.5 ? 0.3 : 0) + n, 1.3 + t * L]);
    q.push([
      w + (i % 4 == 1 && t < 0.45 ? 0.32 : 0) - (random() < 0.3 ? 0.16 : 0.03) * (t < 0.9 ? 1 : 0),
      1.3 + t * L + 0.05
    ]);
  }
  b.moveTo(...l[0]);
  l.slice(1).forEach((p) => b.lineTo(...p));
  q.reverse().forEach((p) => b.lineTo(...p));
  b.closePath();
  {
    const g = new THREE.ExtrudeGeometry(b, {
      depth: 0.1,
      bevelSize: 0.12,
      bevelThickness: 0.12,
      bevelSegments: 1
    }).translate(0, 0, -0.05);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) {
      u.setXY(i, u.getX(i) * 0.3, u.getY(i) * 0.14);
    }
    addPart(g, 'steel');
  }
  for (const z of [-1, 1]) {
    addPart(
      addTaper(
        [
          vec3(0.05, 1.6, z * 0.17),
          vec3(-0.12, 2.6, z * 0.2),
          vec3(0.1, 3.7, z * 0.19),
          vec3(-0.05, 5, z * 0.17)
        ],
        (t) => 0.3 * (1 - t) ** 0.8 * (1 + 0.3 * sin(t * 24)) + 0.01,
        {sides: 7, seg: 26, flat: 0.45}
      ),
      'blood'
    );
    for (let i = 0; i < 7; i++) {
      const y = 1.9 + i * 0.45;
      const s = i % 2 ? 1 : -1;
      addPart(
        addTaper(
          [vec3(0, y, z * 0.18), vec3(s * 0.32, y + 0.18, z * 0.18), vec3(s * 0.62, y + 0.55, z * 0.16)],
          (t) => 0.09 * (1 - t) + 0.006,
          {sides: 5, seg: 7, flat: 0.6}
        ),
        'glowred'
      );
    }
    for (let i = 0; i < 9; i++) {
      const y = 3.6 + random() * 5.4;
      const x = (random() - 0.5) * 0.9;
      addPart(
        addTaper(
          [
            vec3(x, y, z * 0.175),
            vec3(x + (random() - 0.5) * 0.3, y + 0.5, z * 0.175),
            vec3(x + (random() - 0.5) * 0.4, y + 1.1, z * 0.17)
          ],
          (t) => 0.035 * (1 - t) + 0.004,
          {sides: 4, seg: 6}
        ),
        'dark'
      );
    }
  }
}

export function nightmareLord() {
  const T0 = plateStyle.trimMaterial;
  plateStyle.trimMaterial = 'bedge';
  const o = {
    mat: 'black',
    bulk: 1.4,
    sw: 1.95,
    sy: 8,
    ua: 1.9,
    fa: 1.75,
    hw: 0.7,
    hy: 5.35,
    th: 2.5,
    sh: 2.35,
    tl: 2,
    fR: [-1.25, 0.5, 0.35],
    fL: [1.25, 0.5, 0],
    R: {
      hand: [-2.75, 5.4, 1.6],
      pl: 3,
      ps: 1.75,
      grip: 1,
      claw: 1,
      up: [-0.75, 0.6, -0.35],
      fwd: [0.2, 0.5, 1],
      pole: [-1, -0.1, -0.5]
    },
    L: {hand: [2.95, 4.75, 0.6], pl: 3, ps: 1.75, grip: 0.35, claw: 1, fwd: [-0.3, 0, 1], pole: [1, 0, -0.5]}
  };
  addHips('black', 5.5, 1.15);
  addLimbs(o);
  sculptor.currentTag = 'chest';
  withTransform(transform(0, 6.5, 0, 0.02, 0, 0, vec3(1.02, 1.06, 1)), () =>
    addBreastplate('black', 1.28, 0.13)
  );
  //chest: rows of pointed scales falling to the waist, a red stone at the throat
  for (let j = 0; j < 5; j++) {
    for (let i = -3; i <= 3; i++) {
      if (abs(i) > 3 - j * 0.4) {
        continue;
      }
      const x = (i + (j % 2 ? 0.5 : 0)) * 0.42;
      if (abs(x) > 1.35 - j * 0.12) {
        continue;
      }
      const y = 8 - j * 0.46;
      const z = 1.02 - 0.32 * x * x + (j < 2 ? 0.06 : -0.02 * j);
      addPart(
        addTaper(
          [
            vec3(x, y + 0.18, z - 0.04),
            vec3(x * 1.02, y - 0.12, z + 0.13),
            vec3(x * 0.96, y - 0.66, z + 0.1)
          ],
          (t) => 0.27 * (t < 0.18 ? 0.75 + t * 1.4 : (1 - t) ** 0.8 * 1.18) + 0.006,
          {sides: 5, seg: 9, flat: 0.32}
        ),
        j % 2 ? 'black' : 'dsteel'
      );
    }
  }
  addBall(0, 8.32, 1.02, 0.17, 'hot', 1, 1.3, 0.6);
  addHalo(vec3(0, 8.32, 1.25), 1.2, 0.5);
  for (const s of [-1, 1]) {
    addPart(
      addTaper(
        [vec3(0, 8.12, 1.05), vec3(s * 0.55, 8.42, 0.95), vec3(s * 1.15, 8.95, 0.55)],
        (t) => 0.17 * (1 - t) + 0.01,
        {seg: 10, flat: 0.6}
      ),
      'pale'
    );
    addBall(s * 1.5, 8.55, 0.72, 0.13, 'hot');
    addPart(
      addTaper(
        [vec3(s * 0.1, 5.75, 0.95), vec3(s * 0.6, 5.95, 0.95), vec3(s * 1.15, 6.45, 0.6)],
        (t) => 0.17 * (1 - t) + 0.01,
        {seg: 9, flat: 0.6}
      ),
      'pale'
    );
  }
  //crowns of spikes on the shoulders, spurs down arms and legs
  for (const s of [-1, 1]) {
    const sfx = s < 0 ? 'R' : 'L';
    const a = s < 0 ? o.R : o.L;
    const S = vec3(s * o.sw, o.sy, 0);
    const h = vec3(...a.hand);
    const E = bendPath(S, h, o.ua, o.fa, vec3(...a.pole));
    const H = vec3(s * o.hw, o.hy, 0);
    const f = vec3(...(s < 0 ? o.fR : o.fL));
    const K = bendPath(H, f, o.th, o.sh, vec3(s * 0.25, 0, 1));
    sculptor.currentTag = 'arm' + sfx;
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const row = i % 3;
      const an = lerp(-1.25, 1.25, t);
      const r = 1.15;
      const p = S.clone().add(vec3(s * (0.35 + row * 0.38), 0.75 - row * 0.42, sin(an) * r));
      const d = vec3(s * (0.55 + row * 0.3), 1.25 - row * 0.45, sin(an) * 0.8).normalize();
      const L = 1.05 + random() * 0.95;
      addPart(
        addTaper(
          [
            p.clone().addScaledVector(d, -0.35),
            p
              .clone()
              .addScaledVector(d, L * 0.5)
              .add(vec3(s * 0.08, 0, 0)),
            p
              .clone()
              .addScaledVector(d, L)
              .add(vec3(-s * 0.06, 0.15, 0))
          ],
          (k) => 0.23 * (1 - k) ** 0.85 + 0.008,
          {sides: 7, seg: 9, flat: 0.55}
        ),
        i % 3 == 1 ? 'black' : 'pale'
      );
    }
    const spur = (tag, P, R, n, r, L) => {
      sculptor.currentTag = tag;
      const u = R.clone().sub(P).normalize();
      for (let i = 0; i < n; i++) {
        const t = (i + 0.3) / n;
        const p = P.clone().lerp(R, t);
        const a = i * 2.4;
        const d = vec3(s * (0.75 + 0.25 * cos(a)), 0, sin(a) * 0.8)
          .addScaledVector(u, -0.55)
          .normalize();
        p.addScaledVector(vec3(s * 0.6, 0, sin(a) * 0.7).normalize(), r);
        addPart(
          addTaper(
            [
              p,
              p.clone().addScaledVector(d, L * 0.55),
              p
                .clone()
                .addScaledVector(d, L * (0.8 + random() * 0.4))
                .add(vec3(0, 0.12, 0))
            ],
            (k) => 0.19 * (1 - k) + 0.008,
            {sides: 6, seg: 8, flat: 0.5}
          ),
          i % 2 ? 'black' : 'dsteel'
        );
      }
    };
    spur('arm' + sfx, S.clone().lerp(E, 0.35), E, 5, 0.5, 0.75);
    spur('fore' + sfx, E, h, 9, 0.46, 0.85);
    spur('leg' + sfx, H.clone().lerp(K, 0.2), K, 9, 0.62, 0.7);
    spur('shin' + sfx, K, f, 9, 0.48, 0.72);
    sculptor.currentTag = 'shin' + sfx;
    addPart(
      addTaper(
        [
          K.clone().add(vec3(0, -0.1, 0.35)),
          K.clone().add(vec3(s * 0.05, 0.4, 0.75)),
          K.clone().add(vec3(s * 0.08, 1.1, 0.85))
        ],
        (t) => 0.26 * (1 - t) + 0.01,
        {seg: 9, flat: 0.7}
      ),
      'pale'
    );
  }
  //cloth: a dark robe front, and a torn cloak lined in red
  sculptor.currentTag = 'hips';
  addCloth(
    (u, v) => vec3((u - 0.5) * (1.05 + 0.55 * v), 5.7 - v * 4.6, 1 + 0.2 * v + 0.1 * sin(u * 15 + v * 2) * v),
    'cloth',
    {nu: 34, nv: 30, tear: 0.3}
  );
  for (const s of [-1, 1]) {
    addCloth(
      (u, v) =>
        vec3(
          s * (0.75 + u * 0.9 + v * 0.5),
          5.6 - v * 4.4,
          0.75 - u * 0.9 + 0.2 * v + 0.09 * sin(u * 15) * v
        ),
      'red',
      {nu: 26, nv: 26, tear: 0.4, t: s + 3}
    );
  }
  sculptor.currentTag = 'chest';
  const ck = (k, g) => (u, v) => {
    const a = (u - 0.5) * 2;
    return vec3(
      a * lerp(1.9, 4.7, v ** 0.8),
      8.6 - v * 7.9 + 0.14 * a * a,
      -1.25 -
        g -
        0.45 * sin(v * PI * 0.55) * 1.4 -
        (1 - a * a) * 0.4 * v +
        0.26 * sin(u * 21 + v * 3) * v +
        abs(a) ** 3 * (0.9 + 1.2 * v)
    );
  };
  addCloth(ck(1, 0.1), 'cloth', {nu: 80, nv: 38, tear: 0.36, t: 2});
  addCloth(ck(1, 0), 'red', {nu: 80, nv: 38, tear: 0.4, t: 2});
  sculptor.currentTag = 'head';
  withTransform(transform(0, 8.8, 0.12, 0.07, 0, 0, 1.18), () => {
    const H = ringSurface(
      [
        [-0.28, 0.42, 0.5, 0.08],
        [0, 0.52, 0.62, 0.06],
        [0.42, 0.58, 0.68, 0.02],
        [0.82, 0.54, 0.64, -0.03],
        [1.16, 0.4, 0.48, -0.07],
        [1.42, 0.16, 0.2, -0.1],
        [1.48, 0.01, 0.01, -0.1]
      ],
      {}
    );
    const F = (T, y, g = 0) => {
      const p = H((T + PI) / (2 * PI), clamp((y + 0.28) / 1.76, 0, 1));
      const q = bellCurve(T, 0.55);
      const w = clamp((0.7 - y) / 0.95, 0, 1);
      p.z += q * 0.3 * w ** 0.8;
      p.y -= q * 0.2 * w;
      return p.addScaledVector(vec3(sin(T), 0, cos(T)), g);
    };
    addPlate((u, v) => F((u - 0.5) * 2 * PI, -0.28 + v * 1.76), {
      mat: 'black',
      closed: true,
      nu: 90,
      nv: 36,
      t: 0.05,
      trim: 'lo',
      r: 0.03
    });
    patchOnSurface(
      (t, y) => F(t, y, 0.01),
      -1,
      1,
      (t) => 0.12,
      (t) => 0.72 + 0.1 * abs(t),
      {mat: 'dark', nu: 40, t: 0.01}
    );
    //the eyes are one burning V
    for (const s of [-1, 1]) {
      const V_ = (w, g) =>
        patchOnSurface(
          (t, y) => F(s * t, y, g),
          0,
          0.88,
          (t) => 0.2 + 0.44 * t - w * (1 - t / 0.88) ** 0.45 * 0.9,
          (t) => 0.2 + 0.44 * t + w * (1 - t / 0.88) ** 0.45,
          {mat: g > 0.045 ? 'spark' : 'glowred', nu: 26, nv: 4, t: 0.004}
        );
      V_(0.12, 0.035);
      V_(0.035, 0.05);
      addHalo(F(s * 0.4, 0.42, 0.2), 1.5, 0.8);
      patchOnSurface(
        (t, y) => F(s * t, y, 0.06),
        0.1,
        1.35,
        (t) => 0.5 + 0.34 * t,
        (t) => 0.92 + 0.16 * t,
        {mat: 'black', nu: 34, nv: 7, t: 0.05, trim: 'lo hi', r: 0.026}
      );
      for (let i = 0; i < 5; i++) {
        const t = s * (0.16 + i * 0.2);
        const p = F(t, 0.12 - 0.02 * i, 0.06);
        addPart(
          addTaper(
            [
              p.clone().add(vec3(0, 0.1, 0)),
              p.clone().add(vec3(s * 0.02, -0.16, 0.1)),
              p.clone().add(vec3(s * 0.04, -0.46 - 0.1 * (i % 2), 0.02))
            ],
            (k) => 0.1 * (1 - k) + 0.006,
            {sides: 6, seg: 7, flat: 0.6}
          ),
          i % 2 ? 'black' : 'dsteel'
        );
      }
      //horns: out, then up and in, with thorns along the back
      const h = [
        vec3(s * 0.45, 0.85, -0.05),
        vec3(s * 1.05, 0.95, -0.05),
        vec3(s * 1.62, 1.6, -0.1),
        vec3(s * 1.78, 2.6, -0.12),
        vec3(s * 1.45, 3.6, -0.05),
        vec3(s * 0.98, 4.15, 0)
      ];
      const hc = new THREE.CatmullRomCurve3(h);
      addPart(
        addTaper(h, (t) => 0.27 * (1 - t) ** 0.72 * (1 + 0.09 * sin(t * 52)) + 0.008, {sides: 9, seg: 44}),
        'horn'
      );
      for (let i = 1; i < 9; i++) {
        const t = 0.1 + i * 0.095;
        const p = hc.getPointAt(t);
        const u = hc.getTangentAt(t);
        const n = vec3(s, 0, 0)
          .addScaledVector(u, -u.x * s)
          .normalize();
        addPart(
          addTaper(
            [
              p,
              p.clone().addScaledVector(n, 0.22).addScaledVector(u, 0.08),
              p
                .clone()
                .addScaledVector(n, 0.34 * (1.2 - t) + 0.08)
                .addScaledVector(u, 0.26)
            ],
            (k) => 0.1 * (1.2 - t) * (1 - k) + 0.005,
            {sides: 5, seg: 6}
          ),
          i > 5 ? 'pale' : 'horn'
        );
      }
    }
    for (const [x, y, z, l, r] of [
      [0, 1.02, 0.42, 1.05, 0.2],
      [0.26, 1.05, 0.3, 0.72, 0.16],
      [-0.26, 1.05, 0.3, 0.72, 0.16],
      [0.46, 0.98, 0.12, 0.5, 0.13],
      [-0.46, 0.98, 0.12, 0.5, 0.13],
      [0, 1.3, -0.1, 0.7, 0.17]
    ]) {
      addPart(
        addTaper(
          [vec3(x, y - 0.2, z), vec3(x * 1.15, y + l * 0.45, z + 0.12), vec3(x * 1.2, y + l, z - 0.05)],
          (t) => r * (1 - t) ** 0.9 + 0.006,
          {sides: 6, seg: 8, flat: 0.6}
        ),
        'pale'
      );
    }
  });
  addWing(-1);
  addWing(1);
  sculptor.currentTag = 'handR';
  weapon([-2.8, 4.95, 1.95], [0.8, -0.52, 0.42], [-0.1, 0.55, 1], addLordSword);
  plateStyle.trimMaterial = T0;
}
BONES_OF.werewolf = [
  ['hips', '', [0, 5.2, -1], [0, 6.2, -0.8]],
  ['chest', 'hips', [0, 7, -0.5], [0, 10.6, -0.2]],
  ['head', 'chest', [0, 10.9, 1.3], [0, 11.4, 6]],
  ['jaw', 'head', [0, 10.3, 3.3], [0, 9.6, 5.4]],
  ...bonePair('arm', 'chest', [3.4, 10.2, 0.1], [5, 7.6, 0.5]),
  ...bonePair('fore', 'arm*', [5, 7.6, 0.5], [5.3, 4.9, 2.9]),
  ...bonePair('hand', 'fore*', [5.3, 4.9, 2.9], [5.25, 3.9, 4.6]),
  ...bonePair('leg', 'hips', [1.25, 4.9, -0.8], [2.3, 3.4, 1]),
  ...bonePair('shin', 'leg*', [2.3, 3.4, 1], [2.1, 1.6, -1.2]),
  ...bonePair('foot', 'shin*', [2.1, 1.6, -1.2], [2.3, 0.4, 1.7]),
  ['tail', 'hips', [0, 5, -2], [0, 3.4, -4.4]],
  ['tail2', 'tail', [0, 3.4, -4.4], [0.6, 2.6, -6.2]]
];

//single pieces of plate: shoulder, hand, shin, sword and so on
import * as THREE from 'three';
import {addBone, addCloth, bendPath} from './organic.js';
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
import {sculptor} from './state.js';
import {PI, abs, bellCurve, cos, lerp, min, sin, smoothStep, vec3} from '../../../models/maths.js';

//armour parts, each built round its own joint with the limb hanging down -y and +x facing outward
export const OUTWARD = PI / 2;
export const flareShape = (t, w = 1.4) => -0.13 * smoothStep(abs(t - OUTWARD), w * 0.6, w);
function addPauldron(mat, n, s, {r = 0.03, dome = true, gap = 0.36} = {}) {
  for (let i = n - 1; i >= 0; i--) {
    const y = -0.12 - gap * i;
    const q = s * (1 - 0.075 * i);
    addPlate(
      ringSurface(
        [
          [y - gap * 1.15, 0.74 * q, 0.82 * q],
          [y - 0.05, 0.7 * q, 0.78 * q],
          [y + 0.22, 0.6 * q, 0.68 * q]
        ],
        {
          x: 0.08,
          a0: OUTWARD - 1.55,
          a1: OUTWARD + 1.55,
          lo: (t) => flareShape(t) - 0.1 * bellCurve(t - OUTWARD, 0.5)
        }
      ),
      {mat, nu: 40, nv: 8, t: 0.05, trim: 'lo l rr', r}
    );
  }
  if (dome) {
    addPlate(
      ringSurface(
        [
          [-0.22, 0.72 * s, 0.82 * s],
          [0.12, 0.72 * s, 0.82 * s],
          [0.42, 0.58 * s, 0.67 * s],
          [0.62, 0.34 * s, 0.4 * s],
          [0.7, 0.02, 0.02]
        ],
        {
          x: 0.08,
          lo: (t) => 0.3 * (1 - sin(t)) * 0.5 - 0.08 * bellCurve(t - OUTWARD, 0.5),
          keel: 0.07,
          ka: OUTWARD,
          kw: 0.3
        }
      ),
      {mat, closed: true, nu: 72, nv: 20, t: 0.05, trim: 'lo', r: r * 1.1}
    );
  }
}

function addUpperArm(mat, L = 1.45) {
  addPart(
    curvedSheet(
      ringSurface([
        [-L - 0.05, 0.25, 0.27],
        [-0.6, 0.33, 0.36],
        [0.2, 0.36, 0.38]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(
    ringSurface(
      [
        [-L + 0.28, 0.3, 0.32],
        [-0.6, 0.39, 0.41],
        [-0.2, 0.4, 0.42]
      ],
      {lo: (t) => -0.08 * bellCurve(t - OUTWARD, 0.6)}
    ),
    {mat, closed: true, nu: 44, t: 0.04, trim: 'lo'}
  );
}

function addForeArm(mat, L = 1.35) {
  addBall(0, 0, 0, 0.3, 'mail');
  addPlate(
    ringSurface(
      [
        [-0.3, 0.32, 0.36],
        [-0.12, 0.36, 0.44],
        [0.06, 0.36, 0.46],
        [0.26, 0.33, 0.38]
      ],
      {a0: PI - 1.5, a1: PI + 1.5, keel: 0.25, ka: PI, kw: 0.35}
    ),
    {mat, trim: 'lo hi l rr', r: 0.022}
  );
  withTransform(transform(0.3, 0, 0, 0, 0, 0), () => {
    addPart(
      addLathe(
        [
          [0.001, 0.13],
          [0.16, 0.1],
          [0.3, 0.03],
          [0.33, -0.03]
        ],
        28
      ).rotateZ(-PI / 2),
      mat
    );
    addPart(
      new THREE.TorusGeometry(
        0.32,
        0.025,
        sculptor.modelDetail < 1 ? 3 : 7,
        sculptor.modelDetail < 1 ? 10 : 32
      ).rotateY(PI / 2),
      plateStyle.trimMaterial
    );
  });
  addPart(
    curvedSheet(
      ringSurface([
        [-L, 0.19, 0.19],
        [-0.5, 0.26, 0.27],
        [0, 0.27, 0.28]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(
    ringSurface(
      [
        [-L + 0.12, 0.24, 0.25],
        [-0.95, 0.28, 0.31],
        [-0.45, 0.38, 0.41],
        [-0.14, 0.37, 0.39]
      ],
      {keel: 0.07, ka: OUTWARD, kw: 0.3, hi: (t) => 0.13 * bellCurve(t - OUTWARD, 0.5)}
    ),
    {mat, closed: true, nu: 52, nv: 16, t: 0.05, trim: 'lo hi'}
  );
}

function addHand(mat, {grip = 1, claw = 0} = {}) {
  addPlate(
    ringSurface(
      [
        [-0.12, 0.2, 0.23],
        [0.12, 0.28, 0.3],
        [0.5, 0.42, 0.43]
      ],
      {hi: (t) => 0.17 * bellCurve(t - OUTWARD, 0.6)}
    ),
    {mat, closed: true, nu: 44, t: 0.045, trim: 'hi', r: 0.028}
  );
  withTransform(transform(0, 0, 0, 0, 0, 0, 1.22), () => {
    addPart(
      curvedSheet(
        ringSurface([
          [-0.45, 0.11, 0.21, 0, 3],
          [-0.28, 0.13, 0.24, 0, 3],
          [0, 0.15, 0.18, 0, 2.4]
        ]),
        {closed: true, t: 0}
      ),
      'mail'
    );
    addPlate(
      ringSurface(
        [
          [-0.47, 0.14, 0.235, 0, 3],
          [-0.28, 0.17, 0.26, 0, 3],
          [-0.02, 0.19, 0.21, 0, 2.4]
        ],
        {a0: 0.12, a1: PI - 0.12}
      ),
      {mat, t: 0.025, nu: 26, nv: 8}
    );
    const digit = (base, R0, lens, cu, w) => {
      const m = base.clone().multiply(R0);
      lens.forEach((L, i) => {
        m.multiply(new THREE.Matrix4().makeRotationZ(-cu[i]));
        withTransform(m, () => {
          addPart(
            new THREE.CapsuleGeometry(
              w * 0.85,
              L,
              sculptor.modelDetail < 1 ? 1 : 5,
              sculptor.modelDetail < 1 ? 4 : 10
            ).translate(0, -L / 2, 0),
            'mail'
          );
          addPart(
            curvedSheet(
              ringSurface(
                [
                  [-L * 1.02, w * 1.05, w * 1.05],
                  [-L * 0.35, w * 1.3, w * 1.22],
                  [0.03, w * 1.28, w * 1.18]
                ],
                {a0: 0.05, a1: PI - 0.05}
              ),
              {nu: 12, nv: 4, t: 0.012}
            ),
            mat
          );
          if (claw && i == 2) {
            addPart(
              addTaper(
                [vec3(0, -L * 0.7, 0), vec3(0.02, -L * 1.7, 0), vec3(-0.06, -L * 2.5, 0)],
                (t) => w * 1.1 * (1 - t) + 0.004,
                {sides: 6, seg: 8}
              ),
              mat
            );
          }
        });
        m.multiply(new THREE.Matrix4().makeTranslation(0, -L, 0));
      });
    };
    for (let k = 0; k < 4; k++) {
      const l = [1, 1.08, 1.02, 0.86][k];
      digit(
        new THREE.Matrix4().makeTranslation(0, -0.45, 0.17 - k * 0.113),
        new THREE.Matrix4().makeRotationX((k - 1.5) * (grip > 0.8 ? 0 : 0.09)),
        [0.2 * l, 0.15 * l, 0.11 * l],
        grip > 0.8 ? [0.75, 1.35, 1] : [0.25 + grip, 0.45 + grip, 0.35 + grip],
        0.054
      );
    }
    digit(
      new THREE.Matrix4().makeTranslation(-0.05, -0.24, 0.2),
      new THREE.Matrix4().makeRotationX(-0.5),
      [0.17, 0.14, 0.1],
      grip > 0.8 ? [0.9, 0.5, 0.5] : [0.35, 0.3, 0.3],
      0.058
    );
  });
}

function addThigh(mat, n = 0) {
  addPart(
    curvedSheet(
      ringSurface([
        [-1.9, 0.28, 0.3],
        [-0.9, 0.4, 0.44],
        [0.1, 0.48, 0.5]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(
    ringSurface(
      [
        [-1.62, 0.34, 0.38],
        [-1, 0.45, 0.5],
        [-0.35, 0.52, 0.57],
        [0, 0.5, 0.54]
      ],
      {keel: 0.05}
    ),
    {mat, closed: true, nu: 52, nv: 16, t: 0.05, trim: 'lo'}
  );
  for (let i = n - 1; i >= 0; i--) {
    const y = 0.12 - i * 0.38;
    addPlate(
      ringSurface(
        [
          [y - 0.5, 0.66 - 0.02 * i, 0.72 - 0.02 * i],
          [y - 0.05, 0.62, 0.68],
          [y + 0.14, 0.55, 0.6]
        ],
        {
          a0: OUTWARD - 1.75,
          a1: OUTWARD + 1.35,
          lo: (t) => -0.12 * bellCurve(t - OUTWARD + 0.5, 0.7) + flareShape(t, 1.7) * 0.6
        }
      ),
      {mat, nu: 44, nv: 7, t: 0.05, trim: 'lo l rr', r: 0.028}
    );
  }
}

function addShin(mat) {
  addBall(0, 0, 0, 0.32, 'mail');
  addPlate(
    ringSurface(
      [
        [-0.42, 0.32, 0.38],
        [-0.2, 0.37, 0.47],
        [0, 0.39, 0.56],
        [0.2, 0.38, 0.47],
        [0.44, 0.34, 0.4]
      ],
      {
        a0: -1.5,
        a1: 1.5,
        keel: 0.2,
        kw: 0.3,
        hi: (t) => 0.12 * bellCurve(t, 0.35),
        lo: (t) => -0.12 * bellCurve(t, 0.35)
      }
    ),
    {mat, nu: 44, nv: 14, t: 0.05, trim: 'lo hi l rr', r: 0.026}
  );
  withTransform(transform(0.36, 0, 0), () => {
    addPart(
      addLathe(
        [
          [0.001, 0.1],
          [0.2, 0.07],
          [0.32, 0],
          [0.33, -0.04]
        ],
        26
      ).rotateZ(-PI / 2),
      mat
    );
    addPart(
      new THREE.TorusGeometry(
        0.32,
        0.025,
        sculptor.modelDetail < 1 ? 3 : 7,
        sculptor.modelDetail < 1 ? 10 : 30
      ).rotateY(PI / 2),
      plateStyle.trimMaterial
    );
  });
  addPlate(
    ringSurface(
      [
        [-1.86, 0.29, 0.34],
        [-1.5, 0.27, 0.32],
        [-0.95, 0.37, 0.44, -0.04],
        [-0.5, 0.41, 0.48, -0.05],
        [-0.22, 0.37, 0.42]
      ],
      {keel: 0.09, kw: 0.25, hi: (t) => 0.1 * bellCurve(t, 0.4)}
    ),
    {mat, closed: true, nu: 56, nv: 22, t: 0.05, trim: 'lo hi'}
  );
}

function addFoot(mat) {
  const zs = [-0.42, 0, 0.5, 0.92, 1.4];
  const ws = [0.22, 0.3, 0.33, 0.27, 0.03];
  const hs = [0.42, 0.58, 0.4, 0.27, 0.07];
  const at = (a, z) => {
    let i = 0;
    while (i < 3 && z > zs[i + 1]) {
      i++;
    }
    const t = (z - zs[i]) / (zs[i + 1] - zs[i]);
    const s = t * t * (3 - 2 * t);
    return lerp(a[i], a[i + 1], i == 3 ? t ** 1.5 : s);
  };
  [
    [-0.42, 0.25],
    [0.15, 0.48],
    [0.38, 0.7],
    [0.6, 0.94],
    [0.84, 1.4]
  ].forEach(([a, b], i) => {
    const g = 0.014 + (4 - i) * 0.008;
    addPlate(
      (u, v) => {
        const T = PI * u;
        const z = lerp(a, b, v) + 0.07 * sin(T) * (i < 4 ? v : 0);
        const q = min(1.4, z);
        return vec3(cos(T) * (at(ws, q) + g), 0.04 + sin(T) ** 0.85 * (at(hs, q) + g), z);
      },
      {mat, nu: 28, nv: 9, t: 0.03, trim: i < 4 ? 'hi' : '', r: 0.02}
    );
  });
  addBall(0, 0.27, -0.34, 0.25, mat, 0.95, 1.05, 0.7);
  const s = new THREE.Shape();
  [
    [-0.44, 0.18],
    [-0.1, 0.3],
    [0.5, 0.35],
    [0.95, 0.27],
    [1.42, 0.03]
  ].forEach(([z, w], i) => s[i ? 'lineTo' : 'moveTo'](w, z));
  [
    [1.42, 0.03],
    [0.95, 0.27],
    [0.5, 0.35],
    [-0.1, 0.3],
    [-0.44, 0.18]
  ].forEach(([z, w]) => s.lineTo(-w, z));
  addPart(
    extrude(s, 0.05, 0.012)
      .rotateX(PI / 2)
      .translate(0, 0.05, 0),
    'dark'
  );
}

export function addBreastplate(mat, w = 1, ridge = 0.09) {
  addPart(
    curvedSheet(
      ringSurface([
        [-1, 0.7 * w, 0.55],
        [0, 0.8 * w, 0.62],
        [1.2, 1 * w, 0.62],
        [1.8, 0.5, 0.45],
        [2.2, 0.36, 0.36]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
  addPlate(
    ringSurface(
      [
        [-0.35, 0.78 * w, 0.64],
        [0.1, 1.02 * w, 0.88, 0.05],
        [0.75, 1.2 * w, 1.04, 0.08],
        [1.3, 1.14 * w, 0.86, 0.03],
        [1.68, 0.72 * w, 0.58, -0.02]
      ],
      {keel: ridge, kw: 0.3, lo: (t) => -0.14 * bellCurve(t, 0.5)}
    ),
    {mat, closed: true, nu: 110, nv: 28, t: 0.07, trim: 'lo hi', r: 0.034}
  );
  for (let i = 0; i < 3; i++) {
    addPlate(
      ringSurface(
        [
          [-0.62 - i * 0.27, 0.86 * w - 0.02 * i, 0.7],
          [-0.32 - i * 0.27, 0.79 * w, 0.64]
        ],
        {lo: (t) => -0.09 * bellCurve(t, 0.4)}
      ),
      {mat, closed: true, nu: 64, nv: 4, t: 0.04, trim: 'lo', r: 0.02}
    );
  }
}

//lay limbs out from joint positions
export function tagJoint(n, p, a, b) {
  if (!sculptor.currentRig) {
    return;
  }
  (sculptor.currentRig.order ??= []).push(n);
  sculptor.currentRig[n] = [n, p, a.toArray(), b.toArray()];
}

export function addLimbs(o) {
  const P = {
    upperArm: addUpperArm,
    foreArm: addForeArm,
    hand: addHand,
    thigh: addThigh,
    shin: addShin,
    foot: addFoot,
    ...o.parts
  };
  tagJoint('hips', '', vec3(0, o.hy + 0.2, 0), vec3(0, o.hy - 0.4, 0));
  tagJoint('chest', 'hips', vec3(0, o.hy + 0.95, 0), vec3(0, o.sy, 0));
  tagJoint('head', 'chest', vec3(0, o.sy + 0.75, 0.15), vec3(0, o.sy + 2, 0.4));
  for (const sd of [-1, 1]) {
    const sfx = sd < 0 ? 'R' : 'L';
    const S = vec3(sd * o.sw, o.sy, 0);
    const a = sd < 0 ? o.R : o.L;
    const h = vec3(...a.hand);
    const E = bendPath(S, h, o.ua, o.fa, vec3(...(a.pole || [sd * 0.7, -0.4, -0.8])));
    const out = vec3(sd, 0.1, 0);
    tagJoint('arm' + sfx, 'chest', S, E);
    tagJoint('fore' + sfx, 'arm' + sfx, E, h);
    tagJoint('hand' + sfx, 'fore' + sfx, h, h.clone().add(vec3(0, -0.6, 0.2)));
    const fat = (m, k) => m.multiply(new THREE.Matrix4().makeScale(k, 1, k));
    const B = o.bulk || 1;
    sculptor.currentTag = 'arm' + sfx;
    withTransform(fat(addBone(S, E, out, sd), B), () => P.upperArm(a.mat || o.mat, o.ua, sd));
    sculptor.currentTag = 'fore' + sfx;
    withTransform(fat(addBone(E, h, out, sd), B), () => P.foreArm(a.mat || o.mat, o.fa, sd));
    const pd = addBone(
      S,
      S.clone()
        .lerp(E, 0.5)
        .add(vec3(0, -0.8, 0)),
      out,
      sd
    );
    sculptor.currentTag = 'arm' + sfx;
    withTransform(pd, () => addPauldron(a.mat || o.mat, a.pl, a.ps));
    const yy = a.up ? vec3(...a.up) : E.clone().sub(h).normalize();
    const zz = vec3(...a.fwd);
    const z = zz.addScaledVector(yy, -zz.dot(yy)).normalize();
    const x = vec3(0, 0, 0).crossVectors(yy, z);
    if (sd < 0) {
      x.negate();
    }
    const HM = new THREE.Matrix4()
      .makeBasis(x, yy, z)
      .setPosition(h)
      .multiply(new THREE.Matrix4().makeScale(B, B, B));
    sculptor.currentTag = 'hand' + sfx;
    withTransform(HM, () => P.hand(a.mat || o.mat, a, sd));
    if (o.fist && sd > 0) {
      sculptor.currentTag = 'fistL';
      withTransform(HM, () => addHand(a.mat || o.mat, {...a, grip: 1}));
    }
    const H = vec3(sd * o.hw, o.hy, 0);
    const f = vec3(...(sd < 0 ? o.fR : o.fL));
    const K = bendPath(H, f, o.th, o.sh, vec3(sd * 0.25, 0, 1));
    const ot = vec3(sd, 0, -0.12);
    tagJoint('leg' + sfx, 'hips', H, K);
    tagJoint('shin' + sfx, 'leg' + sfx, K, f);
    tagJoint('foot' + sfx, 'shin' + sfx, f, f.clone().add(vec3(0, -0.3, 1)));
    sculptor.currentTag = 'leg' + sfx;
    withTransform(fat(addBone(H, K, ot, sd), B), () => P.thigh(o.mat, o.tl, sd));
    sculptor.currentTag = 'shin' + sfx;
    withTransform(fat(addBone(K, f, ot, sd), B), () => P.shin(o.mat, sd));
    sculptor.currentTag = 'foot' + sfx;
    withTransform(transform(f.x, 0, f.z, 0, sd * (o.toe ?? 0.28), 0, B), () => P.foot(o.mat, sd));
  }
  sculptor.currentTag = 'chest';
}

export function addHips(mat, y, w = 1) {
  sculptor.currentTag = 'hips';
  addPart(
    curvedSheet(
      ringSurface([
        [y - 0.7, 0.62 * w, 0.5],
        [y, 0.68 * w, 0.55],
        [y + 0.8, 0.7 * w, 0.55]
      ]),
      {closed: true, t: 0}
    ),
    'mail'
  );
}

export const addCape = (y0, w0, w1, len, z0, mat = 'cloth', o = {}) =>
  addCloth(
    (u, v) => {
      const a = (u - 0.5) * 2;
      return vec3(
        a * lerp(w0, w1, v ** 0.8),
        y0 - v * len + 0.12 * a * a,
        z0 -
          0.35 * sin(v * PI * 0.55) * 1.6 -
          (1 - a * a) * 0.55 * v +
          0.2 * sin(u * 23 + v * 3) * v +
          0.12 * sin(u * 11) * v +
          abs(a) ** 3 * 0.55 * (1 - v * 0.5)
      );
    },
    mat,
    {nu: 70, nv: 34, tear: 0.3, ...o}
  );
export const addScarf = (y, r, n = 5) => {
  for (let i = 0; i < n; i++) {
    const q = [];
    const h = y + (i - n / 2) * 0.13;
    const k = r * (1 + 0.1 * sin(i * 2.1)) - (i / n) * 0.12 * r;
    for (let j = 0; j <= 26; j++) {
      const a = (j / 26) * 2 * PI;
      q.push(
        vec3(
          sin(a) * k * 1.12,
          h + 0.12 * sin(a * 2 + i * 1.7) - 0.22 * cos(a) * (0.6 + 0.2 * i),
          cos(a) * k * 0.98 + 0.05 * sin(a * 5 + i)
        )
      );
    }
    addPart(addTube(q, 0.15 + 0.03 * (i % 2), false, 64), 'cloth');
  }
};

//weapon frame: origin at the grip, blade running along dir, flat of the blade facing "face"
export const weapon = (p, dir, face, fn) => {
  const y = vec3(...dir).normalize();
  const z = vec3(...face)
    .addScaledVector(y, -vec3(...face).dot(y))
    .normalize();
  const x = vec3(0, 0, 0).crossVectors(y, z);
  withTransform(new THREE.Matrix4().makeBasis(x, y, z).setPosition(vec3(...p)), fn);
};

export function addGrip(L, r, mat = 'leather') {
  addPart(new THREE.CylinderGeometry(r, r * 1.08, L, 14), mat);
  if (sculptor.modelDetail == 1) {
    for (let i = 0; i < 9; i++) {
      addPart(
        new THREE.TorusGeometry(r * 1.06, r * 0.2, 6, 16)
          .rotateX(PI / 2)
          .translate(0, -L / 2 + (L * (i + 0.5)) / 9, 0),
        'iron'
      );
    }
  }
}

export function addSword(len, w, o = {}) {
  addGrip(1.1, 0.065);
  addBall(0, -0.68, 0, 0.13, 'gold', 1, 1.1, 1);
  addPart(
    addTaper([vec3(0, -0.72, 0), vec3(0, -0.86, 0), vec3(0, -0.98, 0)], (t) => 0.1 * (1 - t) + 0.01, {
      seg: 6
    }),
    'gold'
  );
  for (const s of [-1, 1]) {
    addPart(
      addTaper(
        [vec3(0, 0.6, 0), vec3(s * 0.4, 0.62, 0), vec3(s * 0.78, 0.56, 0), vec3(s * 0.86, 0.66, 0)],
        (t) => 0.1 * (1 - 0.4 * t),
        {seg: 14, flat: 0.8}
      ),
      'gold'
    );
  }
  addBall(0, 0.6, 0, 0.14, 'gold', 1.3, 1.1, 1);
  const b = new THREE.Shape();
  b.moveTo(-w / 2, 0.7);
  b.lineTo(-w * 0.42, len - 0.6);
  b.lineTo(0, len);
  b.lineTo(w * 0.42, len - 0.6);
  b.lineTo(w / 2, 0.7);
  b.closePath();
  addPart(
    new THREE.ExtrudeGeometry(b, {depth: 0.005, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 1}),
    'steel'
  );
  addPart(new THREE.BoxGeometry(w * 0.22, len * 0.6, 0.115).translate(0, 0.7 + len * 0.3, 0), 'iron');
}

export const visorSlot = (pts, mat = 'dark', r = 0.02) => addPart(addTube(pts, r, false, 10), mat);
//helm surface helper: put a patch on the face following the shell
export const patchOnSurface = (f, a0, a1, b0, b1, o) =>
  addPlate(
    (u, v) => {
      const t = lerp(a0, a1, u);
      return f(t, lerp(b0(t), b1(t), v));
    },
    {nu: 30, nv: 6, t: 0.02, ...o}
  );
//spiked lames climbing an arm or leg
export const addLames = (mat, y0, n, s, gap, o = {}) => {
  const {w = 0.95, pt = 0.34, trim = 'lo l rr', mid = OUTWARD} = o;
  for (let i = n - 1; i >= 0; i--) {
    const y = y0 - i * gap;
    const q = s * (1 - 0.05 * i);
    addPlate(
      ringSurface(
        [
          [y - gap * 1.25, 1.02 * q, 1.08 * q],
          [y - gap * 0.2, 0.86 * q, 0.92 * q],
          [y + 0.1, 0.74 * q, 0.8 * q]
        ],
        {
          a0: mid - w * 1.5,
          a1: mid + w * 1.5,
          lo: (t) =>
            -pt * bellCurve(t - mid, 0.3) -
            pt * 0.5 * (bellCurve(t - mid - 0.95, 0.22) + bellCurve(t - mid + 0.95, 0.22))
        }
      ),
      {mat, nu: 52, nv: 6, t: 0.035, trim, r: 0.024}
    );
  }
};

export const addRondel = (x, y, z, r, dir, mat, o = {}) => {
  const q = new THREE.Quaternion().setFromUnitVectors(vec3(0, 1, 0), vec3(...dir).normalize());
  withTransform(new THREE.Matrix4().compose(vec3(x, y, z), q, vec3(1, 1, 1)), () => {
    addPart(
      addLathe(
        [
          [0.001, 0.2 * r],
          [0.16 * r, 0.19 * r],
          [0.2 * r, 0.12 * r],
          [0.55 * r, 0.12 * r],
          [0.62 * r, 0.05 * r],
          [0.92 * r, 0.05 * r],
          [r, 0],
          [r, -0.09]
        ],
        36
      ),
      mat
    );
    for (const k of [0.58, 0.96]) {
      addPart(
        new THREE.TorusGeometry(k * r, 0.022, 6, 36)
          .rotateX(PI / 2)
          .translate(0, (k < 0.8 ? 0.1 : 0.03) * r, 0),
        plateStyle.trimMaterial
      );
    }
    addBall(0, 0.2 * r, 0, 0.15 * r, plateStyle.trimMaterial, 1, 0.6, 1);
  });
};

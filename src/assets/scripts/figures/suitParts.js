//pieces that several of moon knight's suits share
import * as THREE from 'three';
import {addGrip, tagJoint, weapon} from './armorParts.js';
import {addBone, addCloth, bendPath} from './organic.js';
import {
  addLathe,
  addPart,
  addPlate,
  addTaper,
  curvedSheet,
  extrude,
  plateStyle,
  ringSurface,
  sphereShape,
  withTransform
} from './plates.js';
import {crescentShape} from './props.js';
import {sculptor} from './state.js';
import {PI, abs, clamp, cos, lerp, sin, vec3} from '../../../models/maths.js';

const REST_POSE = {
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
  fL: [0.68, 0.55, 0]
};

export const restOptions = (o) =>
  Object.assign(o, REST_POSE, {
    R: {...o.R, hand: [-1.78, 3.38, 0], up: [0, 1, 0], fwd: [0, 0, 1]},
    L: {...o.L, hand: [1.78, 3.38, 0], up: [0, 1, 0], fwd: [0, 0, 1]}
  });
export const standPose = () => ({
  bulk: 1.16,
  sw: 1.72,
  sy: 6.2,
  ua: 1.42,
  fa: 1.4,
  hw: 0.68,
  hy: 4.08,
  th: 1.84,
  sh: 1.76,
  tl: 0,
  fR: [-0.98, 0.42, 0.15],
  fL: [1, 0.42, 0.3],
  R: {
    hand: [-2.05, 4, 1.3],
    pl: 0,
    ps: 0.01,
    grip: 1,
    up: [-0.5, 0.66, -0.45],
    fwd: [0.3, 0.45, 1],
    pole: [-1, -0.2, -0.6]
  },
  L: {hand: [2.45, 3.6, 0.45], pl: 0, ps: 0.01, grip: 0.6, fwd: [-0.25, 0, 1], pole: [1, 0, -0.5]}
});

export const addArms = (o, fn) => {
  for (const sd of [-1, 1]) {
    const sfx = sd < 0 ? 'R' : 'L';
    const a = sd < 0 ? o.R : o.L;
    const S = vec3(sd * o.sw, o.sy, 0);
    const h = vec3(...a.hand);
    const E = bendPath(S, h, o.ua, o.fa, vec3(...(a.pole || [sd * 0.7, -0.4, -0.8])));
    const out = vec3(sd, 0.1, 0);
    const H = vec3(sd * o.hw, o.hy, 0);
    const f = vec3(...(sd < 0 ? o.fR : o.fL));
    const K = bendPath(H, f, o.th, o.sh, vec3(sd * 0.25, 0, 1));
    if (sculptor.currentRig && !sculptor.currentRig['pad' + sfx]) {
      tagJoint('pad' + sfx, 'chest', S, S.clone().add(vec3(sd, 0, 0)));
    }
    fn({
      sd,
      sfx,
      S,
      E,
      h,
      H,
      K,
      f,
      pad: (g) => {
        sculptor.currentTag = 'pad' + sfx;
        withTransform(
          addBone(
            S,
            S.clone()
              .lerp(E, 0.45)
              .add(vec3(sd * 0.1, -0.8, 0)),
            out,
            sd
          ),
          g
        );
      },
      arm: (g) => {
        sculptor.currentTag = 'arm' + sfx;
        withTransform(addBone(S, E, out, sd), g);
      },
      fore: (g) => {
        sculptor.currentTag = 'fore' + sfx;
        withTransform(addBone(E, h, out, sd), g);
      },
      leg: (g) => {
        sculptor.currentTag = 'leg' + sfx;
        withTransform(addBone(H, K, vec3(sd, 0, -0.12), sd), g);
      },
      shin: (g) => {
        sculptor.currentTag = 'shin' + sfx;
        withTransform(addBone(K, f, vec3(sd, 0, -0.12), sd), g);
      }
    });
  }
};

//lay a flat shape (crescent and the like) on a curved plate
export function addDecal(shape, at, cx, cy, lift, mat, rot = 0) {
  const g = new THREE.ShapeGeometry(shape, 10).rotateZ(rot);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx;
    const y = p.getY(i) + cy;
    const q = at(x, y);
    p.setXYZ(i, q.x, q.y, q.z + lift);
  }
  g.computeVertexNormals();
  addPart(g, mat);
}

export const pointOnRing = (f, y0, y1) => (x, y) => {
  const v = clamp((y - y0) / (y1 - y0), 0, 1);
  let a = -1.5;
  let b = 1.5;
  for (let i = 0; i < 22; i++) {
    const m = (a + b) / 2;
    if (f((m + PI) / (2 * PI), v).x < x) {
      a = m;
    } else {
      b = m;
    }
  }
  const q = f(((a + b) / 2 + PI) / (2 * PI), v);
  return vec3(x, y, q.z);
};

export const HELM_RINGS = (S, o) => {
  const H = ringSurface(S, o);
  const y0 = S[0][0];
  const y1 = S[S.length - 1][0];
  return (T, y, g = 0) =>
    H((T + PI) / (2 * PI), clamp((y - y0) / (y1 - y0), 0, 1)).addScaledVector(vec3(sin(T), 0, cos(T)), g);
};

export const shellShape = (F, y0, y1, mat, o = {}) =>
  addPlate((u, v) => F((u - 0.5) * 2 * PI, y0 + v * (y1 - y0)), {
    mat,
    closed: true,
    nu: 96,
    nv: 34,
    t: 0.05,
    ...o
  });
export const ringPath = (ys, o, p = {}) =>
  addPlate(ringSurface(ys, o), {closed: true, nu: 72, nv: 8, t: 0.05, ...p});
//a big wide cape for the viewer. in the game the cape is real moving cloth
export function addShowCape(mat, {y = 6.75, w0 = 1.75, w1 = 4.6, len = 6.6, z = -1.35, side = 0} = {}) {
  if (sculptor.currentRig) {
    return;
  }
  addCloth(
    (u, v) => {
      const a = (u - 0.5) * 2;
      return vec3(
        a * lerp(w0, w1, v ** 0.85) + side * v * 1.6,
        y - v * len + 0.16 * a * a,
        z -
          1.5 * sin(v * PI * 0.5) ** 1.2 * (1 - 0.25 * a * a) +
          0.22 * sin(u * 17 + v * 3) * v +
          0.12 * sin(u * 31 + 1) * v +
          0.4 * abs(a) ** 3 * (1 - v)
      );
    },
    mat,
    {nu: 90, nv: 40, tear: 0.05}
  );
}

export function addHipBox(mat, suitMat = 'suit') {
  sculptor.currentTag = 'hips';
  addPart(
    curvedSheet(
      ringSurface([
        [3.45, 0.5, 0.45],
        [4.1, 0.7, 0.6],
        [4.9, 0.68, 0.56]
      ]),
      {closed: true, t: 0}
    ),
    suitMat
  );
}

export function addBladeSword({
  len = 6.1,
  w = 0.5,
  mat = 'silver',
  guard = 'silver',
  gem = 'cyan',
  core = 'bglow',
  thick = 0.055
} = {}) {
  addGrip(1.5, 0.075, 'suit');
  addPart(new THREE.OctahedronGeometry(0.22).scale(0.9, 1.2, 0.6).translate(0, -1, 0), guard);
  for (const s of [-1, 1]) {
    addPart(
      addTaper(
        [vec3(0, 0.84, 0), vec3(s * 0.5, 0.94, 0), vec3(s * 1, 0.86, 0), vec3(s * 1.4, 1.06, 0)],
        (t) => 0.17 * (1 - t * 0.55),
        {sides: 7, seg: 18, flat: 0.75}
      ),
      guard
    );
    addPart(
      addTaper(
        [vec3(s * 0.1, 0.95, 0), vec3(s * 0.42, 1.3, 0), vec3(s * 0.3, 1.85, 0)],
        (t) => 0.13 * (1 - t) + 0.006,
        {seg: 9, flat: 0.7}
      ),
      guard
    );
  }
  const b = new THREE.Shape();
  const L = len;
  b.moveTo(-w * 0.5, 0.95);
  b.lineTo(-w * 0.46, L - w * 1.5);
  b.lineTo(0, L);
  b.lineTo(w * 0.46, L - w * 1.5);
  b.lineTo(w * 0.5, 0.95);
  b.closePath();
  const g = new THREE.ExtrudeGeometry(b, {
    depth: 0.012,
    bevelSize: 0.08,
    bevelThickness: thick,
    bevelSegments: 1
  });
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) {
    u.setXY(i, u.getX(i) * 0.3, u.getY(i) * 0.12);
  }
  addPart(g, mat);
  for (const s of core ? [-1, 1] : []) {
    addPart(
      new THREE.BoxGeometry(w * 0.07, L * 0.66, thick * 2 + 0.03).translate(
        s * w * 0.17,
        0.98 + L * 0.33,
        0.006
      ),
      core
    );
  }
  if (gem) {
    addPart(sphereShape(0.13, 16, 12).scale(1, 1, 0.6).translate(0, 0.98, 0.12), gem);
    addPart(sphereShape(0.13, 16, 12).scale(1, 1, 0.6).translate(0, 0.98, -0.12), gem);
  }
}

//where the sword goes: in the viewer it stands in his fist, in the game it hangs on its own joint
export const addSwordInHand = (o, rest, fn, dir = [-0.3, -0.6, 0.62], face = [0.35, 0.6, 0.75]) => {
  if (rest) {
    sculptor.currentTag = 'sword';
    weapon([0, 0, 0], [0, 0, 1], [1, 0, 0], fn);
  } else {
    sculptor.currentTag = 'handR';
    const h = o.R.hand;
    weapon([h[0] - 0.03, h[1] - 0.24, h[2] + 0.28], dir, face, fn);
  }
};

//slim jetpack shared by the lighter suits
export function addPack(mat, dmat, k = 1) {
  const rest = !!sculptor.currentRig;
  sculptor.currentTag = 'chest';
  addPlate(
    ringSurface([
      [4.95, 0.01, 0.01, -1.24],
      [5, 0.36 * k, 0.2, -1.24, 3],
      [5.5, 0.66 * k, 0.42, -1.26, 3.4],
      [6.4, 0.72 * k, 0.46, -1.24, 3.4],
      [6.75, 0.42 * k, 0.28, -1.14, 3],
      [6.8, 0.01, 0.01, -1.14]
    ]),
    {mat: dmat, closed: true, nu: 56, nv: 20, t: 0}
  );
  addPart(extrude(crescentShape(0.36), 0.05, 0.015).rotateY(PI).translate(0, 5.98, -1.72), 'moon');
  for (const s of [-1, 1]) {
    sculptor.currentTag = rest ? (s > 0 ? 'podL' : 'podR') : 'chest';
    addPart(
      addLathe(
        [
          [0.001, 0.95],
          [0.17, 0.86],
          [0.28, 0.5],
          [0.29, -0.3],
          [0.21, -0.62],
          [0.29, -0.86],
          [0.21, -0.86],
          [0.1, -0.6]
        ],
        28
      )
        .rotateZ(s * 0.12)
        .translate(s * 0.8 * k, 5.75, -1.42),
      mat
    );
    for (const y of [0.45, -0.3]) {
      addPart(
        new THREE.TorusGeometry(0.295, 0.03, 6, 28)
          .rotateX(PI / 2)
          .translate(0, y, 0)
          .rotateZ(s * 0.12)
          .translate(s * 0.8 * k, 5.75, -1.42),
        plateStyle.trimMaterial
      );
    }
    addPart(
      new THREE.CylinderGeometry(0.16, 0.16, 0.03, 18)
        .translate(0, -0.68, 0)
        .rotateZ(s * 0.12)
        .translate(s * 0.8 * k, 5.75, -1.42),
      'bglow'
    );
  }
  sculptor.currentTag = 'chest';
}

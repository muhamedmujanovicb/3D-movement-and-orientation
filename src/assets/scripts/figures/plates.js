//the basic tools: plates, tubes, tapers and the pile they are collected in
import * as THREE from 'three';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, bellCurve, cos, lerp, max, min, sign, sin, vec3} from '../../../models/maths.js';

export function curvedSheet(
  f,
  {nu: NU = 48, nv: NV = 12, t: T0 = 0.035, closed = false, su = 1, sv = 1, ou = 0, ov = 0} = {}
) {
  const nu =
    sculptor.modelDetail < 1
      ? max(6, Math.round(NU * sculptor.modelDetail * 0.8))
      : max(8, Math.round(NU * sculptor.figureDetail));
  const nv =
    sculptor.modelDetail < 1
      ? max(1, Math.round(NV * sculptor.modelDetail * 0.6))
      : max(2, Math.round(NV * sculptor.figureDetail));
  const t = sculptor.modelDetail < 1 ? 0 : T0;
  const e = 0.001;
  const N = [];
  const pts = [];
  const c = vec3(0, 0, 0);
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      const q = f(u, v);
      const a = f(closed ? u + e : min(1, u + e), v).sub(f(closed ? u - e : max(0, u - e), v));
      const b = f(u, min(1, v + e)).sub(f(u, max(0, v - e)));
      let n = a.cross(b);
      n = n.lengthSq() > 1e-18 ? n.normalize() : null;
      pts.push(q);
      N.push(n);
      c.add(q);
    }
  }
  c.multiplyScalar(1 / pts.length);
  let s = 0;
  pts.forEach((q, i) => {
    if (N[i]) {
      s += q.clone().sub(c).dot(N[i]);
    }
  });
  const fl = s < 0;
  N.forEach((n, i) => {
    if (!n) {
      N[i] = pts[i].clone().sub(c).normalize();
    } else if (fl) {
      n.negate();
    }
  });
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  const W = nu + 1;
  const face = (a, b, c, d, r) => (r ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c));
  for (const side of t ? [0, 1] : [0]) {
    const o = pos.length / 3;
    pts.forEach((q, k) => {
      const n = N[k];
      const m = side ? -t : 0;
      pos.push(q.x + n.x * m, q.y + n.y * m, q.z + n.z * m);
      const z = side ? -1 : 1;
      nor.push(n.x * z, n.y * z, n.z * z);
      uv.push(ou + ((k % W) / nu) * su, ov + (((k / W) | 0) / nv) * sv);
    });
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = o + j * W + i;
        face(a, a + 1, a + W, a + W + 1, fl !== !!side);
      }
    }
  }
  if (t) {
    const rim = (ks, out) => {
      for (let i = 0; i < ks.length - 1; i++) {
        const o = pos.length / 3;
        const [k, l] = [ks[i], ks[i + 1]];
        for (const k0 of [k, l]) {
          for (const m of [0, -t]) {
            const q = pts[k0];
            const n = N[k0];
            pos.push(q.x + n.x * m, q.y + n.y * m, q.z + n.z * m);
            uv.push(0, 0);
          }
        }
        const d = pts[l].clone().sub(pts[k]);
        const nn = d.cross(N[k]).normalize();
        if (nn.dot(out(k)) < 0) {
          nn.negate();
        }
        for (let z = 0; z < 4; z++) {
          nor.push(nn.x, nn.y, nn.z);
        }
        const A = vec3(...pos.slice(o * 3, o * 3 + 3));
        const B = vec3(...pos.slice(o * 3 + 3, o * 3 + 6));
        const C = vec3(...pos.slice(o * 3 + 6, o * 3 + 9));
        const g = B.sub(A).cross(C.sub(A));
        face(o, o + 1, o + 2, o + 3, g.dot(nn) < 0);
      }
    };
    const r = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
    rim(
      r(W, (i) => i),
      (k) => pts[k].clone().sub(pts[k + W])
    );
    rim(
      r(W, (i) => nv * W + i),
      (k) => pts[k].clone().sub(pts[k - W])
    );
    if (!closed) {
      rim(
        r(nv + 1, (j) => j * W),
        (k) => pts[k].clone().sub(pts[k + 1])
      );
      rim(
        r(nv + 1, (j) => j * W + nu),
        (k) => pts[k].clone().sub(pts[k - 1])
      );
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

//section: [y, rx, rz, cz, exponent]
export function ringSurface(
  S,
  {a0 = -PI, a1 = PI, x = 0, z = 0, keel = 0, kw = 0.35, ka = 0, lo, hi, grow = 0, flute = 0, fn = 9} = {}
) {
  const n = S.length - 1;
  const cr = (k, v) => {
    const s = min(n - 0.000001, max(0, v * n));
    const i = s | 0;
    const t = s - i;
    const g = (j) => S[min(n, max(0, j))][k] ?? (k == 4 ? 2 : 0);
    const a = g(i - 1);
    const b = g(i);
    const c = g(i + 1);
    const d = g(i + 2);
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  };
  return (u, v) => {
    const T = lerp(a0, a1, u);
    const e = 2 / cr(4, v);
    const s = sin(T);
    const c = cos(T);
    let q = T - ka;
    q = Math.atan2(sin(q), cos(q));
    const env = sin(PI * min(1, max(0, v))) ** 0.5 || 0;
    const k = 1 + (keel * bellCurve(q, kw) + flute * abs(cos(T * fn)) * bellCurve(q, 1) * env);
    const rx = max(0.001, cr(1, v) + grow);
    const rz = max(0.001, cr(2, v) + grow);
    return vec3(
      x + sign(s) * abs(s) ** e * rx * k,
      cr(0, v) + (lo ? lo(T) * (1 - v) : 0) + (hi ? hi(T) * v : 0),
      z + cr(3, v) + sign(c) * abs(c) ** e * rz * k
    );
  };
}

export const addTube = (pts, r, closed = false, seg) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts, closed),
    sculptor.modelDetail < 1
      ? max(4, Math.round((seg || pts.length * 2) * 0.32))
      : max(4, Math.round((seg || pts.length * 2) * sculptor.figureDetail)),
    r,
    sculptor.modelDetail < 1 ? 3 : sculptor.figureDetail < 1 ? 5 : 8,
    closed
  );
export function addEdge(f, which, r, closed) {
  const n = sculptor.modelDetail < 1 ? 18 : Math.round(56 * sculptor.figureDetail);
  const p = [];
  for (let i = 0; i < (closed ? n : n + 1); i++) {
    const q = i / n;
    p.push(which == 'lo' ? f(q, 0) : which == 'hi' ? f(q, 1) : which == 'l' ? f(0, q) : f(1, q));
  }
  return addTube(p, r, closed && (which == 'lo' || which == 'hi'), n);
}

export const addLathe = (pts, seg = 36) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    sculptor.modelDetail < 1 ? 10 : seg
  );

export const extrude = (s, d, b = 0.012) =>
  new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 2,
    curveSegments: 24
  });
//everything added is baked into the current transform; mirrored parts get their faces turned back round
export function addPart(geo, mat) {
  if (!geo.index) {
    geo.setIndex([...Array(geo.attributes.position.count).keys()]);
  }
  for (const k of Object.keys(geo.attributes)) {
    if (!['position', 'normal', 'uv'].includes(k)) {
      geo.deleteAttribute(k);
    }
  }
  geo.applyMatrix4(sculptor.currentTransform);
  if (sculptor.currentTransform.determinant() < 0) {
    const i = geo.index.array;
    for (let k = 0; k < i.length; k += 3) {
      const t = i[k];
      i[k] = i[k + 1];
      i[k + 1] = t;
    }
  }
  geo.userData = {tag: sculptor.currentTag};
  (sculptor.partBins.get(mat) || sculptor.partBins.set(mat, []).get(mat)).push(geo);
}

export const sphereShape = (r, a, b) =>
  new THREE.SphereGeometry(r, sculptor.modelDetail < 1 ? 10 : a, sculptor.modelDetail < 1 ? 7 : b);
export function withTransform(m, fn) {
  const o = sculptor.currentTransform;
  sculptor.currentTransform = o.clone().multiply(m);
  fn();
  sculptor.currentTransform = o;
}

export const transform = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(
    vec3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    typeof s == 'number' ? vec3(s, s, s) : s
  );
let nextUvShift = 0;
export const plateStyle = {trimMaterial: 'edge'};
export function addPlate(
  f,
  {mat = 'steel', trim = '', r = 0.022, closed = false, tm = plateStyle.trimMaterial, ...o} = {}
) {
  nextUvShift += 0.37;
  const len = (g) => {
    let l = 0;
    for (let i = 0; i < 12; i++) {
      l += g(i / 12).distanceTo(g((i + 1) / 12));
    }
    return max(0.02, l / 4);
  };
  addPart(
    curvedSheet(f, {
      closed,
      ou: nextUvShift,
      ov: nextUvShift * 0.6,
      ...o,
      su: len((q) => f(q, 0.5)),
      sv: len((q) => f(0.5, q))
    }),
    mat
  );
  for (const w of sculptor.modelDetail < 1 && r < 0.024 ? [] : trim.split(' ').filter(Boolean)) {
    addPart(addEdge(f, w, r, closed), tm);
  }
}

export const addBall = (x, y, z, r, mat, sx = 1, sy = 1, sz = 1) =>
  addPart(sphereShape(r, 22, 16).scale(sx, sy, sz).translate(x, y, z), mat);
//tapering tube: horns, claws, teeth, tendrils
export function addTaper(pts, rad, {seg = 0, sides: sd_ = 8, flat = 1, tw = 0} = {}) {
  const sides = sculptor.modelDetail < 1 ? max(3, Math.round(sd_ * 0.55)) : sd_;
  const c = new THREE.CatmullRomCurve3(pts);
  const n =
    sculptor.modelDetail < 1 ? max(4, Math.round((seg || pts.length * 3) * 0.36)) : seg || pts.length * 3;
  const F = c.computeFrenetFrames(n);
  const p = [];
  const u = [];
  const ix = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const q = c.getPointAt(t);
    const r = typeof rad == 'function' ? rad(t) : rad * (1 - t) ** 0.8 + 0.004;
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * 2 * PI + tw * t;
      const v = F.normals[i]
        .clone()
        .multiplyScalar(cos(a) * r)
        .addScaledVector(F.binormals[i], sin(a) * r * flat)
        .add(q);
      p.push(v.x, v.y, v.z);
      u.push(j / sides, t * n * 0.12);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      ix.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

//a path that curls tighter toward its tip
export function addCurl(p, d, len, ax, k0, k1, n = 14, wob = 0.25) {
  const o = [p.clone()];
  const dir = d.clone().normalize();
  const a = ax.clone().normalize();
  const q = new THREE.Quaternion();
  p = p.clone();
  for (let i = 0; i < n; i++) {
    const t = i / n;
    q.setFromAxisAngle(a, (k0 + (k1 - k0) * t * t) / n);
    dir.applyQuaternion(q);
    a.add(vec3((random() - 0.5) * wob, (random() - 0.5) * wob, (random() - 0.5) * wob)).normalize();
    p.addScaledVector(dir, len / n);
    o.push(p.clone());
  }
  return o;
}

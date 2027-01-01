//fur, claws, eyes, torn cloth: the living things on a figure
import * as THREE from 'three';
import {blueHaloTexture, haloTexture, materials} from './materials.js';
import {addCurl, addPart, addTaper, sphereShape} from './plates.js';
import {sculptor} from './state.js';
import {random} from '../textures.js';
import {PI, abs, max, min, sin, vec3} from '../../../models/maths.js';

export function addTendril(p, d, len, r, mat = 'shadow', {k = null, thorns = 0.6} = {}) {
  const ax = vec3(random() - 0.5, random() - 0.5, (random() - 0.5) * 2 + 0.01);
  const k1 = k ?? 2.5 + random() * 5;
  const pts = addCurl(p, d, len, ax, random() * 1.2, k1);
  addPart(
    addTaper(pts, (t) => r * (1 - t) ** 0.75 * (1 + 0.25 * sin(t * 19)) + 0.006, {
      sides: 6,
      flat: 0.55,
      seg: 30
    }),
    mat
  );
  for (let i = 2; i < pts.length - 3; i += 1) {
    if (random() < thorns * 0.5 && (sculptor.modelDetail == 1 || random() < 0.4)) {
      const u = pts[i + 1].clone().sub(pts[i]).normalize();
      const s = vec3(random() - 0.5, random() - 0.5, random() - 0.5)
        .cross(u)
        .normalize()
        .addScaledVector(u, 0.7);
      addPart(
        addTaper(
          addCurl(pts[i], s, len * 0.1 * (1 + random() * 1.4), ax, 0.5, 2.2, 5, 0.1),
          (t) => r * (1 - i / pts.length) * 0.6 * (1 - t) + 0.003,
          {sides: 5, flat: 0.5, seg: 7}
        ),
        mat
      );
    }
  }
}

//bone frame: limb runs down -y from a to b, +x faces outward. sd=-1 mirrors
export function addBone(a, b, out, sd) {
  const y = a.clone().sub(b).normalize();
  const x = out.clone().addScaledVector(y, -out.dot(y)).normalize();
  const z = vec3(0, 0, 0).crossVectors(x, y);
  if (sd < 0) {
    z.negate();
  }
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(a);
}

export function bendPath(a, c, l1, l2, pole) {
  const d = c.clone().sub(a);
  const L = min(d.length(), l1 + l2 - 0.01);
  const u = d.clone().normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(max(0, l1 * l1 - x * x));
  const p = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
  return a.clone().addScaledVector(u, x).addScaledVector(p, h);
}

//fur, scales or rags: thousands of curved blades growing out of a body along a flow
export function addFur(
  g,
  N0,
  {flow, len, wid, col, lift = 0.35, keep = () => true, curve = 0.35, mat = 'fur'}
) {
  const N = sculptor.modelDetail < 1 ? Math.round(N0 * sculptor.furAmount) : N0;
  const fatter = sculptor.modelDetail < 1 ? sculptor.furAmount ** (N0 > 14000 ? -0.24 : -0.42) : 1;
  const p = g.attributes.position.array;
  const nr = g.attributes.normal.array;
  const ix = g.index.array;
  const T = ix.length / 3;
  const cum = new Float32Array(T);
  let s = 0;
  const a = vec3(0, 0, 0);
  const b = vec3(0, 0, 0);
  const c = vec3(0, 0, 0);
  for (let i = 0; i < T; i++) {
    a.fromArray(p, ix[i * 3] * 3);
    b.fromArray(p, ix[i * 3 + 1] * 3).sub(a);
    c.fromArray(p, ix[i * 3 + 2] * 3).sub(a);
    s += b.cross(c).length();
    cum[i] = s;
  }
  const P = [];
  const U = [];
  const I = [];
  const C = [];
  const S = sculptor.modelDetail < 1 ? 2 : 4;
  for (let i = 0; i <= S; i++) {
    const t = i / S;
    const w = sin(PI * min(1, 0.28 + t * 0.72)) ** 0.9 * (i == S ? 0 : 1);
    for (const x of [-1, 0, 1]) {
      P.push(x * w * 0.5, t, curve * t * t + (x ? -0.12 * w : 0));
      U.push((x + 1) / 2, t);
      const k = 0.45 + 0.75 * t;
      C.push(k, k, k);
    }
  }
  for (let i = 0; i < S; i++) {
    for (let j = 0; j < 2; j++) {
      const o = i * 3 + j;
      I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3);
    }
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  bg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  bg.setIndex(I);
  bg.computeVertexNormals();
  const im = new THREE.InstancedMesh(bg, materials[mat], N);
  const m = new THREE.Matrix4();
  const n = vec3(0, 0, 0);
  const q = vec3(0, 0, 0);
  const x = vec3(0, 0, 0);
  const z = vec3(0, 0, 0);
  const k = new THREE.Color();
  let c0 = 0;
  for (let t = 0; t < N * 3 && c0 < N; t++) {
    const r = random() * s;
    let lo = 0;
    let hi = T - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < r) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const u = random();
    const v = random();
    const f = u + v > 1;
    const A = f ? 1 - u : u;
    const B = f ? 1 - v : v;
    const i0 = ix[lo * 3] * 3;
    const i1 = ix[lo * 3 + 1] * 3;
    const i2 = ix[lo * 3 + 2] * 3;
    const mix = (o) =>
      vec3(
        o[i0] + (o[i1] - o[i0]) * A + (o[i2] - o[i0]) * B,
        o[i0 + 1] + (o[i1 + 1] - o[i0 + 1]) * A + (o[i2 + 1] - o[i0 + 1]) * B,
        o[i0 + 2] + (o[i1 + 2] - o[i0 + 2]) * A + (o[i2 + 2] - o[i0 + 2]) * B
      );
    q.copy(mix(p));
    n.copy(mix(nr)).normalize();
    if (!keep(q, n)) {
      continue;
    }
    const d = flow(q, n).add(vec3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.5));
    d.addScaledVector(n, -d.dot(n));
    if (d.lengthSq() < 0.0001) {
      continue;
    }
    d.normalize()
      .addScaledVector(n, lift * (0.6 + random() * 0.9))
      .normalize();
    x.crossVectors(d, n).normalize();
    z.crossVectors(x, d);
    const L = len(q, n) * (0.65 + random() * 0.7);
    const Wd = wid(q, n) * (0.7 + random() * 0.6) * fatter;
    m.makeBasis(x.clone().multiplyScalar(Wd), d.clone().multiplyScalar(L), z.clone().multiplyScalar(L));
    q.addScaledVector(n, -0.05);
    m.setPosition(q);
    im.setMatrixAt(c0, m);
    k.set(col(q, n));
    im.setColorAt(c0, k);
    c0++;
  }
  if (sculptor.currentRig) {
    const bp = bg.attributes.position.array;
    const bn = bg.attributes.normal.array;
    const bc = bg.attributes.color.array;
    const nv = bp.length / 3;
    const O = [new Float32Array(c0 * nv * 3), new Float32Array(c0 * nv * 3), new Float32Array(c0 * nv * 3)];
    const X = new Uint32Array(c0 * I.length);
    const R = new Float32Array(c0 * nv * 3);
    const nm = new THREE.Matrix3();
    for (let b = 0; b < c0; b++) {
      im.getMatrixAt(b, m);
      im.getColorAt(b, k);
      nm.getNormalMatrix(m);
      for (let v = 0; v < nv; v++) {
        const o = (b * nv + v) * 3;
        q.fromArray(bp, v * 3)
          .applyMatrix4(m)
          .toArray(O[0], o);
        n.fromArray(bn, v * 3)
          .applyMatrix3(nm)
          .normalize()
          .toArray(O[1], o);
        O[2][o] = bc[v * 3] * k.r;
        O[2][o + 1] = bc[v * 3] * k.g;
        O[2][o + 2] = bc[v * 3] * k.b;
        R[o] = m.elements[12];
        R[o + 1] = m.elements[13];
        R[o + 2] = m.elements[14];
      }
      for (let i = 0; i < I.length; i++) {
        X[b * I.length + i] = I[i] + b * nv;
      }
    }
    const g2 = new THREE.BufferGeometry();
    ['position', 'normal', 'color'].forEach((a, i) => g2.setAttribute(a, new THREE.BufferAttribute(O[i], 3)));
    g2.setIndex(new THREE.BufferAttribute(X, 1));
    g2.userData = {each: true, root: R};
    (sculptor.partBins.get(mat) || sculptor.partBins.set(mat, []).get(mat)).push(g2);
    return;
  }
  im.count = c0;
  im.castShadow = true;
  im.receiveShadow = true;
  im.frustumCulled = false;
  sculptor.currentGroup.add(im);
}

//hanging or floating cloth with a torn hem
export function addCloth(f, mat, {nu: NU = 40, nv: NV = 26, tear = 0.35, t = 1} = {}) {
  const nu = sculptor.modelDetail < 1 ? max(4, Math.round(NU * 0.4)) : NU;
  const nv = sculptor.modelDetail < 1 ? max(2, Math.round(NV * 0.35)) : NV;
  const p = [];
  const u = [];
  const ix = [];
  const h = Array.from({length: nu + 1}, (_, i) => {
    const x = (i / nu) * 40;
    return (
      1 -
      tear *
        (0.62 * abs(sin(x * 0.55 + t + sin(x * 0.21) * 2)) ** 0.8 +
          0.26 * abs(sin(x * 1.35 + t * 2)) +
          0.12 * random())
    );
  });
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const v = f(i / nu, (j / nv) * h[i]);
      p.push(v.x, v.y, v.z);
      u.push((i / nu) * 1.5, (j / nv) * 2);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      ix.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  addPart(g, mat);
}

export function addHalo(p, s, o = 0.8, blue = 0) {
  if (sculptor.currentHalos) {
    sculptor.currentHalos.push({
      position: p.clone().applyMatrix4(sculptor.currentTransform),
      s,
      o,
      blue,
      tag: sculptor.currentTag
    });
    return;
  }
  const h = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blue ? blueHaloTexture : haloTexture,
      transparent: true,
      opacity: o,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  h.position.copy(p).applyMatrix4(sculptor.currentTransform);
  h.scale.set(s, s, 1);
  sculptor.currentGroup.add(h);
}

const flattenUv = (g, r) => {
  const p = g.attributes.position;
  const u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    u.setXY(i, 0.5 + (p.getX(i) / r) * 0.5, 0.5 + (p.getY(i) / r) * 0.5);
  }
  return g;
};

export function eye(x, y, z, r, dir = vec3(0, 0, 1), ring = 0, slit = 0) {
  const d = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(vec3(0, 0, 1), d);
  const c = vec3(x, y, z);
  addPart(
    flattenUv(sphereShape(r, 32, 24), r)
      .applyQuaternion(q)
      .translate(x, y, z),
    ring ? 'eyeB' : 'eyeA'
  );
  if (slit) {
    addPart(
      sphereShape(r * 0.32, 16, 12)
        .scale(0.35, 1.7, 0.4)
        .applyQuaternion(q)
        .translate(
          ...c
            .clone()
            .addScaledVector(d, r * 0.92)
            .toArray()
        ),
      'dark'
    );
  }
  if (sculptor.modelDetail == 1) {
    addPart(
      sphereShape(r * 0.085, 12, 8).translate(
        ...c
          .clone()
          .addScaledVector(d, r * 0.86)
          .add(vec3(-r * 0.26, r * 0.36, 0))
          .toArray()
      ),
      'spark'
    );
  }
  addHalo(c.clone().addScaledVector(d, r * 1.2), r * 5.2);
}

export const toothShape = (x, y, z, len, r, dir, bend = 0.18) => {
  if (sculptor.currentRig?.jaw) {
    sculptor.currentTag = dir.y > 0 ? 'jaw' : 'head';
  }
  const d = dir.clone().normalize();
  const p = vec3(x, y, z);
  addPart(
    addTaper(
      [
        p.clone().addScaledVector(d, -len * 0.25),
        p
          .clone()
          .addScaledVector(d, len * 0.35)
          .add(vec3(0, 0, bend * len * 0.4)),
        p.clone().addScaledVector(d, len)
      ],
      (t) => r * (1 - t) ** 0.8 + 0.004,
      {sides: 7, seg: 7}
    ),
    'tooth'
  );
  sculptor.currentTag = null;
};

export function addClaws(c, dir, side, n, len, r, mat = 'claw', drop = vec3(0, -1, 0)) {
  for (let i = 0; i < n; i++) {
    const k = n > 1 ? i / (n - 1) - 0.5 : 0;
    const p = c.clone().addScaledVector(side, k * r * n * 2.1);
    const d = dir
      .clone()
      .addScaledVector(side, k * 0.45)
      .normalize();
    addPart(
      addTaper(
        [
          p,
          p
            .clone()
            .addScaledVector(d, len * 0.45)
            .addScaledVector(drop, -len * 0.08),
          p
            .clone()
            .addScaledVector(d, len * 0.8)
            .addScaledVector(drop, len * 0.22),
          p
            .clone()
            .addScaledVector(d, len * 0.95)
            .addScaledVector(drop, len * 0.6)
        ],
        (t) => r * (1 - t) ** 0.75 + 0.008,
        {sides: 7, seg: 12}
      ),
      mat
    );
  }
}

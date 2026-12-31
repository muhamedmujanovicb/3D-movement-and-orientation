//smooth bodies: round shapes melted together into one skin
import * as THREE from 'three';
import {materials} from './materials.js';
import {sculptor} from './state.js';
import {abs, clamp, cos, max, min, sin, vec3} from '../../../models/maths.js';

//organic bodies: smooth blended shapes turned into a mesh (surface nets)
const smoothMinimum = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};

export class Blob {
  constructor() {
    this.l = [];
  }
  ell(x, y, z, a, b, c, k = 0.5, sub = 0, rz = 0) {
    this.l.push({t: 0, x, y, z, a, b, c, k, sub, co: cos(rz), si: sin(rz)});
    return this;
  }
  cap(p, q, r0, r1, k = 0.5, sub = 0) {
    this.l.push({
      t: 1,
      x: p[0],
      y: p[1],
      z: p[2],
      a: q[0] - p[0],
      b: q[1] - p[1],
      c: q[2] - p[2],
      r0,
      r1,
      k,
      sub,
      q: 1 / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2)
    });
    return this;
  }
  two(m, ...a) {
    if (m == 'ell') {
      this.ell(...a);
      const b = [...a];
      b[0] = -b[0];
      if (b[8]) {
        b[8] = -b[8];
      }
      this.ell(...b);
    } else {
      this.cap(...a);
      const [p, q, ...r] = a;
      this.cap([-p[0], p[1], p[2]], [-q[0], q[1], q[2]], ...r);
    }
    return this;
  }
  f(x, y, z) {
    let d = 1000;
    for (const s of this.l) {
      let X = x - s.x;
      let Yy = y - s.y;
      let Z = z - s.z;
      let e;
      if (s.t) {
        const h = clamp((X * s.a + Yy * s.b + Z * s.c) * s.q, 0, 1);
        X -= s.a * h;
        Yy -= s.b * h;
        Z -= s.c * h;
        e = Math.sqrt(X * X + Yy * Yy + Z * Z) - (s.r0 + (s.r1 - s.r0) * h);
      } else {
        if (s.si) {
          const t = X * s.co + Yy * s.si;
          Yy = -X * s.si + Yy * s.co;
          X = t;
        }
        const u = X / s.a;
        const v = Yy / s.b;
        const w = Z / s.c;
        const k0 = Math.sqrt(u * u + v * v + w * w);
        const k1 = Math.sqrt((u / s.a) ** 2 + (v / s.b) ** 2 + (w / s.c) ** 2) || 0.000001;
        e = (k0 * (k0 - 1)) / k1;
      }
      d = s.sub ? -smoothMinimum(-d, e, s.k) : smoothMinimum(d, e, s.k);
    }
    return d;
  }
  n(x, y, z) {
    const e = 0.04;
    const v = vec3(
      this.f(x + e, y, z) - this.f(x - e, y, z),
      this.f(x, y + e, z) - this.f(x, y - e, z),
      this.f(x, y, z + e) - this.f(x, y, z - e)
    );
    return v.lengthSq() ? v.normalize() : vec3(0, 1, 0);
  }
  mesh(lo, hi, h0, mat, col, rough = 0) {
    const h = sculptor.modelDetail < 1 ? h0 * 2.5 : h0;
    const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1);
    const [nx, ny, nz] = N;
    const A = new Float32Array(nx * ny * nz);
    const id = (i, j, k) => i + nx * (j + ny * k);
    const B = 4;
    const R = B * h * 0.9;
    const F = rough
      ? (x, y, z) =>
          this.f(x, y, z) + rough * (sin(x * 3.1 + y * 1.7) * sin(y * 2.9 + z * 2.2) * cos(z * 3.3 - x * 1.4))
      : (x, y, z) => this.f(x, y, z);
    for (let k = 0; k < nz; k += B) {
      for (let j = 0; j < ny; j += B) {
        for (let i = 0; i < nx; i += B) {
          const c = F(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h);
          const far = abs(c) > R * 1.9;
          for (let c2 = k; c2 < min(nz, k + B); c2++) {
            for (let b = j; b < min(ny, j + B); b++) {
              for (let a = i; a < min(nx, i + B); a++) {
                A[id(a, b, c2)] = far ? c : F(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
              }
            }
          }
        }
      }
    }
    const map = new Int32Array(A.length).fill(-1);
    const p = [];
    const ix = [];
    for (let k = 0; k < nz - 1; k++) {
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          let m = 0;
          let n = 0;
          let X = 0;
          let Yy = 0;
          let Z = 0;
          const v = [];
          for (let q = 0; q < 8; q++) {
            const w = A[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
            v.push(w);
            if (w < 0) {
              m |= 1 << q;
            }
          }
          if (m == 0 || m == 255) {
            continue;
          }
          for (let a = 0; a < 8; a++) {
            for (const b of [1, 2, 4]) {
              if (!(a & b)) {
                const c = a | b;
                if (v[a] < 0 != v[c] < 0) {
                  const t = v[a] / (v[a] - v[c]);
                  X += (a & 1) + (b == 1 ? t : 0);
                  Yy += ((a >> 1) & 1) + (b == 2 ? t : 0);
                  Z += (a >> 2) + (b == 4 ? t : 0);
                  n++;
                }
              }
            }
          }
          map[id(i, j, k)] = p.length / 3;
          p.push(lo[0] + (i + X / n) * h, lo[1] + (j + Yy / n) * h, lo[2] + (k + Z / n) * h);
        }
      }
    }
    for (let k = 1; k < nz - 1; k++) {
      for (let j = 1; j < ny - 1; j++) {
        for (let i = 1; i < nx - 1; i++) {
          const s = A[id(i, j, k)] < 0;
          const quad = (a, b, c, d, f) => (f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c));
          if (s != A[id(i + 1, j, k)] < 0) {
            quad(map[id(i, j - 1, k - 1)], map[id(i, j, k - 1)], map[id(i, j, k)], map[id(i, j - 1, k)], s);
          }
          if (s != A[id(i, j + 1, k)] < 0) {
            quad(map[id(i - 1, j, k - 1)], map[id(i - 1, j, k)], map[id(i, j, k)], map[id(i, j, k - 1)], s);
          }
          if (s != A[id(i, j, k + 1)] < 0) {
            quad(map[id(i - 1, j - 1, k)], map[id(i, j - 1, k)], map[id(i, j, k)], map[id(i - 1, j, k)], s);
          }
        }
      }
    }
    const nr = [];
    const cl = [];
    const c = new THREE.Color();
    for (let i = 0; i < p.length; i += 3) {
      const n = this.n(p[i], p[i + 1], p[i + 2]);
      nr.push(n.x, n.y, n.z);
      c.set(col(vec3(p[i], p[i + 1], p[i + 2]), n));
      cl.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setIndex(ix);
    if (sculptor.currentRig) {
      const k = g.clone();
      k.userData = {each: true};
      (sculptor.partBins.get(mat) || sculptor.partBins.set(mat, []).get(mat)).push(k);
      return g;
    }
    const m = new THREE.Mesh(g, materials[mat]);
    m.castShadow = true;
    m.receiveShadow = true;
    sculptor.currentGroup.add(m);
    return g;
  }
}

//turns the sculpted parts into one mesh, or into one mesh per bone
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {materials} from './materials.js';
import {sculptor} from './state.js';
import {clamp, max, vec3} from '../../../models/maths.js';

export function sculpt(build) {
  sculptor.currentGroup = new THREE.Group();
  sculptor.partBins = new Map();
  sculptor.currentTransform = new THREE.Matrix4();
  build();
  for (const [k, gs] of sculptor.partBins) {
    const m = new THREE.Mesh(mergeGeometries(gs), materials[k]);
    m.castShadow = true;
    m.receiveShadow = true;
    m.name = k;
    sculptor.currentGroup.add(m);
  }
  return sculptor.currentGroup;
}

//game versions: the same sculpts, lighter, split into parts that follow a skeleton
export function sculptWithBones(build, bones, q, qf) {
  sculptor.modelDetail = q;
  sculptor.furAmount = qf;
  sculptor.currentRig = {};
  sculptor.currentHalos = [];
  sculptor.partBins = new Map();
  sculptor.currentTransform = new THREE.Matrix4();
  sculptor.currentTag = null;
  const B = bones ? [...bones] : [];
  for (const b of B) {
    sculptor.currentRig[b[0]] = b;
  }
  build();
  if (!bones) {
    for (const k of sculptor.currentRig.order) {
      B.push(sculptor.currentRig[k]);
    }
  }
  const id = (n) =>
    max(
      0,
      B.findIndex((b) => b[0] == n)
    );
  const A = B.map((b) => [vec3(...b[2]), vec3(...b[3])]);
  const d = vec3(0, 0, 0);
  const e = vec3(0, 0, 0);
  const auto = (x, y, z) => {
    const w = A.map(([a, b], i) => {
      d.set(x, y, z).sub(a);
      e.copy(b).sub(a);
      const t = clamp(d.dot(e) / max(0.000001, e.lengthSq()), 0, 1);
      d.addScaledVector(e, -t);
      return [i, 1 / (d.length() + 0.15) ** 5];
    })
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const s = w[0][1] + w[1][1] + w[2][1];
    return [w.map((v) => v[0]), w.map((v) => v[1] / s)];
  };
  const parts = [];
  for (const [mat, gs] of sculptor.partBins) {
    for (const g of gs) {
      const n = g.attributes.position.count;
      const p = g.userData.root || g.attributes.position.array;
      const si = new Uint16Array(n * 4);
      const sw = new Float32Array(n * 4);
      let last = null;
      let lx = 1000000000;
      for (let i = 0; i < n; i++) {
        let I;
        let W;
        if (g.userData.tag) {
          I = [id(g.userData.tag)];
          W = [1];
        } else if (!g.userData.each) {
          last ??= auto(p[0], p[1], p[2]);
          [I, W] = last;
        } else {
          if (p[i * 3] !== lx || !g.userData.root) {
            last = auto(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
          }
          lx = p[i * 3];
          [I, W] = last;
        }
        for (let k = 0; k < I.length; k++) {
          si[i * 4 + k] = I[k];
          sw[i * 4 + k] = W[k];
        }
      }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      if (materials[mat].vertexColors) {
        g.deleteAttribute('uv');
      }
      g.userData = {};
    }
    parts.push([mat, mergeGeometries(gs)]);
  }
  const out = {
    parts,
    bones: B.map((b) => ({name: b[0], parent: b[1], position: b[2]})),
    halos: sculptor.currentHalos
  };
  sculptor.modelDetail = 1;
  sculptor.currentRig = null;
  sculptor.currentHalos = null;
  sculptor.currentTag = null;
  return out;
}

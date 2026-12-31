//the plasma pistol and the lightning hammer
import * as THREE from 'three';
import {addHalo} from './organic.js';
import {addLathe, addPart, addTaper, extrude, transform, withTransform} from './plates.js';
import {random} from '../textures.js';
import {PI, clamp, cos, lerp, sin, vec3} from '../../../models/maths.js';

//a crescent in the xy plane, horns pointing right
export function crescentShape(R, cut = 0.78, off = 0.36) {
  const s = new THREE.Shape();
  const n = 30;
  const X = (1 + off * off - cut * cut) / (2 * off);
  const a = Math.acos(clamp(X, -1, 1));
  const b = Math.acos(clamp((X - off) / cut, -1, 1));
  for (let i = 0; i <= n; i++) {
    const t = lerp(a, 2 * PI - a, i / n);
    s[i ? 'lineTo' : 'moveTo'](cos(t) * R, sin(t) * R);
  }
  for (let i = 1; i < n; i++) {
    const t = lerp(2 * PI - b, b, i / n);
    s.lineTo((off + cos(t) * cut) * R, sin(t) * cut * R);
  }
  s.closePath();
  return s;
}

//plasma pistol: grip at the origin, barrel along +z
export function pistolProp() {
  const Z = (g, z) => g.rotateX(PI / 2).translate(0, 0, z);
  addPart(new THREE.BoxGeometry(0.2, 0.78, 0.3).rotateX(-0.22).translate(0, -0.28, -0.06), 'dnavy');
  for (let i = 0; i < 4; i++) {
    addPart(
      new THREE.BoxGeometry(0.225, 0.05, 0.325)
        .translate(0, 0.24 - i * 0.15, 0)
        .rotateX(-0.22)
        .translate(0, -0.28, -0.06),
      'iron'
    );
  }
  addPart(new THREE.TorusGeometry(0.17, 0.03, 8, 20).rotateY(PI / 2).translate(0, -0.05, 0.27), 'nedge');
  addPart(
    Z(
      addLathe(
        [
          [0.001, -0.42],
          [0.16, -0.4],
          [0.24, -0.28],
          [0.25, 0.35],
          [0.2, 0.5],
          [0.17, 1.2],
          [0.23, 1.26],
          [0.23, 1.38],
          [0.13, 1.4],
          [0.12, 1.2]
        ],
        28
      ),
      0.1
    ).translate(0, 0.24, 0),
    'navy'
  );
  for (const z of [0.62, 0.8, 0.98]) {
    addPart(new THREE.TorusGeometry(0.2, 0.035, 8, 28).translate(0, 0.24, z), 'bglow');
  }
  addPart(
    new THREE.CylinderGeometry(0.115, 0.115, 0.05, 20).rotateX(PI / 2).translate(0, 0.24, 1.36),
    'moon'
  );
  //the glowing cell on top, held by two silver claws
  addPart(new THREE.CapsuleGeometry(0.105, 0.4, 6, 14).rotateX(PI / 2).translate(0, 0.53, 0.12), 'bglow');
  for (const z of [-0.12, 0.34]) {
    addPart(new THREE.TorusGeometry(0.13, 0.035, 8, 22).translate(0, 0.52, z), 'nedge');
  }
  for (const s of [-1, 1]) {
    addPart(
      extrude(crescentShape(0.17), 0.03, 0.008)
        .translate(-0.03, 0.24, 0)
        .rotateY((s * PI) / 2)
        .translate(s * 0.25, 0, 0.06),
      'moon'
    );
    addPart(
      addTaper(
        [vec3(s * 0.14, 0.36, 0.4), vec3(s * 0.27, 0.4, 0.75), vec3(s * 0.2, 0.33, 1.2)],
        (t) => 0.05 * (1 - t) + 0.012,
        {seg: 10}
      ),
      'nedge'
    );
  }
  addHalo(vec3(0, 0.24, 1.5), 0.9, 0.7, 1);
  addHalo(vec3(0, 0.55, 0.12), 0.8, 0.5, 1);
}

//lightning hammer: grip at the origin, head up +y
export function hammerProp() {
  addPart(
    addTaper(
      [vec3(0, -2.2, 0), vec3(0, 0, 0), vec3(0, 3.2, 0), vec3(0, 6, 0)],
      (t) => 0.15 + 0.03 * sin(t * 30) * 0.3,
      {sides: 12, seg: 40}
    ),
    'dnavy'
  );
  for (let i = 0; i < 13; i++) {
    addPart(
      new THREE.TorusGeometry(0.17, 0.032, 6, 18).rotateX(PI / 2 + 0.25).translate(0, -1.5 + i * 0.24, 0),
      'silver'
    );
  }
  addPart(
    addTaper([vec3(0, -2.1, 0), vec3(0, -2.6, 0), vec3(0, -3.2, 0)], (t) => 0.24 * (1 - t) + 0.01, {seg: 8}),
    'silver'
  );
  addPart(new THREE.TorusGeometry(0.24, 0.06, 8, 24).rotateX(PI / 2).translate(0, -2.1, 0), 'nedge');
  withTransform(transform(0, 5.7, 0), () => {
    //two blunt faceted ends either side of a caged storm
    for (const s of [-1, 1]) {
      withTransform(transform(0, 0, 0, 0, s > 0 ? 0 : PI, 0), () => {
        addPart(
          new THREE.CylinderGeometry(1.02, 0.78, 1.15, 8)
            .rotateY(PI / 8)
            .rotateZ(-PI / 2)
            .translate(1.5, 0, 0),
          'navy'
        );
        addPart(
          new THREE.CylinderGeometry(1.16, 1.16, 0.24, 8)
            .rotateY(PI / 8)
            .rotateZ(-PI / 2)
            .translate(2.1, 0, 0),
          'silver'
        );
        addPart(
          new THREE.CylinderGeometry(0.92, 1.08, 0.3, 8)
            .rotateY(PI / 8)
            .rotateZ(-PI / 2)
            .translate(2.35, 0, 0),
          'navy'
        );
        addPart(
          extrude(crescentShape(0.56), 0.05, 0.015)
            .rotateY(PI / 2)
            .translate(2.5, 0, -0.02),
          'moon'
        );
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2 + PI / 4;
          addPart(
            addTaper(
              [
                vec3(1.95, cos(a) * 1.05, sin(a) * 1.05),
                vec3(1.4, cos(a) * 1.5, sin(a) * 1.5),
                vec3(0.7, cos(a) * 1.75, sin(a) * 1.75)
              ],
              (t) => 0.17 * (1 - t) + 0.012,
              {seg: 12}
            ),
            'silver'
          );
          addPart(
            addTaper(
              [
                vec3(1, cos(a) * 0.75, sin(a) * 0.75),
                vec3(0.5, cos(a) * 1, sin(a) * 1),
                vec3(0, cos(a) * 1.02, sin(a) * 1.02)
              ],
              (t) => 0.12,
              {seg: 10}
            ),
            'nedge'
          );
        }
      });
    }
    addPart(new THREE.IcosahedronGeometry(0.74, 1), 'bglow');
    addPart(new THREE.IcosahedronGeometry(0.5, 1), 'moon');
    for (let i = 0; i < 7; i++) {
      const q = [];
      for (let k = 0; k < 6; k++) {
        q.push(
          vec3(random() - 0.5, random() - 0.5, random() - 0.5)
            .normalize()
            .multiplyScalar(0.95 + 0.12 * random())
        );
      }
      addPart(
        addTaper(q, (t) => 0.035, {sides: 5, seg: 20}),
        'moon'
      );
    }
    addPart(
      addTaper([vec3(0, 0.7, 0), vec3(0, 1.5, 0), vec3(0, 2.4, 0)], (t) => 0.26 * (1 - t) + 0.01, {seg: 9}),
      'silver'
    );
    addPart(new THREE.TorusGeometry(0.4, 0.09, 8, 24).rotateX(PI / 2).translate(0, -0.85, 0), 'nedge');
    addHalo(vec3(0, 0, 0), 6, 0.8, 1);
  });
}

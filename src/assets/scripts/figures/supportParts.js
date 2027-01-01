//white plate shared by the two support knights
import {OUTWARD, addLames, flareShape} from './armorParts.js';
import {addPart, addPlate, addTube, ringSurface} from './plates.js';
import {addArms} from './suitParts.js';
import {PI, bellCurve, cos, sin, vec3} from '../../../models/maths.js';

//support knight: white engraved plate, a scarf, a hero's plain longsword
export function addSwirls(at, list, mat = 'gunm', r = 0.019) {
  for (const [x, y, sc, rot, dir] of list) {
    const q = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const a = rot + dir * t * 7.2;
      const R = sc * (1 - t * 0.86);
      q.push(
        at(x + cos(a) * R * 0.5 + dir * sc * 0.35 * t, y + sin(a) * R * 0.6 + sc * 0.7 * (1 - t) ** 2).add(
          vec3(0, 0, 0.02)
        )
      );
    }
    addPart(addTube(q, r, false, 40), mat);
  }
}

export function wrapAround(y, r, mat, n = 5) {
  for (let i = 0; i < n; i++) {
    const q = [];
    const h = y + (i - n / 2) * 0.15;
    const k = r * (1 + 0.1 * sin(i * 2.1)) - (i / n) * 0.14 * r;
    for (let j = 0; j <= 26; j++) {
      const a = (j / 26) * 2 * PI;
      q.push(
        vec3(
          sin(a) * k * 1.16,
          h + 0.12 * sin(a * 2 + i * 1.7) - 0.3 * cos(a) * (0.5 + 0.2 * i) * 0.8,
          cos(a) * k * 1.02 + 0.05 * sin(a * 5 + i)
        )
      );
    }
    addPart(addTube(q, 0.17 + 0.03 * (i % 2), false, 64), mat);
  }
}

export function addBelt(y, rx, rz, mat = 'leather', tilt = 0) {
  const q = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * 2 * PI;
    q.push(vec3(sin(a) * rx, y + tilt * sin(a), cos(a) * rz));
  }
  addPart(addTube(q, 0.075, false, 60), mat);
}

export function addWhiteLimbs(o, k = 1) {
  addArms(o, (q) => {
    q.pad(() => {
      for (let i = 2; i >= 0; i--) {
        const y = -0.22 - i * 0.3;
        const z = 1.3 * k * (1 - 0.1 * i);
        addPlate(
          ringSurface(
            [
              [y - 0.4, 0.8 * z, 0.86 * z],
              [y, 0.74 * z, 0.82 * z],
              [y + 0.2, 0.62 * z, 0.7 * z]
            ],
            {
              x: 0.1,
              a0: OUTWARD - 1.62,
              a1: OUTWARD + 1.62,
              lo: (t) => flareShape(t) - 0.1 * bellCurve(t - OUTWARD, 0.5)
            }
          ),
          {mat: 'wsteel', nu: 46, nv: 7, t: 0.045, trim: 'lo l rr', r: 0.026}
        );
      }
      const f = ringSurface(
        [
          [-0.24, 1.04 * k, 1.12 * k],
          [0.14, 1.05 * k, 1.14 * k],
          [0.5, 0.86 * k, 0.96 * k],
          [0.76, 0.5 * k, 0.58 * k],
          [0.86, 0.02, 0.02]
        ],
        {x: 0.12, lo: (t) => 0.34 * (1 - sin(t)) * 0.5, keel: 0.07, ka: OUTWARD, kw: 0.3}
      );
      addPlate(f, {mat: 'wsteel', closed: true, nu: 84, nv: 24, t: 0.055, trim: 'lo', r: 0.036});
      for (const z of [-0.42, 0.42]) {
        const s = [];
        for (let i = 0; i <= 20; i++) {
          const t = i / 20;
          const a = t * 6;
          const p = f(
            (OUTWARD + z + cos(a) * 0.24 * (1 - t * 0.8) + PI) / (2 * PI),
            0.42 + 0.2 * sin(a) * (1 - t * 0.8)
          );
          s.push(p.addScaledVector(vec3(1, 0.4, 0).normalize(), 0.03));
        }
        addPart(addTube(s, 0.02, false, 30), 'gunm');
      }
    });
    q.fore(() => {
      addLames('wsteel', 0.28, 1, 0.56, 0.26, {pt: 0.5, trim: 'lo'});
    });
  });
}

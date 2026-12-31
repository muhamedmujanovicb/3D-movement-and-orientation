//steel, cloth, bone and glowing red, painted in code
import * as THREE from 'three';
import {blotch, canvas, drawWrapped, random, toTexture} from '../textures.js';
import {clamp, cos, sin} from '../../../models/maths.js';

export const mixColors = (a, b, t) =>
  '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(t, 0, 1)).getHexString();
//painted steel: broad light and dark strokes with pits and nicks, like brushwork
function steelTexture(base, lite, dark, pits, size = 1024) {
  return toTexture(
    canvas(size, (g, n) => {
      g.fillStyle = base;
      g.fillRect(0, 0, n, n);
      blotch(g, n, 70, [dark, lite], 0.05, 0.2, 0.5);
      for (let i = 0; i < 260; i++) {
        const x = random() * n;
        const y = random() * n;
        const r = 8 + random() * 46;
        const c = i % 3 ? dark : lite;
        drawWrapped(g, n, x, y, 60, () => {
          g.rotate(random() * 3 - 0.8);
          g.fillStyle = `rgba(${c},${0.1 + random() * 0.25})`;
          g.beginPath();
          g.moveTo(-r, 0);
          g.quadraticCurveTo(-r * 0.2, -r * 0.35, r, -r * 0.06);
          g.quadraticCurveTo(r * 0.1, r * 0.32, -r, 0);
          g.fill();
        });
      }
      for (let i = 0; i < pits; i++) {
        const x = random() * n;
        const y = random() * n;
        const r = 1.4 + random() ** 3 * 8;
        drawWrapped(g, n, x, y, 14, () => {
          g.fillStyle = 'rgba(10,11,16,.88)';
          g.beginPath();
          for (let a = 0; a < 7; a++) {
            const q = r * (0.6 + random() * 0.6);
            g.lineTo(cos(a * 0.9) * q * 1.25, sin(a * 0.9) * q);
          }
          g.fill();
          g.strokeStyle = `rgba(${lite},.5)`;
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(0, 0, r * 1.1, 0.4, 2);
          g.stroke();
        });
      }
    }),
    true
  );
}

const roughTexture = toTexture(
  canvas(512, (g, n) => {
    g.fillStyle = 'rgb(255,105,235)';
    g.fillRect(0, 0, n, n);
    blotch(g, n, 90, ['255,190,150', '255,60,255'], 0.03, 0.15, 0.45);
  })
);

const clothTexture = (base, l, d) =>
  toTexture(
    canvas(512, (g, n) => {
      g.fillStyle = base;
      g.fillRect(0, 0, n, n);
      blotch(g, n, 50, [l, d], 0.05, 0.25, 0.4);
      for (let i = 0; i < 220; i++) {
        const x = random() * n;
        g.strokeStyle = `rgba(${i % 2 ? l : d},.16)`;
        g.lineWidth = 1 + random() * 5;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + 20 * random() - 10, n * 0.3, x + 20 * random() - 10, n * 0.7, x, n);
        g.stroke();
      }
    }),
    true
  );
const redTexture = toTexture(
  canvas(512, (g, n) => {
    g.fillStyle = '#8e0f16';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 120; i++) {
      const x = random() * n;
      const y = random() * n;
      const r = 34 + random() * 70;
      drawWrapped(g, n, x, y, 110, () => {
        g.rotate(random() * 6);
        g.fillStyle = ['#a5121b', '#7d0c14', '#d8222b', '#4a060c', '#8f1018'][i % 5];
        g.beginPath();
        for (let a = 0; a < 6; a++) {
          const q = r * (0.5 + random() * 0.7);
          g.lineTo(cos(a * 1.05) * q, sin(a * 1.05) * q);
        }
        g.fill();
      });
    }
  }),
  true
);

//a cool glow round every silhouette, as in the paintings
const addRimLight = (m, col, k, pw = 3) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.rc = {value: new THREE.Color(col).multiplyScalar(k)};
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rc;')
      .replace(
        '#include <opaque_fragment>',
        `{float f=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),${pw.toFixed(1)});outgoingLight+=rc*f*(.35+.65*clamp(normal.y*.5+.6,0.,1.))*(${m.vertexColors ? 'min(1.,dot(diffuseColor.rgb,vec3(1.))*4.)' : '1.'});}\n#include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'rim' + pw + m.vertexColors;
  return m;
};

const figureMaterial = (o) => new THREE.MeshStandardMaterial(o);
const steelMaterial = (map, o = {}) =>
  addRimLight(
    figureMaterial({
      map,
      roughnessMap: roughTexture,
      metalnessMap: roughTexture,
      metalness: 0.8,
      roughness: 1,
      ...o
    }),
    '#9fb4d8',
    0.35
  );
export const materials = {
  steel: steelMaterial(steelTexture('#5c6370', '196,206,222', '12,14,20', 260)),
  dsteel: steelMaterial(steelTexture('#3b404c', '158,170,192', '7,8,12', 220)),
  psteel: steelMaterial(steelTexture('#8b919d', '228,234,244', '38,42,54', 620), {roughness: 1.05}),
  edge: steelMaterial(steelTexture('#aab2c0', '244,248,255', '70,76,90', 90)),
  iron: figureMaterial({color: '#23252d', metalness: 0.6, roughness: 0.55}),
  dark: figureMaterial({color: '#050509', roughness: 0.9}),
  mail: figureMaterial({color: '#1b1d25', metalness: 0.5, roughness: 0.6}),
  cloth: addRimLight(
    figureMaterial({map: clothTexture('#23252f', '70,76,96', '8,9,14'), roughness: 0.95, side: 2}),
    '#7f93bb',
    0.28
  ),
  red: addRimLight(
    figureMaterial({map: clothTexture('#6d1219', '176,40,46', '40,6,10'), roughness: 0.9, side: 2}),
    '#ff8a7a',
    0.18
  ),
  leather: figureMaterial({map: clothTexture('#4a3227', '120,84,60', '24,14,10'), roughness: 0.7}),
  gold: figureMaterial({color: '#8d7150', metalness: 0.85, roughness: 0.42}),
  blood: addRimLight(
    figureMaterial({
      map: redTexture,
      emissiveMap: redTexture,
      emissive: '#ff2430',
      emissiveIntensity: 1,
      roughness: 0.35,
      metalness: 0.1
    }),
    '#ff6a5a',
    0.6
  ),
  scrap: figureMaterial({
    color: '#b3101c',
    emissive: '#8a0511',
    emissiveIntensity: 0.75,
    roughness: 0.6,
    side: 2
  }),
  glowred: new THREE.MeshBasicMaterial({color: '#ff2230', side: 2}),
  horn: addRimLight(
    figureMaterial({map: clothTexture('#2b2a33', '96,92,108', '10,9,14'), roughness: 0.5}),
    '#9fb0d6',
    0.4
  ),
  phorn: addRimLight(
    figureMaterial({map: clothTexture('#57505a', '150,138,146', '28,24,30'), roughness: 0.5}),
    '#ffd9d0',
    0.3
  ),
  claw: addRimLight(figureMaterial({color: '#15151b', roughness: 0.32, metalness: 0.2}), '#a9bbe0', 0.5),
  tooth: figureMaterial({map: clothTexture('#cfc6b2', '244,238,222', '128,110,88'), roughness: 0.4}),
  gum: figureMaterial({color: '#3a0a10', roughness: 0.4}),
  tongue: figureMaterial({color: '#7b1a22', roughness: 0.35}),
  nose: addRimLight(figureMaterial({color: '#0b0c10', roughness: 0.22}), '#c5d3ee', 0.5),
  shadow: addRimLight(figureMaterial({color: '#14161f', roughness: 0.7}), '#6d84b8', 0.55, 2.4),
  body: addRimLight(figureMaterial({vertexColors: true, roughness: 0.85}), '#8fa6d2', 0.3),
  fur: addRimLight(figureMaterial({vertexColors: true, roughness: 0.8, side: 2}), '#a9bfe6', 0.16, 2)
};

for (const k of ['steel', 'dsteel', 'psteel', 'edge']) {
  materials[k].roughnessMap = materials[k].metalnessMap = roughTexture;
}

materials.spark = new THREE.MeshBasicMaterial({color: '#ffe9e4'});
//red eyes: a hot ball, a pupil and a halo
const eyeTexture = (ring) =>
  new THREE.MeshBasicMaterial({
    map: toTexture(
      canvas(256, (g, n) => {
        const c = n / 2;
        g.fillStyle = '#7a0010';
        g.fillRect(0, 0, n, n);
        const q = g.createRadialGradient(c, c, 0, c, c, c);
        if (ring) {
          q.addColorStop(0, '#5a0008');
          q.addColorStop(0.16, '#5a0008');
          q.addColorStop(0.2, '#ffd9d4');
          q.addColorStop(0.34, '#ff5a55');
          q.addColorStop(0.5, '#ff1526');
          q.addColorStop(0.62, '#ff9a92');
          q.addColorStop(0.7, '#ff1a2a');
          q.addColorStop(1, '#8c0010');
        } else {
          q.addColorStop(0, '#ff4038');
          q.addColorStop(0.35, '#ff1420');
          q.addColorStop(0.72, '#d40516');
          q.addColorStop(0.92, '#4a0008');
          q.addColorStop(1, '#1a0003');
        }
        g.fillStyle = q;
        g.fillRect(0, 0, n, n);
      }),
      true
    ),
    toneMapped: false
  });
const EYE = [eyeTexture(false), eyeTexture(true)];
materials.eyeA = EYE[0];
materials.eyeB = EYE[1];
export const blueHaloTexture = toTexture(
  canvas(128, (g, n) => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(190,232,255,.85)');
    q.addColorStop(0.25, 'rgba(70,160,255,.4)');
    q.addColorStop(1, 'rgba(20,90,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, n, n);
  }),
  true
);

export const haloTexture = toTexture(
  canvas(128, (g, n) => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,90,80,.85)');
    q.addColorStop(0.25, 'rgba(255,25,35,.4)');
    q.addColorStop(1, 'rgba(255,0,20,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, n, n);
  }),
  true
);

//moon steel: the materials of the dream's side
//vertex colours that glow by themselves where they are red hot
const hotMaterial = (o, k) => {
  const m = figureMaterial({vertexColors: true, ...o});
  const c = new THREE.Color('#a9bfe6').multiplyScalar(0.2);
  m.onBeforeCompile = (s) => {
    s.uniforms.rc = {value: c};
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rc;')
      .replace(
        '#include <opaque_fragment>',
        `{float f=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.4);outgoingLight+=rc*f*(.35+.65*clamp(normal.y*.5+.6,0.,1.));float h=clamp(vColor.r-max(vColor.g,vColor.b)*2.2,0.,1.);outgoingLight+=vColor.rgb*h*${k.toFixed(1)};}\n#include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'hot' + k;
  return m;
};
Object.assign(materials, {
  navy: steelMaterial(steelTexture('#1f3a5b', '92,146,200', '5,10,22', 300), {envMapIntensity: 1.05}),
  nedge: addRimLight(figureMaterial({color: '#7fb0dc', metalness: 0.85, roughness: 0.32}), '#bfe2ff', 0.5),
  dnavy: steelMaterial(steelTexture('#16263f', '70,112,164', '4,8,18', 200)),
  bcloth: addRimLight(
    figureMaterial({map: clothTexture('#142746', '44,84,138', '5,10,22'), roughness: 0.95, side: 2}),
    '#6fa4e0',
    0.3
  ),
  moon: new THREE.MeshBasicMaterial({color: '#e6f7ff', side: 2, toneMapped: false}),
  bglow: new THREE.MeshBasicMaterial({color: '#4fc0ff', side: 2, toneMapped: false}),
  silver: steelMaterial(steelTexture('#8496ab', '222,236,250', '30,40,58', 160)),
  black: steelMaterial(steelTexture('#1d1e26', '92,96,112', '3,3,6', 260)),
  bedge: addRimLight(figureMaterial({color: '#8f97a8', metalness: 0.8, roughness: 0.38}), '#dfe8ff', 0.4),
  pale: steelMaterial(steelTexture('#aeb4c2', '246,250,255', '50,54,68', 120)),
  feather: addRimLight(
    figureMaterial({map: clothTexture('#15161d', '66,70,88', '3,3,6'), roughness: 0.75, side: 2}),
    '#9fb0d8',
    0.3
  ),
  pfeather: addRimLight(
    figureMaterial({map: clothTexture('#5f6676', '190,200,218', '22,24,32'), roughness: 0.7, side: 2}),
    '#dfe9ff',
    0.4
  ),
  hot: addRimLight(
    figureMaterial({
      map: redTexture,
      emissiveMap: redTexture,
      color: '#d8a0a0',
      emissive: '#ff2a1a',
      emissiveIntensity: 1.5,
      roughness: 0.35
    }),
    '#ff7a5a',
    0.45
  ),
  wbody: hotMaterial({roughness: 0.7}, 0.95),
  wfur: hotMaterial({roughness: 0.75, side: 2}, 1)
});

//the armoury: moon knight's upgrades and the two support knights
const suitSteel = (b, l, d, p) => steelMaterial(steelTexture(b, l, d, p, 512), {envMapIntensity: 1.05});
Object.assign(materials, {
  royal: suitSteel('#1c3f8c', '110,164,246', '6,12,38', 60),
  droyal: suitSteel('#122a60', '70,116,200', '4,8,26', 60),
  crag: suitSteel('#22395c', '104,146,198', '5,9,18', 210),
  power: suitSteel('#1f4274', '96,146,212', '6,12,28', 80),
  tblue: suitSteel('#3c618f', '122,164,208', '12,22,40', 90),
  dtblue: suitSteel('#2a4668', '90,126,168', '8,16,30', 90),
  worn: suitSteel('#8a8680', '214,206,192', '40,34,30', 220),
  wsteel: suitSteel('#c6cbd5', '252,253,255', '120,126,140', 38),
  gunm: suitSteel('#30343b', '112,120,132', '8,9,12', 120),
  olive: suitSteel('#6d7480', '172,180,192', '30,34,40', 80),
  suit: figureMaterial({map: clothTexture('#15171d', '46,50,60', '4,5,8'), roughness: 0.8, metalness: 0.15}),
  wcloth: addRimLight(
    figureMaterial({map: clothTexture('#cfd3de', '250,251,255', '150,156,176'), roughness: 0.95, side: 2}),
    '#ffffff',
    0.16
  ),
  gcloth: addRimLight(
    figureMaterial({map: clothTexture('#2a2e38', '78,84,98', '8,9,14'), roughness: 0.95, side: 2}),
    '#9fb0d0',
    0.2
  ),
  cyan: new THREE.MeshBasicMaterial({color: '#36f0ff', side: 2, toneMapped: false}),
  wglow: new THREE.MeshBasicMaterial({color: '#f4fbff', side: 2, toneMapped: false}),
  redtip: addRimLight(figureMaterial({color: '#b3141c', roughness: 0.38, metalness: 0.2}), '#ffb0a0', 0.3)
});

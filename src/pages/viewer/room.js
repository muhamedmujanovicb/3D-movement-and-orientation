//the dark room the figures stand in: light, floor, mist and embers
import * as THREE from 'three';
import {PI, cos, min, sin} from '../../models/maths.js';
import {blotch, canvas, random, toTexture} from '../../assets/scripts/textures.js';

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 400);
scene.fog = new THREE.Fog('#161c26', 45, 130);

export function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({antialias: true});
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio(), 0.03).texture;
  return renderer;
}

//steel only looks like steel when it has something bright to mirror
function studio() {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0.05, 0.065, 0.09);
  const addPanel = (x, y, z, width, height, color, strength) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(strength),
      side: THREE.DoubleSide
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  };
  addPanel(-6, 6, 5, 3.5, 6, '#e6eefc', 8);
  addPanel(8, 3, 2, 1.6, 8, '#9fb7dc', 4);
  addPanel(0, 9, -3, 9, 2.5, '#dfe9ff', 9);
  addPanel(-7, 2, -6, 2, 8, '#8fb0e6', 7);
  addPanel(6, 2, -7, 2, 8, '#ff5a52', 3.2);
  addPanel(0, -8, 0, 18, 18, '#4a1218', 0.9);
  return room;
}

const mainLight = new THREE.DirectionalLight('#eef3ff', 2.5);
mainLight.position.set(-9, 16, 12);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(2048, 2048);
Object.assign(mainLight.shadow.camera, {left: -11, right: 11, top: 15, bottom: -5, near: 1, far: 50});
mainLight.shadow.bias = -0.0004;
mainLight.shadow.normalBias = 0.04;
scene.add(mainLight);

const backLight = new THREE.DirectionalLight('#cfe0ff', 4.2);
backLight.position.set(5, 13, -14);
scene.add(backLight);

const redLight = new THREE.DirectionalLight('#ff4038', 1.15);
redLight.position.set(9, -2, -3);
scene.add(redLight);

//a line-up needs more room than one figure, both for the shadow and the fog
export function makeRoomFor(isLineUp) {
  scene.fog.near = isLineUp ? 150 : 45;
  scene.fog.far = isLineUp ? 400 : 130;
  const half = isLineUp ? 44 : 11;
  Object.assign(mainLight.shadow.camera, {left: -half, right: half, top: isLineUp ? 34 : 15});
  mainLight.shadow.camera.updateProjectionMatrix();
}

const backdrop = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  vertexShader: `varying vec3 p;
    void main() { p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 p;
    float h(vec3 q) { return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n(vec3 q) {
      vec3 i = floor(q), f = fract(q);
      f = f * f * (3. - 2. * f);
      return mix(
        mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y),
        mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y),
        f.z);
    }
    void main() {
      float c = n(p * 3.) * .5 + n(p * 7.) * .3 + n(p * 15.) * .2;
      c = floor(c * 14.) / 14. * .35 + c * .65;
      vec3 k = mix(vec3(.012, .018, .03), vec3(.085, .125, .175), smoothstep(-.05, .8, p.y * .8 + c * .6 - .2));
      k = mix(k, vec3(.07, .01, .018), smoothstep(.2, -.08, p.y) * .85);
      k += vec3(.045, .065, .09) * smoothstep(.5, .75, c) * smoothstep(-.02, .35, p.y);
      gl_FragColor = vec4(k, 1.);
      #include <colorspace_fragment>
    }`
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(180, 32, 24), backdrop));

function paintFloor(context, size) {
  context.fillStyle = '#151922';
  context.fillRect(0, 0, size, size);
  blotch(context, size, 120, ['6,7,11', '44,52,68', '52,12,18'], 0.02, 0.14, 0.4);
  context.strokeStyle = 'rgba(120,135,165,.22)';
  for (let i = 0; i < 300; i++) {
    const x = random() * size;
    const y = random() * size;
    const angle = random() * 2 * PI;
    const length = random() * size * 0.05;
    context.lineWidth = 0.4 + random() * 0.9;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + cos(angle) * length, y + sin(angle) * length);
    context.stroke();
  }
}

const floorMaterial = new THREE.MeshStandardMaterial({
  map: toTexture(canvas(1024, paintFloor), true),
  roughness: 0.95,
  metalness: 0,
  envMapIntensity: 0.35,
  transparent: true,
  color: '#8d93a0'
});
floorMaterial.map.repeat.set(9, 9);
//fade the floor out before its edge shows
floorMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 spot;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nspot = position.xz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 spot;')
    .replace(
      '#include <opaque_fragment>',
      'diffuseColor.a = 1. - smoothstep(16., 58., length(spot));\n#include <opaque_fragment>'
    );
};
const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64).rotateX(-PI / 2), floorMaterial);
floor.receiveShadow = true;
scene.add(floor);

const EMBER_COUNT = 260;
const embers = Array.from({length: EMBER_COUNT}, () => ({
  x: (random() - 0.5) * 26,
  y: random() * 17,
  z: (random() - 0.5) * 22,
  speed: 0.25 + random() * 0.7,
  sway: random() * 7
}));
const emberGeometry = new THREE.BufferGeometry();
const emberSizes = new Float32Array(embers.map((ember) => 0.05 + ember.speed * 0.13));
emberGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EMBER_COUNT * 3), 3));
emberGeometry.setAttribute('size', new THREE.BufferAttribute(emberSizes, 1));
const emberMaterial = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {h: {value: 800}},
  vertexShader: `attribute float size;
    uniform float h;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.);
      gl_Position = projectionMatrix * p;
      gl_PointSize = size * h / max(.1, -p.z);
    }`,
  fragmentShader: `void main() {
      vec2 u = gl_PointCoord - .5;
      float d = abs(u.x * 1.3 + u.y * .5) + abs(u.y * 1.1 - u.x * .35);
      if (d > .42) discard;
      gl_FragColor = vec4(mix(vec3(1., .42, .3), vec3(.9, .06, .1), smoothstep(0., .4, d)), .95);
    }`
});
const emberPoints = new THREE.Points(emberGeometry, emberMaterial);
emberPoints.frustumCulled = false;
scene.add(emberPoints);

export function setEmberSize(height, pixelRatio) {
  emberMaterial.uniforms.h.value = height * pixelRatio * 1.8;
}

function paintMist(context, size) {
  for (let i = 0; i < 60; i++) {
    const x = size * (0.2 + 0.6 * random());
    const y = size * (0.35 + 0.3 * random());
    const gradient = context.createRadialGradient(x, y, 0, x, y, size * (0.08 + 0.16 * random()));
    gradient.addColorStop(0, 'rgba(150,170,200,.09)');
    gradient.addColorStop(1, 'rgba(150,170,200,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
}

const mistTexture = toTexture(canvas(256, paintMist), true);
const mist = Array.from({length: 16}, (_, i) => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({map: mistTexture, transparent: true, depthWrite: false, opacity: 0.3})
  );
  sprite.position.y = 0.7 + random() * 0.9;
  sprite.scale.set(12, 3.4, 1);
  scene.add(sprite);
  return {sprite, angle: (i / 16) * 2 * PI, distance: 5 + random() * 6};
});

let time = 0;
export function updateRoom(dt, stayStill) {
  time += dt;
  const positions = emberGeometry.attributes.position;
  embers.forEach((ember, i) => {
    if (stayStill) {
      positions.setXYZ(i, ember.x, ember.y, ember.z);
      return;
    }
    ember.y = (ember.y + dt * ember.speed * 0.55) % 17;
    const swayX = sin(time * 0.5 * ember.speed + ember.sway) * 0.8;
    const swayZ = cos(time * 0.4 + ember.sway) * 0.6;
    positions.setXYZ(i, ember.x + swayX, ember.y, ember.z + swayZ);
  });
  positions.needsUpdate = true;
  for (const cloud of mist) {
    cloud.angle += dt * 0.02;
    cloud.sprite.position.x = cos(cloud.angle) * cloud.distance;
    cloud.sprite.position.z = sin(cloud.angle) * cloud.distance;
  }
}

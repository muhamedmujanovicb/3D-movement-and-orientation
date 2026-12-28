//the model viewer: pick a figure and look at it from every side
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {PI, cos, lerp, max, min, sin, smoothStep, vec3, wrapAngle} from '../../models/maths.js';
import {sculpt} from '../../assets/scripts/figures/build.js';
import {randomState} from '../../assets/scripts/textures.js';
import {FIGURES, GROUPS, LINE_UPS} from './figures.js';
import {camera, makeRenderer, makeRoomFor, scene, setEmberSize, updateRoom} from './room.js';

const $ = (id) => document.getElementById(id);
const stayStill = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FIRST_FIGURE = 'moon-knight';
const FLIGHT_SECONDS = 0.9;

const renderer = startRenderer();
const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, {
  enableDamping: true,
  enablePan: false,
  minDistance: 4,
  maxDistance: 190,
  maxPolarAngle: 1.62,
  autoRotateSpeed: 1.2
});

const built = {};
let shown = null;
let side = 'front';
let flight = null;

function startRenderer() {
  try {
    const started = makeRenderer();
    $('view').append(started.domElement);
    return started;
  } catch (error) {
    $('msg').textContent =
      'This browser could not start 3D graphics. Try another browser or turn on hardware acceleration.';
    throw error;
  }
}

//sculpting takes a second or two, so each figure is built only when it is first asked for
function modelOf(figure) {
  if (!built[figure.id]) {
    randomState.seed = figure.seed;
    built[figure.id] = sculpt(figure.build);
    scene.add(built[figure.id]);
  }
  return built[figure.id];
}

const find = (id) => FIGURES.find((figure) => figure.id == id) || LINE_UPS.find((lineUp) => lineUp.id == id);

function distanceToFit(height, width) {
  const half = Math.tan((camera.fov * PI) / 360);
  return max((height * 0.58) / half, (width * 0.56) / half / camera.aspect);
}

function viewFrom(name) {
  if (shown.places) {
    const {height, width, middle, x, raise} = shown.view;
    return {
      target: vec3(x, middle, 0),
      distance: distanceToFit(height, width),
      angle: name == 'back' ? PI : 0,
      raise
    };
  }
  if (name == 'face') {
    const [x, y, z, distance] = shown.face;
    return {
      target: vec3(x, y, z),
      distance: max(distance, (distance * 0.8) / camera.aspect),
      angle: shown.turn * 0.8,
      raise: 0.02
    };
  }
  return {
    target: vec3(0, shown.middle, 0),
    distance: distanceToFit(shown.height + 2, shown.width),
    angle: {front: shown.turn, side: -PI / 2, back: PI - 0.4}[name],
    raise: 0.07
  };
}

function lookFrom(name, atOnce) {
  side = name;
  const {target, distance, angle, raise} = viewFrom(name);
  const offset = vec3(sin(angle) * cos(raise), sin(raise), cos(angle) * cos(raise)).multiplyScalar(distance);
  if (atOnce || stayStill) {
    controls.target.copy(target);
    camera.position.copy(offset).add(target);
    flight = null;
    return;
  }
  flight = {
    target,
    offset: new THREE.Spherical().setFromVector3(offset),
    oldTarget: controls.target.clone(),
    oldOffset: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
    done: 0
  };
}

function flyStep(dt) {
  flight.done = min(1, flight.done + dt / FLIGHT_SECONDS);
  const k = smoothStep(flight.done, 0, 1);
  const from = flight.oldOffset;
  const to = flight.offset;
  controls.target.lerpVectors(flight.oldTarget, flight.target, k);
  camera.position
    .setFromSphericalCoords(
      lerp(from.radius, to.radius, k),
      lerp(from.phi, to.phi, k),
      from.theta + wrapAngle(to.theta - from.theta) * k
    )
    .add(controls.target);
  if (flight.done == 1) {
    flight = null;
  }
}

function openGroup(open) {
  GROUPS.forEach((group, i) => {
    $('g-' + i).setAttribute('aria-pressed', group == open);
    group.ids.forEach((id) => ($('m-' + id).hidden = group != open));
  });
}

function show(id) {
  shown = find(id);
  const isLineUp = !!shown.places;
  $('name').textContent = shown.name;
  $('note').textContent = 'Sculpting…';
  $('v-face').disabled = isLineUp;
  $('v-side').disabled = isLineUp;
  openGroup(GROUPS.find((group) => group.ids.includes(id)));
  for (const other of [...FIGURES, ...LINE_UPS]) {
    $('m-' + other.id).setAttribute('aria-pressed', other == shown);
  }
  //let the page draw "Sculpting" first, building the figure blocks everything
  const asked = shown;
  setTimeout(() => {
    if (asked == shown) {
      place(isLineUp ? shown.places : [[id, 0, 0, 1]]);
      makeRoomFor(isLineUp);
      $('note').textContent = shown.note;
      lookFrom('front', true);
    }
  }, 30);
}

function place(places) {
  for (const id in built) {
    built[id].visible = false;
  }
  for (const [id, x, z, size] of places) {
    const model = modelOf(find(id));
    model.visible = true;
    model.position.set(x, 0, z);
    model.scale.setScalar(size);
  }
}

function turnTable(on) {
  controls.autoRotate = on;
  $('spin').textContent = on ? 'Stop turning' : 'Turn';
  $('spin').setAttribute('aria-pressed', on);
}

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  setEmberSize(innerHeight, renderer.getPixelRatio());
  if (shown && !flight) {
    lookFrom(side, true);
  }
}

function makeButtons() {
  $('groups').innerHTML = GROUPS.map(({name}, i) => `<button id="g-${i}">${name}</button>`).join('');
  $('list').innerHTML = GROUPS.flatMap(({ids}) => ids)
    .map((id) => `<button id="m-${id}">${find(id).button || find(id).name}</button>`)
    .join('');
  GROUPS.forEach(({ids}, i) => ($('g-' + i).onclick = () => (location.hash = ids[0])));
  for (const {id} of [...FIGURES, ...LINE_UPS]) {
    $('m-' + id).onclick = () => (location.hash = id);
  }
  for (const name of ['front', 'side', 'back', 'face']) {
    $('v-' + name).onclick = () => {
      turnTable(false);
      lookFrom(name);
    };
  }
  $('spin').onclick = () => turnTable(!controls.autoRotate);
}

//the address says which figure is open, so a link to one of them works. it may hold anything, so check it
function showFromAddress() {
  const id = location.hash.slice(1);
  show(find(id) ? id : FIRST_FIGURE);
}

makeButtons();
turnTable(false);
controls.addEventListener('start', () => {
  flight = null;
  turnTable(false);
});
addEventListener('resize', resize);
addEventListener('hashchange', showFromAddress);
resize();
showFromAddress();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = min(0.05, clock.getDelta());
  updateRoom(dt, stayStill);
  if (flight) {
    flyStep(dt);
  }
  controls.update(dt);
  renderer.render(scene, camera);
});

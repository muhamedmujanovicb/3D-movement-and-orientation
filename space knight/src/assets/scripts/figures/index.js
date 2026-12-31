//the only door into the figures: ask for a weapon, a suit or a whole fighter
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {axeBrute} from './axeBrute.js';
import {bear} from './bear.js';
import {sculpt, sculptWithBones} from './build.js';
import {extendedArmor} from './extendedArmor.js';
import {ghoul} from './ghoul.js';
import {ghoulBrute} from './ghoulBrute.js';
import {moonKnight} from './moonKnight.js';
import {knight} from './nightmareKnight.js';
import {nightmareLord} from './nightmareLord.js';
import {paladinArmor} from './paladinArmor.js';
import {powerArmor} from './powerArmor.js';
import {hammerProp, pistolProp} from './props.js';
import {redBlade} from './redBlade.js';
import {BONES_OF} from './skeletons.js';
import {sculptor} from './state.js';
import {supportGunner} from './supportGunner.js';
import {supportKnight} from './supportKnight.js';
import {rocket, terminatorArmor} from './terminatorArmor.js';
import {werewolf} from './werewolf.js';
import {randomState} from '../textures.js';

function resetSculpt() {
  sculptor.partBins = new Map();
  sculptor.currentTransform = new THREE.Matrix4();
  sculptor.currentTag = null;
}

//one weapon as plain meshes
export function makeProp(name) {
  randomState.seed = 4242;
  return sculpt({pistol: pistolProp, hammer: hammerProp, rocket}[name]);
}

//one suit as loose parts, each named after the joint it hangs on
export function makeSuit(name, detail) {
  randomState.seed = 4242;
  sculptor.figureDetail = detail;
  sculptor.currentRig = {};
  sculptor.currentHalos = [];
  resetSculpt();
  ({reg: moonKnight, ext: extendedArmor, pal: paladinArmor, pow: powerArmor, term: terminatorArmor})[name](
    true
  );
  const groups = new Map();
  for (const [material, list] of sculptor.partBins) {
    for (const g of list) {
      const key = g.userData.tag + '|' + material;
      g.userData = {};
      (groups.get(key) || groups.set(key, []).get(key)).push(g);
    }
  }
  const halos = sculptor.currentHalos;
  sculptor.figureDetail = 1;
  sculptor.currentRig = null;
  sculptor.currentHalos = null;
  sculptor.currentTag = null;
  return {parts: [...groups].map(([key, list]) => [...key.split('|'), mergeGeometries(list)]), halos};
}

//a whole fighter with bones, ready to be animated
export function makeFigure(name, detail, furDetail) {
  randomState.seed = 4242;
  const builders = {
    ghoul,
    brute: ghoulBrute,
    bear,
    knight,
    redBlade,
    axe: axeBrute,
    werewolf,
    lord: nightmareLord,
    sk: supportKnight,
    sg: () => supportGunner(true)
  };
  return sculptWithBones(builders[name], BONES_OF[name] || null, detail, furDetail);
}

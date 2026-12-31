//what is being sculpted right now. only the figures may touch this
import * as THREE from 'three';

export const sculptor = {
  modelDetail: 1,
  figureDetail: 1,
  currentTag: null,
  currentRig: null,
  furAmount: 0.16,
  currentHalos: null,
  currentGroup: null,
  partBins: null,
  currentTransform: new THREE.Matrix4()
};

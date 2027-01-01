//helpers for painting textures onto a canvas
import * as THREE from 'three';

export const randomState = {seed: 7};
export const random = () => (randomState.seed = (randomState.seed * 16807) % 2147483647) / 2147483647;
export function canvas(size, fn) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  fn(c.getContext('2d'), size);
  return c;
}

export function toTexture(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) {
    t.colorSpace = THREE.SRGBColorSpace;
  }
  return t;
}

export function drawWrapped(context, size, x, y, r, fn) {
  for (const dx of [-size, 0, size]) {
    for (const dy of [-size, 0, size]) {
      if (x + dx > -r && x + dx < size + r && y + dy > -r && y + dy < size + r) {
        context.save();
        context.translate(x + dx, y + dy);
        fn();
        context.restore();
      }
    }
  }
}

export function blotch(context, size, count, cols, r0, r1, al) {
  for (let i = 0; i < count; i++) {
    const r = (r0 + random() * (r1 - r0)) * size;
    const x = random() * size;
    const y = random() * size;
    const c = cols[i % cols.length];
    drawWrapped(context, size, x, y, r, () => {
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, r);
      gradient.addColorStop(0, `rgba(${c},${al})`);
      gradient.addColorStop(1, `rgba(${c},0)`);
      context.fillStyle = gradient;
      context.fillRect(-r, -r, 2 * r, 2 * r);
    });
  }
}

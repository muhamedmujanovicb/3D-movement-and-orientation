//a soft round glow, drawn once and reused by everything that shines
import {canvas, toTexture} from './textures.js';

export const glowTexture = toTexture(
  canvas(128, (g, n) => {
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(120,190,255,.95)');
    gradient.addColorStop(0.16, 'rgba(30,110,255,.75)');
    gradient.addColorStop(0.45, 'rgba(20,90,255,.26)');
    gradient.addColorStop(1, 'rgba(0,50,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, n, n);
  }),
  true
);

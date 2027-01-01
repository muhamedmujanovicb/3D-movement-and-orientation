//every sound in the game. there are no audio files, the browser makes them all
import {clamp, exp, lerp, min, sin, smoothStep} from '../../models/maths.js';

//sound: everything is generated in the browser, no audio files
export function makeSound(ax) {
  const FV = {n: 0};
  const BX = {i: 3};
  let out = null;
  const master = ax.createGain();
  const lim = ax.createDynamicsCompressor();
  lim.threshold.value = -14;
  lim.ratio.value = 8;
  lim.attack.value = 0.002;
  lim.release.value = 0.18;
  master.connect(lim).connect(ax.destination);
  const room = ax.createConvolver();
  const wet = ax.createGain();
  {
    const n = (ax.sampleRate * 2.1) | 0;
    const b = ax.createBuffer(2, n, ax.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let y = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        y += (Math.random() * 2 - 1 - y) * (0.65 - 0.5 * t);
        d[i] = y * (1 - t) ** 3.4;
      }
    }
    room.buffer = b;
  }
  wet.gain.value = 0;
  master.connect(room).connect(wet).connect(lim);
  const buf = ax.createBuffer(1, ax.sampleRate * 3, ax.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = Math.random() * 2 - 1;
  }
  const r = (a, b) => a + Math.random() * (b - a);
  const env = (t, a, g, dec) => {
    const n = ax.createGain();
    n.gain.setValueAtTime(0.0001, t);
    n.gain.linearRampToValueAtTime(g, t + a);
    n.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
    n.connect(out || master);
    return n;
  };
  const hiss = (t, type, f0, f1, q, a, g, dec) => {
    const s = ax.createBufferSource();
    const f = ax.createBiquadFilter();
    s.buffer = buf;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + a + dec);
    s.connect(f).connect(env(t, a, g, dec));
    s.start(t, r(0, 1.5));
    s.stop(t + a + dec + 0.05);
  };
  const tone = (t, type, f0, f1, a, g, dec) => {
    const o = ax.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + a + dec);
    o.connect(env(t, a, g, dec));
    o.start(t);
    o.stop(t + a + dec + 0.05);
  };
  const clank = (t, f, g, dec) =>
    [1, 1.47, 2.09, 2.83, 3.91].forEach((k, i) =>
      tone(t, 'sine', f * k * r(0.985, 1.015), f * k * 0.99, 0.001, g / (1 + i * 0.7), dec / (1 + i * 0.45))
    );
  //rocket fire: deep brown noise pushed into distortion, a slow flutter, and a layer of random crackles
  const fill = (sec, f) => {
    const b = ax.createBuffer(1, ax.sampleRate * sec, ax.sampleRate);
    const c = b.getChannelData(0);
    f(c);
    return b;
  };
  const brown = fill(4, (c) => {
    let y = 0;
    for (let i = 0; i < c.length; i++) {
      y = (y + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      c[i] = y * 3.5;
    }
    for (let i = 0; i < 2000; i++) {
      c[c.length - 1 - i] *= i / 2000;
      c[i] *= i / 2000;
    }
  });
  const crack = fill(5, (c) => {
    for (let n = 0; n < 420; n++) {
      const p = r(0, c.length - 3000) | 0;
      const g = Math.random() ** 3;
      const l = r(40, 520);
      for (let i = 0; i < l * 5; i++) {
        c[p + i] += (Math.random() * 2 - 1) * g * exp(-i / l);
      }
    }
  });
  const flut = fill(4, (c) => {
    let y = 0;
    let z = 0;
    for (let i = 0; i < c.length; i++) {
      if (i % 700 == 0) {
        z = Math.random() * 2 - 1;
      }
      y += (z - y) * 0.0012;
      c[i] = y;
    }
  });
  const shape = ax.createWaveShaper();
  shape.curve = Float32Array.from({length: 1025}, (_, i) => Math.tanh((i / 512 - 1) * 3.2));
  const fire = (() => {
    const g = ax.createGain();
    const lp = ax.createBiquadFilter();
    const mod = ax.createGain();
    const play = (b, k) => {
      const s = ax.createBufferSource();
      const v = ax.createGain();
      s.buffer = b;
      s.loop = true;
      v.gain.value = k;
      s.connect(v);
      s.start(0, r(0, 2));
      return v;
    };
    g.gain.value = 0;
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    lp.Q.value = 0.5;
    mod.gain.value = 0.72;
    play(flut, 0.75).connect(mod.gain);
    play(brown, 1.5).connect(shape);
    shape.connect(lp).connect(mod).connect(g);
    const hp = ax.createBiquadFilter();
    const cg = ax.createGain();
    hp.type = 'bandpass';
    hp.frequency.value = 1300;
    hp.Q.value = 0.45;
    cg.gain.value = 0;
    play(crack, 1).connect(hp).connect(cg).connect(master);
    g.connect(master);
    return {g: g.gain, f: lp.frequency, c: cg.gain};
  })();
  const servo = (t, f0, f1, g, d) => {
    const f = ax.createBiquadFilter();
    const n = env(t, 0.03, g, d);
    f.type = 'bandpass';
    f.frequency.value = 1100;
    f.Q.value = 1.4;
    f.connect(n);
    for (const k of [1, 1.503]) {
      const o = ax.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f0 * k, t);
      o.frequency.linearRampToValueAtTime(f1 * k, t + d * 0.6);
      o.frequency.linearRampToValueAtTime(f0 * k * 0.8, t + d);
      o.connect(f);
      o.start(t);
      o.stop(t + d + 0.1);
    }
  };
  const tick = (t, f, g) => {
    hiss(t, 'bandpass', f, f * 0.8, 5, 0.001, g * 2.2, 0.028);
    tone(t, 'square', f * 0.5, f * 0.42, 0.001, g * 0.22, 0.022);
  };
  const loop = (type, f, q) => {
    const s = ax.createBufferSource();
    const b = ax.createBiquadFilter();
    const g = ax.createGain();
    s.buffer = buf;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(master);
    s.start(0, r(0, 2));
    return {b, g};
  };
  const jet = loop('bandpass', 2400, 0.5);
  const wind = loop('bandpass', 420, 0.8);
  const torch = (() => {
    const s = ax.createBufferSource();
    const f = ax.createBiquadFilter();
    const g = ax.createGain();
    s.buffer = crack;
    s.loop = true;
    s.playbackRate.value = 0.7;
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 0.4;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(master);
    s.start(0, 1);
    return g;
  })();
  const burn = loop('lowpass', 240, 0.5);
  const desert = loop('bandpass', 260, 0.7);
  const dread = (() => {
    const g = ax.createGain();
    const l = ax.createBiquadFilter();
    const w = ax.createOscillator();
    const wg = ax.createGain();
    g.gain.value = 0;
    l.type = 'lowpass';
    l.frequency.value = 170;
    w.frequency.value = 0.11;
    wg.gain.value = 70;
    w.connect(wg).connect(l.frequency);
    w.start();
    for (const f of [36.7, 38.9, 55.2, 73.1]) {
      const o = ax.createOscillator();
      const q = ax.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      q.gain.value = 0.22;
      o.connect(q).connect(l);
      o.start();
    }
    l.connect(g).connect(master);
    return g.gain;
  })();
  const to = (p, v, k = 0.07) => p.setTargetAtTime(v, ax.currentTime, k);
  return {
    master,
    burst(v = 1, t = ax.currentTime) {
      const bus = ax.createGain();
      const old = out;
      bus.gain.value = v;
      bus.connect(master);
      out = bus;
      //boom, three splitting cracks, a spray of planks, iron fittings ringing off the floor
      tone(t, 'sine', 150, 28, 0.002, 1, 0.6);
      tone(t, 'triangle', 88, 40, 0.002, 0.5, 0.22);
      hiss(t, 'lowpass', 5200, 150, 0.6, 0.001, 1, 0.45);
      for (const [u, f] of [
        [0, 1500],
        [0.035, 980],
        [0.085, 2100],
        [0.15, 760]
      ]) {
        hiss(t + u, 'bandpass', f, f * 0.45, 1.6, 0.0008, 1.5, 0.055);
        hiss(t + u, 'highpass', 3600, 2400, 0.7, 0.0008, 0.42, 0.02);
        tone(t + u, 'square', f * 0.22, f * 0.1, 0.001, 0.16, 0.05);
      }
      for (let i = 0; i < 16; i++) {
        const u = t + Math.random() ** 1.7 * 0.55;
        hiss(
          u,
          'bandpass',
          r(420, 1500),
          r(260, 600),
          r(2, 5),
          0.001,
          r(0.5, 1.2) * (1 - (u - t)),
          r(0.03, 0.11)
        );
      }
      for (let i = 0; i < 14; i++) {
        const u = t + 0.3 + Math.random() * 1.2;
        const g = 1 - (u - t) / 1.7;
        tone(u, 'triangle', r(180, 460), r(110, 210), 0.001, 0.13 * g, 0.07);
        hiss(u, 'bandpass', r(700, 1700), 500, 3, 0.001, 0.3 * g, 0.05);
      }
      clank(t + 0.02, 240, 0.2, 0.8);
      clank(t + 0.62, 510, 0.08, 0.35);
      clank(t + 0.95, 430, 0.05, 0.25);
      out = old;
    },
    plasma(t = ax.currentTime) {
      tone(t, 'sawtooth', 1500, 190, 0.002, 0.2, 0.14);
      tone(t, 'sine', 880, 120, 0.002, 0.5, 0.17);
      hiss(t, 'bandpass', 4200, 900, 1.4, 0.002, 0.55, 0.09);
      tone(t + 0.02, 'sine', 2600, 1400, 0.004, 0.07, 0.16);
    },
    plasmaHit(t = ax.currentTime) {
      hiss(t, 'bandpass', 2600, 320, 1, 0.001, 0.6, 0.13);
      tone(t, 'sine', 420, 70, 0.002, 0.4, 0.13);
    },
    dry(t = ax.currentTime) {
      tick(t, 1700, 0.3);
      tick(t + 0.06, 1100, 0.18);
    },
    gunOut(on, t = ax.currentTime) {
      servo(t, on ? 260 : 420, on ? 520 : 220, 0.16, 0.16);
      tick(t + 0.08, 1900, 0.2);
      if (on) {
        tone(t + 0.12, 'sine', 520, 1240, 0.06, 0.1, 0.22);
      }
    },
    pick(t = ax.currentTime) {
      [660, 990, 1480].forEach((f, i) => tone(t + i * 0.06, 'sine', f, f * 1.01, 0.004, 0.2, 0.28));
      hiss(t, 'bandpass', 1200, 4200, 1.2, 0.05, 0.16, 0.14);
    },
    thunder(v = 1, t = ax.currentTime) {
      hiss(t, 'highpass', 5200, 1600, 0.6, 0.0008, 0.85 * v, 0.07);
      for (let i = 0; i < 9; i++) {
        hiss(
          t + Math.random() * 0.25,
          'bandpass',
          r(1400, 4600),
          r(500, 1200),
          1.4,
          0.001,
          r(0.4, 1) * v,
          r(0.03, 0.09)
        );
      }
      tone(t + 0.01, 'sine', 74, 22, 0.004, 0.95 * v, 1.5);
      const s = ax.createBufferSource();
      const f = ax.createBiquadFilter();
      const n = env(t + 0.03, 0.05, 1.5 * v, 3);
      s.buffer = brown;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1500, t);
      f.frequency.exponentialRampToValueAtTime(90, t + 2.4);
      s.connect(f).connect(n);
      s.start(t + 0.03);
      s.stop(t + 3.2);
    },
    hamSwing(t = ax.currentTime) {
      hiss(t, 'bandpass', 150, 900, 0.9, 0.09, 1.1, 0.3);
      tone(t + 0.08, 'sine', 105, 26, 0.003, 0.78, 0.75);
      hiss(t + 0.08, 'lowpass', 3400, 120, 0.6, 0.002, 0.6, 0.5);
      for (let i = 0; i < 12; i++) {
        const u = t + 0.06 + Math.random() * 0.4;
        hiss(u, 'bandpass', r(2200, 6200), r(900, 2000), 2, 0.0008, r(0.25, 0.75), r(0.015, 0.05));
      }
      clank(t + 0.09, 196, 0.2, 1.3);
    },
    slamBody(t = ax.currentTime) {
      tone(t, 'sine', 118, 26, 0.002, 1, 0.55);
      hiss(t, 'lowpass', 2600, 150, 0.6, 0.002, 0.8, 0.35);
      clank(t + 0.01, 210, 0.24, 0.8);
      clank(t + 0.07, 520, 0.12, 0.4);
    },
    claw(t = ax.currentTime) {
      for (let i = 0; i < 4; i++) {
        hiss(t + i * 0.016, 'bandpass', r(2600, 5200), r(900, 1600), 3.5, 0.004, 0.6, 0.09);
      }
      tone(t + 0.02, 'sine', 130, 44, 0.002, 0.6, 0.16);
      clank(t + 0.02, r(380, 560), 0.16, 0.3);
    },
    redWave(t = ax.currentTime) {
      hiss(t, 'bandpass', 420, 3400, 1.1, 0.05, 0.8, 0.38);
      tone(t, 'sawtooth', 330, 70, 0.01, 0.2, 0.45);
      tone(t, 'sine', 150, 48, 0.005, 0.6, 0.4);
    },
    fireTick(k, t = ax.currentTime) {
      hiss(t, 'bandpass', 260 + 900 * k, 420 + 1500 * k, 1.1, 0.05, 0.22 + 0.5 * k, 0.2);
      hiss(t + r(0, 0.08), 'bandpass', r(1500, 3200), 900, 3, 0.001, 0.12 + 0.3 * k, 0.04);
      tone(t, 'sawtooth', 46 + 70 * k, 52 + 84 * k, 0.05, 0.05 + 0.1 * k, 0.16);
    },
    fireThrow(t = ax.currentTime) {
      hiss(t, 'bandpass', 240, 2100, 0.7, 0.04, 1.2, 0.6);
      tone(t, 'sine', 150, 46, 0.006, 0.7, 0.5);
      hiss(t + 0.05, 'lowpass', 900, 200, 0.6, 0.05, 0.6, 0.8);
    },
    fireBoom(v = 1, t = ax.currentTime) {
      tone(t, 'sine', 104, 22, 0.002, 1 * v, 1.1);
      hiss(t, 'lowpass', 4600, 110, 0.6, 0.001, 1 * v, 0.9);
      hiss(t + 0.05, 'bandpass', 800, 220, 0.6, 0.08, 0.5 * v, 1.3);
      for (let i = 0; i < 10; i++) {
        hiss(t + 0.1 + Math.random() * 0.9, 'bandpass', r(900, 2800), 600, 3, 0.001, r(0.1, 0.3) * v, 0.05);
      }
    },
    heavy(t = ax.currentTime) {
      tone(t, 'square', 210, 48, 0.001, 0.5, 0.09);
      tone(t, 'sine', 120, 38, 0.001, 0.9, 0.14);
      hiss(t, 'lowpass', 3800, 300, 0.7, 0.0008, 0.9, 0.08);
      hiss(t + 0.03, 'bandpass', 900, 300, 0.8, 0.004, 0.3, 0.16);
      clank(t + 0.05, 620, 0.035, 0.09);
    },
    flameTick(t = ax.currentTime) {
      hiss(t, 'bandpass', 420, 300, 0.6, 0.05, 0.62, 0.2);
      hiss(t, 'lowpass', 190, 120, 0.7, 0.04, 0.7, 0.22);
      hiss(t + r(0, 0.06), 'bandpass', r(1400, 3200), 900, 2, 0.002, 0.12, 0.05);
    },
    steam(t = ax.currentTime) {
      hiss(t, 'highpass', 2600, 5200, 0.7, 0.02, 0.4, 0.8);
      clank(t, 340, 0.07, 0.2);
    },
    rocket(t = ax.currentTime) {
      tone(t, 'sine', 90, 40, 0.002, 0.6, 0.18);
      hiss(t, 'bandpass', 500, 2400, 0.8, 0.05, 0.9, 0.8);
      hiss(t + 0.1, 'lowpass', 900, 240, 0.7, 0.1, 0.6, 1.1);
    },
    plasmaFar(v = 1, t = ax.currentTime) {
      tone(t, 'sawtooth', 1150, 240, 0.002, 0.13 * v, 0.12);
      tone(t, 'sine', 700, 130, 0.002, 0.3 * v, 0.14);
      hiss(t, 'bandpass', 3000, 800, 1.4, 0.002, 0.25 * v, 0.08);
    },
    allyHit(v = 1, t = ax.currentTime) {
      hiss(t, 'bandpass', 2600, 700, 2, 0.001, 0.7 * v, 0.09);
      clank(t, 460, 0.1 * v, 0.18);
      tone(t, 'triangle', 180, 70, 0.001, 0.4 * v, 0.1);
    },
    allySwing(v = 1, t = ax.currentTime) {
      hiss(t, 'bandpass', 700, 2300, 1.6, 0.05, 0.4 * v, 0.12);
    },
    allyDown(v = 1, t = ax.currentTime) {
      for (const [i, f] of [392, 311, 233].entries()) {
        tone(t + i * 0.16, 'triangle', f, f * 0.98, 0.02, 0.22 * v, 0.5);
      }
      clank(t, 230, 0.2 * v, 0.5);
      hiss(t + 0.3, 'lowpass', 1200, 200, 0.6, 0.05, 0.4 * v, 0.6);
    },
    recruit(v = 1, t = ax.currentTime) {
      for (const [i, f] of [523, 659, 784, 1047].entries()) {
        tone(t + i * 0.07, 'triangle', f, f, 0.01, 0.16 * v, 0.6);
      }
      hiss(t, 'lowpass', 2400, 120, 0.6, 0.001, 0.9 * v, 0.5);
      tone(t, 'sine', 88, 34, 0.002, 0.7 * v, 0.4);
      clank(t + 0.2, 420, 0.12 * v, 0.4);
    },
    armorUp(t = ax.currentTime) {
      for (const [i, f] of [196, 247, 294, 392, 494, 587].entries()) {
        tone(t + i * 0.22, 'triangle', f, f * 1.005, 0.25, 0.075, 2.2 - i * 0.18);
        tone(t + i * 0.22, 'sine', f * 2, f * 2.01, 0.3, 0.035, 2 - i * 0.18);
      }
      hiss(t, 'bandpass', 300, 5200, 1.2, 1.1, 0.35, 0.4);
      for (let i = 0; i < 7; i++) {
        clank(t + 1.35 + i * 0.12, 300 + i * 70, 0.1, 0.32);
      }
      tone(t + 1.38, 'sine', 70, 30, 0.002, 0.6, 0.9);
      hiss(t + 1.38, 'highpass', 1800, 6000, 0.6, 0.002, 0.3, 1.1);
    },
    title(t = ax.currentTime) {
      tone(t, 'sine', 62, 40, 0.004, 0.95, 2.2);
      tone(t, 'triangle', 93, 92, 0.02, 0.28, 2.4);
      tone(t, 'triangle', 139, 138, 0.05, 0.16, 2.4);
      hiss(t, 'lowpass', 700, 60, 0.6, 0.002, 0.7, 1.4);
      tone(t + 0.02, 'sine', 1240, 1238, 0.004, 0.05, 2.2);
    },
    redDash(t = ax.currentTime) {
      hiss(t, 'bandpass', 300, 2600, 0.8, 0.03, 1.1, 0.5);
      tone(t, 'sine', 180, 40, 0.004, 0.8, 0.5);
    },
    redZap(v = 1, t = ax.currentTime) {
      hiss(t, 'highpass', 4200, 1500, 0.6, 0.0008, 0.6 * v, 0.06);
      for (let i = 0; i < 5; i++) {
        hiss(
          t + Math.random() * 0.14,
          'bandpass',
          r(1200, 3800),
          r(400, 1000),
          1.5,
          0.001,
          r(0.3, 0.8) * v,
          r(0.03, 0.08)
        );
      }
      tone(t, 'sine', 88, 24, 0.003, 0.8 * v, 0.9);
    },
    hamEnd(t = ax.currentTime) {
      for (let i = 0; i < 8; i++) {
        hiss(t + i * 0.05, 'bandpass', r(1800, 4200), 900, 2, 0.001, 0.3 * (1 - i / 8), 0.04);
      }
      tone(t, 'sine', 640, 90, 0.01, 0.3, 0.6);
    },
    orbHit(v = 1, t = ax.currentTime) {
      [1244, 1865, 2489, 3322].forEach((f, i) =>
        tone(t, 'sine', f * r(0.995, 1.005), f * 0.996, 0.001, (0.2 * v) / (1 + i * 0.6), 1.1 / (1 + i * 0.4))
      );
      hiss(t, 'highpass', 4200, 3000, 0.7, 0.001, 0.16 * v, 0.05);
      tone(t, 'sine', 190, 90, 0.002, 0.3 * v, 0.2);
    },
    orbBreak(t = ax.currentTime) {
      for (let i = 0; i < 46; i++) {
        const u = t + Math.random() ** 2 * 1.6;
        const f = r(1400, 5600);
        tone(u, 'sine', f, f * 0.99, 0.001, 0.12 * (1 - (u - t) / 2), r(0.1, 0.6));
        hiss(u, 'highpass', r(3000, 7000), 3000, 1, 0.001, 0.16 * (1 - (u - t) / 2), 0.04);
      }
      tone(t, 'sine', 130, 24, 0.003, 1, 1.8);
      hiss(t, 'lowpass', 5200, 140, 0.6, 0.001, 0.8, 0.8);
    },
    step(hard, t = ax.currentTime) {
      const g = lerp(0.4, 0.66, hard);
      tone(t, 'sine', r(92, 108), 42, 0.003, g, 0.17);
      hiss(t, 'lowpass', 900, 260, 0.6, 0.004, g * 0.7, 0.13);
      hiss(t + 0.03, 'bandpass', r(2300, 3100), 1500, 0.8, 0.012, g * 0.14, 0.12);
      clank(t + 0.006, r(205, 245), g * 0.17, 0.3);
      clank(t + r(0.05, 0.07), r(520, 640), g * 0.09, 0.16);
    },
    //joints cranking as a leg comes through: motor whine, ratchet teeth, then a latch
    crank(hard, t = ax.currentTime) {
      const d = lerp(0.3, 0.17, hard);
      const n = hard > 0.5 ? 4 : 6;
      const b = r(0.94, 1.06);
      servo(t, 150 * b, 265 * b, 0.36, d);
      for (let i = 0; i < n; i++) {
        tick(t + (i / n) * d + r(0, 0.008), (1500 + i * 130) * b, 0.24);
      }
      clank(t + d, r(400, 460), 0.17, 0.16);
    },
    ready(t = ax.currentTime) {
      servo(t, 230, 420, 0.12, 0.14);
      tick(t + 0.05, 2100, 0.07);
    },
    swing(i, t = ax.currentTime) {
      const k = [1, 1.15, 0.72][i];
      hiss(t, 'bandpass', 380 * k, 2300 * k, 1.1, 0.075, 1.5, 0.15);
      hiss(t + 0.02, 'bandpass', 2600 * k, 5200 * k, 2.4, 0.06, 0.36, 0.12);
      [1870, 2790, 4130].forEach((f, q) =>
        tone(t + 0.05, 'sine', f * k, f * k * 0.985, 0.03, 0.05 / (q + 1), 0.5)
      );
      servo(t, 300 * k, 170 * k, 0.12, 0.2);
    },
    smash(t = ax.currentTime) {
      tone(t, 'sine', 120, 28, 0.002, 1, 0.6);
      hiss(t, 'lowpass', 3800, 130, 0.6, 0.002, 0.95, 0.65);
      clank(t, 315, 0.2, 1.1);
      clank(t + 0.008, 787, 0.1, 0.8);
      hiss(t + 0.1, 'bandpass', 2200, 700, 0.6, 0.08, 0.16, 0.7);
    },
    jump(t = ax.currentTime) {
      tone(t, 'sine', 70, 150, 0.02, 0.35, 0.2);
      hiss(t, 'bandpass', 420, 1500, 0.8, 0.03, 0.4, 0.35);
      clank(t, 300, 0.05, 0.15);
    },
    ignite(t = ax.currentTime) {
      clank(t, 820, 0.05, 0.08);
      clank(t + 0.06, 560, 0.06, 0.1);
      tone(t + 0.1, 'sine', 150, 44, 0.004, 0.7, 0.35);
      hiss(t + 0.1, 'lowpass', 3200, 420, 0.7, 0.012, 0.75, 0.5);
      hiss(t + 0.1, 'bandpass', 700, 2400, 0.8, 0.05, 0.3, 0.4);
    },
    cut(t = ax.currentTime) {
      hiss(t, 'bandpass', 1800, 260, 0.9, 0.01, 0.3, 0.35);
      clank(t + 0.1, 360, 0.06, 0.2);
      clank(t + 0.17, 290, 0.05, 0.18);
    },
    dash(t = ax.currentTime) {
      tone(t, 'sine', 165, 34, 0.003, 0.95, 0.5);
      hiss(t, 'highpass', 2500, 1200, 0.5, 0.001, 0.4, 0.05);
      const s = ax.createBufferSource();
      const w = ax.createWaveShaper();
      const f = ax.createBiquadFilter();
      const b = ax.createGain();
      const n = env(t, 0.025, 0.85, 0.75);
      s.buffer = brown;
      b.gain.value = 2.4;
      w.curve = shape.curve;
      f.type = 'lowpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(400, t);
      f.frequency.exponentialRampToValueAtTime(5200, t + 0.07);
      f.frequency.exponentialRampToValueAtTime(220, t + 0.75);
      s.connect(b).connect(w).connect(f).connect(n);
      s.start(t, r(0.1, 2));
      s.stop(t + 0.9);
      hiss(t + 0.02, 'bandpass', 900, 3800, 0.7, 0.05, 0.38, 0.3);
      clank(t, 260, 0.07, 0.2);
    },
    land(k, t = ax.currentTime) {
      tone(t, 'sine', lerp(100, 78, k), 30, 0.003, lerp(0.55, 1, k), lerp(0.25, 0.6, k));
      hiss(t, 'lowpass', lerp(900, 1500, k), 120, 0.6, 0.004, lerp(0.4, 0.85, k), lerp(0.25, 0.7, k));
      clank(t + 0.012, 250, lerp(0.05, 0.12, k), lerp(0.2, 0.45, k));
      clank(t + 0.09, 410, 0.05 * k + 0.01, 0.2);
      hiss(t + 0.08, 'bandpass', 2400, 900, 0.6, 0.08, 0.13 * k + 0.02, 0.6);
    },
    //monster voices: a buzzing throat shaped by mouth resonances, roughened, wobbled and placed left or right
    foeGap(k) {
      return {
        ghoul: r(1.6, 4.5),
        brute: r(3, 6),
        bear: r(0.4, 0.95),
        knight: r(4, 8),
        red: r(3, 6),
        axe: r(3.5, 6),
        wolf: r(2, 4),
        lord: r(6, 11)
      }[k];
    },
    foe(k, what, vol, pan, t = ax.currentTime) {
      if (FV.n > 13 && what != 'die' && what != 'attack') {
        return;
      }
      FV.n++;
      setTimeout(() => FV.n--, 900);
      const pn = ax.createStereoPanner();
      const bus = ax.createGain();
      pn.pan.value = pan;
      bus.gain.value =
        vol *
        ({wolf: 1.35, lord: 1.4, ghoul: 1.9, knight: 1.9, red: 1.8, brute: 1.4}[k] || 1.15) *
        (what == 'talk' && (k == 'knight' || k == 'red') ? 1.7 : 1);
      bus.connect(pn).connect(master);
      const growl = (t, d, f, form, o = {}) => {
        const {
          n = 0.35,
          am = 0,
          ad = 0.6,
          vib = 0,
          vd = 60,
          g = 0.5,
          drive = 5,
          type = 'sawtooth',
          atk = 0.04
        } = o;
        const osc = ax.createOscillator();
        const mix = ax.createGain();
        const sh = ax.createWaveShaper();
        const en = ax.createGain();
        const amp = ax.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f[0], t);
        f.forEach((v, i) => i && osc.frequency.exponentialRampToValueAtTime(v, t + (d * i) / (f.length - 1)));
        const ns = ax.createBufferSource();
        const ng = ax.createGain();
        ns.buffer = buf;
        ng.gain.value = n;
        ns.connect(ng).connect(mix);
        osc.connect(mix);
        mix.gain.value = (1 / drive) * 2.2;
        sh.curve = shape.curve;
        mix.connect(sh);
        for (const [hz, q, a] of form) {
          const b = ax.createBiquadFilter();
          const l = ax.createGain();
          b.type = 'bandpass';
          b.frequency.setValueAtTime(hz * r(0.93, 1.07), t);
          b.frequency.linearRampToValueAtTime(hz * r(0.8, 1.2), t + d);
          b.Q.value = q;
          l.gain.value = a;
          sh.connect(b).connect(l).connect(amp);
        }
        if (vib) {
          const l = ax.createOscillator();
          const a = ax.createGain();
          l.frequency.value = vib * r(0.85, 1.15);
          a.gain.value = vd;
          l.connect(a).connect(osc.detune);
          l.start(t);
          l.stop(t + d + 0.1);
        }
        if (am) {
          const l = ax.createOscillator();
          const a = ax.createGain();
          l.type = 'square';
          l.frequency.setValueAtTime(am * r(0.8, 1.2), t);
          l.frequency.linearRampToValueAtTime(am * r(0.6, 1.3), t + d);
          a.gain.value = ad * 0.5;
          amp.gain.value = 1 - ad * 0.5;
          l.connect(a).connect(amp.gain);
          l.start(t);
          l.stop(t + d + 0.1);
        }
        en.gain.setValueAtTime(0.0001, t);
        en.gain.linearRampToValueAtTime(g, t + atk);
        en.gain.setValueAtTime(g, t + d * 0.65);
        en.gain.exponentialRampToValueAtTime(0.0001, t + d);
        amp.connect(en).connect(bus);
        osc.start(t);
        ns.start(t, r(0, 1.5));
        osc.stop(t + d + 0.1);
        ns.stop(t + d + 0.1);
      };
      const to2 = (fn) => {
        const old = out;
        out = bus;
        fn();
        out = old;
      };
      const j = r(0.9, 1.12);
      const TH = {
        ghoul: [
          [520, 5, 1],
          [1300, 6, 0.75],
          [2600, 6, 0.45]
        ],
        brute: [
          [240, 4, 1],
          [640, 5, 0.6],
          [1450, 5, 0.28]
        ],
        bear: [
          [950, 3, 1],
          [1950, 4, 0.95],
          [3400, 5, 0.65]
        ],
        low: [
          [210, 3, 1],
          [520, 4, 0.6],
          [1100, 5, 0.25]
        ],
        helm: [
          [330, 7, 1],
          [820, 8, 0.6],
          [1650, 8, 0.3]
        ],
        axe: [
          [150, 3, 1],
          [380, 4, 0.8],
          [800, 5, 0.3]
        ]
      };
      if (what == 'spawn') {
        to2(() => {
          hiss(t, 'lowpass', 240, 1500, 0.7, 0.7, 0.5, 0.5);
          tone(t, 'sine', 48, 92, 0.6, 0.35, 0.5);
        });
        if (k != 'bear') {
          growl(t + 0.5, 0.8, [70 * j, 110 * j, 60 * j], TH.low, {n: 0.7, am: 18, g: 0.35, atk: 0.3});
        }
        return;
      }
      if (what == 'step') {
        to2(() => {
          if (k == 'wolf') {
            tone(t, 'sine', 68, 24, 0.003, 0.95, 0.26);
            hiss(t, 'lowpass', 520, 110, 0.6, 0.004, 0.4, 0.2);
          } else if (k == 'axe') {
            tone(t, 'sine', 74, 26, 0.003, 0.8, 0.3);
            hiss(t, 'lowpass', 600, 120, 0.6, 0.004, 0.4, 0.22);
            clank(t + 0.02, 165, 0.13, 0.35);
          } else if (k == 'brute') {
            tone(t, 'sine', 66, 34, 0.01, 0.3, 0.2);
            hiss(t, 'lowpass', 500, 200, 0.6, 0.02, 0.2, 0.25);
          } else if (k == 'bear') {
            tone(t, 'sine', 92, 40, 0.003, 0.42, 0.14);
            hiss(t, 'bandpass', 900, 400, 0.8, 0.004, 0.2, 0.08);
          } else if (k == 'ghoul') {
            hiss(t, 'bandpass', 1500 * j, 700, 1.2, 0.003, 0.14, 0.06);
          } else {
            tone(t, 'sine', 100, 46, 0.003, 0.25, 0.12);
            clank(t, 300 * j, 0.055, 0.15);
            hiss(t, 'bandpass', 2600, 1500, 1, 0.004, 0.07, 0.06);
          }
        });
        return;
      }
      if (what == 'swing') {
        to2(() => {
          const q = {axe: 0.45, red: 1.2, knight: 1.05, brute: 0.6, lord: 0.4, wolf: 0.7}[k] || 1.5;
          hiss(t, 'bandpass', 320 * q, 1900 * q, 1, 0.07, 0.9, 0.16);
          if (k == 'red') {
            [1318, 1760, 2637].forEach((f, i) => tone(t, 'sine', f, f * 1.02, 0.02, 0.06 / (i + 1), 0.6));
          }
          if (k == 'knight') {
            clank(t + 0.05, 900, 0.05, 0.3);
          }
        });
        return;
      }
      if (what == 'smash') {
        to2(() => {
          tone(t, 'sine', k == 'axe' ? 110 : 90, 24, 0.002, k == 'axe' ? 1 : 0.55, 0.55);
          hiss(t, 'lowpass', 3000, 110, 0.6, 0.002, k == 'axe' ? 0.9 : 0.45, 0.5);
          if (k == 'axe') {
            clank(t, 210, 0.22, 1.2);
          }
        });
        return;
      }
      if (what == 'hurt') {
        to2(() => {
          hiss(t, 'lowpass', 2400, 300, 0.8, 0.002, 0.6, 0.1);
          if (['knight', 'red', 'axe'].includes(k)) {
            clank(t, r(420, 620), 0.2, 0.35);
          } else {
            tone(t, 'sine', 150, 60, 0.002, 0.4, 0.12);
          }
        });
        if (Math.random() < 0.6) {
          growl(
            t + 0.02,
            0.25,
            k == 'bear' ? [700, 1100, 500] : k == 'ghoul' ? [260, 380, 180] : [95, 130, 70],
            k == 'bear' ? TH.bear : k == 'ghoul' ? TH.ghoul : TH.low,
            {n: 0.5, g: 0.4}
          );
        }
        return;
      }
      if (k == 'ghoul') {
        if (what == 'die') {
          growl(t, 1, [260 * j, 390 * j, 210 * j, 60], TH.ghoul, {n: 0.6, am: 34, g: 0.6});
        } else if (what == 'attack') {
          growl(t, 0.45, [150 * j, 290 * j, 120 * j], TH.ghoul, {n: 0.55, am: 22, ad: 0.4, g: 0.6});
        } else {
          const c = 2 + ((Math.random() * 4) | 0);
          if (Math.random() < 0.5) {
            for (let i = 0; i < c; i++) {
              growl(t + i * 0.13, 0.11, [190 * j - i * 9, 150 * j - i * 8], TH.ghoul, {
                n: 0.5,
                g: 0.34,
                atk: 0.01
              });
            }
          } else {
            growl(t, 0.8, [95 * j, 130 * j, 85 * j], TH.ghoul, {n: 0.6, am: 27, g: 0.34});
          }
        }
      } else if (k == 'brute') {
        const d = what == 'die' ? 1.9 : what == 'attack' ? 0.85 : 1.5;
        const f = what == 'attack' ? [62, 96, 48] : what == 'die' ? [84, 58, 26] : [52, 63, 44];
        growl(
          t,
          d,
          f.map((v) => v * j),
          TH.brute,
          {n: 0.55, am: 13, g: 0.75}
        );
        growl(
          t + 0.05,
          d * 0.9,
          f.map((v) => v * j * 1.47),
          TH.ghoul,
          {n: 0.9, am: 9, g: 0.24}
        );
        if (what == 'talk') {
          to2(() => {
            for (let i = 0; i < 5; i++) {
              hiss(t + i * r(0.12, 0.24), 'bandpass', r(1800, 3600), r(1500, 3000), 4, 0.03, 0.16, 0.12);
            }
          });
        }
      } else if (k == 'bear') {
        const scream = (t, d, g) => {
          const f = [r(420, 560), r(950, 1250), r(700, 950), r(1150, 1450), r(380, 520)];
          growl(t, d, f, TH.bear, {n: 0.4, vib: 13, vd: 190, g: g, drive: 3, atk: 0.03});
          growl(
            t + 0.02,
            d * 0.95,
            f.map((v) => v * 1.075),
            TH.bear,
            {n: 0.3, vib: 9.5, vd: 240, g: g * 0.6, drive: 3}
          );
          growl(t, d, [95, 135, 80], TH.low, {n: 0.6, am: 21, g: g * 0.55});
        };
        if (what == 'die') {
          scream(t, 0.7, 0.5);
          growl(t + 0.55, 1.6, [620, 300, 120, 45], TH.bear, {n: 0.6, vib: 6, vd: 300, g: 0.55});
        } else if (what == 'attack') {
          growl(t, 0.42, [180, 420, 140], TH.bear, {n: 0.7, am: 25, g: 0.75});
        } else if (what == 'scream') {
          scream(t, 2.2, 0.68);
          growl(
            t + 0.1,
            2,
            [1900, 2600, 2100, 2900, 1500],
            [
              [2600, 3, 1],
              [4200, 4, 0.7]
            ],
            {n: 0.25, vib: 17, vd: 260, g: 0.16, drive: 2}
          );
        } else if (what == 'laugh') {
          let u = t;
          const b = r(520, 640);
          for (let i = 0; i < 11; i++) {
            const q = 1 + 0.55 * sin(i * 0.9) + 0.04 * i;
            const d = 0.105 - 0.004 * i;
            growl(u, 0.085, [b * q * 1.35, b * q * 0.8], TH.bear, {n: 0.3, g: 0.6, atk: 0.006, drive: 3});
            growl(u, 0.085, [b * q * 0.27, b * q * 0.18], TH.low, {n: 0.5, g: 0.5, atk: 0.006});
            u += d + r(0, 0.015);
          }
          growl(u + 0.03, 0.6, [r(1300, 1700), r(500, 700)], TH.bear, {n: 0.6, vib: 15, vd: 300, g: 0.4});
        } else if (Math.random() < 0.5) {
          scream(t, r(0.55, 1.1), 0.46);
        } else {
          const n = 5 + ((Math.random() * 5) | 0);
          const b = r(560, 760);
          for (let i = 0; i < n; i++) {
            growl(t + i * r(0.095, 0.125), 0.09, [b * (1.25 - i * 0.055), b * (0.92 - i * 0.05)], TH.bear, {
              n: 0.35,
              g: 0.42,
              atk: 0.008,
              drive: 3
            });
          }
        }
      } else if (k == 'axe') {
        if (what == 'die') {
          growl(t, 2.4, [62, 84, 40, 20], TH.axe, {n: 0.6, am: 8, g: 0.95});
        } else if (what == 'attack') {
          growl(t, 1.1, [36, 52, 88, 60], TH.axe, {n: 0.45, am: 6, ad: 0.3, g: 0.9, atk: 0.4});
        } else {
          growl(t, 1.9, [38, 47, 33], TH.axe, {n: 0.5, am: 7, g: 0.6, atk: 0.3});
        }
      } else if (k == 'wolf') {
        const W1 = [
          [260, 4, 1],
          [700, 5, 0.7],
          [1500, 5, 0.35]
        ];
        if (what == 'howl' || what == 'howl2') {
          const d = what == 'howl' ? 2.6 : 0.6;
          const f = what == 'howl' ? [150, 330, 410, 395, 300, 170] : [120, 210, 260];
          growl(
            t,
            d,
            f,
            [
              [420, 5, 1],
              [980, 6, 0.7],
              [2100, 6, 0.3]
            ],
            {n: 0.18, vib: 5, vd: 55, g: 0.62, drive: 3, atk: 0.12}
          );
          growl(
            t + 0.03,
            d,
            f.map((v) => v * 0.5),
            W1,
            {n: 0.5, am: 16, g: 0.42, atk: 0.1}
          );
          growl(
            t + 0.06,
            d * 0.95,
            f.map((v) => v * 1.505),
            [
              [900, 5, 1],
              [1800, 6, 0.5]
            ],
            {n: 0.12, vib: 5.5, vd: 60, g: 0.16, drive: 2, atk: 0.2}
          );
        } else if (what == 'die') {
          growl(t, 2.6, [330, 240, 130, 60, 34], W1, {n: 0.6, am: 14, vib: 5, vd: 120, g: 0.9});
          growl(t + 0.05, 2.2, [165, 120, 60, 24], TH.axe, {n: 0.6, am: 9, g: 0.7});
        } else if (what == 'attack') {
          growl(t, 0.6, [95 * j, 185 * j, 80 * j], W1, {n: 0.7, am: 29, g: 1});
          growl(t, 0.6, [48 * j, 92 * j, 40 * j], TH.axe, {n: 0.5, am: 17, g: 0.7});
          for (let i = 0; i < 3; i++) {
            to2(() => hiss(t + 0.05 + i * 0.07, 'bandpass', r(1800, 3000), 900, 3, 0.004, 0.25, 0.05));
          }
        } else {
          growl(t, 1.7, [58 * j, 74 * j, 52 * j], W1, {n: 0.7, am: 24, g: 0.62, atk: 0.2});
          growl(t, 1.7, [29 * j, 37 * j, 26 * j], TH.axe, {n: 0.6, am: 12, g: 0.45, atk: 0.2});
        }
      } else if (k == 'lord') {
        const LT = [
          [180, 5, 1],
          [430, 6, 0.8],
          [900, 7, 0.4],
          [2300, 6, 0.14]
        ];
        if (what == 'laugh') {
          for (let i = 0; i < 7; i++) {
            growl(t + i * 0.24, 0.2, [104 - i * 5, 66 - i * 3], LT, {n: 0.4, g: 0.9, atk: 0.02});
          }
          for (let i = 0; i < 7; i++) {
            growl(t + i * 0.24 + 0.02, 0.2, [52 - i * 2, 33 - i], TH.axe, {n: 0.5, g: 0.7, atk: 0.02});
          }
          to2(() => hiss(t + 1.6, 'bandpass', 300, 120, 1.5, 0.2, 0.3, 0.9));
        } else if (what == 'die') {
          growl(t, 3.8, [120, 170, 90, 48, 24], LT, {n: 0.6, am: 11, vib: 4, vd: 90, g: 1});
          growl(t + 0.1, 3.4, [60, 85, 44, 22], TH.axe, {n: 0.6, am: 7, g: 0.9});
          to2(() =>
            [196, 185, 147, 98].forEach((f, i) => tone(t + i * 0.6, 'triangle', f, f * 0.94, 0.06, 0.22, 1.6))
          );
        } else if (what == 'attack') {
          growl(t, 0.65, [88, 150, 70], LT, {n: 0.45, g: 0.95});
          growl(t, 0.65, [44, 75, 35], TH.axe, {n: 0.5, am: 13, g: 0.7});
        } else if (what == 'hurt2') {
          growl(t, 1.2, [170, 120, 60], LT, {n: 0.6, am: 19, g: 1});
        } else if (what == 'charge') {
          growl(t, 1.5, [44, 70, 150], LT, {n: 0.4, am: 8, g: 0.6, atk: 0.5});
          to2(() => {
            tone(t, 'sawtooth', 55, 330, 1.3, 0.1, 0.25);
            hiss(t, 'bandpass', 300, 3200, 2, 1.35, 0.5, 0.2);
          });
        } else if (what == 'dash') {
          growl(t, 0.7, [60, 120], LT, {n: 0.6, am: 21, g: 0.7, atk: 0.3});
          to2(() => hiss(t, 'bandpass', 400, 2400, 3, 0.6, 0.35, 0.12));
        } else if (what == 'storm') {
          growl(t, 1.6, [70, 110, 90], LT, {n: 0.5, g: 0.8, atk: 0.2});
        } else {
          growl(t, 1.9, [56, 64, 50], LT, {n: 0.75, am: 6, g: 0.5, atk: 0.5});
          to2(() => hiss(t, 'bandpass', 260, 460, 3, 0.8, 0.3, 1));
        }
      } else {
        const red = k == 'red';
        const b = red ? 0.82 : 1;
        if (what == 'die') {
          growl(t, 1.3, [120 * b, 160 * b, 70 * b, 34], TH.helm, {n: 0.6, am: 17, g: 0.7});
          to2(() => {
            for (let i = 0; i < 5; i++) {
              clank(t + 0.25 + i * r(0.09, 0.16), r(260, 620), 0.12, 0.4);
            }
          });
        } else if (what == 'attack') {
          growl(t, 0.55, [92 * b, 150 * b, 80 * b], TH.helm, {n: 0.4, g: 0.7});
        } else {
          to2(() => {
            hiss(t, 'bandpass', 300, 520, 3, 0.45, 0.3, 0.4);
            hiss(t + 1, 'bandpass', 480, 240, 3, 0.3, 0.34, 0.6);
          });
          growl(t + 1, 0.8, [72 * b, 64 * b], TH.helm, {n: 0.7, am: 20, g: 0.26, atk: 0.2});
          if (red) {
            to2(() =>
              [880, 1319, 1760].forEach((f, i) => tone(t + i * 0.05, 'sine', f, f * 0.99, 0.4, 0.035, 1.2))
            );
          }
        }
      }
    },
    foeHit() {
      tone(ax.currentTime, 'sine', 120, 45, 0.002, 0.6, 0.2);
    },
    ouch(n, t = ax.currentTime) {
      const k = clamp(n / 45, 0.2, 1);
      tone(t, 'sine', 150, 48, 0.002, 0.5 + 0.4 * k, 0.24);
      hiss(t, 'lowpass', 2600, 260, 0.7, 0.002, 0.5 + 0.3 * k, 0.14);
      clank(t, 250, 0.13 + 0.1 * k, 0.45);
      clank(t + 0.03, 610, 0.07, 0.25);
    },
    fallen(t = ax.currentTime) {
      tone(t, 'sine', 110, 24, 0.01, 0.9, 2.2);
      clank(t, 150, 0.2, 1.6);
      [392, 370, 330, 262].forEach((f, i) => tone(t + 0.5 + i * 0.5, 'sine', f, f * 0.98, 0.02, 0.13, 1.1));
    },
    night(t = ax.currentTime) {
      for (const [f, g] of [
        [41, 0.36],
        [43.5, 0.27],
        [61.5, 0.22],
        [87, 0.13]
      ]) {
        const o = ax.createOscillator();
        const l = ax.createBiquadFilter();
        const n = env(t, 1.1, g, 2.6);
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f * 0.94, t);
        o.frequency.linearRampToValueAtTime(f, t + 1);
        l.type = 'lowpass';
        l.frequency.setValueAtTime(90, t);
        l.frequency.linearRampToValueAtTime(620, t + 1.1);
        l.frequency.linearRampToValueAtTime(110, t + 3.6);
        o.connect(l).connect(n);
        o.start(t);
        o.stop(t + 3.9);
      }
      hiss(t, 'bandpass', 180, 1400, 1.2, 1.3, 0.3, 1.2);
      tone(t + 1.1, 'sine', 62, 24, 0.004, 0.72, 1.6);
    },
    dawn(t = ax.currentTime) {
      [523, 659, 784, 1047, 1319].forEach((f, i) => {
        tone(t + i * 0.14, 'sine', f, f, 0.01, 0.16, 1.6);
        tone(t + i * 0.14, 'sine', f * 2.01, f * 2, 0.01, 0.05, 0.9);
      });
    },
    box(t = ax.currentTime) {
      const N = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
      BX.i = clamp(BX.i + (((Math.random() * 5) | 0) - 2), 0, 6);
      const f = N[BX.i];
      tone(t, 'sine', f, f, 0.004, 0.075, 1.5);
      tone(t, 'sine', f * 3.01, f * 3, 0.002, 0.02, 0.5);
      if (Math.random() < 0.3) {
        tone(t, 'sine', f / 2, f / 2, 0.01, 0.045, 1.8);
      }
    },
    heart(t = ax.currentTime) {
      tone(t, 'sine', 62, 38, 0.01, 0.55, 0.14);
      tone(t + 0.2, 'sine', 55, 34, 0.01, 0.4, 0.16);
    },
    slam(k, t = ax.currentTime) {
      tone(t, 'sine', 95, 22, 0.002, 0.72, lerp(0.6, 1.3, k));
      tone(t + 0.01, 'triangle', 60, 26, 0.004, 0.34, 0.5);
      hiss(t, 'lowpass', 4200, 90, 0.6, 0.001, 0.7, lerp(0.6, 1.3, k));
      hiss(t + 0.06, 'bandpass', 900, 260, 0.5, 0.12, lerp(0.2, 0.45, k), lerp(1, 2.2, k));
      clank(t + 0.015, 190, 0.16, 0.9);
      for (let i = 0; i < 8 + k * 12; i++) {
        const u = t + 0.25 + Math.random() * 1.5;
        hiss(u, 'bandpass', r(900, 2600), r(500, 900), 3, 0.001, r(0.1, 0.3) * (1 - (u - t) / 2.2), 0.05);
      }
    },
    kneel(t = ax.currentTime) {
      hiss(t, 'bandpass', 700, 380, 3, 0.08, 0.12, 0.2);
      clank(t + 0.2, 280, 0.07, 0.2);
      tone(t + 0.2, 'sine', 95, 48, 0.003, 0.36, 0.16);
    },
    loops(s) {
      const v = min(2.4, s.thrust);
      const on = v > 0.05 ? 1 : 0;
      to(fire.g, on * (0.1 + 0.13 * v), 0.05);
      to(fire.f, 380 + 780 * v);
      to(fire.c, on * (0.42 + 0.36 * v), 0.05);
      to(jet.g.gain, on * (0.012 + 0.05 * v), 0.05);
      to(jet.b.frequency, 1900 + 1100 * v);
      {
        const k = 1 - smoothStep(s.torch ?? 999, 5, 42);
        to(torch.gain, 0.75 * k * k, 0.2);
        to(burn.g.gain, 0.16 * k * k, 0.2);
      }
      const w = min(1.7, Math.hypot(s.speed, s.speedY) / 45);
      to(wind.g.gain, s.ground ? 0.05 * w : 0.05 + 0.5 * w * w, 0.12);
      to(wind.b.frequency, 300 + 900 * w, 0.12);
      to(wet.gain, 0.55 * (s.indoors || 0), 0.25);
      to(dread, 0.34 * (s.night || 0), 0.6);
      to(desert.g.gain, (1 - 0.75 * (s.indoors || 0)) * 0.05 + 0.025 * sin(performance.now() / 2600), 0.5);
    }
  };
}

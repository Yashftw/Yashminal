/* Tiny Web Audio synth for the retro-PC sounds. Nothing is loaded from disk:
   every hum, beep, seek click and glitch zap is generated on the fly.
   Browsers refuse audio until a user gesture, so `unlock()` must be called from
   a click handler (the boot screen's power button does this). */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = false;
const listeners = new Set<() => void>();

const MASTER_GAIN = 0.55;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_GAIN;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noise(c: AudioContext): AudioBuffer {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  when = 0,
  slideTo?: number,
) {
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function burst(dur: number, vol: number, filter: BiquadFilterType, freq: number, q = 1, when = 0) {
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + when;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random());
  src.stop(t + dur + 0.02);
}

/* Hard-clipped, bit-crushed transfer curve: whatever goes in comes out as a few
   harsh steps, which is what makes the glitch sounds gritty instead of clean. */
let crushCurve: Float32Array<ArrayBuffer> | null = null;
function crusher(c: AudioContext, level: number): WaveShaperNode | null {
  if (!master) return null;
  if (!crushCurve) {
    const n = 512;
    crushCurve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      crushCurve[i] = Math.round(Math.tanh(x * 7) * 3) / 3;
    }
  }
  const shaper = c.createWaveShaper();
  shaper.curve = crushCurve;
  const out = c.createGain();
  out.gain.value = level;
  shaper.connect(out).connect(master);
  return shaper;
}

/** One hard-gated blip: no fade, so it lands as a click rather than a note. */
function blip(c: AudioContext, dest: AudioNode, t: number, freq: number, dur: number, type: OscillatorType = "square") {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.setValueAtTime(0.9, t);
  g.gain.setValueAtTime(0, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.01);
}

/** A sliver of noise, gated just as hard. */
function tick(c: AudioContext, dest: AudioNode, t: number, dur: number, hp: number) {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = hp;
  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.setValueAtTime(0.8, t);
  g.gain.setValueAtTime(0, t + dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random());
  src.stop(t + dur + 0.01);
}

const GLITCH_PITCHES = [90, 180, 420, 760, 1300, 2400, 3600, 5200];

export const sfx = {
  unlock() {
    ensure();
  },

  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    if (master && ctx) master.gain.setTargetAtTime(m ? 0 : MASTER_GAIN, ctx.currentTime, 0.02);
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },

  /** Power-switch thunk plus the relay click. */
  powerOn() {
    tone(70, 0.5, "sine", 0.7, 0, 28);
    burst(0.06, 0.5, "lowpass", 900);
    burst(0.03, 0.4, "highpass", 3000, 1, 0.09);
  },

  /** Mains hum + fan. Returns a function that fades it out. */
  startHum(): () => void {
    const c = ensure();
    if (!c || !master) return () => {};
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, c.currentTime);
    out.gain.exponentialRampToValueAtTime(1, c.currentTime + 0.8);
    out.connect(master);

    const mk = (f: number, type: OscillatorType, vol: number, lp?: number) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.value = vol;
      if (lp) {
        const filt = c.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = lp;
        o.connect(filt).connect(g);
      } else o.connect(g);
      g.connect(out);
      o.start();
      return o;
    };
    const oscs = [mk(50, "sawtooth", 0.07, 220), mk(100, "sine", 0.05), mk(150, "triangle", 0.02, 400)];

    const fan = c.createBufferSource();
    fan.buffer = noise(c);
    fan.loop = true;
    const ff = c.createBiquadFilter();
    ff.type = "lowpass";
    ff.frequency.value = 420;
    const fg = c.createGain();
    fg.gain.value = 0.09;
    fan.connect(ff).connect(fg).connect(out);
    fan.start();

    return () => {
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      window.setTimeout(() => {
        oscs.forEach((o) => o.stop());
        fan.stop();
      }, 800);
    };
  },

  /** The high-pitched CRT flyback whine as the tube charges. */
  whine(dur = 1.6) {
    tone(11800, dur, "sine", 0.018, 0, 12600);
  },

  staticBurst(dur = 0.9, vol = 0.35) {
    burst(dur, vol, "highpass", 1500, 0.7);
  },

  beep(freq = 1000, dur = 0.14) {
    tone(freq, dur, "square", 0.12);
  },

  /** Hard-drive seek click. */
  seek() {
    const f = 1500 + Math.random() * 1800;
    burst(0.025 + Math.random() * 0.03, 0.35, "bandpass", f, 4);
  },

  /** Section glitch-in: a stuttering run of distorted clicks at jumbled
   *  pitches, then a short crushed buzz as the picture locks. */
  zap() {
    const c = ensure();
    if (!c) return;
    const dest = crusher(c, 0.17);
    if (!dest) return;
    let t = c.currentTime + 0.005;
    const steps = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < steps; i++) {
      const f = GLITCH_PITCHES[Math.floor(Math.random() * GLITCH_PITCHES.length)];
      blip(c, dest, t, f, 0.005 + Math.random() * 0.014);
      if (Math.random() < 0.6) tick(c, dest, t + 0.002, 0.004 + Math.random() * 0.008, 3200);
      // uneven gaps, with the odd repeated stutter
      t += Math.random() < 0.25 ? 0.011 : 0.018 + Math.random() * 0.034;
    }
    blip(c, dest, t, 110, 0.05, "sawtooth");
    tick(c, dest, t + 0.05, 0.012, 5000);
  },

  close() {
    tone(500, 0.12, "square", 0.07, 0, 120);
    burst(0.07, 0.25, "bandpass", 1200, 2);
  },

  /** UI click: two crushed ticks a hair apart. */
  click() {
    const c = ensure();
    if (!c) return;
    const dest = crusher(c, 0.13);
    if (!dest) return;
    const t = c.currentTime + 0.003;
    blip(c, dest, t, 1900, 0.007);
    tick(c, dest, t, 0.006, 3500);
    blip(c, dest, t + 0.022, 640, 0.005);
  },

  chime() {
    tone(660, 0.16, "square", 0.1);
    tone(990, 0.28, "square", 0.1, 0.14);
  },

  shutdown() {
    tone(600, 0.7, "sawtooth", 0.1, 0, 40);
    burst(0.5, 0.25, "lowpass", 600);
  },
};

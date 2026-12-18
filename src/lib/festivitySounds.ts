// Festivity sounds — synthesised via Web Audio API, no external files needed.
// Each function produces a short, characteristic sound for its festivity.

let _ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!_ctx) {
    _ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

// ── Primitives ───────────────────────────────────────────────────────────────

function tone(
  ac: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  peak = 0.25,
  attack = 0.01,
  release?: number,
) {
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.type = type;
  osc.frequency.value = freq;
  const rel = release ?? duration * 0.45;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + attack);
  gain.gain.setValueAtTime(peak, startTime + duration - rel);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function noise(
  ac: AudioContext,
  startTime: number,
  duration: number,
  peak = 0.2,
) {
  const bufSize = Math.ceil(ac.sampleRate * duration);
  const buf     = ac.createBuffer(1, bufSize, ac.sampleRate);
  const data    = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src  = ac.createBufferSource();
  src.buffer = buf;
  const gain = ac.createGain();
  src.connect(gain);
  gain.connect(ac.destination);
  gain.gain.setValueAtTime(peak, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  src.start(startTime);
  src.stop(startTime + duration + 0.05);
}

// ── Festivity sounds ─────────────────────────────────────────────────────────

/** 🎄 Natal — Jingle Bells (original from text-soundeffects.html) */
function playNatal(ac: AudioContext) {
  const t = ac.currentTime;
  const notes: [number, number][] = [
    [659, 0],
    [659, 0.22],
    [659, 0.44],
    [659, 0.78],
    [659, 1],
    [659, 1.22],
    [659, 1.56],
    [784, 1.78],
    [523, 2],
    [587, 2.22],
    [659, 2.44],
  ];
  notes.forEach(([f, d]) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.connect(g);
    g.connect(ac.destination);
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, t + d);
    g.gain.setValueAtTime(0, t + d);
    g.gain.linearRampToValueAtTime(0.3, t + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.26);
    o.start(t + d);
    o.stop(t + d + 0.31);
  });
}

/** 🥂 Ano Novo — low boom then ascending firework sparkle */
function playAnoNovo(ac: AudioContext) {
  const t = ac.currentTime;
  // Rumble / boom
  tone(ac, 55,   t,       0.35, 'sine', 0.45, 0.002, 0.30);
  noise(ac, t, 0.25, 0.30);
  // Ascending glittery arpeggio
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => {
    tone(ac, f, t + 0.30 + i * 0.08, 0.28, 'triangle', 0.18, 0.004, 0.18);
  });
}

/** 🎭 Carnaval — samba kick + snare + shaker rhythm */
function playCarnaval(ac: AudioContext) {
  const t = ac.currentTime;
  const kicks  = [0, 0.25, 0.5, 0.75];
  const snares = [0.125, 0.375, 0.625];
  kicks.forEach(dt => {
    tone(ac, 80, t + dt, 0.14, 'sine', 0.50, 0.001, 0.10);
    tone(ac, 55, t + dt, 0.14, 'sine', 0.25, 0.001, 0.10);
  });
  snares.forEach(dt => noise(ac, t + dt, 0.07, 0.28));
  // Hi-hat / shaker eighths
  Array.from({ length: 12 }, (_, i) => i * 0.0625).forEach(dt => {
    tone(ac, 2200 + Math.random() * 400, t + dt, 0.04, 'triangle', 0.07, 0.001, 0.03);
  });
}

/** 🐣 Páscoa — soft harmonious C-major chord with lingering bell */
function playPascoa(ac: AudioContext) {
  const t = ac.currentTime;
  [523, 659, 784].forEach((f, i) => {
    tone(ac, f, t + i * 0.12, 1.4, 'triangle', 0.17, 0.02, 1.0);
  });
  // High bell note fades in gently
  tone(ac, 1047, t + 0.50, 1.0, 'triangle', 0.12, 0.03, 0.80);
}

/** 🌽 Festa Junina — Zabumba + Triângulo FM + Sanfona (from text-soundeffects.html) */
function playFestaJunina(ac: AudioContext) {
  const t = ac.currentTime;

  // Procedural room reverb (impulse response)
  const irLen = Math.round(ac.sampleRate * 1.4);
  const impulse = ac.createBuffer(2, irLen, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = impulse.getChannelData(c);
    for (let i = 0; i < irLen; i++)
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.0);
  }
  const convolver = ac.createConvolver();
  convolver.buffer = impulse;
  const rvGain = ac.createGain();
  rvGain.gain.value = 0.28;
  convolver.connect(rvGain);
  rvGain.connect(ac.destination);

  function route(node: AudioNode, wet = 0.25) {
    node.connect(ac.destination);
    if (wet > 0) {
      const send = ac.createGain();
      send.gain.value = wet;
      node.connect(send);
      send.connect(convolver);
    }
  }

  function noiseBurst(
    start: number, dur: number, vol = 0.4,
    type: BiquadFilterType = 'bandpass', freq = 1200, q = 1.5, endFreq?: number,
  ) {
    const len = Math.ceil(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, start);
    if (endFreq) filter.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    filter.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, start);
    src.connect(filter);
    filter.connect(g);
    route(g, 0.35);
    src.start(start);
  }

  function skinDrum(start: number, pitch: number, dur: number, vol = 0.65, slap = false) {
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.65, start);
    osc.frequency.exponentialRampToValueAtTime(pitch, start + 0.045);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.82, start + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    route(g, 0.25);
    osc.start(start);
    osc.stop(start + dur + 0.03);
    noiseBurst(start, slap ? 0.06 : 0.025, slap ? vol * 0.65 : vol * 0.25,
      'bandpass', slap ? 1400 : 600, 1.5);
  }

  function fmBell(start: number, freq: number, dur: number, vol = 0.25) {
    const carrier = ac.createOscillator();
    const mod = ac.createOscillator();
    const modGain = ac.createGain();
    const outGain = ac.createGain();
    carrier.type = 'sine';
    mod.type = 'sine';
    carrier.frequency.setValueAtTime(freq, start);
    mod.frequency.setValueAtTime(freq * 2.756, start);
    modGain.gain.setValueAtTime(freq * 1.8, start);
    modGain.gain.exponentialRampToValueAtTime(1, start + dur * 0.45);
    outGain.gain.setValueAtTime(0.001, start);
    outGain.gain.linearRampToValueAtTime(vol, start + 0.01);
    outGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    route(outGain, 0.5);
    carrier.start(start);
    mod.start(start);
    carrier.stop(start + dur + 0.05);
    mod.stop(start + dur + 0.05);
  }

  function warmBrass(start: number, freq: number, dur: number, vol = 0.25, isAccordion = false) {
    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq * 0.997, start);
    osc2.frequency.setValueAtTime(freq * (isAccordion ? 1.005 : 1.002), start);
    if (!isAccordion) {
      osc1.frequency.setValueAtTime(freq * 0.96, start);
      osc1.frequency.exponentialRampToValueAtTime(freq, start + 0.045);
    }
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = isAccordion ? 1.2 : 2.0;
    filter.frequency.setValueAtTime(350, start);
    filter.frequency.exponentialRampToValueAtTime(isAccordion ? 2200 : 1850, start + 0.07);
    filter.frequency.exponentialRampToValueAtTime(950, start + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.05);
    g.gain.setValueAtTime(vol * 0.85, start + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    route(g, 0.4);
    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.04);
    osc2.stop(start + dur + 0.04);
  }

  // ── Rhythm: Zabumba + Triângulo (2 bars) ─────────────────────────────────
  const step = 0.145;
  for (let bar = 0; bar < 2; bar++) {
    const b = t + bar * (step * 8);
    skinDrum(b + 0 * step, 62,  0.32, 0.75, false);
    skinDrum(b + 2 * step, 140, 0.12, 0.45, true);
    skinDrum(b + 3 * step, 66,  0.28, 0.70, false);
    skinDrum(b + 4 * step, 62,  0.32, 0.75, false);
    skinDrum(b + 6 * step, 140, 0.12, 0.45, true);
    skinDrum(b + 7 * step, 66,  0.28, 0.70, false);
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((s) => {
      const isOpen = s === 2 || s === 6;
      fmBell(b + s * step, 4186, isOpen ? 0.28 : 0.045, isOpen ? 0.14 : 0.06);
    });
  }

  // ── Melody: Sanfona (Accordion) Baião phrase ──────────────────────────────
  const sanfonaNotes: [number, number, number][] = [
    [392.00, 0.00, 0.24],
    [440.00, 0.29, 0.24],
    [493.88, 0.58, 0.45],
    [587.33, 1.16, 0.38],
    [587.33, 1.60, 0.24],
    [493.88, 1.89, 0.24],
    [523.25, 2.18, 0.55],
  ];
  sanfonaNotes.forEach(([f, d, dur]) => warmBrass(t + d, f, dur, 0.22, true));
}

/** 🇧🇷 Independência — short trumpet-like ascending fanfare */
function playIndependencia(ac: AudioContext) {
  const t = ac.currentTime;
  const notes: [number, number, number][] = [
    [261, 0,    0.22],
    [330, 0.22, 0.22],
    [392, 0.44, 0.22],
    [523, 0.66, 0.40],
    [523, 1.10, 0.50],
  ];
  notes.forEach(([f, dt, dur]) => {
    tone(ac, f,       t + dt, dur, 'sawtooth', 0.14, 0.01, dur * 0.35);
    tone(ac, f * 1.5, t + dt, dur, 'sine',     0.05, 0.01, dur * 0.35);
  });
}

/** 🎃 Halloween — spooky descending chromatic tones with detuned twin */
function playHalloween(ac: AudioContext) {
  const t = ac.currentTime;
  [440, 415, 392, 370, 349, 294].forEach((f, i) => {
    tone(ac, f,        t + i * 0.17, 0.32, 'sawtooth', 0.13, 0.01, 0.22);
    tone(ac, f * 1.03, t + i * 0.17, 0.32, 'sine',     0.07, 0.01, 0.22);
  });
  // Final low ominous hum
  tone(ac, 110, t + 0.9, 0.6, 'sine', 0.18, 0.05, 0.50);
}

/** ✊🏿 Consciência Negra — three powerful deep drum hits */
function playConscienciaNegra(ac: AudioContext) {
  const t = ac.currentTime;
  [[0, 0.60], [0.40, 0.40], [0.72, 0.50]].forEach(([dt, vol], i) => {
    tone(ac, 80, t + dt, 0.30, 'sine', vol,       0.001, 0.24);
    tone(ac, 40, t + dt, 0.30, 'sine', vol * 0.5, 0.001, 0.24);
    noise(ac, t + dt, 0.06, vol * 0.18);
  });
}

/** ⚽ Copa 2027 — referee whistle + excited ascending fanfare */
function playCopa(ac: AudioContext) {
  const t = ac.currentTime;
  // Whistle: short high sine with slight pitch drop
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2900, t);
  osc.frequency.linearRampToValueAtTime(2600, t + 0.35);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.28, t + 0.01);
  gain.gain.setValueAtTime(0.28, t + 0.28);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
  osc.start(t);
  osc.stop(t + 0.5);
  // Crowd energy ascending notes
  [523, 659, 784, 1047].forEach((f, i) => {
    tone(ac, f, t + 0.48 + i * 0.09, 0.22, 'triangle', 0.20, 0.005, 0.14);
  });
}

/** 🏅 Olimpíadas 2028 — 4-note Olympic-style fanfare */
function playOlimpiadas(ac: AudioContext) {
  const t = ac.currentTime;
  const motif: [number, number, number][] = [
    [523, 0,    0.30],
    [523, 0.34, 0.20],
    [784, 0.58, 0.44],
    [659, 1.06, 0.70],
  ];
  motif.forEach(([f, dt, dur]) => {
    tone(ac, f,     t + dt, dur, 'triangle', 0.24, 0.01, dur * 0.35);
    tone(ac, f * 2, t + dt, dur, 'sine',     0.07, 0.01, dur * 0.35);
  });
}

// ── Public API ───────────────────────────────────────────────────────────────

const SOUND_MAP: Record<string, (ac: AudioContext) => void> = {
  natal:            playNatal,
  anoNovo:          playAnoNovo,
  carnaval:         playCarnaval,
  pascoa:           playPascoa,
  festaJunina:      playFestaJunina,
  independencia:    playIndependencia,
  halloween:        playHalloween,
  conscienciaNegra: playConscienciaNegra,
  copa2027:         playCopa,
  olimpiadas2028:   playOlimpiadas,
};

export function playFestivitySound(key: string): void {
  try {
    const ac = getCtx();
    SOUND_MAP[key]?.(ac);
  } catch {
    // Web Audio not available — fail silently
  }
}

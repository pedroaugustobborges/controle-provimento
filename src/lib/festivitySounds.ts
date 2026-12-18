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

/** 🌽 Festa Junina — bright triangle-bell ascending run, repeated */
function playFestaJunina(ac: AudioContext) {
  const t = ac.currentTime;
  [523, 587, 659, 784, 1047].forEach((f, i) => {
    tone(ac, f, t + i * 0.09, 0.22, 'triangle', 0.24, 0.004, 0.14);
  });
  // Quick echo descent
  [784, 659, 523].forEach((f, i) => {
    tone(ac, f, t + 0.55 + i * 0.08, 0.18, 'triangle', 0.17, 0.004, 0.12);
  });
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

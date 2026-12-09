// Audio layer.
// The theme song belongs to the menus only: it plays whenever the player is not
// inside a run, and resumes from where it paused as soon as the run ends.
// During a run there is no music track at all — just synthesised effects, so
// every jump, land, trap and mistake reads clearly. All effects are generated on
// one Web Audio graph, so they react within a frame.

const MUSIC_SRC = "/audio/one_more_jump.mp3";
const MUSIC_LEVEL = 0.42;
const MASTER_LEVEL = 0.85;

let bus = null;
let muted = false;
let musicOn = true;
let mode = "menu"; // "menu" = song plays, "game" = effects only
let musicEl = null;
let wantMusic = false;
let unlocked = false;
let fadeFrame = 0;

/* --------------------------------------------------------------- music -- */

function music() {
  if (!musicEl) {
    musicEl = new Audio(MUSIC_SRC);
    musicEl.loop = true;
    // Nothing is fetched until the player actually interacts, so the track never
    // competes with the sprites on the very first paint.
    musicEl.preload = "none";
    musicEl.volume = 0;
    musicEl.muted = muted;
  }
  return musicEl;
}

function fadeTo(target, ms = 500, done) {
  const el = musicEl;
  if (!el) return;
  if (fadeFrame) cancelAnimationFrame(fadeFrame);
  fadeFrame = 0;
  const from = el.volume;
  const started = performance.now();
  const run = (now) => {
    const k = Math.min(1, (now - started) / Math.max(1, ms));
    el.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k < 1) {
      fadeFrame = requestAnimationFrame(run);
      return;
    }
    fadeFrame = 0;
    if (done) done();
  };
  fadeFrame = requestAnimationFrame(run);
}

// One place decides whether the song may sound, so the Music switch, the
// screen mode and the browser's gesture unlock can never disagree.
function wantsSong() {
  return unlocked && wantMusic && musicOn && mode === "menu";
}

// Off means off: the track is paused at once, never left running quietly.
function syncMusic() {
  if (!wantsSong()) {
    if (!musicEl) return;
    fadeTo(0, 200, () => {
      if (!wantsSong() && musicEl) musicEl.pause();
    });
    return;
  }
  const el = music();
  el.muted = muted;
  if (el.paused) {
    const start = el.play();
    if (start && start.catch) start.catch(() => {});
  }
  fadeTo(MUSIC_LEVEL, 600);
}

/* ----------------------------------------------------------- public API -- */

export function startMusic() {
  wantMusic = true;
  syncMusic();
}

export function stopMusic() {
  wantMusic = false;
  syncMusic();
}

// "game" silences the song for the duration of a run; "menu" brings it back.
export function setMusicMode(next) {
  mode = next;
  syncMusic();
}

export function unlockAudio() {
  unlocked = true;
  if (!bus) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      const ctx = new AC({ latencyHint: "interactive" });
      const master = ctx.createGain();
      const sfx = ctx.createGain();
      master.gain.value = muted ? 0 : MASTER_LEVEL;
      sfx.gain.value = 0.9;
      sfx.connect(master);
      master.connect(ctx.destination);
      bus = { ctx, master, sfx };
    }
  }
  if (bus && bus.ctx.state === "suspended") void bus.ctx.resume();
  syncMusic();
}

export function resumeAudio() {
  if (bus && bus.ctx.state === "suspended") void bus.ctx.resume();
  syncMusic();
}

export function setMuted(v) {
  muted = v;
  if (bus) bus.master.gain.setTargetAtTime(v ? 0 : MASTER_LEVEL, bus.ctx.currentTime, 0.03);
  if (musicEl) musicEl.muted = v;
}

export function setMusicOn(v) {
  musicOn = v;
  syncMusic();
}

/* ------------------------------------------------------------------ SFX -- */

function sfxReady() {
  if (!bus) return false;
  if (bus.ctx.state === "suspended") void bus.ctx.resume();
  return !muted;
}

function blip(type, freq, dur, peak, slideTo = null, delay = 0, wobble = 0) {
  if (!sfxReady()) return;
  const { ctx } = bus;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  if (wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 17;
    depth.gain.value = wobble;
    lfo.connect(depth);
    depth.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(bus.sfx);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function hiss(dur, peak, freq, delay = 0, type = "bandpass") {
  if (!sfxReady()) return;
  const { ctx } = bus;
  const t = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(bus.sfx);
  src.start(t);
}

export function sfxJump() {
  const rate = 1 + (Math.random() * 0.12 - 0.06);
  blip("square", 520 * rate, 0.09, 0.09, 260 * rate);
}

export function sfxLand() {
  blip("sine", 110, 0.07, 0.1, 60);
  hiss(0.05, 0.07, 700);
}

// Soft footfalls, so a silent run still feels like the character is moving.
export function sfxStep() {
  const rate = 0.9 + Math.random() * 0.2;
  hiss(0.03, 0.035, 950 * rate);
  blip("triangle", 125 * rate, 0.035, 0.028, 90);
}

// The character slamming to a dead stop: hard thud, a dry crack, then silence.
export function sfxHalt() {
  if (!sfxReady()) return;
  blip("sine", 150, 0.13, 0.34, 44);
  hiss(0.05, 0.22, 2100, 0);
  blip("square", 760, 0.1, 0.14, 190);
  blip("triangle", 300, 0.06, 0.1, 120, 0.02);
}

// Falling into nothing: a whistle that drops away, then a soft impact.
export function sfxFall() {
  if (!sfxReady()) return;
  blip("sine", 980, 0.42, 0.11, 150, 0, 30);
  hiss(0.3, 0.05, 900, 0, "highpass");
  blip("sine", 90, 0.12, 0.2, 45, 0.44);
  hiss(0.08, 0.06, 400, 0.44);
}

// Comical failure. The kind decides how the mistake sounds.
export function sfxDeath(kind = "hit") {
  if (kind === "fall") {
    sfxFall();
    blip("sawtooth", 330, 0.42, 0.11, 58, 0.46, 12);
    blip("triangle", 165, 0.22, 0.08, 70, 0.7);
    return;
  }
  if (kind === "crush") {
    blip("sine", 135, 0.2, 0.32, 40);
    hiss(0.16, 0.2, 320);
    blip("square", 430, 0.09, 0.1, 250, 0.03);
    blip("sawtooth", 300, 0.44, 0.1, 58, 0.16, 12);
    return;
  }
  sfxHalt();
  blip("square", 480, 0.09, 0.12, 320, 0.07);
  blip("sawtooth", 330, 0.5, 0.12, 52, 0.15, 14);
  blip("triangle", 170, 0.24, 0.08, 72, 0.42);
  hiss(0.14, 0.05, 460, 0.15);
}

// Short teasing "nope" for springs and fake flags.
export function sfxTrap() {
  blip("square", 980, 0.05, 0.08, 640);
  blip("square", 720, 0.06, 0.07, 430, 0.06);
  blip("triangle", 300, 0.12, 0.06, 170, 0.13);
}

export function sfxVanish() {
  blip("triangle", 420, 0.16, 0.07, 140);
}

export function sfxCheckpoint() {
  blip("sine", 523.25, 0.12, 0.09);
  blip("sine", 659.25, 0.12, 0.09, null, 0.08);
  blip("sine", 783.99, 0.18, 0.11, null, 0.16);
}

// Triumphant level-clear jingle: quick run, held major chord, sparkle.
export function sfxWin() {
  const run = [523.25, 659.25, 783.99, 1046.5];
  run.forEach((freq, i) => blip("square", freq, 0.13, 0.1, null, i * 0.075));
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
    blip("triangle", freq, 0.9, i === 4 ? 0.05 : 0.08, null, 0.32)
  );
  blip("sine", 2093, 0.5, 0.04, 2637, 0.5);
  hiss(0.3, 0.045, 5200, 0.32);
}

export function sfxUi() {
  blip("sine", 640, 0.05, 0.05);
}
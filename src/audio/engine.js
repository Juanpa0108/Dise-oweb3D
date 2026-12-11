/*
 * Motor de audio único (un solo AudioContext para toda la app).
 * Música ambiental generativa: pads cálidos + bajo suave + notas tipo piano
 * con reverberación. Los efectos (salto, portal) comparten el mismo contexto.
 *
 * Los navegadores bloquean el audio hasta que hay un gesto del usuario:
 * `start()` debe llamarse desde un click / tecla (lo hace la pantalla de inicio).
 */

const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Progresión en Re mayor, lenta y luminosa: Dmaj9 · Bm11 · Gmaj7 · A6sus4
const CHORDS = [
  { bass: 38, notes: [62, 66, 69, 73, 76] },
  { bass: 35, notes: [62, 66, 69, 71, 76] },
  { bass: 31, notes: [62, 66, 67, 71, 74] },
  { bass: 33, notes: [61, 64, 66, 69, 74] },
];
const BAR_SECONDS = 6.4;
const LOOKAHEAD = 1.2;
const MUSIC_LEVEL = 0.55;

function createImpulse(ctx, seconds = 3.6, decay = 2.6) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

class AudioEngine {
  ctx = null;
  muted = false;
  timer = null;
  nextBarTime = 0;
  bar = 0;

  ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 3;
    compressor.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(compressor);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = createImpulse(ctx);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.55;
    this.reverb.connect(reverbGain).connect(this.master);

    this.music = ctx.createGain();
    this.music.gain.value = 0;
    this.music.connect(this.master);
    this.music.connect(this.reverb);

    this.sfx = ctx.createGain();
    this.sfx.gain.value = 0.7;
    this.sfx.connect(this.master);
    this.sfx.connect(this.reverb);

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else if (this.timer) this.ctx.resume().catch(() => {});
    });
    return ctx;
  }

  async start() {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      try { await ctx.resume(); } catch { /* sigue bloqueado */ }
    }
    if (this.timer) return;
    this.music.gain.cancelScheduledValues(ctx.currentTime);
    this.music.gain.setValueAtTime(0, ctx.currentTime);
    this.music.gain.linearRampToValueAtTime(MUSIC_LEVEL, ctx.currentTime + 4);
    this.nextBarTime = ctx.currentTime + 0.1;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 250);
  }

  setMuted(muted) {
    this.muted = muted;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.25);
    if (!muted && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  schedule() {
    const ctx = this.ctx;
    while (this.nextBarTime < ctx.currentTime + LOOKAHEAD) {
      this.playBar(this.nextBarTime, CHORDS[this.bar % CHORDS.length]);
      this.nextBarTime += BAR_SECONDS;
      this.bar += 1;
    }
  }

  playBar(time, chord) {
    const ctx = this.ctx;
    const end = time + BAR_SECONDS;

    // Pad: dos osciladores desafinados por nota, filtrados para sonar cálidos.
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, time);
    padFilter.frequency.linearRampToValueAtTime(980, time + BAR_SECONDS * 0.5);
    padFilter.frequency.linearRampToValueAtTime(600, end);
    padFilter.Q.value = 0.4;
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, time);
    padGain.gain.linearRampToValueAtTime(0.085, time + 2.2);
    padGain.gain.setValueAtTime(0.085, end - 1.4);
    padGain.gain.linearRampToValueAtTime(0.0001, end + 1.6);
    padFilter.connect(padGain).connect(this.music);

    chord.notes.slice(0, 4).forEach((note) => {
      [-6, 6].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = midiToFreq(note - 12);
        osc.detune.value = detune;
        const voice = ctx.createGain();
        voice.gain.value = 0.11;
        osc.connect(voice).connect(padFilter);
        osc.start(time);
        osc.stop(end + 1.8);
      });
    });

    // Bajo: senoidal suave.
    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.value = midiToFreq(chord.bass);
    const bassGain = ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, time);
    bassGain.gain.linearRampToValueAtTime(0.16, time + 1.2);
    bassGain.gain.linearRampToValueAtTime(0.0001, end + 0.6);
    bass.connect(bassGain).connect(this.music);
    bass.start(time);
    bass.stop(end + 0.7);

    // Notas sueltas tipo piano eléctrico, espaciadas y con algo de azar.
    let t = time + 0.6 + Math.random() * 0.6;
    while (t < end - 0.4) {
      const note = chord.notes[Math.floor(Math.random() * chord.notes.length)] + (Math.random() < 0.3 ? 12 : 0);
      this.pluck(midiToFreq(note), t, 0.075 + Math.random() * 0.04, this.music);
      t += 0.9 + Math.random() * 1.3;
    }
  }

  pluck(freq, time, level, destination, length = 2.6) {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    gain.connect(destination);

    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.value = freq;
    body.connect(gain);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = freq * 2;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.35, time);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
    shimmer.connect(shimmerGain).connect(gain);

    body.start(time);
    shimmer.start(time);
    body.stop(time + length + 0.05);
    shimmer.stop(time + 0.6);
  }

  canPlaySfx() {
    return this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  jump() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(this.sfx);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  /** Acorde ascendente suave al entrar o salir de una isla. */
  travel(up = true) {
    if (!this.canPlaySfx()) return;
    const t = this.ctx.currentTime;
    const notes = up ? [62, 69, 74, 78] : [78, 74, 69, 62];
    notes.forEach((note, i) => this.pluck(midiToFreq(note), t + i * 0.09, 0.09, this.sfx, 2.2));

    // Soplo de aire filtrado.
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(up ? 300 : 1800, t);
    filter.frequency.exponentialRampToValueAtTime(up ? 1800 : 300, t + 1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.25);
    gain.gain.linearRampToValueAtTime(0.0001, t + 1.15);
    noise.connect(filter).connect(gain).connect(this.sfx);
    noise.start(t);
  }

  click() {
    if (!this.canPlaySfx()) return;
    this.pluck(midiToFreq(81), this.ctx.currentTime, 0.04, this.sfx, 0.6);
  }
}

export const audio = new AudioEngine();

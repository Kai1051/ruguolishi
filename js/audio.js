/* 如果历史 — procedural ambient background music (Web Audio, no external files) */

const AUDIO_KEY = 'ifhistory.audio.v1';

const ERA_SETTINGS = [
  { tempo: 56, scale: [0, 2, 3, 7, 9], chord: [0, 7, 12, 19], wave: 'sine', root: 110, cutoff: 540, reverb: 0.28, pluck: 0.18, drum: 0.45, progression: [0, -2, -4, -5], tick: false },
  { tempo: 54, scale: [0, 2, 3, 5, 7, 8, 10], chord: [0, 3, 7, 10], wave: 'triangle', root: 98, cutoff: 720, reverb: 0.24, pluck: 0.30, drum: 0.72, progression: [0, -3, -5, -2], tick: false },
  { tempo: 50, scale: [0, 2, 3, 5, 7, 8, 10], chord: [0, 3, 7, 10], wave: 'triangle', root: 98, cutoff: 840, reverb: 0.21, pluck: 0.24, drum: 0.82, progression: [0, -2, -4, -7], tick: false },
  { tempo: 66, scale: [0, 1, 3, 5, 7, 8, 10], chord: [0, 3, 7, 10], wave: 'sawtooth', root: 92.5, cutoff: 1050, reverb: 0.16, pluck: 0.34, drum: 0.58, progression: [0, -2, -5, -3], tick: true },
  { tempo: 44, scale: [0, 2, 5, 7, 9], chord: [0, 5, 7, 12], wave: 'sine', root: 82.41, cutoff: 1180, reverb: 0.34, pluck: 0.15, drum: 0.30, progression: [0, -2, -5, -3], tick: false }
];

export class MusicEngine {
  constructor() {
    const pref = this.readPrefs();
    this.enabled = pref.enabled;
    this.volume = pref.volume;
    this.ctx = null;
    this.master = null;
    this.wet = null;
    this.drone = [];
    this.droneBus = null;
    this.timer = null;
    this.nextTime = 0;
    this.beat = 0;
    this.era = 1;
    this.config = ERA_SETTINGS[1];
    this.tempo = 54;
    this.scale = ERA_SETTINGS[1].scale;
    this.chordIntervals = ERA_SETTINGS[1].chord;
    this.wave = ERA_SETTINGS[1].wave;
    this.root = ERA_SETTINGS[1].root;
    this.cutoff = ERA_SETTINGS[1].cutoff;
    this.progression = ERA_SETTINGS[1].progression;
    this.onState = null;
    this.starting = false;
    this.updateYear(new Date().getFullYear());
  }

  readPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUDIO_KEY) || '{}');
      return {
        enabled: raw.enabled !== false,
        volume: Number.isFinite(Number(raw.volume)) ? Math.max(0, Math.min(1, Number(raw.volume))) : 0.35
      };
    } catch (e) {
      return { enabled: true, volume: 0.35 };
    }
  }

  savePrefs() {
    try { localStorage.setItem(AUDIO_KEY, JSON.stringify({ enabled: this.enabled, volume: this.volume })); } catch (e) {}
  }

  emit() { if (this.onState) this.onState(this); }

  updateYear(year) {
    const y = Number(year);
    let index = 0;
    if (y >= 1900) index = 4;
    else if (y >= 1700) index = 3;
    else if (y >= 1300) index = 2;
    else if (y >= -500) index = 1;
    if (index === this.era && this.config) return;
    const config = ERA_SETTINGS[index];
    this.era = index;
    this.config = config;
    this.tempo = config.tempo;
    this.scale = config.scale;
    this.chordIntervals = config.chord;
    this.wave = config.wave;
    this.root = config.root;
    this.cutoff = config.cutoff;
    this.progression = config.progression;
    if (this.ctx && this.master) this.transitionEra();
  }

  transitionEra() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const target = this.volume * 0.24;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(target * 0.32, now + 0.10);
    this.master.gain.linearRampToValueAtTime(target, now + 0.95);
    this.restartDrone();
    this.nextTime = Math.max(this.nextTime, now + 0.28);
  }

  setEnabled(value) {
    this.enabled = !!value;
    this.savePrefs();
    if (this.enabled) this.start();
    else this.stop();
    this.emit();
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
    this.savePrefs();
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(this.volume * 0.24, now + 0.12);
    }
    this.emit();
  }

  async start() {
    if (!this.enabled || this.ctx || this.starting) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.starting = true;
    try {
      const ctx = new AC();
      this.ctx = ctx;
      const master = ctx.createGain();
      master.gain.value = 0;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -22;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      master.connect(compressor);
      compressor.connect(ctx.destination);
      this.master = master;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.makeImpulse(ctx, 2.8, 2.6);
      const wet = ctx.createGain();
      wet.gain.value = this.config.reverb;
      wet.connect(convolver);
      convolver.connect(master);
      this.wet = wet;

      this.startDrone();
      this.nextTime = ctx.currentTime + 0.2;
      this.beat = 0;
      master.gain.linearRampToValueAtTime(this.volume * 0.24, ctx.currentTime + 1.2);
      await ctx.resume().catch(() => {});
      this.timer = setInterval(() => this.schedule(), 200);
      this.starting = false;
      this.emit();
    } catch (e) {
      this.starting = false;
      this.ctx = null;
      this.master = null;
      this.emit();
    }
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    const master = this.master;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.5);
    }
    if (this.droneBus && ctx) {
      const now = ctx.currentTime;
      this.droneBus.gain.cancelScheduledValues(now);
      this.droneBus.gain.setValueAtTime(this.droneBus.gain.value, now);
      this.droneBus.gain.linearRampToValueAtTime(0, now + 0.45);
    }
    for (const node of this.drone) { try { node.stop(ctx ? ctx.currentTime + 0.6 : 0); } catch (e) {} }
    this.drone = [];
    this.droneBus = null;
    this.ctx = null;
    this.master = null;
    if (ctx) setTimeout(() => { try { ctx.close(); } catch (e) {} }, 900);
    this.emit();
  }

  restartDrone() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.droneBus) {
      const oldBus = this.droneBus;
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(oldBus.gain.value, now);
      oldBus.gain.linearRampToValueAtTime(0, now + 0.45);
    }
    for (const node of this.drone) { try { node.stop(now + 0.55); } catch (e) {} }
    this.drone = [];
    this.droneBus = null;
    this.startDrone();
  }

  startDrone() {
    const ctx = this.ctx;
    if (!ctx) return;
    const frequencies = [this.root / 2, this.root * 0.75, this.root];
    const bus = ctx.createGain();
    bus.gain.value = 1;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.cutoff;
    filter.Q.value = 0.8;
    bus.connect(filter);
    filter.connect(this.master);
    if (this.wet) filter.connect(this.wet);
    this.droneBus = bus;
    for (const freq of frequencies) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.016;
      osc.connect(gain);
      gain.connect(bus);
      try { osc.start(); } catch (e) {}
      this.drone.push(osc);
    }
  }

  panner(pan) {
    if (!this.ctx || !this.ctx.createStereoPanner) return null;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    return p;
  }

  schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextTime < ctx.currentTime + 1.1) {
      this.playBeat(this.nextTime);
      this.beat++;
      this.nextTime += 60 / this.tempo;
    }
  }

  playBeat(t) {
    const ctx = this.ctx;
    if (!ctx) return;
    const beat = this.beat;
    if (beat % 4 === 0) this.playChord(t, (60 / this.tempo) * 4);
    if (beat % 8 === 0) this.playBass(t);
    if (Math.random() < this.config.pluck) this.playPluck(t);
    if (beat % 4 === 2 && Math.random() < this.config.drum) this.playDrum(t);
    if (this.config.tick && beat % 2 === 0) this.playTick(t);
  }

  playChord(t, duration) {
    const ctx = this.ctx;
    const offsets = this.progression || [0, -2, -4, -5];
    const root = this.root * Math.pow(2, offsets[Math.floor(this.beat / 4) % offsets.length] / 12);
    this.chordIntervals.forEach((semi, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const pan = this.panner([-0.30, 0.24, -0.08, 0.36][i] || 0);
      osc.type = this.wave;
      osc.frequency.value = root * Math.pow(2, semi / 12);
      osc.detune.value = (i - 1) * 2.5;
      filter.type = 'lowpass';
      filter.frequency.value = this.cutoff;
      filter.Q.value = 0.7;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.019 - i * 0.0015, t + duration * 0.32);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 1.15);
      osc.connect(filter); filter.connect(gain);
      if (pan) { gain.connect(pan); pan.connect(this.master); if (this.wet) pan.connect(this.wet); }
      else { gain.connect(this.master); if (this.wet) gain.connect(this.wet); }
      osc.start(t); osc.stop(t + duration * 1.2);
    });
  }

  playPluck(t) {
    const ctx = this.ctx;
    const degree = this.scale[Math.floor(Math.random() * this.scale.length)];
    const octave = Math.random() < 0.35 ? 2 : 1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const pan = this.panner(Math.random() * 0.7 - 0.35);
    osc.type = this.era === 4 ? 'sine' : 'triangle';
    osc.frequency.value = this.root * 2 * Math.pow(2, (degree + 12 * octave) / 12);
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.028, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    osc.connect(filter); filter.connect(gain);
    if (pan) { gain.connect(pan); pan.connect(this.master); if (this.wet) pan.connect(this.wet); }
    else { gain.connect(this.master); if (this.wet) gain.connect(this.wet); }
    osc.start(t); osc.stop(t + 1.5);
  }

  playBass(t) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = this.root / 2;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.026, t + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + 5.6);
  }

  playDrum(t) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(74, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.5);
    gain.gain.setValueAtTime(0.038, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    osc.connect(gain); gain.connect(this.master);
    if (this.wet) gain.connect(this.wet);
    osc.start(t); osc.stop(t + 0.9);
  }

  playTick(t) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 960;
    gain.gain.setValueAtTime(0.005, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + 0.06);
  }

  makeImpulse(ctx, seconds, decay) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return impulse;
  }
}

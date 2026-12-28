class SoundEngine {
  constructor() {
    this.ctx = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.stepTimer = 0;
    this.breathTimer = 0;
    this.monsterTimer = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.startDrone();
  }

  startDrone() {
    const g = this.ctx.createGain();
    g.gain.value = 0.035;
    g.connect(this.ctx.destination);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = 48;
    this.droneOsc1.connect(g);
    this.droneOsc1.start();

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'sawtooth';
    this.droneOsc2.frequency.value = 51.5;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 110;
    this.droneOsc2.connect(filter);
    filter.connect(g);
    this.droneOsc2.start();
  }

  _noiseBuffer(duration) {
    const sr = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sr * duration, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  playFootstep(running = false) {
    if (!this.ctx) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(0.08);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = running ? 380 : 220;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(running ? 0.16 : 0.09, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    src.start();
  }

  playBreath(heavy = false) {
    if (!this.ctx) return;
    const dur = heavy ? 0.45 : 0.7;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(dur);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = heavy ? 900 : 650;
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(heavy ? 0.06 : 0.025, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    src.start();
  }

  playMonsterGrowl(distance) {
    if (!this.ctx || distance > 20) return;
    const vol = Math.max(0.01, (1 - distance / 20) * 0.14);
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75, t);
    osc.frequency.linearRampToValueAtTime(42, t + 0.6);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.65);
  }

  playKill() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.5);
  }

  playAlarm() {
    if (!this.ctx) return;
    for (let i = 0; i < 3; i++) {
      const t = this.ctx.currentTime + i * 0.45;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(720, t);
      osc.frequency.setValueAtTime(520, t + 0.2);
      const g = this.ctx.createGain();
      g.gain.value = 0.08;
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.38);
    }
  }

  playSuccess() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523, t);
    osc.frequency.setValueAtTime(784, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.value = 0.12;
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.3);
  }

  playWrong() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, t);
    const g = this.ctx.createGain();
    g.gain.value = 0.15;
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.35);
  }
}

export const sound = new SoundEngine();

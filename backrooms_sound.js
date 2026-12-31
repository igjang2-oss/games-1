// 백룸 전용 고퀄리티 사운드 엔진 (Web Audio API + 외부 MP3 자동 연동)
class BackroomsSound {
  constructor() {
    this.ctx = null;
    this.reverb = null;
    this.stepTimer = 0;
    this.monsterTimer = 0;
    this.breathTimer = 0;
    this.heartTimer = 0;
    this.buffers = {}; // 외부 MP3 오디오 버퍼 저장소
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.reverb = this._createReverb(1.8, 2.5);
    this._startAmbientHum();

    // 같은 폴더에 있는 MP3 파일 자동 로드 (없어도 오류 없이 합성음으로 대체됨)
    this._loadAudio('door_creak', './door_creak.mp3');         // 가구 열림 (끼이익)
    this._loadAudio('monster_breath', './monster_breath.mp3'); // 배회할 때 괴물 숨소리
    this._loadAudio('monster_growl', './monster_growl.mp3');   // 발견·잡혔을 때 울음소리
  }

  // 외부 MP3 파일 비동기 로드
  async _loadAudio(name, url) {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      this.buffers[name] = await this.ctx.decodeAudioData(arr);
    } catch (_) {
      // 파일이 없거나 디코딩 실패 시 조용히 기존 합성음 사용
    }
  }

  // 로드된 MP3 버퍼 재생 헬퍼 (볼륨·피치 조절 가능)
  _playBuffer(name, volume = 0.5, rate = 1.0, useReverb = false) {
    const buf = this.buffers[name];
    if (!this.ctx || !buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = volume;
    src.connect(g);
    g.connect(this.ctx.destination);
    if (useReverb && this.reverb) g.connect(this.reverb);
    src.start(0);
    return true;
  }

  // 넓은 빈 복도 느낌을 주는 임펄스 리버브
  _createReverb(duration = 1.6, decay = 2.5) {
    const sr = this.ctx.sampleRate;
    const length = Math.floor(sr * duration);
    const impulse = this.ctx.createBuffer(2, length, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    const dryWet = this.ctx.createGain();
    dryWet.gain.value = 0.28;
    convolver.connect(dryWet);
    dryWet.connect(this.ctx.destination);
    return convolver;
  }

  // 괴성·충격음용 거친 디스토션 커브
  _makeDistortion(amount = 40) {
    const ws = this.ctx.createWaveShaper();
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
    }
    ws.curve = curve;
    ws.oversample = '2x';
    return ws;
  }

  // 공용 화이트 노이즈 버퍼
  _noiseBuffer(duration) {
    const sr = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sr * duration));
    const buffer = this.ctx.createBuffer(1, length, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // 백룸 형광등 특유의 낮은 웅웅거림 (배경음)
  _startAmbientHum() {
    const g = this.ctx.createGain();
    g.gain.value = 0.032;
    g.connect(this.ctx.destination);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 55;
    osc1.connect(g);
    osc1.start();

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.value = 58.5;
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = 120;
    osc2.connect(lpf);
    lpf.connect(g);
    osc2.start();
  }

  // 플레이어 발소리 (눅눅한 카펫 위를 밟는 느낌 — 2.2v 볼륨 상향)
  playFootstep(running = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime((running ? 115 : 85) * jitter, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.09);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(running ? 0.34 : 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);

    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(0.1);
    const bpf = this.ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.value = (running ? 680 : 450) * jitter;
    bpf.Q.value = 1.2;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(running ? 0.22 : 0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    src.connect(bpf);
    bpf.connect(ng);
    ng.connect(this.ctx.destination);
    src.start(t);
  }

  // 가구(옷장/서랍/환풍구) 열기·닫기 소리 (door_creak.mp3 우선 재생)
  playInteract() {
    if (!this.ctx) return;
    if (this._playBuffer('door_creak', 0.48, 0.94 + Math.random() * 0.12, true)) return;

    // MP3 없을 때 대체 끼이익 합성음
    const t = this.ctx.currentTime;
    const dur = 0.42;
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.001, t);
    out.gain.linearRampToValueAtTime(0.09, t + 0.04);
    out.gain.exponentialRampToValueAtTime(0.001, t + dur);

    const bpf = this.ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.setValueAtTime(720, t);
    bpf.frequency.linearRampToValueAtTime(1250, t + 0.18);
    bpf.frequency.linearRampToValueAtTime(640, t + dur);
    bpf.Q.value = 14;
    bpf.connect(out);
    out.connect(this.ctx.destination);
    out.connect(this.reverb);

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.linearRampToValueAtTime(280, t + 0.18);
    osc.frequency.linearRampToValueAtTime(165, t + dur);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 26;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 22;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(bpf);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.02);
    lfo.stop(t + dur + 0.02);
  }

  // [배회 전용] 괴물 숨소리 (monster_breath.mp3 우선 재생, 가까우면 크게)
  // [배회 전용] 괴물 숨소리 (monster_breath.mp3 우선 재생, 2.2v 거리·볼륨 개선)
  playMonsterBreath(distance) {
    if (!this.ctx || distance > 24) return;
    const norm = Math.max(0, 1 - distance / 24);
    const vol = Math.min(0.6, Math.max(0.04, norm * 0.6));
    if (this._playBuffer('monster_breath', Math.min(0.95, vol * 1.6), 0.92 + Math.random() * 0.16, true)) return;

    // MP3 없을 때 대체 거친 숨소리 합성음
    const t = this.ctx.currentTime;
    const dur = 0.78;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(dur);
    const bpf = this.ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.setValueAtTime(420, t);
    bpf.frequency.linearRampToValueAtTime(260, t + dur);
    bpf.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol * 0.75, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bpf);
    bpf.connect(g);
    g.connect(this.ctx.destination);
    g.connect(this.reverb);
    src.start(t);
  }

  // [발견/추격 전용] 괴물 울음소리 (monster_growl.mp3 우선 재생)
  playMonsterGrowl(distance, isChasing = true) {
    if (!this.ctx || distance > 24) return;
    const norm = Math.max(0, 1 - distance / 24);
    const vol = Math.min(0.36, norm * norm * (isChasing ? 0.36 : 0.22));
    if (vol < 0.005) return;
    if (this._playBuffer('monster_growl', Math.min(0.95, vol * 2.4), isChasing ? 1.05 : 0.92, true)) return;

    // MP3 없을 때 대체 괴성 합성음
    const t = this.ctx.currentTime;
    const dur = 0.85;
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.001, t);
    out.gain.linearRampToValueAtTime(vol, t + 0.08);
    out.gain.exponentialRampToValueAtTime(0.001, t + dur);

    const dist = this._makeDistortion(55);
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'bandpass';
    lpf.frequency.setValueAtTime(520, t);
    lpf.frequency.exponentialRampToValueAtTime(210, t + dur);
    lpf.Q.value = 2.2;

    dist.connect(lpf);
    lpf.connect(out);
    out.connect(this.ctx.destination);
    out.connect(this.reverb);

    [1, 1.07].forEach((ratio) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(105 * ratio, t);
      osc.frequency.exponentialRampToValueAtTime(60 * ratio, t + dur);
      osc.connect(dist);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  // 괴물 발소리 (무거운 거구의 충격음 + 리버브 — 기존 합성음 유지)
  playMonsterStep(distance) {
    if (!this.ctx || distance > 20) return;
    const norm = Math.max(0, 1 - distance / 20);
    const vol = norm * norm * 0.34;
    if (vol < 0.006) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(24, t + 0.24);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

    osc.connect(g);
    g.connect(this.ctx.destination);
    g.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 0.27);

    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(0.14);
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = 180;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.55, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(lpf);
    lpf.connect(ng);
    ng.connect(this.ctx.destination);
    ng.connect(this.reverb);
    src.start(t);
  }

  // 심장박동 소리 (부드러운 실제 '두-근' 느낌)
  playHeartbeat(distance) {
    if (!this.ctx || distance > 14) return;
    const vol = Math.max(0.015, (1 - distance / 14) * 0.28);
    const t = this.ctx.currentTime;
    [
      { offset: 0, freq: 62, amp: vol },
      { offset: 0.18, freq: 52, amp: vol * 0.72 }
    ].forEach(({ offset, freq, amp }) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + offset);
      osc.frequency.exponentialRampToValueAtTime(28, t + offset + 0.14);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t + offset);
      g.gain.linearRampToValueAtTime(amp, t + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.16);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.18);
    });
  }

  // 키패드 정답 소리
  playSuccess() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.09);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t + i * 0.09);
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.28);
      osc.connect(g);
      g.connect(this.ctx.destination);
      g.connect(this.reverb);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 0.3);
    });
  }

  // 키패드 오답 소리
  playWrong() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [160, 152].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  // 탈출구 개방 경보음
  playAlarm() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.52;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(580, start);
      osc.frequency.linearRampToValueAtTime(840, start + 0.22);
      osc.frequency.linearRampToValueAtTime(520, start + 0.44);
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 1400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.06, start + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.46);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(this.ctx.destination);
      g.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.48);
    }
  }

  // [잡혔을 때] 점프스케어 효과음 (monster_growl.mp3 크게 재생 + 베이스 드롭)
  playCaught() {
    if (!this.ctx) return;
    const playedMp3 = this._playBuffer('monster_growl', 1.0, 1.12, true);
    const t = this.ctx.currentTime;

    if (!playedMp3) {
      const dist = this._makeDistortion(80);
      const out = this.ctx.createGain();
      out.gain.setValueAtTime(0.32, t);
      out.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      dist.connect(out);
      out.connect(this.ctx.destination);
      out.connect(this.reverb);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(0.85);
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(1600, t);
      bpf.frequency.exponentialRampToValueAtTime(320, t + 0.85);
      bpf.Q.value = 1.8;
      noise.connect(bpf);
      bpf.connect(dist);
      noise.start(t);
    }

    // 묵직한 베이스 드롭은 항상 함께 재생해 충격감 강화
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(150, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.75);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(0.45, t);
    subG.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    sub.connect(subG);
    subG.connect(this.ctx.destination);
    sub.start(t);
    sub.stop(t + 0.82);
  }
}

export const sfx = new BackroomsSound();

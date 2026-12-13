class SoundEngine {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
  }

  playTone(freq, type, duration, gainVal = 0.3, slideTo = null) {
    if (!this.ctx || this.volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(gainVal * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, filterFreq = 800, gainVal = 0.35) {
    if (!this.ctx || this.volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playClick() {
   // this.playTone(520, 'triangle', 0.06, 0.25);
  }

  playSteamHiss() {
    this.playNoise(1.3, 1400, 0.55);
    this.playTone(140, 'sawtooth', 0.6, 0.2, 70);
  }

  playLeavesRustle() {
    this.playNoise(0.55, 2400, 0.45);
    setTimeout(() => this.playNoise(0.45, 2900, 0.35), 140);
  }

  playVentToggle(opening) {
    // this.playTone(opening ? 190 : 280, 'square', 0.18, 0.22, opening ? 310 : 150);
  }

  playKochShout() {
    this.playTone(165, 'sawtooth', 0.28, 0.45, 230);
    setTimeout(() => this.playTone(130, 'sawtooth', 0.42, 0.5, 85), 180);
  }

  playFlicker() {
    this.playTone(95, 'sawtooth', 0.12, 0.3);
  }

  playJumpscare() {
    this.playTone(110, 'sawtooth', 0.9, 0.75, 55);
    this.playTone(148, 'square', 0.9, 0.65, 62);
    this.playNoise(0.9, 900, 0.75);
  }
}

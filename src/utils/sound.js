// Procedural Web Audio sound engine (zero external audio dependencies)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.ambientEnabled = false;
    this.ambientNodes = null;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure({ soundEnabled, ambientEnabled }) {
    this.soundEnabled = Boolean(soundEnabled);
    this.ambientEnabled = Boolean(ambientEnabled);
    if (!this.soundEnabled || !this.ambientEnabled) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
  }

  _tone(freq, duration, type = 'sine', gainValue = 0.05, delay = 0) {
    if (!this.soundEnabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStartup() {
    this._tone(330, 0.14, 'triangle', 0.05, 0);
    this._tone(440, 0.14, 'triangle', 0.05, 0.11);
    this._tone(659.25, 0.32, 'sine', 0.06, 0.22);
  }

  playClick() {
    this._tone(900, 0.025, 'square', 0.018, 0);
  }

  playKey() {
    this._tone(520 + Math.random() * 140, 0.02, 'triangle', 0.012, 0);
  }

  playOpen() {
    this._tone(392, 0.07, 'sine', 0.035, 0);
    this._tone(523.25, 0.09, 'sine', 0.035, 0.05);
  }

  playNotify() {
    this._tone(587.33, 0.1, 'sine', 0.05, 0);
    this._tone(880, 0.18, 'sine', 0.05, 0.09);
  }

  playError() {
    this._tone(180, 0.16, 'sawtooth', 0.04, 0);
    this._tone(140, 0.22, 'sawtooth', 0.04, 0.12);
  }

  playSolve() {
    this._tone(440, 0.12, 'triangle', 0.055, 0);
    this._tone(554.37, 0.12, 'triangle', 0.055, 0.1);
    this._tone(659.25, 0.14, 'triangle', 0.055, 0.2);
    this._tone(880, 0.35, 'sine', 0.06, 0.32);
  }

  startAmbient() {
    if (!this.soundEnabled || !this.ambientEnabled || this.ambientNodes) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    // Subtle computer-room fan hum using filtered noise + low 60Hz hum
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.03;

    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 60;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.008;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    hum.connect(humGain);
    humGain.connect(ctx.destination);

    noise.start();
    hum.start();
    this.ambientNodes = { noise, hum, noiseGain, humGain };
  }

  stopAmbient() {
    if (!this.ambientNodes) return;
    try {
      this.ambientNodes.noise.stop();
      this.ambientNodes.hum.stop();
    } catch {
      // ignore already stopped
    }
    this.ambientNodes = null;
  }
}

export const sound = new SoundEngine();

// Pure Web Audio API procedural cute sound effects & music-box BGM
// No external audio files required — works offline and starts cleanly on first user gesture.

class CuteAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.delayNode = null;
    this.muted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.28;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);

      // Gentle dreamy echo for music-box / fairy bells
      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.24;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.25;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2600;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.04);
    }
  }

  isMuted() {
    return this.muted;
  }

  // Play a single celesta / music-box bell note
  playBell(freq, startTime, duration = 0.45, volume = 0.22, target = 'sfx', withEcho = true) {
    const ctx = this.ensureContext();
    if (!ctx || !freq) return;

    const dest = target === 'bgm' ? this.bgmGain : this.sfxGain;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    // Warm sine fundamental + soft triangle octave overtone for music-box shimmer
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.45);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);

    noteGain.connect(dest);
    if (withEcho && this.delayNode) {
      const echoSend = ctx.createGain();
      echoSend.gain.value = 0.28;
      noteGain.connect(echoSend);
      echoSend.connect(this.delayNode);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  startBgm() {
    const ctx = this.ensureContext();
    if (!ctx || this.bgmRunning) return;
    this.bgmRunning = true;

    // Sweet C-major / F-major pentatonic music-box melody (frequencies in Hz)
    // C5=523.25, D5=587.33, E5=659.25, F5=698.46, G5=783.99, A5=880.00, C6=1046.50
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      880.00, 783.99, 659.25, 523.25,
      587.33, 698.46, 880.00, 783.99,
      659.25, 587.33, 523.25, 0,
      659.25, 783.99, 1046.50, 880.00,
      783.99, 659.25, 587.33, 659.25,
      698.46, 880.00, 783.99, 659.25,
      587.33, 523.25, 523.25, 0,
    ];

    // Gentle bass/chime notes every 4 steps (C4=261.63, F4=349.23, G4=392.00, A4=440.00)
    const bass = {
      0: 261.63,
      4: 440.00,
      8: 349.23,
      12: 392.00,
      16: 261.63,
      20: 392.00,
      24: 349.23,
      28: 261.63,
    };

    const stepMs = 340;
    const tick = () => {
      if (!this.bgmRunning) return;
      if (this.ctx && this.ctx.state === 'running' && !this.muted) {
        const now = this.ctx.currentTime + 0.03;
        const idx = this.stepIndex % melody.length;
        const freq = melody[idx];
        if (freq > 0) {
          this.playBell(freq, now, 0.55, 0.16, 'bgm', true);
        }
        if (bass[idx]) {
          this.playBell(bass[idx], now, 0.9, 0.11, 'bgm', false);
        }
        this.stepIndex++;
      }
      this.bgmTimer = window.setTimeout(tick, stepMs);
    };

    tick();
  }

  stopBgm() {
    this.bgmRunning = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playClick() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playFlip() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Soft magical upward whoosh
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);

    // Tiny sparkle chime
    this.playBell(1046.5, now + 0.04, 0.25, 0.13, 'sfx', true);
  }

  playMatch(streak = 1) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Cheerful ascending major arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playBell(freq, now + i * 0.075, 0.45, 0.22, 'sfx', true);
    });

    // Extra fairy sparkle for combo / streak >= 2
    if (streak >= 2) {
      const sparkleNotes = [1318.51, 1567.98, 2093.0];
      sparkleNotes.forEach((freq, i) => {
        this.playBell(freq, now + 0.26 + i * 0.06, 0.38, 0.15, 'sfx', true);
      });
    }
  }

  playMismatch() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Gentle, cute cartoon "boop-boop" (never harsh or scary)
    const tones = [392.0, 329.63];
    tones.forEach((freq, i) => {
      const t = now + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, t + 0.1);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  playVictory() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const fanfare = [
      { f: 523.25, t: 0.0, d: 0.35 },
      { f: 659.25, t: 0.1, d: 0.35 },
      { f: 783.99, t: 0.2, d: 0.35 },
      { f: 1046.5, t: 0.32, d: 0.55 },
      { f: 880.0, t: 0.5, d: 0.3 },
      { f: 1046.5, t: 0.65, d: 0.85 },
      { f: 1318.51, t: 0.68, d: 0.85 },
      { f: 1567.98, t: 0.72, d: 0.9 },
    ];

    fanfare.forEach(({ f, t, d }) => {
      this.playBell(f, now + t, d, 0.24, 'sfx', true);
    });
  }
}

export const cuteAudio = new CuteAudioEngine();

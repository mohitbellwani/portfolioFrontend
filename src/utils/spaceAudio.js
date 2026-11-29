/**
 * Pure Musical Space Travel BGM & Starship Impulse Core Synthesizer.
 * - Zero broadband noise buffers (zero fan / air-blower sound).
 * - Zero oscillator pitch-gliding between chords (zero weird theremin/organ bends).
 * - Clean crossfaded bass roots + Interstellar-style felt/bell arpeggio ostinato
 *   bathed in a cosmic delay reverb + subtle deep starship warp core hum.
 */
export function createSpaceAudioEngine() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.connect(ctx.destination);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, ctx.currentTime);
  compressor.knee.setValueAtTime(20, ctx.currentTime);
  compressor.ratio.setValueAtTime(3.0, ctx.currentTime);
  compressor.connect(masterGain);

  // ── 1. COSMIC SPACE ECHO BUS (Warm Canyon Delay Loop) ──
  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.58, ctx.currentTime);

  const delayL = ctx.createDelay(1.2);
  delayL.delayTime.setValueAtTime(0.48, ctx.currentTime);

  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.setValueAtTime(1250, ctx.currentTime);

  const delayFeedback = ctx.createGain();
  delayFeedback.gain.setValueAtTime(0.42, ctx.currentTime);

  const reverbReturn = ctx.createGain();
  reverbReturn.gain.setValueAtTime(0.5, ctx.currentTime);

  reverbSend.connect(delayL);
  delayL.connect(delayFilter);
  delayFilter.connect(delayFeedback);
  delayFeedback.connect(delayL);
  delayL.connect(reverbReturn);
  reverbReturn.connect(compressor);

  // ── 2. STARSHIP IMPULSE ENGINE HUM (Pure Sine/Triangle Core — Zero Blower Noise!) ──
  const coreFilter = ctx.createBiquadFilter();
  coreFilter.type = 'lowpass';
  coreFilter.frequency.setValueAtTime(150, ctx.currentTime);

  const coreGain = ctx.createGain();
  coreGain.gain.setValueAtTime(0.025, ctx.currentTime);
  coreFilter.connect(coreGain);
  coreGain.connect(compressor);

  // Slow binaural sub-bass warp hum (55 Hz A1 + 55.45 Hz)
  const coreOscA = ctx.createOscillator();
  coreOscA.type = 'sine';
  coreOscA.frequency.setValueAtTime(55.0, ctx.currentTime);
  coreOscA.connect(coreFilter);

  const coreOscB = ctx.createOscillator();
  coreOscB.type = 'sine';
  coreOscB.frequency.setValueAtTime(55.45, ctx.currentTime);
  coreOscB.connect(coreFilter);

  // Clean harmonic fifth coil glow fading in gently when flying fast
  const coilGain = ctx.createGain();
  coilGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  const coilFilter = ctx.createBiquadFilter();
  coilFilter.type = 'lowpass';
  coilFilter.frequency.setValueAtTime(260, ctx.currentTime);
  coilFilter.connect(coilGain);
  coilGain.connect(compressor);

  const coilA = ctx.createOscillator();
  coilA.type = 'sine';
  coilA.frequency.setValueAtTime(110.0, ctx.currentTime);
  coilA.connect(coilFilter);

  const coilB = ctx.createOscillator();
  coilB.type = 'sine';
  coilB.frequency.setValueAtTime(164.81, ctx.currentTime);
  coilB.connect(coilFilter);

  coreOscA.start();
  coreOscB.start();
  coilA.start();
  coilB.start();

  // Soft envelope note helper (zero pitch gliding)
  const triggerMusicalNote = (freq, duration, peakGain = 0.055, attack = 0.06, filterHz = 1100, wet = true, delay = 0) => {
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      const noteFilter = ctx.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(filterHz, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peakGain, start + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(noteFilter);
      noteFilter.connect(env);
      env.connect(compressor);
      if (wet) env.connect(reverbSend);

      osc.start(start);
      osc.stop(start + duration + 0.06);
    } catch {
      // Ignore scheduling errors
    }
  };

  const playTone = (freqStart, freqEnd, duration, peakGain = 0.08, delay = 0, wet = true) => {
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), start + duration);
      }
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.05, duration * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(env);
      env.connect(compressor);
      if (wet) env.connect(reverbSend);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch {
      // Ignore audio errors
    }
  };

  // ── 3. CLEAN INTERSTELLAR OSTINATO BGM (Steady, Soothing 4-Bar Progression) ──
  // Clean envelope crossfaded notes — zero out-of-tune pitch bends!
  const MEASURES = [
    { bass: 110.0, arp: [220.0, 329.63, 261.63, 329.63, 246.94, 329.63] }, // Am9
    { bass: 87.31, arp: [220.0, 329.63, 261.63, 329.63, 220.0, 329.63] },  // Fmaj7
    { bass: 98.0,  arp: [196.0, 293.66, 246.94, 293.66, 220.0, 293.66] },  // G6/add9
    { bass: 82.41, arp: [196.0, 329.63, 246.94, 329.63, 220.0, 329.63] }   // Em9
  ];

  let stepIdx = 0;
  const STEP_MS = 620;
  const bgmLoop = setInterval(() => {
    if (ctx.state !== 'running' || masterGain.gain.value < 0.04) return;
    const measure = MEASURES[Math.floor(stepIdx / 6) % MEASURES.length];
    const stepInBar = stepIdx % 6;

    // On downbeat of each bar, strike warm crossfaded sub bass swell + high harmonic shimmer
    if (stepInBar === 0) {
      triggerMusicalNote(measure.bass, 3.8, 0.065, 0.45, 240, false, 0);
      triggerMusicalNote(measure.bass * 2, 3.6, 0.032, 0.65, 520, true, 0);
    }

    // Gentle Interstellar-style felt arpeggio motif
    const arpFreq = measure.arp[stepInBar];
    triggerMusicalNote(arpFreq, 1.5, 0.034, 0.05, 920, true, 0);

    stepIdx = (stepIdx + 1) % (MEASURES.length * 6);
  }, STEP_MS);

  return {
    ctx,
    setMuted: async (muted) => {
      if (!muted && ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // Ignore autoplay restriction errors
        }
      }
      const target = muted ? 0.0001 : 0.85;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.14);
    },
    updateFlightTelemetry: ({ speedRatio, activeBoost, isLanded }) => {
      if (ctx.state !== 'running') return;
      const now = ctx.currentTime;
      coreFilter.frequency.setTargetAtTime(isLanded ? 120 : 165 + speedRatio * 100, now, 0.18);
      coreGain.gain.setTargetAtTime(isLanded ? 0.022 : 0.042 + speedRatio * 0.024, now, 0.18);

      coilFilter.frequency.setTargetAtTime(isLanded ? 180 : 250 + speedRatio * 240 + (activeBoost ? 160 : 0), now, 0.22);
      coilGain.gain.setTargetAtTime(isLanded ? 0.0001 : 0.014 + speedRatio * 0.028 + (activeBoost ? 0.02 : 0), now, 0.22);
    },
    playStartup: () => {
      playTone(440.0, 440.0, 0.45, 0.075, 0, true);
      playTone(659.25, 659.25, 0.55, 0.075, 0.11, true);
      playTone(880.0, 880.0, 0.9, 0.06, 0.22, true);
    },
    playLiftoff: () => {
      playTone(110.0, 164.81, 0.65, 0.07, 0, true);
      playTone(440.0, 587.33, 0.5, 0.05, 0.05, true);
    },
    playBoost: () => {
      playTone(82.41, 55.0, 0.45, 0.095, 0, false);
      playTone(329.63, 440.0, 0.6, 0.045, 0.03, true);
      playTone(659.25, 880.0, 0.65, 0.03, 0.08, true);
    },
    playDocking: () => {
      playTone(110.0, 55.0, 0.35, 0.085, 0, false);
      playTone(523.25, 523.25, 0.6, 0.07, 0.04, true);
      playTone(659.25, 659.25, 0.75, 0.07, 0.14, true);
      playTone(880.0, 880.0, 1.0, 0.055, 0.24, true);
    },
    playThud: () => {
      playTone(125.0, 48.0, 0.3, 0.11, 0, false);
      playTone(740.0, 480.0, 0.22, 0.035, 0, true);
    },
    dispose: () => {
      clearInterval(bgmLoop);
      try {
        coreOscA.stop();
        coreOscB.stop();
        coilA.stop();
        coilB.stop();
        ctx.close();
      } catch {
        // Already closed
      }
    }
  };
}

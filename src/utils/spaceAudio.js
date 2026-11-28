/**
 * Procedural Sci-Fi Web Audio Engine for 4K Aerospace Odyssey.
 * Generates layered turbine harmonics, dynamic airflow noise, space pad ambient drone,
 * and discrete flight-state sound effects without external audio assets.
 */
export function createSpaceAudioEngine() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.connect(ctx.destination);

  // Soft compressor to keep boost + chime + thud crisp without clipping
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.connect(masterGain);

  // 1. Continuous Aerospace Engine Bed (Audible warm harmonics + filtered thrust noise)
  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = 'lowpass';
  engineFilter.frequency.setValueAtTime(240, ctx.currentTime);
  engineFilter.Q.setValueAtTime(2.2, ctx.currentTime);

  const engineGain = ctx.createGain();
  engineGain.gain.setValueAtTime(0.05, ctx.currentTime);
  engineFilter.connect(engineGain);
  engineGain.connect(compressor);

  const baseOsc = ctx.createOscillator();
  baseOsc.type = 'triangle';
  baseOsc.frequency.setValueAtTime(74, ctx.currentTime);
  baseOsc.connect(engineFilter);

  const harmonicOsc = ctx.createOscillator();
  harmonicOsc.type = 'sawtooth';
  harmonicOsc.frequency.setValueAtTime(148, ctx.currentTime);
  const harmonicTrim = ctx.createGain();
  harmonicTrim.gain.setValueAtTime(0.35, ctx.currentTime);
  harmonicOsc.connect(harmonicTrim);
  harmonicTrim.connect(engineFilter);

  // Thruster airflow noise buffer (2s looping noise)
  const noiseLen = ctx.sampleRate * 2;
  const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < noiseLen; i++) {
    const white = Math.random() * 2 - 1;
    // Brownish-pink filter for rich rocket roar rather than harsh white hiss
    lastOut = (lastOut + 0.04 * white) / 1.04;
    noiseData[i] = lastOut * 3.5;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(320, ctx.currentTime);
  noiseFilter.Q.setValueAtTime(0.9, ctx.currentTime);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.04, ctx.currentTime);

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(compressor);

  // 2. Subtle Cosmic Ambient Pad (Detuned D-minor9 space bed)
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.025, ctx.currentTime);
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(480, ctx.currentTime);
  padFilter.connect(padGain);
  padGain.connect(compressor);

  [146.83, 220.0, 261.63].forEach((freq, idx) => {
    const padOsc = ctx.createOscillator();
    padOsc.type = 'sine';
    padOsc.frequency.setValueAtTime(freq + (idx - 1) * 0.4, ctx.currentTime);
    padOsc.connect(padFilter);
    padOsc.start();
  });

  baseOsc.start();
  harmonicOsc.start();
  noiseSource.start();

  const playTone = (freqStart, freqEnd, duration, type = 'sine', peakGain = 0.14, delay = 0) => {
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.03, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(compressor);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    } catch {
      // Ignore suspended context errors
    }
  };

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
      const target = muted ? 0.0001 : 0.9;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
    },
    updateFlightTelemetry: ({ speedRatio, activeBoost, isLanded }) => {
      if (ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const baseFreq = isLanded ? 68 : 74 + speedRatio * 78 + (activeBoost ? 38 : 0);
      baseOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
      harmonicOsc.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.08);

      const cutoff = isLanded ? 180 : 240 + speedRatio * 520 + (activeBoost ? 550 : 0);
      engineFilter.frequency.setTargetAtTime(cutoff, now, 0.09);

      const eGain = isLanded ? 0.045 : 0.075 + speedRatio * 0.09 + (activeBoost ? 0.05 : 0);
      engineGain.gain.setTargetAtTime(eGain, now, 0.09);

      const nCutoff = isLanded ? 220 : 340 + speedRatio * 750 + (activeBoost ? 600 : 0);
      const nGain = isLanded ? 0.015 : 0.04 + speedRatio * 0.11 + (activeBoost ? 0.08 : 0);
      noiseFilter.frequency.setTargetAtTime(nCutoff, now, 0.09);
      noiseGain.gain.setTargetAtTime(nGain, now, 0.09);
    },
    playStartup: () => {
      playTone(440, 440, 0.16, 'sine', 0.11, 0);
      playTone(587.33, 587.33, 0.22, 'sine', 0.12, 0.08);
      playTone(880, 880, 0.45, 'triangle', 0.1, 0.16);
    },
    playLiftoff: () => {
      playTone(110, 290, 0.45, 'sawtooth', 0.08, 0);
      playTone(392, 587.33, 0.28, 'sine', 0.09, 0.04);
    },
    playBoost: () => {
      playTone(140, 520, 0.32, 'sawtooth', 0.07, 0);
    },
    playDocking: () => {
      playTone(587.33, 587.33, 0.3, 'sine', 0.12, 0);
      playTone(880, 880, 0.55, 'sine', 0.13, 0.1);
      playTone(120, 46, 0.22, 'triangle', 0.14, 0.04);
    },
    playThud: () => {
      playTone(135, 36, 0.24, 'triangle', 0.18, 0);
      playTone(920, 620, 0.12, 'sine', 0.06, 0);
    },
    dispose: () => {
      try {
        noiseSource.stop();
        baseOsc.stop();
        harmonicOsc.stop();
        ctx.close();
      } catch {
        // Already closed
      }
    }
  };
}

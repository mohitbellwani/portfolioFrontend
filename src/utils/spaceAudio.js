/**
 * Procedural Sci-Fi Space Audio & Ambient BGM Synthesizer.
 * - Replaces harsh sawtooth engine pitch-revving (which sounds like a car/bike) with:
 *   1. Stationary slow-beating Sub-Harmonic Ion Core hum + crystalline plasma airflow shimmer.
 *   2. Generative Cosmic Space BGM (Am9 -> Fmaj7 -> Cmaj9 -> Em9 pad progression +
 *      sparse starlight plucks routed through a warm cosmic echo/reverb feedback loop).
 *   3. Tactile sci-fi antigravity liftoff, warp ignition, docking latch, and shield SFX.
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
  compressor.ratio.setValueAtTime(3.5, ctx.currentTime);
  compressor.connect(masterGain);

  // ── 1. COSMIC SPACE DELAY / REVERB BUS ──
  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.65, ctx.currentTime);

  const delayL = ctx.createDelay(1.0);
  delayL.delayTime.setValueAtTime(0.44, ctx.currentTime);

  const delayFeedbackFilter = ctx.createBiquadFilter();
  delayFeedbackFilter.type = 'lowpass';
  delayFeedbackFilter.frequency.setValueAtTime(1450, ctx.currentTime);

  const delayFeedback = ctx.createGain();
  delayFeedback.gain.setValueAtTime(0.46, ctx.currentTime);

  const reverbReturn = ctx.createGain();
  reverbReturn.gain.setValueAtTime(0.55, ctx.currentTime);

  reverbSend.connect(delayL);
  delayL.connect(delayFeedbackFilter);
  delayFeedbackFilter.connect(delayFeedback);
  delayFeedback.connect(delayL);
  delayL.connect(reverbReturn);
  reverbReturn.connect(compressor);

  // ── 2. ION WARP DRIVE (Stationary Beating Reactor + Ethereal Plasma Airflow) ──
  // Constant deep sub-harmonic beat (NEVER revs up/down like a car/bike RPM!)
  const ionGain = ctx.createGain();
  ionGain.gain.setValueAtTime(0.035, ctx.currentTime);
  const ionFilter = ctx.createBiquadFilter();
  ionFilter.type = 'lowpass';
  ionFilter.frequency.setValueAtTime(160, ctx.currentTime);
  ionFilter.connect(ionGain);
  ionGain.connect(compressor);

  const ionSubA = ctx.createOscillator();
  ionSubA.type = 'sine';
  ionSubA.frequency.setValueAtTime(55.0, ctx.currentTime); // Deep A1 reactor pulse
  ionSubA.connect(ionFilter);

  const ionSubB = ctx.createOscillator();
  ionSubB.type = 'sine';
  ionSubB.frequency.setValueAtTime(55.38, ctx.currentTime); // Gentle 0.38Hz beating warp throb
  ionSubB.connect(ionFilter);

  const ionHarmonic = ctx.createOscillator();
  ionHarmonic.type = 'triangle';
  ionHarmonic.frequency.setValueAtTime(110.0, ctx.currentTime);
  const ionHarmTrim = ctx.createGain();
  ionHarmTrim.gain.setValueAtTime(0.16, ctx.currentTime);
  ionHarmonic.connect(ionHarmTrim);
  ionHarmTrim.connect(ionFilter);

  // Ethereal Warp Choir Shimmer (smooth pure sine fifths fading in gently at speed)
  const warpShimmerGain = ctx.createGain();
  warpShimmerGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  warpShimmerGain.connect(compressor);
  warpShimmerGain.connect(reverbSend);

  const shimmerOscA = ctx.createOscillator();
  shimmerOscA.type = 'sine';
  shimmerOscA.frequency.setValueAtTime(220.0, ctx.currentTime);
  shimmerOscA.connect(warpShimmerGain);

  const shimmerOscB = ctx.createOscillator();
  shimmerOscB.type = 'sine';
  shimmerOscB.frequency.setValueAtTime(329.63, ctx.currentTime); // Pure fifth E4
  shimmerOscB.connect(warpShimmerGain);

  // Smooth Brownian-Pink Thruster Airflow Buffer (4s seamless noise for rushing space wind)
  const noiseLen = ctx.sampleRate * 4;
  const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < noiseLen; i++) {
    const white = Math.random() * 2 - 1;
    brown = (brown + 0.03 * white) / 1.03;
    noiseData[i] = brown * 3.2;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  // Dual airflow filters: deep hull rumble + resonant atmospheric plasma sweep
  const rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = 'lowpass';
  rumbleFilter.frequency.setValueAtTime(160, ctx.currentTime);
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0.02, ctx.currentTime);
  noiseSource.connect(rumbleFilter);
  rumbleFilter.connect(rumbleGain);
  rumbleGain.connect(compressor);

  const plasmaFilter = ctx.createBiquadFilter();
  plasmaFilter.type = 'bandpass';
  plasmaFilter.frequency.setValueAtTime(420, ctx.currentTime);
  plasmaFilter.Q.setValueAtTime(2.6, ctx.currentTime);
  const plasmaGain = ctx.createGain();
  plasmaGain.gain.setValueAtTime(0.012, ctx.currentTime);
  noiseSource.connect(plasmaFilter);
  plasmaFilter.connect(plasmaGain);
  plasmaGain.connect(compressor);
  plasmaGain.connect(reverbSend);

  // ── 3. GENERATIVE SPACE TRAVEL BGM (Warm Evolving Chords + Celestial Echo Plucks) ──
  const bgmMaster = ctx.createGain();
  bgmMaster.gain.setValueAtTime(0.11, ctx.currentTime);
  const bgmFilter = ctx.createBiquadFilter();
  bgmFilter.type = 'lowpass';
  bgmFilter.frequency.setValueAtTime(640, ctx.currentTime);
  bgmFilter.Q.setValueAtTime(0.8, ctx.currentTime);
  bgmFilter.connect(bgmMaster);
  bgmMaster.connect(compressor);
  bgmMaster.connect(reverbSend);

  // Subtle slow filter breathing LFO across the BGM pad
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.setValueAtTime(240, ctx.currentTime);
  lfo.connect(lfoDepth);
  lfoDepth.connect(bgmFilter.frequency);

  // Interstellar 4-chord ambient cycle: Am9 -> Fmaj7 -> Cmaj9 -> Em9
  const CHORDS = [
    [110.0, 164.81, 246.94, 261.63],  // Am9
    [87.31, 164.81, 220.0, 261.63],   // Fmaj7
    [130.81, 196.0, 246.94, 293.66],  // Cmaj9
    [82.41, 164.81, 246.94, 293.66]   // Em9
  ];
  let chordIndex = 0;

  const padVoices = CHORDS[0].map((freq, idx) => {
    const oscA = ctx.createOscillator();
    oscA.type = idx === 0 ? 'triangle' : 'sine';
    oscA.frequency.setValueAtTime(freq, ctx.currentTime);

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.0035, ctx.currentTime); // Warm chorus detune

    const vGain = ctx.createGain();
    vGain.gain.setValueAtTime(idx === 0 ? 0.24 : 0.16, ctx.currentTime);

    oscA.connect(vGain);
    oscB.connect(vGain);
    vGain.connect(bgmFilter);
    oscA.start();
    oscB.start();
    return { oscA, oscB };
  });

  // Start all continuous nodes
  ionSubA.start();
  ionSubB.start();
  ionHarmonic.start();
  shimmerOscA.start();
  shimmerOscB.start();
  noiseSource.start();
  lfo.start();

  const playTone = (freqStart, freqEnd, duration, type = 'sine', peakGain = 0.12, delay = 0, wet = true) => {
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
      gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.06, duration * 0.28));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(compressor);
      if (wet) gain.connect(reverbSend);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch {
      // Ignore audio scheduling errors
    }
  };

  // Evolve space chord progression every 7.2s & add delicate starlight harp notes
  const chordTimer = setInterval(() => {
    if (ctx.state !== 'running') return;
    chordIndex = (chordIndex + 1) % CHORDS.length;
    const targetChord = CHORDS[chordIndex];
    const now = ctx.currentTime;
    padVoices.forEach((v, i) => {
      const f = targetChord[i];
      v.oscA.frequency.setTargetAtTime(f, now, 1.45);
      v.oscB.frequency.setTargetAtTime(f * 1.0035, now, 1.45);
    });
  }, 7200);

  let pluckStep = 0;
  const arpOrder = [1, 2, 3, 2];
  const starlightTimer = setInterval(() => {
    if (ctx.state !== 'running' || masterGain.gain.value < 0.05) return;
    const chord = CHORDS[chordIndex];
    const note = chord[arpOrder[pluckStep % arpOrder.length]] * (pluckStep % 5 === 0 ? 4 : 2);
    pluckStep++;
    playTone(note, note, 1.35, 'sine', 0.032, 0, true);
  }, 1850);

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
      const target = muted ? 0.0001 : 0.88;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.14);
    },
    updateFlightTelemetry: ({ speedRatio, activeBoost, isLanded }) => {
      if (ctx.state !== 'running') return;
      const now = ctx.currentTime;

      // Ion Reactor Core gently swells in fullness (NOT RPM pitch rev!)
      ionFilter.frequency.setTargetAtTime(isLanded ? 130 : 185 + speedRatio * 95, now, 0.14);
      ionGain.gain.setTargetAtTime(isLanded ? 0.03 : 0.055 + speedRatio * 0.035, now, 0.14);

      // Ethereal warp choir fades in cleanly at speed
      const shimmerTarget = isLanded ? 0.0001 : 0.012 + speedRatio * 0.032 + (activeBoost ? 0.025 : 0);
      warpShimmerGain.gain.setTargetAtTime(shimmerTarget, now, 0.22);

      // Smooth cosmic plasma airflow sweep
      rumbleFilter.frequency.setTargetAtTime(isLanded ? 120 : 190 + speedRatio * 180 + (activeBoost ? 140 : 0), now, 0.14);
      rumbleGain.gain.setTargetAtTime(isLanded ? 0.014 : 0.035 + speedRatio * 0.055 + (activeBoost ? 0.045 : 0), now, 0.14);

      plasmaFilter.frequency.setTargetAtTime(isLanded ? 300 : 480 + speedRatio * 900 + (activeBoost ? 850 : 0), now, 0.16);
      plasmaGain.gain.setTargetAtTime(isLanded ? 0.005 : 0.018 + speedRatio * 0.04 + (activeBoost ? 0.045 : 0), now, 0.16);
    },
    playStartup: () => {
      playTone(440.0, 440.0, 0.45, 'sine', 0.08, 0, true);
      playTone(659.25, 659.25, 0.55, 'sine', 0.08, 0.11, true);
      playTone(880.0, 880.0, 0.9, 'sine', 0.065, 0.22, true);
    },
    playLiftoff: () => {
      // Antigravity magnetic release + soft harmonic telemetry sweep (no revving sawtooth!)
      playTone(82.41, 146.83, 0.75, 'sine', 0.085, 0, true);
      playTone(440.0, 523.25, 0.55, 'sine', 0.055, 0.05, true);
    },
    playBoost: () => {
      // Deep sub-light warp ignition pulse + shimmering fifth sweep
      playTone(95.0, 42.0, 0.5, 'sine', 0.11, 0, false);
      playTone(329.63, 440.0, 0.65, 'sine', 0.055, 0.03, true);
    },
    playDocking: () => {
      // Soft magnetic latch + warm celestial landing triad
      playTone(110.0, 55.0, 0.35, 'sine', 0.1, 0, false);
      playTone(523.25, 523.25, 0.6, 'sine', 0.08, 0.04, true);
      playTone(659.25, 659.25, 0.75, 'sine', 0.08, 0.14, true);
      playTone(880.0, 880.0, 1.0, 'sine', 0.065, 0.24, true);
    },
    playThud: () => {
      // Shield deflector resonance rather than a harsh metallic thump
      playTone(125.0, 44.0, 0.3, 'sine', 0.14, 0, false);
      playTone(740.0, 480.0, 0.22, 'sine', 0.045, 0, true);
    },
    dispose: () => {
      clearInterval(chordTimer);
      clearInterval(starlightTimer);
      try {
        noiseSource.stop();
        ionSubA.stop();
        ionSubB.stop();
        ionHarmonic.stop();
        shimmerOscA.stop();
        shimmerOscB.stop();
        lfo.stop();
        padVoices.forEach((v) => {
          v.oscA.stop();
          v.oscB.stop();
        });
        ctx.close();
      } catch {
        // Already closed
      }
    }
  };
}

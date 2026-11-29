/**
 * Real Sample-Driven Spaceship Audio Engine & Ambient Space BGM.
 * Uses curated CC0 audio assets in /public/audio/:
 * - space_bgm.mp3: Streaming ambient space exploration soundtrack ("Out There")
 * - rocket_drive_loop.wav: Seamless deep rocket thruster loop modulated by speed, throttle & boost
 * - ship_hum.mp3: Warm sci-fi reactor bridge cabin hum
 * - liftoff_ignite.wav: Crisp thruster ignition for liftoff / boost engagement
 * - dock_clamp.wav + dock_chime.wav: Quiet pneumatic landing strut lock + telemetry chime
 */
export function createSpaceAudioEngine() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  let disposed = false;
  let isMuted = true;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.connect(ctx.destination);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, ctx.currentTime);
  compressor.knee.setValueAtTime(16, ctx.currentTime);
  compressor.ratio.setValueAtTime(3.0, ctx.currentTime);
  compressor.connect(masterGain);

  // ── 1. STREAMING SPACE TRAVEL BGM (/audio/space_bgm.mp3) ──
  const bgmGain = ctx.createGain();
  bgmGain.gain.setValueAtTime(0.28, ctx.currentTime);
  bgmGain.connect(compressor);

  const bgmEl = new Audio('/audio/space_bgm.mp3');
  bgmEl.loop = true;
  bgmEl.preload = 'auto';
  try {
    const bgmSource = ctx.createMediaElementSource(bgmEl);
    bgmSource.connect(bgmGain);
  } catch {
    // Fallback direct element volume if MediaElementSource fails
    bgmEl.volume = 0.25;
  }

  // ── 2. DYNAMIC SPACESHIP DRIVE & HUM NODES ──
  const humGain = ctx.createGain();
  humGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  humGain.connect(compressor);

  const driveFilter = ctx.createBiquadFilter();
  driveFilter.type = 'lowpass';
  driveFilter.Q.setValueAtTime(1.1, ctx.currentTime);
  driveFilter.frequency.setValueAtTime(260, ctx.currentTime);

  const driveGain = ctx.createGain();
  driveGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  driveFilter.connect(driveGain);
  driveGain.connect(compressor);

  const buffers = {};
  let humSource = null;
  let driveSource = null;

  const loadBuffer = async (key, url) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      if (disposed) return null;
      const decoded = await ctx.decodeAudioData(arr);
      if (disposed) return null;
      buffers[key] = decoded;
      return decoded;
    } catch {
      return null;
    }
  };

  // Preload lightweight SFX & seamless propulsion loops immediately
  Promise.all([
    loadBuffer('hum', '/audio/ship_hum.mp3'),
    loadBuffer('drive', '/audio/rocket_drive_loop.wav'),
    loadBuffer('ignite', '/audio/liftoff_ignite.wav'),
    loadBuffer('clamp', '/audio/dock_clamp.wav'),
    loadBuffer('chime', '/audio/dock_chime.wav')
  ]).then(() => {
    if (disposed) return;

    if (buffers.hum && !humSource) {
      humSource = ctx.createBufferSource();
      humSource.buffer = buffers.hum;
      humSource.loop = true;
      humSource.connect(humGain);
      humSource.start();
    }

    if (buffers.drive && !driveSource) {
      driveSource = ctx.createBufferSource();
      driveSource.buffer = buffers.drive;
      driveSource.loop = true;
      driveSource.connect(driveFilter);
      driveSource.start();
    }
  });

  const playOneShot = (key, { gain = 0.2, rate = 1.0, lowpassHz = null, delay = 0 } = {}) => {
    if (disposed || isMuted || !buffers[key]) return;
    try {
      const start = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = buffers[key];
      src.playbackRate.setValueAtTime(rate, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, start);

      if (lowpassHz) {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(lowpassHz, start);
        src.connect(lp);
        lp.connect(g);
      } else {
        src.connect(g);
      }

      g.connect(compressor);
      src.start(start);
    } catch {
      // Ignore playback error
    }
  };

  return {
    ctx,
    buffers,
    bgmEl,
    setMuted: async (muted) => {
      isMuted = muted;
      const target = muted ? 0.0001 : 0.85;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
      if (!muted) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        bgmEl.play().catch(() => {});
      } else {
        try {
          bgmEl.pause();
        } catch {
          // Ignore pause error
        }
      }
    },
    updateFlightTelemetry: ({ speedRatio = 0, throttle = 0, activeBoost = false, isLanded = true }) => {
      if (disposed || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      // Drive follows both velocity and immediate throttle demand during liftoff/acceleration
      const thrustDrive = isLanded
        ? 0
        : Math.min(1.0, Math.max(speedRatio, throttle * 0.82) + (activeBoost ? 0.24 : 0));

      humGain.gain.setTargetAtTime(isLanded ? 0.11 : 0.2, now, 0.2);

      driveFilter.frequency.setTargetAtTime(
        isLanded ? 220 : 300 + thrustDrive * 680 + (activeBoost ? 340 : 0),
        now,
        0.14
      );
      driveGain.gain.setTargetAtTime(
        isLanded ? 0.0001 : 0.1 + thrustDrive * 0.44 + (activeBoost ? 0.14 : 0),
        now,
        0.14
      );
      if (driveSource) {
        driveSource.playbackRate.setTargetAtTime(
          isLanded ? 0.85 : 0.88 + thrustDrive * 0.24 + (activeBoost ? 0.1 : 0),
          now,
          0.18
        );
      }
    },
    playStartup: () => {
      playOneShot('chime', { gain: 0.12, rate: 1.0, lowpassHz: 3200 });
    },
    playLiftoff: () => {
      // Smooth thruster ignition flare at balanced volume
      playOneShot('ignite', { gain: 0.22, rate: 1.0, lowpassHz: 1500 });
    },
    playBoost: () => {
      // Subtle warp engagement swell atop accelerating drive loop
      playOneShot('ignite', { gain: 0.16, rate: 1.15, lowpassHz: 1800 });
    },
    playDocking: () => {
      // Quiet pneumatic landing strut lock + soft telemetry dock chime
      playOneShot('clamp', { gain: 0.16, rate: 0.9, lowpassHz: 950 });
      playOneShot('chime', { gain: 0.1, rate: 1.0, lowpassHz: 2600, delay: 0.09 });
    },
    playThud: () => {
      playOneShot('clamp', { gain: 0.24, rate: 0.65, lowpassHz: 500 });
    },
    dispose: () => {
      disposed = true;
      try {
        bgmEl.pause();
        bgmEl.src = '';
        if (humSource) humSource.stop();
        if (driveSource) driveSource.stop();
        ctx.close();
      } catch {
        // Already closed
      }
    }
  };
}

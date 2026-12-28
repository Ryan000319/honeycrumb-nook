// Honeycrumb Nook: Zero-Asset Pentatonic Web Audio Toybox & Procedural Cozy Jukebox
// Soft sine + triangle synthesis through a warm ~1800Hz lowpass filter.
// Every AudioContext operation is wrapped in try/catch for strict sandboxed iframes.

const PENTATONIC_NOTES = [
  523.25,  // C5
  587.33,  // D5
  659.25,  // E5
  783.99,  // G5
  880.0,   // A5
  1046.5,  // C6
  1174.66, // D6
  1318.5,  // E6
];

export const JUKEBOX_TRACK_IDS = [
  'track_none',
  'track_rain',
  'track_hearth',
  'track_lullaby',
  'track_cafe',
];

const MASTER_VOLUME = 0.88;
const LOWPASS_CUTOFF = 3800;
const SMOOTH_ATTACK = 0.008; // 8ms gentle attack, zero clicks or buzzers
const JUKEBOX_CROSSFADE = 0.35; // 350ms gentle ambient crossfade
const MUTE_STORAGE_KEY = 'honeycrumb_nook_muted';
const SFX_VOL_STORAGE_KEY = 'honeycrumb_nook_sfx_vol';
const MUSIC_VOL_STORAGE_KEY = 'honeycrumb_nook_music_vol';

// Warm clearly audible ambient track gains
const JUKEBOX_TRACK_GAINS = {
  track_none: 0,
  track_rain: 0.36,
  track_hearth: 0.38,
  track_lullaby: 0.38,
  track_cafe: 0.42,
};

let ctx = null;
let masterGain = null;
let masterFilter = null;
let masterCompressor = null;
let jukeboxMasterGain = null;
let noiseBuffer = null;
let loopNoiseBuffer = null;
let muted = false;
let sfxVolume = 1;
let musicVolume = 1;
let voiceDuckActive = false;
let voiceSessionActive = false;
let gestureHooked = false;
let resumePromise = null;
let lastPrimedState = '';

const MAX_CONCURRENT_SFX_VOICES = 16;
const IDLE_AUDIO_SUSPEND_MS = 120000;
let activeSfxVoices = 0;
let suspendTimer = null;
let idleSuspendTimer = null;

function cancelIdleAudioSuspend() {
  if (idleSuspendTimer !== null) {
    clearTimeout(idleSuspendTimer);
    idleSuspendTimer = null;
  }
}

function scheduleIdleAudioSuspend() {
  cancelIdleAudioSuspend();
  if (activeJukeboxTrack !== 'track_none' && !muted) return;
  idleSuspendTimer = setTimeout(() => {
    idleSuspendTimer = null;
    try {
      if (
        ctx &&
        ctx.state === 'running' &&
        activeSfxVoices === 0 &&
        (activeJukeboxTrack === 'track_none' || muted) &&
        typeof ctx.suspend === 'function'
      ) {
        ctx.suspend().catch(() => {});
      }
    } catch {
      // Ignore suspend errors
    }
  }, IDLE_AUDIO_SUSPEND_MS);
}

function fireHaptic(kind) {
  try {
    if (typeof window !== 'undefined' && typeof window.__shTriggerHaptic === 'function') {
      window.__shTriggerHaptic(kind);
    }
  } catch {
    // Ignore haptic bridge errors
  }
}

function reserveSfxVoice(maxMs = 2000) {
  if (activeSfxVoices >= MAX_CONCURRENT_SFX_VOICES) return null;
  cancelIdleAudioSuspend();
  activeSfxVoices += 1;
  let released = false;
  let safetyId = null;
  const release = () => {
    if (released) return;
    released = true;
    if (safetyId !== null) {
      clearTimeout(safetyId);
      safetyId = null;
    }
    if (activeSfxVoices > 0) activeSfxVoices -= 1;
    if (activeSfxVoices === 0) scheduleIdleAudioSuspend();
  };
  safetyId = setTimeout(release, Math.max(300, Math.round(maxMs)));
  return release;
}

let activeJukeboxTrack = 'track_none';
let currentTrackInstance = null;
let jukeboxGeneration = 0;

function clampVolume(v, fallback = 1) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

try {
  if (typeof window !== 'undefined' && window.localStorage) {
    muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    const savedSfx = window.localStorage.getItem(SFX_VOL_STORAGE_KEY);
    if (savedSfx !== null) sfxVolume = clampVolume(savedSfx, 1);
    const savedMusic = window.localStorage.getItem(MUSIC_VOL_STORAGE_KEY);
    if (savedMusic !== null) musicVolume = clampVolume(savedMusic, 1);
  }
} catch {
  muted = false;
}

function isDocumentHidden() {
  try {
    return typeof document !== 'undefined' && Boolean(document.hidden);
  } catch {
    return false;
  }
}

function normalizeTrackId(trackId) {
  return JUKEBOX_TRACK_IDS.includes(trackId) ? trackId : 'track_none';
}

function getAudioContextClass() {
  try {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  } catch {
    return null;
  }
}

function enablePlaybackAudioSession() {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      const desired = voiceSessionActive ? 'play-and-record' : 'playback';
      if (navigator.audioSession.type !== desired) {
        navigator.audioSession.type = desired;
      }
    }
  } catch {
    // Ignore on browsers without AudioSession API
  }
}

function primeIosAudioHardware(audioCtx) {
  try {
    if (!audioCtx || audioCtx.state === 'closed') return;
    if (lastPrimedState === 'running' && audioCtx.state === 'running') return;
    const buf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate || 44100);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    src.start(0);
    src.onended = () => {
      try {
        src.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
    lastPrimedState = audioCtx.state;
  } catch {
    // Ignore hardware prime errors
  }
}

function resetClosedContext() {
  try {
    stopCurrentTrackInstance(0.04);
  } catch {
    // Ignore
  }
  ctx = null;
  masterGain = null;
  masterFilter = null;
  masterCompressor = null;
  jukeboxMasterGain = null;
  noiseBuffer = null;
  loopNoiseBuffer = null;
  resumePromise = null;
  lastPrimedState = '';
}

function ensureContext() {
  try {
    enablePlaybackAudioSession();
    if (ctx && ctx.state === 'closed') {
      resetClosedContext();
    }
    if (!ctx) {
      const AudioCtx = getAudioContextClass();
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.setValueAtTime(LOWPASS_CUTOFF, ctx.currentTime);
      masterFilter.Q.setValueAtTime(0.65, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME * sfxVolume, ctx.currentTime);

      jukeboxMasterGain = ctx.createGain();
      jukeboxMasterGain.gain.setValueAtTime(muted ? 0 : musicVolume, ctx.currentTime);

      masterGain.connect(masterFilter);
      jukeboxMasterGain.connect(masterFilter);

      if (typeof ctx.createDynamicsCompressor === 'function') {
        try {
          masterCompressor = ctx.createDynamicsCompressor();
          masterCompressor.threshold.setValueAtTime(-14, ctx.currentTime);
          masterCompressor.knee.setValueAtTime(12, ctx.currentTime);
          masterCompressor.ratio.setValueAtTime(4, ctx.currentTime);
          masterCompressor.attack.setValueAtTime(0.005, ctx.currentTime);
          masterCompressor.release.setValueAtTime(0.15, ctx.currentTime);
          masterFilter.connect(masterCompressor);
          masterCompressor.connect(ctx.destination);
        } catch {
          masterCompressor = null;
          masterFilter.connect(ctx.destination);
        }
      } else {
        masterFilter.connect(ctx.destination);
      }

      ctx.onstatechange = () => {
        try {
          if (ctx && ctx.state === 'running') {
            lastPrimedState = 'running';
            syncJukeboxAfterUnlock();
          } else if (ctx) {
            lastPrimedState = ctx.state;
          }
        } catch {
          // Ignore statechange errors
        }
      };
    }

    if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
      if (!resumePromise) {
        const p = ctx.resume();
        if (p && typeof p.then === 'function') {
          resumePromise = p
            .then(() => {
              resumePromise = null;
              if (ctx && ctx.state === 'running') {
                lastPrimedState = 'running';
                syncJukeboxAfterUnlock();
              }
            })
            .catch(() => {
              resumePromise = null;
            });
        }
      }
    }

    return ctx;
  } catch {
    return null;
  }
}

function runWhenAudioReady(fn) {
  try {
    if (muted) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'running') {
      fn(audioCtx);
      return;
    }
    const queuedAt = Date.now();
    if (resumePromise) {
      resumePromise.then(() => {
        if (!muted && ctx && ctx.state === 'running' && Date.now() - queuedAt < 500) {
          try {
            fn(ctx);
          } catch {
            // Ignore deferred audio errors
          }
        }
      }).catch(() => {});
    }
  } catch {
    // Ignore audio errors
  }
}

function syncJukeboxAfterUnlock() {
  try {
    if (!ctx || ctx.state !== 'running') return;
    if (muted || isDocumentHidden()) return;
    if (activeJukeboxTrack === 'track_none') return;
    if (
      currentTrackInstance &&
      currentTrackInstance.trackId === activeJukeboxTrack &&
      !currentTrackInstance.stopped
    ) {
      return;
    }
    startTrackInstance(activeJukeboxTrack);
  } catch {
    // Ignore audio unlock errors
  }
}

function hookLifecycleAndUnlock() {
  if (gestureHooked) return;
  gestureHooked = true;
  try {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      try {
        enablePlaybackAudioSession();
        const audioCtx = ensureContext();
        if (audioCtx) {
          primeIosAudioHardware(audioCtx);
          if (audioCtx.state === 'running') {
            syncJukeboxAfterUnlock();
          }
        }
      } catch {
        // Ignore gesture unlock errors
      }
    };

    // Keep passive unlock hooks active for iOS Safari resume after interruptions
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('touchend', unlock, { capture: true, passive: true });
    window.addEventListener('mousedown', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });

    if (typeof document !== 'undefined') {
      const onVisibility = () => {
        try {
          if (document.hidden) {
            stopCurrentTrackInstance(0.18);
            if (suspendTimer) clearTimeout(suspendTimer);
            suspendTimer = setTimeout(() => {
              suspendTimer = null;
              try {
                if (document.hidden && ctx && ctx.state === 'running' && typeof ctx.suspend === 'function') {
                  ctx.suspend().catch(() => {});
                }
              } catch {
                // Ignore suspend errors
              }
            }, 240);
          } else {
            if (suspendTimer) {
              clearTimeout(suspendTimer);
              suspendTimer = null;
            }
            if (!muted) {
              const audioCtx = ctx || ensureContext();
              if (audioCtx && audioCtx.state !== 'running' && typeof audioCtx.resume === 'function') {
                ensureContext();
              } else if (activeJukeboxTrack !== 'track_none' && audioCtx && audioCtx.state === 'running') {
                syncJukeboxAfterUnlock();
              }
            }
          }
        } catch {
          // Ignore visibility errors
        }
      };
      document.addEventListener('visibilitychange', onVisibility);
    }
  } catch {
    // Ignore sandboxed event errors
  }
}

hookLifecycleAndUnlock();

function getNoiseBuffer(audioCtx) {
  try {
    if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) {
      return noiseBuffer;
    }
    const duration = 0.45;
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
    const buf = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    // Warm pink-tinted soft noise (running average smooths harsh hiss)
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.18 * white) / 1.18;
      data[i] = last * 2.2;
    }
    noiseBuffer = buf;
    return noiseBuffer;
  } catch {
    return null;
  }
}

function getLoopNoiseBuffer(audioCtx) {
  try {
    if (loopNoiseBuffer && loopNoiseBuffer.sampleRate === audioCtx.sampleRate) {
      return loopNoiseBuffer;
    }
    const duration = 3.0;
    const sampleRate = audioCtx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const fadeSamples = Math.min(Math.floor(sampleRate * 0.12), Math.floor(length / 6));
    const buf = audioCtx.createBuffer(1, length, sampleRate);
    const data = buf.getChannelData(0);

    // Paul Kellet pink-noise approximation for warm rain & hearth beds
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    const raw = new Float32Array(length + fadeSamples);
    for (let i = 0; i < raw.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      raw[i] = Math.max(-1, Math.min(1, pink * 0.34));
    }

    // Crossfade loop seam so looping playback is completely click-free
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const t = i / fadeSamples;
        data[i] = raw[i] * t + raw[length + i] * (1 - t);
      } else {
        data[i] = raw[i];
      }
    }

    loopNoiseBuffer = buf;
    return loopNoiseBuffer;
  } catch {
    return null;
  }
}

function playSoftVoice({
  freq = 523.25,
  endFreq = null,
  glideTime = 0.08,
  type = 'sine',
  harmonicType = 'triangle',
  harmonicRatio = 2,
  harmonicGain = 0.14,
  startDelay = 0,
  attack = SMOOTH_ATTACK,
  decay = 0.25,
  peakGain = 0.2,
  localCutoff = 3600,
  destination = null,
}) {
  runWhenAudioReady((audioCtx) => {
    const outNode = destination || masterGain;
    if (!audioCtx || !outNode) return;
    const releaseVoice = reserveSfxVoice((startDelay + attack + decay) * 1000 + 350);
    if (!releaseVoice) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const safeAttack = Math.max(SMOOTH_ATTACK, attack);
    const safeDecay = Math.max(0.03, decay);
    const endTime = now + safeAttack + safeDecay + 0.02;

    const voiceFilter = audioCtx.createBiquadFilter();
    voiceFilter.type = 'lowpass';
    voiceFilter.frequency.setValueAtTime(Math.min(localCutoff, LOWPASS_CUTOFF), now);
    voiceFilter.Q.setValueAtTime(0.6, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + safeAttack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeAttack + safeDecay);

    const osc = audioCtx.createOscillator();
    osc.type = type === 'triangle' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + Math.max(0.015, glideTime));
    }

    osc.connect(voiceFilter);

    let subOsc = null;
    let subGain = null;
    if (harmonicGain > 0 && harmonicRatio > 0) {
      subOsc = audioCtx.createOscillator();
      subOsc.type = harmonicType === 'sine' ? 'sine' : 'triangle';
      subOsc.frequency.setValueAtTime(freq * harmonicRatio, now);
      if (endFreq !== null && endFreq > 0) {
        subOsc.frequency.exponentialRampToValueAtTime(
          endFreq * harmonicRatio,
          now + Math.max(0.015, glideTime)
        );
      }
      subGain = audioCtx.createGain();
      subGain.gain.setValueAtTime(harmonicGain, now);
      subOsc.connect(subGain);
      subGain.connect(voiceFilter);
    }

    voiceFilter.connect(env);
    env.connect(outNode);

    osc.start(now);
    osc.stop(endTime);
    if (subOsc) {
      subOsc.start(now);
      subOsc.stop(endTime);
    }

    osc.onended = () => {
      releaseVoice();
      try {
        osc.disconnect();
        if (subOsc) subOsc.disconnect();
        if (subGain) subGain.disconnect();
        voiceFilter.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  });
}

function playArcVoice({
  startFreq = 360,
  midFreq = 600,
  endFreq = 480,
  riseTime = 0.04,
  fallTime = 0.07,
  type = 'sine',
  harmonicType = 'triangle',
  harmonicRatio = 2,
  harmonicGain = 0.14,
  startDelay = 0,
  attack = 0.009,
  decay = 0.14,
  peakGain = 0.2,
  localCutoff = 3200,
}) {
  runWhenAudioReady((audioCtx) => {
    if (!audioCtx || !masterGain) return;
    const releaseVoice = reserveSfxVoice((startDelay + attack + decay) * 1000 + 350);
    if (!releaseVoice) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const safeAttack = Math.max(SMOOTH_ATTACK, attack);
    const safeDecay = Math.max(0.04, decay);
    const tMid = now + Math.max(0.012, riseTime);
    const tEnd = tMid + Math.max(0.015, fallTime);
    const stopTime = now + safeAttack + safeDecay + 0.025;

    const voiceFilter = audioCtx.createBiquadFilter();
    voiceFilter.type = 'lowpass';
    voiceFilter.frequency.setValueAtTime(Math.min(localCutoff, LOWPASS_CUTOFF), now);
    voiceFilter.Q.setValueAtTime(0.65, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + safeAttack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeAttack + safeDecay);

    const osc = audioCtx.createOscillator();
    osc.type = type === 'triangle' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, midFreq), tMid);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), tEnd);
    osc.connect(voiceFilter);

    let subOsc = null;
    let subGain = null;
    if (harmonicGain > 0 && harmonicRatio > 0) {
      subOsc = audioCtx.createOscillator();
      subOsc.type = harmonicType === 'sine' ? 'sine' : 'triangle';
      subOsc.frequency.setValueAtTime(startFreq * harmonicRatio, now);
      subOsc.frequency.exponentialRampToValueAtTime(Math.max(40, midFreq * harmonicRatio), tMid);
      subOsc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq * harmonicRatio), tEnd);
      subGain = audioCtx.createGain();
      subGain.gain.setValueAtTime(harmonicGain, now);
      subOsc.connect(subGain);
      subGain.connect(voiceFilter);
    }

    voiceFilter.connect(env);
    env.connect(masterGain);

    osc.start(now);
    osc.stop(stopTime);
    if (subOsc) {
      subOsc.start(now);
      subOsc.stop(stopTime);
    }

    osc.onended = () => {
      releaseVoice();
      try {
        osc.disconnect();
        if (subOsc) subOsc.disconnect();
        if (subGain) subGain.disconnect();
        voiceFilter.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  });
}

function playFilteredNoise({
  startDelay = 0,
  duration = 0.12,
  attack = 0.012,
  peakGain = 0.08,
  bandFreq = 1200,
  bandQ = 1.1,
  destination = null,
}) {
  runWhenAudioReady((audioCtx) => {
    const outNode = destination || masterGain;
    if (!audioCtx || !outNode) return;
    const releaseVoice = reserveSfxVoice((startDelay + attack + duration) * 1000 + 350);
    if (!releaseVoice) return;
    const buf = getNoiseBuffer(audioCtx);
    if (!buf) {
      releaseVoice();
      return;
    }

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const safeAttack = Math.max(SMOOTH_ATTACK, attack);
    const safeDuration = Math.max(0.025, duration);

    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(bandFreq, LOWPASS_CUTOFF), now);
    bp.Q.setValueAtTime(bandQ, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + safeAttack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeAttack + safeDuration);

    src.connect(bp);
    bp.connect(env);
    env.connect(outNode);

    src.start(now);
    src.stop(now + safeAttack + safeDuration + 0.02);

    src.onended = () => {
      releaseVoice();
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  });
}

function playPurrBreath({ startDelay = 0, duration = 0.34, baseFreq = 114, peakGain = 0.15 }) {
  runWhenAudioReady((audioCtx) => {
    if (!audioCtx || !masterGain) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const attack = Math.max(0.032, SMOOTH_ATTACK);
    const stopTime = now + attack + duration + 0.04;

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.Q.setValueAtTime(0.85, now);

    const amGain = audioCtx.createGain();
    amGain.gain.setValueAtTime(0.66, now);

    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24.5, now);
    const lfoDepth = audioCtx.createGain();
    lfoDepth.gain.setValueAtTime(0.32, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(amGain.gain);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + attack);
    env.gain.setValueAtTime(peakGain * 0.92, now + attack + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + duration);

    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.linearRampToValueAtTime(baseFreq * 0.94, now + attack + duration);

    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.24, now);

    osc1.connect(lp);
    osc2.connect(osc2Gain);
    osc2Gain.connect(lp);
    lp.connect(amGain);
    amGain.connect(env);
    env.connect(masterGain);

    lfo.start(now);
    osc1.start(now);
    osc2.start(now);
    lfo.stop(stopTime);
    osc1.stop(stopTime);
    osc2.stop(stopTime);

    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        osc2Gain.disconnect();
        lfo.disconnect();
        lfoDepth.disconnect();
        lp.disconnect();
        amGain.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  });
}

function playQuackSyllable({
  startDelay = 0,
  startFreq = 420,
  endFreq = 315,
  formantStart = 860,
  formantEnd = 520,
  duration = 0.115,
  peakGain = 0.21,
}) {
  runWhenAudioReady((audioCtx) => {
    if (!audioCtx || !masterGain) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const attack = Math.max(0.011, SMOOTH_ATTACK);
    const stopTime = now + attack + duration + 0.03;

    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + attack + duration * 0.85);

    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(startFreq * 0.5, now);
    sub.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + attack + duration * 0.85);
    const subGain = audioCtx.createGain();
    subGain.gain.setValueAtTime(0.32, now);

    const formant = audioCtx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(formantStart, now);
    formant.frequency.exponentialRampToValueAtTime(formantEnd, now + attack + duration * 0.8);
    formant.Q.setValueAtTime(2.9, now);

    const bodyLp = audioCtx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.setValueAtTime(1150, now);
    bodyLp.Q.setValueAtTime(0.7, now);

    const bodyMix = audioCtx.createGain();
    bodyMix.gain.setValueAtTime(0.45, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + duration);

    osc.connect(formant);
    osc.connect(bodyLp);
    sub.connect(subGain);
    subGain.connect(bodyLp);
    formant.connect(env);
    bodyLp.connect(bodyMix);
    bodyMix.connect(env);
    env.connect(masterGain);

    osc.start(now);
    sub.start(now);
    osc.stop(stopTime);
    sub.stop(stopTime);

    osc.onended = () => {
      try {
        osc.disconnect();
        sub.disconnect();
        subGain.disconnect();
        formant.disconnect();
        bodyLp.disconnect();
        bodyMix.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  });
}

/* ==========================================================================
   Procedural Cozy Music-Box Jukebox Engine
   ========================================================================== */

function stopCurrentTrackInstance(fadeSeconds = JUKEBOX_CROSSFADE) {
  const inst = currentTrackInstance;
  currentTrackInstance = null;
  if (!inst || inst.stopped) return;
  inst.stopped = true;

  try {
    for (const timerId of inst.timers) {
      clearTimeout(timerId);
    }
    inst.timers.clear();
  } catch {
    // Ignore timer clear errors
  }

  try {
    const audioCtx = inst.ctx;
    const gainNode = inst.trackGain;
    if (audioCtx && gainNode) {
      const now = audioCtx.currentTime;
      const safeFade = Math.max(0.04, fadeSeconds);
      gainNode.gain.cancelScheduledValues(now);
      const currentVal = Math.max(0.0001, gainNode.gain.value || 0.0001);
      gainNode.gain.setValueAtTime(currentVal, now);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + safeFade);
    }
  } catch {
    // Ignore fade-out errors
  }

  const cleanupDelayMs = Math.round(Math.max(0.06, fadeSeconds) * 1000) + 90;
  try {
    if (inst.cleanupTimer) {
      clearTimeout(inst.cleanupTimer);
      inst.cleanupTimer = null;
    }
    inst.cleanupTimer = setTimeout(() => {
      inst.cleanupTimer = null;
      try {
        for (const node of inst.loopNodes) {
          try {
            if (typeof node.stop === 'function') node.stop();
          } catch {
            // Already stopped
          }
          try {
            node.disconnect();
          } catch {
            // Ignore disconnect errors
          }
        }
        inst.loopNodes.length = 0;
        for (const extra of inst.disposables) {
          try {
            extra.disconnect();
          } catch {
            // Ignore disconnect errors
          }
        }
        inst.disposables.length = 0;
        if (inst.trackGain) {
          inst.trackGain.disconnect();
        }
      } catch {
        // Ignore cleanup errors
      }
    }, cleanupDelayMs);
  } catch {
    // Ignore timer scheduling errors
  }
}

function scheduleTrackTimer(inst, fn, delayMs) {
  if (!inst || inst.stopped) return;
  const id = setTimeout(() => {
    inst.timers.delete(id);
    if (inst.stopped || muted || isDocumentHidden()) return;
    try {
      fn();
    } catch {
      // Never break ambient loop
    }
  }, delayMs);
  inst.timers.add(id);
}

function playAmbientTone(inst, {
  freq = 523.25,
  type = 'sine',
  harmonicType = 'triangle',
  harmonicRatio = 2,
  harmonicGain = 0.14,
  startDelay = 0,
  attack = 0.014,
  decay = 1.1,
  peakGain = 0.35,
  localCutoff = 1650,
}) {
  try {
    if (!inst || inst.stopped || muted || !inst.ctx || !inst.trackGain) return;
    const audioCtx = inst.ctx;
    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const safeAttack = Math.max(SMOOTH_ATTACK, attack);
    const safeDecay = Math.max(0.06, decay);
    const stopTime = now + safeAttack + safeDecay + 0.03;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(localCutoff, LOWPASS_CUTOFF), now);
    filter.Q.setValueAtTime(0.55, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + safeAttack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeAttack + safeDecay);

    const osc = audioCtx.createOscillator();
    osc.type = type === 'triangle' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.connect(filter);

    let subOsc = null;
    let subGain = null;
    if (harmonicGain > 0 && harmonicRatio > 0) {
      subOsc = audioCtx.createOscillator();
      subOsc.type = harmonicType === 'sine' ? 'sine' : 'triangle';
      subOsc.frequency.setValueAtTime(freq * harmonicRatio, now);
      subGain = audioCtx.createGain();
      subGain.gain.setValueAtTime(harmonicGain, now);
      subOsc.connect(subGain);
      subGain.connect(filter);
    }

    filter.connect(env);
    env.connect(inst.trackGain);

    osc.start(now);
    osc.stop(stopTime);
    if (subOsc) {
      subOsc.start(now);
      subOsc.stop(stopTime);
    }

    osc.onended = () => {
      try {
        osc.disconnect();
        if (subOsc) subOsc.disconnect();
        if (subGain) subGain.disconnect();
        filter.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  } catch {
    // Ignore ambient tone errors
  }
}

function playAmbientNoisePulse(inst, {
  duration = 0.04,
  attack = SMOOTH_ATTACK,
  peakGain = 0.25,
  bandFreq = 1000,
  bandQ = 1.8,
}) {
  try {
    if (!inst || inst.stopped || muted || !inst.ctx || !inst.trackGain) return;
    const audioCtx = inst.ctx;
    const buf = getNoiseBuffer(audioCtx);
    if (!buf) return;

    const now = audioCtx.currentTime;
    const safeAttack = Math.max(SMOOTH_ATTACK, attack);
    const safeDuration = Math.max(0.02, duration);

    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(bandFreq, LOWPASS_CUTOFF), now);
    bp.Q.setValueAtTime(bandQ, now);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + safeAttack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeAttack + safeDuration);

    src.connect(bp);
    bp.connect(env);
    env.connect(inst.trackGain);

    src.start(now);
    src.stop(now + safeAttack + safeDuration + 0.02);

    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
  } catch {
    // Ignore ambient noise errors
  }
}

function attachContinuousNoiseBed(inst, { filterType = 'bandpass', freq = 800, q = 0.8, gain = 0.5, lfoRate = 0, lfoDepth = 0 }) {
  try {
    const audioCtx = inst.ctx;
    const buf = getLoopNoiseBuffer(audioCtx);
    if (!buf) return;

    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.min(freq, LOWPASS_CUTOFF), audioCtx.currentTime);
    filter.Q.setValueAtTime(q, audioCtx.currentTime);

    const bedGain = audioCtx.createGain();
    bedGain.gain.setValueAtTime(gain, audioCtx.currentTime);

    src.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(inst.trackGain);

    if (lfoRate > 0 && lfoDepth > 0) {
      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(lfoRate, audioCtx.currentTime);
      const depthNode = audioCtx.createGain();
      depthNode.gain.setValueAtTime(lfoDepth, audioCtx.currentTime);
      lfo.connect(depthNode);
      depthNode.connect(bedGain.gain);
      lfo.start(audioCtx.currentTime);
      inst.loopNodes.push(lfo);
      inst.disposables.push(depthNode);
    }

    src.start(audioCtx.currentTime);
    inst.loopNodes.push(src);
    inst.disposables.push(filter, bedGain);
  } catch {
    // Ignore noise bed errors
  }
}

function buildRainTrack(inst) {
  // Soft skylight rain bed + gentle low warmth
  attachContinuousNoiseBed(inst, {
    filterType: 'bandpass',
    freq: 920,
    q: 0.72,
    gain: 0.68,
    lfoRate: 0.14,
    lfoDepth: 0.12,
  });
  attachContinuousNoiseBed(inst, {
    filterType: 'lowpass',
    freq: 360,
    q: 0.6,
    gain: 0.28,
  });

  // Gentle skylight raindrops
  const dropNotes = [783.99, 880.0, 1046.5, 1174.66, 1318.5];
  const tickDrops = () => {
    const freq = dropNotes[Math.floor(Math.random() * dropNotes.length)];
    playAmbientTone(inst, {
      freq,
      type: 'sine',
      harmonicGain: 0,
      attack: 0.010,
      decay: 0.16,
      peakGain: 0.14 + Math.random() * 0.08,
      localCutoff: 1550,
    });
    const nextMs = 420 + Math.floor(Math.random() * 780);
    scheduleTrackTimer(inst, tickDrops, nextMs);
  };
  scheduleTrackTimer(inst, tickDrops, 320);

  // Distant warm rain-day chord sighs
  const chords = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 261.63, 329.63, 440.0], // Fmaj7
    [196.0, 293.66, 329.63, 392.0],  // G6
  ];
  let chordIndex = 0;
  const tickChord = () => {
    const chord = chords[chordIndex % chords.length];
    chordIndex += 1;
    chord.forEach((freq, i) => {
      playAmbientTone(inst, {
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.06,
        startDelay: i * 0.08,
        attack: 0.45,
        decay: 3.1,
        peakGain: 0.13,
        localCutoff: 1100,
      });
    });
    scheduleTrackTimer(inst, tickChord, 4400);
  };
  scheduleTrackTimer(inst, tickChord, 180);
}

function buildHearthTrack(inst) {
  // Warm breathing hearth ember rumble
  attachContinuousNoiseBed(inst, {
    filterType: 'lowpass',
    freq: 210,
    q: 0.75,
    gain: 0.85,
    lfoRate: 0.24,
    lfoDepth: 0.2,
  });
  attachContinuousNoiseBed(inst, {
    filterType: 'bandpass',
    freq: 460,
    q: 0.8,
    gain: 0.24,
    lfoRate: 0.37,
    lfoDepth: 0.08,
  });

  // Cozy crackling timber snaps
  const tickCrackle = () => {
    const isWarmThud = Math.random() < 0.22;
    if (isWarmThud) {
      playAmbientTone(inst, {
        freq: 135 + Math.random() * 48,
        type: 'triangle',
        harmonicGain: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.08,
        peakGain: 0.24,
        localCutoff: 420,
      });
    } else {
      playAmbientNoisePulse(inst, {
        duration: 0.026 + Math.random() * 0.025,
        attack: SMOOTH_ATTACK,
        peakGain: 0.32 + Math.random() * 0.22,
        bandFreq: 760 + Math.random() * 680,
        bandQ: 2.3,
      });
      if (Math.random() < 0.36) {
        scheduleTrackTimer(inst, () => {
          playAmbientNoisePulse(inst, {
            duration: 0.022,
            attack: SMOOTH_ATTACK,
            peakGain: 0.22,
            bandFreq: 1080 + Math.random() * 420,
            bandQ: 2.8,
          });
        }, 42 + Math.floor(Math.random() * 65));
      }
    }
    const nextMs = 190 + Math.floor(Math.random() * 640);
    scheduleTrackTimer(inst, tickCrackle, nextMs);
  };
  scheduleTrackTimer(inst, tickCrackle, 160);

  // Subtle golden hearth glow fifth swells
  const glowPairs = [
    [196.0, 293.66], // G3 + D4
    [220.0, 329.63], // A3 + E4
    [174.61, 261.63], // F3 + C4
  ];
  let pairIdx = 0;
  const tickGlow = () => {
    const pair = glowPairs[pairIdx % glowPairs.length];
    pairIdx += 1;
    pair.forEach((freq) => {
      playAmbientTone(inst, {
        freq,
        type: 'sine',
        harmonicGain: 0,
        attack: 0.65,
        decay: 3.4,
        peakGain: 0.11,
        localCutoff: 750,
      });
    });
    scheduleTrackTimer(inst, tickGlow, 5200);
  };
  scheduleTrackTimer(inst, tickGlow, 350);
}

function buildLullabyTrack(inst) {
  // Slow rotating brass-pin music box waltz in C major
  const melody = [
    { note: 659.25, bass: 261.63 }, // E5 / C4
    { note: 783.99, bass: 0 },      // G5
    { note: 1046.5, bass: 0 },      // C6
    { note: 987.77, bass: 220.0 },  // B5 / A3
    { note: 783.99, bass: 0 },      // G5
    { note: 659.25, bass: 0 },      // E5
    { note: 587.33, bass: 174.61 }, // D5 / F3
    { note: 783.99, bass: 0 },      // G5
    { note: 880.0,  bass: 0 },      // A5
    { note: 1046.5, bass: 196.0 },  // C6 / G3
    { note: 987.77, bass: 0 },      // B5
    { note: 783.99, bass: 0 },      // G5
    { note: 659.25, bass: 261.63 }, // E5 / C4
    { note: 587.33, bass: 0 },      // D5
    { note: 523.25, bass: 0 },      // C5
    { note: 0,      bass: 0 },      // breath
  ];

  let step = 0;
  const tickPin = () => {
    const entry = melody[step % melody.length];
    step += 1;

    if (entry.note > 0) {
      // Brass music-box tine
      playAmbientTone(inst, {
        freq: entry.note,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.18,
        attack: 0.010,
        decay: 1.38,
        peakGain: 0.42,
        localCutoff: 1750,
      });
      // Delicate wooden box resonance
      playAmbientTone(inst, {
        freq: entry.note * 0.5,
        type: 'sine',
        harmonicGain: 0,
        attack: 0.012,
        decay: 0.48,
        peakGain: 0.11,
        localCutoff: 900,
      });
    }

    if (entry.bass > 0) {
      playAmbientTone(inst, {
        freq: entry.bass,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.08,
        attack: 0.022,
        decay: 1.85,
        peakGain: 0.24,
        localCutoff: 1050,
      });
    }

    // Gentle human music-box rotation rubato
    const nextMs = 545 + Math.floor(Math.random() * 55);
    scheduleTrackTimer(inst, tickPin, nextMs);
  };
  scheduleTrackTimer(inst, tickPin, 120);
}

function buildCafeTrack(inst) {
  // Subtle warm Sunday bakery room air
  attachContinuousNoiseBed(inst, {
    filterType: 'bandpass',
    freq: 620,
    q: 0.9,
    gain: 0.16,
  });

  // Mellow electric-piano lo-fi chord loop
  const progression = [
    [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
    [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
    [196.0, 246.94, 293.66, 329.63, 440.0],  // G13
  ];
  let bar = 0;
  const tickRhodes = () => {
    const chord = progression[bar % progression.length];
    bar += 1;
    chord.forEach((freq, i) => {
      playAmbientTone(inst, {
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.11,
        startDelay: i * 0.042,
        attack: 0.048,
        decay: 2.35,
        peakGain: 0.22,
        localCutoff: 1420,
      });
    });
    scheduleTrackTimer(inst, tickRhodes, 2750);
  };
  scheduleTrackTimer(inst, tickRhodes, 90);

  // Ceramic porch wind chimes drifting between chords
  const chimeScale = [783.99, 880.0, 1046.5, 1174.66, 1318.5];
  const tickChime = () => {
    const note = chimeScale[Math.floor(Math.random() * chimeScale.length)];
    playAmbientTone(inst, {
      freq: note,
      type: 'sine',
      harmonicType: 'triangle',
      harmonicRatio: 1.5,
      harmonicGain: 0.09,
      attack: 0.012,
      decay: 1.25,
      peakGain: 0.2,
      localCutoff: 1750,
    });
    if (Math.random() < 0.4) {
      const partnerNote = chimeScale[Math.floor(Math.random() * chimeScale.length)];
      scheduleTrackTimer(inst, () => {
        playAmbientTone(inst, {
          freq: partnerNote,
          type: 'sine',
          harmonicGain: 0.05,
          attack: 0.012,
          decay: 1.05,
          peakGain: 0.14,
          localCutoff: 1700,
        });
      }, 220 + Math.floor(Math.random() * 180));
    }
    scheduleTrackTimer(inst, tickChime, 1350 + Math.floor(Math.random() * 1450));
  };
  scheduleTrackTimer(inst, tickChime, 920);
}

function startTrackInstance(trackId) {
  try {
    const normalized = normalizeTrackId(trackId);
    if (normalized === 'track_none' || muted || isDocumentHidden()) {
      stopCurrentTrackInstance(JUKEBOX_CROSSFADE);
      return;
    }

    const audioCtx = ensureContext();
    if (!audioCtx || !jukeboxMasterGain) return;
    if (audioCtx.state !== 'running') return;

    cancelIdleAudioSuspend();
    // Crossfade out previous track while new track fades in over 0.35s
    stopCurrentTrackInstance(JUKEBOX_CROSSFADE);

    const targetGain = JUKEBOX_TRACK_GAINS[normalized] || 0.38;
    const trackGain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(targetGain, now + JUKEBOX_CROSSFADE);
    trackGain.connect(jukeboxMasterGain);

    const inst = {
      id: ++jukeboxGeneration,
      trackId: normalized,
      ctx: audioCtx,
      trackGain,
      timers: new Set(),
      loopNodes: [],
      disposables: [],
      stopped: false,
    };

    currentTrackInstance = inst;

    if (normalized === 'track_rain') {
      buildRainTrack(inst);
    } else if (normalized === 'track_hearth') {
      buildHearthTrack(inst);
    } else if (normalized === 'track_lullaby') {
      buildLullabyTrack(inst);
    } else if (normalized === 'track_cafe') {
      buildCafeTrack(inst);
    }
  } catch {
    // Ignore track startup errors
  }
}

function syncMasterMute() {
  try {
    if (masterGain && ctx) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME * sfxVolume, now, 0.015);
    }
    if (jukeboxMasterGain && ctx) {
      const now = ctx.currentTime;
      jukeboxMasterGain.gain.cancelScheduledValues(now);
      jukeboxMasterGain.gain.setTargetAtTime(muted ? 0 : musicVolume, now, 0.03);
    }
  } catch {
    // Ignore audio errors
  }

  try {
    if (muted) {
      // Pause voice scheduler timers cleanly while muted
      stopCurrentTrackInstance(0.18);
    } else if (activeJukeboxTrack !== 'track_none' && !isDocumentHidden()) {
      const audioCtx = ensureContext();
      if (audioCtx && audioCtx.state === 'running') {
        startTrackInstance(activeJukeboxTrack);
      }
    }
  } catch {
    // Ignore jukebox mute sync errors
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
    }
  } catch {
    // Ignore storage errors
  }
}

export const sound = {
  isMuted() {
    return muted;
  },

  setMuted(nextMuted) {
    try {
      muted = Boolean(nextMuted);
      syncMasterMute();
    } catch {
      // Ignore errors
    }
    return muted;
  },

  toggleMute() {
    try {
      muted = !muted;
      syncMasterMute();
    } catch {
      // Ignore errors
    }
    return muted;
  },

  setSfxVolume(v) {
    try {
      sfxVolume = clampVolume(v, sfxVolume);
      if (masterGain && ctx) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME * sfxVolume, now, 0.02);
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SFX_VOL_STORAGE_KEY, String(sfxVolume));
      }
    } catch {
      // Safe no-op
    }
    return sfxVolume;
  },

  getSfxVolume() {
    return sfxVolume;
  },

  setMusicVolume(v) {
    try {
      musicVolume = clampVolume(v, musicVolume);
      if (jukeboxMasterGain && ctx) {
        const now = ctx.currentTime;
        const duckFactor = voiceDuckActive ? 0.22 : 1;
        jukeboxMasterGain.gain.cancelScheduledValues(now);
        jukeboxMasterGain.gain.setTargetAtTime(muted ? 0 : musicVolume * duckFactor, now, 0.03);
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(MUSIC_VOL_STORAGE_KEY, String(musicVolume));
      }
    } catch {
      // Safe no-op
    }
    return musicVolume;
  },

  setVoiceDucking(active) {
    try {
      voiceDuckActive = Boolean(active);
      if (jukeboxMasterGain && ctx) {
        const now = ctx.currentTime;
        const duckFactor = voiceDuckActive ? 0.22 : 1;
        jukeboxMasterGain.gain.cancelScheduledValues(now);
        jukeboxMasterGain.gain.setTargetAtTime(muted ? 0 : musicVolume * duckFactor, now, 0.08);
      }
    } catch {
      // Safe no-op
    }
    return voiceDuckActive;
  },

  setAudioSessionForVoice(active) {
    voiceSessionActive = Boolean(active);
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        if (voiceSessionActive) {
          try {
            navigator.audioSession.type = 'play-and-record';
          } catch {
            navigator.audioSession.type = 'auto';
          }
        } else {
          // Reset cleanly out of play-and-record so iOS restores full stereo speaker output
          navigator.audioSession.type = 'playback';
        }
      }
    } catch {
      // Ignore on browsers without AudioSession API
    }
    return voiceSessionActive;
  },

  getMusicVolume() {
    return musicVolume;
  },

  // Procedural Cozy Music-Box Jukebox controls
  setJukeboxTrack(trackId) {
    try {
      const normalized = normalizeTrackId(trackId);
      activeJukeboxTrack = normalized;

      if (normalized === 'track_none') {
        stopCurrentTrackInstance(JUKEBOX_CROSSFADE);
        return activeJukeboxTrack;
      }

      if (muted || isDocumentHidden()) {
        stopCurrentTrackInstance(0.18);
        return activeJukeboxTrack;
      }

      cancelIdleAudioSuspend();

      if (
        currentTrackInstance &&
        currentTrackInstance.trackId === normalized &&
        !currentTrackInstance.stopped
      ) {
        ensureContext();
        return activeJukeboxTrack;
      }

      const audioCtx = ensureContext();
      if (audioCtx && audioCtx.state === 'running') {
        startTrackInstance(normalized);
      }
      return activeJukeboxTrack;
    } catch {
      return activeJukeboxTrack;
    }
  },

  getJukeboxTrack() {
    return activeJukeboxTrack;
  },

  unlock() {
    try {
      enablePlaybackAudioSession();
      const audioCtx = ensureContext();
      if (audioCtx) {
        primeIosAudioHardware(audioCtx);
        if (audioCtx.state === 'running') {
          syncJukeboxAfterUnlock();
        }
      }
      return audioCtx ? audioCtx.state : 'uninitialized';
    } catch {
      return 'error';
    }
  },

  play(name, ...args) {
    try {
      const fn = typeof name === 'string' ? sound[name] : null;
      if (typeof fn === 'function' && name !== 'play' && name !== 'getDiagnostics' && name !== 'unlock') {
        return fn.apply(sound, args);
      }
      return sound.pop();
    } catch {
      return undefined;
    }
  },

  testChime() {
    try {
      sound.unlock();
      if (muted) return false;
      sound.chime(4);
      setTimeout(() => {
        try {
          if (!muted) sound.chime(6);
        } catch {
          // Ignore
        }
      }, 95);
      return true;
    } catch {
      return false;
    }
  },

  getDiagnostics() {
    return {
      state: ctx ? ctx.state : 'uninitialized',
      muted,
      sfxVolume,
      musicVolume,
      activeJukeboxTrack,
      isTrackRunning: Boolean(currentTrackInstance && !currentTrackInstance.stopped),
      activeSfxVoices,
      masterGain: masterGain ? Number(masterGain.gain.value.toFixed(4)) : null,
      jukeboxMasterGain: jukeboxMasterGain ? Number(jukeboxMasterGain.gain.value.toFixed(4)) : null,
      trackGain: currentTrackInstance?.trackGain ? Number(currentTrackInstance.trackGain.gain.value.toFixed(4)) : null,
    };
  },

  // Tactile wooden keycap press
  woodClick() {
    fireHaptic('tap');
    try {
      playSoftVoice({
        freq: 410,
        endFreq: 168,
        glideTime: 0.036,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 0.5,
        harmonicGain: 0.22,
        attack: SMOOTH_ATTACK,
        decay: 0.055,
        peakGain: 0.26,
        localCutoff: 2400,
      });
      playFilteredNoise({
        duration: 0.028,
        attack: SMOOTH_ATTACK,
        peakGain: 0.045,
        bandFreq: 980,
        bandQ: 1.6,
      });
    } catch {
      // Safe no-op
    }
  },

  // Warm marimba furniture / outfit pop (E5 -> G5)
  pop() {
    fireHaptic('tap');
    try {
      playSoftVoice({
        freq: 640,
        endFreq: 659.25, // E5
        glideTime: 0.018,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.14,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.14,
        peakGain: 0.28,
        localCutoff: 3200,
      });
      playSoftVoice({
        freq: 760,
        endFreq: 783.99, // G5
        glideTime: 0.02,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.12,
        startDelay: 0.055,
        attack: SMOOTH_ATTACK,
        decay: 0.21,
        peakGain: 0.30,
        localCutoff: 3400,
      });
    } catch {
      // Safe no-op
    }
  },

  // Ascending C-major pentatonic kalimba notes
  chime(index = 0) {
    try {
      const numeric = Number.isFinite(Number(index)) ? Math.floor(Number(index)) : 0;
      const clamped = Math.max(0, Math.min(PENTATONIC_NOTES.length - 1, numeric));
      const freq = PENTATONIC_NOTES[clamped];

      // Main kalimba tine tone
      playSoftVoice({
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.16,
        attack: SMOOTH_ATTACK,
        decay: 0.44,
        peakGain: 0.30,
        localCutoff: 3600,
      });
      // Soft warm wooden body resonance an octave below
      playSoftVoice({
        freq: freq * 0.5,
        type: 'sine',
        harmonicGain: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.14,
        peakGain: 0.06,
        localCutoff: 950,
      });
    } catch {
      // Safe no-op
    }
  },

  // Warm brass cafe door chime when partner visits
  bell() {
    fireHaptic('tap');
    try {
      // First warm chime (G5)
      playSoftVoice({
        freq: 783.99,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2.0,
        harmonicGain: 0.15,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.72,
        peakGain: 0.26,
        localCutoff: 3600,
      });
      playSoftVoice({
        freq: 783.99 * 1.5,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.005,
        attack: SMOOTH_ATTACK,
        decay: 0.48,
        peakGain: 0.08,
        localCutoff: 3400,
      });

      // Second brighter door bell (C6)
      playSoftVoice({
        freq: 1046.5,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.12,
        startDelay: 0.13,
        attack: SMOOTH_ATTACK,
        decay: 0.88,
        peakGain: 0.28,
        localCutoff: 3600,
      });
    } catch {
      // Safe no-op
    }
  },

  // Soft filtered paper rustle for drawer / sticky note
  paper() {
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.095,
        attack: 0.012,
        peakGain: 0.15,
        bandFreq: 1380,
        bandQ: 1.0,
      });
      playFilteredNoise({
        startDelay: 0.048,
        duration: 0.085,
        attack: 0.01,
        peakGain: 0.11,
        bandFreq: 1720,
        bandQ: 1.35,
      });
    } catch {
      // Safe no-op
    }
  },

  // Gentle warm rising glissando for honey syrup pour
  syrup() {
    try {
      playSoftVoice({
        freq: 392.0,     // G4
        endFreq: 783.99, // G5
        glideTime: 0.48,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.12,
        startDelay: 0,
        attack: 0.018,
        decay: 0.56,
        peakGain: 0.17,
        localCutoff: 1650,
      });
      playSoftVoice({
        freq: 523.25,    // C5
        endFreq: 1046.5, // C6
        glideTime: 0.45,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.0,
        harmonicGain: 0.09,
        startDelay: 0.09,
        attack: 0.016,
        decay: 0.54,
        peakGain: 0.14,
        localCutoff: 1800,
      });
      // Soft honey-drop bloom at the end
      playSoftVoice({
        freq: 880.0,
        endFreq: 1046.5,
        glideTime: 0.07,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.44,
        attack: SMOOTH_ATTACK,
        decay: 0.22,
        peakGain: 0.12,
        localCutoff: 1800,
      });
    } catch {
      // Safe no-op
    }
  },

  // Cute Polaroid camera click-whirr
  shutter() {
    try {
      // Soft mechanical shutter snap
      playFilteredNoise({
        startDelay: 0,
        duration: 0.032,
        attack: SMOOTH_ATTACK,
        peakGain: 0.13,
        bandFreq: 1420,
        bandQ: 1.4,
      });
      playSoftVoice({
        freq: 520,
        endFreq: 210,
        glideTime: 0.025,
        type: 'triangle',
        harmonicGain: 0,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.035,
        peakGain: 0.11,
        localCutoff: 1400,
      });
      // Cozy film-ejection whirr
      playSoftVoice({
        freq: 195,
        endFreq: 268,
        glideTime: 0.17,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 2,
        harmonicGain: 0.18,
        startDelay: 0.068,
        attack: 0.014,
        decay: 0.19,
        peakGain: 0.065,
        localCutoff: 900,
      });
      playFilteredNoise({
        startDelay: 0.072,
        duration: 0.16,
        attack: 0.015,
        peakGain: 0.035,
        bandFreq: 1120,
        bandQ: 1.8,
      });
      // Sweet confirmation pip
      playSoftVoice({
        freq: 783.99,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.24,
        attack: SMOOTH_ATTACK,
        decay: 0.14,
        peakGain: 0.085,
        localCutoff: 1700,
      });
    } catch {
      // Safe no-op
    }
  },

  // Joyful warm pentatonic arpeggio chord
  celebrate() {
    fireHaptic('celebrate');
    try {
      const arpeggio = [523.25, 659.25, 783.99, 880.0, 1046.5, 1318.5];
      arpeggio.forEach((freq, i) => {
        playSoftVoice({
          freq,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.12,
          startDelay: i * 0.068,
          attack: SMOOTH_ATTACK,
          decay: 0.56,
          peakGain: 0.22,
          localCutoff: 3600,
        });
      });

      // Warm finishing chord bloom (C5 + E5 + G5 + C6)
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq) => {
        playSoftVoice({
          freq,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 1,
          harmonicGain: 0.08,
          startDelay: 0.42,
          attack: 0.018,
          decay: 0.85,
          peakGain: 0.15,
          localCutoff: 3200,
        });
      });
    } catch {
      // Safe no-op
    }
  },

  // Cozy feline / capybara double-breath purr
  purr() {
    try {
      playPurrBreath({ startDelay: 0, duration: 0.34, baseFreq: 114, peakGain: 0.16 });
      playPurrBreath({ startDelay: 0.35, duration: 0.38, baseFreq: 102, peakGain: 0.13 });
      playFilteredNoise({
        startDelay: 0.02,
        duration: 0.32,
        attack: 0.032,
        peakGain: 0.028,
        bandFreq: 340,
        bandQ: 0.9,
      });
    } catch {
      // Safe no-op
    }
  },

  // Playful soft corgi pup double-yip
  bark() {
    try {
      playArcVoice({
        startFreq: 270,
        midFreq: 445,
        endFreq: 215,
        riseTime: 0.032,
        fallTime: 0.072,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 1.5,
        harmonicGain: 0.18,
        startDelay: 0,
        attack: 0.010,
        decay: 0.11,
        peakGain: 0.2,
        localCutoff: 1320,
      });
      playFilteredNoise({
        startDelay: 0.008,
        duration: 0.048,
        attack: 0.010,
        peakGain: 0.042,
        bandFreq: 860,
        bandQ: 1.4,
      });
      playArcVoice({
        startFreq: 310,
        midFreq: 515,
        endFreq: 248,
        riseTime: 0.028,
        fallTime: 0.068,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 1.5,
        harmonicGain: 0.16,
        startDelay: 0.14,
        attack: 0.010,
        decay: 0.105,
        peakGain: 0.18,
        localCutoff: 1380,
      });
    } catch {
      // Safe no-op
    }
  },

  // Cute round duckling double-quack
  quack() {
    try {
      playQuackSyllable({
        startDelay: 0,
        startFreq: 418,
        endFreq: 312,
        formantStart: 860,
        formantEnd: 520,
        duration: 0.115,
        peakGain: 0.21,
      });
      playQuackSyllable({
        startDelay: 0.145,
        startFreq: 452,
        endFreq: 338,
        formantStart: 920,
        formantEnd: 560,
        duration: 0.11,
        peakGain: 0.19,
      });
    } catch {
      // Safe no-op
    }
  },

  // Bouncy rubbery nose-boop & bunny hop
  boop() {
    try {
      playArcVoice({
        startFreq: 365,
        midFreq: 660,
        endFreq: 523.25,
        riseTime: 0.042,
        fallTime: 0.088,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.14,
        startDelay: 0,
        attack: 0.009,
        decay: 0.15,
        peakGain: 0.22,
        localCutoff: 1650,
      });
      playSoftVoice({
        freq: 783.99,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.035,
        attack: 0.009,
        decay: 0.11,
        peakGain: 0.08,
        localCutoff: 1700,
      });
    } catch {
      // Safe no-op
    }
  },

  // Rotary gacha capsule crank ratchets + hollow capsule tumble
  gachaCrank() {
    try {
      const ratchetFreqs = [330, 375, 425, 480];
      ratchetFreqs.forEach((freq, i) => {
        const delay = i * 0.074;
        playSoftVoice({
          freq,
          endFreq: freq * 0.62,
          glideTime: 0.032,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 2,
          harmonicGain: 0.12,
          startDelay: delay,
          attack: SMOOTH_ATTACK,
          decay: 0.046,
          peakGain: 0.14,
          localCutoff: 1450,
        });
        playFilteredNoise({
          startDelay: delay,
          duration: 0.025,
          attack: SMOOTH_ATTACK,
          peakGain: 0.04,
          bandFreq: 1180 + i * 95,
          bandQ: 1.9,
        });
      });

      // Capsule rolling down chute & landing
      playSoftVoice({
        freq: 540,
        endFreq: 340,
        glideTime: 0.055,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.1,
        startDelay: 0.33,
        attack: 0.009,
        decay: 0.09,
        peakGain: 0.18,
        localCutoff: 1400,
      });
      playSoftVoice({
        freq: 660,
        endFreq: 587.33,
        glideTime: 0.04,
        type: 'sine',
        harmonicGain: 0.08,
        startDelay: 0.42,
        attack: 0.009,
        decay: 0.11,
        peakGain: 0.16,
        localCutoff: 1550,
      });
      // Cheerful capsule reveal ping (C6)
      playSoftVoice({
        freq: 1046.5,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.1,
        startDelay: 0.49,
        attack: 0.010,
        decay: 0.32,
        peakGain: 0.17,
        localCutoff: 1800,
      });
    } catch {
      // Safe no-op
    }
  },

  // Gentle wool-sock footstep on warm timber floorboards
  footTap() {
    try {
      const jitter = 0.94 + Math.random() * 0.12;
      playSoftVoice({
        freq: 174 * jitter,
        endFreq: 96 * jitter,
        glideTime: 0.036,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 0.5,
        harmonicGain: 0.16,
        attack: SMOOTH_ATTACK,
        decay: 0.048,
        peakGain: 0.17,
        localCutoff: 880,
      });
      playFilteredNoise({
        duration: 0.026,
        attack: SMOOTH_ATTACK,
        peakGain: 0.024,
        bandFreq: 560 * jitter,
        bandQ: 1.3,
      });
    } catch {
      // Safe no-op
    }
  },

  // Soft cozy chat / emote speech-bubble pip
  chatPip(who = 'you') {
    try {
      const isPartner = who === 'her';
      const firstFreq = isPartner ? 659.25 : 523.25; // E5 vs C5
      const secondFreq = isPartner ? 880.0 : 783.99; // A5 vs G5

      playSoftVoice({
        freq: firstFreq,
        endFreq: firstFreq * 1.03,
        glideTime: 0.025,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.11,
        startDelay: 0,
        attack: 0.009,
        decay: 0.11,
        peakGain: 0.22,
        localCutoff: 3200,
      });
      playSoftVoice({
        freq: secondFreq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.09,
        startDelay: 0.054,
        attack: 0.009,
        decay: 0.15,
        peakGain: 0.24,
        localCutoff: 3400,
      });
    } catch {
      // Safe no-op
    }
  },

  // Playful springy boing for plushie drops, hops & silly pops
  boing() {
    try {
      playArcVoice({
        startFreq: 210,
        midFreq: 495,
        endFreq: 295,
        riseTime: 0.055,
        fallTime: 0.16,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.12,
        attack: 0.009,
        decay: 0.25,
        peakGain: 0.2,
        localCutoff: 1480,
      });
      playArcVoice({
        startFreq: 295,
        midFreq: 420,
        endFreq: 330,
        riseTime: 0.05,
        fallTime: 0.11,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.13,
        attack: 0.01,
        decay: 0.16,
        peakGain: 0.09,
        localCutoff: 1200,
      });
    } catch {
      // Safe no-op
    }
  },

  // Soft delighted surprise gasp / inhale shimmer
  gasp() {
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.14,
        attack: 0.03,
        peakGain: 0.075,
        bandFreq: 1320,
        bandQ: 1.8,
      });
      playSoftVoice({
        freq: 523.25,
        endFreq: 880,
        glideTime: 0.12,
        type: 'sine',
        harmonicGain: 0.06,
        startDelay: 0.02,
        attack: 0.022,
        decay: 0.16,
        peakGain: 0.11,
        localCutoff: 1700,
      });
    } catch {
      // Safe no-op
    }
  },

  // Crisp wooden peg tick for the Date & Food Spinner Wheel
  wheelTick() {
    try {
      const jitter = 0.96 + Math.random() * 0.08;
      playSoftVoice({
        freq: 620 * jitter,
        endFreq: 310 * jitter,
        glideTime: 0.02,
        type: 'triangle',
        harmonicGain: 0.1,
        attack: SMOOTH_ATTACK,
        decay: 0.035,
        peakGain: 0.14,
        localCutoff: 1550,
      });
      playFilteredNoise({
        duration: 0.018,
        attack: SMOOTH_ATTACK,
        peakGain: 0.035,
        bandFreq: 1250,
        bandQ: 2.0,
      });
    } catch {
      // Safe no-op
    }
  },

  // Gentle lantern-pond water splash
  splash() {
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.19,
        attack: 0.014,
        peakGain: 0.11,
        bandFreq: 780,
        bandQ: 1.0,
      });
      playArcVoice({
        startFreq: 260,
        midFreq: 560,
        endFreq: 340,
        riseTime: 0.035,
        fallTime: 0.09,
        type: 'sine',
        harmonicGain: 0.05,
        startDelay: 0.03,
        attack: SMOOTH_ATTACK,
        decay: 0.14,
        peakGain: 0.12,
        localCutoff: 1400,
      });
    } catch {
      // Safe no-op
    }
  },

  // Warm skillet sizzle for kaya toast / pancake cooking
  sizzle() {
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.24,
        attack: 0.022,
        peakGain: 0.085,
        bandFreq: 1580,
        bandQ: 0.9,
      });
      playFilteredNoise({
        startDelay: 0.09,
        duration: 0.2,
        attack: 0.02,
        peakGain: 0.06,
        bandFreq: 1720,
        bandQ: 1.1,
      });
    } catch {
      // Safe no-op
    }
  },

  // Soft liquid blip tick while pouring matcha or boba
  pourTick() {
    try {
      const jitter = 0.92 + Math.random() * 0.18;
      playSoftVoice({
        freq: 380 * jitter,
        endFreq: 560 * jitter,
        glideTime: 0.045,
        type: 'sine',
        harmonicGain: 0.06,
        attack: SMOOTH_ATTACK,
        decay: 0.06,
        peakGain: 0.11,
        localCutoff: 1500,
      });
    } catch {
      // Safe no-op
    }
  },

  // Warm glowing three-note Thinking of You nudge chime
  nudgeChime() {
    fireHaptic('nudge');
    try {
      const notes = [659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        playSoftVoice({
          freq,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.13,
          startDelay: i * 0.09,
          attack: SMOOTH_ATTACK,
          decay: 0.62,
          peakGain: 0.24,
          localCutoff: 3600,
        });
      });
    } catch {
      // Safe no-op
    }
  },
};

try {
  if (typeof window !== 'undefined') {
    window.__secondHomeAudio = sound;
  }
} catch {
  // Ignore sandboxed global errors
}

export default sound;

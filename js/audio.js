// Honeycrumb Nook: Zero-Asset Procedural Web Audio Jukebox & Cozy SFX Toybox
// 100ms lookahead currentTime sequencer, 4 shared warm instrument buses (zero per-note filters),
// 10 full-length A/B cozy Jukebox tracks, and a 3800Hz master lowpass + gentle compressor.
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

const COMBO_LADDER_NOTES = [
  523.25,  // 1: C5
  587.33,  // 2: D5
  659.25,  // 3: E5
  783.99,  // 4: G5
  880.0,   // 5: A5
  987.77,  // 6: B5
  1046.5,  // 7: C6
  1174.66, // 8: D6
  1318.5,  // 9: E6
  1479.98, // 10: F#6
  1567.98, // 11: G6
  1760.0,  // 12: A6
  1975.53, // 13: B6
  2093.0,  // 14+: C7
];

const RHYTHM_SCALE_NOTES = [
  523.25,  // C5
  587.33,  // D5
  659.25,  // E5
  698.46,  // F5
  783.99,  // G5
  880.0,   // A5
  987.77,  // B5
  1046.5,  // C6
  1174.66, // D6
  1318.5,  // E6
  1396.91, // F6
  1567.98, // G6
  1760.0,  // A6
  1975.53, // B6
  2093.0,  // C7
];

export const JUKEBOX_TRACK_IDS = [
  'track_none',
  'track_lullaby',
  'track_rain',
  'track_hearth',
  'track_cafe',
  'track_bossa',
  'track_matcha_lofi',
  'track_kyoto_koto',
  'track_starlight_waltz',
  'track_seaside_uke',
  'track_paris_accordion',
];

const MASTER_VOLUME = 0.88;
const LOWPASS_CUTOFF = 3800;
const SMOOTH_ATTACK = 0.008; // 8ms gentle attack, zero clicks or buzzers
const JUKEBOX_CROSSFADE = 0.35; // 350ms gentle ambient crossfade
const VOICE_DUCK_FACTOR = 0.22;
const SEQ_LOOKAHEAD_INTERVAL_MS = 70;
const SEQ_SCHEDULE_HORIZON_SEC = 0.20;
const MAX_TRACK_LIVE_VOICES = 32;

const MUTE_STORAGE_KEY = 'honeycrumb_nook_muted';
const SFX_VOL_STORAGE_KEY = 'honeycrumb_nook_sfx_vol';
const MUSIC_VOL_STORAGE_KEY = 'honeycrumb_nook_music_vol';
const AMBIENCE_VOL_STORAGE_KEY = 'sh_ambience_vol';
const DEFAULT_AMBIENCE_VOLUME = 0.36;
const AMBIENCE_MIN_ACTIVE_VOLUME = 0.01;
const AMBIENCE_FADE_SEC = 0.38;
const MAX_AMBIENCE_ACCENT_VOICES = 6;

// Balanced cozy audible track gains across all 10 tracks
const JUKEBOX_TRACK_GAINS = {
  track_none: 0,
  track_lullaby: 0.40,
  track_rain: 0.38,
  track_hearth: 0.40,
  track_cafe: 0.42,
  track_bossa: 0.41,
  track_matcha_lofi: 0.41,
  track_kyoto_koto: 0.40,
  track_starlight_waltz: 0.40,
  track_seaside_uke: 0.41,
  track_paris_accordion: 0.40,
};

// Explicit allowlist for sound.play(name, ...args)
const PLAYABLE_SFX_METHODS = new Set([
  'woodClick',
  'pop',
  'chime',
  'bell',
  'paper',
  'syrup',
  'shutter',
  'celebrate',
  'purr',
  'bark',
  'quack',
  'boop',
  'mew',
  'petSound',
  'doublePet',
  'funnyFace',
  'gachaCrank',
  'footTap',
  'chatPip',
  'boing',
  'gasp',
  'wheelTick',
  'dice',
  'splash',
  'sizzle',
  'pourTick',
  'nudgeChime',
  'comboStep',
  'comboTick',
  'feverStart',
  'perfectHit',
  'perfectChime',
  'missBuzz',
  'softBonk',
  'rhythmNote',
  'coinClink',
  'testChime',
  'waterSplash',
  'bubbleFizz',
  'focusBell',
  'tvClick',
  'playDoorBell',
  'doorBell',
  'playFabricRustle',
  'fabricRustle',
  'playCrunch',
  'crunch',
  'playBrushStroke',
  'brushStroke',
  'playCameraCountdownTick',
  'playCameraShutter',
  'playBoothPrint',
]);

// Precomputed equal-temperament note lookup (C1..C8, sharps & flats) for zero-alloc sequencer charts
const NOTE_HZ = (() => {
  const map = Object.create(null);
  const sharps = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const flats = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
  for (let oct = 1; oct <= 7; oct += 1) {
    for (let s = 0; s < 12; s += 1) {
      const midi = (oct + 1) * 12 + s;
      const hz = Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(3));
      map[`${sharps[s]}${oct}`] = hz;
    }
    for (const [flat, sharp] of Object.entries(flats)) {
      map[`${flat}${oct}`] = map[`${sharp}${oct}`];
    }
  }
  return map;
})();

function N(noteName) {
  return NOTE_HZ[noteName] || 440;
}

function C(...noteNames) {
  return noteNames.map((n) => NOTE_HZ[n] || 440);
}

let ctx = null;
let masterGain = null;
let masterFilter = null;
let masterCompressor = null;
let jukeboxMasterGain = null;
let ambienceGain = null;
let noiseBuffer = null;
let loopNoiseBuffer = null;
let muted = false;
let sfxVolume = 1;
let musicVolume = 1;
let ambienceVolume = DEFAULT_AMBIENCE_VOLUME;
let voiceDuckActive = false;
let mediaDuckActive = false;
let voiceSessionActive = false;
let lastAppliedAudioSessionType = '';
let gestureHooked = false;
let resumePromise = null;
let lastPrimedState = '';

const MAX_CONCURRENT_SFX_VOICES = 16;
const IDLE_AUDIO_SUSPEND_MS = 15000;
let activeSfxVoices = 0;
let suspendTimer = null;
let idleSuspendTimer = null;
let testChimeTimer = null;

let activeJukeboxTrack = 'track_none';
let currentTrackInstance = null;
let jukeboxGeneration = 0;

let ambienceSpec = {
  roomId: '',
  lighting: 'day',
  weather: 'clear',
  skyId: '',
  roomFx: {},
};
const activeAmbienceLayers = new Map();
const activeAmbienceTimers = new Map();
let activeAmbienceAccents = 0;

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch {
    // Ignore sandboxed storage access
  }
  return null;
}

function clampVolume(v, fallback = 1) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function getEffectiveMusicGain() {
  if (muted || mediaDuckActive) return 0;
  return musicVolume * (voiceDuckActive ? VOICE_DUCK_FACTOR : 1);
}

function getEffectiveAmbienceGain() {
  if (muted || mediaDuckActive || isDocumentHidden() || ambienceVolume <= AMBIENCE_MIN_ACTIVE_VOLUME) {
    return 0;
  }
  return ambienceVolume * (voiceDuckActive ? VOICE_DUCK_FACTOR : 1);
}

function isJukeboxKeepingContextAlive() {
  return activeJukeboxTrack !== 'track_none' && !muted && !mediaDuckActive && !isDocumentHidden();
}

function isAmbienceKeepingContextAlive() {
  if (muted || mediaDuckActive || isDocumentHidden() || ambienceVolume <= AMBIENCE_MIN_ACTIVE_VOLUME) {
    return false;
  }
  return computeDesiredAmbience(ambienceSpec).hasAny;
}

function clearTestChimeTimer() {
  if (testChimeTimer !== null) {
    clearTimeout(testChimeTimer);
    testChimeTimer = null;
  }
}

function cancelIdleAudioSuspend() {
  if (idleSuspendTimer !== null) {
    clearTimeout(idleSuspendTimer);
    idleSuspendTimer = null;
  }
}

function scheduleIdleAudioSuspend() {
  cancelIdleAudioSuspend();
  if (isJukeboxKeepingContextAlive() || isAmbienceKeepingContextAlive()) return;
  idleSuspendTimer = setTimeout(() => {
    idleSuspendTimer = null;
    try {
      if (
        ctx &&
        ctx.state === 'running' &&
        activeSfxVoices === 0 &&
        !isJukeboxKeepingContextAlive() &&
        !isAmbienceKeepingContextAlive() &&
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
  try {
    if (typeof window !== 'undefined' && typeof window.__secondHomeDeck?.rumble === 'function') {
      window.__secondHomeDeck.rumble(kind);
    }
  } catch {
    // Ignore gamepad rumble errors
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

try {
  const initStorage = getStorage();
  if (initStorage) {
    muted = initStorage.getItem(MUTE_STORAGE_KEY) === '1';
    const savedSfx = initStorage.getItem(SFX_VOL_STORAGE_KEY);
    if (savedSfx !== null) sfxVolume = clampVolume(savedSfx, 1);
    const savedMusic = initStorage.getItem(MUSIC_VOL_STORAGE_KEY);
    if (savedMusic !== null) musicVolume = clampVolume(savedMusic, 1);
    const savedAmbience = initStorage.getItem(AMBIENCE_VOL_STORAGE_KEY);
    if (savedAmbience !== null) ambienceVolume = clampVolume(savedAmbience, DEFAULT_AMBIENCE_VOLUME);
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
    if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      return window.AudioContext || window.webkitAudioContext;
    }
    if (typeof globalThis !== 'undefined' && (globalThis.AudioContext || globalThis.webkitAudioContext)) {
      return globalThis.AudioContext || globalThis.webkitAudioContext;
    }
    return null;
  } catch {
    return null;
  }
}

function enablePlaybackAudioSession() {
  try {
    const desired = voiceSessionActive ? 'play-and-record' : 'playback';
    if (lastAppliedAudioSessionType === desired) return;
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      if (navigator.audioSession.type !== desired) {
        navigator.audioSession.type = desired;
      }
      lastAppliedAudioSessionType = desired;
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
  try {
    stopAmbienceEngine(0);
  } catch {
    // Ignore
  }
  ctx = null;
  masterGain = null;
  masterFilter = null;
  masterCompressor = null;
  jukeboxMasterGain = null;
  ambienceGain = null;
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
      jukeboxMasterGain.gain.setValueAtTime(getEffectiveMusicGain(), ctx.currentTime);

      ambienceGain = ctx.createGain();
      ambienceGain.gain.setValueAtTime(getEffectiveAmbienceGain(), ctx.currentTime);

      masterGain.connect(masterFilter);
      jukeboxMasterGain.connect(masterFilter);
      ambienceGain.connect(masterFilter);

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
            syncAmbienceEngine();
            if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
              scheduleIdleAudioSuspend();
            }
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
                syncAmbienceEngine();
                if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
                  scheduleIdleAudioSuspend();
                }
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
      resumePromise
        .then(() => {
          if (!muted && ctx && ctx.state === 'running' && Date.now() - queuedAt < 500) {
            try {
              fn(ctx);
            } catch {
              // Ignore deferred audio errors
            }
          }
        })
        .catch(() => {});
    }
  } catch {
    // Ignore audio errors
  }
}

function syncJukeboxAfterUnlock() {
  try {
    if (!ctx || ctx.state !== 'running') return;
    if (muted || mediaDuckActive || isDocumentHidden()) return;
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
        if (muted && activeJukeboxTrack === 'track_none' && !ambienceSpec.roomId) return;
        enablePlaybackAudioSession();
        const audioCtx = ensureContext();
        if (audioCtx) {
          primeIosAudioHardware(audioCtx);
          if (audioCtx.state === 'running') {
            syncJukeboxAfterUnlock();
            syncAmbienceEngine();
            if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
              scheduleIdleAudioSuspend();
            }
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
            clearTestChimeTimer();
            cancelIdleAudioSuspend();
            stopCurrentTrackInstance(0.18);
            stopAmbienceEngine(0.16);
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
              } else if (audioCtx && audioCtx.state === 'running') {
                syncJukeboxAfterUnlock();
                syncAmbienceEngine();
                if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
                  scheduleIdleAudioSuspend();
                }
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

    // Paul Kellet pink-noise approximation for warm rain, vinyl & hearth beds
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

/* ==========================================================================
   SFX Voice Synthesis Helpers (All routed through reserveSfxVoice())
   ========================================================================== */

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
    const safeFreq = Math.max(30, Number(freq) || 440);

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
    osc.frequency.setValueAtTime(safeFreq, now);
    if (endFreq !== null && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + Math.max(0.015, glideTime));
    }

    osc.connect(voiceFilter);

    let subOsc = null;
    let subGain = null;
    if (harmonicGain > 0 && harmonicRatio > 0) {
      subOsc = audioCtx.createOscillator();
      subOsc.type = harmonicType === 'sine' ? 'sine' : 'triangle';
      subOsc.frequency.setValueAtTime(Math.max(30, safeFreq * harmonicRatio), now);
      if (endFreq !== null && endFreq > 0) {
        subOsc.frequency.exponentialRampToValueAtTime(
          Math.max(30, endFreq * harmonicRatio),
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
    osc.frequency.setValueAtTime(Math.max(40, startFreq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, midFreq), tMid);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), tEnd);
    osc.connect(voiceFilter);

    let subOsc = null;
    let subGain = null;
    if (harmonicGain > 0 && harmonicRatio > 0) {
      subOsc = audioCtx.createOscillator();
      subOsc.type = harmonicType === 'sine' ? 'sine' : 'triangle';
      subOsc.frequency.setValueAtTime(Math.max(40, startFreq * harmonicRatio), now);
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
  playbackRate = 1,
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
    const safeDuration = Math.max(0.02, duration);

    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    if (playbackRate !== 1 && src.playbackRate) {
      src.playbackRate.setValueAtTime(Math.max(0.4, Math.min(2.4, playbackRate)), now);
    }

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

function playPurrBreath({ startDelay = 0, duration = 0.34, baseFreq = 114, peakGain = 0.15, lfoRate = 24.5 }) {
  runWhenAudioReady((audioCtx) => {
    if (!audioCtx || !masterGain) return;
    const attack = Math.max(0.032, SMOOTH_ATTACK);
    const releaseVoice = reserveSfxVoice((startDelay + attack + duration) * 1000 + 350);
    if (!releaseVoice) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
    const stopTime = now + attack + duration + 0.04;

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.Q.setValueAtTime(0.85, now);

    const amGain = audioCtx.createGain();
    amGain.gain.setValueAtTime(0.66, now);

    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(lfoRate, now);
    const lfoDepth = audioCtx.createGain();
    lfoDepth.gain.setValueAtTime(0.32, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(amGain.gain);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
    env.gain.setValueAtTime(Math.max(0.0002, peakGain * 0.92), now + attack + duration * 0.45);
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
      releaseVoice();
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
    const attack = Math.max(0.011, SMOOTH_ATTACK);
    const releaseVoice = reserveSfxVoice((startDelay + attack + duration) * 1000 + 350);
    if (!releaseVoice) return;

    const now = audioCtx.currentTime + Math.max(0, startDelay);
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
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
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
      releaseVoice();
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
   Procedural Lookahead Sequencer & 4 Shared Warm Instrument Buses
   (ZERO per-note BiquadFilterNode allocations across all 10 Jukebox tracks!)
   ========================================================================== */

function createTrackBuses(inst, echoMix = 0.22) {
  const audioCtx = inst.ctx;
  const now = audioCtx.currentTime;

  // 1. padBus: 1650Hz warm lowpass for lush chord pads, accordion chords & mellow harmonic beds
  const padIn = audioCtx.createGain();
  padIn.gain.setValueAtTime(0.95, now);
  const padFilter = audioCtx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(1650, now);
  padFilter.Q.setValueAtTime(0.58, now);
  padIn.connect(padFilter);
  padFilter.connect(inst.trackGain);

  // 2. leadBus: 2600Hz clear warm lowpass + shared 0.28s lowpassed DelayNode echo send
  const leadIn = audioCtx.createGain();
  leadIn.gain.setValueAtTime(0.96, now);
  const leadFilter = audioCtx.createBiquadFilter();
  leadFilter.type = 'lowpass';
  leadFilter.frequency.setValueAtTime(2600, now);
  leadFilter.Q.setValueAtTime(0.62, now);
  leadIn.connect(leadFilter);
  leadFilter.connect(inst.trackGain);

  // Shared tape-style echo send (0.28s delay + 1450Hz warm damping + gentle feedback)
  let echoSend = null;
  let padEchoSend = null;
  let echoDelay = null;
  let echoLp = null;
  let echoFeedback = null;
  let echoWet = null;
  if (typeof audioCtx.createDelay === 'function' && echoMix > 0) {
    echoSend = audioCtx.createGain();
    echoSend.gain.setValueAtTime(0.32, now);
    padEchoSend = audioCtx.createGain();
    padEchoSend.gain.setValueAtTime(0.12, now);

    echoDelay = audioCtx.createDelay(1.0);
    echoDelay.delayTime.setValueAtTime(0.28, now);

    echoLp = audioCtx.createBiquadFilter();
    echoLp.type = 'lowpass';
    echoLp.frequency.setValueAtTime(1450, now);
    echoLp.Q.setValueAtTime(0.55, now);

    echoFeedback = audioCtx.createGain();
    echoFeedback.gain.setValueAtTime(0.24, now);

    echoWet = audioCtx.createGain();
    echoWet.gain.setValueAtTime(echoMix, now);

    leadFilter.connect(echoSend);
    padFilter.connect(padEchoSend);
    echoSend.connect(echoDelay);
    padEchoSend.connect(echoDelay);
    echoDelay.connect(echoLp);
    echoLp.connect(echoWet);
    echoWet.connect(inst.trackGain);
    echoLp.connect(echoFeedback);
    echoFeedback.connect(echoDelay);

    inst.echoFeedbackGain = echoFeedback;
    inst.disposables.push(echoSend, padEchoSend, echoDelay, echoLp, echoFeedback, echoWet);
  }

  // 3. bassBus: 620Hz warm round lowpass for upright, pizzicato & neo-soul bass
  const bassIn = audioCtx.createGain();
  bassIn.gain.setValueAtTime(0.96, now);
  const bassFilter = audioCtx.createBiquadFilter();
  bassFilter.type = 'lowpass';
  bassFilter.frequency.setValueAtTime(620, now);
  bassFilter.Q.setValueAtTime(0.7, now);
  bassIn.connect(bassFilter);
  bassFilter.connect(inst.trackGain);

  // 4. percBus: dual shared brushed lo-fi kit bus (warm kick/rim/wood + airy wire-brush/shaker)
  const percWarmIn = audioCtx.createGain();
  percWarmIn.gain.setValueAtTime(0.92, now);
  const percWarmFilter = audioCtx.createBiquadFilter();
  percWarmFilter.type = 'lowpass';
  percWarmFilter.frequency.setValueAtTime(920, now);
  percWarmFilter.Q.setValueAtTime(0.68, now);
  percWarmIn.connect(percWarmFilter);
  percWarmFilter.connect(inst.trackGain);

  const percBrushIn = audioCtx.createGain();
  percBrushIn.gain.setValueAtTime(0.9, now);
  const percBrushFilter = audioCtx.createBiquadFilter();
  percBrushFilter.type = 'bandpass';
  percBrushFilter.frequency.setValueAtTime(2600, now);
  percBrushFilter.Q.setValueAtTime(0.88, now);
  percBrushIn.connect(percBrushFilter);
  percBrushFilter.connect(inst.trackGain);

  inst.disposables.push(
    padIn,
    padFilter,
    leadIn,
    leadFilter,
    bassIn,
    bassFilter,
    percWarmIn,
    percWarmFilter,
    percBrushIn,
    percBrushFilter
  );

  return {
    padBus: padIn,
    leadBus: leadIn,
    bassBus: bassIn,
    percWarm: percWarmIn,
    percBrush: percBrushIn,
  };
}

function canSpawnTrackVoice(inst, needed = 1) {
  if (!inst || inst.stopped || muted || !inst.ctx || !inst.buses) return false;
  if (inst.liveVoices + needed > MAX_TRACK_LIVE_VOICES) return false;
  inst.liveVoices += needed;
  return true;
}

function releaseTrackVoice(inst, count = 1) {
  if (!inst) return;
  inst.liveVoices = Math.max(0, inst.liveVoices - count);
}

function attachContinuousNoiseBed(inst, {
  filterType = 'bandpass',
  freq = 800,
  q = 0.8,
  gain = 0.5,
  lfoRate = 0,
  lfoDepth = 0,
}) {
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

// Expressive Voices (all zero-filter, connecting directly into inst.buses)

function voiceRhodes(inst, when, freq, dur = 0.9, gain = 0.16, busName = 'leadBus') {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses[busName] || inst.buses.leadBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const attack = 0.011;
    const safeDur = Math.max(0.08, dur);
    const stopAt = t0 + attack + safeDur + 0.03;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.42), t0 + attack + safeDur * 0.36);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + safeDur);

    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t0);

    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0015, t0);
    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.24, t0);

    // Metallic bell tine strike overtone
    const tineRatio = freq > 660 ? 2 : 3;
    const tine = audioCtx.createOscillator();
    tine.type = 'sine';
    tine.frequency.setValueAtTime(Math.min(3500, freq * tineRatio), t0);
    const tineEnv = audioCtx.createGain();
    tineEnv.gain.setValueAtTime(0.0001, t0);
    tineEnv.gain.linearRampToValueAtTime(Math.max(0.0002, gain * 0.24), t0 + 0.006);
    tineEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    env.connect(out);

    tine.connect(tineEnv);
    tineEnv.connect(out);

    osc1.start(t0);
    osc2.start(t0);
    tine.start(t0);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    tine.stop(t0 + 0.12);

    osc1.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc1.disconnect();
        osc2.disconnect();
        osc2Gain.disconnect();
        tine.disconnect();
        tineEnv.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function voiceRhodesChord(inst, when, freqs, dur = 1.6, gain = 0.095, rollSec = 0.028, busName = 'padBus') {
  for (let i = 0; i < freqs.length; i += 1) {
    voiceRhodes(inst, when + i * rollSec, freqs[i], dur, gain, busName);
  }
}

function voiceCelesta(inst, when, freq, dur = 0.95, gain = 0.20) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses.leadBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const attack = 0.008;
    const safeDur = Math.max(0.1, dur);
    const stopAt = t0 + attack + safeDur + 0.03;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + safeDur);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    const bell = audioCtx.createOscillator();
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(Math.min(3600, freq * 2), t0);
    const bellGain = audioCtx.createGain();
    bellGain.gain.setValueAtTime(0.18, t0);
    bellGain.gain.exponentialRampToValueAtTime(0.001, t0 + attack + safeDur * 0.45);

    const wood = audioCtx.createOscillator();
    wood.type = 'sine';
    wood.frequency.setValueAtTime(Math.max(60, freq * 0.5), t0);
    const woodGain = audioCtx.createGain();
    woodGain.gain.setValueAtTime(0.12, t0);

    osc.connect(env);
    bell.connect(bellGain);
    bellGain.connect(env);
    wood.connect(woodGain);
    woodGain.connect(env);
    env.connect(out);

    osc.start(t0);
    bell.start(t0);
    wood.start(t0);
    osc.stop(stopAt);
    bell.stop(stopAt);
    wood.stop(t0 + Math.min(safeDur, 0.35) + 0.03);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        bell.disconnect();
        bellGain.disconnect();
        wood.disconnect();
        woodGain.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function voicePluck(inst, when, freq, dur = 0.65, gain = 0.18, style = 'guitar', busName = 'leadBus') {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses[busName] || inst.buses.leadBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const isKoto = style === 'koto';
    const isUke = style === 'uke';
    const attack = isKoto ? 0.007 : 0.009;
    const safeDur = Math.max(0.08, isUke ? dur * 0.8 : dur);
    const stopAt = t0 + attack + safeDur + 0.03;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.32), t0 + attack + safeDur * 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + safeDur);

    const strOsc = audioCtx.createOscillator();
    strOsc.type = 'triangle';
    if (isKoto) {
      // Subtle silk-string plectrum pitch bend upward into pitch
      strOsc.frequency.setValueAtTime(freq * 0.986, t0);
      strOsc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.026);
    } else {
      // Gentle nylon release snap downward into pitch
      strOsc.frequency.setValueAtTime(freq * 1.007, t0);
      strOsc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.018);
    }

    const bodyOsc = audioCtx.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq, t0);
    const bodyGain = audioCtx.createGain();
    bodyGain.gain.setValueAtTime(isUke ? 0.45 : 0.58, t0);

    const pluckHarm = audioCtx.createOscillator();
    pluckHarm.type = isKoto ? 'triangle' : 'sine';
    pluckHarm.frequency.setValueAtTime(Math.min(3500, freq * (isKoto ? 2 : 2)), t0);
    const harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(isKoto ? 0.26 : 0.15, t0);
    harmGain.gain.exponentialRampToValueAtTime(0.001, t0 + (isKoto ? 0.19 : 0.09));

    strOsc.connect(env);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(env);
    pluckHarm.connect(harmGain);
    harmGain.connect(env);
    env.connect(out);

    strOsc.start(t0);
    bodyOsc.start(t0);
    pluckHarm.start(t0);
    strOsc.stop(stopAt);
    bodyOsc.stop(stopAt);
    pluckHarm.stop(t0 + (isKoto ? 0.22 : 0.12));

    strOsc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        strOsc.disconnect();
        bodyOsc.disconnect();
        bodyGain.disconnect();
        pluckHarm.disconnect();
        harmGain.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function voiceStrum(inst, when, freqs, dur = 0.48, gain = 0.11, style = 'uke', dir = 1, spread = 0.014) {
  const ordered = dir >= 0 ? freqs : freqs.slice().reverse();
  for (let i = 0; i < ordered.length; i += 1) {
    voicePluck(inst, when + i * spread, ordered[i], dur, gain, style, style === 'guitar' ? 'padBus' : 'leadBus');
  }
}

function voiceFlute(inst, when, freq, dur = 0.65, gain = 0.16, breathy = false) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses.leadBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const attack = Math.min(0.055, Math.max(0.022, dur * 0.18));
    const safeDur = Math.max(0.12, dur);
    const stopAt = t0 + safeDur + 0.04;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.setValueAtTime(Math.max(0.0002, gain * 0.86), t0 + Math.max(attack + 0.01, safeDur * 0.72));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.996, t0);
    osc.frequency.exponentialRampToValueAtTime(freq, t0 + attack);

    const overtone = audioCtx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(Math.min(3500, freq * 2), t0);
    const overGain = audioCtx.createGain();
    overGain.gain.setValueAtTime(breathy ? 0.18 : 0.11, t0);

    let vib = null;
    let vibDepth = null;
    if (safeDur >= 0.3) {
      vib = audioCtx.createOscillator();
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.1, t0);
      vibDepth = audioCtx.createGain();
      vibDepth.gain.setValueAtTime(0.01, t0);
      vibDepth.gain.linearRampToValueAtTime(freq * 0.0055, t0 + Math.min(safeDur * 0.65, 0.25));
      vib.connect(vibDepth);
      vibDepth.connect(osc.frequency);
      vib.start(t0);
      vib.stop(stopAt);
    }

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(out);

    osc.start(t0);
    overtone.start(t0);
    osc.stop(stopAt);
    overtone.stop(stopAt);

    if (breathy) {
      percBrushChiff(inst, t0, gain * 0.16, 0.055);
    }

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        overtone.disconnect();
        overGain.disconnect();
        if (vib) vib.disconnect();
        if (vibDepth) vibDepth.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function voiceAccordion(inst, when, freq, dur = 0.45, gain = 0.13, busName = 'leadBus') {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses[busName] || inst.buses.leadBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const attack = Math.min(0.032, Math.max(0.014, dur * 0.16));
    const safeDur = Math.max(0.09, dur);
    const stopAt = t0 + safeDur + 0.03;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.setValueAtTime(Math.max(0.0002, gain * 0.84), t0 + Math.max(attack + 0.01, safeDur * 0.72));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

    // Classic wet-tuned French musette twin reed pair + warm fundamental
    const reedA = audioCtx.createOscillator();
    reedA.type = 'triangle';
    reedA.frequency.setValueAtTime(freq * 0.9977, t0);

    const reedB = audioCtx.createOscillator();
    reedB.type = 'triangle';
    reedB.frequency.setValueAtTime(freq * 1.0024, t0);

    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t0);
    const subGain = audioCtx.createGain();
    subGain.gain.setValueAtTime(0.45, t0);

    reedA.connect(env);
    reedB.connect(env);
    sub.connect(subGain);
    subGain.connect(env);
    env.connect(out);

    reedA.start(t0);
    reedB.start(t0);
    sub.start(t0);
    reedA.stop(stopAt);
    reedB.stop(stopAt);
    sub.stop(stopAt);

    reedA.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        reedA.disconnect();
        reedB.disconnect();
        sub.disconnect();
        subGain.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function voiceWarmPad(inst, when, freqs, dur = 2.0, gain = 0.075) {
  for (let i = 0; i < freqs.length; i += 1) {
    if (!canSpawnTrackVoice(inst, 1)) return;
    try {
      const audioCtx = inst.ctx;
      const out = inst.buses.padBus;
      const t0 = Math.max(audioCtx.currentTime, when + i * 0.02);
      const attack = Math.min(0.26, dur * 0.24);
      const safeDur = Math.max(0.3, dur);
      const stopAt = t0 + safeDur + 0.04;

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

      const osc1 = audioCtx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freqs[i], t0);

      const osc2 = audioCtx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freqs[i] * 1.0022, t0);
      const g2 = audioCtx.createGain();
      g2.gain.setValueAtTime(0.22, t0);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(out);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(stopAt);
      osc2.stop(stopAt);

      osc1.onended = () => {
        releaseTrackVoice(inst, 1);
        try {
          osc1.disconnect();
          osc2.disconnect();
          g2.disconnect();
          env.disconnect();
        } catch {
          // Ignore
        }
      };
    } catch {
      releaseTrackVoice(inst, 1);
    }
  }
}

function voiceBass(inst, when, freq, dur = 0.55, gain = 0.24, style = 'upright') {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const out = inst.buses.bassBus;
    const t0 = Math.max(audioCtx.currentTime, when);
    const isSub = style === 'sub';
    const attack = isSub ? 0.014 : 0.009;
    const safeDur = Math.max(0.09, dur);
    const stopAt = t0 + attack + safeDur + 0.03;

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    if (isSub) {
      env.gain.setValueAtTime(Math.max(0.0002, gain * 0.8), t0 + attack + safeDur * 0.55);
    } else {
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.36), t0 + attack + safeDur * 0.35);
    }
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + safeDur);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    if (!isSub) {
      osc.frequency.setValueAtTime(freq * 1.024, t0);
      osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.024);
    } else {
      osc.frequency.setValueAtTime(freq, t0);
    }

    const harm = audioCtx.createOscillator();
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * (isSub ? 2 : 1), t0);
    const harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(isSub ? 0.16 : 0.42, t0);

    osc.connect(env);
    harm.connect(harmGain);
    harmGain.connect(env);
    env.connect(out);

    osc.start(t0);
    harm.start(t0);
    osc.stop(stopAt);
    harm.stop(stopAt);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        harm.disconnect();
        harmGain.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

// Brushed Lo-Fi & Acoustic Percussion (zero-filter, routed to percWarm & percBrush)

function percKick(inst, when, gain = 0.25) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const t0 = Math.max(audioCtx.currentTime, when);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.19);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(126, t0);
    osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.075);

    osc.connect(env);
    env.connect(inst.buses.percWarm);
    osc.start(t0);
    osc.stop(t0 + 0.22);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function percBrushChiff(inst, when, gain = 0.06, dur = 0.055, rate = 1.25) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const buf = getNoiseBuffer(audioCtx);
    if (!buf) {
      releaseTrackVoice(inst, 1);
      return;
    }
    const t0 = Math.max(audioCtx.currentTime, when);
    const safeDur = Math.max(0.02, dur);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    if (src.playbackRate) src.playbackRate.setValueAtTime(rate, t0);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.008 + safeDur);

    src.connect(env);
    env.connect(inst.buses.percBrush);
    src.start(t0);
    src.stop(t0 + safeDur + 0.03);

    src.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        src.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function percSnare(inst, when, gain = 0.11) {
  percBrushChiff(inst, when, gain, 0.135, 1.05);
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const t0 = Math.max(audioCtx.currentTime, when);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain * 0.7), t0 + 0.007);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);

    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(192, t0);
    osc.frequency.exponentialRampToValueAtTime(124, t0 + 0.06);

    osc.connect(env);
    env.connect(inst.buses.percWarm);
    osc.start(t0);
    osc.stop(t0 + 0.11);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function percHat(inst, when, gain = 0.055, open = false) {
  percBrushChiff(inst, when, gain, open ? 0.13 : 0.042, open ? 1.32 : 1.48);
}

function percRim(inst, when, gain = 0.12) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const t0 = Math.max(audioCtx.currentTime, when);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.048);

    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(510, t0);
    osc.frequency.exponentialRampToValueAtTime(315, t0 + 0.028);

    osc.connect(env);
    env.connect(inst.buses.percWarm);
    osc.start(t0);
    osc.stop(t0 + 0.065);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

function percWood(inst, when, freq = 690, gain = 0.095) {
  if (!canSpawnTrackVoice(inst, 1)) return;
  try {
    const audioCtx = inst.ctx;
    const t0 = Math.max(audioCtx.currentTime, when);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.062);

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + 0.042);

    osc.connect(env);
    env.connect(inst.buses.percWarm);
    osc.start(t0);
    osc.stop(t0 + 0.08);

    osc.onended = () => {
      releaseTrackVoice(inst, 1);
      try {
        osc.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    releaseTrackVoice(inst, 1);
  }
}

/* ==========================================================================
   10 Full-Length (48 to 64 Step A/B Section) Cozy Jukebox Track Charts
   ========================================================================== */

// 1. track_lullaby: 76 BPM 3/4 celesta + warm pad + counter-melody (48-step A/B = 8 bars)
const LULLABY_PADS = [
  C('C4', 'E4', 'G4', 'B4'),       // Bar 0: Cmaj7
  C('A3', 'C4', 'E4', 'B4'),       // Bar 1: Am9
  C('F3', 'A3', 'C4', 'E4', 'G4'), // Bar 2: Fmaj9
  C('G3', 'B3', 'D4', 'E4', 'A4'), // Bar 3: G13
  C('E3', 'G3', 'B3', 'D4'),       // Bar 4: Em7 (Section B)
  C('A3', 'C4', 'E4', 'G4'),       // Bar 5: Am7
  C('D3', 'F3', 'A3', 'C4', 'E4'), // Bar 6: Dm9
  C('G3', 'B3', 'F4', 'A4'),       // Bar 7: G9
];
const LULLABY_BASS = [
  [0, N('C3')], [4, N('G3')],
  [6, N('A2')], [10, N('E3')],
  [12, N('F2')], [16, N('C3')],
  [18, N('G2')], [22, N('D3')],
  [24, N('E2')], [28, N('B2')],
  [30, N('A2')], [34, N('E3')],
  [36, N('D3')], [40, N('A3')],
  [42, N('G2')], [45, N('B2')], [47, N('D3')],
];
const LULLABY_MELODY = {
  // Section A
  0: [N('E5'), 1.1], 2: [N('G5'), 0.9], 4: [N('C6'), 1.2],
  6: [N('B5'), 1.1], 8: [N('G5'), 0.9], 10: [N('E5'), 1.1],
  12: [N('F5'), 0.9], 14: [N('A5'), 0.9], 16: [N('C6'), 0.7], 17: [N('D6'), 0.7],
  18: [N('B5'), 1.4], 21: [N('A5'), 0.6], 22: [N('G5'), 1.1],
  // Section B
  24: [N('G5'), 0.9], 26: [N('B5'), 0.9], 28: [N('E6'), 1.2],
  30: [N('D6'), 1.0], 32: [N('C6'), 0.9], 34: [N('A5'), 1.1],
  36: [N('F5'), 0.9], 38: [N('A5'), 0.9], 40: [N('D6'), 0.8], 41: [N('C6'), 0.7],
  42: [N('B5'), 1.2], 44: [N('G5'), 0.9], 46: [N('D5'), 1.1],
};
const LULLABY_COUNTER = {
  4: N('E5'), 10: N('C5'), 16: N('F5'), 22: N('D5'),
  26: N('D5'), 28: N('G5'), 32: N('E5'), 34: N('C5'),
  38: N('D5'), 40: N('F5'), 43: N('F5'), 45: N('D5'),
};

// 2. track_rain: 72 BPM rain bed + Rhodes 9th chords + glass bell melody (64-step A/B = 8 bars)
const RAIN_CHORDS = [
  [0, C('F3', 'A3', 'C4', 'E4', 'G4'), 2.9],   // Fmaj9
  [8, C('E3', 'G3', 'B3', 'D4'), 1.5],         // Em7
  [12, C('A3', 'C#4', 'E4', 'G4'), 1.5],       // A7
  [16, C('D3', 'F3', 'A3', 'C4', 'E4'), 2.9],  // Dm9
  [24, C('C3', 'Eb3', 'G3', 'Bb3', 'D4'), 1.5],// Cm9
  [28, C('F3', 'A3', 'Eb4', 'G4'), 1.5],       // F9
  // Section B
  [32, C('Bb2', 'D3', 'F3', 'A3', 'C4'), 2.9], // Bbmaj9
  [40, C('A2', 'C3', 'E3', 'G3'), 1.5],        // Am7
  [44, C('D3', 'F3', 'A3', 'C4', 'E4'), 1.5],  // Dm9
  [48, C('G3', 'Bb3', 'D4', 'F4', 'A4'), 2.9], // Gm9
  [56, C('C3', 'F3', 'G3', 'Bb3', 'D4'), 1.5], // C9sus4
  [60, C('C3', 'E3', 'G3', 'Bb3', 'D4'), 1.5], // C9
];
const RAIN_BASS = {
  0: N('F2'), 5: N('C3'), 8: N('E2'), 12: N('A2'),
  16: N('D2'), 21: N('A2'), 24: N('C2'), 28: N('F2'),
  32: N('Bb1'), 37: N('F2'), 40: N('A1'), 44: N('D2'),
  48: N('G2'), 53: N('D3'), 56: N('C2'), 60: N('G2'), 62: N('C3'),
};
const RAIN_BELLS = {
  2: N('C6'), 4: N('A5'), 6: N('G5'),
  9: N('B5'), 11: N('G5'), 14: N('E5'),
  18: N('A5'), 20: N('F5'), 22: N('E5'), 23: N('D5'),
  25: N('G5'), 27: N('Bb5'), 29: N('A5'), 31: N('C6'),
  33: N('D6'), 35: N('C6'), 37: N('A5'), 39: N('F5'),
  41: N('C6'), 43: N('G5'), 45: N('A5'), 47: N('F5'),
  49: N('Bb5'), 51: N('A5'), 53: N('G5'), 55: N('D5'),
  57: N('A5'), 59: N('G5'), 61: N('E5'), 63: N('G5'),
};
const RAIN_DROP_SPARKLES = [N('G6'), N('A6'), N('C6'), N('D6'), N('F6')];

// 3. track_hearth: 82 BPM 6/8 hearth crackle + fingerpicked guitar + warm flute hook (48-step A/B = 8 bars)
const HEARTH_ARPS = [
  C('G3', 'D4', 'A4', 'B4', 'A4', 'D4'),   // Bar 0: Gadd9
  C('F#3', 'D4', 'A4', 'D5', 'A4', 'D4'),  // Bar 1: D/F#
  C('E3', 'B3', 'G4', 'D5', 'G4', 'B3'),   // Bar 2: Em7
  C('C3', 'G3', 'D4', 'E4', 'D4', 'G3'),   // Bar 3: Cadd9
  C('A3', 'E4', 'G4', 'C5', 'G4', 'E4'),   // Bar 4: Am7 (Section B)
  C('B3', 'D4', 'G4', 'D5', 'G4', 'D4'),   // Bar 5: G/B
  C('C3', 'G3', 'E4', 'B4', 'E4', 'G3'),   // Bar 6: Cmaj7
  C('D3', 'A3', 'E4', 'G4', 'F#4', 'A3'),  // Bar 7: D9sus -> D
];
const HEARTH_BASS = [N('G2'), N('F#2'), N('E2'), N('C2'), N('A2'), N('B2'), N('C2'), N('D2')];
const HEARTH_FLUTE = {
  0: [N('B4'), 0.72], 2: [N('D5'), 0.36], 3: [N('G5'), 0.95],
  6: [N('F#5'), 0.72], 8: [N('E5'), 0.36], 9: [N('D5'), 0.95],
  12: [N('E5'), 0.72], 14: [N('G5'), 0.36], 15: [N('B5'), 0.95],
  18: [N('A5'), 0.72], 20: [N('G5'), 0.36], 21: [N('E5'), 0.95],
  // Section B
  24: [N('E5'), 0.72], 26: [N('A5'), 0.36], 27: [N('G5'), 0.95],
  30: [N('B5'), 0.72], 32: [N('A5'), 0.36], 33: [N('G5'), 0.95],
  36: [N('E5'), 0.72], 38: [N('G5'), 0.36], 39: [N('D6'), 0.72], 41: [N('B5'), 0.38],
  42: [N('A5'), 0.95], 45: [N('G5'), 0.55], 47: [N('A5'), 0.36],
};

// 4. track_cafe: 80 BPM swung lo-fi brushed kit + walking bass + catchy Rhodes hook (64-step A/B = 8 bars)
const CAFE_CHORDS = [
  C('C3', 'E3', 'G3', 'B3', 'D4'),   // 0: Cmaj9
  C('A3', 'C#4', 'F4', 'G4'),        // 1: A7(b13)
  C('D3', 'F3', 'A3', 'C4', 'E4'),   // 2: Dm9
  C('G3', 'B3', 'E4', 'F4', 'A4'),   // 3: G13
  C('E3', 'G3', 'B3', 'D4', 'F#4'),  // 4: Em9 (Section B)
  C('A3', 'C#4', 'E4', 'G4', 'B4'),  // 5: A9
  C('F3', 'A3', 'C4', 'E4', 'G4'),   // 6a: Fmaj9 (first half)
  C('D3', 'F3', 'A3', 'C4', 'E4'),   // 7a: Dm9 -> G13
];
const CAFE_FML_TURN = C('F3', 'Ab3', 'C4', 'D4'); // Fm6 bakery turnaround on bar 6 beat 3
const CAFE_G13_TURN = C('G3', 'B3', 'F4', 'A4');  // G13 on bar 7 beat 3
const CAFE_WALKING_BASS = [
  // Bar 0: Cmaj9
  [0, N('C2')], [2, N('E2')], [4, N('G2')], [6, N('Bb2')],
  // Bar 1: A7
  [8, N('A2')], [10, N('G2')], [12, N('E2')], [14, N('Eb2')],
  // Bar 2: Dm9
  [16, N('D2')], [18, N('F2')], [20, N('A2')], [22, N('C3')],
  // Bar 3: G13
  [24, N('G2')], [26, N('B2')], [28, N('D3')], [30, N('D2')],
  // Bar 4: Em9
  [32, N('E2')], [34, N('G2')], [36, N('B2')], [38, N('Bb2')],
  // Bar 5: A9
  [40, N('A2')], [42, N('C#3')], [44, N('E3')], [46, N('G2')],
  // Bar 6: Fmaj9 -> Fm6
  [48, N('F2')], [50, N('A2')], [52, N('Ab2')], [54, N('F2')],
  // Bar 7: Dm9 -> G13
  [56, N('D2')], [58, N('A2')], [60, N('G2')], [62, N('B2')],
];
const CAFE_HOOK = {
  1: [N('G5'), 0.55], 3: [N('A5'), 0.55], 4: [N('E5'), 0.85], 7: [N('D5'), 0.45],
  8: [N('C#5'), 0.55], 10: [N('E5'), 0.55], 12: [N('G5'), 0.75], 14: [N('F5'), 0.55],
  17: [N('A5'), 0.55], 19: [N('G5'), 0.55], 20: [N('F5'), 0.75], 22: [N('D5'), 0.55],
  24: [N('E5'), 0.65], 26: [N('G5'), 0.55], 28: [N('B5'), 0.75], 30: [N('A5'), 0.65],
  // Section B
  33: [N('B5'), 0.55], 35: [N('D6'), 0.55], 36: [N('B5'), 0.75], 38: [N('G5'), 0.55],
  40: [N('C#6'), 0.55], 42: [N('B5'), 0.55], 44: [N('A5'), 0.75], 46: [N('G5'), 0.55],
  48: [N('A5'), 0.65], 50: [N('C6'), 0.65], 52: [N('Ab5'), 0.75], 54: [N('F5'), 0.65],
  56: [N('G5'), 0.55], 58: [N('E5'), 0.55], 60: [N('D5'), 0.65], 62: [N('E5'), 0.75],
};

// 5. track_bossa: 114 BPM Sunset Bossa Cafe (64-step A/B = 8 bars)
const BOSSA_CHORDS = [
  [0, C('F3', 'A3', 'C4', 'E4', 'G4')],   // Bar 0: Fmaj9
  [8, C('F3', 'B3', 'D4', 'E4', 'A4')],   // Bar 1: G13/F
  [16, C('E3', 'G3', 'B3', 'D4')],        // Bar 2a: Em7
  [20, C('A3', 'C#4', 'F4', 'G4')],       // Bar 2b: A7(b13)
  [24, C('D3', 'F3', 'A3', 'C4', 'E4')],  // Bar 3a: Dm9
  [28, C('G3', 'B3', 'E4', 'F4')],        // Bar 3b: G13
  // Section B
  [32, C('G3', 'Bb3', 'D4', 'F4', 'A4')], // Bar 4: Gm9
  [40, C('C3', 'E3', 'Bb3', 'D4', 'A4')], // Bar 5: C13
  [48, C('A3', 'C4', 'E4', 'G4')],        // Bar 6a: Am7
  [52, C('D3', 'F#3', 'C4', 'Eb4')],      // Bar 6b: D7(b9)
  [56, C('G3', 'Bb3', 'D4', 'F4', 'A4')], // Bar 7a: Gm9
  [60, C('C3', 'E3', 'Bb3', 'D4', 'G4')], // Bar 7b: C9
];
const BOSSA_BASS_BARS = [
  [N('F2'), N('C3')],
  [N('F2'), N('D3')],
  [N('E2'), N('A2')],
  [N('D2'), N('G2')],
  [N('G2'), N('D3')],
  [N('C2'), N('G2')],
  [N('A2'), N('D2')],
  [N('G2'), N('C2')],
];
const BOSSA_MELODY = {
  0: [N('A5'), 0.65], 3: [N('G5'), 0.5], 5: [N('F5'), 0.55], 7: [N('D5'), 0.45],
  9: [N('E5'), 0.55], 11: [N('G5'), 0.55], 13: [N('A5'), 0.75],
  16: [N('B5'), 0.55], 18: [N('G5'), 0.5], 20: [N('G5'), 0.5], 22: [N('F5'), 0.5],
  24: [N('E5'), 0.55], 26: [N('A5'), 0.55], 28: [N('F5'), 0.55], 30: [N('D5'), 0.55],
  // Section B
  32: [N('Bb5'), 0.65], 35: [N('A5'), 0.5], 37: [N('G5'), 0.5], 39: [N('F5'), 0.45],
  41: [N('E5'), 0.55], 43: [N('G5'), 0.55], 45: [N('C6'), 0.65], 47: [N('Bb5'), 0.45],
  48: [N('A5'), 0.55], 50: [N('G5'), 0.5], 52: [N('F#5'), 0.55], 54: [N('A5'), 0.55],
  56: [N('Bb5'), 0.55], 58: [N('A5'), 0.5], 60: [N('G5'), 0.55], 62: [N('E5'), 0.55],
};

// 6. track_matcha_lofi: 76 BPM Midnight Matcha Beats (64-step A/B = 8 bars, Eb major / C minor)
const MATCHA_CHORDS = [
  [0, C('F3', 'Ab3', 'C4', 'Eb4', 'G4')],   // Bar 0: Fm9
  [8, C('Bb2', 'Ab3', 'C4', 'D4', 'G4')],   // Bar 1: Bb13
  [16, C('Eb3', 'G3', 'Bb3', 'D4', 'F4')],  // Bar 2: Ebmaj9
  [24, C('C3', 'Eb3', 'G3', 'Bb3', 'D4')],  // Bar 3: Cm9
  // Section B
  [32, C('Ab2', 'Eb3', 'G3', 'Bb3', 'C4')], // Bar 4: Abmaj9
  [40, C('G2', 'F3', 'B3', 'Eb4')],         // Bar 5: G7(#5)
  [48, C('C3', 'Eb3', 'G3', 'Bb3', 'D4')],  // Bar 6a: Cm9
  [52, C('F3', 'A3', 'Eb4', 'G4')],         // Bar 6b: F9
  [56, C('F3', 'Ab3', 'C4', 'Eb4', 'G4')],  // Bar 7a: Fm9
  [60, C('Bb2', 'Ab3', 'D4', 'G4')],        // Bar 7b: Bb13
];
const MATCHA_BASS = {
  0: [N('F2'), 1.1], 5: [N('C2'), 0.7],
  8: [N('Bb1'), 1.1], 13: [N('D2'), 0.7],
  16: [N('Eb2'), 1.1], 21: [N('Bb1'), 0.7],
  24: [N('C2'), 1.1], 29: [N('G2'), 0.7],
  32: [N('Ab1'), 1.1], 37: [N('Eb2'), 0.7],
  40: [N('G1'), 1.1], 45: [N('B1'), 0.7],
  48: [N('C2'), 0.85], 52: [N('F2'), 0.85],
  56: [N('F2'), 0.85], 60: [N('Bb1'), 0.85],
};
const MATCHA_LEAD = {
  1: [N('G5'), 0.6], 3: [N('Bb5'), 0.55], 5: [N('C6'), 0.75], 7: [N('Bb5'), 0.45],
  8: [N('G5'), 0.65], 11: [N('F5'), 0.55], 13: [N('G5'), 0.85],
  17: [N('Bb5'), 0.55], 19: [N('G5'), 0.55], 21: [N('F5'), 0.6], 23: [N('Eb5'), 0.55],
  25: [N('G5'), 0.6], 27: [N('Bb5'), 0.6], 29: [N('C6'), 0.75], 31: [N('D6'), 0.45],
  // Section B
  33: [N('C6'), 0.65], 35: [N('Bb5'), 0.55], 37: [N('G5'), 0.6], 39: [N('Eb5'), 0.55],
  41: [N('D5'), 0.55], 43: [N('F5'), 0.55], 45: [N('G5'), 0.65], 47: [N('B5'), 0.5],
  48: [N('C6'), 0.7], 51: [N('G5'), 0.5], 52: [N('A5'), 0.65], 55: [N('C6'), 0.5],
  56: [N('Ab5'), 0.6], 58: [N('G5'), 0.55], 60: [N('F5'), 0.65], 62: [N('Eb5'), 0.75],
};

// 7. track_kyoto_koto: 88 BPM Sakura Koto Breeze (64-step A/B = 8 bars, D Hirajoshi / Miyako-bushi)
const KYOTO_KOTO_BARS = [
  C('D4', 'A4', 'Bb4', 'D5', 'E5', 'F5', 'E5', 'A4'),  // Bar 0
  C('Bb3', 'F4', 'A4', 'D5', 'E5', 'D5', 'A4', 'F4'),  // Bar 1
  C('G3', 'D4', 'A4', 'Bb4', 'D5', 'A4', 'G4', 'D4'),  // Bar 2
  C('A3', 'E4', 'A4', 'Bb4', 'A4', 'F4', 'E4', 'D4'),  // Bar 3
  // Section B (blossoming sakura modal lift)
  C('Bb3', 'F4', 'A4', 'C5', 'D5', 'F5', 'D5', 'A4'),  // Bar 4
  C('C4', 'G4', 'A4', 'C5', 'E5', 'G5', 'E5', 'C5'),   // Bar 5
  C('D4', 'A4', 'C5', 'D5', 'F5', 'A5', 'F5', 'D5'),   // Bar 6
  C('A3', 'E4', 'A4', 'D5', 'E5', 'D5', 'Bb4', 'A4'),  // Bar 7
];
const KYOTO_DRONES = [
  C('D3', 'A3'), C('Bb2', 'F3'), C('G2', 'D3'), C('A2', 'E3'),
  C('Bb2', 'F3'), C('C3', 'G3'), C('D3', 'A3'), C('A2', 'E3'),
];
const KYOTO_SHAKUHACHI = {
  2: [N('A5'), 1.15], 5: [N('Bb5'), 0.55], 6: [N('A5'), 0.85],
  10: [N('F5'), 1.05], 13: [N('E5'), 0.55], 14: [N('D5'), 0.95],
  18: [N('Bb5'), 1.1], 21: [N('A5'), 0.65], 23: [N('G5'), 0.65],
  25: [N('A5'), 1.35], 29: [N('F5'), 0.55], 30: [N('E5'), 0.85],
  // Section B
  34: [N('D6'), 1.1], 37: [N('C6'), 0.55], 38: [N('A5'), 0.85],
  42: [N('C6'), 1.05], 45: [N('E6'), 0.6], 46: [N('D6'), 0.8],
  50: [N('A5'), 0.95], 53: [N('F5'), 0.55], 54: [N('A5'), 0.95],
  57: [N('Bb5'), 0.65], 59: [N('A5'), 0.85], 62: [N('E5'), 0.75],
};

// 8. track_starlight_waltz: 102 BPM 3/4 Attic Starlight Waltz (48 steps = 16 bars of 3/4, quarter-beat steps)
const STARLIGHT_BARS = [
  // Section A (8 bars = steps 0..23)
  { bass: N('G2'), chord: C('B3', 'D4', 'F#4', 'A4') }, // 0: Gmaj9
  { bass: N('B2'), chord: C('D4', 'F#4', 'A4') },       // 1: Bm7
  { bass: N('C3'), chord: C('E4', 'G4', 'B4') },        // 2: Cmaj7
  { bass: N('D3'), chord: C('G3', 'A3', 'C4', 'E4') },  // 3: D9sus4
  { bass: N('E2'), chord: C('G3', 'B3', 'D4', 'F#4') }, // 4: Em9
  { bass: N('B2'), chord: C('D4', 'F#4', 'A4') },       // 5: Bm7
  { bass: N('C3'), chord: C('E4', 'G4', 'B4') },        // 6: Cmaj7
  { bass: N('D2'), chord: C('F#3', 'A3', 'C4', 'E4') }, // 7: D9
  // Section B (8 bars = steps 24..47)
  { bass: N('C2'), chord: C('E3', 'G3', 'B3', 'D4') },  // 8: Cmaj9
  { bass: N('C2'), chord: C('F#3', 'A3', 'D4') },       // 9: D/C
  { bass: N('B2'), chord: C('D4', 'F#4', 'A4') },       // 10: Bm7
  { bass: N('E2'), chord: C('G3', 'B3', 'D4') },        // 11: Em7
  { bass: N('A2'), chord: C('C4', 'E4', 'G4', 'B4') },  // 12: Am9
  { bass: N('D2'), chord: C('F#3', 'C4', 'E4', 'B4') }, // 13: D13
  { bass: N('G2'), chord: C('B3', 'D4', 'F#4', 'A4') }, // 14: Gmaj9
  { bass: N('D2'), chord: C('G3', 'A3', 'C4', 'F#4') }, // 15: D7sus -> D7
];
const STARLIGHT_MELODY = {
  // Section A
  0: [N('D5'), 0.65], 1: [N('G5'), 0.65], 2: [N('B5'), 0.9],
  3: [N('A5'), 1.1], 5: [N('F#5'), 0.65],
  6: [N('G5'), 0.65], 7: [N('B5'), 0.65], 8: [N('E6'), 0.9],
  9: [N('D6'), 1.2], 11: [N('B5'), 0.65],
  12: [N('G5'), 0.65], 13: [N('B5'), 0.65], 14: [N('F#6'), 0.95],
  15: [N('D6'), 1.1], 17: [N('B5'), 0.65],
  18: [N('C6'), 0.65], 19: [N('B5'), 0.65], 20: [N('G5'), 0.85],
  21: [N('A5'), 1.4],
  // Section B
  24: [N('E6'), 1.1], 26: [N('D6'), 0.65],
  27: [N('F#6'), 1.1], 29: [N('D6'), 0.65],
  30: [N('D6'), 0.65], 31: [N('B5'), 0.65], 32: [N('A5'), 0.65],
  33: [N('B5'), 1.1], 35: [N('G5'), 0.65],
  36: [N('C6'), 1.0], 38: [N('B5'), 0.65],
  39: [N('A5'), 0.65], 40: [N('B5'), 0.65], 41: [N('D6'), 0.85],
  42: [N('B5'), 1.2], 44: [N('G5'), 0.7],
  45: [N('A5'), 1.0], 47: [N('F#5'), 0.65],
};
const STARLIGHT_GRACE = {
  2: N('C6'), 8: N('D6'), 19: N('A5'), 26: N('E6'), 38: N('A5'), 44: N('B5'),
};

// 9. track_seaside_uke: 108 BPM Coral Cove Ukulele (64-step A/B = 8 bars, A major sunny cove)
const UKE_BAR_CHORDS = [
  C('A4', 'B4', 'C#5', 'E5'),  // Bar 0: Aadd9
  C('G#4', 'B4', 'E5'),        // Bar 1: E/G#
  C('A4', 'C#5', 'E5', 'F#5'), // Bar 2: F#m7
  C('A4', 'D5', 'E5', 'F#5'),  // Bar 3: Dadd9
  C('A4', 'B4', 'D5', 'F#5'),  // Bar 4: Bm7 (Section B)
  C('G#4', 'B4', 'C#5', 'E5'), // Bar 5: C#m7
  C('A4', 'C#5', 'D5', 'F#5'), // Bar 6: Dmaj7
  C('A4', 'B4', 'D5', 'E5'),   // Bar 7: E9sus4
];
const UKE_BASS_BARS = [
  [N('A2'), N('E3')], [N('G#2'), N('E3')], [N('F#2'), N('C#3')], [N('D2'), N('A2')],
  [N('B2'), N('F#2')], [N('C#3'), N('G#2')], [N('D2'), N('A2')], [N('E2'), N('B2')],
];
const UKE_MELODY = {
  0: [N('E5'), 0.45], 2: [N('F#5'), 0.45], 3: [N('A5'), 0.55], 5: [N('B5'), 0.45], 6: [N('A5'), 0.55],
  8: [N('G#5'), 0.45], 10: [N('B5'), 0.55], 12: [N('E6'), 0.65], 14: [N('B5'), 0.5],
  16: [N('C#6'), 0.55], 18: [N('A5'), 0.45], 20: [N('F#5'), 0.55], 22: [N('E5'), 0.5],
  24: [N('F#5'), 0.55], 26: [N('A5'), 0.55], 28: [N('B5'), 0.65], 30: [N('A5'), 0.55],
  // Section B
  32: [N('D5'), 0.45], 34: [N('F#5'), 0.45], 36: [N('A5'), 0.55], 38: [N('B5'), 0.55],
  40: [N('E5'), 0.45], 42: [N('G#5'), 0.45], 44: [N('B5'), 0.55], 46: [N('C#6'), 0.55],
  48: [N('D6'), 0.65], 51: [N('C#6'), 0.45], 52: [N('A5'), 0.55], 54: [N('F#5'), 0.5],
  56: [N('B5'), 0.55], 58: [N('A5'), 0.45], 60: [N('G#5'), 0.55], 62: [N('F#5'), 0.5],
};

// 10. track_paris_accordion: 126 BPM 3/4 Parisian Bistro Waltz (48 steps = 16 bars of 3/4, quarter-beat steps)
const PARIS_BARS = [
  // Section A (Dm Montmartre musette, bars 0..7)
  { bass: N('D2'), chord: C('F3', 'A3', 'D4') },        // 0: Dm
  { bass: N('C2'), chord: C('F3', 'A3', 'D4') },        // 1: Dm/C
  { bass: N('Bb1'), chord: C('G3', 'Bb3', 'D4') },      // 2: Gm/Bb
  { bass: N('A1'), chord: C('G3', 'Bb3', 'C#4', 'E4') },// 3: A7(b9)
  { bass: N('D2'), chord: C('F3', 'A3', 'D4') },        // 4: Dm
  { bass: N('G2'), chord: C('G3', 'Bb3', 'D4') },       // 5: Gm
  { bass: N('E2'), chord: C('G#3', 'B3', 'D4') },       // 6: E7
  { bass: N('A1'), chord: C('G3', 'C#4', 'E4') },       // 7: A7
  // Section B (Sunlit Fmaj7 / Bbmaj7 Parisian bloom, bars 8..15)
  { bass: N('G2'), chord: C('F3', 'Bb3', 'D4') },       // 8: Gm7
  { bass: N('C2'), chord: C('E3', 'Bb3', 'D4') },       // 9: C9
  { bass: N('F2'), chord: C('A3', 'C4', 'E4') },        // 10: Fmaj7
  { bass: N('Bb1'), chord: C('A3', 'D4', 'F4') },       // 11: Bbmaj7
  { bass: N('E2'), chord: C('G3', 'Bb3', 'D4') },       // 12: Em7(b5)
  { bass: N('A1'), chord: C('G3', 'Bb3', 'C#4', 'E4') },// 13: A7(b9)
  { bass: N('D2'), chord: C('F3', 'A3', 'B3', 'D4') },  // 14: Dm6
  { bass: N('A1'), chord: C('G3', 'C#4', 'E4') },       // 15: A7
];
const PARIS_MELODY = {
  // Section A
  0: [N('A5'), 0.45], 1: [N('F5'), 0.45], 2: [N('D5'), 0.48],
  3: [N('F5'), 0.85], 5: [N('A5'), 0.45],
  6: [N('G5'), 0.45], 7: [N('Bb5'), 0.45], 8: [N('G5'), 0.48],
  9: [N('E5'), 1.15],
  12: [N('F5'), 0.45], 13: [N('A5'), 0.45], 14: [N('D6'), 0.55],
  15: [N('Bb5'), 0.85], 17: [N('G5'), 0.45],
  18: [N('E5'), 0.45], 19: [N('G#5'), 0.45], 20: [N('B5'), 0.48],
  21: [N('A5'), 1.15],
  // Section B
  24: [N('Bb5'), 0.85], 26: [N('A5'), 0.45],
  27: [N('G5'), 0.45], 28: [N('C6'), 0.45], 29: [N('Bb5'), 0.45],
  30: [N('A5'), 0.85], 32: [N('C6'), 0.45],
  33: [N('D6'), 0.85], 35: [N('F5'), 0.45],
  36: [N('G5'), 0.45], 37: [N('Bb5'), 0.45], 38: [N('D6'), 0.48],
  39: [N('C#6'), 0.85], 41: [N('A5'), 0.45],
  42: [N('D6'), 0.85], 44: [N('A5'), 0.45],
  45: [N('E5'), 0.45], 46: [N('G5'), 0.45], 47: [N('A5'), 0.45],
};
const PARIS_ORNAMENTS = {
  0: N('Bb5'), 6: N('A5'), 14: N('C6'), 24: N('C6'), 30: N('Bb5'), 39: N('Bb5'),
};

const JUKEBOX_CHARTS = {
  track_lullaby: {
    bpm: 76,
    stepsPerBeat: 2,
    totalSteps: 48,
    swing: 0,
    echoMix: 0.24,
    init(inst) {
      // Pure warm music-box room; zero hiss needed
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      if (step % 6 === 0) {
        const bar = Math.floor(step / 6);
        voiceWarmPad(inst, t, LULLABY_PADS[bar], stepSec * 5.8, 0.068);
      }
      for (let i = 0; i < LULLABY_BASS.length; i += 1) {
        if (LULLABY_BASS[i][0] === step) {
          voiceBass(inst, t, LULLABY_BASS[i][1], stepSec * 2.8, 0.19, 'sub');
          break;
        }
      }
      const mel = LULLABY_MELODY[step];
      if (mel) {
        voiceCelesta(inst, t, mel[0], mel[1], 0.24);
      }
      const counter = LULLABY_COUNTER[step];
      if (counter) {
        voiceCelesta(inst, t + stepSec * 0.04, counter, 0.72, 0.11);
      }
    },
  },

  track_rain: {
    bpm: 72,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0.04,
    echoMix: 0.28,
    init(inst) {
      attachContinuousNoiseBed(inst, {
        filterType: 'bandpass',
        freq: 920,
        q: 0.72,
        gain: 0.56,
        lfoRate: 0.14,
        lfoDepth: 0.1,
      });
      attachContinuousNoiseBed(inst, {
        filterType: 'lowpass',
        freq: 350,
        q: 0.6,
        gain: 0.24,
      });
    },
    scheduleStep(inst, step, t, stepSec) {
      for (let i = 0; i < RAIN_CHORDS.length; i += 1) {
        const entry = RAIN_CHORDS[i];
        if (entry[0] === step) {
          voiceRhodesChord(inst, t, entry[1], entry[2], 0.09, 0.036, 'padBus');
          break;
        }
      }
      const bassHz = RAIN_BASS[step];
      if (bassHz) {
        voiceBass(inst, t, bassHz, stepSec * 3.6, 0.21, 'sub');
      }
      const bellHz = RAIN_BELLS[step];
      if (bellHz) {
        voiceCelesta(inst, t, bellHz, 1.15, 0.17);
      }
      // Gentle skylight water-droplet pings tucked softly between phrases
      if (step % 3 === 1 && ((step * 7) % 5 < 2)) {
        const dropHz = RAIN_DROP_SPARKLES[(step * 3) % RAIN_DROP_SPARKLES.length];
        voiceCelesta(inst, t + stepSec * 0.45, dropHz, 0.19, 0.065);
      }
    },
  },

  track_hearth: {
    bpm: 82,
    stepsPerBeat: 2,
    totalSteps: 48,
    swing: 0,
    echoMix: 0.2,
    init(inst) {
      attachContinuousNoiseBed(inst, {
        filterType: 'lowpass',
        freq: 215,
        q: 0.75,
        gain: 0.68,
        lfoRate: 0.22,
        lfoDepth: 0.15,
      });
      attachContinuousNoiseBed(inst, {
        filterType: 'bandpass',
        freq: 480,
        q: 0.8,
        gain: 0.18,
        lfoRate: 0.35,
        lfoDepth: 0.06,
      });
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 6);
      const beatInBar = step % 6;
      const arpNote = HEARTH_ARPS[bar][beatInBar];
      if (arpNote) {
        voicePluck(inst, t, arpNote, stepSec * 1.9, beatInBar === 0 || beatInBar === 3 ? 0.16 : 0.125, 'guitar', 'padBus');
      }
      if (beatInBar === 0) {
        voiceBass(inst, t, HEARTH_BASS[bar], stepSec * 2.9, 0.22, 'upright');
      } else if (beatInBar === 3) {
        voiceBass(inst, t, HEARTH_BASS[bar] * 1.498, stepSec * 2.5, 0.15, 'upright');
      }
      const flute = HEARTH_FLUTE[step];
      if (flute) {
        voiceFlute(inst, t, flute[0], flute[1], 0.16, beatInBar === 0);
      }
      // Subtle organic hearth crackle snaps
      if ((step * 11 + 3) % 7 === 0) {
        percBrushChiff(inst, t + stepSec * 0.33, 0.085, 0.026, 1.35);
      }
    },
  },

  track_cafe: {
    bpm: 80,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0.16,
    echoMix: 0.22,
    init(inst) {
      attachContinuousNoiseBed(inst, {
        filterType: 'bandpass',
        freq: 640,
        q: 0.9,
        gain: 0.11,
      });
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 8);
      const s = step % 8;

      // Swung brushed lo-fi drum pocket
      if (s === 0 || s === 3 || (s === 5 && bar % 2 === 0)) {
        percKick(inst, t, s === 0 ? 0.24 : 0.17);
      }
      if (s === 2 || s === 6) {
        percSnare(inst, t, 0.115);
      }
      percHat(inst, t, s % 2 === 0 ? 0.052 : 0.036, s === 7 && bar % 2 === 1);

      // Walking upright bass
      for (let i = 0; i < CAFE_WALKING_BASS.length; i += 1) {
        if (CAFE_WALKING_BASS[i][0] === step) {
          voiceBass(inst, t, CAFE_WALKING_BASS[i][1], stepSec * 1.9, 0.23, 'upright');
          break;
        }
      }

      // Lush Rhodes chord comping
      if (s === 0) {
        voiceRhodesChord(inst, t, CAFE_CHORDS[bar], stepSec * 4.4, 0.088, 0.026, 'padBus');
      } else if (bar === 6 && s === 4) {
        voiceRhodesChord(inst, t, CAFE_FML_TURN, stepSec * 3.8, 0.09, 0.024, 'padBus');
      } else if (bar === 7 && s === 4) {
        voiceRhodesChord(inst, t, CAFE_G13_TURN, stepSec * 3.8, 0.09, 0.024, 'padBus');
      } else if (s === 5 && bar % 2 === 1) {
        voiceRhodesChord(inst, t, CAFE_CHORDS[bar], stepSec * 2.2, 0.062, 0.018, 'padBus');
      }

      // Catchy Sunday cafe top hook
      const hook = CAFE_HOOK[step];
      if (hook) {
        voiceRhodes(inst, t, hook[0], hook[1], 0.175, 'leadBus');
        if (step >= 32 && s % 2 === 0) {
          voiceCelesta(inst, t, hook[0], hook[1] * 0.85, 0.085);
        }
      }
    },
  },

  track_bossa: {
    bpm: 114,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0.03,
    echoMix: 0.2,
    init(inst) {
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 8);
      const s = step % 8;
      const twoBarStep = step % 16;

      // 2-bar Bossa Nova rimshot clave + soft shaker + warm pulse kick
      if (
        twoBarStep === 0 ||
        twoBarStep === 3 ||
        twoBarStep === 6 ||
        twoBarStep === 10 ||
        twoBarStep === 13
      ) {
        percRim(inst, t, 0.125);
      }
      percHat(inst, t, s % 2 === 0 ? 0.048 : 0.034, false);
      if (s === 0 || s === 4) {
        percKick(inst, t, 0.18);
      }

      // Syncopated upright bass root-fifth with 16th-note pickup
      const bassPair = BOSSA_BASS_BARS[bar];
      if (s === 0) {
        voiceBass(inst, t, bassPair[0], stepSec * 3.1, 0.23, 'upright');
      } else if (s === 3) {
        voiceBass(inst, t + stepSec * 0.5, bassPair[1], stepSec * 0.6, 0.15, 'upright');
      } else if (s === 4) {
        voiceBass(inst, t, bassPair[1], stepSec * 3.1, 0.21, 'upright');
      }

      // Syncopated nylon guitar comping
      let activeChord = BOSSA_CHORDS[0][1];
      for (let i = 0; i < BOSSA_CHORDS.length; i += 1) {
        if (BOSSA_CHORDS[i][0] <= step) activeChord = BOSSA_CHORDS[i][1];
      }
      if (s === 0 || s === 2 || s === 5) {
        voiceStrum(inst, t, activeChord, stepSec * 1.6, 0.088, 'guitar', 1, 0.012);
      } else if (s === 3 || s === 6) {
        voiceStrum(inst, t + stepSec * 0.5, activeChord, stepSec * 1.2, 0.075, 'guitar', -1, 0.01);
      }

      // Sunny terrace flute + Rhodes hook
      const mel = BOSSA_MELODY[step];
      if (mel) {
        voiceFlute(inst, t, mel[0], mel[1], 0.155, false);
        voiceRhodes(inst, t, mel[0] * 0.5, mel[1] * 0.9, 0.085, 'leadBus');
      }
    },
  },

  track_matcha_lofi: {
    bpm: 76,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0.18,
    echoMix: 0.26,
    init(inst) {
      attachContinuousNoiseBed(inst, {
        filterType: 'bandpass',
        freq: 720,
        q: 0.95,
        gain: 0.095,
      });
    },
    scheduleStep(inst, step, t, stepSec) {
      const s = step % 8;

      // Dusty swung midnight lo-fi beat
      if (s === 0 || s === 5) {
        percKick(inst, t, s === 0 ? 0.25 : 0.18);
      } else if (s === 3 && step % 16 === 11) {
        percKick(inst, t + stepSec * 0.48, 0.14);
      }
      if (s === 2 || s === 6) {
        percRim(inst, t, 0.11);
        percSnare(inst, t, 0.085);
      }
      percHat(inst, t, s % 2 === 0 ? 0.046 : 0.032, s === 6);

      // Lush neo-soul Rhodes voicings
      for (let i = 0; i < MATCHA_CHORDS.length; i += 1) {
        if (MATCHA_CHORDS[i][0] === step) {
          const isHalf = step >= 48;
          voiceRhodesChord(inst, t, MATCHA_CHORDS[i][1], stepSec * (isHalf ? 3.8 : 7.2), 0.088, 0.03, 'padBus');
          break;
        }
      }

      // Deep warm sub-sine bass
      const bass = MATCHA_BASS[step];
      if (bass) {
        voiceBass(inst, t, bass[0], bass[1], 0.24, 'sub');
      }

      // Mellow pentatonic Rhodes + celesta lead
      const lead = MATCHA_LEAD[step];
      if (lead) {
        voiceRhodes(inst, t, lead[0], lead[1], 0.17, 'leadBus');
        if (step >= 32) {
          voiceFlute(inst, t, lead[0], lead[1] * 0.9, 0.075, false);
        }
      }
    },
  },

  track_kyoto_koto: {
    bpm: 88,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0,
    echoMix: 0.28,
    init(inst) {
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 8);
      const s = step % 8;

      // Flowing Hirajoshi & pentatonic silk koto arpeggios
      const kotoHz = KYOTO_KOTO_BARS[bar][s];
      if (kotoHz) {
        voicePluck(inst, t, kotoHz, stepSec * 2.2, s === 0 || s === 4 ? 0.175 : 0.135, 'koto', 'leadBus');
        // Occasional delicate octave grace pluck
        if (s === 3 && bar % 2 === 0) {
          voicePluck(inst, t + stepSec * 0.5, kotoHz * 2, stepSec * 1.3, 0.085, 'koto', 'leadBus');
        }
      }

      // Warm sho-like fifth drone & low root pulse
      if (s === 0) {
        voiceWarmPad(inst, t, KYOTO_DRONES[bar], stepSec * 7.5, 0.068);
        voiceBass(inst, t, KYOTO_DRONES[bar][0] * 0.5, stepSec * 4.5, 0.18, 'sub');
      }

      // Soft wooden temple chime & bamboo brush
      if (s === 0 && bar % 2 === 0) {
        percWood(inst, t, 740, 0.075);
      } else if (s === 6 && bar % 2 === 1) {
        percWood(inst, t, 920, 0.06);
      }

      // Breathy shakuhachi lead + Section B sakura wind-chime answer
      const flute = KYOTO_SHAKUHACHI[step];
      if (flute) {
        voiceFlute(inst, t, flute[0], flute[1], 0.165, true);
      }
      if (step >= 32 && s === 7) {
        voiceCelesta(inst, t, kotoHz * 2, 0.9, 0.09);
      }
    },
  },

  track_starlight_waltz: {
    bpm: 102,
    stepsPerBeat: 1, // 1 quarter-beat per step -> 48 steps = 16 bars of 3/4 waltz!
    totalSteps: 48,
    swing: 0,
    echoMix: 0.27,
    init(inst) {
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 3);
      const beat = step % 3;
      const harmony = STARLIGHT_BARS[bar];

      // 3/4 Waltz bass-chord accompaniment (oom-pah-pah)
      if (beat === 0) {
        voiceBass(inst, t, harmony.bass, stepSec * 1.45, 0.22, 'upright');
        if (bar >= 8) {
          voiceWarmPad(inst, t, harmony.chord, stepSec * 2.85, 0.055);
        }
      } else {
        voiceRhodesChord(inst, t, harmony.chord, stepSec * 0.92, beat === 1 ? 0.082 : 0.068, 0.012, 'padBus');
      }

      // Dreamy music-box celesta lead (+ warm flute octave double in sweeping Section B)
      const mel = STARLIGHT_MELODY[step];
      if (mel) {
        voiceCelesta(inst, t, mel[0], mel[1], 0.22);
        if (step >= 24) {
          voiceFlute(inst, t, mel[0] * 0.5, mel[1] * 0.92, 0.105, false);
        }
      }

      // Eighth-note passing turn ornaments
      const grace = STARLIGHT_GRACE[step];
      if (grace) {
        voiceCelesta(inst, t + stepSec * 0.5, grace, stepSec * 0.55, 0.15);
      }
    },
  },

  track_seaside_uke: {
    bpm: 108,
    stepsPerBeat: 2,
    totalSteps: 64,
    swing: 0.08,
    echoMix: 0.18,
    init(inst) {
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 8);
      const s = step % 8;
      const ukeChord = UKE_BAR_CHORDS[bar];

      // Island ukulele strumming pattern: D . D U . U D U + muted woody chuck on 2 & 6
      if (s === 0 || s === 2 || s === 6) {
        voiceStrum(inst, t, ukeChord, stepSec * 1.5, s === 0 ? 0.115 : 0.095, 'uke', 1, 0.013);
      } else if (s === 3 || s === 5 || s === 7) {
        voiceStrum(inst, t, ukeChord, stepSec * 1.15, 0.082, 'uke', -1, 0.011);
      }
      if (s === 2 || s === 6) {
        percWood(inst, t, 640, 0.08);
      }
      percHat(inst, t, s % 2 === 0 ? 0.045 : 0.03, false);
      if (s === 0 || s === 4) {
        percKick(inst, t, 0.17);
      }

      // Bouncy island upright bass
      const bassPair = UKE_BASS_BARS[bar];
      if (s === 0) {
        voiceBass(inst, t, bassPair[0], stepSec * 2.4, 0.22, 'upright');
      } else if (s === 3) {
        voiceBass(inst, t, bassPair[1], stepSec * 1.1, 0.16, 'upright');
      } else if (s === 4) {
        voiceBass(inst, t, bassPair[0], stepSec * 2.4, 0.2, 'upright');
      }

      // Sunny whistling + marimba melody
      const mel = UKE_MELODY[step];
      if (mel) {
        voiceFlute(inst, t, mel[0], mel[1], 0.145, false);
        voiceCelesta(inst, t, mel[0], mel[1] * 0.65, 0.12);
      }
    },
  },

  track_paris_accordion: {
    bpm: 126,
    stepsPerBeat: 1, // 1 quarter-beat per step -> 48 steps = 16 bars of 3/4 Parisian waltz!
    totalSteps: 48,
    swing: 0,
    echoMix: 0.21,
    init(inst) {
      void inst;
    },
    scheduleStep(inst, step, t, stepSec) {
      const bar = Math.floor(step / 3);
      const beat = step % 3;
      const harmony = PARIS_BARS[bar];

      // Oom-pah-pah upright bass + musette accordion/guitar chord stabs + brushed jazz waltz snare
      if (beat === 0) {
        voiceBass(inst, t, harmony.bass, stepSec * 1.25, 0.24, 'upright');
        percKick(inst, t, 0.15);
      } else {
        for (let i = 0; i < harmony.chord.length; i += 1) {
          voiceAccordion(inst, t, harmony.chord[i], stepSec * 0.62, beat === 1 ? 0.056 : 0.048, 'padBus');
        }
        voiceStrum(inst, t, harmony.chord, stepSec * 0.55, 0.052, 'guitar', 1, 0.008);
        percSnare(inst, t, beat === 1 ? 0.068 : 0.056);
      }

      // Lilting Parisian musette accordion lead
      const mel = PARIS_MELODY[step];
      if (mel) {
        voiceAccordion(inst, t, mel[0], mel[1], 0.155, 'leadBus');
        if (step >= 24) {
          voiceCelesta(inst, t, mel[0], mel[1] * 0.75, 0.085);
        }
      }

      // Eighth-note musette grace turns
      const orn = PARIS_ORNAMENTS[step];
      if (orn) {
        voiceAccordion(inst, t + stepSec * 0.5, orn, stepSec * 0.46, 0.12, 'leadBus');
      }
    },
  },
};

/* ==========================================================================
   Lookahead Sequencer Lifecycle Management
   ========================================================================== */

function stopCurrentTrackInstance(fadeSeconds = JUKEBOX_CROSSFADE) {
  const inst = currentTrackInstance;
  currentTrackInstance = null;
  if (!inst || inst.stopped) return;
  inst.stopped = true;

  try {
    if (inst.schedulerId !== null) {
      clearInterval(inst.schedulerId);
      inst.schedulerId = null;
    }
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

  const cleanupDelayMs = Math.round(Math.max(0.06, fadeSeconds) * 1000) + 120;
  try {
    if (inst.cleanupTimer) {
      clearTimeout(inst.cleanupTimer);
      inst.cleanupTimer = null;
    }
    inst.cleanupTimer = setTimeout(() => {
      inst.cleanupTimer = null;
      try {
        // Break feedback loop first so Web Audio GC reclaims DelayNode immediately
        if (inst.echoFeedbackGain) {
          try {
            inst.echoFeedbackGain.gain.value = 0;
            inst.echoFeedbackGain.disconnect();
          } catch {
            // Ignore
          }
          inst.echoFeedbackGain = null;
        }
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
        inst.buses = null;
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

  if ((activeJukeboxTrack === 'track_none' || muted || mediaDuckActive) && activeSfxVoices === 0) {
    scheduleIdleAudioSuspend();
  }
}

function startLookaheadSequencer(inst, chart) {
  const baseStepSec = 60 / (chart.bpm * chart.stepsPerBeat);
  inst.stepIndex = 0;
  inst.nextStepTime = inst.ctx.currentTime + 0.035;

  if (typeof chart.init === 'function') {
    chart.init(inst);
  }

  const tick = () => {
    try {
      if (inst.stopped || muted || mediaDuckActive || isDocumentHidden()) return;
      const audioCtx = inst.ctx;
      if (!audioCtx || audioCtx.state !== 'running') return;

      const now = audioCtx.currentTime;
      // Guard against long main-thread stalls so queued notes never burst at once
      if (inst.nextStepTime < now - 0.22) {
        inst.nextStepTime = now + 0.02;
      }

      const horizon = now + SEQ_SCHEDULE_HORIZON_SEC;
      while (inst.nextStepTime < horizon && !inst.stopped) {
        const step = inst.stepIndex;
        const swingOffset = chart.swing > 0 && step % 2 === 1 ? chart.swing * baseStepSec : 0;
        chart.scheduleStep(inst, step, inst.nextStepTime + swingOffset, baseStepSec);
        inst.stepIndex = (step + 1) % chart.totalSteps;
        inst.nextStepTime += baseStepSec;
      }
    } catch {
      // Never break ambient music scheduler
    }
  };

  // Prime initial 200ms horizon immediately, then run 70ms lookahead clock
  tick();
  inst.schedulerId = setInterval(tick, SEQ_LOOKAHEAD_INTERVAL_MS);
}

function startTrackInstance(trackId) {
  try {
    const normalized = normalizeTrackId(trackId);
    if (normalized === 'track_none' || muted || mediaDuckActive || isDocumentHidden()) {
      stopCurrentTrackInstance(JUKEBOX_CROSSFADE);
      return;
    }

    const chart = JUKEBOX_CHARTS[normalized];
    if (!chart) {
      stopCurrentTrackInstance(JUKEBOX_CROSSFADE);
      return;
    }

    const audioCtx = ensureContext();
    if (!audioCtx || !jukeboxMasterGain) return;
    if (audioCtx.state !== 'running') return;

    cancelIdleAudioSuspend();
    // Crossfade out previous track while new track fades in over 0.35s
    stopCurrentTrackInstance(JUKEBOX_CROSSFADE);

    const targetGain = JUKEBOX_TRACK_GAINS[normalized] || 0.4;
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
      buses: null,
      echoFeedbackGain: null,
      schedulerId: null,
      cleanupTimer: null,
      timers: new Set(),
      loopNodes: [],
      disposables: [],
      liveVoices: 0,
      stepIndex: 0,
      nextStepTime: 0,
      stopped: false,
    };

    inst.buses = createTrackBuses(inst, chart.echoMix ?? 0.22);
    currentTrackInstance = inst;
    startLookaheadSequencer(inst, chart);
  } catch {
    // Ignore track startup errors
  }
}

/* ==========================================================================
   Procedural Live Room Ambient Soundscapes Engine (Zero-Asset Pink Noise)
   ========================================================================== */

function computeDesiredAmbience(spec) {
  const layers = Object.create(null);
  const accents = Object.create(null);
  if (!spec || !spec.roomId) {
    return { layers, accents, hasAny: false };
  }
  const room = spec.roomId;
  const lighting = spec.lighting || 'day';
  const weather = spec.weather || 'clear';
  const skyId = spec.skyId || '';
  const fx = spec.roomFx || {};
  const isNightish = lighting === 'dusk' || lighting === 'night';
  const isDayish = !isNightish;
  const isRaining = weather === 'rain' || skyId === 'sky_rainy';

  if (room === 'living') {
    if (fx.fireplaceOn !== false) {
      layers.hearth = {
        playbackRate: 0.78,
        filterType: 'lowpass',
        freq: 360,
        q: 0.85,
        gain: 0.24,
        lfoRate: 0.32,
        lfoDepth: 0.042,
      };
      accents.hearthCrackle = { minMs: 650, maxMs: 2100 };
    }
  } else if (room === 'bakery') {
    layers.cafe = {
      playbackRate: 0.72,
      filterType: 'bandpass',
      freq: 430,
      q: 0.78,
      postLowpass: 940,
      gain: 0.13,
      lfoRate: 0.18,
      lfoDepth: 0.02,
    };
    if (fx.kettleSteam === true) {
      layers.kettle = {
        playbackRate: 1.15,
        filterType: 'bandpass',
        freq: 2150,
        q: 2.35,
        gain: 0.105,
        lfoRate: 4.1,
        lfoDepth: 0.018,
      };
    }
  } else if (room === 'kitchen') {
    if (fx.sinkTapOn === true) {
      layers.tap = {
        playbackRate: 1.08,
        filterType: 'bandpass',
        freq: 1380,
        q: 1.15,
        postLowpass: 2850,
        gain: 0.19,
        lfoRate: 3.1,
        lfoDepth: 0.024,
      };
    }
  } else if (room === 'garden') {
    if (fx.spoutOn !== false) {
      layers.pond = {
        playbackRate: 1.04,
        filterType: 'bandpass',
        freq: 1120,
        q: 1.65,
        gain: 0.16,
        lfoRate: 2.3,
        lfoDepth: 0.03,
      };
      accents.pondDrop = { minMs: 2600, maxMs: 5400 };
    }
    if (isDayish) {
      accents.birdsong = { minMs: 2800, maxMs: 6200 };
    } else {
      accents.crickets = { minMs: 1900, maxMs: 4200 };
    }
    if (fx.firepitOn === true) {
      layers.firepit = {
        playbackRate: 0.82,
        filterType: 'lowpass',
        freq: 410,
        q: 0.9,
        gain: 0.21,
        lfoRate: 0.36,
        lfoDepth: 0.038,
      };
      accents.firepitCrackle = { minMs: 700, maxMs: 2200 };
    }
  } else if (room === 'bath') {
    layers.onsen = {
      playbackRate: 0.68,
      filterType: 'bandpass',
      freq: 480,
      q: 1.25,
      postLowpass: 1050,
      gain: 0.15,
      lfoRate: 0.26,
      lfoDepth: 0.052,
    };
    if (fx.diffuserOn === true) {
      layers.diffuser = {
        playbackRate: 1.26,
        filterType: 'bandpass',
        freq: 2620,
        q: 1.9,
        gain: 0.078,
        lfoRate: 0.45,
        lfoDepth: 0.015,
      };
    }
  } else if (room === 'loft') {
    if (isNightish) {
      layers.breeze = {
        playbackRate: 0.64,
        filterType: 'bandpass',
        freq: 360,
        q: 1.1,
        gain: 0.12,
        lfoRate: 0.15,
        lfoDepth: 0.042,
      };
      accents.windChime = { minMs: 5500, maxMs: 11500 };
    }
  }

  if (isRaining) {
    const windowOpen = fx.windowOpen === true;
    layers.rain = {
      playbackRate: 0.96,
      preHighpass: 220,
      filterType: 'lowpass',
      freq: windowOpen ? 2600 : 950,
      q: windowOpen ? 0.72 : 0.68,
      gain: windowOpen ? 0.24 : 0.16,
      lfoRate: 0.21,
      lfoDepth: windowOpen ? 0.024 : 0.016,
    };
  }

  const hasAny = Object.keys(layers).length > 0 || Object.keys(accents).length > 0;
  return { layers, accents, hasAny };
}

function disposeAmbienceLayerImmediately(entry) {
  if (!entry || entry.disposed) return;
  entry.disposed = true;
  if (entry.cleanupTimer !== null) {
    clearTimeout(entry.cleanupTimer);
    entry.cleanupTimer = null;
  }
  for (const node of entry.stopNodes) {
    try {
      if (typeof node.stop === 'function') node.stop();
    } catch {
      // Already stopped
    }
    try {
      node.disconnect();
    } catch {
      // Ignore
    }
  }
  entry.stopNodes.length = 0;
  for (const node of entry.disposables) {
    try {
      node.disconnect();
    } catch {
      // Ignore
    }
  }
  entry.disposables.length = 0;
}

function stopAmbienceLayer(entry, fadeSeconds = AMBIENCE_FADE_SEC) {
  if (!entry || entry.stopping) return;
  entry.stopping = true;
  if (fadeSeconds <= 0.02 || !entry.ctx || entry.ctx.state !== 'running') {
    disposeAmbienceLayerImmediately(entry);
    return;
  }
  try {
    const now = entry.ctx.currentTime;
    const safeFade = Math.max(0.04, fadeSeconds);
    if (entry.bedGain && entry.bedGain.gain) {
      entry.bedGain.gain.cancelScheduledValues?.(now);
      const cur = Math.max(0.0001, Number(entry.bedGain.gain.value) || entry.currentGain || 0.05);
      entry.bedGain.gain.setValueAtTime(cur, now);
      entry.bedGain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
    }
    entry.cleanupTimer = setTimeout(() => {
      entry.cleanupTimer = null;
      disposeAmbienceLayerImmediately(entry);
    }, Math.round(safeFade * 1000) + 50);
  } catch {
    disposeAmbienceLayerImmediately(entry);
  }
}

function clearAllAmbienceTimers() {
  for (const timerId of activeAmbienceTimers.values()) {
    clearTimeout(timerId);
  }
  activeAmbienceTimers.clear();
}

function stopAmbienceEngine(fadeSeconds = 0.16) {
  clearAllAmbienceTimers();
  for (const entry of activeAmbienceLayers.values()) {
    stopAmbienceLayer(entry, fadeSeconds);
  }
  activeAmbienceLayers.clear();
  if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
    scheduleIdleAudioSuspend();
  }
}

function createAmbienceLayer(audioCtx, layerId, cfg) {
  if (!audioCtx || !ambienceGain) return null;
  const buf = getLoopNoiseBuffer(audioCtx);
  if (!buf) return null;

  const now = audioCtx.currentTime;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  if (cfg.playbackRate && cfg.playbackRate !== 1 && src.playbackRate) {
    src.playbackRate.setValueAtTime(cfg.playbackRate, now);
  }

  const disposables = [];
  const stopNodes = [src];
  let tail = src;

  if (cfg.preHighpass) {
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(cfg.preHighpass, now);
    hp.Q.setValueAtTime(0.6, now);
    tail.connect(hp);
    tail = hp;
    disposables.push(hp);
  }

  const mainFilter = audioCtx.createBiquadFilter();
  mainFilter.type = cfg.filterType || 'lowpass';
  mainFilter.frequency.setValueAtTime(Math.min(cfg.freq, LOWPASS_CUTOFF), now);
  mainFilter.Q.setValueAtTime(cfg.q ?? 0.8, now);
  tail.connect(mainFilter);
  tail = mainFilter;
  disposables.push(mainFilter);

  if (cfg.postLowpass) {
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(cfg.postLowpass, LOWPASS_CUTOFF), now);
    lp.Q.setValueAtTime(0.65, now);
    tail.connect(lp);
    tail = lp;
    disposables.push(lp);
  }

  const bedGain = audioCtx.createGain();
  bedGain.gain.setValueAtTime(0.0001, now);
  bedGain.gain.linearRampToValueAtTime(Math.max(0.0002, cfg.gain), now + AMBIENCE_FADE_SEC);
  tail.connect(bedGain);
  bedGain.connect(ambienceGain);
  disposables.push(bedGain);

  let lfoDepthNode = null;
  if (cfg.lfoRate > 0 && cfg.lfoDepth > 0) {
    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(cfg.lfoRate, now);
    lfoDepthNode = audioCtx.createGain();
    lfoDepthNode.gain.setValueAtTime(cfg.lfoDepth, now);
    lfo.connect(lfoDepthNode);
    lfoDepthNode.connect(bedGain.gain);
    lfo.start(now);
    stopNodes.push(lfo);
    disposables.push(lfoDepthNode);
  }

  src.start(now);

  return {
    id: layerId,
    ctx: audioCtx,
    src,
    mainFilter,
    bedGain,
    lfoDepthNode,
    stopNodes,
    disposables,
    currentFreq: cfg.freq,
    currentGain: cfg.gain,
    stopping: false,
    disposed: false,
    cleanupTimer: null,
  };
}

function updateAmbienceLayerParams(entry, cfg) {
  if (!entry || entry.stopping || !entry.ctx) return;
  try {
    const now = entry.ctx.currentTime;
    const safeFreq = Math.min(cfg.freq, LOWPASS_CUTOFF);
    if (entry.mainFilter && entry.mainFilter.frequency) {
      entry.mainFilter.frequency.cancelScheduledValues?.(now);
      if (typeof entry.mainFilter.frequency.setTargetAtTime === 'function') {
        entry.mainFilter.frequency.setTargetAtTime(safeFreq, now, 0.16);
      } else {
        entry.mainFilter.frequency.setValueAtTime(safeFreq, now);
      }
    }
    if (entry.mainFilter && entry.mainFilter.Q && Number.isFinite(cfg.q)) {
      entry.mainFilter.Q.cancelScheduledValues?.(now);
      if (typeof entry.mainFilter.Q.setTargetAtTime === 'function') {
        entry.mainFilter.Q.setTargetAtTime(cfg.q, now, 0.16);
      }
    }
    if (entry.bedGain && entry.bedGain.gain) {
      entry.bedGain.gain.cancelScheduledValues?.(now);
      if (typeof entry.bedGain.gain.setTargetAtTime === 'function') {
        entry.bedGain.gain.setTargetAtTime(cfg.gain, now, 0.18);
      } else {
        entry.bedGain.gain.setValueAtTime(cfg.gain, now);
      }
    }
    if (entry.lfoDepthNode && entry.lfoDepthNode.gain && Number.isFinite(cfg.lfoDepth)) {
      entry.lfoDepthNode.gain.cancelScheduledValues?.(now);
      if (typeof entry.lfoDepthNode.gain.setTargetAtTime === 'function') {
        entry.lfoDepthNode.gain.setTargetAtTime(cfg.lfoDepth, now, 0.18);
      }
    }
    entry.currentFreq = cfg.freq;
    entry.currentGain = cfg.gain;
  } catch {
    // Ignore smooth parameter update errors
  }
}

function playAmbienceNoiseTick(audioCtx, { delay = 0, duration = 0.022, bandFreq = 1900, bandQ = 2.2, peakGain = 0.065 }) {
  if (!audioCtx || !ambienceGain || activeAmbienceAccents >= MAX_AMBIENCE_ACCENT_VOICES) return;
  const buf = getNoiseBuffer(audioCtx);
  if (!buf) return;
  activeAmbienceAccents += 1;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    if (activeAmbienceAccents > 0) activeAmbienceAccents -= 1;
  };
  try {
    const now = audioCtx.currentTime + Math.max(0, delay);
    const attack = 0.004;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(bandFreq, LOWPASS_CUTOFF), now);
    bp.Q.setValueAtTime(bandQ, now);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + duration);
    src.connect(bp);
    bp.connect(env);
    env.connect(ambienceGain);
    src.start(now);
    src.stop(now + attack + duration + 0.015);
    src.onended = () => {
      release();
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    release();
  }
}

function playAmbienceToneAccent(audioCtx, {
  delay = 0,
  startFreq = 880,
  endFreq = null,
  attack = 0.01,
  decay = 0.14,
  peakGain = 0.055,
  harmonicGain = 0,
}) {
  if (!audioCtx || !ambienceGain || activeAmbienceAccents >= MAX_AMBIENCE_ACCENT_VOICES) return;
  activeAmbienceAccents += 1;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    if (activeAmbienceAccents > 0) activeAmbienceAccents -= 1;
  };
  try {
    const now = audioCtx.currentTime + Math.max(0, delay);
    const stopAt = now + attack + decay + 0.02;
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.min(startFreq, LOWPASS_CUTOFF), now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.min(endFreq, LOWPASS_CUTOFF), now + attack + decay * 0.72);
    }
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
    osc.connect(env);

    let harmOsc = null;
    let harmNode = null;
    if (harmonicGain > 0) {
      harmOsc = audioCtx.createOscillator();
      harmOsc.type = 'triangle';
      harmOsc.frequency.setValueAtTime(Math.min(startFreq * 2, LOWPASS_CUTOFF), now);
      harmNode = audioCtx.createGain();
      harmNode.gain.setValueAtTime(harmonicGain, now);
      harmOsc.connect(harmNode);
      harmNode.connect(env);
    }

    env.connect(ambienceGain);
    osc.start(now);
    osc.stop(stopAt);
    if (harmOsc) {
      harmOsc.start(now);
      harmOsc.stop(stopAt);
    }
    osc.onended = () => {
      release();
      try {
        osc.disconnect();
        if (harmOsc) harmOsc.disconnect();
        if (harmNode) harmNode.disconnect();
        env.disconnect();
      } catch {
        // Ignore
      }
    };
  } catch {
    release();
  }
}

function triggerAmbienceAccent(accentId) {
  if (!ctx || ctx.state !== 'running' || !isAmbienceKeepingContextAlive()) return;
  if (accentId === 'hearthCrackle' || accentId === 'firepitCrackle') {
    const baseFreq = 1550 + Math.random() * 880;
    const gain = 0.042 + Math.random() * 0.038;
    playAmbienceNoiseTick(ctx, { duration: 0.018 + Math.random() * 0.01, bandFreq: baseFreq, bandQ: 2.3, peakGain: gain });
    if (Math.random() < 0.36) {
      playAmbienceNoiseTick(ctx, {
        delay: 0.045 + Math.random() * 0.05,
        duration: 0.015,
        bandFreq: baseFreq * 1.18,
        bandQ: 2.5,
        peakGain: gain * 0.72,
      });
    }
  } else if (accentId === 'pondDrop') {
    const f0 = 430 + Math.random() * 140;
    playAmbienceToneAccent(ctx, {
      startFreq: f0,
      endFreq: f0 * 1.65,
      attack: 0.008,
      decay: 0.11,
      peakGain: 0.042,
    });
  } else if (accentId === 'birdsong') {
    const count = 2 + (Math.random() < 0.45 ? 1 : 0);
    const root = 1620 + Math.random() * 520;
    for (let i = 0; i < count; i += 1) {
      const fStart = root * (1 + i * 0.09);
      const fEnd = fStart * (i % 2 === 0 ? 1.22 : 0.88);
      playAmbienceToneAccent(ctx, {
        delay: i * 0.105,
        startFreq: fStart,
        endFreq: fEnd,
        attack: 0.012,
        decay: 0.075,
        peakGain: 0.048,
      });
    }
  } else if (accentId === 'crickets') {
    const pulses = 3 + (Math.random() < 0.5 ? 1 : 0);
    const chirpHz = 3160 + Math.random() * 190;
    for (let i = 0; i < pulses; i += 1) {
      playAmbienceToneAccent(ctx, {
        delay: i * 0.044,
        startFreq: chirpHz,
        endFreq: chirpHz * 0.985,
        attack: 0.008,
        decay: 0.026,
        peakGain: 0.036,
      });
    }
  } else if (accentId === 'windChime') {
    const chimeNotes = [1046.5, 1174.66, 1318.5, 1567.98, 1760.0];
    const n1 = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
    playAmbienceToneAccent(ctx, {
      startFreq: n1,
      attack: 0.012,
      decay: 0.95,
      peakGain: 0.054,
      harmonicGain: 0.09,
    });
    if (Math.random() < 0.55) {
      const n2 = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
      playAmbienceToneAccent(ctx, {
        delay: 0.18 + Math.random() * 0.16,
        startFreq: n2,
        attack: 0.012,
        decay: 1.05,
        peakGain: 0.046,
        harmonicGain: 0.08,
      });
    }
  }
}

function scheduleAmbienceAccentLoop(accentId, rangeCfg) {
  if (activeAmbienceTimers.has(accentId)) return;
  const step = () => {
    activeAmbienceTimers.delete(accentId);
    const desired = computeDesiredAmbience(ambienceSpec);
    const nextCfg = desired.accents[accentId];
    if (!nextCfg || !isAmbienceKeepingContextAlive() || !ctx || ctx.state !== 'running') {
      return;
    }
    triggerAmbienceAccent(accentId);
    const span = Math.max(200, nextCfg.maxMs - nextCfg.minMs);
    const waitMs = Math.round(nextCfg.minMs + Math.random() * span);
    const id = setTimeout(step, waitMs);
    activeAmbienceTimers.set(accentId, id);
  };
  const initSpan = Math.max(200, rangeCfg.maxMs - rangeCfg.minMs);
  const firstWait = Math.round(rangeCfg.minMs * 0.6 + Math.random() * initSpan * 0.6);
  const timerId = setTimeout(step, firstWait);
  activeAmbienceTimers.set(accentId, timerId);
}

function syncAmbienceEngine() {
  try {
    const desired = computeDesiredAmbience(ambienceSpec);
    const shouldRun =
      !muted &&
      !mediaDuckActive &&
      !isDocumentHidden() &&
      ambienceVolume > AMBIENCE_MIN_ACTIVE_VOLUME &&
      desired.hasAny;

    if (!shouldRun) {
      stopAmbienceEngine(ambienceVolume <= AMBIENCE_MIN_ACTIVE_VOLUME ? 0 : 0.18);
      return;
    }

    const audioCtx = ensureContext();
    if (!audioCtx || !ambienceGain) return;

    const now = audioCtx.currentTime;
    ambienceGain.gain.cancelScheduledValues?.(now);
    if (typeof ambienceGain.gain.setTargetAtTime === 'function') {
      ambienceGain.gain.setTargetAtTime(getEffectiveAmbienceGain(), now, 0.06);
    } else {
      ambienceGain.gain.setValueAtTime(getEffectiveAmbienceGain(), now);
    }

    if (audioCtx.state !== 'running') {
      return;
    }

    cancelIdleAudioSuspend();

    for (const [layerId, entry] of activeAmbienceLayers.entries()) {
      if (!desired.layers[layerId]) {
        stopAmbienceLayer(entry, AMBIENCE_FADE_SEC);
        activeAmbienceLayers.delete(layerId);
      }
    }

    for (const [layerId, cfg] of Object.entries(desired.layers)) {
      const existing = activeAmbienceLayers.get(layerId);
      if (existing && !existing.stopping && existing.ctx === audioCtx) {
        updateAmbienceLayerParams(existing, cfg);
      } else {
        if (existing) {
          stopAmbienceLayer(existing, 0.08);
          activeAmbienceLayers.delete(layerId);
        }
        const created = createAmbienceLayer(audioCtx, layerId, cfg);
        if (created) {
          activeAmbienceLayers.set(layerId, created);
        }
      }
    }

    for (const [accentId, timerId] of activeAmbienceTimers.entries()) {
      if (!desired.accents[accentId]) {
        clearTimeout(timerId);
        activeAmbienceTimers.delete(accentId);
      }
    }
    for (const [accentId, rangeCfg] of Object.entries(desired.accents)) {
      if (!activeAmbienceTimers.has(accentId)) {
        scheduleAmbienceAccentLoop(accentId, rangeCfg);
      }
    }
  } catch {
    // Ignore ambience sync errors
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
      jukeboxMasterGain.gain.setTargetAtTime(getEffectiveMusicGain(), now, 0.03);
    }
    if (ambienceGain && ctx) {
      const now = ctx.currentTime;
      ambienceGain.gain.cancelScheduledValues(now);
      ambienceGain.gain.setTargetAtTime(getEffectiveAmbienceGain(), now, 0.04);
    }
  } catch {
    // Ignore audio errors
  }

  try {
    if (muted) {
      clearTestChimeTimer();
      stopCurrentTrackInstance(0.18);
      stopAmbienceEngine(0.16);
    } else {
      if (activeJukeboxTrack !== 'track_none' && !mediaDuckActive && !isDocumentHidden()) {
        const audioCtx = ensureContext();
        if (audioCtx && audioCtx.state === 'running') {
          startTrackInstance(activeJukeboxTrack);
        }
      }
      syncAmbienceEngine();
    }
  } catch {
    // Ignore jukebox mute sync errors
  }

  try {
    const storage = getStorage();
    if (storage) {
      storage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
    }
  } catch {
    // Ignore storage errors
  }
}

function hashString(str) {
  const s = String(str || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ==========================================================================
   Public Cozy Sound & Procedural Jukebox API
   ========================================================================== */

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
        jukeboxMasterGain.gain.cancelScheduledValues(now);
        jukeboxMasterGain.gain.setTargetAtTime(getEffectiveMusicGain(), now, 0.03);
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
        jukeboxMasterGain.gain.cancelScheduledValues(now);
        jukeboxMasterGain.gain.setTargetAtTime(getEffectiveMusicGain(), now, 0.08);
      }
      if (ambienceGain && ctx) {
        const now = ctx.currentTime;
        ambienceGain.gain.cancelScheduledValues(now);
        ambienceGain.gain.setTargetAtTime(getEffectiveAmbienceGain(), now, 0.08);
      }
    } catch {
      // Safe no-op
    }
    return voiceDuckActive;
  },

  setMediaDucking(active) {
    try {
      const next = Boolean(active);
      mediaDuckActive = next;
      if (jukeboxMasterGain && ctx) {
        const now = ctx.currentTime;
        jukeboxMasterGain.gain.cancelScheduledValues(now);
        jukeboxMasterGain.gain.setTargetAtTime(
          getEffectiveMusicGain(),
          now,
          mediaDuckActive ? 0.12 : 0.18
        );
      }
      if (ambienceGain && ctx) {
        const now = ctx.currentTime;
        ambienceGain.gain.cancelScheduledValues(now);
        ambienceGain.gain.setTargetAtTime(
          getEffectiveAmbienceGain(),
          now,
          mediaDuckActive ? 0.12 : 0.18
        );
      }
      if (mediaDuckActive) {
        stopAmbienceEngine(0.16);
        if (currentTrackInstance && !currentTrackInstance.stopped) {
          if (currentTrackInstance.schedulerId !== null) {
            clearInterval(currentTrackInstance.schedulerId);
            currentTrackInstance.schedulerId = null;
          }
          stopCurrentTrackInstance(0.18);
        } else if (activeSfxVoices === 0) {
          scheduleIdleAudioSuspend();
        }
      } else {
        if (activeJukeboxTrack !== 'track_none' && !muted && !isDocumentHidden()) {
          cancelIdleAudioSuspend();
          const audioCtx = ensureContext();
          if (audioCtx && audioCtx.state === 'running') {
            startTrackInstance(activeJukeboxTrack);
          }
        }
        syncAmbienceEngine();
      }
    } catch {
      // Safe no-op
    }
    return mediaDuckActive;
  },

  isMediaDucked() {
    return mediaDuckActive;
  },

  setAudioSessionForVoice(active) {
    voiceSessionActive = Boolean(active);
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        if (voiceSessionActive) {
          try {
            if (lastAppliedAudioSessionType !== 'play-and-record') {
              navigator.audioSession.type = 'play-and-record';
              lastAppliedAudioSessionType = 'play-and-record';
            }
          } catch {
            navigator.audioSession.type = 'auto';
            lastAppliedAudioSessionType = 'auto';
          }
        } else if (lastAppliedAudioSessionType !== 'playback') {
          // Reset cleanly out of play-and-record so iOS restores full stereo speaker output
          navigator.audioSession.type = 'playback';
          lastAppliedAudioSessionType = 'playback';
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

  setAmbienceVolume(v) {
    try {
      ambienceVolume = clampVolume(v, ambienceVolume);
      const storage = getStorage();
      if (storage) {
        storage.setItem(AMBIENCE_VOL_STORAGE_KEY, String(ambienceVolume));
      }
      if (ambienceGain && ctx) {
        const now = ctx.currentTime;
        ambienceGain.gain.cancelScheduledValues?.(now);
        if (typeof ambienceGain.gain.setTargetAtTime === 'function') {
          ambienceGain.gain.setTargetAtTime(getEffectiveAmbienceGain(), now, 0.03);
        } else {
          ambienceGain.gain.setValueAtTime(getEffectiveAmbienceGain(), now);
        }
      }
      if (ambienceVolume <= AMBIENCE_MIN_ACTIVE_VOLUME) {
        stopAmbienceEngine(0);
      } else {
        syncAmbienceEngine();
      }
    } catch {
      // Safe no-op
    }
    return ambienceVolume;
  },

  getAmbienceVolume() {
    return ambienceVolume;
  },

  setRoomAmbience(opts = {}) {
    try {
      const safe = opts && typeof opts === 'object' ? opts : {};
      const nextRoomId =
        safe.roomId !== undefined ? String(safe.roomId || '').trim().toLowerCase() : ambienceSpec.roomId;
      const roomChanged = nextRoomId !== ambienceSpec.roomId;
      ambienceSpec = {
        roomId: nextRoomId,
        lighting:
          safe.lighting !== undefined
            ? String(safe.lighting || 'day').trim().toLowerCase()
            : ambienceSpec.lighting,
        weather:
          safe.weather !== undefined
            ? String(safe.weather || 'clear').trim().toLowerCase()
            : ambienceSpec.weather,
        skyId:
          safe.skyId !== undefined
            ? String(safe.skyId || '').trim().toLowerCase()
            : roomChanged || safe.weather !== undefined
              ? ''
              : ambienceSpec.skyId,
        roomFx:
          safe.roomFx !== undefined
            ? safe.roomFx && typeof safe.roomFx === 'object'
              ? { ...safe.roomFx }
              : {}
            : roomChanged
              ? {}
              : { ...ambienceSpec.roomFx },
      };
      syncAmbienceEngine();
    } catch {
      // Safe no-op
    }
    return { ...ambienceSpec, roomFx: { ...ambienceSpec.roomFx } };
  },

  getRoomAmbience() {
    return { ...ambienceSpec, roomFx: { ...ambienceSpec.roomFx } };
  },

  // Procedural Cozy Jukebox controls
  setJukeboxTrack(trackId) {
    try {
      const normalized = normalizeTrackId(trackId);
      activeJukeboxTrack = normalized;

      if (normalized === 'track_none') {
        stopCurrentTrackInstance(JUKEBOX_CROSSFADE);
        return activeJukeboxTrack;
      }

      if (muted || mediaDuckActive || isDocumentHidden()) {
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
      if (muted && activeJukeboxTrack === 'track_none' && !ambienceSpec.roomId) {
        return ctx ? ctx.state : 'suspended';
      }
      enablePlaybackAudioSession();
      const audioCtx = ensureContext();
      if (audioCtx) {
        primeIosAudioHardware(audioCtx);
        if (audioCtx.state === 'running') {
          syncJukeboxAfterUnlock();
          syncAmbienceEngine();
          if (!isJukeboxKeepingContextAlive() && !isAmbienceKeepingContextAlive() && activeSfxVoices === 0) {
            scheduleIdleAudioSuspend();
          }
        }
      }
      return audioCtx ? audioCtx.state : 'uninitialized';
    } catch {
      return 'error';
    }
  },

  playSoundCue(cue, ...args) {
    try {
      const key = String(cue || '').trim();
      switch (key) {
        case 'doorBell':
        case 'playDoorBell':
        case 'door_bell':
          return sound.playDoorBell(...args);
        case 'fabricRustle':
        case 'playFabricRustle':
        case 'fabric_rustle':
        case 'blanket':
          return sound.playFabricRustle(...args);
        case 'crunch':
        case 'playCrunch':
        case 'popcorn':
          return sound.playCrunch(...args);
        case 'brushStroke':
        case 'playBrushStroke':
        case 'brush_stroke':
        case 'brush':
          return sound.playBrushStroke(...args);
        default:
          if (PLAYABLE_SFX_METHODS.has(key) && typeof sound[key] === 'function') {
            return sound[key](...args);
          }
          return sound.play(key, ...args);
      }
    } catch {
      return undefined;
    }
  },

  play(name, ...args) {
    try {
      if (typeof name === 'string' && PLAYABLE_SFX_METHODS.has(name)) {
        const fn = sound[name];
        if (typeof fn === 'function') {
          return fn.apply(sound, args);
        }
      }
      return sound.pop();
    } catch {
      return undefined;
    }
  },

  testChime() {
    try {
      sound.unlock();
      if (muted || isDocumentHidden()) return false;
      clearTestChimeTimer();
      sound.chime(4);
      testChimeTimer = setTimeout(() => {
        testChimeTimer = null;
        try {
          if (!muted && !isDocumentHidden()) sound.chime(6);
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
    const rainEntry = activeAmbienceLayers.get('rain');
    return {
      state: ctx ? ctx.state : 'uninitialized',
      muted,
      sfxVolume,
      musicVolume,
      ambienceVolume,
      voiceDuckActive,
      mediaDuckActive,
      activeJukeboxTrack,
      isTrackRunning: Boolean(currentTrackInstance && !currentTrackInstance.stopped),
      trackLiveVoices: currentTrackInstance ? currentTrackInstance.liveVoices : 0,
      activeSfxVoices,
      ambienceRoomId: ambienceSpec.roomId,
      isAmbienceRunning: activeAmbienceLayers.size > 0 || activeAmbienceTimers.size > 0,
      ambienceLayers: Array.from(activeAmbienceLayers.keys()),
      ambienceTimers: Array.from(activeAmbienceTimers.keys()),
      rainCutoffHz: rainEntry ? rainEntry.currentFreq : null,
      masterGain: masterGain ? Number(masterGain.gain.value.toFixed(4)) : null,
      jukeboxMasterGain: jukeboxMasterGain ? Number(jukeboxMasterGain.gain.value.toFixed(4)) : null,
      ambienceGain: ambienceGain ? Number(ambienceGain.gain.value.toFixed(4)) : null,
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
        endFreq: 659.25,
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
        endFreq: 783.99,
        glideTime: 0.02,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.12,
        startDelay: 0.055,
        attack: SMOOTH_ATTACK,
        decay: 0.21,
        peakGain: 0.3,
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

      playSoftVoice({
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.16,
        attack: SMOOTH_ATTACK,
        decay: 0.44,
        peakGain: 0.3,
        localCutoff: 3600,
      });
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
        freq: 392.0,
        endFreq: 783.99,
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
        freq: 523.25,
        endFreq: 1046.5,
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

  // Sweet sleepy Calico kitten mew
  mew() {
    try {
      playArcVoice({
        startFreq: 590,
        midFreq: 810,
        endFreq: 530,
        riseTime: 0.065,
        fallTime: 0.15,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.12,
        attack: 0.018,
        decay: 0.24,
        peakGain: 0.19,
        localCutoff: 2400,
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
        attack: 0.01,
        decay: 0.11,
        peakGain: 0.2,
        localCutoff: 1320,
      });
      playFilteredNoise({
        startDelay: 0.008,
        duration: 0.048,
        attack: 0.01,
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
        attack: 0.01,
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
    fireHaptic('light');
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

  // Distinct cozy voices for all 10 watercolor pets (cat, corgi, bunny, duck, capy, shiba, redpanda, otter, fox, seal)
  petSound(cue = 'cat') {
    fireHaptic('soft');
    try {
      const key = String(cue || 'cat').toLowerCase().replace(/^pet_/, '');

      if (key === 'cat' || key === 'purr' || key === 'miso') {
        playArcVoice({
          startFreq: 540,
          midFreq: 735,
          endFreq: 615,
          riseTime: 0.055,
          fallTime: 0.11,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.1,
          attack: 0.015,
          decay: 0.19,
          peakGain: 0.16,
          localCutoff: 2300,
        });
        playPurrBreath({ startDelay: 0.12, duration: 0.34, baseFreq: 112, peakGain: 0.15 });
        return;
      }

      if (key === 'corgi' || key === 'bark' || key === 'brioche') {
        sound.bark();
        return;
      }

      if (key === 'duck' || key === 'quack' || key === 'pudding') {
        sound.quack();
        return;
      }

      if (key === 'bunny' || key === 'boop' || key === 'mochi') {
        // Velvet bunny double-sniff + soft hop boop
        playFilteredNoise({ startDelay: 0, duration: 0.03, attack: 0.008, peakGain: 0.05, bandFreq: 1750, bandQ: 1.6 });
        playFilteredNoise({ startDelay: 0.055, duration: 0.03, attack: 0.008, peakGain: 0.055, bandFreq: 1920, bandQ: 1.6 });
        playArcVoice({
          startFreq: 380,
          midFreq: 690,
          endFreq: 540,
          riseTime: 0.04,
          fallTime: 0.085,
          type: 'sine',
          harmonicGain: 0.12,
          startDelay: 0.11,
          attack: 0.009,
          decay: 0.15,
          peakGain: 0.21,
          localCutoff: 1850,
        });
        return;
      }

      if (key === 'capy' || key === 'capybara' || key === 'yuzu') {
        // Zen low warm capybara hum-chuff + hot-spring water droplet plink
        playPurrBreath({ startDelay: 0, duration: 0.32, baseFreq: 86, peakGain: 0.16, lfoRate: 15.5 });
        playSoftVoice({
          freq: 330,
          endFreq: 587.33,
          glideTime: 0.065,
          type: 'sine',
          harmonicGain: 0.06,
          startDelay: 0.19,
          attack: 0.009,
          decay: 0.15,
          peakGain: 0.15,
          localCutoff: 1750,
        });
        return;
      }

      if (key === 'shiba' || key === 'kibo') {
        // Smiling Shiba melodic "roo-yip!"
        playArcVoice({
          startFreq: 320,
          midFreq: 575,
          endFreq: 465,
          riseTime: 0.075,
          fallTime: 0.09,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 1.5,
          harmonicGain: 0.15,
          startDelay: 0,
          attack: 0.012,
          decay: 0.18,
          peakGain: 0.19,
          localCutoff: 1650,
        });
        playArcVoice({
          startFreq: 420,
          midFreq: 685,
          endFreq: 390,
          riseTime: 0.026,
          fallTime: 0.06,
          type: 'triangle',
          harmonicGain: 0.12,
          startDelay: 0.19,
          attack: 0.009,
          decay: 0.1,
          peakGain: 0.18,
          localCutoff: 1780,
        });
        return;
      }

      if (key === 'redpanda' || key === 'maple') {
        // Red Panda flute-like happy twittering chirp trio
        const chirps = [740, 880, 988];
        chirps.forEach((f, i) => {
          playArcVoice({
            startFreq: f,
            midFreq: f * 1.24,
            endFreq: f * 1.06,
            riseTime: 0.024,
            fallTime: 0.04,
            type: 'sine',
            harmonicType: 'triangle',
            harmonicRatio: 2,
            harmonicGain: 0.1,
            startDelay: i * 0.068,
            attack: 0.008,
            decay: 0.085,
            peakGain: 0.17,
            localCutoff: 2900,
          });
        });
        return;
      }

      if (key === 'otter' || key === 'pebble') {
        // Sea Otter bubbly squeak + lucky pastel shell clink
        playArcVoice({
          startFreq: 760,
          midFreq: 1120,
          endFreq: 860,
          riseTime: 0.036,
          fallTime: 0.065,
          type: 'sine',
          harmonicGain: 0.1,
          startDelay: 0,
          attack: 0.009,
          decay: 0.12,
          peakGain: 0.18,
          localCutoff: 2800,
        });
        playSoftVoice({
          freq: 1318.5,
          endFreq: 1174.66,
          glideTime: 0.025,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 2,
          harmonicGain: 0.14,
          startDelay: 0.13,
          attack: 0.008,
          decay: 0.18,
          peakGain: 0.18,
          localCutoff: 3400,
        });
        return;
      }

      if (key === 'fox' || key === 'pip') {
        // Fennec Fox velvety excited double chatter-yip
        playArcVoice({
          startFreq: 560,
          midFreq: 910,
          endFreq: 660,
          riseTime: 0.025,
          fallTime: 0.048,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 1.5,
          harmonicGain: 0.13,
          startDelay: 0,
          attack: 0.008,
          decay: 0.085,
          peakGain: 0.18,
          localCutoff: 2200,
        });
        playArcVoice({
          startFreq: 640,
          midFreq: 1020,
          endFreq: 740,
          riseTime: 0.024,
          fallTime: 0.05,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 1.5,
          harmonicGain: 0.12,
          startDelay: 0.095,
          attack: 0.008,
          decay: 0.095,
          peakGain: 0.19,
          localCutoff: 2350,
        });
        return;
      }

      if (key === 'seal' || key === 'boba') {
        // Plump Harp Seal musical "ba-woof" coo + gentle belly pat
        playArcVoice({
          startFreq: 245,
          midFreq: 395,
          endFreq: 275,
          riseTime: 0.06,
          fallTime: 0.12,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 1.5,
          harmonicGain: 0.14,
          startDelay: 0,
          attack: 0.015,
          decay: 0.22,
          peakGain: 0.22,
          localCutoff: 1280,
        });
        playSoftVoice({
          freq: 195,
          endFreq: 128,
          glideTime: 0.032,
          type: 'triangle',
          harmonicGain: 0,
          startDelay: 0.19,
          attack: 0.008,
          decay: 0.065,
          peakGain: 0.15,
          localCutoff: 780,
        });
        return;
      }

      if (key === 'mew') {
        sound.mew();
        return;
      }
      if (key === 'chime') {
        sound.chime(4);
        return;
      }
      sound.boop();
    } catch {
      // Safe no-op
    }
  },

  // Warm harmonized couple-bliss sparkle chime + contented purr
  doublePet() {
    fireHaptic('celebrate');
    try {
      playPurrBreath({ startDelay: 0.02, duration: 0.42, baseFreq: 110, peakGain: 0.15 });
      const duetPairs = [
        [523.25, 659.25],  // C5 + E5
        [659.25, 783.99],  // E5 + G5
        [783.99, 987.77],  // G5 + B5
        [1046.5, 1318.5],  // C6 + E6
      ];
      duetPairs.forEach((pair, idx) => {
        const delay = idx * 0.075;
        playSoftVoice({
          freq: pair[0],
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.12,
          startDelay: delay,
          attack: SMOOTH_ATTACK,
          decay: 0.58,
          peakGain: 0.19,
          localCutoff: 3500,
        });
        playSoftVoice({
          freq: pair[1],
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 1.5,
          harmonicGain: 0.1,
          startDelay: delay + 0.018,
          attack: SMOOTH_ATTACK,
          decay: 0.64,
          peakGain: 0.17,
          localCutoff: 3600,
        });
      });
    } catch {
      // Safe no-op
    }
  },

  // Playful comedic boing / squeak / bloop varied by faceId
  funnyFace(faceId = '') {
    fireHaptic('tap');
    try {
      const id = String(faceId || '').toLowerCase();

      if (id.includes('shock')) {
        // Dramatic gasp + comic spring octave jump
        playFilteredNoise({ startDelay: 0, duration: 0.11, attack: 0.02, peakGain: 0.07, bandFreq: 1450, bandQ: 1.7 });
        playArcVoice({
          startFreq: 260,
          midFreq: 780,
          endFreq: 587.33,
          riseTime: 0.055,
          fallTime: 0.09,
          type: 'triangle',
          harmonicGain: 0.14,
          startDelay: 0.02,
          attack: 0.009,
          decay: 0.22,
          peakGain: 0.22,
          localCutoff: 2400,
        });
        return;
      }

      if (id.includes('gremlin') || id.includes('smug')) {
        // Mischievous two-step gremlin chuckle
        [0, 0.085].forEach((d, i) => {
          playArcVoice({
            startFreq: 310 + i * 55,
            midFreq: 490 + i * 75,
            endFreq: 380 + i * 45,
            riseTime: 0.028,
            fallTime: 0.05,
            type: 'triangle',
            harmonicRatio: 1.5,
            harmonicGain: 0.15,
            startDelay: d,
            attack: 0.008,
            decay: 0.11,
            peakGain: 0.2,
            localCutoff: 1950,
          });
        });
        return;
      }

      if (id.includes('blep') || id.includes('cat')) {
        // Rubbery tongue-blep pop + cheeky cat chirp
        playArcVoice({
          startFreq: 340,
          midFreq: 680,
          endFreq: 490,
          riseTime: 0.032,
          fallTime: 0.065,
          type: 'sine',
          harmonicGain: 0.15,
          startDelay: 0,
          attack: 0.008,
          decay: 0.13,
          peakGain: 0.22,
          localCutoff: 2300,
        });
        playSoftVoice({
          freq: 740,
          endFreq: 987.77,
          glideTime: 0.055,
          type: 'sine',
          harmonicGain: 0.1,
          startDelay: 0.075,
          attack: 0.009,
          decay: 0.16,
          peakGain: 0.18,
          localCutoff: 2900,
        });
        return;
      }

      if (id.includes('sleepy') || id.includes('drool')) {
        // Drowsy descending snooze sigh + tiny bubble pop
        playSoftVoice({
          freq: 523.25,
          endFreq: 293.66,
          glideTime: 0.22,
          type: 'sine',
          harmonicGain: 0.08,
          startDelay: 0,
          attack: 0.02,
          decay: 0.26,
          peakGain: 0.17,
          localCutoff: 1350,
        });
        playSoftVoice({
          freq: 480,
          endFreq: 760,
          glideTime: 0.03,
          type: 'sine',
          harmonicGain: 0,
          startDelay: 0.22,
          attack: 0.008,
          decay: 0.08,
          peakGain: 0.14,
          localCutoff: 2100,
        });
        return;
      }

      if (id.includes('grumpy') || id.includes('pout')) {
        // Cute pouty muted low marimba bloop
        playArcVoice({
          startFreq: 330,
          midFreq: 250,
          endFreq: 185,
          riseTime: 0.035,
          fallTime: 0.09,
          type: 'triangle',
          harmonicGain: 0.12,
          attack: 0.01,
          decay: 0.17,
          peakGain: 0.21,
          localCutoff: 1180,
        });
        return;
      }

      if (id.includes('shades') || id.includes('cool') || id.includes('sun')) {
        // Crisp finger-snap click + sparkling wink ping
        playSoftVoice({
          freq: 620,
          endFreq: 260,
          glideTime: 0.022,
          type: 'triangle',
          harmonicGain: 0.1,
          attack: 0.008,
          decay: 0.045,
          peakGain: 0.2,
          localCutoff: 2200,
        });
        playSoftVoice({
          freq: 1318.5,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.14,
          startDelay: 0.065,
          attack: 0.008,
          decay: 0.36,
          peakGain: 0.22,
          localCutoff: 3600,
        });
        return;
      }

      if (
        id.includes('shy') ||
        id.includes('uwu') ||
        id.includes('kiss') ||
        id.includes('heart') ||
        id.includes('sparkle') ||
        id.includes('star')
      ) {
        // Bubbly kawaii flutter chime
        const notes = [659.25, 880.0, 1174.66];
        notes.forEach((f, idx) => {
          playSoftVoice({
            freq: f,
            type: 'sine',
            harmonicGain: 0.12,
            startDelay: idx * 0.048,
            attack: 0.008,
            decay: 0.28,
            peakGain: 0.19,
            localCutoff: 3400,
          });
        });
        return;
      }

      // Deterministic playful boing-bloop varied by faceId hash
      const h = hashString(id);
      const base = 280 + (h % 5) * 48;
      playArcVoice({
        startFreq: base,
        midFreq: base * 1.85,
        endFreq: base * 1.32,
        riseTime: 0.042,
        fallTime: 0.095,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.13,
        attack: 0.009,
        decay: 0.19,
        peakGain: 0.21,
        localCutoff: 2100,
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
      playSoftVoice({
        freq: 1046.5,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.1,
        startDelay: 0.49,
        attack: 0.01,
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
      const firstFreq = isPartner ? 659.25 : 523.25;
      const secondFreq = isPartner ? 880.0 : 783.99;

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

  // Tactile wooden dice tumble + cheerful landing chime
  dice() {
    fireHaptic('tap');
    try {
      [0, 0.055, 0.115].forEach((d, idx) => {
        playSoftVoice({
          freq: 460 + idx * 65,
          endFreq: 215 + idx * 35,
          glideTime: 0.024,
          type: 'triangle',
          harmonicGain: 0.12,
          startDelay: d,
          attack: SMOOTH_ATTACK,
          decay: 0.042,
          peakGain: 0.18,
          localCutoff: 2100,
        });
      });
      playSoftVoice({
        freq: 783.99,
        type: 'sine',
        harmonicGain: 0.12,
        startDelay: 0.175,
        attack: SMOOTH_ATTACK,
        decay: 0.34,
        peakGain: 0.2,
        localCutoff: 3400,
      });
      return true;
    } catch {
      return false;
    }
  },

  // Bubbly water plop + shimmering droplet sparkle for Lantern Fish & Creek Hop
  splash() {
    fireHaptic('light');
    try {
      // Primary water cavity bubble plop (pitch swoops upward cleanly)
      playSoftVoice({
        freq: 225,
        endFreq: 575,
        glideTime: 0.072,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.08,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.13,
        peakGain: 0.22,
        localCutoff: 2100,
      });
      // Soft water spray splash
      playFilteredNoise({
        startDelay: 0.012,
        duration: 0.17,
        attack: 0.014,
        peakGain: 0.1,
        bandFreq: 1120,
        bandQ: 0.95,
        playbackRate: 1.18,
      });
      // Secondary bright water droplet sparkle
      playSoftVoice({
        freq: 480,
        endFreq: 960,
        glideTime: 0.052,
        type: 'sine',
        harmonicGain: 0.1,
        startDelay: 0.072,
        attack: SMOOTH_ATTACK,
        decay: 0.14,
        peakGain: 0.15,
        localCutoff: 2900,
      });
    } catch {
      // Safe no-op
    }
  },

  // Crisp filtered golden butter/toast skillet sizzle burst
  sizzle() {
    fireHaptic('soft');
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.22,
        attack: 0.016,
        peakGain: 0.115,
        bandFreq: 2150,
        bandQ: 0.85,
        playbackRate: 1.32,
      });
      playFilteredNoise({
        startDelay: 0.065,
        duration: 0.2,
        attack: 0.018,
        peakGain: 0.085,
        bandFreq: 2680,
        bandQ: 1.05,
        playbackRate: 1.45,
      });
      // Tiny golden pan butter-pop pip
      playSoftVoice({
        freq: 690,
        endFreq: 920,
        glideTime: 0.032,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.035,
        attack: SMOOTH_ATTACK,
        decay: 0.055,
        peakGain: 0.075,
        localCutoff: 2600,
      });
    } catch {
      // Safe no-op
    }
  },

  // Gentle pitched liquid pour droplet (rises smoothly if optional 0..1 fill ratio is passed)
  pourTick(progress = null) {
    try {
      const hasRatio = progress !== null && Number.isFinite(Number(progress));
      const ratio = hasRatio ? Math.max(0, Math.min(1, Number(progress))) : Math.random() * 0.45;
      const jitter = 0.96 + Math.random() * 0.08;
      const startHz = (355 + ratio * 170) * jitter;
      const endHz = startHz * 1.46;

      playSoftVoice({
        freq: startHz,
        endFreq: endHz,
        glideTime: 0.044,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.07,
        attack: SMOOTH_ATTACK,
        decay: 0.068,
        peakGain: 0.135,
        localCutoff: 2100,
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

  // Ascending pentatonic / major-9th chime climbing cleanly with combo step (1..14+)
  comboStep(step = 1) {
    fireHaptic('light');
    try {
      const raw = Number.isFinite(Number(step)) ? Math.max(1, Math.floor(Number(step))) : 1;
      const idx = Math.min(COMBO_LADDER_NOTES.length - 1, raw - 1);
      const freq = COMBO_LADDER_NOTES[idx];

      playSoftVoice({
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.15,
        attack: SMOOTH_ATTACK,
        decay: 0.34,
        peakGain: 0.24,
        localCutoff: 3600,
      });

      // Harmonic fifth bloom kicks in from 4x combo upward for rising excitement
      if (raw >= 4) {
        playSoftVoice({
          freq: Math.min(2637.0, freq * 1.498),
          type: 'sine',
          harmonicGain: raw >= 8 ? 0.12 : 0.06,
          startDelay: 0.028,
          attack: SMOOTH_ATTACK,
          decay: 0.28,
          peakGain: raw >= 8 ? 0.15 : 0.11,
          localCutoff: 3750,
        });
      }
    } catch {
      // Safe no-op
    }
  },

  // Alias for comboStep
  comboTick(step = 1) {
    sound.comboStep(step);
  },

  // Exciting bright cozy brassy-chime arpeggio fanfare when entering Fever Glow
  feverStart() {
    fireHaptic('fever');
    try {
      const fanfare = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      fanfare.forEach((freq, i) => {
        playSoftVoice({
          freq,
          type: 'triangle',
          harmonicType: 'sine',
          harmonicRatio: 2,
          harmonicGain: 0.18,
          startDelay: i * 0.042,
          attack: SMOOTH_ATTACK,
          decay: 0.48,
          peakGain: 0.21,
          localCutoff: 3700,
        });
      });

      // Warm golden Cmaj9 sustain chord bloom
      const bloom = [523.25, 659.25, 987.77, 1174.66];
      bloom.forEach((freq) => {
        playSoftVoice({
          freq,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 1.5,
          harmonicGain: 0.1,
          startDelay: 0.25,
          attack: 0.016,
          decay: 0.76,
          peakGain: 0.14,
          localCutoff: 3500,
        });
      });
    } catch {
      // Safe no-op
    }
  },

  // Crisp crystalline bell + warm harmonic fifth for bulls-eye / sweet-spot hits
  perfectHit() {
    fireHaptic('medium');
    try {
      // Crystalline C6 strike
      playSoftVoice({
        freq: 1046.5,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.19,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.52,
        peakGain: 0.26,
        localCutoff: 3750,
      });
      // Sparkling harmonic fifth G6
      playSoftVoice({
        freq: 1567.98,
        type: 'sine',
        harmonicGain: 0.08,
        startDelay: 0.024,
        attack: SMOOTH_ATTACK,
        decay: 0.46,
        peakGain: 0.17,
        localCutoff: 3800,
      });
      // Warm resonant C5 body anchor
      playSoftVoice({
        freq: 523.25,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.24,
        peakGain: 0.1,
        localCutoff: 1800,
      });
    } catch {
      // Safe no-op
    }
  },

  // Alias for perfectHit
  perfectChime() {
    sound.perfectHit();
  },

  // Gentle comedic low woodblock / muted marimba double-thud (never harsh)
  missBuzz() {
    fireHaptic('warn');
    try {
      playSoftVoice({
        freq: 220,
        endFreq: 152,
        glideTime: 0.048,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 0.5,
        harmonicGain: 0.2,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.1,
        peakGain: 0.22,
        localCutoff: 960,
      });
      playSoftVoice({
        freq: 172,
        endFreq: 118,
        glideTime: 0.055,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 0.5,
        harmonicGain: 0.22,
        startDelay: 0.068,
        attack: SMOOTH_ATTACK,
        decay: 0.13,
        peakGain: 0.2,
        localCutoff: 840,
      });
    } catch {
      // Safe no-op
    }
  },

  // Alias for missBuzz
  softBonk() {
    sound.missBuzz();
  },

  // Musical porcelain teacup chime (accepts direct Hz >= 55 OR scale step index, brightening with quality)
  rhythmNote(noteOrStep = 0, quality = 'good') {
    const q = String(quality || 'good').toLowerCase();
    fireHaptic(q === 'perfect' ? 'medium' : 'tap');
    try {
      const n = Number(noteOrStep);
      let freq = 523.25;
      if (Number.isFinite(n) && n >= 55) {
        freq = Math.max(80, Math.min(2637, n));
      } else {
        const idx = Number.isFinite(n) ? Math.max(0, Math.floor(n)) % RHYTHM_SCALE_NOTES.length : 0;
        freq = RHYTHM_SCALE_NOTES[idx];
      }

      const isPerfect = q === 'perfect';
      const isGreat = q === 'great';
      const cutoff = isPerfect ? 3780 : isGreat ? 3150 : 2450;
      const decay = isPerfect ? 0.62 : isGreat ? 0.48 : 0.35;
      const harmGain = isPerfect ? 0.22 : isGreat ? 0.15 : 0.09;
      const peak = isPerfect ? 0.27 : isGreat ? 0.24 : 0.21;

      // Glazed porcelain teacup chime tone
      playSoftVoice({
        freq,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: harmGain,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay,
        peakGain: peak,
        localCutoff: cutoff,
      });

      // Delicate saucer ceramic clink transient
      playSoftVoice({
        freq: Math.min(3500, freq * 2.98),
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.055,
        peakGain: isPerfect ? 0.085 : 0.05,
        localCutoff: cutoff,
      });

      // Shimmering bone-china fifth overtone on 'perfect' (and soft octave on 'great')
      if (isPerfect || isGreat) {
        playSoftVoice({
          freq: Math.min(2794, freq * (isPerfect ? 1.498 : 2)),
          type: 'sine',
          harmonicGain: 0,
          startDelay: 0.018,
          attack: SMOOTH_ATTACK,
          decay: isPerfect ? 0.42 : 0.26,
          peakGain: isPerfect ? 0.12 : 0.075,
          localCutoff: cutoff,
        });
      }
    } catch {
      // Safe no-op
    }
  },

  // Crisp metallic coin clink shimmer
  coinClink(combo = 1) {
    try {
      const step = Number.isFinite(Number(combo)) ? Math.max(0, Math.min(8, Math.floor(Number(combo)) - 1)) : 0;
      const base = 1046.5 * Math.pow(1.059463, step);
      playSoftVoice({
        freq: base,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.16,
        attack: SMOOTH_ATTACK,
        decay: 0.24,
        peakGain: 0.18,
        localCutoff: 3700,
      });
      playSoftVoice({
        freq: Math.min(3200, base * 1.5),
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.042,
        attack: SMOOTH_ATTACK,
        decay: 0.28,
        peakGain: 0.15,
        localCutoff: 3750,
      });
    } catch {
      // Safe no-op
    }
  },

  // Gentle garden watering-can shower & soil droplet plops
  waterSplash() {
    fireHaptic('light');
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.21,
        attack: 0.018,
        peakGain: 0.095,
        bandFreq: 1620,
        bandQ: 1.05,
        playbackRate: 1.24,
      });
      const drops = [
        [360, 680, 0.02],
        [450, 840, 0.085],
        [540, 1020, 0.15],
      ];
      drops.forEach(([f0, f1, delay]) => {
        playSoftVoice({
          freq: f0,
          endFreq: f1,
          glideTime: 0.055,
          type: 'sine',
          harmonicType: 'triangle',
          harmonicRatio: 2,
          harmonicGain: 0.08,
          startDelay: delay,
          attack: SMOOTH_ATTACK,
          decay: 0.13,
          peakGain: 0.16,
          localCutoff: 2800,
        });
      });
    } catch {
      // Safe no-op
    }
  },

  // Effervescent spa bath-bomb fizz & rising pastel bubbles
  bubbleFizz() {
    fireHaptic('soft');
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.34,
        attack: 0.028,
        peakGain: 0.09,
        bandFreq: 2320,
        bandQ: 0.9,
        playbackRate: 1.38,
      });
      playFilteredNoise({
        startDelay: 0.05,
        duration: 0.28,
        attack: 0.024,
        peakGain: 0.065,
        bandFreq: 1280,
        bandQ: 1.15,
        playbackRate: 1.05,
      });
      const pops = [523.25, 659.25, 783.99, 1046.5];
      pops.forEach((baseHz, idx) => {
        playSoftVoice({
          freq: baseHz * 0.72,
          endFreq: baseHz * 1.22,
          glideTime: 0.045,
          type: 'sine',
          harmonicGain: 0.07,
          startDelay: 0.04 + idx * 0.068,
          attack: SMOOTH_ATTACK,
          decay: 0.12,
          peakGain: 0.14,
          localCutoff: 3100,
        });
      });
    } catch {
      // Safe no-op
    }
  },

  // Serene studio Pomodoro brass-and-singing-bowl focus bell
  focusBell() {
    fireHaptic('medium');
    try {
      playSoftVoice({
        freq: 523.25,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.15,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.92,
        peakGain: 0.24,
        localCutoff: 3500,
      });
      playSoftVoice({
        freq: 783.99,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 1.5,
        harmonicGain: 0.11,
        startDelay: 0.038,
        attack: SMOOTH_ATTACK,
        decay: 0.86,
        peakGain: 0.2,
        localCutoff: 3600,
      });
      playSoftVoice({
        freq: 1174.66,
        type: 'sine',
        harmonicGain: 0.08,
        startDelay: 0.085,
        attack: 0.012,
        decay: 0.78,
        peakGain: 0.16,
        localCutoff: 3700,
      });
    } catch {
      // Safe no-op
    }
  },

  // Tactile living-room cinema TV remote button detent + warm screen pip
  tvClick() {
    fireHaptic('tap');
    try {
      playSoftVoice({
        freq: 340,
        endFreq: 172,
        glideTime: 0.024,
        type: 'triangle',
        harmonicGain: 0.12,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.042,
        peakGain: 0.2,
        localCutoff: 1950,
      });
      playFilteredNoise({
        startDelay: 0,
        duration: 0.02,
        attack: SMOOTH_ATTACK,
        peakGain: 0.035,
        bandFreq: 1380,
        bandQ: 1.8,
      });
      playSoftVoice({
        freq: 880.0,
        endFreq: 1046.5,
        glideTime: 0.03,
        type: 'sine',
        harmonicGain: 0.08,
        startDelay: 0.036,
        attack: SMOOTH_ATTACK,
        decay: 0.11,
        peakGain: 0.14,
        localCutoff: 3200,
      });
    } catch {
      // Safe no-op
    }
  },

  // Warm welcoming two-tone cottage entry doorbell (E5 -> C5)
  playDoorBell() {
    fireHaptic('light');
    try {
      playSoftVoice({
        freq: 659.25,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2.0,
        harmonicGain: 0.16,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.68,
        peakGain: 0.24,
        localCutoff: 3500,
      });
      playSoftVoice({
        freq: 523.25,
        type: 'sine',
        harmonicType: 'triangle',
        harmonicRatio: 2.0,
        harmonicGain: 0.14,
        startDelay: 0.165,
        attack: SMOOTH_ATTACK,
        decay: 0.86,
        peakGain: 0.26,
        localCutoff: 3400,
      });
      return true;
    } catch {
      return false;
    }
  },

  doorBell() {
    return sound.playDoorBell();
  },

  // Soft cozy knit throw blanket / pillow fabric rustle
  playFabricRustle() {
    fireHaptic('soft');
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.12,
        attack: 0.022,
        peakGain: 0.095,
        bandFreq: 780,
        bandQ: 0.9,
        playbackRate: 0.92,
      });
      playFilteredNoise({
        startDelay: 0.045,
        duration: 0.115,
        attack: 0.024,
        peakGain: 0.075,
        bandFreq: 1340,
        bandQ: 1.15,
        playbackRate: 1.08,
      });
      return true;
    } catch {
      return false;
    }
  },

  fabricRustle() {
    return sound.playFabricRustle();
  },

  // Playful crisp buttered popcorn / pastry bite crunch
  playCrunch() {
    fireHaptic('light');
    try {
      const steps = [
        [0, 1880, 420, 190, 0.11],
        [0.036, 2320, 510, 235, 0.095],
        [0.074, 2060, 460, 210, 0.08],
      ];
      steps.forEach(([delay, bandHz, f0, f1, noiseGain]) => {
        playFilteredNoise({
          startDelay: delay,
          duration: 0.032,
          attack: SMOOTH_ATTACK,
          peakGain: noiseGain,
          bandFreq: bandHz,
          bandQ: 1.45,
          playbackRate: 1.22,
        });
        playSoftVoice({
          freq: f0,
          endFreq: f1,
          glideTime: 0.022,
          type: 'triangle',
          harmonicGain: 0.08,
          startDelay: delay,
          attack: SMOOTH_ATTACK,
          decay: 0.038,
          peakGain: 0.13,
          localCutoff: 2100,
        });
      });
      return true;
    } catch {
      return false;
    }
  },

  crunch() {
    return sound.playCrunch();
  },

  // Gentle rhythmic bristle sweep for vanity brushing & studio brush strokes
  playBrushStroke() {
    fireHaptic('soft');
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.088,
        attack: 0.018,
        peakGain: 0.082,
        bandFreq: 1960,
        bandQ: 1.3,
        playbackRate: 1.15,
      });
      playFilteredNoise({
        startDelay: 0.11,
        duration: 0.082,
        attack: 0.018,
        peakGain: 0.072,
        bandFreq: 2360,
        bandQ: 1.45,
        playbackRate: 1.25,
      });
      playSoftVoice({
        freq: 880.0,
        endFreq: 1046.5,
        glideTime: 0.06,
        type: 'sine',
        harmonicGain: 0,
        startDelay: 0.04,
        attack: SMOOTH_ATTACK,
        decay: 0.095,
        peakGain: 0.052,
        localCutoff: 2800,
      });
      return true;
    } catch {
      return false;
    }
  },

  brushStroke() {
    return sound.playBrushStroke();
  },

  playCameraCountdownTick(step = 3) {
    try {
      const s = Number(step) || 3;
      const freq = s <= 1 ? 784 : s === 2 ? 659 : 523;
      playSoftVoice({
        freq,
        endFreq: freq * 1.04,
        glideTime: 0.04,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 2,
        harmonicGain: 0.14,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.11,
        peakGain: 0.13,
        localCutoff: 2200,
      });
      fireHaptic('light');
      return true;
    } catch {
      return false;
    }
  },

  playCameraShutter() {
    try {
      playFilteredNoise({
        startDelay: 0,
        duration: 0.028,
        attack: SMOOTH_ATTACK,
        peakGain: 0.18,
        bandFreq: 1850,
        bandQ: 1.2,
      });
      playSoftVoice({
        freq: 640,
        endFreq: 180,
        glideTime: 0.024,
        type: 'triangle',
        harmonicGain: 0,
        startDelay: 0,
        attack: SMOOTH_ATTACK,
        decay: 0.032,
        peakGain: 0.14,
        localCutoff: 2100,
      });
      playFilteredNoise({
        startDelay: 0.045,
        duration: 0.022,
        attack: SMOOTH_ATTACK,
        peakGain: 0.12,
        bandFreq: 1320,
        bandQ: 1.8,
      });
      fireHaptic('shutter');
      return true;
    } catch {
      return false;
    }
  },

  playBoothPrint() {
    try {
      playFilteredNoise({
        startDelay: 0.02,
        duration: 0.85,
        attack: 0.08,
        peakGain: 0.055,
        bandFreq: 760,
        bandQ: 0.9,
      });
      playSoftVoice({
        freq: 148,
        endFreq: 186,
        glideTime: 0.72,
        type: 'triangle',
        harmonicType: 'sine',
        harmonicRatio: 2,
        harmonicGain: 0.1,
        startDelay: 0.04,
        attack: 0.09,
        decay: 0.82,
        peakGain: 0.042,
        localCutoff: 620,
      });
      playSoftVoice({
        freq: 523,
        endFreq: 659,
        glideTime: 0.16,
        type: 'sine',
        harmonicGain: 0.12,
        startDelay: 0.82,
        attack: 0.02,
        decay: 0.24,
        peakGain: 0.085,
        localCutoff: 2200,
      });
      fireHaptic('success');
      return true;
    } catch {
      return false;
    }
  },
};

export function playCameraCountdownTick(step) {
  return sound.playCameraCountdownTick(step);
}

export function playCameraShutter() {
  return sound.playCameraShutter();
}

export function playBoothPrint() {
  return sound.playBoothPrint();
}

export function setAmbienceVolume(v) {
  return sound.setAmbienceVolume(v);
}

export function getAmbienceVolume() {
  return sound.getAmbienceVolume();
}

export function setRoomAmbience(opts) {
  return sound.setRoomAmbience(opts);
}

export function getRoomAmbience() {
  return sound.getRoomAmbience();
}

export function playDoorBell(...args) {
  return sound.playDoorBell(...args);
}

export function playFabricRustle(...args) {
  return sound.playFabricRustle(...args);
}

export function playCrunch(...args) {
  return sound.playCrunch(...args);
}

export function playBrushStroke(...args) {
  return sound.playBrushStroke(...args);
}

export function playSoundCue(cue, ...args) {
  return sound.playSoundCue(cue, ...args);
}

try {
  if (typeof window !== 'undefined') {
    window.__secondHomeAudio = sound;
  }
} catch {
  // Ignore sandboxed global errors
}

export default sound;

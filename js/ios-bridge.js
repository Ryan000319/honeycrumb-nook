// Second Home v5.5.0: Unified iOS Native Bridge, Thermal/Battery Governor & Download UI
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

import { renderIcon } from './icons.js';
import { getRoomConfig, getDestinationConfig, PETS_CATALOG } from './catalog.js';

export const CLOUD_API_ORIGIN = 'https://honeycrumb-nook.honeycrumb.workers.dev';
export const IOS_PILL_DISMISS_KEY = 'sh_ios_pill_dismissed';

const DEFAULT_RELEASE_INFO = {
  mode: 'pwa',
  version: '5.5.0',
  minIosVersion: '16.0',
  bundleId: 'com.honeycrumb.secondhome',
  appStoreUrl: '',
  testFlightUrl: '',
  ipaUrl: '',
  altStoreFeedUrl: '',
  iosPageUrl: `${CLOUD_API_ORIGIN}/ios`,
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeLocalGet(key) {
  try {
    return typeof window !== 'undefined' && window.localStorage
      ? window.localStorage.getItem(key)
      : null;
  } catch {
    return null;
  }
}

/* ---------- Platform Detection ---------- */

export function isNativeIosApp() {
  if (typeof window === 'undefined') return false;
  if (window.SecondHomeNative && window.SecondHomeNative.isNative) return true;
  return window.location?.protocol === 'secondhome-app:';
}

export function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && Number(navigator.maxTouchPoints || 0) > 1;
}

export function isIpadDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && Number(navigator.maxTouchPoints || 0) > 1;
}

export function isStandalonePwa() {
  if (typeof window === 'undefined') return false;
  if (window.navigator && window.navigator.standalone === true) return true;
  try {
    return Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  } catch {
    return false;
  }
}

export function isIosSafari() {
  if (!isIosDevice() || isNativeIosApp() || isStandalonePwa()) return false;
  const ua = navigator.userAgent || '';
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  return /Safari/i.test(ua) && !isOtherBrowser;
}

export function getInstallBrowserKind() {
  if (isNativeIosApp()) return 'native-ios';
  if (isStandalonePwa()) return 'standalone';
  if (isIosDevice()) {
    const ua = typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '';
    if (/CriOS/i.test(ua)) return 'ios-chrome';
    const isInAppOrOther =
      /FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|Instagram|Line\/|MicroMessenger|WhatsApp|Twitter|Snapchat|GSA/i.test(ua) ||
      !/Safari/i.test(ua);
    if (isInAppOrOther) return 'ios-inapp';
    return isIpadDevice() ? 'ios-ipad-safari' : 'ios-safari';
  }
  return 'desktop-web';
}

let deferredInstallPrompt = null;
let installPromptHooked = false;

export function initInstallPromptCapture() {
  if (installPromptHooked || typeof window === 'undefined') return;
  installPromptHooked = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    try {
      e.preventDefault();
      deferredInstallPrompt = e;
    } catch {
      // Ignore prompt capture errors
    }
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
  });
}

export function canTriggerNativeInstallPrompt() {
  return Boolean(deferredInstallPrompt && typeof deferredInstallPrompt.prompt === 'function');
}

export async function triggerNativeInstallPrompt() {
  if (!canTriggerNativeInstallPrompt()) {
    return { ok: false, outcome: 'unavailable' };
  }
  const promptEvt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    await promptEvt.prompt();
    const choice = await promptEvt.userChoice;
    return { ok: true, outcome: choice?.outcome || 'dismissed' };
  } catch {
    return { ok: false, outcome: 'error' };
  }
}

export async function shareAppLink({
  url = CLOUD_API_ORIGIN,
  title = 'Second Home',
  text = 'Join our cozy Second Home with 7 house rooms, 22 mini-games, and 10 travel destinations!',
} = {}) {
  const safeUrl = String(url || CLOUD_API_ORIGIN);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title, text, url: safeUrl });
      return { ok: true, method: 'share' };
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { ok: false, canceled: true };
    }
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(safeUrl);
      return { ok: true, method: 'clipboard' };
    }
  } catch {
    // Fallback below
  }
  return { ok: false, method: 'manual', url: safeUrl };
}

export function getApiOrigin() {
  if (typeof window === 'undefined') return '';
  if (isNativeIosApp()) {
    const custom = window.SecondHomeNative?.apiOrigin;
    return typeof custom === 'string' && custom.startsWith('http')
      ? custom.replace(/\/+$/, '')
      : CLOUD_API_ORIGIN;
  }
  const host = window.location?.hostname || '';
  if (host.endsWith('github.io')) return CLOUD_API_ORIGIN;
  if (window.location?.protocol === 'file:') return CLOUD_API_ORIGIN;
  return '';
}

export function getWsOrigin() {
  const api = getApiOrigin();
  if (!api) return '';
  return api.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
}

export function isSteamDeckMode() {
  if (typeof window === 'undefined') return false;
  if (window.__secondHomeDeck && window.__secondHomeDeck.active) return true;
  if (typeof document !== 'undefined' && document.documentElement?.dataset?.platform === 'steamdeck') {
    return true;
  }
  try {
    const params = new URLSearchParams(window.location?.search || '');
    if (params.get('platform') === 'steamdeck') return true;
    if (['web', 'desktop', 'mobile'].includes(params.get('platform') || '')) return false;
  } catch {
    // Ignore URL errors
  }
  return safeLocalGet('sh_platform') === 'steamdeck';
}

/* ---------- Unified Thermal, Battery & Frame-Rate Governor ---------- */

function createPowerGovernor() {
  const state = {
    userMode: 'auto', // 'auto' | 'balanced' | 'saver'
    nativeThermalState: 'nominal', // 'nominal' | 'fair' | 'serious' | 'critical'
    nativeLowPower: false,
    batteryLevel: -1, // -1 unknown, 0..1 known
    backgrounded: false,
    sceneOccluded: false,
    reducedMotion: false,
    hapticsEnabled: true,
    deckUltraPref: 'auto', // 'auto' | 'on' | 'off'
    deckTelemetry: {
      apuTempC: null,
      batteryPct: null,
      charging: false,
      refreshHz: 60,
    },
  };

  const listeners = new Set();
  let batteryCleanup = null;
  let batteryRequestToken = 0;
  let visibilityHandler = null;
  let pagehideHandler = null;
  let lastNotifiedKey = '';

  // Idle-Cool Auto-Freeze & mobile frame-delta auto-throttle state
  let idleCool = false;
  let cinemaPlaying = false;
  let lastActivityMs = Date.now();
  let idleTimerId = null;
  let autoThrottledSaver = false;
  let deltaWindow = [];
  let activityListenersBound = false;
  let activityHandler = null;
  let hiddenSinceMs = 0;

  function isMobileThermalTier() {
    if (isIosDevice()) return true;
    if (typeof window === 'undefined') return false;
    try {
      const coarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
      const minDim = Math.min(window.innerWidth || 999, window.innerHeight || 999);
      return coarse && minDim <= 500;
    } catch {
      return false;
    }
  }

  function clearIdleTimer() {
    if (idleTimerId !== null) {
      clearTimeout(idleTimerId);
      idleTimerId = null;
    }
  }

  function syncIdleCoolDom() {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.idleCool = String(idleCool);
    }
  }

  function computeProfile() {
    const isMobileTier = isMobileThermalTier();
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.thermalTier = isMobileTier ? 'mobile' : 'desktop';
    }
    const docHidden = typeof document !== 'undefined' && Boolean(document.hidden);
    if (state.backgrounded || docHidden) {
      return {
        mode: 'paused',
        targetFps: 0,
        minFrameMs: 1000,
        maxDpr: 1.5,
        ambientPaused: true,
        hapticsAllowed: false,
      };
    }
    if (state.nativeThermalState === 'serious' || state.nativeThermalState === 'critical') {
      return {
        mode: 'cool',
        targetFps: 20,
        minFrameMs: 48,
        maxDpr: 1.25,
        ambientPaused: true,
        hapticsAllowed: false,
      };
    }
    const lowBattery = state.batteryLevel >= 0 && state.batteryLevel <= 0.2;
    if (
      state.userMode === 'saver' ||
      state.nativeLowPower ||
      state.nativeThermalState === 'fair' ||
      lowBattery ||
      autoThrottledSaver
    ) {
      return {
        mode: 'saver',
        targetFps: 30,
        minFrameMs: 32,
        maxDpr: 1.5,
        ambientPaused: true,
        hapticsAllowed: true,
      };
    }
    if (state.userMode === 'auto' && isMobileTier) {
      return {
        mode: 'mobile-cool',
        targetFps: 30,
        minFrameMs: 32,
        maxDpr: 1.5,
        ambientPaused: state.reducedMotion,
        hapticsAllowed: true,
        deckUltra: false,
      };
    }
    const deckActive = isSteamDeckMode();
    const apuTemp = state.deckTelemetry?.apuTempC;
    const deckOverheated = Number.isFinite(apuTemp) && apuTemp >= 82;
    const wantUltra =
      !isMobileTier &&
      state.userMode !== 'saver' &&
      !deckOverheated &&
      (state.deckUltraPref === 'on' || (state.deckUltraPref === 'auto' && deckActive));
    if (wantUltra) {
      const hz = Math.min(90, Math.max(60, Number(state.deckTelemetry?.refreshHz) || 60));
      return {
        mode: 'deck-ultra',
        targetFps: hz,
        minFrameMs: hz >= 85 ? 9.5 : 13.5,
        maxDpr: 2,
        ambientPaused: state.reducedMotion,
        hapticsAllowed: true,
        deckUltra: true,
      };
    }
    // Cap 120Hz ProMotion displays at 60fps cleanly without dropping 60Hz frames due to timer jitter.
    return {
      mode: 'nominal',
      targetFps: 60,
      minFrameMs: 13.5,
      maxDpr: deckOverheated ? 1.5 : 2,
      ambientPaused: state.reducedMotion,
      hapticsAllowed: true,
      deckUltra: false,
    };
  }

  function applyDomAttributes(profile) {
    if (typeof document === 'undefined') return;
    const isMobileTier = isMobileThermalTier();
    const root = document.documentElement;
    if (root) {
      const fallbackDomMode =
        state.nativeThermalState === 'serious' || state.nativeThermalState === 'critical'
          ? 'cool'
          : state.userMode === 'saver' || state.nativeLowPower || autoThrottledSaver
            ? 'saver'
            : state.userMode === 'auto' && isMobileTier
              ? 'mobile-cool'
              : 'nominal';
      const domMode = profile.mode === 'paused' ? fallbackDomMode : profile.mode;
      root.dataset.powerMode = domMode;
      root.dataset.thermalTier = isMobileTier ? 'mobile' : 'desktop';
      root.dataset.idleCool = String(idleCool);
      root.dataset.nativeIos = String(isNativeIosApp());
    }
    const screen = document.getElementById('game-screen');
    if (screen) {
      const shouldPauseScene = state.sceneOccluded || state.backgrounded || Boolean(document.hidden);
      screen.dataset.scenePaused = String(shouldPauseScene);
    }
  }

  function notify() {
    const profile = computeProfile();
    applyDomAttributes(profile);
    const key = [
      profile.mode,
      profile.targetFps,
      profile.maxDpr,
      state.userMode,
      state.nativeThermalState,
      state.nativeLowPower,
      state.sceneOccluded,
      state.backgrounded,
      state.reducedMotion,
      autoThrottledSaver,
    ].join('|');
    if (key === lastNotifiedKey) return;
    lastNotifiedKey = key;
    for (const fn of [...listeners]) {
      try {
        fn(profile, { ...state, idleCool, cinemaPlaying, autoThrottledSaver });
      } catch {
        // Isolate subscriber errors
      }
    }
  }

  function initBatteryObserver() {
    if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') return;
    if (batteryCleanup) return;
    const token = ++batteryRequestToken;
    let active = true;
    navigator.getBattery().then((battery) => {
      if (!active || token !== batteryRequestToken || !battery) return;
      const sync = () => {
        if (typeof battery.level === 'number' && Number.isFinite(battery.level)) {
          state.batteryLevel = battery.charging ? -1 : battery.level;
          notify();
        }
      };
      sync();
      battery.addEventListener('levelchange', sync);
      battery.addEventListener('chargingchange', sync);
      batteryCleanup = () => {
        active = false;
        battery.removeEventListener('levelchange', sync);
        battery.removeEventListener('chargingchange', sync);
      };
    }).catch(() => undefined);
  }

  const governor = {
    getProfile: computeProfile,

    getState() {
      return { ...state, idleCool, cinemaPlaying, autoThrottledSaver, lastActivityMs };
    },

    touchActivity() {
      lastActivityMs = Date.now();
      if (idleCool) {
        idleCool = false;
        syncIdleCoolDom();
      }
      clearIdleTimer();
      const shouldAutoFreeze = (!isSteamDeckMode() && isMobileThermalTier()) || cinemaPlaying;
      if (!shouldAutoFreeze) {
        syncIdleCoolDom();
        return;
      }
      const docHidden = typeof document !== 'undefined' && Boolean(document.hidden);
      if (state.backgrounded || docHidden) return;
      idleTimerId = setTimeout(() => {
        idleTimerId = null;
        if (isMobileThermalTier() || cinemaPlaying) {
          idleCool = true;
          syncIdleCoolDom();
        }
      }, 3500);
    },

    setCinemaPlaying(isPlaying) {
      cinemaPlaying = Boolean(isPlaying);
      if (cinemaPlaying) {
        clearIdleTimer();
        idleCool = true;
        syncIdleCoolDom();
      } else {
        governor.touchActivity();
      }
    },

    reportFrameDelta(ms) {
      if (!isMobileThermalTier()) return;
      const docHidden = typeof document !== 'undefined' && Boolean(document.hidden);
      if (state.backgrounded || docHidden || state.sceneOccluded || idleCool) return;
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0 || ms >= 250) return;

      const now = Date.now();
      deltaWindow.push({ ts: now, ms });
      const cutoff = now - 3000;
      while (deltaWindow.length > 0 && (deltaWindow[0].ts < cutoff || deltaWindow.length > 240)) {
        deltaWindow.shift();
      }
      if (deltaWindow.length >= 20) {
        let sum = 0;
        for (let i = 0; i < deltaWindow.length; i += 1) {
          sum += deltaWindow[i].ms;
        }
        if (sum / deltaWindow.length > 30) {
          deltaWindow = [];
          if (!autoThrottledSaver) {
            autoThrottledSaver = true;
            notify();
          }
        }
      }
    },

    shouldRenderFrame(nowMs, lastRenderMs) {
      const profile = computeProfile();
      if (profile.targetFps <= 0) return false;
      if (lastRenderMs > 0 && (nowMs - lastRenderMs) < profile.minFrameMs) {
        return false;
      }
      return true;
    },

    getCanvasDpr() {
      const profile = computeProfile();
      const rawDpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
      return Math.min(rawDpr, profile.maxDpr);
    },

    getStatusLabel() {
      const profile = computeProfile();
      if (profile.mode === 'cool') return 'Cool Mode 20fps';
      if (profile.mode === 'saver') {
        if (state.nativeLowPower) return 'Low Power 30fps';
        if (state.nativeThermalState === 'fair') return 'Warm Guard 30fps';
        if (autoThrottledSaver) return 'Thermal Saver 30fps';
        return 'Battery Saver 30fps';
      }
      if (profile.mode === 'mobile-cool') return 'Mobile Cool 30fps';
      if (profile.mode === 'deck-ultra') return `Deck Ultra ${profile.targetFps}fps`;
      if (state.userMode === 'balanced') return 'Balanced 60fps';
      return 'Auto 60fps';
    },

    setDeckUltraPref(pref) {
      const next = ['auto', 'on', 'off'].includes(pref) ? pref : 'auto';
      state.deckUltraPref = next;
      notify();
    },

    setDeckTelemetry(telemetry) {
      if (!telemetry || typeof telemetry !== 'object') return;
      const next = { ...state.deckTelemetry };
      if (Number.isFinite(Number(telemetry.apuTempC))) next.apuTempC = Number(telemetry.apuTempC);
      if (Number.isFinite(Number(telemetry.batteryPct))) {
        next.batteryPct = Math.max(0, Math.min(100, Number(telemetry.batteryPct)));
        state.batteryLevel = telemetry.charging ? -1 : next.batteryPct / 100;
      }
      if (typeof telemetry.charging === 'boolean') next.charging = telemetry.charging;
      if (Number.isFinite(Number(telemetry.refreshHz))) {
        next.refreshHz = Math.max(60, Math.min(120, Number(telemetry.refreshHz)));
      }
      state.deckTelemetry = next;
      notify();
    },

    setUserMode(mode) {
      const next = ['auto', 'balanced', 'saver'].includes(mode) ? mode : 'auto';
      state.userMode = next;
      autoThrottledSaver = false;
      deltaWindow = [];
      notify();
    },

    setReducedMotion(flag) {
      state.reducedMotion = Boolean(flag);
      notify();
    },

    setHapticsEnabled(flag) {
      state.hapticsEnabled = Boolean(flag);
    },

    setSceneOccluded(flag) {
      state.sceneOccluded = Boolean(flag);
      notify();
    },

    setBackgrounded(flag) {
      const next = Boolean(flag);
      if (next && !state.backgrounded) {
        hiddenSinceMs = Date.now();
        clearIdleTimer();
      } else if (!next && state.backgrounded) {
        if (hiddenSinceMs > 0 && Date.now() - hiddenSinceMs >= 60000) {
          autoThrottledSaver = false;
          deltaWindow = [];
        }
        hiddenSinceMs = 0;
      }
      state.backgrounded = next;
      notify();
      if (!next && !cinemaPlaying) {
        governor.touchActivity();
      }
    },

    setNativePowerProfile(payload) {
      if (!payload || typeof payload !== 'object') return;
      const thermal = String(payload.thermalState || '').toLowerCase();
      if (['nominal', 'fair', 'serious', 'critical'].includes(thermal)) {
        state.nativeThermalState = thermal;
      }
      if (typeof payload.lowPowerMode === 'boolean') {
        state.nativeLowPower = payload.lowPowerMode;
      }
      if (typeof payload.batteryLevel === 'number' && Number.isFinite(payload.batteryLevel)) {
        state.batteryLevel = payload.batteryLevel >= 0 ? payload.batteryLevel : -1;
      }
      if (typeof payload.reduceMotion === 'boolean') {
        state.reducedMotion = payload.reduceMotion;
      }
      notify();
    },

    syncDom() {
      applyDomAttributes(computeProfile());
    },

    subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },

    init() {
      initBatteryObserver();
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.dataset.thermalTier = isMobileThermalTier() ? 'mobile' : 'desktop';
        document.documentElement.dataset.idleCool = String(idleCool);
      }
      if (typeof window !== 'undefined' && !activityListenersBound) {
        activityListenersBound = true;
        activityHandler = () => {
          governor.touchActivity();
        };
        window.addEventListener('pointerdown', activityHandler, { passive: true });
        window.addEventListener('keydown', activityHandler, { passive: true });
      }
      if (typeof document !== 'undefined' && !visibilityHandler) {
        visibilityHandler = () => {
          if (document.hidden) {
            hiddenSinceMs = Date.now();
            clearIdleTimer();
            flushNativeSnapshot();
          } else {
            if (hiddenSinceMs > 0 && Date.now() - hiddenSinceMs >= 60000) {
              autoThrottledSaver = false;
              deltaWindow = [];
            }
            hiddenSinceMs = 0;
            if (!cinemaPlaying) {
              governor.touchActivity();
            }
          }
          notify();
        };
        document.addEventListener('visibilitychange', visibilityHandler);
      }
      if (typeof window !== 'undefined' && !pagehideHandler) {
        pagehideHandler = () => {
          flushNativeSnapshot();
        };
        window.addEventListener('pagehide', pagehideHandler);
      }
      if (typeof window !== 'undefined' && window.SecondHomeNative?.powerProfile) {
        governor.setNativePowerProfile(window.SecondHomeNative.powerProfile);
      } else {
        notify();
      }
      if (!cinemaPlaying && isMobileThermalTier()) {
        governor.touchActivity();
      }
    },

    destroy() {
      batteryRequestToken += 1;
      clearIdleTimer();
      deltaWindow = [];
      if (activityListenersBound && activityHandler && typeof window !== 'undefined') {
        window.removeEventListener('pointerdown', activityHandler);
        window.removeEventListener('keydown', activityHandler);
        activityHandler = null;
        activityListenersBound = false;
      }
      if (visibilityHandler && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', visibilityHandler);
        visibilityHandler = null;
      }
      if (pagehideHandler && typeof window !== 'undefined') {
        window.removeEventListener('pagehide', pagehideHandler);
        pagehideHandler = null;
      }
      if (batteryCleanup) {
        batteryCleanup();
        batteryCleanup = null;
      }
      clearNativeSnapshotTimer({ flush: true });
      listeners.clear();
    },
  };

  return governor;
}

export const powerGovernor = createPowerGovernor();

/* ---------- Native Swift Bridge ---------- */

let bridgeCallbacks = {};
let snapshotTimer = null;
let pendingSnapshotArgs = null;
let lastSnapshotJson = '';
let bridgeInitialized = false;

const HAPTIC_KEY_MAP = {
  soft:      { nativeKind: 'tap',       vibrate: 10 },
  light:     { nativeKind: 'tap',       vibrate: 10 },
  tap:       { nativeKind: 'tap',       vibrate: 10 },
  pop:       { nativeKind: 'coin',      vibrate: 15 },
  medium:    { nativeKind: 'coin',      vibrate: 18 },
  merge:     { nativeKind: 'coin',      vibrate: [14, 18, 22] },
  coin:      { nativeKind: 'coin',      vibrate: 14 },
  heavy:     { nativeKind: 'heartbeat', vibrate: 26 },
  heartbeat: { nativeKind: 'heartbeat', vibrate: [16, 28, 22] },
  warn:      { nativeKind: 'warning',   vibrate: [18, 28, 18] },
  warning:   { nativeKind: 'warning',   vibrate: [18, 28, 18] },
  miss:      { nativeKind: 'warning',   vibrate: [18, 28, 18] },
  error:     { nativeKind: 'warning',   vibrate: [18, 28, 18] },
  nudge:     { nativeKind: 'nudge',     vibrate: [20, 36, 20] },
  fever:     { nativeKind: 'celebrate', vibrate: [20, 26, 20, 26, 36] },
  win:       { nativeKind: 'celebrate', vibrate: [24, 30, 24, 30, 48] },
  success:   { nativeKind: 'celebrate', vibrate: [24, 30, 24, 30, 48] },
  celebrate: { nativeKind: 'celebrate', vibrate: [18, 28, 22, 28, 42] },
};

export function postToNative(type, payload = {}) {
  if (typeof window === 'undefined') return false;
  try {
    const handler = window.webkit?.messageHandlers?.secondHome;
    if (handler && typeof handler.postMessage === 'function') {
      handler.postMessage({ type, payload });
      return true;
    }
    if (typeof window.SecondHomeNative?.postMessage === 'function') {
      window.SecondHomeNative.postMessage(type, payload);
      return true;
    }
  } catch {
    // Ignore bridge errors in web browsers
  }
  return false;
}

export function setNativeVoiceAudioSession(active) {
  return postToNative('voiceAudioSession', { active: !!active });
}

export const setVoiceAudioSession = setNativeVoiceAudioSession;

if (typeof window !== 'undefined') {
  window.__shSetVoiceAudioSession = setNativeVoiceAudioSession;
}

export function triggerHaptic(kind = 'tap') {
  const gs = powerGovernor.getState();
  const profile = powerGovernor.getProfile();
  if (!gs.hapticsEnabled || !profile.hapticsAllowed) return false;

  const rawKey = String(kind || 'tap').trim().toLowerCase();
  const mapped = HAPTIC_KEY_MAP[rawKey] || HAPTIC_KEY_MAP.tap;

  if (isNativeIosApp()) {
    return postToNative('haptic', { kind: mapped.nativeKind, rawKind: rawKey || 'tap' });
  }
  // Safe no-op on iOS Safari where navigator.vibrate is unsupported
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(mapped.vibrate);
      return true;
    }
  } catch {
    // Ignore vibration errors
  }
  return false;
}

function getLocalTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDateParts(rawDate) {
  if (typeof rawDate !== 'string' || !rawDate.trim()) return null;
  const match = rawDate.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isFinite(year) || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return {
    year,
    month,
    day,
    normalized: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

function collectAnniversaryEntries(state) {
  const sources = [
    Array.isArray(state?.calendar?.milestones) ? state.calendar.milestones : [],
    Array.isArray(state?.anniversaries) ? state.anniversaries : [],
    Array.isArray(state?.calendar?.events) ? state.calendar.events : [],
  ];
  const out = [];
  const seen = new Set();

  for (const list of sources) {
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const parsed = parseIsoDateParts(String(item.date || ''));
      if (!parsed) continue;
      const title = String(item.title || item.label || 'Special Day').trim().slice(0, 40);
      if (!title) continue;
      const id = String(item.id || `${parsed.normalized}_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`).slice(0, 48);
      const dedupeKey = `${parsed.normalized}|${title.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      out.push({
        id,
        title,
        date: parsed.normalized,
        parts: parsed,
        recurring: item.recurring !== false,
      });
    }
  }

  if (!out.length) {
    const startRaw = state?.calendar?.startDate || state?.calendar?.anniversaryDate || '';
    const parsedStart = parseIsoDateParts(String(startRaw));
    if (parsedStart) {
      out.push({
        id: 'sh_together_anniv',
        title: String(state?.calendar?.label || 'Anniversary').trim().slice(0, 40) || 'Anniversary',
        date: parsedStart.normalized,
        parts: parsedStart,
        recurring: true,
      });
    }
  }

  return out;
}

function resolveNextAnniversary(state) {
  const list = collectAnniversaryEntries(state);
  if (!list.length) return { title: '', days: -1 };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let best = null;

  for (const item of list) {
    const { year, month, day } = item.parts;
    let nextDate;
    if (item.recurring) {
      nextDate = new Date(today.getFullYear(), month - 1, day);
      if (nextDate < today) {
        nextDate.setFullYear(today.getFullYear() + 1);
      }
    } else {
      nextDate = new Date(year, month - 1, day);
      if (nextDate < today) continue;
    }
    const diffDays = Math.round((nextDate - today) / 86400000);
    if (!best || diffDays < best.days) {
      best = {
        title: item.title,
        days: diffDays,
      };
    }
  }
  return best || { title: '', days: -1 };
}

export function buildNativeSnapshot(state, meta = {}) {
  const roomId = state?.activeRoomId || 'bakery';
  const roomCfg = getDestinationConfig(roomId) || getRoomConfig(roomId);
  const jar = meta.jar || {};
  const activePetId = state?.pets?.activeId || state?.activePetId || 'pet_cat';
  const petCfg = PETS_CATALOG.find((p) => p.id === activePetId) || PETS_CATALOG[0] || { id: 'pet_cat', defaultName: 'Miso' };
  const petCustomName = state?.pets?.names?.[activePetId] || state?.petNames?.[activePetId] || petCfg.defaultName;
  const anniv = resolveNextAnniversary(state);
  const partnerOnline = Boolean(state?.ui?.netStatus?.partnerOnline);
  const partnerName = String(state?.partnerName || 'Maya').slice(0, 20);
  const myRole = state?.activePov === 'her' ? 'her' : 'you';
  const moodObj = state?.moods?.[myRole];
  const latestMood = typeof moodObj === 'string' ? moodObj : String(moodObj?.label || moodObj?.id || '');
  const jarCost = Math.max(1, Number(jar.coinCost || 60));
  const jarCur = Math.min(jarCost, Math.max(0, Number(jar.totalCoins || 0)));

  return {
    roomCode: String(state?.roomCode || 'COZY').slice(0, 8),
    role: myRole,
    playerName: String(state?.playerName || 'You').slice(0, 20),
    partnerName,
    activeRoomId: roomId,
    activeRoomLabel: String(roomCfg?.shortLabel || roomCfg?.name || 'Bakery').slice(0, 18),
    partnerOnline,
    statusText: String(meta.statusText || (partnerOnline ? `${partnerName} is home` : `Cozy in ${roomCfg?.shortLabel || 'Bakery'}`)).slice(0, 48),
    activityKind: String(meta.activityKind || (partnerOnline ? 'together' : 'cozy')).slice(0, 20),
    cozyDays: Math.max(1, Math.floor(Number(state?.cozyDays || 1))),
    coins: Math.max(0, Math.floor(Number(state?.coins || 0))),
    dreamJarCurrent: Math.floor(jarCur),
    dreamJarCost: Math.floor(jarCost),
    dreamJarPercent: jar.isAllMaxed || jar.isReadyToBuild ? 100 : Math.round((jarCur / jarCost) * 100),
    dreamJarTitle: String(jar.isAllMaxed ? 'Home Complete' : jar.tierCfg?.name || 'Dream Jar').slice(0, 32),
    activePetName: String(petCustomName || 'Miso').slice(0, 20),
    activePetSpecies: String(activePetId).slice(0, 24),
    nextAnniversaryTitle: anniv.title,
    nextAnniversaryDays: anniv.days,
    latestMood: latestMood.slice(0, 24),
    latestNudgeText: String(meta.nudgeText || '').slice(0, 48),
    updatedAt: Date.now(),
  };
}

function dispatchNativeSnapshot(state, meta = {}) {
  if (!isNativeIosApp() || !state) return false;
  try {
    const payload = buildNativeSnapshot(state, meta);
    const compareKey = JSON.stringify({ ...payload, updatedAt: 0 });
    if (compareKey === lastSnapshotJson && !meta.force) return false;
    lastSnapshotJson = compareKey;
    return postToNative('snapshot', payload);
  } catch {
    // Ignore snapshot serialization issues
    return false;
  }
}

export function flushNativeSnapshot() {
  if (snapshotTimer) {
    clearTimeout(snapshotTimer);
    snapshotTimer = null;
  }
  if (!pendingSnapshotArgs) return false;
  const queued = pendingSnapshotArgs;
  pendingSnapshotArgs = null;
  return dispatchNativeSnapshot(queued.state, queued.meta);
}

export function clearNativeSnapshotTimer({ flush = false } = {}) {
  if (flush) {
    return flushNativeSnapshot();
  }
  if (snapshotTimer) {
    clearTimeout(snapshotTimer);
    snapshotTimer = null;
  }
  pendingSnapshotArgs = null;
  return false;
}

export function syncNativeSnapshot(state, meta = {}) {
  if (!isNativeIosApp()) return;
  if (snapshotTimer) {
    clearTimeout(snapshotTimer);
    snapshotTimer = null;
  }
  pendingSnapshotArgs = { state, meta };
  if (meta.immediate || (typeof document !== 'undefined' && document.hidden)) {
    flushNativeSnapshot();
    return;
  }
  snapshotTimer = setTimeout(() => {
    snapshotTimer = null;
    flushNativeSnapshot();
  }, 700);
}

export function setNativeLiveActivity(enabled, state, meta = {}) {
  if (!isNativeIosApp()) return false;
  const payload = enabled ? buildNativeSnapshot(state, meta) : {};
  return postToNative(enabled ? 'liveActivityStart' : 'liveActivityEnd', payload);
}

export function shareNativeInvite(url, roomCode) {
  if (!isNativeIosApp()) return false;
  return postToNative('shareInvite', { url: String(url || ''), roomCode: String(roomCode || '') });
}

export function requestNativeNotifications() {
  if (!isNativeIosApp()) return false;
  return postToNative('requestNotifications', {});
}

export function syncNativeAnniversaries(state) {
  if (!isNativeIosApp()) return false;
  const items = collectAnniversaryEntries(state)
    .slice(0, 12)
    .map((a) => ({
      id: a.id,
      title: a.title,
      date: a.date,
      recurring: Boolean(a.recurring),
    }));
  const todayKey = getLocalTodayKey();
  const lastVisitDateKey = String(state?.lastVisitDateKey || state?.arcadeMeta?.lastVisitDay || todayKey).slice(0, 16);
  return postToNative('syncAnniversaries', {
    items,
    cozyDays: Math.max(1, Math.floor(Number(state?.cozyDays || 1))),
    partnerName: String(state?.partnerName || 'Maya').slice(0, 20),
    lastVisitDateKey,
    visitedToday: true,
  });
}

export function initIosBridge(callbacks = {}) {
  bridgeCallbacks = callbacks || {};
  initInstallPromptCapture();
  powerGovernor.init();

  if (typeof window !== 'undefined') {
    window.__shPower = powerGovernor;
    window.__shTriggerHaptic = triggerHaptic;
    window.__shSetVoiceAudioSession = setNativeVoiceAudioSession;

    window.__shReceiveNativeEvent = (type, payload = {}) => {
      try {
        switch (type) {
          case 'powerProfile':
            powerGovernor.setNativePowerProfile(payload);
            bridgeCallbacks.onPowerChange?.(powerGovernor.getProfile(), powerGovernor.getState());
            break;
          case 'lifecycle': {
            const isBg = Boolean(payload?.phase === 'background');
            if (isBg) {
              flushNativeSnapshot();
            }
            powerGovernor.setBackgrounded(isBg);
            bridgeCallbacks.onLifecycle?.(payload);
            break;
          }
          case 'deepLink':
            bridgeCallbacks.onDeepLink?.(payload);
            break;
          case 'pushToken':
            bridgeCallbacks.onPushToken?.(payload);
            break;
          case 'notificationAction':
            bridgeCallbacks.onNotificationAction?.(payload);
            break;
          case 'liveActivityState':
            bridgeCallbacks.onLiveActivityState?.(payload);
            break;
          default:
            break;
        }
      } catch {
        // Keep bridge resilient against handler exceptions
      }
    };

    if (!bridgeInitialized && isNativeIosApp()) {
      bridgeInitialized = true;
      postToNative('ready', { version: DEFAULT_RELEASE_INFO.version });
    }
  }

  return powerGovernor;
}

export function destroyIosBridge() {
  clearNativeSnapshotTimer({ flush: true });
  powerGovernor.destroy();
}

/* ---------- Release Metadata Fetcher ---------- */

let cachedReleaseInfo = null;
let releaseFetchPromise = null;

export async function fetchIosReleaseInfo() {
  if (cachedReleaseInfo) return cachedReleaseInfo;
  if (releaseFetchPromise) return releaseFetchPromise;

  const origin = getApiOrigin();
  const isLocalStatic =
    typeof window !== 'undefined' &&
    !isNativeIosApp() &&
    (window.location?.hostname === '127.0.0.1' || window.location?.hostname === 'localhost');

  const url = `${origin}/api/ios/release`;
  releaseFetchPromise = (async () => {
    try {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), isLocalStatic ? 1500 : 3500) : null;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined,
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('Release info unavailable');
      const data = await res.json();
      cachedReleaseInfo = {
        ...DEFAULT_RELEASE_INFO,
        ...(data && typeof data === 'object' ? data : {}),
      };
      return cachedReleaseInfo;
    } catch {
      cachedReleaseInfo = { ...DEFAULT_RELEASE_INFO };
      return cachedReleaseInfo;
    } finally {
      releaseFetchPromise = null;
    }
  })();

  return releaseFetchPromise;
}

/* ---------- Cute Cozy Comic Download Modal & Install Pill ---------- */

export function isIosPillDismissed() {
  return safeLocalGet(IOS_PILL_DISMISS_KEY) === '1';
}

export function renderIosInstallPillHtml() {
  return `
    <div class="ios-install-pill__inner">
      <button type="button" class="ios-install-pill__main" data-action="open-homescreen-coach">
        ${renderIcon('shareIos', 15)}
        <span>Add to Home Screen</span>
      </button>
      <button type="button" class="ios-install-pill__close" data-action="dismiss-ios-pill" aria-label="Dismiss iOS app banner">
        ${renderIcon('close', 11)}
      </button>
    </div>
  `;
}

function renderShareBoxSvg() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3B2820" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12"/>
    <path d="m8 7 4-4 4 4"/>
    <path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/>
  </svg>`;
}

function renderAddPlusBoxSvg() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3B2820" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="4"/>
    <path d="M12 8v8"/>
    <path d="M8 12h8"/>
  </svg>`;
}

function renderSafariCompassSvg() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3B2820" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="#DDF0FB"/>
    <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" fill="#E87A88" stroke="#3B2820" stroke-width="1.6"/>
  </svg>`;
}

function renderPointerArrowSvg(dir = 'down') {
  if (dir === 'up-right') {
    return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" aria-hidden="true">
      <path d="M8 28 L27 9 M17 9 L27 9 L27 19" stroke="#3B2820" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 28 L27 9 M17 9 L27 9 L27 19" stroke="#FCE08B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 36 36" width="34" height="34" fill="none" aria-hidden="true">
    <path d="M18 5 L18 29 M9 21 L18 30 L27 21" stroke="#3B2820" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 5 L18 29 M9 21 L18 30 L27 21" stroke="#FCE08B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function renderHomeScreenCoachHtml(opts = {}) {
  const kind = opts.kind || getInstallBrowserKind();
  const shareUrl = String(opts.url || CLOUD_API_ORIGIN);
  let anchor = 'center';
  let title = 'Add Second Home to Your Home Screen';
  let subtitle = 'Follow these quick taps to launch all 7 house rooms, 22 mini-games, and 10 destinations like a real app.';
  let stepsHtml = '';
  let pointerHtml = '';

  if (kind === 'ios-safari') {
    anchor = 'bottom';
    title = 'Tap the Share Button Below';
    subtitle = 'Look straight down at the bottom bar of Safari to pin all 7 house rooms, 22 mini-games, and 10 destinations.';
    pointerHtml = `<div class="ios-a2hs-pointer ios-a2hs-pointer--down" aria-hidden="true">${renderPointerArrowSvg('down')}</div>`;
    stepsHtml = `
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderShareBoxSvg()}</span>
        <span>Tap the <strong>Share</strong> icon (square with up arrow) at the bottom of Safari. <em>If you only see <strong>...</strong> in the corner, tap <strong>...</strong> first, then tap <strong>Share</strong>.</em></span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderAddPlusBoxSvg()}</span>
        <span>Scroll down inside that menu and tap <strong>Add to Home Screen</strong>.</span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip ios-a2hs-icon-chip--matcha">${renderIcon('check', 18)}</span>
        <span>Tap <strong>Add</strong> in the top-right corner!</span>
      </li>
    `;
  } else if (kind === 'ios-ipad-safari') {
    anchor = 'top-right';
    title = 'Tap Share in the Top Toolbar';
    subtitle = 'Look at the top-right corner of iPad Safari to pin all 7 house rooms, 22 mini-games, and 10 destinations.';
    pointerHtml = `<div class="ios-a2hs-pointer ios-a2hs-pointer--up-right" aria-hidden="true">${renderPointerArrowSvg('up-right')}</div>`;
    stepsHtml = `
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderShareBoxSvg()}</span>
        <span>Tap the <strong>Share</strong> icon (square with up arrow) at the top right of Safari.</span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderAddPlusBoxSvg()}</span>
        <span>Tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</span>
      </li>
    `;
  } else if (kind === 'ios-chrome') {
    anchor = 'top-right';
    title = 'Tap Share in the Address Bar';
    subtitle = 'In Chrome on iPhone, Share sits at the top right of the URL bar.';
    pointerHtml = `<div class="ios-a2hs-pointer ios-a2hs-pointer--up-right" aria-hidden="true">${renderPointerArrowSvg('up-right')}</div>`;
    stepsHtml = `
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderShareBoxSvg()}</span>
        <span>Tap the <strong>Share</strong> icon at the top right of Chrome's address bar.</span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderAddPlusBoxSvg()}</span>
        <span>Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>. (Or copy the link and open it in Safari.)</span>
      </li>
    `;
  } else if (kind === 'ios-inapp') {
    anchor = 'center';
    title = 'Open This Link in Safari First';
    subtitle = 'In-app browsers (Messages, WhatsApp, Instagram, Telegram) hide the Add to Home Screen button.';
    stepsHtml = `
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderSafariCompassSvg()}</span>
        <span>Tap the <strong>Safari compass</strong> button in the bottom corner, OR tap <strong>Copy Link</strong> below and paste it into <strong>Safari</strong>.</span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderShareBoxSvg()}</span>
        <span>Once inside Safari, tap <strong>Share</strong> (square with up arrow) and choose <strong>Add to Home Screen</strong>.</span>
      </li>
    `;
  } else {
    anchor = 'center';
    title = 'Add Second Home to Your Phone';
    subtitle = 'Open this link in Safari on iPhone or iPad to pin all 7 house rooms, 22 mini-games, and 10 destinations in 10 seconds.';
    stepsHtml = `
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderSafariCompassSvg()}</span>
        <span>Open <strong>${esc(shareUrl.replace(/^https?:\/\//i, ''))}</strong> in <strong>Safari</strong> on iPhone or iPad.</span>
      </li>
      <li class="ios-a2hs-step">
        <span class="ios-a2hs-icon-chip">${renderShareBoxSvg()}</span>
        <span>Tap the <strong>Share</strong> icon (square with up arrow), then tap <strong>Add to Home Screen</strong>.</span>
      </li>
    `;
  }

  return `
    <div class="ios-a2hs-wrap" data-anchor="${esc(anchor)}">
      ${anchor === 'top-right' ? pointerHtml : ''}
      <div class="ios-a2hs-card">
        <div class="ios-a2hs-head">
          <div>
            <span class="ios-dl-badge">Quick 10-Second Setup</span>
            <h2 id="ios-a2hs-title" class="ios-a2hs-title">${esc(title)}</h2>
          </div>
          <button type="button" class="pebble-tool-btn ios-dl-close" data-action="close-homescreen-coach" aria-label="Close guide">
            ${renderIcon('close', 16)}
          </button>
        </div>
        <p class="ios-a2hs-sub">${esc(subtitle)}</p>
        <ol class="ios-a2hs-steps">
          ${stepsHtml}
        </ol>
        <div class="ios-a2hs-actions">
          <button type="button" class="cozy-btn cozy-btn--matcha ios-a2hs-btn" data-action="share-app-link">
            ${renderIcon('shareIos', 16)}
            <span>Share Link</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--butter ios-a2hs-btn" data-action="copy-app-link">
            ${renderIcon('link', 15)}
            <span>Copy Link</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--oat ios-a2hs-btn" data-action="close-homescreen-coach">
            <span>Got It</span>
          </button>
        </div>
      </div>
      ${anchor === 'bottom' ? pointerHtml : ''}
    </div>
  `;
}

export function renderIosDownloadModalHtml(_releaseInfo, opts = {}) {
  return renderHomeScreenCoachHtml({
    kind: opts.kind || getInstallBrowserKind(),
    url: opts.url || CLOUD_API_ORIGIN,
  });
}

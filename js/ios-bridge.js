// Second Home v5.2: Unified iOS Native Bridge, Thermal/Battery Governor & Download UI
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

import { renderIcon } from './icons.js';
import { getRoomConfig, PETS_CATALOG } from './catalog.js';

export const CLOUD_API_ORIGIN = 'https://honeycrumb-nook.honeycrumb.workers.dev';
export const IOS_PILL_DISMISS_KEY = 'sh_ios_pill_dismissed';

const DEFAULT_RELEASE_INFO = {
  version: '5.2.0',
  minIosVersion: '17.0',
  bundleId: 'com.honeycrumb.secondhome',
  appStoreUrl: '',
  testFlightUrl: '',
  ipaUrl: 'https://github.com/Ryan000319/honeycrumb-nook/releases/download/ios-latest/SecondHome.ipa',
  altStoreFeedUrl: `${CLOUD_API_ORIGIN}/ios/altstore.json`,
  releasesPageUrl: 'https://github.com/Ryan000319/honeycrumb-nook/releases',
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

export async function shareAppLink({ url = CLOUD_API_ORIGIN, title = 'Second Home', text = 'Join our cozy Second Home!' } = {}) {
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
  };

  const listeners = new Set();
  let batteryCleanup = null;
  let lastNotifiedKey = '';

  function computeProfile() {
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
      lowBattery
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
    // Cap 120Hz ProMotion displays at 60fps cleanly to halve GPU and battery draw.
    return {
      mode: 'nominal',
      targetFps: 60,
      minFrameMs: 15.5,
      maxDpr: 2,
      ambientPaused: state.reducedMotion,
      hapticsAllowed: true,
    };
  }

  function applyDomAttributes(profile) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (root) {
      const domMode = profile.mode === 'paused' ? (state.nativeThermalState === 'serious' || state.nativeThermalState === 'critical' ? 'cool' : state.userMode === 'saver' || state.nativeLowPower ? 'saver' : 'nominal') : profile.mode;
      root.dataset.powerMode = domMode;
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
    ].join('|');
    if (key === lastNotifiedKey) return;
    lastNotifiedKey = key;
    for (const fn of [...listeners]) {
      try {
        fn(profile, { ...state });
      } catch {
        // Isolate subscriber errors
      }
    }
  }

  function initBatteryObserver() {
    if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') return;
    if (batteryCleanup) return;
    let active = true;
    navigator.getBattery().then((battery) => {
      if (!active || !battery) return;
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
      return { ...state };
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
        return 'Battery Saver 30fps';
      }
      if (state.userMode === 'balanced') return 'Balanced 60fps';
      return 'Auto 60fps';
    },

    setUserMode(mode) {
      const next = ['auto', 'balanced', 'saver'].includes(mode) ? mode : 'auto';
      state.userMode = next;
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
      state.backgrounded = Boolean(flag);
      notify();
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
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          notify();
        });
      }
      if (typeof window !== 'undefined' && window.SecondHomeNative?.powerProfile) {
        governor.setNativePowerProfile(window.SecondHomeNative.powerProfile);
      } else {
        notify();
      }
    },

    destroy() {
      if (batteryCleanup) {
        batteryCleanup();
        batteryCleanup = null;
      }
      listeners.clear();
    },
  };

  return governor;
}

export const powerGovernor = createPowerGovernor();

/* ---------- Native Swift Bridge ---------- */

let bridgeCallbacks = {};
let snapshotTimer = null;
let lastSnapshotJson = '';
let bridgeInitialized = false;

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

export function triggerHaptic(kind = 'tap') {
  const gs = powerGovernor.getState();
  const profile = powerGovernor.getProfile();
  if (!gs.hapticsEnabled || !profile.hapticsAllowed) return false;
  if (isNativeIosApp()) {
    return postToNative('haptic', { kind: String(kind || 'tap') });
  }
  // Safe no-op on iOS Safari where navigator.vibrate is unsupported
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const ms = kind === 'celebrate' ? [18, 30, 22] : kind === 'nudge' ? [20, 40, 20] : 10;
      navigator.vibrate(ms);
      return true;
    }
  } catch {
    // Ignore vibration errors
  }
  return false;
}

function resolveNextAnniversary(state) {
  const list = Array.isArray(state?.anniversaries)
    ? state.anniversaries
    : Array.isArray(state?.calendar?.events)
      ? state.calendar.events
      : [];
  if (!list.length) return { title: '', days: -1 };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let best = null;

  for (const item of list) {
    if (!item || !item.date) continue;
    const raw = String(item.date);
    const parts = raw.split('-').map(Number);
    if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) continue;
    const nextDate = new Date(today.getFullYear(), parts[1] - 1, parts[2]);
    if (nextDate < today) {
      nextDate.setFullYear(today.getFullYear() + 1);
    }
    const diffDays = Math.round((nextDate - today) / 86400000);
    if (!best || diffDays < best.days) {
      best = {
        title: String(item.title || item.label || 'Special Day').slice(0, 40),
        days: diffDays,
      };
    }
  }
  return best || { title: '', days: -1 };
}

export function buildNativeSnapshot(state, meta = {}) {
  const roomId = state?.activeRoomId || 'bakery';
  const roomCfg = getRoomConfig(roomId);
  const jar = meta.jar || {};
  const activePetId = state?.pets?.activeId || state?.activePetId || 'pet_cat';
  const petCfg = PETS_CATALOG.find((p) => p.id === activePetId) || PETS_CATALOG[0] || { id: 'pet_cat', name: 'Miso' };
  const petCustomName = state?.pets?.names?.[activePetId] || state?.petNames?.[activePetId] || petCfg.name;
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

export function syncNativeSnapshot(state, meta = {}) {
  if (!isNativeIosApp()) return;
  if (snapshotTimer) clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(() => {
    snapshotTimer = null;
    try {
      const payload = buildNativeSnapshot(state, meta);
      const compareKey = JSON.stringify({ ...payload, updatedAt: 0 });
      if (compareKey === lastSnapshotJson && !meta.force) return;
      lastSnapshotJson = compareKey;
      postToNative('snapshot', payload);
    } catch {
      // Ignore snapshot serialization issues
    }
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
  const raw = Array.isArray(state?.anniversaries)
    ? state.anniversaries
    : Array.isArray(state?.calendar?.events)
      ? state.calendar.events
      : [];
  const items = raw
    .filter((a) => a && a.date && (a.title || a.label))
    .slice(0, 12)
    .map((a) => ({
      id: String(a.id || a.date),
      title: String(a.title || a.label).slice(0, 40),
      date: String(a.date).slice(0, 16),
    }));
  return postToNative('syncAnniversaries', {
    items,
    cozyDays: Math.max(1, Math.floor(Number(state?.cozyDays || 1))),
    partnerName: String(state?.partnerName || 'Maya').slice(0, 20),
  });
}

export function initIosBridge(callbacks = {}) {
  bridgeCallbacks = callbacks || {};
  initInstallPromptCapture();
  powerGovernor.init();

  if (typeof window !== 'undefined') {
    window.__shPower = powerGovernor;
    window.__shTriggerHaptic = triggerHaptic;

    window.__shReceiveNativeEvent = (type, payload = {}) => {
      try {
        switch (type) {
          case 'powerProfile':
            powerGovernor.setNativePowerProfile(payload);
            bridgeCallbacks.onPowerChange?.(powerGovernor.getProfile(), powerGovernor.getState());
            break;
          case 'lifecycle':
            powerGovernor.setBackgrounded(Boolean(payload?.phase === 'background'));
            bridgeCallbacks.onLifecycle?.(payload);
            break;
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
  let subtitle = 'Follow these quick taps so you can open Second Home like a real app.';
  let stepsHtml = '';
  let pointerHtml = '';

  if (kind === 'ios-safari') {
    anchor = 'bottom';
    title = 'Tap the Share Button Below';
    subtitle = 'Look straight down at the bottom bar of Safari.';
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
    subtitle = 'Look at the top-right corner of iPad Safari.';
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
    subtitle = 'Open this link in Safari on your iPhone or iPad to add it in 10 seconds.';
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

export function renderIosDownloadModalHtml(releaseInfo, opts = {}) {
  const info = { ...DEFAULT_RELEASE_INFO, ...(releaseInfo || {}) };
  const isIos = Boolean(opts.isIos ?? isIosDevice());
  const actions = [];

  if (info.appStoreUrl) {
    actions.push(`
      <a class="cozy-btn cozy-btn--terracotta ios-dl-cta" href="${esc(info.appStoreUrl)}" target="_blank" rel="noopener">
        ${renderIcon('download', 17)}
        <span>Download on App Store</span>
      </a>
    `);
  }
  if (info.testFlightUrl) {
    actions.push(`
      <a class="cozy-btn cozy-btn--sky ios-dl-cta" href="${esc(info.testFlightUrl)}" target="_blank" rel="noopener">
        ${renderIcon('appleApp', 17)}
        <span>Join TestFlight Beta</span>
      </a>
    `);
  }
  if (info.ipaUrl) {
    actions.push(`
      <a class="cozy-btn cozy-btn--butter ios-dl-cta" href="${esc(info.ipaUrl)}" target="_blank" rel="noopener">
        ${renderIcon('download', 17)}
        <span>Download .ipa (SideStore/AltStore)</span>
      </a>
    `);
    actions.push(`
      <a class="cozy-btn cozy-btn--oat ios-dl-cta" href="altstore://source?url=${encodeURIComponent(info.altStoreFeedUrl || DEFAULT_RELEASE_INFO.altStoreFeedUrl)}">
        ${renderIcon('widgetGrid', 16)}
        <span>Add AltStore / SideStore Source</span>
      </a>
    `);
  }

  const hasDirectBinary = actions.length > 0;
  const fallbackLinks = `
    <a class="cozy-btn cozy-btn--matcha ios-dl-cta" href="./ios" target="_blank" rel="noopener">
      ${renderIcon('appleApp', 16)}
      <span>Open Full iOS Page</span>
    </a>
    <a class="cozy-btn cozy-btn--oat ios-dl-cta" href="${esc(info.releasesPageUrl)}" target="_blank" rel="noopener">
      ${renderIcon('download', 16)}
      <span>GitHub Releases</span>
    </a>
  `;

  return `
    <div class="ios-dl-card">
      <div class="ios-dl-banner">
        <div class="ios-dl-banner__left">
          <img src="./assets/icons/apple-touch-icon-180.png" alt="Second Home iOS icon" width="52" height="52" class="ios-dl-appicon">
          <div>
            <span class="ios-dl-badge">iOS ${esc(info.minIosVersion)}+ | v${esc(info.version)}</span>
            <h1 id="ios-dl-title" class="ios-dl-title">Second Home for iOS</h1>
          </div>
        </div>
        <button type="button" class="pebble-tool-btn ios-dl-close" data-action="close-ios-download" aria-label="Close iOS download dialog">
          ${renderIcon('close', 16)}
        </button>
      </div>

      <p class="ios-dl-lead">
        Take our cozy home for two everywhere on iPhone and iPad with native Apple features and cool-running battery efficiency.
      </p>

      <div class="ios-dl-features">
        <div class="ios-dl-feat">
          <span class="ios-dl-feat__icon">${renderIcon('dynamicIsland', 22)}</span>
          <div>
            <strong>Dynamic Island</strong>
            <span>Live partner status, Cozy Days streak, and Dream Jar bar.</span>
          </div>
        </div>
        <div class="ios-dl-feat">
          <span class="ios-dl-feat__icon">${renderIcon('widgetGrid', 22)}</span>
          <div>
            <strong>Home &amp; Lock Widgets</strong>
            <span>Small, Medium, and Lock Screen comic ink widgets.</span>
          </div>
        </div>
        <div class="ios-dl-feat">
          <span class="ios-dl-feat__icon">${renderIcon('batteryLeaf', 22)}</span>
          <div>
            <strong>Cool &amp; Battery-Smart</strong>
            <span>60fps ProMotion cap, thermal guard, and instant pause.</span>
          </div>
        </div>
        <div class="ios-dl-feat">
          <span class="ios-dl-feat__icon">${renderIcon('bellNotify', 22)}</span>
          <div>
            <strong>Haptics, Siri &amp; Push</strong>
            <span>Core Haptics heartbeats, Siri nudges, and partner alerts.</span>
          </div>
        </div>
      </div>

      <div class="ios-dl-actions">
        <button type="button" class="cozy-btn cozy-btn--matcha ios-dl-cta" data-action="open-homescreen-coach">
          ${renderIcon('shareIos', 17)}
          <span>Add to Home Screen (No Computer)</span>
        </button>
        <button type="button" class="cozy-btn cozy-btn--sky ios-dl-cta" data-action="share-app-link">
          ${renderIcon('link', 16)}
          <span>Share Link</span>
        </button>
        ${hasDirectBinary ? actions.join('') : ''}
        ${fallbackLinks}
        <button type="button" class="cozy-btn cozy-btn--oat ios-dl-cta" data-action="copy-ios-page-link">
          ${renderIcon('link', 15)}
          <span>Copy Download Link</span>
        </button>
      </div>

      <div class="ios-dl-safari-box">
        <div class="ios-dl-safari-head">
          ${renderIcon('shareIos', 18)}
          <strong>${isIos ? 'Instant Install Right Now on iPhone' : 'Or Install Instantly from iPhone Safari'}</strong>
        </div>
        <ol class="ios-dl-steps">
          <li>Open Second Home in <strong>Safari</strong> on your iPhone or iPad.</li>
          <li>Tap the <strong>Share</strong> button, then tap <strong>Add to Home Screen</strong>.</li>
          <li>Launch full-screen with offline caching, ProMotion 60fps cap, and Battery Saver.</li>
        </ol>
      </div>
    </div>
  `;
}

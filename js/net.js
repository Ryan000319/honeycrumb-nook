// Honeycrumb Nook - Dual-Transport Co-Op Network Client (Cloudflare DO WebSocket + BroadcastChannel)
// Zero-dependency ES module supporting seamless 2-tab localhost and cross-device HTTPS sync.

export const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const PROTOCOL_VERSION = 1;
const STORAGE_ROOM_KEY = 'hcn_room_code';
const DEVICE_ID_KEY = 'second_home_device_id';
const HOST_TOKEN_PREFIX = 'second_home_host_token_';
const ROLE_HINT_PREFIX = 'second_home_role_';
const HOST_PIN_CACHE_PREFIX = 'second_home_host_pin_';
const SESSION_ROLE_KEY = 'hcn_tab_role';
const SESSION_TAB_ROLE_PREFIX = 'hcn_tab_role_';
const BC_CHANNEL_PREFIX = 'honeycrumb_room_';

const WS_PING_INTERVAL_MS = 15000;
const WS_WAKE_PONG_TIMEOUT_MS = 4500;
const WS_RECONNECT_BASE_MS = 1000;
const WS_RECONNECT_MAX_MS = 15000;
const CLOUD_RETRY_BASE_MS = 15000;
const CLOUD_RETRY_MAX_MS = 120000;
const HEALTH_TIMEOUT_MS = 3000;
const MAX_LAST_REMOTE_SEQ_ENTRIES = 64;
const WS_OUTBOX_MAX_PACKETS = 24;
const WS_OUTBOX_TYPES = new Set([
  'chat',
  'house_fx',
  'tv_sync',
  'room_interact',
  'living_home_sync',
  'state_sync',
]);

const BC_HEARTBEAT_INTERVAL_MS = 8000;
const BC_MOBILE_IDLE_HEARTBEAT_MS = 30000;
const BC_PEER_STALE_MS = 24000;

const MOVE_THROTTLE_MS = 16;
const GAME_CURSOR_THROTTLE_MS = 30;
const PET_DOUBLE_WINDOW_MS = 3500;
const PET_DOUBLE_COOLDOWN_MS = 2000;
const DEDUPE_MSG_TTL_MS = 30000;
const DEDUPE_MAX_ENTRIES = 500;
const CROSS_TRANSPORT_TTL_MS = 2500;
const TYPING_HEARTBEAT_MS = 2500;

const VALID_ROLES = new Set(['you', 'her']);
const NON_PET_ACTIONS = new Set(['rename', 'move', 'walk', 'idle']);

const MEMORY_HOST_TOKENS = new Map();
const MEMORY_HOST_PINS = new Map();
let memoryDeviceId = '';

function getRttBucket(rttMs) {
  if (typeof rttMs !== 'number' || !Number.isFinite(rttMs)) return 'unknown';
  if (rttMs < 90) return 'good';
  if (rttMs < 220) return 'fair';
  return 'poor';
}

function getOppositeRole(role) {
  return role === 'her' ? 'you' : 'her';
}

function normalizeRole(value) {
  if (typeof value !== 'string') return null;
  const lowered = value.trim().toLowerCase();
  return VALID_ROLES.has(lowered) ? lowered : null;
}

function normalizeRoomCode(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length < 4) return '';
  return cleaned.slice(0, 8);
}

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

function generateSenderId() {
  const bytes = randomBytes(8);
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return `p_${hex}`;
}

function generateDeviceId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `dev_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
  }
  const bytes = randomBytes(10);
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return `dev_${hex}`;
}

function safeStorageGet(storage, key) {
  try {
    return storage ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(storage, key, value) {
  try {
    if (storage) {
      storage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function safeStorageRemove(storage, key) {
  try {
    if (storage) {
      storage.removeItem(key);
    }
  } catch {
    // Ignore storage restrictions
  }
}

function isTouchMobileOrIPad() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const isIPadOS = /Macintosh/i.test(ua) && Number(navigator.maxTouchPoints || 0) > 1;
  const hasCoarsePointer =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;
  return isMobileUA || isIPadOS || (hasCoarsePointer && Number(navigator.maxTouchPoints || 0) > 0);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isEligiblePetAction(payload) {
  if (!isPlainObject(payload)) return true;
  const actionRaw = payload.action ?? payload.kind ?? payload.type;
  if (typeof actionRaw !== 'string' || !actionRaw.trim()) return true;
  return !NON_PET_ACTIONS.has(actionRaw.trim().toLowerCase());
}

function isGameCursorPacket(payload) {
  if (!isPlainObject(payload)) return false;
  if (payload.isCursor === true || payload.cursorOnly === true) return true;
  const tag = String(
    payload.kind ??
      payload.action ??
      payload.op ??
      payload.event ??
      payload.subType ??
      payload.packetType ??
      payload.type ??
      '',
  )
    .trim()
    .toLowerCase();
  return (
    tag === 'cursor' ||
    tag.endsWith('_cursor') ||
    tag.endsWith('_aim')
  );
}

function unwrapPayload(raw) {
  return isPlainObject(raw.payload) ? raw.payload : {};
}

function extractMsgId(raw, payload) {
  const id = raw.msgId ?? payload.msgId ?? payload.msg_id ?? payload.id ?? null;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

function buildCrossTransportKey(type, role, raw, payload) {
  const msgId = extractMsgId(raw, payload) || '';
  const seqVal = payload.seq ?? raw.seq;
  const seqPart = seqVal !== undefined && seqVal !== null && seqVal !== '' ? String(seqVal) : '';
  switch (type) {
    case 'chat':
      return `${type}|${role}|${msgId}|${String(payload.text ?? raw.text ?? '')}`;
    case 'emote':
      return `${type}|${role}|${String(payload.emoteId ?? payload.emote ?? raw.emoteId ?? raw.emote ?? '')}`;
    case 'typing':
      return `${type}|${role}|${Boolean(payload.active ?? payload.isTyping ?? payload.typing ?? raw.active ?? raw.typing)}`;
    case 'move':
      return `${type}|${role}|${seqPart}|${Math.round(Number(payload.x ?? raw.x ?? 0))}|${Math.round(Number(payload.y ?? raw.y ?? 0))}|${String(payload.roomId ?? payload.spotId ?? raw.roomId ?? raw.spotId ?? '')}|${String(payload.seatId ?? raw.seatId ?? '')}|${Boolean(payload.moving ?? raw.moving)}`;
    case 'room_interact':
      return `${type}|${role}|${String(payload.propId ?? raw.propId ?? '')}|${String(payload.roomId ?? raw.roomId ?? '')}`;
    case 'pet_action':
      return `${type}|${role}|${String(payload.action ?? payload.kind ?? raw.action ?? '')}|${String(payload.petId ?? raw.petId ?? '')}`;
    case 'pet_double':
      return `${type}|${String(payload.comboId ?? raw.comboId ?? '')}`;
    case 'coop_action':
      return `${type}|${role}|${String(payload.action ?? payload.kind ?? raw.action ?? '')}|${String(payload.spotId ?? payload.target ?? raw.spotId ?? '')}`;
    case 'face_react':
      return `${type}|${role}|${String(payload.faceId ?? payload.face ?? raw.faceId ?? raw.face ?? '')}`;
    case 'nudge':
      return `${type}|${role}|${String(payload.kind ?? payload.label ?? raw.kind ?? '')}`;
    case 'mood_update':
      return `${type}|${role}|${String(payload.moodId ?? payload.mood ?? raw.moodId ?? '')}`;
    case 'spinner_spin':
      return `${type}|${role}|${String(payload.result ?? payload.index ?? payload.seed ?? raw.result ?? '')}`;
    case 'game_invite':
      return `${type}|${role}|${String(payload.gameId ?? raw.gameId ?? '')}|${String(payload.action ?? payload.status ?? raw.action ?? '')}|${msgId}`;
    case 'game_sync': {
      const token = seqPart || (payload.turn !== undefined ? String(payload.turn) : '') || msgId || String(payload.x ?? raw.x ?? '');
      return `${type}|${role}|${String(payload.gameId ?? raw.gameId ?? '')}|${String(payload.kind ?? payload.action ?? payload.op ?? raw.kind ?? '')}|${token}`;
    }
    case 'voice_signal':
      return `${type}|${role}|${msgId || String(payload.kind ?? '')}|${String(raw.ts ?? '')}`;
    case 'tv_sync':
      return `${type}|${role}|${String(payload.action ?? '')}|${String(payload.videoId ?? '')}|${String(payload.updatedAt ?? raw.ts ?? '')}`;
    case 'tv_react':
      return `${type}|${role}|${String(payload.reactionId ?? '')}|${String(payload.xPct ?? '')}|${msgId}`;
    case 'focus_sync':
      return `${type}|${role}|${String(payload.action ?? '')}|${String(payload.endsAt ?? '')}|${String(payload.updatedAt ?? raw.ts ?? '')}`;
    case 'desk_sync':
      return `${type}|${role}|${String(payload.ownerRole ?? role)}|${String(payload.desk?.updatedAt ?? raw.ts ?? '')}`;
    case 'garden_sync':
      return `${type}|${role}|${String(payload.action ?? '')}|${String(payload.plotId ?? '')}|${String(payload.bouquetRoomId ?? '')}|${String(payload.plot?.updatedAt ?? raw.ts ?? '')}`;
    case 'house_fx':
      return `${type}|${role}|${String(payload.roomId ?? '')}|${String(payload.action ?? '')}|${msgId || String(raw.ts ?? '')}`;
    case 'living_home_sync':
      return `${type}|${role}|${String(payload.kind ?? payload.action ?? '')}|${String(payload.roomId ?? '')}|${msgId || String(payload.updatedAt ?? raw.ts ?? '')}`;
    case 'photobooth_sync':
      return `${type}|${role}|${String(payload.kind ?? '')}|${String(payload.stripId ?? '')}|${String(payload.index ?? '')}|${msgId || String(payload.updatedAt ?? raw.ts ?? '')}`;
    case 'presence':
      return `${type}|${role}|${Boolean((payload.online ?? raw.online) !== false)}|${String(payload.status ?? raw.status ?? '')}`;
    case 'state_sync': {
      let summary = '';
      try {
        summary = JSON.stringify(payload.roomState ?? payload.patch ?? payload.state ?? {});
        if (summary.length > 240) summary = summary.slice(0, 240);
      } catch {
        summary = 'patch';
      }
      return `${type}|${role}|${summary}`;
    }
    default:
      return `${type}|${role}|${seqPart || msgId}`;
  }
}

export function generateRoomCode() {
  const bytes = randomBytes(6);
  const len = ROOM_ALPHABET.length;
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += ROOM_ALPHABET[bytes[i] % len];
  }
  return code;
}

const NATIVE_CLOUD_ORIGIN = 'https://honeycrumb-nook.honeycrumb.workers.dev';

function isNativeIosShell() {
  if (typeof window === 'undefined') return false;
  if (window.SecondHomeNative && window.SecondHomeNative.isNative) return true;
  return window.location?.protocol === 'secondhome-app:';
}

function isMobileWebThermalTier() {
  if (typeof document !== 'undefined' && document.documentElement?.dataset?.thermalTier === 'mobile') {
    return true;
  }
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    if (/Macintosh/i.test(ua) && Number(navigator.maxTouchPoints || 0) > 1) return true;
  }
  if (typeof window !== 'undefined') {
    try {
      const coarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
      const minDim = Math.min(window.innerWidth || 999, window.innerHeight || 999);
      if (coarse && minDim <= 500) return true;
    } catch {
      // Ignore matchMedia errors
    }
  }
  return false;
}

function getNativeApiOrigin() {
  if (typeof window !== 'undefined') {
    const custom = window.SecondHomeNative?.apiOrigin;
    if (typeof custom === 'string' && /^https?:\/\//i.test(custom)) {
      return custom.replace(/\/+$/, '');
    }
  }
  return NATIVE_CLOUD_ORIGIN;
}

function resolveApiBaseUrl(options = {}, allowLocalDev = true) {
  if (typeof options.healthPath === 'string' && /^https?:\/\//i.test(options.healthPath)) {
    try {
      return new URL(options.healthPath).origin;
    } catch {
      return '';
    }
  }
  if (typeof options.baseUrl === 'string' && options.baseUrl) {
    return options.baseUrl.replace(/\/+$/, '');
  }
  if (isNativeIosShell()) {
    return getNativeApiOrigin();
  }
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    if (window.location.protocol === 'file:') return null;
    const host = window.location.hostname || '';
    if (host.endsWith('github.io')) {
      return NATIVE_CLOUD_ORIGIN;
    }
    if (!allowLocalDev && (host === '127.0.0.1' || host === 'localhost')) {
      return null;
    }
    return window.location.origin.replace(/\/+$/, '');
  }
  return null;
}

export function getDeviceId() {
  const win = typeof window !== 'undefined' ? window : null;
  const stored = safeStorageGet(win?.localStorage, DEVICE_ID_KEY);
  if (stored && stored.trim().length >= 8) {
    memoryDeviceId = stored.trim();
    return memoryDeviceId;
  }
  if (!memoryDeviceId) {
    memoryDeviceId = generateDeviceId();
  }
  safeStorageSet(win?.localStorage, DEVICE_ID_KEY, memoryDeviceId);
  return memoryDeviceId;
}

export function getHostToken(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return '';
  const win = typeof window !== 'undefined' ? window : null;
  const stored = safeStorageGet(win?.localStorage, `${HOST_TOKEN_PREFIX}${code}`);
  if (stored && stored.trim()) {
    const clean = stored.trim().toLowerCase();
    MEMORY_HOST_TOKENS.set(code, clean);
    return clean;
  }
  return MEMORY_HOST_TOKENS.get(code) || '';
}

export function setHostToken(roomCode, token) {
  const code = normalizeRoomCode(roomCode);
  const clean = typeof token === 'string' ? token.trim().toLowerCase() : '';
  if (!code || !clean) return '';
  MEMORY_HOST_TOKENS.set(code, clean);
  const win = typeof window !== 'undefined' ? window : null;
  safeStorageSet(win?.localStorage, `${HOST_TOKEN_PREFIX}${code}`, clean);
  return clean;
}

export function clearHostToken(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return;
  MEMORY_HOST_TOKENS.delete(code);
  MEMORY_HOST_PINS.delete(code);
  const win = typeof window !== 'undefined' ? window : null;
  safeStorageRemove(win?.localStorage, `${HOST_TOKEN_PREFIX}${code}`);
  safeStorageRemove(win?.sessionStorage, `${HOST_PIN_CACHE_PREFIX}${code}`);
}

export function getCachedHostPin(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return '';
  const mem = MEMORY_HOST_PINS.get(code);
  if (mem && /^\d{4}$/.test(mem)) return mem;
  const win = typeof window !== 'undefined' ? window : null;
  const stored = safeStorageGet(win?.sessionStorage, `${HOST_PIN_CACHE_PREFIX}${code}`);
  if (stored && /^\d{4}$/.test(stored.trim())) {
    MEMORY_HOST_PINS.set(code, stored.trim());
    return stored.trim();
  }
  return '';
}

function setCachedHostPinInternal(roomCode, pin) {
  const code = normalizeRoomCode(roomCode);
  const clean = typeof pin === 'string' ? pin.trim() : '';
  if (!code) return '';
  const win = typeof window !== 'undefined' ? window : null;
  if (!/^\d{4}$/.test(clean)) {
    MEMORY_HOST_PINS.delete(code);
    safeStorageRemove(win?.sessionStorage, `${HOST_PIN_CACHE_PREFIX}${code}`);
    return '';
  }
  MEMORY_HOST_PINS.set(code, clean);
  safeStorageSet(win?.sessionStorage, `${HOST_PIN_CACHE_PREFIX}${code}`, clean);
  return clean;
}

export function buildPartnerInviteUrl(roomCode, myRole = 'you', options = {}) {
  const partnerRole = getOppositeRole(normalizeRole(myRole) || 'you');
  const safeCode = normalizeRoomCode(roomCode) || String(roomCode || '').trim().toUpperCase();
  const isSplit = Boolean(options && options.split === true);
  const query = isSplit
    ? `?room=${encodeURIComponent(safeCode)}&role=${partnerRole}&split=1`
    : `?room=${encodeURIComponent(safeCode)}&invite=partner`;
  if (typeof window === 'undefined' || !window.location) {
    return query;
  }
  if (isNativeIosShell() || window.location.protocol === 'file:') {
    return `${getNativeApiOrigin()}/${query}`;
  }
  const hasOrigin = window.location.origin && window.location.origin !== 'null';
  const origin = hasOrigin
    ? window.location.origin
    : `${window.location.protocol}//${window.location.host || ''}`;
  const pathname = window.location.pathname || '/';
  return `${origin}${pathname}${query}`;
}

export async function fetchRoomState(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code || typeof fetch !== 'function') return null;
  const baseUrl = resolveApiBaseUrl(options, false);
  if (baseUrl === null) return null;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/state`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.ok ? data : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchRoomIdentity(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return { ok: false, error: 'invalid_room_code', code: '' };
  if (typeof fetch !== 'function') return { ok: false, offline: true, error: 'no_fetch', code };
  const baseUrl = resolveApiBaseUrl(options, true);
  if (baseUrl === null) return { ok: false, offline: true, error: 'offline', code };

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/identity`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.error || 'identity_fetch_failed',
        code,
      };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'invalid_response', code };
  } catch {
    return { ok: false, offline: true, error: 'network_error', code };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function claimRoomRole(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return { ok: false, error: 'invalid_room_code', code: '' };
  if (typeof fetch !== 'function') return { ok: false, offline: true, error: 'no_fetch', code };
  const baseUrl = resolveApiBaseUrl(options, true);
  if (baseUrl === null) return { ok: false, offline: true, error: 'offline', code };

  const requestedRole = normalizeRole(options.requestedRole ?? options.role) || 'you';
  const action = typeof options.action === 'string' && options.action.trim() ? options.action.trim().toLowerCase() : 'claim';
  const deviceId = typeof options.deviceId === 'string' && options.deviceId.trim() ? options.deviceId.trim() : getDeviceId();
  const displayName = typeof (options.displayName ?? options.name) === 'string'
    ? String(options.displayName ?? options.name).trim().slice(0, 24)
    : '';
  const hostToken = typeof options.hostToken === 'string'
    ? options.hostToken.trim().toLowerCase()
    : (requestedRole === 'you' ? getHostToken(code) : '');
  const hostPin = typeof options.hostPin === 'string' ? options.hostPin.trim() : '';

  const payload = {
    action,
    requestedRole,
    deviceId,
    displayName,
    takeover: Boolean(options.takeover),
  };
  if (hostToken) payload.hostToken = hostToken;
  if (hostPin) payload.hostPin = hostPin;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!data || typeof data !== 'object') {
      return { ok: false, status: res.status, error: 'invalid_response', code };
    }
    if (res.ok && data.ok && data.role === 'you') {
      if (typeof data.hostToken === 'string' && data.hostToken) {
        setHostToken(code, data.hostToken);
      }
      if (typeof data.hostPin === 'string' && data.hostPin) {
        setCachedHostPinInternal(code, data.hostPin);
      }
    }
    return { ...data, status: res.status };
  } catch {
    return { ok: false, offline: true, error: 'network_error', code };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function updateHostPin(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return { ok: false, error: 'invalid_room_code', code: '' };
  if (typeof fetch !== 'function') return { ok: false, offline: true, error: 'no_fetch', code };
  const baseUrl = resolveApiBaseUrl(options, true);
  if (baseUrl === null) return { ok: false, offline: true, error: 'offline', code };

  const hostToken = typeof options.hostToken === 'string' && options.hostToken.trim()
    ? options.hostToken.trim().toLowerCase()
    : getHostToken(code);
  const deviceId = typeof options.deviceId === 'string' && options.deviceId.trim()
    ? options.deviceId.trim()
    : getDeviceId();

  const body = {
    hostToken,
    deviceId,
    revokeOtherDevices: Boolean(options.revokeOtherDevices),
  };
  if (options.newPin !== undefined && options.newPin !== null && String(options.newPin).trim() !== '') {
    body.newPin = String(options.newPin).trim();
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!data || typeof data !== 'object') {
      return { ok: false, status: res.status, error: 'invalid_response', code };
    }
    if (res.ok && data.ok && typeof data.hostPin === 'string' && data.hostPin) {
      setCachedHostPinInternal(code, data.hostPin);
    }
    return { ...data, status: res.status };
  } catch {
    return { ok: false, offline: true, error: 'network_error', code };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchPhotoboothStrips(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code || typeof fetch !== 'function') return { ok: false, strips: [], offline: true };
  const baseUrl = resolveApiBaseUrl(options, false);
  if (baseUrl === null) return { ok: false, strips: [], offline: true };
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/photobooth`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, status: res.status, strips: [], error: data?.error || 'fetch_failed' };
    }
    return data;
  } catch {
    return { ok: false, strips: [], offline: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function savePhotoboothStrip(roomCode, stripPayload, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code || typeof fetch !== 'function') return { ok: false, offline: true };
  const baseUrl = resolveApiBaseUrl(options, true);
  if (baseUrl === null) return { ok: false, offline: true };
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/photobooth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(stripPayload || {}),
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, status: res.status, error: data?.error || 'save_failed' };
    }
    return data;
  } catch {
    return { ok: false, offline: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function deletePhotoboothStrip(roomCode, stripId, options = {}) {
  const code = normalizeRoomCode(roomCode);
  const cleanId = String(stripId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  if (!code || !cleanId || typeof fetch !== 'function') return { ok: false, offline: true };
  const baseUrl = resolveApiBaseUrl(options, true);
  if (baseUrl === null) return { ok: false, offline: true };
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/photobooth/${encodeURIComponent(cleanId)}`, {
      method: 'DELETE',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, status: res.status, error: data?.error || 'delete_failed' };
    }
    return data;
  } catch {
    return { ok: false, offline: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class RoomNet {
  constructor(options = {}) {
    const win = typeof window !== 'undefined' ? window : null;
    const params = win && win.location ? new URLSearchParams(win.location.search) : new URLSearchParams();

    const urlRoom = normalizeRoomCode(params.get('room') || '');
    const urlRole = normalizeRole(params.get('role') || '');
    const urlInvite = (params.get('invite') || '').trim().toLowerCase();
    const urlSplit = params.get('split') === '1' || params.get('split') === 'true';
    const optRoom = normalizeRoomCode(options.roomCode || '');
    const optRole = normalizeRole(options.role || '');
    const optSavedRole = normalizeRole(options.savedRole || '');

    const storedRoom = normalizeRoomCode(safeStorageGet(win?.localStorage, STORAGE_ROOM_KEY) || '');

    // Public identity & connection state
    this.deviceId = getDeviceId();
    this.senderId = generateSenderId();
    this.roomCode = urlRoom || optRoom || storedRoom || generateRoomCode();
    this.hadUrlRoom = Boolean(urlRoom);
    this.hadUrlRole = Boolean(urlRole);
    this.isPartnerInvite = urlInvite === 'partner';

    const savedSplitRole = normalizeRole(
      safeStorageGet(win?.sessionStorage, `${SESSION_TAB_ROLE_PREFIX}${this.roomCode}`) || '',
    );
    this.isSplitTab = Boolean(urlSplit || (savedSplitRole && !urlInvite));
    if (urlSplit && urlRole) {
      safeStorageSet(win?.sessionStorage, `${SESSION_TAB_ROLE_PREFIX}${this.roomCode}`, urlRole);
    }

    const storedRoleHint = normalizeRole(
      safeStorageGet(win?.localStorage, `${ROLE_HINT_PREFIX}${this.roomCode}`) || '',
    );
    const savedTabRole = normalizeRole(safeStorageGet(win?.sessionStorage, SESSION_ROLE_KEY) || '');
    const hasLocalHostToken = !this.isSplitTab && Boolean(getHostToken(this.roomCode));

    this.hasExplicitRoleChoice = Boolean(
      (this.isSplitTab && (urlRole || savedSplitRole)) ||
      optRole ||
      hasLocalHostToken ||
      this.isPartnerInvite ||
      urlRole ||
      storedRoleHint,
    );

    if (this.isSplitTab && (urlRole || savedSplitRole)) {
      this.role = urlRole || savedSplitRole;
      this.explicitRole = this.role;
      this._initialRoleSource = 'split_tab';
    } else if (optRole) {
      this.role = optRole;
      this.explicitRole = optRole;
      this._initialRoleSource = 'init';
    } else if (hasLocalHostToken) {
      // Trusted Host device always auto-recognizes as Host ('you'), even if opening an invite link
      this.role = 'you';
      this.explicitRole = 'you';
      this._initialRoleSource = 'init';
    } else if (this.isPartnerInvite) {
      this.role = 'her';
      this.explicitRole = 'her';
      this._initialRoleSource = 'init';
    } else if (urlRole) {
      this.role = urlRole;
      this.explicitRole = urlRole;
      this._initialRoleSource = 'init';
    } else if (storedRoleHint) {
      this.role = storedRoleHint;
      this.explicitRole = storedRoleHint;
      this._initialRoleSource = 'init';
    } else if (optSavedRole) {
      this.role = optSavedRole;
      this.explicitRole = optSavedRole;
      this._initialRoleSource = 'saved_state';
    } else {
      this.role = savedTabRole || 'you';
      this.explicitRole = this.role;
      this._initialRoleSource = 'init';
    }

    this.hostVerified = false;
    this.authRequired = false;
    this._pendingHostPin = '';
    this._pendingTakeover = false;
    this.wsConnected = false;
    this.partnerOnline = false;
    this.peers = { you: null, her: null };
    this.transportMode = 'connecting'; // 'cloud' | 'local-tabs' | 'connecting'

    // Configuration
    this._wsBase = typeof options.wsBase === 'string' ? options.wsBase : '';
    this._apiBase = typeof options.baseUrl === 'string' ? options.baseUrl.replace(/\/+$/, '') : '';
    this._healthUrl = typeof options.healthPath === 'string'
      ? options.healthPath
      : (isNativeIosShell() ? `${getNativeApiOrigin()}/api/health` : '/api/health');
    this._getRoomStateSummary =
      typeof options.getRoomStateSummary === 'function' ? options.getRoomStateSummary : null;
    this._lastHelloSummary = options.initialStateSummary ?? null;
    this._displayName = typeof options.name === 'string' ? options.name.trim().slice(0, 24) : '';

    // Internal connection and lifecycle state
    this._joinedAt = Date.now();
    this._msgSeq = 0;
    this._disconnected = true;
    this._ws = null;
    this._bc = null;
    this._hadWsOpen = false;
    this._permanentlyLocalOnly = false;
    this._cloudBackendAvailable = null; // null = unknown, true = cloud, false = temporarily unavailable (backoff retry)
    this._cloudRetryAttempts = 0;
    this._cloudRetryTimer = null;
    this._healthCheckPromise = null;
    this._reconnectAttempts = 0;
    this._reconnectTimer = null;
    this._pingTimer = null;
    this._wakePongTimer = null;
    this._lastPongAt = 0;
    this._lastPingSentAt = 0;
    this.rttMs = null;
    this._lastEmittedRttMs = null;
    this._lastEmittedRttBucket = null;
    this._roomStateRev = 0;
    this._moveSeq = 0;
    this._gameSeq = 0;
    this._cursorSeq = 0;
    this._lastRemoteSeq = new Map();
    this._wsOutbox = [];
    this._bcHeartbeatTimer = null;
    this._bcHeartbeatIntervalMs = 0;

    // Presence and peer tracking
    this._myStatus = 'online';
    this._myExtra = {};
    this._bcPeers = new Map(); // senderId -> { role, lastSeen }
    this._roleAssignedEmitted = false;

    // Event emitter registry
    this._listeners = new Map();

    // Deduplication and ordering state
    this._seenMsgIds = new Map(); // msgId -> ts
    this._crossTransport = new Map(); // `${source}|${key}` -> { count, ts }
    this._lastRemoteTs = new Map(); // `${type}|${role}|${senderId}` -> ts

    // Throttling state
    this._lastMoveSentAt = 0;
    this._moveTimer = null;
    this._pendingMove = null;
    this._lastMoveMoving = false;
    this._lastMoveRoom = undefined;
    this._lastMoveRoomId = undefined;
    this._lastMoveSpotId = undefined;
    this._lastMoveScene = undefined;
    this._lastMoveZone = undefined;

    this._lastGameCursorSentAt = 0;
    this._gameCursorTimer = null;
    this._pendingGameCursor = null;

    this._lastTypingActive = false;
    this._lastTypingSentAt = 0;

    // Local pet_double fallback tracking (used when wsConnected === false)
    this._recentPetActions = new Map(); // role -> { role, senderId, action, payload, ts }
    this._lastPetDoubleAt = 0;

    // Persist room code + tab role (never overwrite Host localStorage when in split tab)
    if (!this.isSplitTab) {
      safeStorageSet(win?.localStorage, STORAGE_ROOM_KEY, this.roomCode);
    }
    safeStorageSet(win?.sessionStorage, SESSION_ROLE_KEY, this.role);
    this._syncBrowserUrl();

    // Bound lifecycle handlers
    this._onVisibilityChange = this._handleVisibilityChange.bind(this);
    this._onOnline = this._handleOnline.bind(this);
    this._onOffline = this._handleOffline.bind(this);
    this._onPageShow = this._handlePageShow.bind(this);
    this._onPageHide = this._handlePageHide.bind(this);
    this._lifecycleBound = false;

    if (options.autoConnect === true) {
      this.connect();
    }
  }

  /* ========================================================================
     Event Emitter API
     ======================================================================== */

  on(eventName, handler) {
    if (typeof eventName !== 'string' || typeof handler !== 'function') {
      return () => {};
    }
    let set = this._listeners.get(eventName);
    if (!set) {
      set = new Set();
      this._listeners.set(eventName, set);
    }
    set.add(handler);
    return () => {
      this.off(eventName, handler);
    };
  }

  off(eventName, handler) {
    const set = this._listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      this._listeners.delete(eventName);
    }
  }

  _emit(eventName, payload) {
    const set = this._listeners.get(eventName);
    if (!set || set.size === 0) return;
    for (const handler of [...set]) {
      try {
        handler(payload);
      } catch {
        // Isolate subscriber exceptions so transport stays healthy
      }
    }
  }

  _clonePeers() {
    return {
      you: this.peers.you
        ? { ...this.peers.you, extra: isPlainObject(this.peers.you.extra) ? { ...this.peers.you.extra } : {} }
        : null,
      her: this.peers.her
        ? { ...this.peers.her, extra: isPlainObject(this.peers.her.extra) ? { ...this.peers.her.extra } : {} }
        : null,
    };
  }

  _emitStatus() {
    this._lastEmittedRttMs = this.rttMs;
    this._lastEmittedRttBucket = getRttBucket(this.rttMs);
    this._emit('status', {
      roomCode: this.roomCode,
      role: this.role,
      senderId: this.senderId,
      deviceId: this.deviceId,
      hostVerified: this.hostVerified,
      authRequired: this.authRequired,
      isSplitTab: this.isSplitTab,
      isPartnerInvite: this.isPartnerInvite,
      wsConnected: this.wsConnected,
      partnerOnline: this.partnerOnline,
      transportMode: this.transportMode,
      rttMs: this.rttMs,
      peers: this._clonePeers(),
    });
  }

  /* ========================================================================
     Host / Partner Identity & Role API
     ======================================================================== */

  _getApiOptions(extra = {}) {
    return {
      healthPath: this._healthUrl,
      baseUrl: this._apiBase || undefined,
      ...extra,
    };
  }

  getDeviceId() {
    if (!this.deviceId) {
      this.deviceId = getDeviceId();
    }
    return this.deviceId;
  }

  getHostToken(code = this.roomCode) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return '';
    if (this.isSplitTab && this.role === 'her' && normalized === this.roomCode) {
      return '';
    }
    return getHostToken(normalized);
  }

  setHostToken(code = this.roomCode, token = '') {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized || this.isSplitTab) return '';
    return setHostToken(normalized, token);
  }

  clearHostToken(code = this.roomCode) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return;
    if (normalized === this.roomCode) {
      this.hostVerified = false;
    }
    if (this.isSplitTab) return;
    clearHostToken(normalized);
  }

  getCachedHostPin(code = this.roomCode) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return '';
    if (normalized === this.roomCode && this.role === 'her') {
      return '';
    }
    return getCachedHostPin(normalized);
  }

  setCachedHostPin(code = this.roomCode, pin = '') {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return '';
    if (normalized === this.roomCode && this.role === 'her') {
      return '';
    }
    return setCachedHostPinInternal(normalized, pin);
  }

  hasTrustedHostToken(code = this.roomCode) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized || this.isSplitTab) return false;
    return Boolean(getHostToken(normalized));
  }

  async fetchRoomIdentity(code = this.roomCode, opts = {}) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    return fetchRoomIdentity(normalized, this._getApiOptions(opts));
  }

  hasStoredRoleHint(code = this.roomCode) {
    const win = typeof window !== 'undefined' ? window : null;
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return false;
    return Boolean(normalizeRole(safeStorageGet(win?.localStorage, `${ROLE_HINT_PREFIX}${normalized}`) || ''));
  }

  async claimRoomRole(code = this.roomCode, opts = {}) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return { ok: false, error: 'invalid_room_code', code: '' };

    const targetRole = normalizeRole(opts.requestedRole ?? opts.role) || 'you';
    const tokenToSend =
      typeof opts.hostToken === 'string'
        ? opts.hostToken
        : targetRole === 'you'
          ? this.getHostToken(normalized)
          : '';

    const result = await claimRoomRole(
      normalized,
      this._getApiOptions({
        ...opts,
        requestedRole: targetRole,
        deviceId: this.getDeviceId(),
        displayName: opts.displayName ?? opts.name ?? this._displayName,
        hostToken: tokenToSend,
      }),
    );

    if (result && result.ok) {
      const win = typeof window !== 'undefined' ? window : null;
      const verifiedRole = normalizeRole(result.role) || targetRole;
      if (verifiedRole === 'you') {
        if (typeof result.hostToken === 'string' && result.hostToken) {
          this.setHostToken(normalized, result.hostToken);
        }
        if (typeof result.hostPin === 'string' && result.hostPin) {
          setCachedHostPinInternal(normalized, result.hostPin);
        }
      }
      if (!this.isSplitTab) {
        safeStorageSet(win?.localStorage, `${ROLE_HINT_PREFIX}${normalized}`, verifiedRole);
      }

      const shouldApply = opts.apply !== false && (opts.connect === true || normalized === this.roomCode);
      if (shouldApply) {
        if (normalized !== this.roomCode) {
          this.switchRoomCode(normalized, {
            role: verifiedRole,
            source: 'user_claim',
            hostPin: verifiedRole === 'you' ? (opts.hostPin || '') : '',
            takeover: Boolean(opts.takeover),
          });
          if (verifiedRole === 'you') {
            this.hostVerified = Boolean(result.hostVerified);
          }
        } else {
          this.hostVerified = verifiedRole === 'you' && Boolean(result.hostVerified);
          this.authRequired = false;
          this.setDesiredRole(verifiedRole, {
            source: 'user_claim',
            reconnect: opts.reconnect !== false,
            hostPin: verifiedRole === 'you' ? (opts.hostPin || '') : '',
            takeover: Boolean(opts.takeover),
          });
        }
      }

      this._emit('identity_updated', {
        roomCode: normalized,
        role: verifiedRole,
        hostVerified: verifiedRole === 'you' && Boolean(result.hostVerified),
        hostPin: verifiedRole === 'you' ? (result.hostPin || this.getCachedHostPin(normalized)) : '',
        hostName: result.hostName || '',
        partnerName: result.partnerName || '',
        created: Boolean(result.created),
        migratedLegacy: Boolean(result.migratedLegacy),
      });
    }

    return result;
  }

  async updateHostPin(code = this.roomCode, opts = {}) {
    const normalized = normalizeRoomCode(code || this.roomCode);
    if (!normalized) return { ok: false, error: 'invalid_room_code', code: '' };

    const result = await updateHostPin(
      normalized,
      this._getApiOptions({
        ...opts,
        hostToken: typeof opts.hostToken === 'string' ? opts.hostToken : this.getHostToken(normalized),
        deviceId: this.getDeviceId(),
      }),
    );

    if (result && result.ok && typeof result.hostPin === 'string' && result.hostPin) {
      setCachedHostPinInternal(normalized, result.hostPin);
      this._emit('identity_updated', {
        roomCode: normalized,
        role: this.role,
        hostVerified: this.hostVerified,
        hostPin: result.hostPin,
        trustedDeviceCount: result.trustedDeviceCount,
      });
    }

    return result;
  }

  setDesiredRole(role, opts = {}) {
    const nextRole = normalizeRole(role);
    if (!nextRole) return false;

    const source = typeof opts.source === 'string' && opts.source ? opts.source : 'user_claim';
    const win = typeof window !== 'undefined' ? window : null;

    this.explicitRole = nextRole;
    this.authRequired = false;
    this.isPartnerInvite = false;
    this._pendingHostPin =
      nextRole === 'you' && typeof opts.hostPin === 'string' ? opts.hostPin.trim() : '';
    this._pendingTakeover = Boolean(opts.takeover);

    if (nextRole === 'her') {
      this.hostVerified = false;
    }

    if (this.isSplitTab) {
      safeStorageSet(win?.sessionStorage, `${SESSION_TAB_ROLE_PREFIX}${this.roomCode}`, nextRole);
    } else {
      safeStorageSet(win?.localStorage, `${ROLE_HINT_PREFIX}${this.roomCode}`, nextRole);
    }

    this._applyAssignedRole(nextRole, source, null);
    this._syncBrowserUrl(true);

    if (!this._disconnected) {
      if (!isNativeIosShell()) {
        this._sendBcHello();
      }
      if (
        opts.reconnect !== false &&
        !this._permanentlyLocalOnly &&
        this._cloudBackendAvailable !== false
      ) {
        this._forceReconnectNow();
      }
    }

    return true;
  }

  /* ========================================================================
     URL & Lifecycle Helpers
     ======================================================================== */

  _syncBrowserUrl(cleanInvite = false) {
    if (typeof window === 'undefined' || !window.location || !window.history) return;
    if (window.location.protocol === 'file:' || window.location.origin === 'null') return;
    try {
      const url = new URL(window.location.href);
      const hadRole = url.searchParams.has('role');
      const hadInvite = cleanInvite && url.searchParams.has('invite');
      const hadSplit = cleanInvite && url.searchParams.has('split');
      const currentRoom = url.searchParams.get('room');
      if (hadRole || hadInvite || hadSplit || currentRoom !== this.roomCode) {
        url.searchParams.set('room', this.roomCode);
        url.searchParams.delete('role');
        if (cleanInvite) {
          url.searchParams.delete('invite');
          url.searchParams.delete('split');
        }
        const nextRelative = `${url.pathname}${url.search}${url.hash}`;
        window.history.replaceState(window.history.state, '', nextRelative);
      }
    } catch {
      // Ignore history restrictions in sandboxed environments
    }
  }

  _bindLifecycleListeners() {
    if (this._lifecycleBound || typeof window === 'undefined') return;
    this._lifecycleBound = true;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
    window.addEventListener('online', this._onOnline);
    window.addEventListener('offline', this._onOffline);
    window.addEventListener('pageshow', this._onPageShow);
    window.addEventListener('pagehide', this._onPageHide);
    window.addEventListener('beforeunload', this._onPageHide);
  }

  _unbindLifecycleListeners() {
    if (!this._lifecycleBound || typeof window === 'undefined') return;
    this._lifecycleBound = false;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
    window.removeEventListener('online', this._onOnline);
    window.removeEventListener('offline', this._onOffline);
    window.removeEventListener('pageshow', this._onPageShow);
    window.removeEventListener('pagehide', this._onPageHide);
    window.removeEventListener('beforeunload', this._onPageHide);
  }

  _handleVisibilityChange() {
    if (this._disconnected) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      this._handleAppWakeup();
    } else if (typeof document !== 'undefined' && document.hidden) {
      this._clearPingTimer();
      this._clearBcHeartbeatTimer();
      this._clearReconnectTimer();
      this._clearWakePongTimer();
      this._clearCloudRetryTimer();
    }
  }

  _handlePageShow(event) {
    if (this._disconnected) return;
    if (event && event.persisted) {
      this._handleAppWakeup();
    }
  }

  _handleOnline() {
    if (this._disconnected || this._permanentlyLocalOnly || this.authRequired) return;
    if (this._cloudBackendAvailable === false) {
      this._cloudRetryAttempts = 0;
      this._retryCloudNow();
      return;
    }
    this._reconnectAttempts = 0;
    this._clearReconnectTimer();
    if (!this.wsConnected) {
      this._openWebSocket();
    } else {
      this._probeLiveSocket();
    }
  }

  _handleOffline() {
    if (this._disconnected) return;
    if (this.wsConnected) {
      this._closeWebSocket(false);
      this.wsConnected = false;
      this._emitStatus();
    }
  }

  _handlePageHide() {
    if (this._disconnected) return;
    this._postBcRaw({
      v: PROTOCOL_VERSION,
      type: 'bye',
      roomCode: this.roomCode,
      senderId: this.senderId,
      role: this.role,
      ts: Date.now(),
      payload: {},
    });
  }

  _handleAppWakeup() {
    if (!isNativeIosShell()) {
      // Re-announce presence on local BroadcastChannel
      this._postBcRaw({
        v: PROTOCOL_VERSION,
        type: 'bc_heartbeat',
        roomCode: this.roomCode,
        senderId: this.senderId,
        role: this.role,
        ts: Date.now(),
        payload: {
          status: this._myStatus,
          name: this._displayName,
          extra: this._myExtra,
        },
      });
      if (!this._bcHeartbeatTimer) {
        this._startBcHeartbeat();
      }
    }

    if (this._permanentlyLocalOnly || this.authRequired) return;
    if (this._cloudBackendAvailable === false) {
      this._cloudRetryAttempts = 0;
      this._retryCloudNow();
      return;
    }

    const ws = this._ws;
    if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
      this._reconnectAttempts = 0;
      this._clearReconnectTimer();
      this._openWebSocket();
      return;
    }

    if (ws.readyState === WebSocket.OPEN) {
      if (!this._pingTimer) {
        this._startPingTimer();
      }
      // iOS Safari can leave a backgrounded socket half-open; probe with raw ping
      this._probeLiveSocket();
    }
  }

  _probeLiveSocket() {
    const ws = this._ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const pingSentAt = Date.now();
    try {
      ws.send('ping');
    } catch {
      this._forceReconnectNow();
      return;
    }
    this._clearWakePongTimer();
    this._wakePongTimer = setTimeout(() => {
      this._wakePongTimer = null;
      if (this._disconnected || this._ws !== ws) return;
      if (this._lastPongAt < pingSentAt) {
        this._forceReconnectNow();
      }
    }, WS_WAKE_PONG_TIMEOUT_MS);
  }

  _forceReconnectNow() {
    this._closeWebSocket(false);
    this.wsConnected = false;
    this._reconnectAttempts = 0;
    this._clearReconnectTimer();
    if (!this._disconnected && !this._permanentlyLocalOnly && !this.authRequired && this._cloudBackendAvailable !== false) {
      this._openWebSocket();
    }
    this._emitStatus();
  }

  /* ========================================================================
     Connection Lifecycle: connect / disconnect / switchRoomCode
     ======================================================================== */

  connect() {
    const wasDisconnected = this._disconnected;
    this._disconnected = false;
    this._bindLifecycleListeners();

    const now = Date.now();
    this.peers[this.role] = {
      senderId: this.senderId,
      clientId: this.senderId,
      role: this.role,
      name: this._displayName,
      online: true,
      status: this._myStatus,
      extra: { ...this._myExtra },
      lastSeen: now,
    };

    if (!isNativeIosShell()) {
      // Open BroadcastChannel for instant local-tab sync on web
      this._openBroadcastChannel();
      this._startBcHeartbeat();
    }

    // Emit initial role once on boot
    if (!this._roleAssignedEmitted) {
      this._roleAssignedEmitted = true;
      this._emit('role_assigned', {
        role: this.role,
        previousRole: null,
        explicit: Boolean(this.explicitRole),
        source: this._initialRoleSource || 'init',
        peers: this._clonePeers(),
        roomCode: this.roomCode,
      });
    }

    if (!isNativeIosShell()) {
      // Announce ourselves to any open local tabs right away
      this._sendBcHello();
    }

    // Determine whether WebSocket cloud transport should be attempted
    const isFileProtocol = typeof window !== 'undefined' && window.location?.protocol === 'file:';
    const hasWebSocket = typeof WebSocket !== 'undefined';

    if (isFileProtocol || !hasWebSocket) {
      this._permanentlyLocalOnly = true;
      this._cloudBackendAvailable = false;
      this.wsConnected = false;
      this.transportMode = 'local-tabs';
      this._emitStatus();
      return;
    }

    if (this._cloudBackendAvailable === false) {
      this.wsConnected = false;
      this.transportMode = 'local-tabs';
      this._emitStatus();
      this._scheduleCloudRetry();
      return;
    }

    if (this.authRequired) {
      this._emitStatus();
      return;
    }

    if (wasDisconnected || !this._ws || this._ws.readyState === WebSocket.CLOSED) {
      this.transportMode = this._cloudBackendAvailable === true ? 'cloud' : 'connecting';
      this._emitStatus();
      this._openWebSocket();
    } else {
      this._emitStatus();
    }
  }

  disconnect() {
    if (this._disconnected && !this._ws && !this._bc) return;
    this._disconnected = true;

    this._clearAllTimers();
    this._unbindLifecycleListeners();

    this._postBcRaw({
      v: PROTOCOL_VERSION,
      type: 'bye',
      roomCode: this.roomCode,
      senderId: this.senderId,
      role: this.role,
      ts: Date.now(),
      payload: {},
    });

    this._closeBroadcastChannel();
    this._closeWebSocket(true);

    this.wsConnected = false;
    this.partnerOnline = false;
    this.rttMs = null;
    this._lastEmittedRttMs = null;
    this._lastEmittedRttBucket = null;
    this._roomStateRev = 0;
    this.peers = { you: null, her: null };
    this._bcPeers.clear();
    this._lastRemoteSeq.clear();
    this._lastRemoteTs.clear();
    this._recentPetActions.clear();
    this._wsOutbox = [];
    this._emitStatus();
  }

  switchRoomCode(newCode, opts = {}) {
    const normalized = normalizeRoomCode(newCode);
    if (!normalized) return null;

    const requestedRole = normalizeRole(opts.role ?? opts.requestedRole);
    if (normalized === this.roomCode && !this._disconnected) {
      if (requestedRole && requestedRole !== this.role) {
        this.setDesiredRole(requestedRole, {
          source: opts.source || 'user_claim',
          hostPin: opts.hostPin || '',
          takeover: Boolean(opts.takeover),
          reconnect: true,
        });
      } else {
        this._syncBrowserUrl();
      }
      return this.roomCode;
    }

    const wasActive = !this._disconnected;
    const win = typeof window !== 'undefined' ? window : null;

    // Notify peers on the old room before leaving
    this._postBcRaw({
      v: PROTOCOL_VERSION,
      type: 'bye',
      roomCode: this.roomCode,
      senderId: this.senderId,
      role: this.role,
      ts: Date.now(),
      payload: {},
    });

    this._clearThrottleAndPending();
    this._clearReconnectTimer();
    this._clearCloudRetryTimer();
    this._clearPingTimer();
    this._clearWakePongTimer();
    this._closeBroadcastChannel();
    this._closeWebSocket(true);

    this.roomCode = normalized;
    this.hostVerified = false;
    this.authRequired = false;
    this.isPartnerInvite = false;
    this._pendingHostPin = typeof opts.hostPin === 'string' ? opts.hostPin.trim() : '';
    this._pendingTakeover = Boolean(opts.takeover);

    if (requestedRole) {
      this.role = requestedRole;
      this.explicitRole = requestedRole;
      this._initialRoleSource = opts.source || 'user_claim';
    } else if (!this.isSplitTab && getHostToken(normalized)) {
      this.role = 'you';
      this.explicitRole = 'you';
      this._initialRoleSource = 'init';
    } else if (!this.isSplitTab) {
      const hint = normalizeRole(safeStorageGet(win?.localStorage, `${ROLE_HINT_PREFIX}${normalized}`) || '');
      if (hint) {
        this.role = hint;
        this.explicitRole = hint;
      }
      this._initialRoleSource = opts.source || 'init';
    } else {
      this._initialRoleSource = 'split_tab';
    }

    this.wsConnected = false;
    this.partnerOnline = false;
    this.rttMs = null;
    this._lastEmittedRttMs = null;
    this._lastEmittedRttBucket = null;
    this._roomStateRev = 0;
    this.peers = { you: null, her: null };
    this._bcPeers.clear();
    this._seenMsgIds.clear();
    this._crossTransport.clear();
    this._lastRemoteTs.clear();
    this._lastRemoteSeq.clear();
    this._wsOutbox = [];
    this._moveSeq = 0;
    this._gameSeq = 0;
    this._cursorSeq = 0;
    this._lastMoveSentAt = 0;
    this._lastMoveMoving = false;
    this._lastMoveRoom = undefined;
    this._lastMoveRoomId = undefined;
    this._lastMoveSpotId = undefined;
    this._lastMoveScene = undefined;
    this._lastMoveZone = undefined;
    this._lastGameCursorSentAt = 0;
    this._lastTypingActive = false;
    this._lastTypingSentAt = 0;
    this._recentPetActions.clear();
    this._lastPetDoubleAt = 0;
    this._reconnectAttempts = 0;
    this._joinedAt = Date.now();
    this._roleAssignedEmitted = false;

    if (win && !this.isSplitTab) {
      safeStorageSet(win.localStorage, STORAGE_ROOM_KEY, this.roomCode);
      safeStorageSet(win.localStorage, `${ROLE_HINT_PREFIX}${this.roomCode}`, this.role);
    }
    safeStorageSet(win?.sessionStorage, SESSION_ROLE_KEY, this.role);
    this._syncBrowserUrl(true);

    if (wasActive) {
      this._disconnected = true;
      this.connect();
    } else {
      this._emitStatus();
    }

    return this.roomCode;
  }

  async registerIosDevice(payload = {}) {
    const code = normalizeRoomCode(this.roomCode);
    if (!code || typeof fetch !== 'function') return { ok: false };
    let baseUrl = '';
    if (typeof this._healthUrl === 'string' && /^https?:\/\//i.test(this._healthUrl)) {
      try {
        baseUrl = new URL(this._healthUrl).origin;
      } catch {
        baseUrl = '';
      }
    } else if (isNativeIosShell()) {
      baseUrl = getNativeApiOrigin();
    } else if (typeof window !== 'undefined' && window.location?.hostname?.endsWith('github.io')) {
      baseUrl = NATIVE_CLOUD_ORIGIN;
    }
    try {
      const res = await fetch(`${baseUrl}/api/room/${encodeURIComponent(code)}/ios/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: payload.role || this.role,
          clientId: payload.clientId || this.senderId,
          apnsToken: payload.apnsToken || '',
          liveActivityToken: payload.liveActivityToken || '',
          bundleId: payload.bundleId || 'com.honeycrumb.secondhome',
          sandbox: Boolean(payload.sandbox),
        }),
      });
      if (!res.ok) return { ok: false, status: res.status };
      return await res.json().catch(() => ({ ok: true }));
    } catch {
      return { ok: false };
    }
  }

  /* ========================================================================
     Partner Invite & Split-Tab Testing
     ======================================================================== */

  async invitePartner() {
    const roomCode = this.roomCode;
    const partnerRole = getOppositeRole(this.role);
    const url = buildPartnerInviteUrl(roomCode, this.role);

    if (isNativeIosShell() && typeof window?.webkit?.messageHandlers?.secondHome?.postMessage === 'function') {
      try {
        window.webkit.messageHandlers.secondHome.postMessage({
          type: 'shareInvite',
          payload: { url, roomCode, title: 'Second Home' },
        });
        return { ok: true, method: 'share', url, roomCode, partnerRole };
      } catch {
        // Fall through to navigator.share or clipboard
      }
    }

    if (
      isTouchMobileOrIPad() &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      try {
        await navigator.share({
          title: 'Second Home',
          text: `Join our Second Home room (${roomCode})!`,
          url,
        });
        return { ok: true, method: 'share', url, roomCode, partnerRole };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { ok: false, cancelled: true, method: 'share', url, roomCode, partnerRole };
        }
        // Any other share failure falls through to clipboard copy
      }
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        await navigator.clipboard.writeText(url);
        return { ok: true, method: 'clipboard', url, roomCode, partnerRole };
      } catch {
        // Fall through to textarea copy fallback
      }
    }

    if (typeof document !== 'undefined' && document.body) {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      try {
        textarea.focus({ preventScroll: true });
        textarea.select();
        textarea.setSelectionRange(0, url.length);
        const copied = document.execCommand('copy');
        if (copied) {
          return { ok: true, method: 'textarea', url, roomCode, partnerRole };
        }
      } catch {
        // Ignore execCommand failure
      } finally {
        textarea.remove();
      }
    }

    return { ok: false, method: 'none', url, roomCode, partnerRole };
  }

  openSplitPartnerTab() {
    const url = buildPartnerInviteUrl(this.roomCode, this.role, { split: true });
    if (typeof window === 'undefined' || typeof window.open !== 'function') {
      return null;
    }
    return window.open(url, '_blank');
  }

  /* ========================================================================
     Outbound Co-Op Message Senders
     ======================================================================== */

  _makeEnvelope(type, payload = {}, ts = Date.now(), msgId = this._nextMsgId()) {
    const cleanPayload = isPlainObject(payload) ? { ...payload, msgId } : { msgId };
    return {
      v: PROTOCOL_VERSION,
      type,
      msgId,
      roomCode: this.roomCode,
      senderId: this.senderId,
      role: this.role,
      ts,
      fromWsConnected: this.wsConnected,
      payload: cleanPayload,
    };
  }

  _buildHelloPayload(summary, opts = {}) {
    const base = isPlainObject(summary) ? { ...summary } : {};
    if (typeof base.name === 'string' && base.name.trim()) {
      this._displayName = base.name.trim().slice(0, 24);
    } else if (typeof base.displayName === 'string' && base.displayName.trim()) {
      this._displayName = base.displayName.trim().slice(0, 24);
    }
    const payload = {
      ...base,
      name: this._displayName || base.name || '',
      role: this.role,
      requestedRole: this.role,
      explicit: true,
      explicitRole: this.explicitRole || this.role,
      deviceId: this.getDeviceId(),
      takeover: Boolean(this._pendingTakeover),
      joinedAt: this._joinedAt,
      status: this._myStatus,
      extra: { ...this._myExtra },
      roomStateSummary: summary ?? null,
    };

    // Never include Host secrets on BroadcastChannel; attach strictly on WS hello
    delete payload.hostToken;
    delete payload.hostPin;
    if (opts.forWs === true && this.role === 'you') {
      const token = this.getHostToken(this.roomCode);
      if (token) payload.hostToken = token;
      if (this._pendingHostPin) payload.hostPin = this._pendingHostPin;
    }
    return payload;
  }

  sendHello(roomStateSummary) {
    if (roomStateSummary !== undefined) {
      this._lastHelloSummary = roomStateSummary;
    }
    const summary = this._resolveRoomStateSummary();
    const bcMsg = this._makeEnvelope('hello', this._buildHelloPayload(summary, { forWs: false }));
    const wsMsg = this._makeEnvelope('hello', this._buildHelloPayload(summary, { forWs: true }));
    if (!this._disconnected) {
      this._postBcRaw(bcMsg);
      this._sendWsJson(wsMsg);
    }
    return wsMsg;
  }

  sendPresence(status = 'online', extra = {}) {
    const cleanStatus = typeof status === 'string' && status.trim() ? status.trim() : 'online';
    const cleanExtra = isPlainObject(extra) ? { ...extra } : {};
    const isOnline = cleanStatus !== 'offline';
    const now = Date.now();

    if (typeof cleanExtra.name === 'string' && cleanExtra.name.trim()) {
      this._displayName = cleanExtra.name.trim().slice(0, 24);
    }

    this._myStatus = cleanStatus;
    this._myExtra = cleanExtra;
    this.peers[this.role] = {
      ...(this.peers[this.role] || {}),
      senderId: this.senderId,
      clientId: this.senderId,
      role: this.role,
      name: this._displayName,
      online: isOnline,
      status: cleanStatus,
      extra: cleanExtra,
      lastSeen: now,
    };

    const msg = this._makeEnvelope(
      'presence',
      {
        ...cleanExtra,
        status: cleanStatus,
        online: isOnline,
        name: this._displayName || cleanExtra.name || '',
        extra: cleanExtra,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendMove(pose) {
    if (!isPlainObject(pose)) return;
    const now = Date.now();

    const moving =
      pose.moving !== undefined
        ? Boolean(pose.moving)
        : pose.stopped === true
          ? false
          : pose.vx !== undefined || pose.vy !== undefined
            ? Math.abs(Number(pose.vx || 0)) > 0.001 || Math.abs(Number(pose.vy || 0)) > 0.001
            : pose.speed !== undefined
              ? Number(pose.speed) > 0.001
              : true;

    const isStop =
      pose.stopped === true ||
      (this._lastMoveMoving && !moving) ||
      pose.immediate === true ||
      pose.force === true;

    const isRoomChange =
      (pose.room !== undefined && pose.room !== this._lastMoveRoom) ||
      (pose.roomId !== undefined && pose.roomId !== this._lastMoveRoomId) ||
      (pose.spotId !== undefined && pose.spotId !== this._lastMoveSpotId) ||
      (pose.scene !== undefined && pose.scene !== this._lastMoveScene) ||
      (pose.zone !== undefined && pose.zone !== this._lastMoveZone);

    const elapsed = now - this._lastMoveSentAt;

    if (isStop || isRoomChange || elapsed >= MOVE_THROTTLE_MS) {
      if (this._moveTimer) {
        clearTimeout(this._moveTimer);
        this._moveTimer = null;
      }
      this._pendingMove = null;
      this._dispatchMove(pose, moving, now);
      return;
    }

    this._pendingMove = { pose: { ...pose }, moving };
    if (!this._moveTimer) {
      const waitMs = Math.max(1, MOVE_THROTTLE_MS - elapsed);
      this._moveTimer = setTimeout(() => {
        this._moveTimer = null;
        const pending = this._pendingMove;
        this._pendingMove = null;
        if (pending && !this._disconnected) {
          this._dispatchMove(pending.pose, pending.moving, Date.now());
        }
      }, waitMs);
    }
  }

  _dispatchMove(pose, moving, now) {
    this._lastMoveSentAt = now;
    this._lastMoveMoving = moving;
    if (pose.room !== undefined) this._lastMoveRoom = pose.room;
    if (pose.roomId !== undefined) this._lastMoveRoomId = pose.roomId;
    if (pose.spotId !== undefined) this._lastMoveSpotId = pose.spotId;
    if (pose.scene !== undefined) this._lastMoveScene = pose.scene;
    if (pose.zone !== undefined) this._lastMoveZone = pose.zone;

    this._moveSeq += 1;
    const cleanPose = {
      ...pose,
      moving,
      seq: Number.isFinite(Number(pose.seq)) ? Math.floor(Number(pose.seq)) : this._moveSeq,
    };
    const msg = this._makeEnvelope('move', cleanPose, now);
    this._sendDual(msg, { skipBcIfCloudAlone: true });
  }

  sendEmote(emoteId) {
    let id = '';
    let extra = {};
    if (typeof emoteId === 'string') {
      id = emoteId.trim();
    } else if (isPlainObject(emoteId)) {
      extra = { ...emoteId };
      id = String(emoteId.emoteId ?? emoteId.id ?? emoteId.emote ?? '').trim();
    }
    if (!id) return null;

    const msg = this._makeEnvelope('emote', {
      ...extra,
      emoteId: id,
      emote: id,
    });
    this._sendDual(msg);
    return msg;
  }

  sendChat(text) {
    let cleanText = '';
    let extra = {};
    if (typeof text === 'string') {
      cleanText = text.trim();
    } else if (isPlainObject(text)) {
      extra = { ...text };
      cleanText = String(text.text ?? text.message ?? '').trim();
    }
    if (!cleanText) return null;
    if (cleanText.length > 320) {
      cleanText = cleanText.slice(0, 320);
    }

    const now = Date.now();
    const msg = this._makeEnvelope(
      'chat',
      {
        ...extra,
        text: cleanText,
        who: this.role,
        from: this.role,
        name: this._displayName,
        ts: now,
      },
      now,
    );
    this._lastTypingActive = false;
    this._sendDual(msg);
    return msg;
  }

  setTyping(active) {
    const isTyping = Boolean(active);
    const now = Date.now();

    if (
      isTyping === this._lastTypingActive &&
      (!isTyping || now - this._lastTypingSentAt < TYPING_HEARTBEAT_MS)
    ) {
      return null;
    }

    this._lastTypingActive = isTyping;
    this._lastTypingSentAt = now;

    const msg = this._makeEnvelope(
      'typing',
      {
        active: isTyping,
        isTyping,
        typing: isTyping,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendCoopAction(payload) {
    const data = isPlainObject(payload) ? { ...payload } : { action: String(payload ?? '') };
    const action = String(data.action ?? data.kind ?? data.type ?? 'interact');
    const msg = this._makeEnvelope('coop_action', {
      ...data,
      action,
    });
    this._sendDual(msg);
    return msg;
  }

  sendRoomInteract(payload) {
    const data = isPlainObject(payload) ? { ...payload } : { propId: String(payload ?? '') };
    const msg = this._makeEnvelope('room_interact', {
      ...data,
      propId: String(data.propId ?? data.id ?? '').slice(0, 48),
      roomId: String(data.roomId ?? 'bakery').slice(0, 24),
    });
    this._sendDual(msg);
    return msg;
  }

  sendFaceReact(faceId, extra = {}) {
    let id = '';
    let base = isPlainObject(extra) ? { ...extra } : {};
    if (typeof faceId === 'string') {
      id = faceId.trim();
    } else if (isPlainObject(faceId)) {
      base = { ...faceId, ...base };
      id = String(faceId.faceId ?? faceId.face ?? faceId.id ?? '').trim();
    }
    if (!id) return null;
    const msg = this._makeEnvelope('face_react', {
      ...base,
      faceId: id,
      face: id,
    });
    this._sendDual(msg);
    return msg;
  }

  sendNudge(payload = {}) {
    const data = isPlainObject(payload)
      ? { ...payload }
      : { message: String(payload ?? '') };
    const msg = this._makeEnvelope('nudge', {
      name: this._displayName || data.name || '',
      ...data,
    });
    this._sendDual(msg);
    return msg;
  }

  sendSpinnerSpin(payload = {}) {
    const data = isPlainObject(payload) ? { ...payload } : { value: payload };
    const msg = this._makeEnvelope('spinner_spin', data);
    this._sendDual(msg);
    return msg;
  }

  sendVoiceSignal(payload = {}) {
    if (!isPlainObject(payload)) return null;
    const sigKind = String(payload.kind || '').toLowerCase();
    if (sigKind === 'join' || sigKind === 'leave') {
      const nextInVoice = sigKind === 'join';
      this._myExtra = { ...this._myExtra, inVoice: nextInVoice };
      if (this.peers[this.role]) {
        const prevExtra = isPlainObject(this.peers[this.role].extra) ? this.peers[this.role].extra : {};
        this.peers[this.role] = {
          ...this.peers[this.role],
          extra: { ...prevExtra, inVoice: nextInVoice },
        };
      }
    }
    const msg = this._makeEnvelope('voice_signal', {
      ...payload,
      role: this.role,
    });
    // Prefer WebSocket relay directly (also fall back to dual if WS is down so two local tabs work!)
    this._sendDual(msg);
    return msg;
  }

  sendPetAction(payload) {
    const now = Date.now();
    const data = isPlainObject(payload) ? { ...payload } : { action: String(payload ?? 'pet') };
    const action = String(data.action ?? data.kind ?? data.type ?? 'pet');
    const eligible = isEligiblePetAction({ ...data, action });

    if (eligible) {
      this._recentPetActions.set(this.role, {
        role: this.role,
        senderId: this.senderId,
        action,
        payload: data,
        ts: now,
      });
    }

    const willTriggerLocalDouble =
      eligible && !this.wsConnected && this._canTriggerLocalPetDouble(now);

    const msg = this._makeEnvelope(
      'pet_action',
      {
        ...data,
        action,
        ...(willTriggerLocalDouble ? { triggersDouble: true } : {}),
      },
      now,
    );

    this._sendDual(msg);

    if (willTriggerLocalDouble) {
      this._maybeTriggerLocalPetDouble(now, action, data, true);
    }

    return msg;
  }

  sendStateSync(roomStatePatch) {
    if (!isPlainObject(roomStatePatch)) return null;
    const hasNestedState =
      isPlainObject(roomStatePatch.roomState) ||
      isPlainObject(roomStatePatch.state) ||
      isPlainObject(roomStatePatch.patch);

    const payload = hasNestedState
      ? { ...roomStatePatch }
      : { patch: { ...roomStatePatch } };

    if (payload.baseRev === undefined && Number.isInteger(this._roomStateRev) && this._roomStateRev > 0) {
      payload.baseRev = this._roomStateRev;
    }

    const msg = this._makeEnvelope('state_sync', payload);
    this._sendDual(msg);
    return msg;
  }

  sendGameInvite(payload) {
    const data = isPlainObject(payload) ? { ...payload } : { gameId: String(payload ?? '') };
    const msg = this._makeEnvelope('game_invite', data);
    this._sendDual(msg);
    return msg;
  }

  sendGameSync(payload) {
    if (!isPlainObject(payload)) return null;
    const now = Date.now();
    const isCursor = isGameCursorPacket(payload);

    if (isCursor && payload.immediate !== true && payload.force !== true) {
      const elapsed = now - this._lastGameCursorSentAt;
      if (elapsed >= GAME_CURSOR_THROTTLE_MS) {
        if (this._gameCursorTimer) {
          clearTimeout(this._gameCursorTimer);
          this._gameCursorTimer = null;
        }
        this._pendingGameCursor = null;
        return this._dispatchGameSync(payload, true, now);
      }

      this._pendingGameCursor = { ...payload };
      if (!this._gameCursorTimer) {
        const waitMs = Math.max(1, GAME_CURSOR_THROTTLE_MS - elapsed);
        this._gameCursorTimer = setTimeout(() => {
          this._gameCursorTimer = null;
          const pending = this._pendingGameCursor;
          this._pendingGameCursor = null;
          if (pending && !this._disconnected) {
            this._dispatchGameSync(pending, true, Date.now());
          }
        }, waitMs);
      }
      return null;
    }

    // Flush any queued cursor right before an immediate game action to preserve ordering
    if (this._gameCursorTimer) {
      clearTimeout(this._gameCursorTimer);
      this._gameCursorTimer = null;
    }
    if (this._pendingGameCursor) {
      const queuedCursor = this._pendingGameCursor;
      this._pendingGameCursor = null;
      this._dispatchGameSync(queuedCursor, true, now);
    }

    return this._dispatchGameSync(payload, isCursor, now);
  }

  _dispatchGameSync(payload, isCursor, now) {
    if (isCursor) {
      this._lastGameCursorSentAt = now;
      this._cursorSeq += 1;
    } else {
      this._gameSeq += 1;
    }
    const data = { ...payload };
    const inferredKind =
      data.kind ??
      (data.type && data.type !== 'game_sync' ? data.type : undefined) ??
      (isCursor ? 'cursor' : undefined);
    const seq = isCursor
      ? this._cursorSeq
      : (Number.isFinite(Number(data.seq)) ? Math.floor(Number(data.seq)) : this._gameSeq);

    const msg = this._makeEnvelope(
      'game_sync',
      {
        ...data,
        ...(inferredKind !== undefined ? { kind: inferredKind } : {}),
        ...(isCursor ? { isCursor: true, cursorOnly: true } : {}),
        seq,
      },
      now,
    );
    this._sendDual(msg, { skipBcIfCloudAlone: isCursor });
    return msg;
  }

  getRttMs() {
    return typeof this.rttMs === 'number' && Number.isFinite(this.rttMs) ? Math.round(this.rttMs) : null;
  }

  isPartnerOnline() {
    return Boolean(this.partnerOnline);
  }

  /* ========================================================================
     Full 7-Room House Sync Senders (TV, Focus Timer, Desk, Garden, Kitchen/Bath)
     ======================================================================== */

  sendTvSync(payload = {}) {
    if (!isPlainObject(payload)) return null;
    const now = Date.now();
    const msg = this._makeEnvelope(
      'tv_sync',
      {
        ...payload,
        updatedAt: Number.isFinite(Number(payload.updatedAt)) ? Math.floor(Number(payload.updatedAt)) : now,
        updatedBy: this.role,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendTvReact(reactionId, extra = {}) {
    let id = '';
    let base = isPlainObject(extra) ? { ...extra } : {};
    if (typeof reactionId === 'string') {
      id = reactionId.trim().toLowerCase();
    } else if (isPlainObject(reactionId)) {
      base = { ...reactionId, ...base };
      id = String(reactionId.reactionId ?? reactionId.reaction ?? reactionId.id ?? '')
        .trim()
        .toLowerCase();
    }
    if (!id) return null;
    const rawX = Number(base.xPct);
    const xPct = Number.isFinite(rawX) ? Math.max(5, Math.min(95, Math.round(rawX))) : 50;
    const msg = this._makeEnvelope('tv_react', {
      ...base,
      reactionId: id,
      xPct,
    });
    this._sendDual(msg);
    return msg;
  }

  sendFocusSync(payload = {}) {
    if (!isPlainObject(payload)) return null;
    const now = Date.now();
    const msg = this._makeEnvelope(
      'focus_sync',
      {
        ...payload,
        startedBy: normalizeRole(payload.startedBy) || this.role,
        updatedAt: Number.isFinite(Number(payload.updatedAt)) ? Math.floor(Number(payload.updatedAt)) : now,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendDeskSync(ownerRole, desk) {
    let owner = this.role;
    let deskObj = null;
    let extra = {};
    if (isPlainObject(ownerRole)) {
      extra = { ...ownerRole };
      owner = normalizeRole(ownerRole.ownerRole ?? ownerRole.owner) || this.role;
      deskObj = isPlainObject(ownerRole.desk) ? { ...ownerRole.desk } : null;
    } else {
      owner = normalizeRole(ownerRole) || this.role;
      deskObj = isPlainObject(desk) ? { ...desk } : null;
    }
    if (!deskObj) return null;
    const now = Date.now();
    if (!Number.isFinite(Number(deskObj.updatedAt))) {
      deskObj.updatedAt = now;
    }
    const msg = this._makeEnvelope(
      'desk_sync',
      {
        ...extra,
        ownerRole: owner,
        desk: deskObj,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendGardenSync(payload = {}) {
    if (!isPlainObject(payload)) return null;
    const now = Date.now();
    const msg = this._makeEnvelope(
      'garden_sync',
      {
        ...payload,
        updatedAt: Number.isFinite(Number(payload.updatedAt)) ? Math.floor(Number(payload.updatedAt)) : now,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendHouseFx(roomId, action, data = {}) {
    let cleanRoom = '';
    let cleanAction = '';
    let fxData = {};
    if (isPlainObject(roomId)) {
      cleanRoom = String(roomId.roomId ?? '').trim().toLowerCase();
      cleanAction = String(roomId.action ?? '').trim().toLowerCase();
      fxData = isPlainObject(roomId.data) ? { ...roomId.data } : {};
    } else {
      cleanRoom = String(roomId ?? '').trim().toLowerCase();
      cleanAction = String(action ?? '').trim().toLowerCase();
      fxData = isPlainObject(data) ? { ...data } : {};
    }
    if (!cleanRoom || !cleanAction) return null;
    const now = Date.now();
    const msg = this._makeEnvelope(
      'house_fx',
      {
        roomId: cleanRoom,
        action: cleanAction,
        data: fxData,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendLivingHomeSync(payload = {}) {
    const data = isPlainObject(payload) ? { ...payload } : { kind: String(payload ?? '') };
    const now = Date.now();
    const msg = this._makeEnvelope(
      'living_home_sync',
      {
        ...data,
        updatedAt: Number.isFinite(Number(data.updatedAt)) ? Math.floor(Number(data.updatedAt)) : now,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  sendPhotoboothSync(payload = {}) {
    const data = isPlainObject(payload) ? { ...payload } : { kind: String(payload ?? '') };
    const now = Date.now();
    const msg = this._makeEnvelope(
      'photobooth_sync',
      {
        ...data,
        updatedAt: Number.isFinite(Number(data.updatedAt)) ? Math.floor(Number(data.updatedAt)) : now,
      },
      now,
    );
    this._sendDual(msg);
    return msg;
  }

  /* ========================================================================
     Local pet_double Fallback (3500ms window when wsConnected === false)
     ======================================================================== */

  _canTriggerLocalPetDouble(now) {
    if (this.wsConnected) return false;
    if (now - this._lastPetDoubleAt < PET_DOUBLE_COOLDOWN_MS) return false;
    const partnerRole = getOppositeRole(this.role);
    const myRec = this._recentPetActions.get(this.role);
    const partnerRec = this._recentPetActions.get(partnerRole);
    if (!myRec || !partnerRec) return false;
    return Math.abs(myRec.ts - partnerRec.ts) <= PET_DOUBLE_WINDOW_MS;
  }

  _maybeTriggerLocalPetDouble(now, action, data, isLocalSender) {
    if (!this._canTriggerLocalPetDouble(now)) return;

    // For rare simultaneous receive ties, let 'you' act as deterministic leader
    if (!isLocalSender && this.role !== 'you') return;

    const partnerRole = getOppositeRole(this.role);
    const myRec = this._recentPetActions.get(this.role);
    const partnerRec = this._recentPetActions.get(partnerRole);
    const deltaMs = Math.max(0, Math.abs(myRec.ts - partnerRec.ts));

    this._lastPetDoubleAt = now;
    this._recentPetActions.delete(this.role);
    this._recentPetActions.delete(partnerRole);

    const msgId = this._nextMsgId();
    const comboId = `pd_${now.toString(36)}_${this.senderId.slice(-4)}`;
    const doublePayload = {
      msgId,
      comboId,
      deltaMs,
      windowMs: PET_DOUBLE_WINDOW_MS,
      petId: data?.petId ?? myRec.payload?.petId ?? partnerRec.payload?.petId ?? null,
      action: action || myRec.action || partnerRec.action || 'pet',
      roles: [partnerRole, this.role],
      clientIds: [partnerRec.senderId || null, this.senderId],
      triggeredBy: this.role,
      partnerRole,
      bonusCoins: 10,
      bonusHearts: 2,
      happinessBoost: 25,
      source: 'local-tabs',
      ts: now,
    };

    const envelope = {
      v: PROTOCOL_VERSION,
      type: 'pet_double',
      msgId,
      roomCode: this.roomCode,
      senderId: 'local',
      role: null,
      ts: now,
      payload: doublePayload,
    };

    this._recordSeenMsgId(msgId, now);
    this._postBcRaw(envelope);
    this._emit('pet_double', {
      ...doublePayload,
      ...envelope,
      payload: doublePayload,
    });
  }

  /* ========================================================================
     Dual Transport Dispatch
     ======================================================================== */

  _nextMsgId() {
    this._msgSeq += 1;
    return `${this.senderId}:${this._msgSeq}:${Date.now().toString(36)}`;
  }

  _resolveRoomStateSummary() {
    if (this._getRoomStateSummary) {
      try {
        const fresh = this._getRoomStateSummary();
        if (fresh !== undefined) {
          this._lastHelloSummary = fresh;
        }
      } catch {
        // Fall back to last cached summary
      }
    }
    return this._lastHelloSummary;
  }

  _sendDual(msg, opts = {}) {
    if (this._disconnected) return;
    const skipBc = Boolean(opts.skipBcIfCloudAlone) && this.wsConnected && this._bcPeers.size === 0;
    if (!skipBc) {
      // BroadcastChannel for zero-latency local-tab sync
      this._postBcRaw(msg);
    }
    // Durable Object WebSocket for cloud cross-device sync
    this._sendWsJson(msg);
  }

  _postBcRaw(msg) {
    if (!this._bc) return;
    try {
      this._bc.postMessage(msg);
    } catch {
      // Channel may be closing
    }
  }

  _enqueueWsOutbox(msg) {
    if (!isPlainObject(msg) || !WS_OUTBOX_TYPES.has(msg.type)) return;
    if (this._permanentlyLocalOnly) return;

    const payload = isPlainObject(msg.payload) ? msg.payload : {};

    // Coalesce stale duplicates cleanly before appending in FIFO order
    if (msg.type === 'state_sync') {
      for (let i = this._wsOutbox.length - 1; i >= 0; i -= 1) {
        if (this._wsOutbox[i].type === 'state_sync') {
          this._wsOutbox.splice(i, 1);
        }
      }
    } else if (msg.type === 'room_interact' && payload.propId) {
      for (let i = this._wsOutbox.length - 1; i >= 0; i -= 1) {
        const q = this._wsOutbox[i];
        const qp = isPlainObject(q.payload) ? q.payload : {};
        if (q.type === 'room_interact' && qp.roomId === payload.roomId && qp.propId === payload.propId) {
          this._wsOutbox.splice(i, 1);
        }
      }
    } else if (msg.type === 'tv_sync' && payload.action) {
      for (let i = this._wsOutbox.length - 1; i >= 0; i -= 1) {
        const q = this._wsOutbox[i];
        const qp = isPlainObject(q.payload) ? q.payload : {};
        if (q.type === 'tv_sync' && qp.action === payload.action) {
          this._wsOutbox.splice(i, 1);
        }
      }
    } else if (msg.msgId) {
      const dupIdx = this._wsOutbox.findIndex((q) => q.msgId && q.msgId === msg.msgId);
      if (dupIdx >= 0) {
        this._wsOutbox.splice(dupIdx, 1);
      }
    }

    this._wsOutbox.push(msg);
    while (this._wsOutbox.length > WS_OUTBOX_MAX_PACKETS) {
      this._wsOutbox.shift();
    }
  }

  _flushWsOutbox() {
    const ws = this._ws;
    const openState = typeof WebSocket !== 'undefined' && typeof WebSocket.OPEN === 'number' ? WebSocket.OPEN : 1;
    if (!ws || ws.readyState !== openState || this._disconnected) return 0;
    if (!Array.isArray(this._wsOutbox) || this._wsOutbox.length === 0) return 0;

    const queued = this._wsOutbox.splice(0, this._wsOutbox.length);
    let flushed = 0;
    for (let i = 0; i < queued.length; i += 1) {
      const item = queued[i];
      if (!item || (item.roomCode && normalizeRoomCode(item.roomCode) !== this.roomCode)) {
        continue;
      }
      if (this._ws !== ws || ws.readyState !== openState || this._disconnected) {
        this._wsOutbox.unshift(...queued.slice(i));
        break;
      }
      try {
        ws.send(JSON.stringify(item));
        flushed += 1;
      } catch {
        this._wsOutbox.unshift(...queued.slice(i));
        break;
      }
    }
    while (this._wsOutbox.length > WS_OUTBOX_MAX_PACKETS) {
      this._wsOutbox.shift();
    }
    return flushed;
  }

  _sendWsJson(msg) {
    const ws = this._ws;
    const openState = typeof WebSocket !== 'undefined' && typeof WebSocket.OPEN === 'number' ? WebSocket.OPEN : 1;
    if (!ws || ws.readyState !== openState) {
      this._enqueueWsOutbox(msg);
      return false;
    }
    try {
      ws.send(JSON.stringify(msg));
      return true;
    } catch {
      // Socket write error will trigger onclose reconnect; preserve non-ephemeral mutation
      this._enqueueWsOutbox(msg);
      return false;
    }
  }

  /* ========================================================================
     Cloudflare Durable Object WebSocket Transport (/api/room/:code/ws)
     ======================================================================== */

  _buildWsUrl() {
    // Never place hostToken or hostPin in URL query params; auth happens in WS hello
    const params = new URLSearchParams({
      clientId: this.senderId,
      deviceId: this.getDeviceId(),
      requestedRole: this.role,
      role: this.role,
      explicit: '1',
    });
    if (this._displayName) {
      params.set('name', this._displayName);
    }
    const path = `/api/room/${encodeURIComponent(this.roomCode)}/ws?${params.toString()}`;
    if (this._wsBase) {
      return `${this._wsBase.replace(/\/+$/, '')}${path}`;
    }
    if (isNativeIosShell()) {
      const wsOrigin = getNativeApiOrigin().replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
      return `${wsOrigin}${path}`;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}${path}`;
  }

  _openWebSocket() {
    if (this._disconnected || this._permanentlyLocalOnly || this.authRequired || typeof WebSocket === 'undefined') return;
    if (this._cloudBackendAvailable === false) return;

    this._closeWebSocket(false);

    let ws;
    try {
      ws = new WebSocket(this._buildWsUrl());
    } catch {
      this._handleWsInitialFailure();
      return;
    }

    this._ws = ws;
    let openedThisSocket = false;

    ws.onopen = () => {
      if (this._ws !== ws || this._disconnected) {
        try {
          ws.close();
        } catch {
          // Ignore close error on superseded socket
        }
        return;
      }

      openedThisSocket = true;
      this._hadWsOpen = true;
      this._cloudBackendAvailable = true;
      this._cloudRetryAttempts = 0;
      this._clearCloudRetryTimer();
      this._reconnectAttempts = 0;
      this._lastPongAt = Date.now();
      this.wsConnected = true;
      this.transportMode = 'cloud';

      this._startPingTimer();
      this._emitStatus();

      // Send WS hello with Host credentials (never sent over BroadcastChannel)
      const summary = this._resolveRoomStateSummary();
      this._sendWsJson(this._makeEnvelope('hello', this._buildHelloPayload(summary, { forWs: true })));
      this._flushWsOutbox();
    };

    ws.onmessage = (event) => {
      if (this._ws !== ws || this._disconnected) return;
      const data = event.data;

      // Raw keepalive frames (Cloudflare Durable Object Hibernation AutoResponse)
      if (data === 'pong') {
        const nowPong = Date.now();
        this._lastPongAt = nowPong;
        if (this._lastPingSentAt > 0) {
          const sample = Math.max(1, nowPong - this._lastPingSentAt);
          this.rttMs = this.rttMs === null ? sample : Math.round(this.rttMs * 0.65 + sample * 0.35);
          const nextBucket = getRttBucket(this.rttMs);
          const bucketChanged = nextBucket !== this._lastEmittedRttBucket;
          const deltaExceeded =
            this._lastEmittedRttMs === null || Math.abs(this.rttMs - this._lastEmittedRttMs) >= 35;
          if (bucketChanged || deltaExceeded) {
            this._emitStatus();
          }
        }
        this._clearWakePongTimer();
        return;
      }
      if (data === 'ping') {
        try {
          ws.send('pong');
        } catch {
          // Ignore send error
        }
        return;
      }

      this._lastPongAt = Date.now();
      this._clearWakePongTimer();

      if (typeof data !== 'string') return;
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        return;
      }
      this._handleIncomingMessage('ws', msg);
    };

    ws.onerror = () => {
      // Handled cleanly in onclose to avoid duplicate failure handling or console noise
    };

    ws.onclose = (event) => {
      if (this._ws !== ws) return;
      this._ws = null;
      this._clearPingTimer();
      this._clearWakePongTimer();

      const wasConnected = this.wsConnected;
      this.wsConnected = false;

      if (this._disconnected) return;

      const closeCode = typeof event?.code === 'number' ? event.code : 0;
      if (closeCode === 4003 || this.authRequired) {
        // Host verification required; wait for Comic Role Picker instead of reconnect-looping
        this.authRequired = true;
        this._clearReconnectTimer();
        this._emitStatus();
        return;
      }

      if (closeCode === 4001) {
        // Session taken over by another device; notify app and pause reconnect loop
        this._clearReconnectTimer();
        this._emit('session_taken_over', {
          roomCode: this.roomCode,
          role: this.role,
          reason: typeof event?.reason === 'string' ? event.reason : 'Session moved',
        });
        this._emitStatus();
        return;
      }

      if (!openedThisSocket && !this._hadWsOpen && this._cloudBackendAvailable === null) {
        this._handleWsInitialFailure();
        return;
      }

      if (this._cloudBackendAvailable === false) {
        this.transportMode = 'local-tabs';
        if (wasConnected) this._emitStatus();
        this._scheduleCloudRetry();
        return;
      }

      if (wasConnected) {
        this._emitStatus();
      }
      this._scheduleReconnect();
    };
  }

  _closeWebSocket(normalClose) {
    this._clearPingTimer();
    this._clearWakePongTimer();
    const ws = this._ws;
    this._ws = null;
    if (!ws) return;
    try {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close(normalClose ? 1000 : 1001);
      }
    } catch {
      // Ignore socket close error
    }
  }

  async _handleWsInitialFailure() {
    if (this._permanentlyLocalOnly) return;
    const healthy = await this._probeCloudHealth();
    if (this._disconnected) return;

    if (!healthy) {
      this._cloudBackendAvailable = false;
      this._clearReconnectTimer();
      this.wsConnected = false;
      this.transportMode = 'local-tabs';
      this._emitStatus();
      this._scheduleCloudRetry();
      return;
    }

    this._cloudBackendAvailable = true;
    this._cloudRetryAttempts = 0;
    this._clearCloudRetryTimer();
    this.transportMode = 'cloud';
    this._emitStatus();
    this._scheduleReconnect();
  }

  _scheduleCloudRetry() {
    if (this._disconnected || this._permanentlyLocalOnly || this.wsConnected || this.authRequired) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (this._cloudRetryTimer) return;

    const delayMs = Math.min(
      CLOUD_RETRY_MAX_MS,
      CLOUD_RETRY_BASE_MS * Math.pow(2, this._cloudRetryAttempts),
    );
    this._cloudRetryAttempts += 1;

    this._cloudRetryTimer = setTimeout(() => {
      this._cloudRetryTimer = null;
      if (this._disconnected || this._permanentlyLocalOnly || this.wsConnected || this.authRequired) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      this._retryCloudNow();
    }, delayMs);
  }

  async _retryCloudNow() {
    if (this._disconnected || this._permanentlyLocalOnly || this.wsConnected || this.authRequired) return;
    this._clearCloudRetryTimer();
    const healthy = await this._probeCloudHealth();
    if (this._disconnected || this.wsConnected || this.authRequired) return;
    if (healthy) {
      this._cloudBackendAvailable = true;
      this._cloudRetryAttempts = 0;
      this._reconnectAttempts = 0;
      this.transportMode = 'cloud';
      this._emitStatus();
      this._openWebSocket();
    } else {
      this._cloudBackendAvailable = false;
      this.transportMode = 'local-tabs';
      this._scheduleCloudRetry();
    }
  }

  async _probeCloudHealth() {
    if (this._permanentlyLocalOnly) return false;
    if (this._healthCheckPromise) return this._healthCheckPromise;

    const probe = (async () => {
      if (typeof fetch !== 'function') return false;
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS) : null;
      try {
        const res = await fetch(this._healthUrl, {
          method: 'GET',
          cache: 'no-store',
          headers: { Accept: 'application/json, text/plain;q=0.5' },
          signal: controller ? controller.signal : undefined,
        });
        if (!res.ok) return false;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) return false;
        if (ct.includes('application/json')) {
          const body = await res.json().catch(() => null);
          return Boolean(body && body.ok !== false && body.ws !== false && body.mode !== 'local-dev');
        }
        const text = (await res.text().catch(() => '')).trim().toLowerCase();
        return text.length > 0 && !text.startsWith('<!doctype') && !text.startsWith('<html');
      } catch {
        return false;
      } finally {
        if (timer) clearTimeout(timer);
      }
    })();

    this._healthCheckPromise = probe;
    try {
      const ok = await probe;
      this._cloudBackendAvailable = ok;
      return ok;
    } finally {
      if (this._healthCheckPromise === probe) {
        this._healthCheckPromise = null;
      }
    }
  }

  _startPingTimer() {
    this._clearPingTimer();
    this._pingTimer = setInterval(() => {
      const ws = this._ws;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      try {
        this._lastPingSentAt = Date.now();
        ws.send('ping');
      } catch {
        // Closed socket will reconnect via onclose
      }
    }, WS_PING_INTERVAL_MS);
  }

  _scheduleReconnect() {
    if (this._disconnected || this._permanentlyLocalOnly || this.authRequired || this._cloudBackendAvailable === false) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (this._reconnectTimer) return;

    const expDelay = Math.min(
      WS_RECONNECT_MAX_MS,
      WS_RECONNECT_BASE_MS * Math.pow(2, this._reconnectAttempts),
    );
    const jitter = Math.floor(Math.random() * 400);
    this._reconnectAttempts += 1;

    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      if (!this._disconnected && !this._permanentlyLocalOnly && !this.authRequired && !this.wsConnected && this._cloudBackendAvailable !== false) {
        this._openWebSocket();
      }
    }, expDelay + jitter);
  }

  /* ========================================================================
     BroadcastChannel Transport (honeycrumb_room_<CODE>)
     ======================================================================== */

  _openBroadcastChannel() {
    this._closeBroadcastChannel();
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const bc = new BroadcastChannel(`${BC_CHANNEL_PREFIX}${this.roomCode}`);
      this._bc = bc;
      bc.onmessage = (event) => {
        if (this._bc !== bc || this._disconnected) return;
        this._handleIncomingMessage('bc', event.data);
      };
    } catch {
      this._bc = null;
    }
  }

  _closeBroadcastChannel() {
    const bc = this._bc;
    this._bc = null;
    if (!bc) return;
    try {
      bc.onmessage = null;
      bc.close();
    } catch {
      // Ignore close error
    }
  }

  _sendBcHello() {
    const summary = this._resolveRoomStateSummary();
    this._postBcRaw(this._makeEnvelope('hello', this._buildHelloPayload(summary, { forWs: false })));
  }

  _getDesiredBcHeartbeatMs() {
    if (isMobileWebThermalTier() && this._bcPeers.size === 0) {
      return BC_MOBILE_IDLE_HEARTBEAT_MS;
    }
    return BC_HEARTBEAT_INTERVAL_MS;
  }

  _registerBcPeer(senderId, role, now) {
    if (!senderId) return;
    this._bcPeers.set(senderId, { role, lastSeen: now });
    if (!this._disconnected && !isNativeIosShell() && this._bcHeartbeatIntervalMs !== BC_HEARTBEAT_INTERVAL_MS) {
      this._startBcHeartbeat();
    }
  }

  _startBcHeartbeat() {
    const intervalMs = this._getDesiredBcHeartbeatMs();
    if (this._bcHeartbeatTimer && this._bcHeartbeatIntervalMs === intervalMs) {
      return;
    }
    this._clearBcHeartbeatTimer();
    this._bcHeartbeatIntervalMs = intervalMs;
    this._bcHeartbeatTimer = setInterval(() => {
      if (this._disconnected) return;
      const now = Date.now();

      this._postBcRaw({
        v: PROTOCOL_VERSION,
        type: 'bc_heartbeat',
        roomCode: this.roomCode,
        senderId: this.senderId,
        role: this.role,
        ts: now,
        payload: {
          status: this._myStatus,
          name: this._displayName,
          extra: this._myExtra,
        },
      });

      // Prune stale local BC peers when operating in local-tabs mode
      if (!this.wsConnected) {
        let changed = false;
        for (const [sid, info] of this._bcPeers.entries()) {
          if (now - info.lastSeen > BC_PEER_STALE_MS) {
            this._bcPeers.delete(sid);
            const peer = this.peers[info.role];
            if (peer && peer.senderId === sid) {
              this.peers[info.role] = null;
              changed = true;
            }
          }
        }
        if (changed) {
          this._recomputePartnerOnline();
          const partnerRole = getOppositeRole(this.role);
          this._emit('presence', {
            type: 'presence',
            role: partnerRole,
            senderId: null,
            online: this.partnerOnline,
            status: this.partnerOnline ? 'online' : 'offline',
            extra: {},
            partnerOnline: this.partnerOnline,
            peers: this._clonePeers(),
            ts: now,
          });
          this._emitStatus();
        }
      }

      // Step cadence down to 30s idle probe on mobile if 0 BC peers remain
      if (this._getDesiredBcHeartbeatMs() !== this._bcHeartbeatIntervalMs) {
        this._startBcHeartbeat();
      }
    }, intervalMs);
  }

  /* ========================================================================
     Incoming Message Router & Zero-Duplicate Deduplication
     ======================================================================== */

  _handleIncomingMessage(source, raw) {
    if (!isPlainObject(raw) || typeof raw.type !== 'string') return;
    if (raw.roomCode && normalizeRoomCode(raw.roomCode) && normalizeRoomCode(raw.roomCode) !== this.roomCode) {
      return;
    }

    const now = Date.now();
    const type = raw.type;
    const payload = unwrapPayload(raw);

    // Internal BroadcastChannel discovery & liveness messages
    if (source === 'bc') {
      if (type === 'hello') {
        this._handleBcHello(raw, payload, now);
        return;
      }
      if (type === 'hello_ack') {
        this._handleBcHelloAck(raw, payload, now);
        return;
      }
      if (type === 'bc_heartbeat') {
        this._handleBcHeartbeat(raw, payload, now);
        return;
      }
      if (type === 'bye') {
        this._handleBcBye(raw, now);
        return;
      }
    }

    // Remote hello relayed via WS
    if (source === 'ws' && type === 'hello') {
      if (raw.senderId && raw.senderId === this.senderId) return;
      const remoteRole = normalizeRole(raw.role ?? payload.role) || getOppositeRole(this.role);
      if (remoteRole !== this.role) {
        this._clearRemoteSeqFor(remoteRole, raw.senderId || payload.clientId || null);
        const prevOnline = this.partnerOnline;
        const prevExtra = isPlainObject(this.peers[remoteRole]?.extra) ? this.peers[remoteRole].extra : {};
        const nextExtra = isPlainObject(payload.extra)
          ? (Object.keys(payload.extra).length > 0 ? { ...prevExtra, ...payload.extra } : { ...prevExtra })
          : { ...prevExtra };
        this.peers[remoteRole] = {
          ...(this.peers[remoteRole] || {}),
          senderId: raw.senderId || payload.clientId || null,
          clientId: payload.clientId || raw.senderId || null,
          role: remoteRole,
          name: payload.name || this.peers[remoteRole]?.name || '',
          online: true,
          status: payload.status || 'online',
          x: payload.x ?? this.peers[remoteRole]?.x,
          y: payload.y ?? this.peers[remoteRole]?.y,
          roomId: payload.roomId || this.peers[remoteRole]?.roomId || 'bakery',
          spotId: payload.spotId !== undefined ? payload.spotId : (this.peers[remoteRole]?.spotId ?? null),
          facing: payload.facing || this.peers[remoteRole]?.facing || 'left',
          extra: nextExtra,
          lastSeen: now,
        };
        this._recomputePartnerOnline();
        this._emit('presence', {
          ...payload,
          type: 'presence',
          role: remoteRole,
          senderId: raw.senderId || payload.clientId || null,
          online: true,
          status: payload.status || 'online',
          extra: { ...nextExtra },
          partnerOnline: this.partnerOnline,
          peers: this._clonePeers(),
          payload,
          ts: raw.ts || now,
        });
        if (this.partnerOnline !== prevOnline) {
          this._emitStatus();
        }
      }
      return;
    }

    // Server identity verification responses (never filtered by self senderId)
    if (source === 'ws' && type === 'auth_ok') {
      const verifiedRole = normalizeRole(payload.role ?? raw.role) || this.role;
      const isHostVerified = verifiedRole === 'you' && Boolean(payload.hostVerified);
      this.hostVerified = isHostVerified;
      this.authRequired = false;
      this._pendingHostPin = '';
      this._pendingTakeover = false;

      if (verifiedRole === 'you') {
        if (typeof payload.hostToken === 'string' && payload.hostToken) {
          this.setHostToken(this.roomCode, payload.hostToken);
        }
        if (typeof payload.hostPin === 'string' && payload.hostPin) {
          setCachedHostPinInternal(this.roomCode, payload.hostPin);
        }
      }
      if (!this.isSplitTab && typeof window !== 'undefined') {
        safeStorageSet(window.localStorage, `${ROLE_HINT_PREFIX}${this.roomCode}`, verifiedRole);
      }

      this._applyAssignedRole(verifiedRole, 'auth_ok', raw);
      const authPayload = {
        ok: true,
        roomCode: this.roomCode,
        role: verifiedRole,
        hostVerified: isHostVerified,
        hostPin: verifiedRole === 'you' ? (payload.hostPin || this.getCachedHostPin(this.roomCode)) : '',
        hostName: payload.hostName || '',
        partnerName: payload.partnerName || '',
        migratedLegacy: Boolean(payload.migratedLegacy),
        payload,
        ts: raw.ts || now,
      };
      this._emit('auth_ok', authPayload);
      this._emit('identity_updated', authPayload);
      this._emitStatus();
      return;
    }

    if (source === 'ws' && type === 'auth_required') {
      this.hostVerified = false;
      this.authRequired = true;
      this._pendingHostPin = '';
      this._clearReconnectTimer();
      if (payload.tokenInvalid === true) {
        this.clearHostToken(this.roomCode);
      }
      this._closeWebSocket(false);
      // NEVER silently flip this.role to 'her'; notify UI to open Comic Role Picker
      this._emit('auth_required', {
        ok: false,
        roomCode: this.roomCode,
        error: payload.error || 'host_pin_required',
        tokenInvalid: Boolean(payload.tokenInvalid),
        isLegacyUnclaimed: Boolean(payload.isLegacyUnclaimed),
        requestedRole: normalizeRole(payload.requestedRole) || this.role,
        hostName: payload.hostName || '',
        partnerName: payload.partnerName || '',
        retryAfterSec: Number(payload.retryAfterSec || 0),
        payload,
        ts: raw.ts || now,
      });
      this._emitStatus();
      return;
    }

    // Server role assignment & snapshot messages (never filtered by self senderId)
    if (type === 'role_assigned' || type === 'welcome' || type === 'assigned') {
      const assigned = normalizeRole(
        payload.assignedRole ?? payload.role ?? raw.assignedRole ?? raw.role ?? raw.yourRole,
      );
      // Never silently demote an explicit role on welcome/snapshot
      if (assigned && (!this.explicitRole || assigned === this.role)) {
        this._applyAssignedRole(assigned, 'snapshot', raw);
      }
      const rawPeers = payload.peers ?? raw.peers;
      if (rawPeers) {
        this._syncPeersFromServer(rawPeers);
        this._emitStatus();
      }
      const snapRev = Number.isInteger(payload.rev) ? payload.rev : (Number.isInteger(raw.rev) ? raw.rev : null);
      if (snapRev !== null && snapRev >= 0) {
        this._roomStateRev = snapRev;
      }
      const roomState = payload.roomState ?? payload.state ?? raw.roomState ?? raw.state ?? null;
      if (
        type === 'welcome' ||
        roomState !== null ||
        payload.recentChat !== undefined ||
        raw.snapshot !== undefined
      ) {
        this._lastRemoteSeq.clear();
        this._lastRemoteTs.clear();
        this._emit('snapshot', {
          ...payload,
          ...raw,
          type: 'snapshot',
          roomCode: this.roomCode,
          role: this.role,
          assignedRole: this.role,
          roomState,
          state: roomState,
          rev: snapRev !== null ? snapRev : this._roomStateRev,
          recentChat: Array.isArray(payload.recentChat) ? payload.recentChat : [],
          peers: this._clonePeers(),
          peerList: Array.isArray(rawPeers) ? rawPeers : undefined,
          payload,
        });
      }
      return;
    }

    if (type === 'snapshot' || type === 'room_snapshot') {
      const assigned = normalizeRole(
        payload.assignedRole ?? payload.role ?? raw.assignedRole ?? raw.role ?? raw.yourRole,
      );
      // Strict non-demoting rule: snapshot NEVER flips an explicitly chosen role
      if (assigned && !this.explicitRole && assigned !== this.role) {
        this._applyAssignedRole(assigned, 'snapshot', raw);
      }
      const rawPeers = payload.peers ?? raw.peers;
      if (rawPeers) {
        this._syncPeersFromServer(rawPeers);
      }
      this._lastRemoteSeq.clear();
      this._lastRemoteTs.clear();
      const snapRev = Number.isInteger(payload.rev) ? payload.rev : (Number.isInteger(raw.rev) ? raw.rev : 0);
      if (snapRev >= 0) {
        this._roomStateRev = snapRev;
      }
      const roomState = payload.roomState ?? payload.state ?? payload.roomStateSummary ?? raw.roomState ?? raw.state ?? null;
      this._emit('snapshot', {
        ...payload,
        ...raw,
        type: 'snapshot',
        roomCode: this.roomCode,
        role: this.role,
        assignedRole: this.role,
        hostVerified: Boolean(this.hostVerified || payload.hostVerified),
        pendingAuth: Boolean(payload.pendingAuth),
        roomState,
        state: roomState,
        recentChat: Array.isArray(payload.recentChat) ? payload.recentChat : [],
        rev: snapRev,
        onlineCount: Number.isInteger(payload.onlineCount) ? payload.onlineCount : (this.partnerOnline ? 2 : 1),
        peers: this._clonePeers(),
        peerList: Array.isArray(rawPeers) ? rawPeers : undefined,
        payload,
      });
      this._emitStatus();
      return;
    }

    if (type === 'state_ack') {
      const ackRev = Number.isInteger(payload.rev) ? payload.rev : (Number.isInteger(raw.rev) ? raw.rev : null);
      if (ackRev !== null && ackRev >= 0) {
        if (ackRev > this._roomStateRev) {
          this._roomStateRev = ackRev;
        }
        this._emit('state_ack', {
          type: 'state_ack',
          roomCode: this.roomCode,
          rev: ackRev,
          payload,
          ts: raw.ts || now,
        });
      }
      return;
    }

    // Room-wide synthesized pet_double (must deliver to BOTH partners)
    if (type === 'pet_double') {
      const msgId = extractMsgId(raw, payload);
      if (msgId && this._isSeenMsgId(msgId, now)) return;
      if (now - this._lastPetDoubleAt < PET_DOUBLE_COOLDOWN_MS) return;
      if (msgId) this._recordSeenMsgId(msgId, now);
      this._lastPetDoubleAt = now;
      this._recentPetActions.clear();
      this._emit('pet_double', {
        ...payload,
        ...raw,
        type: 'pet_double',
        roomCode: this.roomCode,
        payload,
        ts: raw.ts || payload.ts || now,
      });
      return;
    }

    // Presence updates (may come from server with peers list or from partner)
    if (type === 'presence' || type === 'peer_joined' || type === 'peer_left' || type === 'peers') {
      const rawPeers = payload.peers ?? raw.peers;
      if (raw.senderId && raw.senderId === this.senderId && !rawPeers) return;
      if (this._isDuplicatePacket(source, type, raw, payload, now)) return;

      const prevOnline = this.partnerOnline;
      if (rawPeers) {
        this._syncPeersFromServer(rawPeers);
      }

      const peerRole = normalizeRole(raw.role ?? payload.role);
      const statusStr = String(payload.status ?? raw.status ?? '');
      const isOnline =
        type === 'peer_left'
          ? false
          : payload.online !== undefined
            ? Boolean(payload.online)
            : raw.online !== undefined
              ? Boolean(raw.online)
              : statusStr !== 'offline';

      if (type === 'peer_joined' || type === 'peer_left' || !isOnline) {
        this._clearRemoteSeqFor(peerRole, raw.senderId || payload.clientId || null);
      }

      if (peerRole && peerRole !== this.role) {
        if (isOnline) {
          const prevPeer = this.peers[peerRole] || {};
          const prevExtra = isPlainObject(prevPeer.extra) ? prevPeer.extra : {};
          const mergedExtra = isPlainObject(payload.extra)
            ? (Object.keys(payload.extra).length > 0 ? { ...prevExtra, ...payload.extra } : { ...prevExtra })
            : { ...prevExtra };
          this.peers[peerRole] = {
            ...prevPeer,
            senderId: raw.senderId || payload.clientId || prevPeer.senderId || null,
            clientId: payload.clientId || raw.senderId || prevPeer.clientId || null,
            role: peerRole,
            name: payload.name || prevPeer.name || '',
            online: true,
            status: statusStr || 'online',
            x: payload.x ?? prevPeer.x,
            y: payload.y ?? prevPeer.y,
            roomId: payload.roomId || prevPeer.roomId || 'bakery',
            spotId: payload.spotId !== undefined ? payload.spotId : (prevPeer.spotId ?? null),
            facing: payload.facing || prevPeer.facing || 'left',
            extra: mergedExtra,
            lastSeen: now,
          };
          if (source === 'bc' && raw.senderId) {
            this._registerBcPeer(raw.senderId, peerRole, now);
          }
        } else if (!rawPeers) {
          this.peers[peerRole] = null;
        }
        this._recomputePartnerOnline();
      }

      const partnerRole = getOppositeRole(this.role);
      const effectiveRole = peerRole || partnerRole;
      const syncedExtra = isPlainObject(this.peers[effectiveRole]?.extra)
        ? { ...this.peers[effectiveRole].extra }
        : (isPlainObject(payload.extra) ? { ...payload.extra } : {});
      this._emit('presence', {
        ...payload,
        ...raw,
        type: 'presence',
        role: effectiveRole,
        online: peerRole ? isOnline : this.partnerOnline,
        status: statusStr || (isOnline ? 'online' : 'offline'),
        extra: syncedExtra,
        partnerOnline: this.partnerOnline,
        peers: this._clonePeers(),
        payload,
        ts: raw.ts || now,
      });

      if (this.partnerOnline !== prevOnline || rawPeers) {
        this._emitStatus();
      }
      return;
    }

    // Ignore our own echoes for all player-originated broadcasts
    if (raw.senderId && raw.senderId === this.senderId) return;

    // When both local tabs are cloud-connected, let the authoritative DO server deliver state_sync
    // (which includes merged SQLite state and monotonic rev) so zero duplicate state_sync occurs.
    if (type === 'state_sync' && source === 'bc' && this.wsConnected && raw.fromWsConnected === true) {
      return;
    }

    // Zero-duplicate filter across WebSocket + BroadcastChannel
    if (this._isDuplicatePacket(source, type, raw, payload, now)) return;

    // Drop stale out-of-order position / cursor packets using monotonic seq keyed by senderId (fallback to ts)
    const remoteRole = normalizeRole(raw.role ?? payload.role) || getOppositeRole(this.role);
    const remoteSenderId = raw.senderId || payload.clientId || 'anon';
    const isCursorGame = type === 'game_sync' && isGameCursorPacket(payload);
    const isStaleSensitive = type === 'move' || isCursorGame;
    const rawSeq = payload.seq ?? raw.seq;
    const packetSeq = Number.isFinite(Number(rawSeq)) ? Math.floor(Number(rawSeq)) : null;
    const packetTs = typeof raw.ts === 'number' ? raw.ts : (typeof payload.ts === 'number' ? payload.ts : null);
    if (isStaleSensitive) {
      const orderKey = `${isCursorGame ? 'game_cursor' : type}|${remoteRole}|${remoteSenderId}`;
      if (packetSeq !== null) {
        const lastSeq = this._lastRemoteSeq.get(orderKey);
        if (lastSeq !== undefined && packetSeq < lastSeq) return;
        this._lastRemoteSeq.delete(orderKey);
        this._lastRemoteSeq.set(orderKey, packetSeq);
        while (this._lastRemoteSeq.size > MAX_LAST_REMOTE_SEQ_ENTRIES) {
          const oldest = this._lastRemoteSeq.keys().next().value;
          if (oldest === undefined) break;
          this._lastRemoteSeq.delete(oldest);
        }
      } else if (packetTs !== null) {
        const lastTs = this._lastRemoteTs.get(orderKey) || 0;
        if (packetTs < lastTs) return;
        this._lastRemoteTs.delete(orderKey);
        this._lastRemoteTs.set(orderKey, packetTs);
      }
      if (this._lastRemoteTs.size > MAX_LAST_REMOTE_SEQ_ENTRIES) {
        for (const [k, ts] of this._lastRemoteTs.entries()) {
          if (now - ts > 60000 || this._lastRemoteTs.size > MAX_LAST_REMOTE_SEQ_ENTRIES) {
            this._lastRemoteTs.delete(k);
          } else {
            break;
          }
        }
      }
    }

    // Any valid remote message proves partner is active
    this._touchRemotePeer(source, remoteRole, raw.senderId || payload.clientId, now);

    // Track remote pet actions for local pet_double fallback
    if (type === 'pet_action') {
      const action = String(payload.action ?? payload.kind ?? raw.action ?? 'pet');
      const eligible = isEligiblePetAction({ ...payload, action });
      if (eligible) {
        this._recentPetActions.set(remoteRole, {
          role: remoteRole,
          senderId: raw.senderId || payload.clientId || null,
          action,
          payload,
          ts: now,
        });
      }
      this._emit('pet_action', {
        ...payload,
        ...raw,
        type: 'pet_action',
        role: remoteRole,
        action,
        payload,
        ts: raw.ts || now,
      });
      if (eligible && !this.wsConnected && !payload.triggersDouble) {
        this._maybeTriggerLocalPetDouble(now, action, payload, false);
      }
      return;
    }

    // Route remaining standard events with flattened fields + preserved payload
    if (type === 'typing') {
      const isTyping = Boolean(payload.active ?? payload.isTyping ?? payload.typing ?? raw.active ?? raw.typing);
      this._emit('typing', {
        ...payload,
        ...raw,
        type: 'typing',
        role: remoteRole,
        active: isTyping,
        isTyping,
        typing: isTyping,
        payload,
        ts: raw.ts || now,
      });
      return;
    }

    if (type === 'state_sync') {
      const patch = payload.patch ?? payload.roomState ?? payload.state ?? payload;
      const roomState = payload.roomState ?? payload.state ?? payload.patch ?? payload;
      const syncRev = Number.isInteger(payload.rev) ? payload.rev : undefined;
      if (syncRev !== undefined && syncRev > this._roomStateRev) {
        this._roomStateRev = syncRev;
      }
      this._emit('state_sync', {
        ...payload,
        ...raw,
        type: 'state_sync',
        role: remoteRole,
        patch,
        roomState,
        state: roomState,
        rev: syncRev,
        payload,
        ts: raw.ts || now,
      });
      return;
    }

    if (type === 'move') {
      this._emit('move', {
        ...payload,
        ...raw,
        type: 'move',
        role: remoteRole,
        ...(payload.pose === undefined ? { pose: payload } : {}),
        payload,
        ts: raw.ts || now,
      });
      return;
    }

    if (type === 'voice_signal') {
      const sigKind = String(payload.kind || '').toLowerCase();
      if ((sigKind === 'join' || sigKind === 'leave') && this.peers[remoteRole]) {
        const prevExtra = isPlainObject(this.peers[remoteRole].extra) ? this.peers[remoteRole].extra : {};
        this.peers[remoteRole] = {
          ...this.peers[remoteRole],
          extra: { ...prevExtra, inVoice: sigKind === 'join' },
        };
      }
      this._emit('voice_signal', {
        ...payload,
        ...raw,
        type: 'voice_signal',
        role: remoteRole,
        payload,
        ts: raw.ts || now,
      });
      return;
    }

    switch (type) {
      case 'emote':
      case 'chat':
      case 'coop_action':
      case 'room_interact':
      case 'face_react':
      case 'nudge':
      case 'mood_update':
      case 'spinner_spin':
      case 'game_invite':
      case 'game_sync':
      case 'tv_sync':
      case 'tv_react':
      case 'focus_sync':
      case 'desk_sync':
      case 'garden_sync':
      case 'house_fx':
      case 'living_home_sync':
      case 'photobooth_sync':
        this._emit(type, {
          ...payload,
          ...raw,
          type,
          role: remoteRole,
          payload,
          ts: raw.ts || now,
        });
        break;
      default:
        break;
    }
  }

  _clearRemoteSeqFor(role = null, senderId = null) {
    if (!role && !senderId) {
      this._lastRemoteSeq.clear();
      this._lastRemoteTs.clear();
      return;
    }
    const roleTag = role ? `|${role}|` : null;
    const senderSuffix = senderId ? `|${senderId}` : null;
    const matches = (key) =>
      (roleTag && key.includes(roleTag)) || (senderSuffix && key.endsWith(senderSuffix));
    for (const key of Array.from(this._lastRemoteSeq.keys())) {
      if (matches(key)) this._lastRemoteSeq.delete(key);
    }
    for (const key of Array.from(this._lastRemoteTs.keys())) {
      if (matches(key)) this._lastRemoteTs.delete(key);
    }
  }

  /* ========================================================================
     BroadcastChannel Peer Negotiation & Snapshot Handoff
     ======================================================================== */

  _isRoleLockedLocally() {
    return Boolean(
      this.hostVerified ||
      this.hasTrustedHostToken(this.roomCode) ||
      this.isSplitTab ||
      this.explicitRole,
    );
  }

  _handleBcHello(raw, payload, now) {
    if (!raw.senderId || raw.senderId === this.senderId) return;

    let peerRole = normalizeRole(raw.role ?? payload.role) || getOppositeRole(this.role);
    let assignRole = null;

    // Never auto-flip a verified, trusted-token, split-tab, or explicitly chosen role
    if (!this.wsConnected && peerRole === this.role) {
      if (this._isRoleLockedLocally()) {
        // Keep our role intact; do not silently flip Host to Partner
        if (this.role === 'you' && !payload.isSplitTab && !payload.explicit) {
          peerRole = 'her';
          assignRole = 'her';
        }
      } else {
        const myWins = this._doesLocalTabKeepSlot(raw, payload);
        if (myWins) {
          peerRole = getOppositeRole(this.role);
          assignRole = peerRole;
        } else {
          const nextMyRole = getOppositeRole(this.role);
          this._applyAssignedRole(nextMyRole, 'local', raw);
        }
      }
    }

    this._clearRemoteSeqFor(peerRole, raw.senderId);
    this._registerBcPeer(raw.senderId, peerRole, now);
    const prevOnline = this.partnerOnline;
    const prevExtra = isPlainObject(this.peers[peerRole]?.extra) ? this.peers[peerRole].extra : {};
    const nextExtra = isPlainObject(payload.extra)
      ? (Object.keys(payload.extra).length > 0 ? { ...prevExtra, ...payload.extra } : { ...prevExtra })
      : { ...prevExtra };
    this.peers[peerRole] = {
      senderId: raw.senderId,
      clientId: raw.senderId,
      role: peerRole,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: nextExtra,
      lastSeen: now,
    };
    this._recomputePartnerOnline();

    // Reply with our identity, optional conflict reassignment, and current room state snapshot
    const summary = this._resolveRoomStateSummary();
    this._postBcRaw({
      v: PROTOCOL_VERSION,
      type: 'hello_ack',
      roomCode: this.roomCode,
      senderId: this.senderId,
      targetSenderId: raw.senderId,
      role: this.role,
      ts: now,
      payload: {
        targetSenderId: raw.senderId,
        explicitRole: this.explicitRole,
        joinedAt: this._joinedAt,
        name: this._displayName,
        status: this._myStatus,
        extra: { ...this._myExtra },
        assignRole,
        roomStateSummary: summary,
        roomState: isPlainObject(summary) ? summary : null,
      },
    });

    this._emit('presence', {
      type: 'presence',
      role: peerRole,
      senderId: raw.senderId,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: { ...nextExtra },
      partnerOnline: this.partnerOnline,
      peers: this._clonePeers(),
      payload,
      ts: now,
    });

    if (this.partnerOnline !== prevOnline) {
      this._emitStatus();
    }
  }

  _handleBcHelloAck(raw, payload, now) {
    if (!raw.senderId || raw.senderId === this.senderId) return;
    const targetId = raw.targetSenderId ?? payload.targetSenderId;
    if (targetId && targetId !== this.senderId) return;

    const assigned = normalizeRole(payload.assignRole ?? raw.assignRole);
    if (!this.wsConnected && !this._isRoleLockedLocally() && assigned && assigned !== this.role) {
      this._applyAssignedRole(assigned, 'local', raw);
      this._postBcRaw(
        this._makeEnvelope(
          'presence',
          {
            status: this._myStatus,
            online: true,
            name: this._displayName,
            extra: { ...this._myExtra },
          },
          now,
        ),
      );
    }

    const peerRole = normalizeRole(raw.role) || getOppositeRole(this.role);
    this._registerBcPeer(raw.senderId, peerRole, now);
    const prevOnline = this.partnerOnline;
    const prevExtra = isPlainObject(this.peers[peerRole]?.extra) ? this.peers[peerRole].extra : {};
    const nextExtra = isPlainObject(payload.extra)
      ? (Object.keys(payload.extra).length > 0 ? { ...prevExtra, ...payload.extra } : { ...prevExtra })
      : { ...prevExtra };
    this.peers[peerRole] = {
      senderId: raw.senderId,
      clientId: raw.senderId,
      role: peerRole,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: nextExtra,
      lastSeen: now,
    };
    this._recomputePartnerOnline();

    const summary = payload.roomStateSummary ?? payload.roomState ?? null;
    if (!this.wsConnected && summary !== null) {
      this._lastRemoteSeq.clear();
      this._lastRemoteTs.clear();
      this._emit('snapshot', {
        type: 'snapshot',
        roomCode: this.roomCode,
        role: this.role,
        assignedRole: this.role,
        peers: this._clonePeers(),
        roomStateSummary: summary,
        roomState: summary,
        state: summary,
        recentChat: [],
        source: 'local-tabs',
        payload,
        ts: raw.ts || now,
      });
    }

    this._emit('presence', {
      type: 'presence',
      role: peerRole,
      senderId: raw.senderId,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: { ...nextExtra },
      partnerOnline: this.partnerOnline,
      peers: this._clonePeers(),
      payload,
      ts: now,
    });

    if (this.partnerOnline !== prevOnline) {
      this._emitStatus();
    }
  }

  _handleBcHeartbeat(raw, payload, now) {
    if (!raw.senderId || raw.senderId === this.senderId) return;
    const peerRole = normalizeRole(raw.role) || getOppositeRole(this.role);
    const wasKnown = this._bcPeers.has(raw.senderId);
    this._registerBcPeer(raw.senderId, peerRole, now);

    if (peerRole !== this.role) {
      const prevOnline = this.partnerOnline;
      const prevExtra = isPlainObject(this.peers[peerRole]?.extra) ? this.peers[peerRole].extra : {};
      const nextExtra = isPlainObject(payload.extra)
        ? (Object.keys(payload.extra).length > 0 ? { ...prevExtra, ...payload.extra } : { ...prevExtra })
        : { ...prevExtra };
      this.peers[peerRole] = {
        ...(this.peers[peerRole] || {}),
        senderId: raw.senderId,
        clientId: raw.senderId,
        role: peerRole,
        name: payload.name || this.peers[peerRole]?.name || '',
        online: true,
        status: payload.status || 'online',
        extra: nextExtra,
        lastSeen: now,
      };
      this._recomputePartnerOnline();
      if (!wasKnown || this.partnerOnline !== prevOnline) {
        this._emit('presence', {
          type: 'presence',
          role: peerRole,
          senderId: raw.senderId,
          online: true,
          status: payload.status || 'online',
          extra: { ...nextExtra },
          partnerOnline: this.partnerOnline,
          peers: this._clonePeers(),
          payload,
          ts: now,
        });
        this._emitStatus();
      }
    }
  }

  _handleBcBye(raw, now) {
    if (!raw.senderId || raw.senderId === this.senderId) return;
    const tracked = this._bcPeers.get(raw.senderId);
    this._bcPeers.delete(raw.senderId);
    if (!this._disconnected && !isNativeIosShell() && this._getDesiredBcHeartbeatMs() !== this._bcHeartbeatIntervalMs) {
      this._startBcHeartbeat();
    }

    const peerRole = normalizeRole(raw.role) || tracked?.role || getOppositeRole(this.role);
    this._clearRemoteSeqFor(peerRole, raw.senderId);
    if (peerRole === this.role) return;

    const existing = this.peers[peerRole];
    if (existing && (!existing.senderId || existing.senderId === raw.senderId)) {
      const prevOnline = this.partnerOnline;
      this.peers[peerRole] = null;
      this._recomputePartnerOnline();
      this._emit('presence', {
        type: 'presence',
        role: peerRole,
        senderId: raw.senderId,
        online: false,
        status: 'offline',
        extra: {},
        partnerOnline: this.partnerOnline,
        peers: this._clonePeers(),
        ts: now,
      });
      if (this.partnerOnline !== prevOnline) {
        this._emitStatus();
      }
    }
  }

  _doesLocalTabKeepSlot(remoteHello, remotePayload) {
    const myExplicit = this.explicitRole === this.role;
    const remoteExplicit =
      normalizeRole(remotePayload.explicitRole ?? remoteHello.explicitRole) === this.role ||
      remotePayload.explicit === true;
    if (myExplicit !== remoteExplicit) return myExplicit;

    const remoteJoinedAt = Number(remotePayload.joinedAt ?? remoteHello.joinedAt ?? 0);
    if (remoteJoinedAt > 0 && remoteJoinedAt !== this._joinedAt) {
      return this._joinedAt < remoteJoinedAt;
    }

    return this.senderId < String(remoteHello.senderId || '');
  }

  /* ========================================================================
     Role & Peer State Helpers
     ======================================================================== */

  _applyAssignedRole(nextRole, source, raw) {
    const previousRole = this.role;
    const changed = nextRole !== previousRole;
    this.role = nextRole;

    if (typeof window !== 'undefined') {
      safeStorageSet(window.sessionStorage, SESSION_ROLE_KEY, this.role);
    }

    const now = Date.now();
    if (changed && this.peers[previousRole]?.senderId === this.senderId) {
      this.peers[previousRole] = null;
    }
    this.peers[this.role] = {
      ...(this.peers[this.role] || {}),
      senderId: this.senderId,
      clientId: this.senderId,
      role: this.role,
      name: this._displayName,
      online: true,
      status: this._myStatus,
      extra: { ...this._myExtra },
      lastSeen: now,
    };

    this._recomputePartnerOnline();

    if (changed || source === 'user_claim' || source === 'auth_ok' || source === 'split_tab') {
      this._emit('role_assigned', {
        role: this.role,
        previousRole,
        explicit: Boolean(this.explicitRole),
        hostVerified: this.hostVerified,
        source,
        peers: this._clonePeers(),
        roomCode: this.roomCode,
        raw,
      });
      this._emitStatus();
    }
  }

  _syncPeersFromServer(rawPeers) {
    if (!rawPeers) return;
    const now = Date.now();
    const next = { you: null, her: null };

    if (Array.isArray(rawPeers)) {
      for (const p of rawPeers) {
        const slot = normalizeRole(p?.role);
        if (!slot || p.online === false) continue;
        next[slot] = {
          senderId: p.senderId || p.clientId || p.id || null,
          clientId: p.clientId || p.senderId || p.id || null,
          role: slot,
          name: p.name || '',
          online: true,
          status: p.status || 'online',
          x: p.x,
          y: p.y,
          roomId: p.roomId || 'bakery',
          spotId: p.spotId ?? null,
          facing: p.facing || (slot === 'you' ? 'right' : 'left'),
          extra: isPlainObject(p.extra) ? { ...p.extra } : {},
          lastSeen: p.lastSeen || now,
        };
      }
    } else if (isPlainObject(rawPeers)) {
      for (const slot of ['you', 'her']) {
        const val = rawPeers[slot];
        if (!val) continue;
        if (val === true) {
          next[slot] = {
            senderId: null,
            clientId: null,
            role: slot,
            name: '',
            online: true,
            status: 'online',
            extra: {},
            lastSeen: now,
          };
        } else if (isPlainObject(val) && val.online !== false) {
          next[slot] = {
            senderId: val.senderId || val.clientId || val.id || null,
            clientId: val.clientId || val.senderId || val.id || null,
            role: slot,
            name: val.name || '',
            online: true,
            status: val.status || 'online',
            x: val.x,
            y: val.y,
            roomId: val.roomId || 'bakery',
            spotId: val.spotId ?? null,
            facing: val.facing || (slot === 'you' ? 'right' : 'left'),
            extra: isPlainObject(val.extra) ? { ...val.extra } : {},
            lastSeen: val.lastSeen || now,
          };
        }
      }
    }

    if (!this._disconnected) {
      const serverSelfExtra = isPlainObject(next[this.role]?.extra) ? next[this.role].extra : {};
      next[this.role] = {
        ...(next[this.role] || {}),
        senderId: this.senderId,
        clientId: this.senderId,
        role: this.role,
        name: this._displayName,
        online: true,
        status: this._myStatus,
        extra: { ...serverSelfExtra, ...this._myExtra },
        lastSeen: now,
      };
    }

    this.peers = next;
    this._recomputePartnerOnline();
  }

  _recomputePartnerOnline() {
    const partnerRole = getOppositeRole(this.role);
    const partner = this.peers[partnerRole];
    this.partnerOnline = Boolean(partner && partner.online !== false);
  }

  _touchRemotePeer(source, remoteRole, senderId, now) {
    if (remoteRole === this.role) return;
    if (source === 'bc' && senderId) {
      this._registerBcPeer(senderId, remoteRole, now);
    }
    const prevOnline = this.partnerOnline;
    const existing = this.peers[remoteRole];
    this.peers[remoteRole] = {
      ...(existing || {}),
      senderId: senderId || existing?.senderId || null,
      clientId: senderId || existing?.clientId || null,
      role: remoteRole,
      online: true,
      status: existing?.status || 'online',
      extra: isPlainObject(existing?.extra) ? { ...existing.extra } : {},
      lastSeen: now,
    };
    this._recomputePartnerOnline();
    if (this.partnerOnline !== prevOnline) {
      this._emit('presence', {
        type: 'presence',
        role: remoteRole,
        senderId: senderId || null,
        online: true,
        status: this.peers[remoteRole].status,
        extra: { ...this.peers[remoteRole].extra },
        partnerOnline: this.partnerOnline,
        peers: this._clonePeers(),
        ts: now,
      });
      this._emitStatus();
    }
  }

  /* ========================================================================
     Dual-Transport Deduplication Helpers
     ======================================================================== */

  _isSeenMsgId(msgId, now) {
    const seenAt = this._seenMsgIds.get(msgId);
    if (seenAt === undefined) return false;
    if (now - seenAt > DEDUPE_MSG_TTL_MS) {
      this._seenMsgIds.delete(msgId);
      return false;
    }
    return true;
  }

  _recordSeenMsgId(msgId, now) {
    this._seenMsgIds.set(msgId, now);
    if (this._seenMsgIds.size > DEDUPE_MAX_ENTRIES) {
      for (const [key, ts] of this._seenMsgIds.entries()) {
        if (now - ts > DEDUPE_MSG_TTL_MS || this._seenMsgIds.size > DEDUPE_MAX_ENTRIES - 50) {
          this._seenMsgIds.delete(key);
        } else {
          break;
        }
      }
    }
  }

  _isDuplicatePacket(source, type, raw, payload, now) {
    const role = normalizeRole(raw.role ?? payload.role) || '';
    const fp = buildCrossTransportKey(type, role, raw, payload);
    const otherSource = source === 'ws' ? 'bc' : 'ws';
    const otherKey = `${otherSource}|${fp}`;

    // Primary layer: exact msgId deduplication
    const msgId = extractMsgId(raw, payload);
    if (msgId) {
      if (this._isSeenMsgId(msgId, now)) {
        const matched = this._crossTransport.get(otherKey);
        if (matched && matched.count > 0) {
          matched.count -= 1;
          if (matched.count <= 0) {
            this._crossTransport.delete(otherKey);
          }
        }
        return true;
      }
      this._recordSeenMsgId(msgId, now);
    }

    // Secondary layer: cross-transport counted fingerprint dedupe in case a relay rewrites msgId
    const otherEntry = this._crossTransport.get(otherKey);
    if (otherEntry && now - otherEntry.ts <= CROSS_TRANSPORT_TTL_MS && otherEntry.count > 0) {
      otherEntry.count -= 1;
      if (otherEntry.count <= 0) {
        this._crossTransport.delete(otherKey);
      }
      return true;
    }

    const selfKey = `${source}|${fp}`;
    const selfEntry = this._crossTransport.get(selfKey);
    if (selfEntry && now - selfEntry.ts <= CROSS_TRANSPORT_TTL_MS) {
      selfEntry.count += 1;
      selfEntry.ts = now;
    } else {
      this._crossTransport.set(selfKey, { count: 1, ts: now });
    }

    if (this._crossTransport.size > 200) {
      for (const [k, v] of this._crossTransport.entries()) {
        if (now - v.ts > CROSS_TRANSPORT_TTL_MS) {
          this._crossTransport.delete(k);
        }
      }
    }

    return false;
  }

  /* ========================================================================
     Timer Cleanup
     ======================================================================== */

  _clearReconnectTimer() {
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
  }

  _clearCloudRetryTimer() {
    if (this._cloudRetryTimer) {
      clearTimeout(this._cloudRetryTimer);
      this._cloudRetryTimer = null;
    }
  }

  _clearPingTimer() {
    if (this._pingTimer) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
  }

  _clearWakePongTimer() {
    if (this._wakePongTimer) {
      clearTimeout(this._wakePongTimer);
      this._wakePongTimer = null;
    }
  }

  _clearBcHeartbeatTimer() {
    if (this._bcHeartbeatTimer) {
      clearInterval(this._bcHeartbeatTimer);
      this._bcHeartbeatTimer = null;
    }
    this._bcHeartbeatIntervalMs = 0;
  }

  _clearThrottleAndPending() {
    if (this._moveTimer) {
      clearTimeout(this._moveTimer);
      this._moveTimer = null;
    }
    this._pendingMove = null;
    if (this._gameCursorTimer) {
      clearTimeout(this._gameCursorTimer);
      this._gameCursorTimer = null;
    }
    this._pendingGameCursor = null;
  }

  _clearAllTimers() {
    this._clearReconnectTimer();
    this._clearCloudRetryTimer();
    this._clearPingTimer();
    this._clearWakePongTimer();
    this._clearBcHeartbeatTimer();
    this._clearThrottleAndPending();
  }
}

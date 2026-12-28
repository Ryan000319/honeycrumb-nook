// Honeycrumb Nook - Dual-Transport Co-Op Network Client (Cloudflare DO WebSocket + BroadcastChannel)
// Zero-dependency ES module supporting seamless 2-tab localhost and cross-device HTTPS sync.

export const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const PROTOCOL_VERSION = 1;
const STORAGE_ROOM_KEY = 'hcn_room_code';
const SESSION_ROLE_KEY = 'hcn_tab_role';
const BC_CHANNEL_PREFIX = 'honeycrumb_room_';

const WS_PING_INTERVAL_MS = 15000;
const WS_WAKE_PONG_TIMEOUT_MS = 4500;
const WS_RECONNECT_BASE_MS = 1000;
const WS_RECONNECT_MAX_MS = 15000;
const HEALTH_TIMEOUT_MS = 3000;

const BC_HEARTBEAT_INTERVAL_MS = 8000;
const BC_PEER_STALE_MS = 24000;

const MOVE_THROTTLE_MS = 33;
const GAME_CURSOR_THROTTLE_MS = 33;
const PET_DOUBLE_WINDOW_MS = 3500;
const PET_DOUBLE_COOLDOWN_MS = 2000;
const DEDUPE_MSG_TTL_MS = 30000;
const DEDUPE_MAX_ENTRIES = 500;
const CROSS_TRANSPORT_TTL_MS = 2500;
const TYPING_HEARTBEAT_MS = 2500;

const VALID_ROLES = new Set(['you', 'her']);
const NON_PET_ACTIONS = new Set(['rename', 'move', 'walk', 'idle']);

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
  return tag === 'cursor';
}

function unwrapPayload(raw) {
  return isPlainObject(raw.payload) ? raw.payload : {};
}

function extractMsgId(raw, payload) {
  const id = raw.msgId ?? payload.msgId ?? payload.msg_id ?? payload.id ?? null;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

function buildCrossTransportKey(type, role, raw, payload) {
  switch (type) {
    case 'chat':
      return `${type}|${role}|${String(payload.text ?? raw.text ?? '')}`;
    case 'emote':
      return `${type}|${role}|${String(payload.emoteId ?? payload.emote ?? raw.emoteId ?? raw.emote ?? '')}`;
    case 'typing':
      return `${type}|${role}|${Boolean(payload.active ?? payload.isTyping ?? payload.typing ?? raw.active ?? raw.typing)}`;
    case 'move':
      return `${type}|${role}|${Math.round(Number(payload.x ?? raw.x ?? 0))}|${Math.round(Number(payload.y ?? raw.y ?? 0))}|${String(payload.roomId ?? payload.spotId ?? raw.roomId ?? raw.spotId ?? '')}|${String(payload.seatId ?? raw.seatId ?? '')}|${Boolean(payload.moving ?? raw.moving)}`;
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
      return `${type}|${role}|${String(payload.gameId ?? raw.gameId ?? '')}|${String(payload.action ?? payload.status ?? raw.action ?? '')}`;
    case 'game_sync':
      return `${type}|${role}|${String(payload.gameId ?? raw.gameId ?? '')}|${String(payload.kind ?? payload.action ?? payload.op ?? raw.kind ?? '')}|${String(payload.seq ?? payload.turn ?? payload.x ?? raw.x ?? '')}`;
    case 'voice_signal':
      return `${type}|${role}|${String(raw.msgId ?? payload.msgId ?? payload.kind ?? '')}|${String(raw.ts ?? '')}`;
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
      return `${type}|${role}`;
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

function getNativeApiOrigin() {
  if (typeof window !== 'undefined') {
    const custom = window.SecondHomeNative?.apiOrigin;
    if (typeof custom === 'string' && /^https?:\/\//i.test(custom)) {
      return custom.replace(/\/+$/, '');
    }
  }
  return NATIVE_CLOUD_ORIGIN;
}

export function buildPartnerInviteUrl(roomCode, myRole = 'you') {
  const partnerRole = getOppositeRole(normalizeRole(myRole) || 'you');
  const safeCode = normalizeRoomCode(roomCode) || String(roomCode || '').trim().toUpperCase();
  if (typeof window === 'undefined' || !window.location) {
    return `?room=${encodeURIComponent(safeCode)}&role=${partnerRole}`;
  }
  if (isNativeIosShell() || window.location.protocol === 'file:') {
    return `${getNativeApiOrigin()}/?room=${encodeURIComponent(safeCode)}&role=${partnerRole}`;
  }
  const hasOrigin = window.location.origin && window.location.origin !== 'null';
  const origin = hasOrigin
    ? window.location.origin
    : `${window.location.protocol}//${window.location.host || ''}`;
  const pathname = window.location.pathname || '/';
  return `${origin}${pathname}?room=${encodeURIComponent(safeCode)}&role=${partnerRole}`;
}

export async function fetchRoomState(roomCode, options = {}) {
  const code = normalizeRoomCode(roomCode);
  if (!code || typeof fetch !== 'function') return null;
  let baseUrl = '';
  if (typeof options.healthPath === 'string' && /^https?:\/\//i.test(options.healthPath)) {
    try {
      baseUrl = new URL(options.healthPath).origin;
    } catch {
      baseUrl = '';
    }
  } else if (typeof options.baseUrl === 'string' && options.baseUrl) {
    baseUrl = options.baseUrl.replace(/\/+$/, '');
  } else if (isNativeIosShell()) {
    baseUrl = getNativeApiOrigin();
  } else if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    const host = window.location.hostname || '';
    if (host.endsWith('github.io')) {
      baseUrl = NATIVE_CLOUD_ORIGIN;
    } else if (host === '127.0.0.1' || host === 'localhost') {
      return null;
    }
  } else {
    return null;
  }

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

export class RoomNet {
  constructor(options = {}) {
    const win = typeof window !== 'undefined' ? window : null;
    const params = win && win.location ? new URLSearchParams(win.location.search) : new URLSearchParams();

    const urlRoom = normalizeRoomCode(params.get('room') || '');
    const urlRole = normalizeRole(params.get('role') || '');
    const optRoom = normalizeRoomCode(options.roomCode || '');
    const optRole = normalizeRole(options.role || '');

    const storedRoom = normalizeRoomCode(safeStorageGet(win?.localStorage, STORAGE_ROOM_KEY) || '');
    const savedTabRole = normalizeRole(safeStorageGet(win?.sessionStorage, SESSION_ROLE_KEY) || '');

    // Public state properties (URL ?room= always overrides stored/default roomCode so invite links always join)
    this.senderId = generateSenderId();
    this.roomCode = urlRoom || optRoom || storedRoom || generateRoomCode();
    this.explicitRole = urlRole || optRole || null;
    this.role = this.explicitRole || savedTabRole || 'you';
    this.wsConnected = false;
    this.partnerOnline = false;
    this.peers = { you: null, her: null };
    this.transportMode = 'connecting'; // 'cloud' | 'local-tabs' | 'connecting'

    // Configuration
    this._wsBase = typeof options.wsBase === 'string' ? options.wsBase : '';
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
    this._cloudBackendAvailable = null; // null = unknown, true = cloud, false = local-only
    this._healthCheckPromise = null;
    this._reconnectAttempts = 0;
    this._reconnectTimer = null;
    this._pingTimer = null;
    this._wakePongTimer = null;
    this._lastPongAt = 0;
    this._lastPingSentAt = 0;
    this.rttMs = null;
    this._moveSeq = 0;
    this._gameSeq = 0;
    this._lastRemoteSeq = new Map();
    this._bcHeartbeatTimer = null;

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
    this._lastRemoteTs = new Map(); // `${type}|${role}` -> ts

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

    // Persist room code + tab role and clean &role= from visible URL
    safeStorageSet(win?.localStorage, STORAGE_ROOM_KEY, this.roomCode);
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
      you: this.peers.you ? { ...this.peers.you } : null,
      her: this.peers.her ? { ...this.peers.her } : null,
    };
  }

  _emitStatus() {
    this._emit('status', {
      roomCode: this.roomCode,
      role: this.role,
      senderId: this.senderId,
      wsConnected: this.wsConnected,
      partnerOnline: this.partnerOnline,
      transportMode: this.transportMode,
      rttMs: this.rttMs,
      peers: this._clonePeers(),
    });
  }

  /* ========================================================================
     URL & Lifecycle Helpers
     ======================================================================== */

  _syncBrowserUrl() {
    if (typeof window === 'undefined' || !window.location || !window.history) return;
    if (window.location.protocol === 'file:' || window.location.origin === 'null') return;
    try {
      const url = new URL(window.location.href);
      const hadRole = url.searchParams.has('role');
      const currentRoom = url.searchParams.get('room');
      if (hadRole || currentRoom !== this.roomCode) {
        url.searchParams.set('room', this.roomCode);
        url.searchParams.delete('role');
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
    }
  }

  _handlePageShow(event) {
    if (this._disconnected) return;
    if (event && event.persisted) {
      this._handleAppWakeup();
    }
  }

  _handleOnline() {
    if (this._disconnected) return;
    if (this._cloudBackendAvailable !== false) {
      this._reconnectAttempts = 0;
      this._clearReconnectTimer();
      if (!this.wsConnected) {
        this._openWebSocket();
      } else {
        this._probeLiveSocket();
      }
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

    if (this._cloudBackendAvailable === false) return;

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
    if (!this._disconnected && this._cloudBackendAvailable !== false) {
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
        source: 'init',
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

    if (isFileProtocol || !hasWebSocket || this._cloudBackendAvailable === false) {
      this._cloudBackendAvailable = false;
      this.wsConnected = false;
      this.transportMode = 'local-tabs';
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
    this.peers = { you: null, her: null };
    this._bcPeers.clear();
    this._lastRemoteSeq.clear();
    this._recentPetActions.clear();
    this._emitStatus();
  }

  switchRoomCode(newCode) {
    const normalized = normalizeRoomCode(newCode);
    if (!normalized) return null;

    if (normalized === this.roomCode && !this._disconnected) {
      this._syncBrowserUrl();
      return this.roomCode;
    }

    const wasActive = !this._disconnected;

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
    this._clearPingTimer();
    this._clearWakePongTimer();
    this._closeBroadcastChannel();
    this._closeWebSocket(true);

    this.roomCode = normalized;
    this.wsConnected = false;
    this.partnerOnline = false;
    this.peers = { you: null, her: null };
    this._bcPeers.clear();
    this._seenMsgIds.clear();
    this._crossTransport.clear();
    this._lastRemoteTs.clear();
    this._lastRemoteSeq.clear();
    this._moveSeq = 0;
    this._recentPetActions.clear();
    this._lastPetDoubleAt = 0;
    this._reconnectAttempts = 0;
    this._joinedAt = Date.now();
    this._roleAssignedEmitted = false;

    if (typeof window !== 'undefined') {
      safeStorageSet(window.localStorage, STORAGE_ROOM_KEY, this.roomCode);
    }
    this._syncBrowserUrl();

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
    const url = buildPartnerInviteUrl(this.roomCode, this.role);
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

  _buildHelloPayload(summary) {
    const base = isPlainObject(summary) ? { ...summary } : {};
    if (typeof base.name === 'string' && base.name.trim()) {
      this._displayName = base.name.trim().slice(0, 24);
    } else if (typeof base.displayName === 'string' && base.displayName.trim()) {
      this._displayName = base.displayName.trim().slice(0, 24);
    }
    return {
      ...base,
      name: this._displayName || base.name || '',
      role: this.role,
      explicit: Boolean(this.explicitRole),
      explicitRole: this.explicitRole,
      joinedAt: this._joinedAt,
      status: this._myStatus,
      extra: { ...this._myExtra },
      roomStateSummary: summary ?? null,
    };
  }

  sendHello(roomStateSummary) {
    if (roomStateSummary !== undefined) {
      this._lastHelloSummary = roomStateSummary;
    }
    const summary = this._resolveRoomStateSummary();
    const msg = this._makeEnvelope('hello', this._buildHelloPayload(summary));
    this._sendDual(msg);
    return msg;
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
    this._sendDual(msg);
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
    }
    const data = { ...payload };
    const inferredKind =
      data.kind ??
      (data.type && data.type !== 'game_sync' ? data.type : undefined) ??
      (isCursor ? 'cursor' : undefined);

    const msg = this._makeEnvelope(
      'game_sync',
      {
        ...data,
        ...(inferredKind !== undefined ? { kind: inferredKind } : {}),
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

  _sendDual(msg) {
    if (this._disconnected) return;
    // BroadcastChannel for zero-latency local-tab sync
    this._postBcRaw(msg);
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

  _sendWsJson(msg) {
    const ws = this._ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Socket write error will trigger onclose reconnect
    }
  }

  /* ========================================================================
     Cloudflare Durable Object WebSocket Transport (/api/room/:code/ws)
     ======================================================================== */

  _buildWsUrl() {
    const params = new URLSearchParams({
      clientId: this.senderId,
      role: this.role,
    });
    if (this.explicitRole) {
      params.set('explicit', '1');
    }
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
    if (this._disconnected || typeof WebSocket === 'undefined') return;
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
      this._reconnectAttempts = 0;
      this._lastPongAt = Date.now();
      this.wsConnected = true;
      this.transportMode = 'cloud';

      this._startPingTimer();
      this._emitStatus();

      // Send hello over WS with latest room state summary
      const summary = this._resolveRoomStateSummary();
      this._sendWsJson(this._makeEnvelope('hello', this._buildHelloPayload(summary)));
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
          this._emitStatus();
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

    ws.onclose = () => {
      if (this._ws !== ws) return;
      this._ws = null;
      this._clearPingTimer();
      this._clearWakePongTimer();

      const wasConnected = this.wsConnected;
      this.wsConnected = false;

      if (this._disconnected) return;

      if (!openedThisSocket && !this._hadWsOpen && this._cloudBackendAvailable === null) {
        this._handleWsInitialFailure();
        return;
      }

      if (this._cloudBackendAvailable === false) {
        this.transportMode = 'local-tabs';
        if (wasConnected) this._emitStatus();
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
    const healthy = await this._probeCloudHealth();
    if (this._disconnected) return;

    if (!healthy) {
      this._cloudBackendAvailable = false;
      this._clearReconnectTimer();
      this.wsConnected = false;
      this.transportMode = 'local-tabs';
      this._emitStatus();
      return;
    }

    this._cloudBackendAvailable = true;
    this.transportMode = 'cloud';
    this._emitStatus();
    this._scheduleReconnect();
  }

  async _probeCloudHealth() {
    if (this._healthCheckPromise) return this._healthCheckPromise;

    this._healthCheckPromise = (async () => {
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
          return Boolean(body && body.ok !== false);
        }
        const text = (await res.text().catch(() => '')).trim().toLowerCase();
        return text.length > 0 && !text.startsWith('<!doctype') && !text.startsWith('<html');
      } catch {
        return false;
      } finally {
        if (timer) clearTimeout(timer);
      }
    })();

    const ok = await this._healthCheckPromise;
    this._cloudBackendAvailable = ok;
    return ok;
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
    if (this._disconnected || this._cloudBackendAvailable === false) return;
    if (this._reconnectTimer) return;

    const expDelay = Math.min(
      WS_RECONNECT_MAX_MS,
      WS_RECONNECT_BASE_MS * Math.pow(2, this._reconnectAttempts),
    );
    const jitter = Math.floor(Math.random() * 400);
    this._reconnectAttempts += 1;

    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      if (!this._disconnected && !this.wsConnected && this._cloudBackendAvailable !== false) {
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
    this._postBcRaw(this._makeEnvelope('hello', this._buildHelloPayload(summary)));
  }

  _startBcHeartbeat() {
    this._clearBcHeartbeatTimer();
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
    }, BC_HEARTBEAT_INTERVAL_MS);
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
        const prevOnline = this.partnerOnline;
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
          extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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

    // Server role assignment & snapshot messages (never filtered by self senderId)
    if (type === 'role_assigned' || type === 'welcome' || type === 'assigned') {
      const assigned = normalizeRole(
        payload.assignedRole ?? payload.role ?? raw.assignedRole ?? raw.role ?? raw.yourRole,
      );
      if (assigned) {
        this._applyAssignedRole(assigned, source === 'ws' ? 'server' : 'local', raw);
      }
      const rawPeers = payload.peers ?? raw.peers;
      if (rawPeers) {
        this._syncPeersFromServer(rawPeers);
        this._emitStatus();
      }
      const roomState = payload.roomState ?? payload.state ?? raw.roomState ?? raw.state ?? null;
      if (
        type === 'welcome' ||
        roomState !== null ||
        payload.recentChat !== undefined ||
        raw.snapshot !== undefined
      ) {
        this._emit('snapshot', {
          ...payload,
          ...raw,
          type: 'snapshot',
          roomCode: this.roomCode,
          role: this.role,
          assignedRole: this.role,
          roomState,
          state: roomState,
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
      if (assigned) {
        this._applyAssignedRole(assigned, source === 'ws' ? 'server' : 'local', raw);
      }
      const rawPeers = payload.peers ?? raw.peers;
      if (rawPeers) {
        this._syncPeersFromServer(rawPeers);
      }
      const roomState = payload.roomState ?? payload.state ?? payload.roomStateSummary ?? raw.roomState ?? raw.state ?? null;
      this._emit('snapshot', {
        ...payload,
        ...raw,
        type: 'snapshot',
        roomCode: this.roomCode,
        role: this.role,
        assignedRole: this.role,
        roomState,
        state: roomState,
        recentChat: Array.isArray(payload.recentChat) ? payload.recentChat : [],
        rev: Number.isInteger(payload.rev) ? payload.rev : 0,
        onlineCount: Number.isInteger(payload.onlineCount) ? payload.onlineCount : (this.partnerOnline ? 2 : 1),
        peers: this._clonePeers(),
        peerList: Array.isArray(rawPeers) ? rawPeers : undefined,
        payload,
      });
      this._emitStatus();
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

      if (peerRole && peerRole !== this.role) {
        if (isOnline) {
          this.peers[peerRole] = {
            ...(this.peers[peerRole] || {}),
            senderId: raw.senderId || payload.clientId || this.peers[peerRole]?.senderId || null,
            clientId: payload.clientId || raw.senderId || this.peers[peerRole]?.clientId || null,
            role: peerRole,
            name: payload.name || this.peers[peerRole]?.name || '',
            online: true,
            status: statusStr || 'online',
            x: payload.x ?? this.peers[peerRole]?.x,
            y: payload.y ?? this.peers[peerRole]?.y,
            roomId: payload.roomId || this.peers[peerRole]?.roomId || 'bakery',
            spotId: payload.spotId !== undefined ? payload.spotId : (this.peers[peerRole]?.spotId ?? null),
            facing: payload.facing || this.peers[peerRole]?.facing || 'left',
            extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
            lastSeen: now,
          };
          if (source === 'bc' && raw.senderId) {
            this._bcPeers.set(raw.senderId, { role: peerRole, lastSeen: now });
          }
        } else if (!rawPeers) {
          this.peers[peerRole] = null;
        }
        this._recomputePartnerOnline();
      }

      const partnerRole = getOppositeRole(this.role);
      this._emit('presence', {
        ...payload,
        ...raw,
        type: 'presence',
        role: peerRole || partnerRole,
        online: peerRole ? isOnline : this.partnerOnline,
        status: statusStr || (isOnline ? 'online' : 'offline'),
        extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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

    // Drop stale out-of-order position / cursor packets using monotonic seq (fallback to ts)
    const remoteRole = normalizeRole(raw.role ?? payload.role) || getOppositeRole(this.role);
    const isStaleSensitive =
      type === 'move' || (type === 'game_sync' && isGameCursorPacket(payload));
    const rawSeq = payload.seq ?? raw.seq;
    const packetSeq = Number.isFinite(Number(rawSeq)) ? Math.floor(Number(rawSeq)) : null;
    const packetTs = typeof raw.ts === 'number' ? raw.ts : (typeof payload.ts === 'number' ? payload.ts : null);
    if (isStaleSensitive) {
      const orderKey = `${type}|${remoteRole}`;
      if (packetSeq !== null) {
        const lastSeq = this._lastRemoteSeq.get(orderKey);
        if (lastSeq !== undefined && packetSeq < lastSeq) return;
        this._lastRemoteSeq.set(orderKey, packetSeq);
      } else if (packetTs !== null) {
        const lastTs = this._lastRemoteTs.get(orderKey) || 0;
        if (packetTs < lastTs) return;
        this._lastRemoteTs.set(orderKey, packetTs);
      }
      if (this._lastRemoteTs.size > 120) {
        for (const [k, ts] of this._lastRemoteTs.entries()) {
          if (now - ts > 60000 || this._lastRemoteTs.size > 100) {
            this._lastRemoteTs.delete(k);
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
      this._emit('state_sync', {
        ...payload,
        ...raw,
        type: 'state_sync',
        role: remoteRole,
        patch,
        roomState,
        state: roomState,
        rev: Number.isInteger(payload.rev) ? payload.rev : undefined,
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
      case 'voice_signal':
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

  /* ========================================================================
     BroadcastChannel Peer Negotiation & Snapshot Handoff
     ======================================================================== */

  _handleBcHello(raw, payload, now) {
    if (!raw.senderId || raw.senderId === this.senderId) return;

    let peerRole = normalizeRole(raw.role ?? payload.role) || getOppositeRole(this.role);
    let assignRole = null;

    // Resolve role slot conflict locally when server is not connected
    if (!this.wsConnected && peerRole === this.role) {
      const myWins = this._doesLocalTabKeepSlot(raw, payload);
      if (myWins) {
        peerRole = getOppositeRole(this.role);
        assignRole = peerRole;
      } else {
        const nextMyRole = getOppositeRole(this.role);
        this._applyAssignedRole(nextMyRole, 'local', raw);
      }
    }

    this._bcPeers.set(raw.senderId, { role: peerRole, lastSeen: now });
    const prevOnline = this.partnerOnline;
    this.peers[peerRole] = {
      senderId: raw.senderId,
      clientId: raw.senderId,
      role: peerRole,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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
      extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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
    if (!this.wsConnected && assigned && assigned !== this.role) {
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
    this._bcPeers.set(raw.senderId, { role: peerRole, lastSeen: now });
    const prevOnline = this.partnerOnline;
    this.peers[peerRole] = {
      senderId: raw.senderId,
      clientId: raw.senderId,
      role: peerRole,
      name: payload.name || '',
      online: true,
      status: payload.status || 'online',
      extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
      lastSeen: now,
    };
    this._recomputePartnerOnline();

    const summary = payload.roomStateSummary ?? payload.roomState ?? null;
    if (!this.wsConnected && summary !== null) {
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
      extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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
    this._bcPeers.set(raw.senderId, { role: peerRole, lastSeen: now });

    if (peerRole !== this.role) {
      const prevOnline = this.partnerOnline;
      this.peers[peerRole] = {
        ...(this.peers[peerRole] || {}),
        senderId: raw.senderId,
        clientId: raw.senderId,
        role: peerRole,
        name: payload.name || this.peers[peerRole]?.name || '',
        online: true,
        status: payload.status || 'online',
        extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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
          extra: isPlainObject(payload.extra) ? { ...payload.extra } : {},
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

    const peerRole = normalizeRole(raw.role) || tracked?.role || getOppositeRole(this.role);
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

    if (changed || source === 'server') {
      this._emit('role_assigned', {
        role: this.role,
        previousRole,
        explicit: Boolean(this.explicitRole),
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
      next[this.role] = {
        ...(next[this.role] || {}),
        senderId: this.senderId,
        clientId: this.senderId,
        role: this.role,
        name: this._displayName,
        online: true,
        status: this._myStatus,
        extra: { ...this._myExtra },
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
      this._bcPeers.set(senderId, { role: remoteRole, lastSeen: now });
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
      extra: existing?.extra || {},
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
        extra: this.peers[remoteRole].extra,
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
    this._clearPingTimer();
    this._clearWakePongTimer();
    this._clearBcHeartbeatTimer();
    this._clearThrottleAndPending();
  }
}

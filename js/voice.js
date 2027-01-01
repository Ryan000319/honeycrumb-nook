// Second Home v20: Room-Only WebRTC Peer-to-Peer Voice Chat Controller
// Audio flows peer-to-peer between people inside the SAME roomCode via CoupleRoomDO WS signaling.
// v20 fixes: hardware-processed mic track sent directly over WebRTC (no silent MediaStreamDestination
// or 0.04 software gate), safe Unified Plan ontrack fallback, autoplay unlock prompt, true Perfect
// Negotiation rollback without mutating remote SDP, robust join/ack handshake + 6s watchdog, and
// expanded STUN + optional Cloudflare Calls TURN credentials via /api/voice/ice.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

const DEFAULT_ICE_SERVERS = [
  { urls: ['stun:stun.cloudflare.com:3478'] },
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
  { urls: ['stun:global.stun.twilio.com:3478'] },
];

const ICE_CACHE_TTL_MS = 10 * 60 * 1000;
const SPATIAL_SAME_ROOM_FREQ_HZ = 18000;
const SPATIAL_DIFF_ROOM_FREQ_HZ = 1350;
const SPATIAL_SAME_ROOM_GAIN = 1.0;
const SPATIAL_DIFF_ROOM_GAIN = 0.78;
const SPATIAL_RAMP_SEC = 0.25;

let cachedIceServers = null;
let cachedIceAt = 0;
let activeVoiceControllerRef = null;

export function setSpatialContext(opts = {}) {
  return activeVoiceControllerRef?.setSpatialContext?.(opts) ?? {
    sameRoom: opts?.sameRoom !== undefined ? Boolean(opts.sameRoom) : true,
    partnerRoomId: typeof opts?.partnerRoomId === 'string' ? opts.partnerRoomId.trim() : '',
  };
}

async function resolveIceServers() {
  const now = Date.now();
  if (cachedIceServers && now - cachedIceAt < ICE_CACHE_TTL_MS) {
    return cachedIceServers;
  }
  const hasHttpOrigin =
    typeof window !== 'undefined' &&
    window.location &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:');
  if (!hasHttpOrigin || typeof fetch !== 'function') {
    return DEFAULT_ICE_SERVERS;
  }
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 1500) : null;
  try {
    const res = await fetch('/api/voice/ice', {
      method: 'GET',
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (res && res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.iceServers) && json.iceServers.length > 0) {
        const merged = [...json.iceServers];
        const seen = new Set(
          merged.flatMap((s) => (Array.isArray(s.urls) ? s.urls : [s.urls])).filter(Boolean),
        );
        for (const def of DEFAULT_ICE_SERVERS) {
          const urls = Array.isArray(def.urls) ? def.urls : [def.urls];
          const missing = urls.filter((u) => !seen.has(u));
          if (missing.length > 0) {
            merged.push({ urls: missing });
            missing.forEach((u) => seen.add(u));
          }
        }
        cachedIceServers = merged;
        cachedIceAt = now;
        return merged;
      }
    }
  } catch (err) {
    console.warn('[voice] /api/voice/ice fallback to default STUN', err?.message || err);
  } finally {
    if (timer) clearTimeout(timer);
  }
  return DEFAULT_ICE_SERVERS;
}

export function createRoomVoiceController({
  getState,
  net,
  sound,
  onStateChange,
  onSpeakingChange,
  onToast,
} = {}) {
  const voiceState = {
    status: 'idle', // 'idle' | 'waiting' | 'connecting' | 'connected' | 'error'
    joined: false,
    muted: false,
    noiseCancel: getState?.()?.settings?.voiceNoiseCancel !== false,
    partnerInVoice: false,
    partnerMuted: false,
    localSpeaking: false,
    partnerSpeaking: false,
    remoteTrackActive: false,
    remoteAudioBlocked: false,
    sameRoom: true,
    partnerRoomId: '',
    roomCode: '',
    errorMsg: '',
  };

  let pc = null;
  let localStream = null;
  let remoteStream = null;
  let remoteAudioEl = null;
  let audioCtx = null;
  let spatialState = {
    sameRoom: true,
    partnerRoomId: '',
  };
  let spatialAudioCtx = null;
  let spatialOwnsCtx = false;
  let spatialStateChangeHandler = null;
  let spatialSource = null;
  let spatialFilter = null;
  let spatialGain = null;
  let spatialRoutingActive = false;
  let localAnalyser = null;
  let localData = null;
  let analyserSource = null;
  let speakingTimer = null;
  let speakingTimerIntervalMs = 0;
  let meterLowBin = 1;
  let meterHighBin = 24;
  let meterNoiseFloor = 8;
  let meterLastSpeechAt = 0;
  let meterLastActive = false;
  let iceRestartTimer = null;
  let connectWatchdogTimer = null;
  let watchdogRetried = false;
  let iceRestartAttempts = 0;
  let makingOffer = false;
  let ignoreOffer = false;
  let pendingIceCandidates = [];
  let audioUnlockBound = false;
  let unsubscribeSignal = null;
  let unsubscribeSnapshot = null;
  let unsubscribePresence = null;
  let destroyed = false;

  const getRole = () => (getState?.()?.activePov === 'her' ? 'her' : 'you');
  const getRoomCode = () => String(getState?.()?.roomCode || '').trim().toUpperCase();
  const isPolite = () => getRole() === 'her';

  function emit() {
    voiceState.roomCode = getRoomCode();
    try {
      onStateChange?.({ ...voiceState });
    } catch {
      // Isolate UI listener errors
    }
  }

  function ensureRemoteAudioEl() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (remoteAudioEl && remoteAudioEl.isConnected) return remoteAudioEl;
    let el = document.getElementById('room-voice-remote-audio');
    if (!el) {
      el = document.createElement('audio');
      el.id = 'room-voice-remote-audio';
      el.autoplay = true;
      el.playsInline = true;
      el.muted = false;
      el.volume = 1.0;
      el.setAttribute('playsinline', '');
      el.setAttribute('autoplay', '');
      el.style.display = 'none';
      document.body.appendChild(el);
    } else {
      el.autoplay = true;
      el.playsInline = true;
    }
    remoteAudioEl = el;
    return el;
  }

  function getSpatialTargetValues() {
    return {
      freq: spatialState.sameRoom ? SPATIAL_SAME_ROOM_FREQ_HZ : SPATIAL_DIFF_ROOM_FREQ_HZ,
      gain: spatialState.sameRoom ? SPATIAL_SAME_ROOM_GAIN : SPATIAL_DIFF_ROOM_GAIN,
    };
  }

  function disconnectSpatialNodesOnly() {
    try {
      spatialSource?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    try {
      spatialFilter?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    try {
      spatialGain?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    spatialSource = null;
    spatialFilter = null;
    spatialGain = null;
    spatialRoutingActive = false;
  }

  function detachSpatialCtxListener() {
    if (spatialAudioCtx && spatialStateChangeHandler) {
      try {
        if (typeof spatialAudioCtx.removeEventListener === 'function') {
          spatialAudioCtx.removeEventListener('statechange', spatialStateChangeHandler);
        } else if (spatialAudioCtx.onstatechange === spatialStateChangeHandler) {
          spatialAudioCtx.onstatechange = null;
        }
      } catch {
        // Ignore listener removal errors
      }
    }
    spatialStateChangeHandler = null;
  }

  function teardownRemoteSpatialGraph() {
    disconnectSpatialNodesOnly();
    detachSpatialCtxListener();
    if (spatialOwnsCtx && spatialAudioCtx) {
      try {
        spatialAudioCtx.close?.();
      } catch {
        // Ignore close errors
      }
    }
    spatialAudioCtx = null;
    spatialOwnsCtx = false;
  }

  function applyPlainAudioFallback(audio = remoteAudioEl) {
    const el = audio || ensureRemoteAudioEl();
    if (!el) return;
    const { gain } = getSpatialTargetValues();
    try {
      el.muted = false;
    } catch {
      // Ignore read-only errors
    }
    try {
      el.volume = gain;
    } catch {
      // Ignore iOS read-only volume errors
    }
  }

  function applySpatialTargets({ animate = true } = {}) {
    const { freq, gain } = getSpatialTargetValues();
    if (
      spatialRoutingActive &&
      spatialAudioCtx &&
      spatialAudioCtx.state === 'running' &&
      spatialFilter &&
      spatialGain
    ) {
      try {
        const now = Number(spatialAudioCtx.currentTime) || 0;
        const endAt = now + SPATIAL_RAMP_SEC;

        if (spatialFilter.frequency) {
          spatialFilter.frequency.cancelScheduledValues?.(now);
          if (animate) {
            const curFreq = Math.max(
              100,
              Number(spatialFilter.frequency.value) ||
                (spatialState.sameRoom ? SPATIAL_DIFF_ROOM_FREQ_HZ : SPATIAL_SAME_ROOM_FREQ_HZ),
            );
            spatialFilter.frequency.setValueAtTime?.(curFreq, now);
            if (typeof spatialFilter.frequency.exponentialRampToValueAtTime === 'function') {
              spatialFilter.frequency.exponentialRampToValueAtTime(freq, endAt);
            } else if (typeof spatialFilter.frequency.linearRampToValueAtTime === 'function') {
              spatialFilter.frequency.linearRampToValueAtTime(freq, endAt);
            } else {
              spatialFilter.frequency.value = freq;
            }
          } else if (typeof spatialFilter.frequency.setValueAtTime === 'function') {
            spatialFilter.frequency.setValueAtTime(freq, now);
          } else {
            spatialFilter.frequency.value = freq;
          }
        }

        if (spatialGain.gain) {
          spatialGain.gain.cancelScheduledValues?.(now);
          if (animate) {
            const curGain = Math.max(
              0.0001,
              Number(spatialGain.gain.value) ||
                (spatialState.sameRoom ? SPATIAL_DIFF_ROOM_GAIN : SPATIAL_SAME_ROOM_GAIN),
            );
            spatialGain.gain.setValueAtTime?.(curGain, now);
            if (typeof spatialGain.gain.linearRampToValueAtTime === 'function') {
              spatialGain.gain.linearRampToValueAtTime(gain, endAt);
            } else {
              spatialGain.gain.value = gain;
            }
          } else if (typeof spatialGain.gain.setValueAtTime === 'function') {
            spatialGain.gain.setValueAtTime(gain, now);
          } else {
            spatialGain.gain.value = gain;
          }
        }

        if (remoteAudioEl) {
          try {
            remoteAudioEl.muted = true;
          } catch {
            // Ignore
          }
        }
        return;
      } catch (err) {
        console.warn('[voice] spatial ramp fallback to plain audio', err?.name || err);
        disconnectSpatialNodesOnly();
      }
    }

    if (spatialRoutingActive && (!spatialAudioCtx || spatialAudioCtx.state !== 'running')) {
      disconnectSpatialNodesOnly();
    }
    if (remoteAudioEl || remoteStream) {
      applyPlainAudioFallback();
    }
  }

  function tryAttachWebAudioSpatialNodes(ctxRef, stream, audio) {
    if (!ctxRef || ctxRef.state !== 'running' || !stream) return false;
    if (typeof ctxRef.createMediaStreamSource !== 'function') return false;
    disconnectSpatialNodesOnly();
    try {
      const { freq, gain } = getSpatialTargetValues();
      const now = Number(ctxRef.currentTime) || 0;

      const src = ctxRef.createMediaStreamSource(stream);
      const filter = ctxRef.createBiquadFilter();
      filter.type = 'lowpass';
      if (filter.frequency?.setValueAtTime) {
        filter.frequency.setValueAtTime(freq, now);
      } else if (filter.frequency) {
        filter.frequency.value = freq;
      }
      if (filter.Q?.setValueAtTime) {
        filter.Q.setValueAtTime(0.707, now);
      }

      const gainNode = ctxRef.createGain();
      if (gainNode.gain?.setValueAtTime) {
        gainNode.gain.setValueAtTime(gain, now);
      } else if (gainNode.gain) {
        gainNode.gain.value = gain;
      }

      src.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctxRef.destination);

      spatialSource = src;
      spatialFilter = filter;
      spatialGain = gainNode;
      spatialRoutingActive = true;

      if (audio) {
        try {
          audio.muted = true;
        } catch {
          // Ignore
        }
      }
      return true;
    } catch (err) {
      console.warn('[voice] Web Audio spatial graph unavailable, using audio element volume', err?.name || err);
      disconnectSpatialNodesOnly();
      applyPlainAudioFallback(audio);
      return false;
    }
  }

  function setupRemoteSpatialGraph(stream, audio) {
    teardownRemoteSpatialGraph();
    if (!stream) {
      applyPlainAudioFallback(audio);
      return;
    }

    try {
      let ctxRef = audioCtx && audioCtx.state !== 'closed' ? audioCtx : null;
      let owns = false;
      if (!ctxRef) {
        const AC =
          (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
          globalThis.AudioContext ||
          globalThis.webkitAudioContext ||
          null;
        if (typeof AC === 'function') {
          try {
            ctxRef = new AC({ latencyHint: 'interactive' });
          } catch {
            ctxRef = new AC();
          }
          owns = true;
        }
      }

      if (!ctxRef) {
        applyPlainAudioFallback(audio);
        return;
      }

      spatialAudioCtx = ctxRef;
      spatialOwnsCtx = owns;

      const onCtxStateChange = () => {
        if (destroyed || spatialAudioCtx !== ctxRef || remoteStream !== stream) return;
        if (ctxRef.state === 'running') {
          if (!spatialRoutingActive) {
            tryAttachWebAudioSpatialNodes(ctxRef, stream, remoteAudioEl || audio);
          }
        } else {
          // iOS Safari suspended or interrupted AudioContext: immediately unmute plain <audio> fallback!
          disconnectSpatialNodesOnly();
          applyPlainAudioFallback(remoteAudioEl || audio);
        }
      };
      spatialStateChangeHandler = onCtxStateChange;
      if (typeof ctxRef.addEventListener === 'function') {
        ctxRef.addEventListener('statechange', onCtxStateChange);
      } else if (!ctxRef.onstatechange) {
        ctxRef.onstatechange = onCtxStateChange;
      }

      if (ctxRef.state !== 'running' && typeof ctxRef.resume === 'function') {
        Promise.resolve(ctxRef.resume())
          .then(() => onCtxStateChange())
          .catch(() => {});
      }

      if (ctxRef.state === 'running') {
        tryAttachWebAudioSpatialNodes(ctxRef, stream, audio);
      } else {
        applyPlainAudioFallback(audio);
      }
    } catch (err) {
      console.warn('[voice] spatial setup fallback to plain audio', err?.name || err);
      teardownRemoteSpatialGraph();
      applyPlainAudioFallback(audio);
    }
  }

  function setSpatialContext(opts = {}) {
    const safeOpts = opts && typeof opts === 'object' ? opts : {};
    const nextSameRoom = safeOpts.sameRoom !== undefined ? Boolean(safeOpts.sameRoom) : true;
    const nextPartnerRoomId =
      typeof safeOpts.partnerRoomId === 'string' ? safeOpts.partnerRoomId.trim() : '';
    const changed =
      spatialState.sameRoom !== nextSameRoom || spatialState.partnerRoomId !== nextPartnerRoomId;
    spatialState = {
      sameRoom: nextSameRoom,
      partnerRoomId: nextPartnerRoomId,
    };
    voiceState.sameRoom = nextSameRoom;
    voiceState.partnerRoomId = nextPartnerRoomId;
    applySpatialTargets({ animate: true });
    if (changed) {
      emit();
    }
    return { ...spatialState };
  }

  function detachAudioUnlockListener() {
    if (!audioUnlockBound || typeof document === 'undefined') return;
    document.removeEventListener('pointerdown', handleAudioUnlockPointer, true);
    audioUnlockBound = false;
  }

  function handleAudioUnlockPointer() {
    detachAudioUnlockListener();
    const audio = ensureRemoteAudioEl();
    if (!audio || !remoteStream) return;
    if (spatialAudioCtx && spatialAudioCtx.state !== 'running' && typeof spatialAudioCtx.resume === 'function') {
      Promise.resolve(spatialAudioCtx.resume())
        .then(() => {
          if (!destroyed && remoteStream) {
            if (!spatialRoutingActive) {
              tryAttachWebAudioSpatialNodes(spatialAudioCtx, remoteStream, audio);
            } else {
              applySpatialTargets({ animate: false });
            }
          }
        })
        .catch(() => {});
    }
    applySpatialTargets({ animate: false });
    if (audio.srcObject !== remoteStream) {
      audio.srcObject = remoteStream;
    }
    const p = audio.play?.();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        voiceState.remoteAudioBlocked = false;
        emit();
      }).catch((err) => {
        console.warn('[voice] remote audio unlock retry failed', err?.name || err);
      });
    }
  }

  function attachAudioUnlockListener() {
    if (audioUnlockBound || typeof document === 'undefined') return;
    document.addEventListener('pointerdown', handleAudioUnlockPointer, true);
    audioUnlockBound = true;
  }

  function playRemoteStream(stream) {
    if (!stream) return;
    remoteStream = stream;
    const audio = ensureRemoteAudioEl();
    if (!audio) {
      setupRemoteSpatialGraph(stream, null);
      return;
    }
    if (audio.srcObject !== stream) {
      audio.srcObject = stream;
    }
    setupRemoteSpatialGraph(stream, audio);
    const p = audio.play?.();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (voiceState.remoteAudioBlocked) {
          voiceState.remoteAudioBlocked = false;
          emit();
        }
        detachAudioUnlockListener();
      }).catch((err) => {
        console.warn('[voice] remote audio play blocked', err?.name || err);
        if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
          voiceState.remoteAudioBlocked = true;
          attachAudioUnlockListener();
          onToast?.('Tap anywhere to hear your partner!', {
            icon: 'micOn',
            tone: 'rose',
            duration: 4000,
          });
          emit();
        }
      });
    }
  }

  function setIosAudioSessionForCapture(active) {
    const nextActive = Boolean(active);
    try {
      if (typeof window !== 'undefined') {
        if (typeof window.__shSetVoiceAudioSession === 'function') {
          window.__shSetVoiceAudioSession(nextActive);
        } else if (
          window.SecondHomeNative?.isNative &&
          typeof window.webkit?.messageHandlers?.secondHome?.postMessage === 'function'
        ) {
          window.webkit.messageHandlers.secondHome.postMessage({
            type: 'voiceAudioSession',
            payload: { active: nextActive },
          });
        }
      }
    } catch {
      // Ignore missing native voice audio session bridge errors
    }
    try {
      sound?.setAudioSessionForVoice?.(nextActive);
    } catch {
      // Ignore missing sound bridge errors
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        if (nextActive) {
          try {
            navigator.audioSession.type = 'play-and-record';
          } catch {
            navigator.audioSession.type = 'auto';
          }
        } else {
          navigator.audioSession.type = 'playback';
        }
      }
    } catch {
      // Ignore on browsers without AudioSession API
    }
  }

  function formatMicError(err) {
    const name = String(err?.name || '');
    const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isChromeIos = /CriOS/i.test(ua);
    const isFirefoxIos = /FxiOS/i.test(ua);
    const isEdgeIos = /EdgiOS/i.test(ua);

    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      if (isChromeIos) return 'Mic permission blocked. Enable Microphone for Chrome in iOS Settings.';
      if (isFirefoxIos) return 'Mic permission blocked. Enable Microphone for Firefox in iOS Settings.';
      if (isEdgeIos) return 'Mic permission blocked. Enable Microphone for Edge in iOS Settings.';
      if (isIos) return 'Mic permission blocked. Allow Microphone in Safari website settings.';
      return 'Mic permission blocked. Allow microphone access in browser settings.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'No microphone found on this device.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
      return 'Microphone is busy in another app. Close it and tap Room Voice again.';
    }
    if (name === 'SecurityError') {
      return 'Microphone requires a secure HTTPS connection.';
    }
    return name
      ? `Could not start microphone (${name}). Try reloading or opening in Safari.`
      : 'Could not start microphone in this browser.';
  }

  async function acquireMicStream(media) {
    try {
      return await media.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: Boolean(voiceState.noiseCancel),
          autoGainControl: true,
          channelCount: 1,
        },
        video: false,
      });
    } catch (firstErr) {
      const name = String(firstErr?.name || '');
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw firstErr;
      }
      if (name === 'InvalidStateError') {
        try {
          if (typeof navigator !== 'undefined' && navigator.audioSession) {
            navigator.audioSession.type = 'auto';
          }
        } catch {
          // Ignore AudioSession fallback errors
        }
      }
      return await media.getUserMedia({ audio: true, video: false });
    }
  }

  async function applyAudioBitrateCap(sender) {
    if (!sender || typeof sender.getParameters !== 'function' || typeof sender.setParameters !== 'function') {
      return;
    }
    try {
      const params = sender.getParameters() || {};
      const enc = Array.isArray(params.encodings) && params.encodings.length > 0
        ? params.encodings.map((e, i) => (i === 0 ? { ...e, maxBitrate: 36000 } : e))
        : [{ maxBitrate: 36000 }];
      await sender.setParameters({ ...params, encodings: enc });
    } catch (err) {
      console.warn('[voice] setParameters skipped', err?.name || err);
    }
  }

  function applyNoiseConstraintToLocalTracks() {
    if (!localStream) return;
    for (const track of localStream.getAudioTracks()) {
      if (typeof track.applyConstraints === 'function') {
        track
          .applyConstraints({
            noiseSuppression: Boolean(voiceState.noiseCancel),
            echoCancellation: true,
            autoGainControl: true,
          })
          .catch((err) => {
            console.warn('[voice] applyConstraints skipped', err?.name || err);
          });
      }
    }
  }

  function clearIceRestartTimer() {
    if (iceRestartTimer) {
      clearTimeout(iceRestartTimer);
      iceRestartTimer = null;
    }
  }

  function clearConnectWatchdog() {
    if (connectWatchdogTimer) {
      clearTimeout(connectWatchdogTimer);
      connectWatchdogTimer = null;
    }
  }

  function scheduleConnectWatchdog(conn) {
    clearConnectWatchdog();
    if (!conn || destroyed || !voiceState.joined || !voiceState.partnerInVoice) return;
    if (watchdogRetried) return;
    connectWatchdogTimer = setTimeout(() => {
      connectWatchdogTimer = null;
      if (destroyed || pc !== conn || !voiceState.joined || !voiceState.partnerInVoice) return;
      if (conn.connectionState === 'connected' && voiceState.remoteTrackActive) return;
      watchdogRetried = true;
      console.warn('[voice] connecting watchdog triggered renegotiation');
      if (!isPolite()) {
        attemptIceRestart(conn);
      } else {
        sendSig('mute', { muted: voiceState.muted, isAck: true });
      }
    }, 6000);
  }

  function surfaceIceFailureError() {
    clearIceRestartTimer();
    clearConnectWatchdog();
    const wasError = voiceState.status === 'error';
    voiceState.status = 'error';
    voiceState.errorMsg = 'Voice connection failed after retry. Tap Voice to reconnect or switch networks.';
    if (!wasError) {
      onToast?.(voiceState.errorMsg, { icon: 'micOff', tone: 'rose', duration: 3600 });
    }
    emit();
  }

  async function attemptIceRestart(conn) {
    if (!conn || destroyed || !voiceState.joined || !voiceState.partnerInVoice || pc !== conn) return;
    if (iceRestartAttempts >= 2) {
      surfaceIceFailureError();
      return;
    }
    iceRestartAttempts += 1;
    makingOffer = true;
    try {
      const offer = await conn.createOffer({ iceRestart: true });
      if (destroyed || !voiceState.joined || pc !== conn) return;
      await conn.setLocalDescription(offer);
      if (destroyed || !voiceState.joined || pc !== conn) return;
      const sdp = serializeDesc(conn.localDescription) || serializeDesc(offer);
      if (sdp) {
        sendSig('offer', { sdp });
      }
    } catch (err) {
      console.warn('[voice] ICE restart offer failed', err?.name || err);
      if (iceRestartAttempts >= 2 && voiceState.joined && voiceState.partnerInVoice && pc === conn) {
        surfaceIceFailureError();
      }
    } finally {
      makingOffer = false;
    }
  }

  function serializeDesc(desc) {
    if (!desc) return null;
    return { type: desc.type, sdp: desc.sdp };
  }

  function serializeCandidate(candidate) {
    if (!candidate) return null;
    if (typeof candidate.toJSON === 'function') {
      return candidate.toJSON();
    }
    return {
      candidate: candidate.candidate,
      sdpMid: candidate.sdpMid ?? null,
      sdpMLineIndex: candidate.sdpMLineIndex ?? null,
    };
  }

  async function flushPendingIce(conn) {
    if (!conn || !conn.remoteDescription || pendingIceCandidates.length === 0) return;
    const queued = pendingIceCandidates.splice(0, pendingIceCandidates.length);
    for (const candidate of queued) {
      try {
        await conn.addIceCandidate(candidate);
      } catch (err) {
        console.warn('[voice] queued ICE candidate failed', err?.name || err);
      }
    }
  }

  async function startOfferIfNeeded(conn) {
    if (!conn || makingOffer || conn.signalingState !== 'stable') return;
    makingOffer = true;
    try {
      const offer = await conn.createOffer();
      if (destroyed || !voiceState.joined || pc !== conn) return;
      await conn.setLocalDescription(offer);
      const sdp = serializeDesc(conn.localDescription) || serializeDesc(offer);
      if (sdp) {
        sendSig('offer', { sdp });
      }
      scheduleConnectWatchdog(conn);
    } catch (err) {
      console.warn('[voice] createOffer failed', err?.name || err);
    } finally {
      makingOffer = false;
    }
  }

  function sendSig(kind, extra = {}) {
    try {
      net?.sendVoiceSignal?.({
        kind,
        roomCode: getRoomCode(),
        ...extra,
      });
    } catch {
      // Safe offline no-op
    }
  }

  function stopSpeakingTimer() {
    if (speakingTimer) {
      clearInterval(speakingTimer);
      speakingTimer = null;
      speakingTimerIntervalMs = 0;
    }
  }

  function tickSpeakingMeter() {
    if (destroyed || !voiceState.joined || voiceState.muted || !localAnalyser || !localData) {
      stopSpeakingTimer();
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) {
      stopSpeakingTimer();
      return;
    }
    try {
      localAnalyser.getByteFrequencyData(localData);
      let sum = 0;
      let count = 0;
      for (let i = meterLowBin; i <= meterHighBin; i += 1) {
        sum += localData[i];
        count += 1;
      }
      const avg = count > 0 ? sum / count : 0;
      if (avg < meterNoiseFloor) {
        meterNoiseFloor = meterNoiseFloor * 0.85 + avg * 0.15;
      } else if (avg < meterNoiseFloor + 10) {
        meterNoiseFloor = Math.min(28, meterNoiseFloor * 0.992 + avg * 0.008);
      }

      const now = Date.now();
      const openThreshold = Math.max(15, meterNoiseFloor * 1.85 + 6);
      const isVoice = avg > openThreshold;
      if (isVoice) {
        meterLastSpeechAt = now;
      }

      const active = isVoice || (now - meterLastSpeechAt < 180);
      if (active !== meterLastActive) {
        meterLastActive = active;
        voiceState.localSpeaking = active;
        onSpeakingChange?.(getRole(), active);
        sendSig('speaking', { active });
        emit();
      }
    } catch {
      // Ignore analyser errors
    }
  }

  function syncSpeakingMeterSchedule() {
    const isHidden = typeof document !== 'undefined' && document.hidden;
    if (destroyed || !voiceState.joined || !localAnalyser || !localData) {
      stopSpeakingTimer();
      return;
    }
    if (voiceState.muted) {
      stopSpeakingTimer();
      if (meterLastActive || voiceState.localSpeaking) {
        meterLastActive = false;
        voiceState.localSpeaking = false;
        onSpeakingChange?.(getRole(), false);
        sendSig('speaking', { active: false });
        emit();
      }
      return;
    }
    if (isHidden) {
      stopSpeakingTimer();
      return;
    }
    const desiredMs = voiceState.partnerInVoice ? 65 : 140;
    if (speakingTimer && speakingTimerIntervalMs === desiredMs) {
      return;
    }
    stopSpeakingTimer();
    speakingTimerIntervalMs = desiredMs;
    speakingTimer = setInterval(tickSpeakingMeter, desiredMs);
  }

  function handleVisibilityChange() {
    if (destroyed) return;
    syncSpeakingMeterSchedule();
  }

  function stopLocalMedia() {
    clearIceRestartTimer();
    clearConnectWatchdog();
    stopSpeakingTimer();
    meterLastActive = false;
    meterLastSpeechAt = 0;
    if (localStream) {
      try {
        for (const t of localStream.getTracks()) {
          t.stop();
        }
      } catch {
        // Ignore stop errors
      }
      localStream = null;
    }
    try {
      analyserSource?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    try {
      localAnalyser?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    analyserSource = null;
    if (spatialAudioCtx && spatialAudioCtx === audioCtx && !spatialOwnsCtx) {
      teardownRemoteSpatialGraph();
    }
    if (audioCtx) {
      try {
        audioCtx.onstatechange = null;
        audioCtx.close?.();
      } catch {
        // Ignore close errors
      }
      audioCtx = null;
    }
    localAnalyser = null;
    localData = null;
    if (voiceState.localSpeaking) {
      voiceState.localSpeaking = false;
      onSpeakingChange?.(getRole(), false);
    }
  }

  function closePeerConnection() {
    clearIceRestartTimer();
    clearConnectWatchdog();
    watchdogRetried = false;
    iceRestartAttempts = 0;
    makingOffer = false;
    ignoreOffer = false;
    pendingIceCandidates = [];
    voiceState.remoteTrackActive = false;
    voiceState.remoteAudioBlocked = false;
    detachAudioUnlockListener();
    teardownRemoteSpatialGraph();
    if (pc) {
      try {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onnegotiationneeded = null;
        pc.onconnectionstatechange = null;
        pc.oniceconnectionstatechange = null;
        pc.close();
      } catch {
        // Ignore close errors
      }
      pc = null;
    }
    if (remoteAudioEl) {
      try {
        remoteAudioEl.srcObject = null;
        remoteAudioEl.muted = false;
        remoteAudioEl.volume = 1.0;
      } catch {
        // Ignore audio reset errors
      }
    }
    remoteStream = null;
  }

  // Strictly READ-ONLY sidechain analyser for the speaking indicator.
  // Never placed in the outbound WebRTC audio path so hardware AEC/NS/AGC stays reliable on iOS & Android.
  async function setupSpeakingMonitor(stream, expectedToken) {
    try {
      const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!AC || !stream) return;
      let ctxRef;
      try {
        ctxRef = new AC({ latencyHint: 'interactive' });
      } catch {
        ctxRef = new AC();
      }
      audioCtx = ctxRef;

      const src = ctxRef.createMediaStreamSource(stream);
      analyserSource = src;

      localAnalyser = ctxRef.createAnalyser();
      localAnalyser.fftSize = 256;
      localAnalyser.smoothingTimeConstant = 0.5;
      localData = new Uint8Array(localAnalyser.frequencyBinCount);

      src.connect(localAnalyser);

      if (ctxRef.state !== 'running' && typeof ctxRef.resume === 'function') {
        Promise.resolve(ctxRef.resume()).catch(() => {});
      }

      if (destroyed || expectedToken !== joinToken || audioCtx !== ctxRef) {
        return;
      }

      const sr = ctxRef.sampleRate || 48000;
      const binHz = sr / localAnalyser.fftSize;
      meterLowBin = Math.max(1, Math.floor(120 / binHz));
      meterHighBin = Math.min(localData.length - 1, Math.ceil(4000 / binHz));
      meterNoiseFloor = 8;
      meterLastSpeechAt = 0;
      meterLastActive = false;

      syncSpeakingMeterSchedule();
    } catch (err) {
      console.warn('[voice] speaking meter skipped', err?.name || err);
    }
  }

  function handlePeerConnectionState(conn) {
    if (destroyed || pc !== conn) return;
    const cs = conn.connectionState || '';
    const ics = conn.iceConnectionState || '';

    if (cs === 'connected' || (cs !== 'failed' && cs !== 'closed' && (ics === 'connected' || ics === 'completed'))) {
      clearIceRestartTimer();
      clearConnectWatchdog();
      watchdogRetried = false;
      iceRestartAttempts = 0;
      voiceState.status = 'connected';
      voiceState.errorMsg = '';
      emit();
      return;
    }

    if (cs === 'failed' || ics === 'failed') {
      if (voiceState.joined && voiceState.partnerInVoice) {
        if (iceRestartAttempts < 2) {
          voiceState.status = 'connecting';
          emit();
          if (!iceRestartTimer) {
            iceRestartTimer = setTimeout(() => {
              iceRestartTimer = null;
              attemptIceRestart(conn);
            }, 550 * (iceRestartAttempts + 1));
          }
        } else {
          surfaceIceFailureError();
        }
      } else {
        voiceState.status = voiceState.joined ? 'waiting' : 'idle';
        emit();
      }
      return;
    }

    if (cs === 'disconnected' || ics === 'disconnected') {
      if (voiceState.joined) {
        voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
        emit();
        if (voiceState.partnerInVoice && !iceRestartTimer) {
          iceRestartTimer = setTimeout(() => {
            iceRestartTimer = null;
            if (destroyed || pc !== conn || !voiceState.joined || !voiceState.partnerInVoice) return;
            if (conn.connectionState === 'disconnected' || conn.iceConnectionState === 'disconnected') {
              if (iceRestartAttempts < 2) {
                attemptIceRestart(conn);
              } else {
                surfaceIceFailureError();
              }
            }
          }, 3500);
        }
      }
      return;
    }

    if (cs === 'closed' || ics === 'closed') {
      clearIceRestartTimer();
      clearConnectWatchdog();
      if (voiceState.joined) {
        voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
        emit();
      }
      return;
    }

    if ((cs === 'connecting' || ics === 'checking') && voiceState.status !== 'connected' && voiceState.status !== 'error') {
      voiceState.status = 'connecting';
      scheduleConnectWatchdog(conn);
      emit();
    }
  }

  function createPeerConnection(iceServers = DEFAULT_ICE_SERVERS) {
    if (pc) return pc;
    const RTCPC = (typeof window !== 'undefined' && window.RTCPeerConnection) || globalThis.RTCPeerConnection;
    if (typeof RTCPC !== 'function') {
      throw new Error('Voice chat is not supported in this browser.');
    }
    const conn = new RTCPC({
      iceServers: Array.isArray(iceServers) && iceServers.length > 0 ? iceServers : DEFAULT_ICE_SERVERS,
      iceCandidatePoolSize: 4,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    });
    pc = conn;

    // Send raw hardware-processed microphone track directly (echoCancellation + noiseSuppression + autoGainControl)
    const audioTracks = localStream ? localStream.getAudioTracks() : [];
    for (const track of audioTracks) {
      track.enabled = !voiceState.muted;
      const sender = conn.addTrack(track, localStream);
      applyAudioBitrateCap(sender);
    }

    conn.onicecandidate = (evt) => {
      if (evt?.candidate) {
        sendSig('ice', { candidate: serializeCandidate(evt.candidate) });
      }
    };

    conn.ontrack = (evt) => {
      if (!evt?.track) return;
      if (evt.receiver) {
        try {
          if ('playoutDelayHint' in evt.receiver) evt.receiver.playoutDelayHint = 0.055;
          if ('jitterBufferTarget' in evt.receiver) evt.receiver.jitterBufferTarget = 55;
        } catch {
          // Ignore unsupported latency hint
        }
      }
      const stream = (evt.streams && evt.streams[0]) || new MediaStream([evt.track]);
      voiceState.remoteTrackActive = true;
      evt.track.onended = () => {
        if (pc === conn) {
          voiceState.remoteTrackActive = false;
          emit();
        }
      };
      playRemoteStream(stream);
      clearIceRestartTimer();
      clearConnectWatchdog();
      watchdogRetried = false;
      iceRestartAttempts = 0;
      voiceState.status = 'connected';
      voiceState.errorMsg = '';
      emit();
    };

    conn.onnegotiationneeded = () => {
      if (!isPolite() && voiceState.partnerInVoice) {
        startOfferIfNeeded(conn);
      }
    };

    conn.onconnectionstatechange = () => handlePeerConnectionState(conn);
    conn.oniceconnectionstatechange = () => handlePeerConnectionState(conn);

    return conn;
  }

  let joinToken = 0;
  let activeIceServers = DEFAULT_ICE_SERVERS;

  function primeRemoteAudioElement() {
    const audio = ensureRemoteAudioEl();
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1.0;
    try {
      const p = audio.play?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Safe no-op before stream attached
    }
  }

  async function join() {
    if (destroyed) return false;
    if (voiceState.joined) return true;
    const myToken = ++joinToken;
    const roomCode = getRoomCode();
    voiceState.roomCode = roomCode;
    voiceState.errorMsg = '';

    const media = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    if (!media || typeof media.getUserMedia !== 'function') {
      voiceState.status = 'error';
      voiceState.errorMsg = 'Microphone needs HTTPS Safari or Chrome.';
      onToast?.(voiceState.errorMsg, { icon: 'micOff', tone: 'rose', duration: 2800 });
      emit();
      return false;
    }

    try {
      // Prime remote audio element inside user gesture so autoplay never mutes partner
      primeRemoteAudioElement();
      setIosAudioSessionForCapture(true);
      const [stream, resolvedIce] = await Promise.all([
        acquireMicStream(media),
        resolveIceServers(),
      ]);

      if (destroyed || myToken !== joinToken) {
        for (const t of stream.getTracks()) t.stop();
        if (destroyed || !voiceState.joined) setIosAudioSessionForCapture(false);
        return false;
      }

      activeIceServers = resolvedIce;
      localStream = stream;
      voiceState.joined = true;
      voiceState.muted = false;
      voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
      sound?.setVoiceDucking?.(true);
      sound?.unlock?.();

      setupSpeakingMonitor(stream, myToken);

      sendSig('join', { muted: false });

      if (voiceState.partnerInVoice) {
        const conn = createPeerConnection(activeIceServers);
        if (!isPolite()) {
          await startOfferIfNeeded(conn);
        }
        scheduleConnectWatchdog(conn);
      }

      syncSpeakingMeterSchedule();

      onToast?.(`Joined voice for Room ${roomCode}! Only people here can hear you.`, {
        icon: 'micOn',
        tone: 'matcha',
        duration: 2800,
      });
      emit();
      return true;
    } catch (err) {
      if (destroyed || myToken !== joinToken) {
        stopLocalMedia();
        closePeerConnection();
        if (destroyed || !voiceState.joined) {
          setIosAudioSessionForCapture(false);
          sound?.setVoiceDucking?.(false);
        }
        return false;
      }
      console.warn('[voice] join failed', err?.name || err);
      stopLocalMedia();
      closePeerConnection();
      setIosAudioSessionForCapture(false);
      sound?.setVoiceDucking?.(false);
      voiceState.joined = false;
      voiceState.status = 'error';
      voiceState.errorMsg = formatMicError(err);
      onToast?.(voiceState.errorMsg, { icon: 'micOff', tone: 'rose', duration: 3600 });
      emit();
      return false;
    }
  }

  function toggleMute() {
    if (!voiceState.joined || !localStream) return false;
    const nextMuted = !voiceState.muted;
    voiceState.muted = nextMuted;
    for (const track of localStream.getTracks()) {
      track.enabled = !nextMuted;
    }
    if (nextMuted && voiceState.localSpeaking) {
      meterLastActive = false;
      voiceState.localSpeaking = false;
      onSpeakingChange?.(getRole(), false);
      sendSig('speaking', { active: false });
    }
    syncSpeakingMeterSchedule();
    sendSig('mute', { muted: nextMuted });
    emit();
    return nextMuted;
  }

  function setNoiseCancel(enabled) {
    const next = Boolean(enabled);
    if (voiceState.noiseCancel === next) return next;
    voiceState.noiseCancel = next;
    applyNoiseConstraintToLocalTracks();
    emit();
    return next;
  }

  function toggleNoiseCancel() {
    return setNoiseCancel(!voiceState.noiseCancel);
  }

  function leave({ silent = false } = {}) {
    joinToken += 1;
    const wasJoined = voiceState.joined;
    voiceState.joined = false;
    voiceState.muted = false;
    voiceState.status = 'idle';
    voiceState.errorMsg = '';
    if (wasJoined) {
      sendSig('leave');
    }
    closePeerConnection();
    stopLocalMedia();
    setIosAudioSessionForCapture(false);
    sound?.setVoiceDucking?.(false);
    if (wasJoined && !silent) {
      onToast?.('Left Room Voice.', { icon: 'micOff', tone: 'oat', duration: 1800 });
    }
    emit();
  }

  function onRoomChanged() {
    joinToken += 1;
    const partnerWho = getRole() === 'you' ? 'her' : 'you';
    if (voiceState.partnerSpeaking) {
      voiceState.partnerSpeaking = false;
      onSpeakingChange?.(partnerWho, false);
    }
    voiceState.partnerInVoice = false;
    voiceState.partnerMuted = false;
    leave({ silent: true });
  }

  function hydratePartnerVoiceFromPeers(peersObj) {
    if (destroyed || !peersObj || typeof peersObj !== 'object') return;
    const partnerWho = getRole() === 'you' ? 'her' : 'you';
    let partnerPeer = null;
    if (Array.isArray(peersObj)) {
      partnerPeer = peersObj.find((p) => p && p.role === partnerWho && p.online !== false) || null;
    } else if (peersObj[partnerWho] && peersObj[partnerWho].online !== false) {
      partnerPeer = peersObj[partnerWho];
    }

    const nextInVoice = Boolean(partnerPeer && partnerPeer.extra && partnerPeer.extra.inVoice === true);
    if (nextInVoice === voiceState.partnerInVoice) return;

    voiceState.partnerInVoice = nextInVoice;
    if (!nextInVoice) {
      voiceState.partnerMuted = false;
      if (voiceState.partnerSpeaking) {
        voiceState.partnerSpeaking = false;
        onSpeakingChange?.(partnerWho, false);
      }
      closePeerConnection();
      if (voiceState.joined) {
        voiceState.status = 'waiting';
      }
    } else if (voiceState.joined) {
      voiceState.status = 'connecting';
      const conn = createPeerConnection(activeIceServers);
      if (!isPolite()) {
        startOfferIfNeeded(conn);
      } else {
        sendSig('mute', { muted: voiceState.muted, isAck: true });
        scheduleConnectWatchdog(conn);
      }
    }
    syncSpeakingMeterSchedule();
    emit();
  }

  function handleSnapshot(snap) {
    if (destroyed || !snap) return;
    const peers = snap.peers || snap.peerList || snap.payload?.peers;
    if (peers) {
      hydratePartnerVoiceFromPeers(peers);
    }
  }

  function handlePresence(evt) {
    if (destroyed || !evt) return;
    const partnerWho = getRole() === 'you' ? 'her' : 'you';
    const peers = evt.peers || evt.payload?.peers;
    if (peers) {
      hydratePartnerVoiceFromPeers(peers);
      return;
    }
    if (evt.role === partnerWho) {
      if (evt.online === false || evt.status === 'offline') {
        hydratePartnerVoiceFromPeers({ [partnerWho]: null });
      } else if (evt.extra && typeof evt.extra.inVoice === 'boolean') {
        hydratePartnerVoiceFromPeers({ [partnerWho]: { online: true, extra: evt.extra } });
      }
    }
  }

  async function ensureImpoliteOfferIfNeeded() {
    if (!voiceState.joined || isPolite()) return;
    if (!pc || (pc.connectionState !== 'connected' && pc.signalingState === 'stable')) {
      voiceState.status = 'connecting';
      const conn = createPeerConnection(activeIceServers);
      await startOfferIfNeeded(conn);
    }
  }

  async function handleSignal(raw) {
    if (destroyed) return;
    const data = raw?.payload || raw;
    if (!data || typeof data !== 'object') return;
    const kind = String(data.kind || '').toLowerCase();
    const senderRoom = typeof data.roomCode === 'string' ? data.roomCode.trim().toUpperCase() : '';
    const myRoom = getRoomCode();
    if (senderRoom && myRoom && senderRoom !== myRoom) return;

    const partnerWho = getRole() === 'you' ? 'her' : 'you';

    if (kind === 'join') {
      voiceState.partnerInVoice = true;
      voiceState.partnerMuted = Boolean(data.muted);
      syncSpeakingMeterSchedule();
      if (voiceState.joined) {
        if (!isPolite()) {
          await ensureImpoliteOfferIfNeeded();
        } else {
          voiceState.status = 'connecting';
          const conn = createPeerConnection(activeIceServers);
          sendSig('mute', { muted: voiceState.muted, isAck: true });
          scheduleConnectWatchdog(conn);
        }
      } else {
        onToast?.('Your partner joined Room Voice! Tap Voice to talk.', {
          icon: 'micOn',
          tone: 'rose',
          duration: 3200,
        });
      }
      emit();
      return;
    }

    if (kind === 'leave') {
      voiceState.partnerInVoice = false;
      voiceState.partnerMuted = false;
      if (voiceState.partnerSpeaking) {
        voiceState.partnerSpeaking = false;
        onSpeakingChange?.(partnerWho, false);
      }
      closePeerConnection();
      if (voiceState.joined) {
        voiceState.status = 'waiting';
      }
      syncSpeakingMeterSchedule();
      emit();
      return;
    }

    if (kind === 'mute') {
      const isAck = data.isAck === true;
      if (!voiceState.partnerInVoice && !isAck) {
        return;
      }
      if (isAck) {
        voiceState.partnerInVoice = true;
      }
      voiceState.partnerMuted = Boolean(data.muted);
      if (voiceState.partnerMuted && voiceState.partnerSpeaking) {
        voiceState.partnerSpeaking = false;
        onSpeakingChange?.(partnerWho, false);
      }
      if (isAck && voiceState.joined && !isPolite()) {
        await ensureImpoliteOfferIfNeeded();
      }
      syncSpeakingMeterSchedule();
      emit();
      return;
    }

    if (kind === 'speaking') {
      const active = Boolean(data.active) && voiceState.partnerInVoice && !voiceState.partnerMuted;
      if (voiceState.partnerSpeaking !== active) {
        voiceState.partnerSpeaking = active;
        onSpeakingChange?.(partnerWho, active);
        emit();
      }
      return;
    }

    if (!voiceState.joined) return;

    if (kind === 'offer' && data.sdp) {
      voiceState.partnerInVoice = true;
      syncSpeakingMeterSchedule();
      const conn = createPeerConnection(activeIceServers);
      const offerCollision = makingOffer || conn.signalingState !== 'stable';
      ignoreOffer = !isPolite() && offerCollision;
      if (ignoreOffer) return;
      try {
        // Proper Perfect Negotiation rollback for polite peer (never mutate incoming remote SDP)
        if (offerCollision && isPolite() && conn.signalingState !== 'stable') {
          await conn.setLocalDescription({ type: 'rollback' });
        }
        const remoteOffer = { type: data.sdp.type || 'offer', sdp: data.sdp.sdp };
        await conn.setRemoteDescription(remoteOffer);
        await flushPendingIce(conn);
        const answer = await conn.createAnswer();
        await conn.setLocalDescription(answer);
        const sdp = serializeDesc(conn.localDescription) || serializeDesc(answer);
        if (sdp) {
          sendSig('answer', { sdp });
        }
        scheduleConnectWatchdog(conn);
      } catch (err) {
        console.warn('[voice] handle offer failed', err?.name || err);
      }
      return;
    }

    if (kind === 'answer' && data.sdp && pc) {
      voiceState.partnerInVoice = true;
      syncSpeakingMeterSchedule();
      try {
        const remoteAnswer = { type: data.sdp.type || 'answer', sdp: data.sdp.sdp };
        await pc.setRemoteDescription(remoteAnswer);
        await flushPendingIce(pc);
      } catch (err) {
        console.warn('[voice] handle answer failed', err?.name || err);
      }
      return;
    }

    if (kind === 'ice' && data.candidate) {
      if (!pc || !pc.remoteDescription) {
        if (pendingIceCandidates.length < 64) {
          pendingIceCandidates.push(data.candidate);
        }
        return;
      }
      try {
        await pc.addIceCandidate(data.candidate);
      } catch (err) {
        if (!ignoreOffer) {
          console.warn('[voice] addIceCandidate failed', err?.name || err);
        }
      }
    }
  }

  if (net && typeof net.on === 'function') {
    unsubscribeSignal = net.on('voice_signal', handleSignal);
    unsubscribeSnapshot = net.on('snapshot', handleSnapshot);
    unsubscribePresence = net.on('presence', handlePresence);
    if (net.peers) {
      hydratePartnerVoiceFromPeers(net.peers);
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  const controller = {
    getState: () => ({ ...voiceState }),
    getSpatialContext: () => ({ ...spatialState }),
    setSpatialContext,
    join,
    leave,
    toggleMute,
    setNoiseCancel,
    toggleNoiseCancel,
    onRoomChanged,
    handleSignal,
    destroy() {
      destroyed = true;
      joinToken += 1;
      leave({ silent: true });
      teardownRemoteSpatialGraph();
      detachAudioUnlockListener();
      if (activeVoiceControllerRef === controller) {
        activeVoiceControllerRef = null;
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (typeof unsubscribeSignal === 'function') {
        unsubscribeSignal();
        unsubscribeSignal = null;
      }
      if (typeof unsubscribeSnapshot === 'function') {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }
      if (typeof unsubscribePresence === 'function') {
        unsubscribePresence();
        unsubscribePresence = null;
      }
    },
  };

  activeVoiceControllerRef = controller;
  return controller;
}

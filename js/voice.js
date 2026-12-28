// Second Home v13: Room-Only WebRTC Peer-to-Peer Voice Chat Controller
// Audio flows peer-to-peer between people inside the SAME roomCode via CoupleRoomDO WS signaling.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

const ICE_SERVERS = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: ['stun:stun.cloudflare.com:3478'] },
];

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
    partnerInVoice: false,
    partnerMuted: false,
    localSpeaking: false,
    partnerSpeaking: false,
    roomCode: '',
    errorMsg: '',
  };

  let pc = null;
  let localStream = null;
  let remoteStream = null;
  let remoteAudioEl = null;
  let audioCtx = null;
  let localAnalyser = null;
  let localData = null;
  let speakingTimer = null;
  let makingOffer = false;
  let ignoreOffer = false;
  let pendingIceCandidates = [];
  let unsubscribeSignal = null;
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
      el.setAttribute('playsinline', '');
      el.style.display = 'none';
      document.body.appendChild(el);
    }
    remoteAudioEl = el;
    return el;
  }

  function setIosAudioSessionForCapture(active) {
    try {
      sound?.setAudioSessionForVoice?.(active);
    } catch {
      // Ignore missing sound bridge errors
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        if (active) {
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
          noiseSuppression: true,
          autoGainControl: true,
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
      } catch {
        // Ignore stale candidate errors
      }
    }
  }

  async function startOfferIfNeeded(conn) {
    if (!conn || makingOffer || conn.signalingState !== 'stable') return;
    makingOffer = true;
    try {
      const offer = await conn.createOffer({ offerToReceiveAudio: true });
      await conn.setLocalDescription(offer);
      const sdp = serializeDesc(conn.localDescription || offer);
      if (sdp) {
        sendSig('offer', { sdp });
      }
    } catch {
      // Ignore transient negotiation race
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

  function stopLocalMedia() {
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
    if (speakingTimer) {
      clearInterval(speakingTimer);
      speakingTimer = null;
    }
    if (audioCtx) {
      try {
        audioCtx.close?.();
      } catch {
        // Ignore close errors
      }
      audioCtx = null;
      localAnalyser = null;
      localData = null;
    }
    if (voiceState.localSpeaking) {
      voiceState.localSpeaking = false;
      onSpeakingChange?.(getRole(), false);
    }
  }

  function closePeerConnection() {
    makingOffer = false;
    ignoreOffer = false;
    pendingIceCandidates = [];
    if (pc) {
      try {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onnegotiationneeded = null;
        pc.onconnectionstatechange = null;
        pc.close();
      } catch {
        // Ignore close errors
      }
      pc = null;
    }
    if (remoteAudioEl) {
      try {
        remoteAudioEl.srcObject = null;
      } catch {
        // Ignore audio reset errors
      }
    }
    remoteStream = null;
  }

  function setupSpeakingMonitor(stream) {
    try {
      const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!AC || !stream) return;
      audioCtx = new AC();
      audioCtx.resume?.().catch(() => {});
      const src = audioCtx.createMediaStreamSource(stream);
      localAnalyser = audioCtx.createAnalyser();
      localAnalyser.fftSize = 256;
      localData = new Uint8Array(localAnalyser.frequencyBinCount);
      src.connect(localAnalyser);

      let lastActive = false;
      speakingTimer = setInterval(() => {
        if (!voiceState.joined || voiceState.muted || !localAnalyser || !localData) {
          if (lastActive) {
            lastActive = false;
            voiceState.localSpeaking = false;
            onSpeakingChange?.(getRole(), false);
            sendSig('speaking', { active: false });
            emit();
          }
          return;
        }
        try {
          localAnalyser.getByteFrequencyData(localData);
          let sum = 0;
          for (let i = 0; i < localData.length; i += 1) sum += localData[i];
          const avg = sum / localData.length;
          const active = avg > 18;
          if (active !== lastActive) {
            lastActive = active;
            voiceState.localSpeaking = active;
            onSpeakingChange?.(getRole(), active);
            sendSig('speaking', { active });
            emit();
          }
        } catch {
          // Ignore analyser errors
        }
      }, 120);
    } catch {
      // Optional speaking meter; ignore if unsupported
    }
  }

  function createPeerConnection() {
    if (pc) return pc;
    const RTCPC = (typeof window !== 'undefined' && window.RTCPeerConnection) || globalThis.RTCPeerConnection;
    if (typeof RTCPC !== 'function') {
      throw new Error('Voice chat is not supported in this browser.');
    }
    const conn = new RTCPC({ iceServers: ICE_SERVERS });
    pc = conn;

    if (localStream) {
      for (const track of localStream.getTracks()) {
        conn.addTrack(track, localStream);
      }
    }

    conn.onicecandidate = (evt) => {
      if (evt?.candidate) {
        sendSig('ice', { candidate: serializeCandidate(evt.candidate) });
      }
    };

    conn.ontrack = (evt) => {
      const stream = evt?.streams?.[0] || remoteStream;
      if (stream) {
        remoteStream = stream;
        const audio = ensureRemoteAudioEl();
        if (audio) {
          audio.srcObject = stream;
          audio.play?.().catch(() => {});
        }
      }
      voiceState.status = 'connected';
      emit();
    };

    conn.onnegotiationneeded = () => {
      if (!isPolite() && voiceState.partnerInVoice) {
        startOfferIfNeeded(conn);
      }
    };

    conn.onconnectionstatechange = () => {
      const cs = conn.connectionState;
      if (cs === 'connected') {
        voiceState.status = 'connected';
        voiceState.errorMsg = '';
        emit();
      } else if (cs === 'connecting') {
        voiceState.status = 'connecting';
        emit();
      } else if (cs === 'failed') {
        voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
        emit();
      } else if (cs === 'disconnected' || cs === 'closed') {
        if (voiceState.joined) {
          voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
          emit();
        }
      }
    };

    return conn;
  }

  async function join() {
    if (destroyed) return false;
    if (voiceState.joined) return true;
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
      setIosAudioSessionForCapture(true);
      const stream = await acquireMicStream(media);

      if (destroyed) {
        for (const t of stream.getTracks()) t.stop();
        setIosAudioSessionForCapture(false);
        return false;
      }

      localStream = stream;
      voiceState.joined = true;
      voiceState.muted = false;
      voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
      ensureRemoteAudioEl();
      sound?.setVoiceDucking?.(true);
      sound?.unlock?.();
      setupSpeakingMonitor(stream);
      sendSig('join', { muted: false });

      if (voiceState.partnerInVoice && !isPolite()) {
        const conn = createPeerConnection();
        await startOfferIfNeeded(conn);
      }

      onToast?.(`Joined voice for Room ${roomCode}! Only people here can hear you.`, {
        icon: 'micOn',
        tone: 'matcha',
        duration: 2800,
      });
      emit();
      return true;
    } catch (err) {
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
      voiceState.localSpeaking = false;
      onSpeakingChange?.(getRole(), false);
      sendSig('speaking', { active: false });
    }
    sendSig('mute', { muted: nextMuted });
    emit();
    return nextMuted;
  }

  function leave({ silent = false } = {}) {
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
    const partnerWho = getRole() === 'you' ? 'her' : 'you';
    if (voiceState.partnerSpeaking) {
      voiceState.partnerSpeaking = false;
      onSpeakingChange?.(partnerWho, false);
    }
    voiceState.partnerInVoice = false;
    voiceState.partnerMuted = false;
    leave({ silent: true });
  }

  async function handleSignal(raw) {
    if (destroyed) return;
    const data = raw?.payload || raw;
    if (!data || typeof data !== 'object') return;
    const kind = String(data.kind || '').toLowerCase();
    const senderRoom = typeof data.roomCode === 'string' ? data.roomCode.trim().toUpperCase() : '';
    const myRoom = getRoomCode();
    // Enforce strict room isolation on client as well as Durable Object
    if (senderRoom && myRoom && senderRoom !== myRoom) return;

    const partnerWho = getRole() === 'you' ? 'her' : 'you';

    if (kind === 'join') {
      voiceState.partnerInVoice = true;
      voiceState.partnerMuted = Boolean(data.muted);
      if (voiceState.joined) {
        voiceState.status = 'connecting';
        const conn = createPeerConnection();
        if (!isPolite()) {
          await startOfferIfNeeded(conn);
        } else {
          // Acknowledge so an impolite partner joining after us learns we are in voice and initiates the offer
          sendSig('mute', { muted: voiceState.muted });
        }
      } else {
        onToast?.('Your partner joined Room Voice! Tap Mic to talk.', {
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
      emit();
      return;
    }

    if (kind === 'mute') {
      const wasPartnerInVoice = voiceState.partnerInVoice;
      voiceState.partnerInVoice = true;
      voiceState.partnerMuted = Boolean(data.muted);
      if (voiceState.partnerMuted && voiceState.partnerSpeaking) {
        voiceState.partnerSpeaking = false;
        onSpeakingChange?.(partnerWho, false);
      }
      if (!wasPartnerInVoice && voiceState.joined && !isPolite()) {
        voiceState.status = 'connecting';
        const conn = createPeerConnection();
        await startOfferIfNeeded(conn);
      }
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
      const conn = createPeerConnection();
      const offerCollision = makingOffer || conn.signalingState !== 'stable';
      ignoreOffer = !isPolite() && offerCollision;
      if (ignoreOffer) return;
      try {
        await conn.setRemoteDescription(data.sdp);
        await flushPendingIce(conn);
        const answer = await conn.createAnswer();
        await conn.setLocalDescription(answer);
        const sdp = serializeDesc(conn.localDescription || answer);
        if (sdp) {
          sendSig('answer', { sdp });
        }
      } catch {
        // Ignore transient SDP errors
      }
      return;
    }

    if (kind === 'answer' && data.sdp && pc) {
      voiceState.partnerInVoice = true;
      try {
        await pc.setRemoteDescription(data.sdp);
        await flushPendingIce(pc);
      } catch {
        // Ignore stale answer errors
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
      } catch {
        if (!ignoreOffer) {
          // Ignore benign candidate race
        }
      }
    }
  }

  if (net && typeof net.on === 'function') {
    unsubscribeSignal = net.on('voice_signal', handleSignal);
  }

  return {
    getState: () => ({ ...voiceState }),
    join,
    leave,
    toggleMute,
    onRoomChanged,
    handleSignal,
    destroy() {
      destroyed = true;
      leave({ silent: true });
      if (typeof unsubscribeSignal === 'function') {
        unsubscribeSignal();
        unsubscribeSignal = null;
      }
    },
  };
}

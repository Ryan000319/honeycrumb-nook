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
    noiseCancel: getState?.()?.settings?.voiceNoiseCancel !== false,
    partnerInVoice: false,
    partnerMuted: false,
    localSpeaking: false,
    partnerSpeaking: false,
    roomCode: '',
    errorMsg: '',
  };

  let pc = null;
  let localStream = null;
  let processedStream = null;
  let remoteStream = null;
  let remoteAudioEl = null;
  let audioCtx = null;
  let localAnalyser = null;
  let localData = null;
  let noiseGateGain = null;
  let dspSourceNode = null;
  let dspHpNode = null;
  let dspLpNode = null;
  let dspPresenceNode = null;
  let dspCompNode = null;
  let dspDestNode = null;
  let speakingTimer = null;
  let speakingTimerIntervalMs = 0;
  let meterLowBin = 1;
  let meterHighBin = 24;
  let meterNoiseFloor = 8;
  let meterGateOpen = true;
  let meterLastSpeechAt = 0;
  let meterLastActive = false;
  let iceRestartTimer = null;
  let iceRestartAttempts = 0;
  let makingOffer = false;
  let ignoreOffer = false;
  let pendingIceCandidates = [];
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
      el.setAttribute('playsinline', '');
      el.style.display = 'none';
      document.body.appendChild(el);
    }
    remoteAudioEl = el;
    return el;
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
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000,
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

  function tuneOpusSdp(sdp) {
    if (typeof sdp !== 'string' || !sdp.includes('opus/48000')) return sdp;
    const match = sdp.match(/a=rtpmap:(\d+)\s+opus\/48000/i);
    if (!match) return sdp;
    const pt = match[1];
    const targetParams = {
      minptime: '10',
      useinbandfec: '1',
      usedtx: '1',
      maxaveragebitrate: '36000',
      stereo: '0',
      'sprop-stereo': '0',
    };
    const eol = sdp.includes('\r\n') ? '\r\n' : '\n';
    const lines = sdp.split(eol);
    const fmtpPrefix = `a=fmtp:${pt} `;
    let foundFmtp = false;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].startsWith(fmtpPrefix)) {
        const kv = new Map();
        const existing = lines[i].slice(fmtpPrefix.length).split(';');
        for (const part of existing) {
          const idx = part.indexOf('=');
          if (idx > 0) {
            kv.set(part.slice(0, idx).trim().toLowerCase(), part.slice(idx + 1).trim());
          }
        }
        for (const [k, v] of Object.entries(targetParams)) kv.set(k.toLowerCase(), v);
        lines[i] = fmtpPrefix + Array.from(kv.entries()).map(([k, v]) => `${k}=${v}`).join(';');
        foundFmtp = true;
        break;
      }
    }
    if (!foundFmtp) {
      const rtpmapIdx = lines.findIndex((l) => l.startsWith(`a=rtpmap:${pt} `));
      if (rtpmapIdx >= 0) {
        const added = fmtpPrefix + Object.entries(targetParams).map(([k, v]) => `${k}=${v}`).join(';');
        lines.splice(rtpmapIdx + 1, 0, added);
      }
    }
    const hasPtime = lines.some((l) => l.startsWith('a=ptime:'));
    if (!hasPtime) {
      const fmtpIdx = lines.findIndex((l) => l.startsWith(fmtpPrefix));
      if (fmtpIdx >= 0) {
        lines.splice(fmtpIdx + 1, 0, 'a=ptime:20');
      }
    }
    return lines.join(eol);
  }

  function getActiveOutboundTrack() {
    if (voiceState.noiseCancel && processedStream && audioCtx && audioCtx.state === 'running') {
      const pt = processedStream.getAudioTracks()[0];
      if (pt) return pt;
    }
    return localStream?.getAudioTracks()[0] || null;
  }

  async function replaceOutboundTrack() {
    if (!pc) return;
    const nextTrack = getActiveOutboundTrack();
    if (!nextTrack) return;
    nextTrack.enabled = !voiceState.muted;
    const senders = typeof pc.getSenders === 'function' ? pc.getSenders() : [];
    const audioSender = senders.find((s) => s.track && s.track.kind === 'audio');
    if (audioSender && typeof audioSender.replaceTrack === 'function') {
      try {
        await audioSender.replaceTrack(nextTrack);
      } catch {
        // Fallback silently; outbound track remains on previous working track
      }
    }
  }

  function clearIceRestartTimer() {
    if (iceRestartTimer) {
      clearTimeout(iceRestartTimer);
      iceRestartTimer = null;
    }
  }

  function surfaceIceFailureError() {
    clearIceRestartTimer();
    const wasError = voiceState.status === 'error';
    voiceState.status = 'error';
    voiceState.errorMsg = 'Voice connection failed after retry. Tap Mic to reconnect or switch networks.';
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
      const offer = await conn.createOffer({ offerToReceiveAudio: true, iceRestart: true });
      if (destroyed || !voiceState.joined || pc !== conn) return;
      const tuned = { type: offer.type, sdp: tuneOpusSdp(offer.sdp) };
      await conn.setLocalDescription(tuned);
      if (destroyed || !voiceState.joined || pc !== conn) return;
      const sdp = serializeDesc(conn.localDescription) || tuned;
      if (sdp) {
        sendSig('offer', { sdp });
      }
    } catch {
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
      const tuned = { type: offer.type, sdp: tuneOpusSdp(offer.sdp) };
      await conn.setLocalDescription(tuned);
      const sdp = serializeDesc(conn.localDescription) || tuned;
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

  function setGateGainOnce(targetGain, timeConstant = 0.04) {
    if (!noiseGateGain || !audioCtx) return;
    try {
      noiseGateGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, timeConstant);
    } catch {
      // Ignore audio param error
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
      // Track ambient noise floor slowly downward and gently upward when quiet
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
        if (!meterGateOpen) {
          meterGateOpen = true;
        }
      } else if (meterGateOpen && now - meterLastSpeechAt > 200) {
        meterGateOpen = false;
      }

      if (noiseGateGain && audioCtx) {
        const targetGain = !voiceState.noiseCancel ? 1.0 : (meterGateOpen ? 1.0 : 0.04);
        const tc = meterGateOpen ? 0.012 : 0.14;
        noiseGateGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, tc);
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
      setGateGainOnce(0.0, 0.04);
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
      if (voiceState.partnerInVoice) {
        setGateGainOnce(1.0, 0.04);
      }
      return;
    }
    const desiredMs = voiceState.partnerInVoice ? 35 : 120;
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
    stopSpeakingTimer();
    meterLastActive = false;
    meterGateOpen = true;
    meterLastSpeechAt = 0;
    if (processedStream) {
      try {
        for (const t of processedStream.getTracks()) t.stop();
      } catch {
        // Ignore stop errors
      }
      processedStream = null;
    }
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
    const dspNodes = [
      dspSourceNode,
      dspHpNode,
      dspLpNode,
      dspPresenceNode,
      noiseGateGain,
      dspCompNode,
      dspDestNode,
      localAnalyser,
    ];
    for (const node of dspNodes) {
      try {
        node?.disconnect?.();
      } catch {
        // Ignore disconnect errors
      }
    }
    dspSourceNode = null;
    dspHpNode = null;
    dspLpNode = null;
    dspPresenceNode = null;
    noiseGateGain = null;
    dspCompNode = null;
    dspDestNode = null;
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
    iceRestartAttempts = 0;
    makingOffer = false;
    ignoreOffer = false;
    pendingIceCandidates = [];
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
      } catch {
        // Ignore audio reset errors
      }
    }
    remoteStream = null;
  }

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
      ctxRef.onstatechange = () => {
        if (destroyed || audioCtx !== ctxRef) return;
        if (ctxRef.state === 'running' && voiceState.joined && pc) {
          replaceOutboundTrack();
        }
      };

      const src = ctxRef.createMediaStreamSource(stream);
      dspSourceNode = src;

      // Studio Voice Noise Cancellation Chain:
      // 85Hz high-pass -> 7.6kHz low-pass -> +2.5dB presence -> soft adaptive gate -> gentle compressor
      const hasDsp =
        typeof ctxRef.createBiquadFilter === 'function' &&
        typeof ctxRef.createGain === 'function' &&
        typeof ctxRef.createDynamicsCompressor === 'function';

      localAnalyser = ctxRef.createAnalyser();
      localAnalyser.fftSize = 256;
      localAnalyser.smoothingTimeConstant = 0.5;
      localData = new Uint8Array(localAnalyser.frequencyBinCount);

      if (hasDsp) {
        const hp = ctxRef.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 85;
        hp.Q.value = 0.7;
        dspHpNode = hp;

        const lp = ctxRef.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 7600;
        lp.Q.value = 0.7;
        dspLpNode = lp;

        const presence = ctxRef.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2800;
        presence.Q.value = 1.1;
        presence.gain.value = 2.5;
        dspPresenceNode = presence;

        const gate = ctxRef.createGain();
        gate.gain.value = 1.0;
        noiseGateGain = gate;

        const comp = ctxRef.createDynamicsCompressor();
        comp.threshold.value = -24;
        comp.knee.value = 18;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.005;
        comp.release.value = 0.12;
        dspCompNode = comp;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(presence);
        presence.connect(localAnalyser);
        presence.connect(gate);
        gate.connect(comp);

        if (typeof ctxRef.createMediaStreamDestination === 'function') {
          const dest = ctxRef.createMediaStreamDestination();
          comp.connect(dest);
          dspDestNode = dest;
          processedStream = dest.stream;
        }
      } else {
        src.connect(localAnalyser);
      }

      // Resume AudioContext with a 600ms timeout guard BEFORE createPeerConnection selects the outbound track
      if (ctxRef.state !== 'running' && typeof ctxRef.resume === 'function') {
        await new Promise((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve();
          };
          const timer = setTimeout(finish, 600);
          Promise.resolve(ctxRef.resume()).then(finish, finish);
        });
      }

      if (destroyed || expectedToken !== joinToken || audioCtx !== ctxRef) {
        return;
      }

      const sr = ctxRef.sampleRate || 48000;
      const binHz = sr / localAnalyser.fftSize;
      meterLowBin = Math.max(1, Math.floor(120 / binHz));
      meterHighBin = Math.min(localData.length - 1, Math.ceil(4000 / binHz));
      meterNoiseFloor = 8;
      meterGateOpen = true;
      meterLastSpeechAt = 0;
      meterLastActive = false;

      syncSpeakingMeterSchedule();
    } catch {
      // Optional DSP & speaking meter; ignore if unsupported
    }
  }

  function handlePeerConnectionState(conn) {
    if (destroyed || pc !== conn) return;
    const cs = conn.connectionState || '';
    const ics = conn.iceConnectionState || '';

    if (cs === 'connected' || (cs !== 'failed' && cs !== 'closed' && (ics === 'connected' || ics === 'completed'))) {
      clearIceRestartTimer();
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
      if (voiceState.joined) {
        voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
        emit();
      }
      return;
    }

    if ((cs === 'connecting' || ics === 'checking') && voiceState.status !== 'connected' && voiceState.status !== 'error') {
      voiceState.status = 'connecting';
      emit();
    }
  }

  function createPeerConnection() {
    if (pc) return pc;
    const RTCPC = (typeof window !== 'undefined' && window.RTCPeerConnection) || globalThis.RTCPeerConnection;
    if (typeof RTCPC !== 'function') {
      throw new Error('Voice chat is not supported in this browser.');
    }
    const conn = new RTCPC({
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 4,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    });
    pc = conn;

    const outTrack = getActiveOutboundTrack();
    if (outTrack) {
      outTrack.enabled = !voiceState.muted;
      const outStream =
        voiceState.noiseCancel && processedStream && audioCtx && audioCtx.state === 'running'
          ? processedStream
          : localStream;
      conn.addTrack(outTrack, outStream);
    } else if (localStream) {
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
      if (evt?.receiver) {
        try {
          if ('playoutDelayHint' in evt.receiver) evt.receiver.playoutDelayHint = 0.055;
          if ('jitterBufferTarget' in evt.receiver) evt.receiver.jitterBufferTarget = 55;
        } catch {
          // Ignore unsupported latency hint
        }
      }
      const stream = evt?.streams?.[0] || remoteStream;
      if (stream) {
        remoteStream = stream;
        const audio = ensureRemoteAudioEl();
        if (audio) {
          audio.srcObject = stream;
          audio.play?.().catch(() => {});
        }
      }
      clearIceRestartTimer();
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
      setIosAudioSessionForCapture(true);
      const stream = await acquireMicStream(media);

      if (destroyed || myToken !== joinToken) {
        for (const t of stream.getTracks()) t.stop();
        if (destroyed || !voiceState.joined) setIosAudioSessionForCapture(false);
        return false;
      }

      localStream = stream;
      voiceState.joined = true;
      voiceState.muted = false;
      voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
      ensureRemoteAudioEl();
      sound?.setVoiceDucking?.(true);
      sound?.unlock?.();

      await setupSpeakingMonitor(stream, myToken);

      if (destroyed || myToken !== joinToken) {
        stopLocalMedia();
        closePeerConnection();
        voiceState.joined = false;
        voiceState.muted = false;
        voiceState.status = 'idle';
        setIosAudioSessionForCapture(false);
        sound?.setVoiceDucking?.(false);
        return false;
      }

      sendSig('join', { muted: false });

      if (voiceState.partnerInVoice && !isPolite()) {
        const conn = createPeerConnection();
        await startOfferIfNeeded(conn);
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
    if (processedStream) {
      for (const track of processedStream.getTracks()) {
        track.enabled = !nextMuted;
      }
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
    if (voiceState.joined) {
      replaceOutboundTrack();
    }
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
      const conn = createPeerConnection();
      if (!isPolite()) {
        startOfferIfNeeded(conn);
      } else {
        sendSig('mute', { muted: voiceState.muted, isAck: true });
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
      syncSpeakingMeterSchedule();
      if (voiceState.joined) {
        voiceState.status = 'connecting';
        const conn = createPeerConnection();
        if (!isPolite()) {
          await startOfferIfNeeded(conn);
        } else {
          // Acknowledge so an impolite partner joining after us learns we are in voice and initiates the offer
          sendSig('mute', { muted: voiceState.muted, isAck: true });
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
      syncSpeakingMeterSchedule();
      emit();
      return;
    }

    if (kind === 'mute') {
      const isAck = data.isAck === true;
      if (!voiceState.partnerInVoice && !isAck) {
        // Ignore delayed mute packets after a partner has already left voice
        return;
      }
      const wasPartnerInVoice = voiceState.partnerInVoice;
      if (isAck) {
        voiceState.partnerInVoice = true;
      }
      voiceState.partnerMuted = Boolean(data.muted);
      if (voiceState.partnerMuted && voiceState.partnerSpeaking) {
        voiceState.partnerSpeaking = false;
        onSpeakingChange?.(partnerWho, false);
      }
      if (!wasPartnerInVoice && voiceState.partnerInVoice && voiceState.joined && !isPolite()) {
        voiceState.status = 'connecting';
        const conn = createPeerConnection();
        await startOfferIfNeeded(conn);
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
      const conn = createPeerConnection();
      const offerCollision = makingOffer || conn.signalingState !== 'stable';
      ignoreOffer = !isPolite() && offerCollision;
      if (ignoreOffer) return;
      try {
        const remoteOffer = { type: data.sdp.type || 'offer', sdp: tuneOpusSdp(data.sdp.sdp) };
        await conn.setRemoteDescription(remoteOffer);
        await flushPendingIce(conn);
        const answer = await conn.createAnswer();
        const tunedAns = { type: answer.type, sdp: tuneOpusSdp(answer.sdp) };
        await conn.setLocalDescription(tunedAns);
        const sdp = serializeDesc(conn.localDescription) || tunedAns;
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
      syncSpeakingMeterSchedule();
      try {
        const remoteAnswer = { type: data.sdp.type || 'answer', sdp: tuneOpusSdp(data.sdp.sdp) };
        await pc.setRemoteDescription(remoteAnswer);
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
    unsubscribeSnapshot = net.on('snapshot', handleSnapshot);
    unsubscribePresence = net.on('presence', handlePresence);
    if (net.peers) {
      hydratePartnerVoiceFromPeers(net.peers);
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  return {
    getState: () => ({ ...voiceState }),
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
}

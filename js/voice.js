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
  let dspDestNode = null;
  let speakingTimer = null;
  let iceRestartTimer = null;
  let iceRestartAttempts = 0;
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

  async function attemptIceRestart(conn) {
    if (!conn || destroyed || !voiceState.joined || !voiceState.partnerInVoice) return;
    if (iceRestartAttempts >= 2) return;
    iceRestartAttempts += 1;
    makingOffer = true;
    try {
      const offer = await conn.createOffer({ offerToReceiveAudio: true, iceRestart: true });
      if (destroyed || !voiceState.joined || pc !== conn) return;
      const tuned = { type: offer.type, sdp: tuneOpusSdp(offer.sdp) };
      await conn.setLocalDescription(tuned);
      if (destroyed || !voiceState.joined || pc !== conn) return;
      const sdp = serializeDesc(conn.localDescription || tuned);
      if (sdp) {
        sendSig('offer', { sdp: { type: sdp.type, sdp: tuneOpusSdp(sdp.sdp) } });
      }
    } catch {
      // Ignore transient ICE restart failure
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
      const sdp = serializeDesc(conn.localDescription || tuned);
      if (sdp) {
        sendSig('offer', { sdp: { type: sdp.type, sdp: tuneOpusSdp(sdp.sdp) } });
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
    clearIceRestartTimer();
    if (speakingTimer) {
      clearInterval(speakingTimer);
      speakingTimer = null;
    }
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
    try {
      dspSourceNode?.disconnect?.();
      noiseGateGain?.disconnect?.();
      dspDestNode?.disconnect?.();
    } catch {
      // Ignore disconnect errors
    }
    dspSourceNode = null;
    noiseGateGain = null;
    dspDestNode = null;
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
      try {
        audioCtx = new AC({ latencyHint: 'interactive' });
      } catch {
        audioCtx = new AC();
      }
      audioCtx.resume?.().catch(() => {});
      const src = audioCtx.createMediaStreamSource(stream);
      dspSourceNode = src;

      // Studio Voice Noise Cancellation Chain:
      // 85Hz high-pass -> 7.6kHz low-pass -> +2.5dB presence -> soft adaptive gate -> gentle compressor
      const hasDsp =
        typeof audioCtx.createBiquadFilter === 'function' &&
        typeof audioCtx.createGain === 'function' &&
        typeof audioCtx.createDynamicsCompressor === 'function';

      localAnalyser = audioCtx.createAnalyser();
      localAnalyser.fftSize = 256;
      localAnalyser.smoothingTimeConstant = 0.5;
      localData = new Uint8Array(localAnalyser.frequencyBinCount);

      if (hasDsp) {
        const hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 85;
        hp.Q.value = 0.7;

        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 7600;
        lp.Q.value = 0.7;

        const presence = audioCtx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2800;
        presence.Q.value = 1.1;
        presence.gain.value = 2.5;

        const gate = audioCtx.createGain();
        gate.gain.value = 1.0;
        noiseGateGain = gate;

        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -24;
        comp.knee.value = 18;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.005;
        comp.release.value = 0.12;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(presence);
        presence.connect(localAnalyser);
        presence.connect(gate);
        gate.connect(comp);

        if (typeof audioCtx.createMediaStreamDestination === 'function') {
          const dest = audioCtx.createMediaStreamDestination();
          comp.connect(dest);
          dspDestNode = dest;
          processedStream = dest.stream;
        }
      } else {
        src.connect(localAnalyser);
      }

      const sr = audioCtx.sampleRate || 48000;
      const binHz = sr / localAnalyser.fftSize;
      const lowBin = Math.max(1, Math.floor(120 / binHz));
      const highBin = Math.min(localData.length - 1, Math.ceil(4000 / binHz));

      let noiseFloor = 8;
      let gateOpen = true;
      let lastSpeechAt = 0;
      let lastActive = false;

      speakingTimer = setInterval(() => {
        if (!voiceState.joined || voiceState.muted || !localAnalyser || !localData) {
          if (noiseGateGain && audioCtx) {
            try {
              noiseGateGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.04);
            } catch {
              // Ignore audio param error
            }
          }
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
          let count = 0;
          for (let i = lowBin; i <= highBin; i += 1) {
            sum += localData[i];
            count += 1;
          }
          const avg = count > 0 ? sum / count : 0;
          // Track ambient noise floor slowly downward and gently upward when quiet
          if (avg < noiseFloor) {
            noiseFloor = noiseFloor * 0.85 + avg * 0.15;
          } else if (avg < noiseFloor + 10) {
            noiseFloor = Math.min(28, noiseFloor * 0.992 + avg * 0.008);
          }

          const now = Date.now();
          const openThreshold = Math.max(15, noiseFloor * 1.85 + 6);
          const isVoice = avg > openThreshold;
          if (isVoice) {
            lastSpeechAt = now;
            if (!gateOpen) {
              gateOpen = true;
            }
          } else if (gateOpen && now - lastSpeechAt > 200) {
            gateOpen = false;
          }

          if (noiseGateGain && audioCtx) {
            const targetGain = !voiceState.noiseCancel ? 1.0 : (gateOpen ? 1.0 : 0.04);
            const tc = gateOpen ? 0.012 : 0.14;
            noiseGateGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, tc);
          }

          const active = isVoice || (now - lastSpeechAt < 180);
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
      }, 30);
    } catch {
      // Optional DSP & speaking meter; ignore if unsupported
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
      conn.addTrack(outTrack, voiceState.noiseCancel && processedStream ? processedStream : localStream);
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
          if ('playoutDelayHint' in evt.receiver) evt.receiver.playoutDelayHint = 0.025;
          if ('jitterBufferTarget' in evt.receiver) evt.receiver.jitterBufferTarget = 25;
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
        clearIceRestartTimer();
        iceRestartAttempts = 0;
        voiceState.status = 'connected';
        voiceState.errorMsg = '';
        emit();
      } else if (cs === 'connecting') {
        voiceState.status = 'connecting';
        emit();
      } else if (cs === 'failed') {
        voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
        emit();
        if (voiceState.joined && voiceState.partnerInVoice && iceRestartAttempts < 2) {
          clearIceRestartTimer();
          iceRestartTimer = setTimeout(() => attemptIceRestart(conn), 550 * (iceRestartAttempts + 1));
        }
      } else if (cs === 'disconnected') {
        if (voiceState.joined) {
          voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
          emit();
          if (voiceState.partnerInVoice && iceRestartAttempts < 2 && !iceRestartTimer) {
            iceRestartTimer = setTimeout(() => {
              iceRestartTimer = null;
              if (conn.connectionState === 'disconnected') {
                attemptIceRestart(conn);
              }
            }, 3500);
          }
        }
      } else if (cs === 'closed') {
        clearIceRestartTimer();
        if (voiceState.joined) {
          voiceState.status = voiceState.partnerInVoice ? 'connecting' : 'waiting';
          emit();
        }
      }
    };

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
    if (processedStream) {
      for (const track of processedStream.getTracks()) {
        track.enabled = !nextMuted;
      }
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
        const remoteOffer = { type: data.sdp.type || 'offer', sdp: tuneOpusSdp(data.sdp.sdp) };
        await conn.setRemoteDescription(remoteOffer);
        await flushPendingIce(conn);
        const answer = await conn.createAnswer();
        const tunedAns = { type: answer.type, sdp: tuneOpusSdp(answer.sdp) };
        await conn.setLocalDescription(tunedAns);
        const sdp = serializeDesc(conn.localDescription || tunedAns);
        if (sdp) {
          sendSig('answer', { sdp: { type: sdp.type, sdp: tuneOpusSdp(sdp.sdp) } });
        }
      } catch {
        // Ignore transient SDP errors
      }
      return;
    }

    if (kind === 'answer' && data.sdp && pc) {
      voiceState.partnerInVoice = true;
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
      leave({ silent: true });
      if (typeof unsubscribeSignal === 'function') {
        unsubscribeSignal();
        unsubscribeSignal = null;
      }
    },
  };
}

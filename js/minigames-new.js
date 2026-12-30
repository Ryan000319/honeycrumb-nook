// Honeycrumb Nook: Second Home v17 - 6 Mid-Tier 1-Thumb Canvas Mini-Games
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.
// Palette: Warm espresso #3B2820 comic outlines, whipped-cream #FFF9F0 surfaces, pastel cel-art.
// Logical canvas: 340 x 400, HiDPI up to 2x via syncCanvasDpr, offscreen caches, clean destroy().

import {
  createJuiceState,
  triggerShake,
  updateJuiceState,
  getShakeOffset,
  createFeverState,
  addFeverCharge,
  updateFeverState,
  getFeverMultiplier,
  drawFeverRim,
  triggerHitstop,
  consumeHitstop,
  playCozyHaptic,
  createParticlePool,
  spawnPopup,
  drawFloatingPopups,
  syncCanvasDpr,
  createCachedBackdrop,
} from './minigames-juice.js';

const LOGICAL_W = 340;
const LOGICAL_H = 400;
const INK = '#3B2820';
const INK_SOFT = '#6E5041';
const CREAM = '#FFF9F0';
const CREAM_PURE = '#FFFDF7';
const BUTTER = '#F7D560';
const BUTTER_LT = '#FFE899';
const HONEY = '#ECA744';
const HONEY_LT = '#FFD07B';
const TERRACOTTA = '#D97856';
const TERRACOTTA_LT = '#EDA082';
const SAGE = '#7FAF7B';
const SAGE_LT = '#B4DCAD';
const ROSE = '#E8909C';
const ROSE_LT = '#F8C4CC';
const BLUEBERRY = '#6E94C4';
const BLUEBERRY_LT = '#A8C4E8';
const LAVENDER = '#A68EC7';
const LAVENDER_LT = '#D4C3EA';
const FONT_STACK = "'Fredoka', 'Nunito', 'Quicksand', system-ui, sans-serif";
const DASH_CLEAN_RE = new RegExp('[\\u2013\\u2014]', 'g');

// ============================================================================
// Shared Math, RNG, Comic Primitives & Offscreen Canvas Infrastructure
// ============================================================================

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function cleanCopy(value) {
  return String(value ?? '').replace(DASH_CLEAN_RE, '-');
}

function createRng(seed) {
  let s = (Number(seed) || 0) >>> 0;
  if (!s) s = ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1337;
  return function rng() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}

function inkCard(ctx, x, y, w, h, r, fill, opts = {}) {
  const stroke = opts.stroke !== undefined ? opts.stroke : INK;
  const lw = opts.lw !== undefined ? opts.lw : 2.2;
  const shadowColor = opts.shadowColor || INK;
  const shadowX = opts.shadowX !== undefined ? opts.shadowX : opts.shadowY > 0 ? 1.5 : 0;
  const shadowY = opts.shadowY !== undefined ? opts.shadowY : 2.5;
  if ((shadowY > 0 || shadowX > 0) && shadowColor) {
    rRect(ctx, x + shadowX, y + shadowY, w, h, r);
    ctx.fillStyle = shadowColor;
    ctx.fill();
  }
  rRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0 && stroke) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawPillButton(ctx, rect, label, opts = {}) {
  const { x, y, w, h } = rect;
  const bg = opts.disabled ? '#E7DDD0' : opts.bg || BUTTER_LT;
  const fg = opts.disabled ? '#938173' : opts.fg || INK;
  const pressed = Boolean(opts.pressed);
  const pulse = opts.pulse ? 0.5 + 0.5 * Math.sin(opts.pulse) : 0;
  const dy = pressed ? 1.6 : 0;

  ctx.save();
  if (pulse > 0 && !opts.disabled) {
    rRect(ctx, x - 2.5, y - 2.5 + dy, w + 5, h + 5, (h + 5) / 2);
    ctx.strokeStyle = `rgba(244, 174, 48, ${0.5 + pulse * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  inkCard(ctx, x, y + dy, w, h, h / 2, bg, {
    lw: opts.lw || 2,
    shadowX: pressed ? 0.5 : 1.5,
    shadowY: pressed ? 0.8 : 2.5,
    shadowColor: opts.disabled ? 'rgba(59, 40, 32, 0.25)' : opts.shadowColor || INK,
  });
  if (!opts.disabled) {
    rRect(ctx, x + 7, y + 3 + dy, Math.max(8, w - 14), Math.max(4, h * 0.26), h / 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.fill();
  }
  ctx.font = `700 ${opts.fontSize || 11.2}px ${FONT_STACK}`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanCopy(label), x + w / 2, y + h / 2 + 0.5 + dy);
  ctx.restore();
}

function drawWarmBg(ctx, cTop = '#FFF8EE', cMid = '#FBEBD6', cBot = '#F3DEC3', seedOffset = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  g.addColorStop(0, cTop);
  g.addColorStop(0.55, cMid);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Crisp subtle comic Ben-Day halftone corner accents (zero muddy speckles)
  ctx.fillStyle = 'rgba(59, 40, 32, 0.045)';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 7; col++) {
      const px = 16 + col * 14 + (row % 2) * 7 + (seedOffset % 5);
      const py = 16 + row * 12;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.arc(LOGICAL_W - px, LOGICAL_H - py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawStarPath(ctx, cx, cy, outerR, innerR, pts = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = rot + (Math.PI * i) / pts;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHeartPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.72);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.05, cx - s * 1.05, cy - s * 0.9, cx, cy - s * 0.3);
  ctx.bezierCurveTo(cx + s * 1.05, cy - s * 0.9, cx + s * 1.15, cy + s * 0.05, cx, cy + s * 0.72);
  ctx.closePath();
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function drawHeaderBar(ctx, title, rightText, opts = {}) {
  const pillColor = opts.titleBg || CREAM_PURE;
  const fg = opts.fg || INK;
  ctx.save();
  inkCard(ctx, 12, 10, opts.titleW || 126, 28, 14, pillColor, {
    lw: 2,
    shadowX: 1.5,
    shadowY: 2.2,
    stroke: opts.stroke || INK,
  });
  ctx.font = `700 12px ${FONT_STACK}`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanCopy(title), 12 + (opts.titleW || 126) / 2, 24.5);

  if (opts.centerText) {
    const cw = opts.centerW || 84;
    const cx = opts.centerX !== undefined ? opts.centerX : 144;
    inkCard(ctx, cx, 10, cw, 28, 14, opts.centerBg || '#FFF1D4', {
      lw: 2,
      shadowX: 1.5,
      shadowY: 2.2,
      stroke: opts.stroke || INK,
    });
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = opts.centerFg || INK;
    ctx.fillText(cleanCopy(opts.centerText), cx + cw / 2, 24.5);
  }

  const rw = opts.rightW || 88;
  const rx = LOGICAL_W - rw - 12;
  inkCard(ctx, rx, 10, rw, 28, 14, opts.rightBg || BUTTER_LT, {
    lw: 2,
    shadowX: 1.5,
    shadowY: 2.2,
    stroke: opts.stroke || INK,
  });
  ctx.font = `700 11.8px ${FONT_STACK}`;
  ctx.fillStyle = opts.rightFg || INK;
  ctx.fillText(cleanCopy(rightText), rx + rw / 2, 24.5);
  ctx.restore();
}

function createPartnerCursor(initX = 170, initY = 190) {
  return {
    x: initX,
    y: initY,
    tx: initX,
    ty: initY,
    alpha: 0,
    active: false,
    lastSeenAt: -99,
  };
}

function applyPartnerCursorPacket(cursor, packet, nowSec, minY = 12, maxY = LOGICAL_H - 12) {
  if (!cursor || !packet) return;
  cursor.tx = clamp(Number(packet.x) || cursor.tx, 12, LOGICAL_W - 12);
  cursor.ty = clamp(Number(packet.y) || cursor.ty, minY, maxY);
  const nextActive = packet.active !== false;
  if (nextActive && cursor.alpha <= 0.02) {
    cursor.x = cursor.tx;
    cursor.y = cursor.ty;
  }
  cursor.active = nextActive;
  if (nextActive) cursor.lastSeenAt = nowSec;
}

function stepPartnerCursor(cursor, dt, nowSec) {
  if (!cursor) return;
  // 4s active TTL so partnerCursor never stays permanently stuck active
  if (cursor.active && nowSec - cursor.lastSeenAt > 4.0) {
    cursor.active = false;
  }
  const k = 1 - Math.exp(-14 * dt);
  cursor.x = lerp(cursor.x, cursor.tx, k);
  cursor.y = lerp(cursor.y, cursor.ty, k);
  if (cursor.active) {
    cursor.alpha = Math.min(1, cursor.alpha + dt * 4.5);
  } else {
    cursor.alpha = Math.max(0, cursor.alpha - dt * 2.8);
  }
}

function drawPartnerCursor(ctx, cursor, partnerName = 'Partner') {
  if (!cursor || cursor.alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(cursor.alpha, 0, 1);
  ctx.translate(cursor.x, cursor.y);
  drawHeartPath(ctx, 1.2, 1.6, 9.5);
  ctx.fillStyle = INK;
  ctx.fill();
  drawHeartPath(ctx, 0, 0, 9.5);
  ctx.fillStyle = '#F7A8B6';
  ctx.fill();
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const label = cleanCopy(partnerName || 'Partner').slice(0, 10);
  ctx.font = `700 9px ${FONT_STACK}`;
  const tw = Math.max(28, ctx.measureText(label).width + 10);
  rRect(ctx, -tw / 2 + 1, 11.5, tw, 14, 7);
  ctx.fillStyle = INK;
  ctx.fill();
  rRect(ctx, -tw / 2, 10, tw, 14, 7);
  ctx.fillStyle = CREAM_PURE;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 17.3);
  ctx.restore();
}

function releaseOffscreenCanvas(c) {
  if (!c) return;
  try {
    c.width = 0;
    c.height = 0;
  } catch {
    // Ignore teardown errors
  }
}

function setupGameCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const prevTouchAction = canvas.style.touchAction;
  const prevUserSelect = canvas.style.userSelect;
  const prevWebkitUserSelect = canvas.style.webkitUserSelect;
  canvas.style.touchAction = 'none';
  canvas.style.userSelect = 'none';
  canvas.style.webkitUserSelect = 'none';

  const dprCache = { dpr: 0, w: 0, h: 0 };
  const managedBackdrops = [];
  const managedCanvases = new Set();
  const capturedPointers = new Set();
  let resizeRafId = 0;

  function syncNow() {
    const res = syncCanvasDpr(canvas, ctx, LOGICAL_W, LOGICAL_H, dprCache);
    const dpr = clamp(
      Number(typeof res === 'object' && res ? res.dpr : res) || dprCache.dpr || 1,
      1,
      2
    );
    dprCache.dpr = dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return dpr;
  }

  function resize() {
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      syncNow();
    });
  }

  syncNow();

  function useBackdrop(drawFn) {
    let entry = null;
    const wrapper = {
      draw(targetCtx) {
        const dpr = dprCache.dpr || 1;
        if (!entry) {
          entry = createCachedBackdrop(LOGICAL_W, LOGICAL_H, dpr, drawFn);
        }
        if (entry && typeof entry.draw === 'function') {
          entry.draw(targetCtx, dpr);
        } else if (entry && entry.canvas) {
          targetCtx.drawImage(entry.canvas, 0, 0, LOGICAL_W, LOGICAL_H);
        }
      },
      invalidate() {
        if (entry && typeof entry.invalidate === 'function') {
          entry.invalidate();
        } else if (entry && entry.canvas) {
          releaseOffscreenCanvas(entry.canvas);
          entry = null;
        }
      },
      release() {
        if (entry && typeof entry.destroy === 'function') {
          entry.destroy();
        } else if (entry && entry.canvas) {
          releaseOffscreenCanvas(entry.canvas);
        }
        entry = null;
      },
    };
    managedBackdrops.push(wrapper);
    return wrapper;
  }

  function trackOffscreen(offCanvas) {
    if (offCanvas) managedCanvases.add(offCanvas);
    return offCanvas;
  }

  function untrackOffscreen(offCanvas) {
    if (offCanvas) {
      managedCanvases.delete(offCanvas);
      releaseOffscreenCanvas(offCanvas);
    }
  }

  function capturePointer(e) {
    if (e && e.pointerId !== undefined && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
        capturedPointers.add(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    }
  }

  function releasePointer(e) {
    const pid = e && e.pointerId;
    if (pid !== undefined && capturedPointers.has(pid)) {
      capturedPointers.delete(pid);
      if (canvas.releasePointerCapture) {
        try {
          canvas.releasePointerCapture(pid);
        } catch {
          // Ignore if already released
        }
      }
    }
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || LOGICAL_W;
    const h = rect.height || LOGICAL_H;
    return {
      x: ((clientX - rect.left) / w) * LOGICAL_W,
      y: ((clientY - rect.top) / h) * LOGICAL_H,
    };
  }

  return {
    ctx,
    getDpr: () => dprCache.dpr || 1,
    syncNow,
    resize,
    toLogical,
    useBackdrop,
    trackOffscreen,
    untrackOffscreen,
    capturePointer,
    releasePointer,
    cleanup() {
      if (resizeRafId) {
        cancelAnimationFrame(resizeRafId);
        resizeRafId = 0;
      }
      for (const pid of capturedPointers) {
        try {
          canvas.releasePointerCapture?.(pid);
        } catch {
          // Ignore
        }
      }
      capturedPointers.clear();
      for (const b of managedBackdrops) b.release();
      managedBackdrops.length = 0;
      for (const c of managedCanvases) releaseOffscreenCanvas(c);
      managedCanvases.clear();
      canvas.style.touchAction = prevTouchAction;
      canvas.style.userSelect = prevUserSelect;
      canvas.style.webkitUserSelect = prevWebkitUserSelect;
      releaseOffscreenCanvas(canvas);
    },
  };
}

function createHostBridge(gameId, callbacks = {}, coopOpts = null) {
  const cb = callbacks || {};
  const coop =
    coopOpts && (coopOpts.enabled || Object.keys(coopOpts).length > 0)
      ? coopOpts
      : cb.coop || {};
  const enabled = Boolean(coop.enabled);
  const partnerName = cleanCopy(coop.partnerName || cb.partnerName || 'Partner');
  const sendFn =
    typeof coop.send === 'function'
      ? (p) => coop.send(p)
      : typeof coop.sendPacket === 'function'
        ? (p) => coop.sendPacket(p)
        : typeof cb.onCoopPacket === 'function'
          ? (p) => cb.onCoopPacket(p)
          : null;

  const pondLog = Array.isArray(cb.pondLog)
    ? cb.pondLog
    : Array.isArray(coop.pondLog)
      ? coop.pondLog
      : [];
  const latteStamps = Array.isArray(cb.latteStamps)
    ? cb.latteStamps
    : Array.isArray(coop.latteStamps)
      ? coop.latteStamps
      : [];

  let packetHandler = null;
  let netUnsub = null;
  if (enabled && typeof coop.onEvent === 'function') {
    try {
      netUnsub = coop.onEvent((pkt) => {
        if (!pkt || typeof packetHandler !== 'function') return;
        const inner = pkt.payload && typeof pkt.payload === 'object' ? pkt.payload : pkt;
        if (inner.gameId && inner.gameId !== gameId) return;
        packetHandler(inner);
      });
    } catch {
      netUnsub = null;
    }
  }

  let lastCursorSentAt = 0;
  let lastCursorX = -999;
  let lastCursorY = -999;
  let lastCursorActive = false;

  let liveScore = 0;
  let liveCanCollect = false;
  let liveStatusText = '';
  let liveHintText = '';

  return {
    enabled,
    role: coop.role || 'host',
    partnerName,
    seed: coop.seed,
    pondLog,
    latteStamps,
    onPacket(fn) {
      packetHandler = typeof fn === 'function' ? fn : null;
    },
    sound(name, ...args) {
      try {
        if (cb.sound && typeof cb.sound[name] === 'function') {
          cb.sound[name](...args);
        } else if (cb.sound && typeof cb.sound.play === 'function') {
          cb.sound.play(name, ...args);
        } else if (typeof cb.onSound === 'function') {
          cb.onSound(name, ...args);
        }
      } catch {
        // Ignore audio errors
      }
    },
    status(text, extra = {}) {
      const clean = cleanCopy(text);
      liveStatusText = clean;
      if (extra.score !== undefined) liveScore = Number(extra.score) || 0;
      if (extra.canCollectEarly !== undefined) liveCanCollect = Boolean(extra.canCollectEarly);
      if (typeof extra.hintText === 'string') liveHintText = cleanCopy(extra.hintText);
      try {
        cb.onStatus?.(clean);
      } catch {
        // Ignore
      }
      try {
        const composed =
          liveScore > 0 && !clean.toLowerCase().includes('score')
            ? `${clean} | Score ${liveScore}`
            : clean;
        cb.onProgress?.({
          gameId,
          score: liveScore,
          canCollectEarly: liveCanCollect,
          statusText: composed,
          text: composed,
          ...(liveHintText ? { hintText: liveHintText } : {}),
          ...extra,
        });
      } catch {
        // Ignore
      }
    },
    progress(payload = {}) {
      if (payload.score !== undefined) liveScore = Number(payload.score) || 0;
      if (payload.canCollectEarly !== undefined) liveCanCollect = Boolean(payload.canCollectEarly);
      if (typeof payload.statusText === 'string') liveStatusText = cleanCopy(payload.statusText);
      else if (typeof payload.text === 'string') liveStatusText = cleanCopy(payload.text);
      if (typeof payload.hintText === 'string') liveHintText = cleanCopy(payload.hintText);
      else if (typeof payload.hint === 'string') liveHintText = cleanCopy(payload.hint);

      const statusBase = liveStatusText || (liveScore > 0 ? `Score: ${liveScore}` : '');
      const composed =
        statusBase && liveScore > 0 && !statusBase.toLowerCase().includes('score')
          ? `${statusBase} | Score ${liveScore}`
          : statusBase;
      try {
        cb.onProgress?.({
          gameId,
          score: liveScore,
          canCollectEarly: liveCanCollect,
          ...(composed ? { statusText: composed, text: composed } : {}),
          ...(liveHintText ? { hintText: liveHintText } : {}),
          ...payload,
        });
      } catch {
        // Ignore
      }
    },
    fever(active, charge = 0) {
      try {
        cb.onFever?.({ gameId, active: Boolean(active), charge });
      } catch {
        // Ignore
      }
    },
    complete(payload) {
      try {
        cb.onComplete?.({ gameId, ...payload });
      } catch {
        // Ignore
      }
    },
    send(packet) {
      if (!enabled || !sendFn || !packet) return;
      try {
        sendFn({ ...packet, gameId });
      } catch {
        // Ignore
      }
    },
    sendCursor(type, x, y, active) {
      if (!enabled || !sendFn) return;
      const rx = Math.round(x);
      const ry = Math.round(y);
      const act = Boolean(active);
      if (!act && !lastCursorActive) return;
      const now = performance.now();
      if (act && lastCursorActive) {
        if (now - lastCursorSentAt < 72) return;
        if (Math.hypot(rx - lastCursorX, ry - lastCursorY) < 2.5) return;
      }
      lastCursorSentAt = now;
      lastCursorX = rx;
      lastCursorY = ry;
      lastCursorActive = act;
      this.send({ type, x: rx, y: ry, active: act });
    },
    destroy() {
      packetHandler = null;
      if (typeof netUnsub === 'function') {
        try {
          netUnsub();
        } catch {
          // Ignore
        }
        netUnsub = null;
      }
    },
  };
}

function makeStars(score, thresholdsOrBronze, silver, gold) {
  const s = Number(score) || 0;
  let t1 = thresholdsOrBronze;
  let t2 = silver;
  let t3 = gold;
  if (Array.isArray(thresholdsOrBronze)) {
    [t1, t2, t3] = thresholdsOrBronze;
  }
  if (s <= 0 || s < t1) return 0;
  if (s >= t3) return 3;
  if (s >= t2) return 2;
  return 1;
}

function buildCanonicalReward({
  title,
  summary,
  score,
  thresholds,
  baseCoins,
  feverBonusCoins = 0,
  harmonyBonus = 0,
  materials = { oak: 0, berries: 0, yarn: 0 },
  bestCombo = 0,
  fever = null,
  hadFever = false,
  extra = {},
}) {
  const finalScore = Math.max(0, Math.round(Number(score) || 0));
  const cleanTitle = cleanCopy(title);
  const cleanSummary = cleanCopy(summary);
  if (finalScore <= 0) {
    return {
      title: cleanTitle,
      headline: cleanTitle,
      summary: cleanSummary,
      score: 0,
      stars: 0,
      coins: 0,
      baseCoins: 0,
      feverBonusCoins: 0,
      harmonyBonus: 0,
      materials: { berries: 0, yarn: 0, oak: 0 },
      berries: 0,
      yarn: 0,
      oak: 0,
      bestCombo: 0,
      hadFever: false,
      feverCount: 0,
      ...extra,
    };
  }
  const stars = makeStars(finalScore, thresholds);
  const didFever = Boolean(
    hadFever ||
      fever?.hadFever ||
      (Number(fever?.feverCount) || 0) > 0 ||
      (Number(fever?.triggeredCount) || 0) > 0
  );
  const feverCount = Math.max(
    didFever ? 1 : 0,
    Number(fever?.feverCount ?? fever?.triggeredCount ?? 0)
  );
  const cleanBase = Math.max(0, Math.round(Number(baseCoins) || 0));
  const cleanFever = didFever ? Math.max(0, Math.round(Number(feverBonusCoins) || 0)) : 0;
  const coins = cleanBase + cleanFever;
  const cleanHarmony = Math.max(0, Math.round(Number(harmonyBonus) || 0));
  const berries = Math.max(0, Math.round(Number(materials.berries) || 0));
  const yarn = Math.max(0, Math.round(Number(materials.yarn) || 0));
  const oak = Math.max(0, Math.round(Number(materials.oak) || 0));

  return {
    title: cleanTitle,
    headline: cleanTitle,
    summary: cleanSummary,
    score: finalScore,
    stars,
    coins,
    baseCoins: cleanBase,
    feverBonusCoins: cleanFever,
    harmonyBonus: cleanHarmony,
    materials: { berries, yarn, oak },
    berries,
    yarn,
    oak,
    bestCombo: Math.max(0, Math.round(Number(bestCombo) || 0)),
    hadFever: didFever,
    feverCount,
    ...extra,
  };
}

function poolHasActive(pool) {
  if (!pool) return false;
  if (typeof pool.activeCount === 'number') return pool.activeCount > 0;
  return Array.isArray(pool.items) && pool.items.length > 0;
}

function createMidGameRuntime({
  canvasKit,
  host,
  juice,
  fever,
  pool,
  popups,
  partnerCursor,
  isFinished,
  onStep,
  onRender,
  onFinishEarly,
  getScore,
  onPacket,
  onTeardown,
}) {
  let rafId = 0;
  let paused = false;
  let destroyed = false;
  let lastStepTs = 0;
  let lastRenderTs = 0;
  let elapsed = 0;

  host.onPacket((pkt) => {
    if (destroyed || !pkt) return;
    onPacket?.(pkt, elapsed);
    ensureLoop();
  });

  function isEnvironmentPaused() {
    if (typeof document !== 'undefined' && document.hidden) return true;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if (power?.getProfile?.()?.mode === 'paused') return true;
    return false;
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastStepTs = 0;
    lastRenderTs = 0;
  }

  function tick(ts) {
    rafId = 0;
    if (destroyed || paused || isEnvironmentPaused()) {
      stopLoop();
      return;
    }

    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if (
      lastRenderTs > 0 &&
      power &&
      typeof power.shouldRenderFrame === 'function' &&
      !power.shouldRenderFrame(ts, lastRenderTs)
    ) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    const rawDt =
      lastStepTs > 0 ? clamp((ts - lastStepTs) / 1000, 0.001, 0.055) : 1 / 60;
    lastStepTs = ts;
    lastRenderTs = ts;
    elapsed += rawDt;

    canvasKit.syncNow();
    updateJuiceState(juice, rawDt);
    stepPartnerCursor(partnerCursor, rawDt, elapsed);
    pool.update(rawDt);

    if (!consumeHitstop(juice, rawDt)) {
      const prevFever = fever.active;
      updateFeverState(fever, rawDt);
      if (prevFever && !fever.active) host.fever(false, 0);
      if (!isFinished()) {
        onStep(rawDt, elapsed);
      }
    }

    const ctx = canvasKit.ctx;
    const dpr = canvasKit.getDpr();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shake = getShakeOffset(juice);
    if (shake && (shake.x !== 0 || shake.y !== 0)) {
      ctx.save();
      ctx.translate(shake.x, shake.y);
      onRender(rawDt, elapsed);
      ctx.restore();
    } else {
      onRender(rawDt, elapsed);
    }

    // Halt rAF once finished and all celebration particles & popups have settled
    if (isFinished() && !poolHasActive(pool) && popups.length === 0) {
      stopLoop();
      return;
    }

    if (!destroyed && !paused && !isEnvironmentPaused()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (destroyed || paused || isEnvironmentPaused()) return;
    if (!rafId) {
      lastStepTs = 0;
      lastRenderTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleVisibilityChange() {
    if (isEnvironmentPaused()) {
      stopLoop();
    } else {
      ensureLoop();
    }
  }

  let powerUnsub = null;
  if (typeof window !== 'undefined' && typeof window.__shPower?.subscribe === 'function') {
    try {
      powerUnsub = window.__shPower.subscribe(() => {
        if (isEnvironmentPaused()) stopLoop();
        else ensureLoop();
      });
    } catch {
      powerUnsub = null;
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  window.addEventListener('resize', canvasKit.resize);
  ensureLoop();

  function finishEarly() {
    if (destroyed) return;
    onFinishEarly?.();
    ensureLoop();
  }

  return {
    getElapsed: () => elapsed,
    isDestroyed: () => destroyed,
    ensureLoop,
    pause() {
      if (destroyed || paused) return;
      paused = true;
      stopLoop();
    },
    resume() {
      if (destroyed || !paused) return;
      paused = false;
      ensureLoop();
    },
    finishEarly,
    finishNow: finishEarly,
    handleNetPacket(pkt) {
      if (destroyed || !pkt) return;
      onPacket?.(pkt, elapsed);
      ensureLoop();
    },
    getScore() {
      return Number(getScore?.() || 0);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      window.removeEventListener('resize', canvasKit.resize);
      if (typeof powerUnsub === 'function') {
        try {
          powerUnsub();
        } catch {
          // Ignore
        }
        powerUnsub = null;
      }
      if (fever.active) host.fever(false, 0);
      onTeardown?.();
      pool.clear();
      popups.length = 0;
      host.destroy();
      canvasKit.cleanup();
    },
  };
}

// ============================================================================
// GAME 1: HONEYCOMB BLOCK BAKE (7x7 Pastry Polyomino Tray + Golden Honey Cells)
// ============================================================================

const BLOCK_BAKE_THRESHOLDS = [180, 420, 780];

const PASTRY_COLORS = [
  { fill: '#F7D560', hi: '#FFF2B8', shade: '#DDA836' }, // Butter
  { fill: '#EDA082', hi: '#FAD0BE', shade: '#CC714E' }, // Terracotta
  { fill: '#9CCB93', hi: '#D4ECCE', shade: '#6B9F62' }, // Matcha
  { fill: '#F2A3AE', hi: '#FDD6DC', shade: '#D46E7D' }, // Rose
  { fill: '#8FB2DE', hi: '#CEE0F5', shade: '#5E84B5' }, // Blueberry
  { fill: '#C2A8DF', hi: '#E8DCF5', shade: '#8F70B5' }, // Lavender
  { fill: '#F2B85E', hi: '#FFE1A6', shade: '#C9892C' }, // Honey
];

const BLOCK_SHAPES = [
  { cells: [[0, 0]], tier: 1 },
  { cells: [[0, 0], [1, 0]], tier: 1 },
  { cells: [[0, 0], [0, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [2, 0]], tier: 1 },
  { cells: [[0, 0], [0, 1], [0, 2]], tier: 1 },
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [0, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [1, 1]], tier: 1 },
  { cells: [[0, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[1, 0], [0, 1], [1, 1]], tier: 1 },
  { cells: [[0, 0], [1, 0], [2, 0], [1, 1]], tier: 2 },
  { cells: [[1, 0], [0, 1], [1, 1], [2, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [0, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], tier: 2 },
  { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], tier: 2 },
  { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], tier: 2 },
  { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], tier: 2 },
  { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], tier: 3 },
];

export function startBlockBakeGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const { ctx, toLogical, useBackdrop, capturePointer, releasePointer } = canvasKit;
  const host = createHostBridge('blockBake', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];
  const partnerCursor = createPartnerCursor(170, 180);

  const GRID = 7;
  const CELL = 36;
  const BOARD_X = 44;
  const BOARD_Y = 54;
  const BOARD_W = GRID * CELL;
  const BOARD_H = GRID * CELL;
  const LIFT_Y = 42;

  const SLOT_RECTS = [
    { x: 16, y: 320, w: 72, h: 66 },
    { x: 92, y: 320, w: 72, h: 66 },
    { x: 168, y: 320, w: 72, h: 66 },
  ];
  const REROLL_BTN = { x: 248, y: 322, w: 78, h: 30 };
  const BAKE_BTN = { x: 248, y: 356, w: 78, h: 30 };

  const grid = new Int8Array(49).fill(-1);
  const owners = new Uint8Array(49); // 0 none, 1 me, 2 partner
  const honeyMask = new Uint8Array(49); // 1 = Golden Honey Cell (2x line score + Fever burst)
  const cellPop = new Float32Array(49); // Spring bounce timer 1 -> 0
  const scratchOcc = new Uint8Array(49);
  const clearMask = new Uint8Array(49);
  const flashRows = [];
  const flashCols = [];

  let tray = [null, null, null];
  let score = 0;
  let moves = 0;
  let combo = 0;
  let bestCombo = 0;
  let linesCleared = 0;
  let goldenClears = 0;
  let rerollsLeft = 1;
  let rerollMeter = 0; // 3 pips earn +1 Reroll; Double/Triple clears grant +1 Reroll instantly
  let harmonyCount = 0;
  let hadFever = false;
  let finished = false;
  let autoEndTimer = -1;
  let selectedSlot = -1;
  let drag = null;

  const backdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#FFF9F0', '#FDEBD2', '#F4D8B8', 3);
    inkCard(bctx, BOARD_X - 10, BOARD_Y - 8, BOARD_W + 20, BOARD_H + 16, 18, '#C98A55', {
      lw: 2.5,
      shadowX: 2.5,
      shadowY: 4,
    });
    inkCard(bctx, BOARD_X - 4, BOARD_Y - 4, BOARD_W + 8, BOARD_H + 8, 12, '#DFBC94', {
      lw: 1.8,
      shadowY: 0,
    });
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const cx = BOARD_X + c * CELL;
        const cy = BOARD_Y + r * CELL;
        rRect(bctx, cx + 1.5, cy + 1.5, CELL - 3, CELL - 3, 6);
        bctx.fillStyle = (r + c) % 2 === 0 ? '#F7EAD5' : '#F1DFC2';
        bctx.fill();
        bctx.lineWidth = 1;
        bctx.strokeStyle = 'rgba(110, 80, 65, 0.3)';
        bctx.stroke();

        bctx.beginPath();
        bctx.arc(cx + CELL / 2, cy + CELL / 2, 2.1, 0, Math.PI * 2);
        bctx.fillStyle = 'rgba(201, 138, 85, 0.24)';
        bctx.fill();
      }
    }
    inkCard(bctx, 10, 316, 320, 76, 16, CREAM, { lw: 2.2, shadowX: 2, shadowY: 3 });
  });

  function spawnGoldenHoneyCells(count = 1) {
    const empty = [];
    for (let i = 0; i < 49; i++) {
      if (grid[i] < 0 && honeyMask[i] === 0) empty.push(i);
    }
    for (let k = 0; k < count && empty.length > 0; k++) {
      const pick = Math.floor(rng() * empty.length);
      const idx = empty[pick];
      empty[pick] = empty[empty.length - 1];
      empty.pop();
      honeyMask[idx] = 1;
    }
  }

  function countBoardHoney() {
    let n = 0;
    for (let i = 0; i < 49; i++) {
      if (honeyMask[i]) n += 1;
    }
    return n;
  }

  function shapeDims(cells) {
    let maxX = 0;
    let maxY = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i][0] > maxX) maxX = cells[i][0];
      if (cells[i][1] > maxY) maxY = cells[i][1];
    }
    return { w: maxX + 1, h: maxY + 1 };
  }

  function makePiece(shapeIdx) {
    const def = BLOCK_SHAPES[shapeIdx];
    const colorIdx = Math.floor(rng() * PASTRY_COLORS.length);
    const cells = def.cells.map(([cx, cy]) => [cx, cy]);
    const honeyCellIdx = cells.length >= 2 && rng() < 0.22 ? Math.floor(rng() * cells.length) : -1;
    return {
      cells,
      dims: shapeDims(cells),
      colorIdx,
      honeyCellIdx,
      popAnim: 1,
    };
  }

  function canPlace(piece, r0, c0) {
    if (!piece) return false;
    for (let i = 0; i < piece.cells.length; i++) {
      const r = r0 + piece.cells[i][1];
      const c = c0 + piece.cells[i][0];
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return false;
      if (grid[r * GRID + c] >= 0) return false;
    }
    return true;
  }

  function canPlaceAnywhere(piece) {
    if (!piece) return false;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (canPlace(piece, r, c)) return true;
      }
    }
    return false;
  }

  function anyTrayFits() {
    for (let i = 0; i < 3; i++) {
      if (tray[i] && canPlaceAnywhere(tray[i])) return true;
    }
    return false;
  }

  function computeClearsFast(piece, r0, c0) {
    for (let i = 0; i < 49; i++) {
      scratchOcc[i] = grid[i] >= 0 ? 1 : 0;
    }
    if (piece && canPlace(piece, r0, c0)) {
      for (let i = 0; i < piece.cells.length; i++) {
        const rr = r0 + piece.cells[i][1];
        const cc = c0 + piece.cells[i][0];
        scratchOcc[rr * GRID + cc] = 1;
      }
    }
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < GRID; r++) {
      let ok = true;
      const base = r * GRID;
      for (let c = 0; c < GRID; c++) {
        if (!scratchOcc[base + c]) {
          ok = false;
          break;
        }
      }
      if (ok) fullRows.push(r);
    }
    for (let c = 0; c < GRID; c++) {
      let ok = true;
      for (let r = 0; r < GRID; r++) {
        if (!scratchOcc[r * GRID + c]) {
          ok = false;
          break;
        }
      }
      if (ok) fullCols.push(c);
    }
    return { fullRows, fullCols };
  }

  function refillTray() {
    const maxTier = moves < 6 ? 1 : moves < 18 ? 2 : 3;
    const poolIdx = [];
    for (let i = 0; i < BLOCK_SHAPES.length; i++) {
      if (BLOCK_SHAPES[i].tier <= maxTier) poolIdx.push(i);
    }
    let chosen = null;
    for (let attempt = 0; attempt < 36; attempt++) {
      const candidate = [0, 1, 2].map(() => makePiece(poolIdx[Math.floor(rng() * poolIdx.length)]));
      const fitCount = candidate.filter((p) => canPlaceAnywhere(p)).length;
      if (fitCount >= 2 || (moves > 12 && fitCount >= 1)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) {
      chosen = [makePiece(0), makePiece(Math.floor(rng() * 3)), makePiece(Math.floor(rng() * 5))];
    }
    tray = chosen;
    selectedSlot = -1;
    if (countBoardHoney() < 2) spawnGoldenHoneyCells(1);
    checkStuckState();
  }

  function checkStuckState() {
    if (finished) return;
    if (tray.every((p) => p === null)) return;
    if (!anyTrayFits()) {
      if (rerollsLeft > 0) {
        host.status('Board is snug! Tap Reroll for fresh dough!', {
          score,
          canCollectEarly: moves >= 1 && score > 0,
        });
      } else if (autoEndTimer < 0) {
        autoEndTimer = 1.15;
        host.status('All baked! Tallying honey tray...', {
          score,
          canCollectEarly: moves >= 1 && score > 0,
        });
      }
    } else {
      autoEndTimer = -1;
    }
  }

  function grantRerollBonus(reasonLabel) {
    if (rerollsLeft >= 3) return;
    rerollsLeft += 1;
    spawnPopup(popups, REROLL_BTN.x + REROLL_BTN.w / 2, REROLL_BTN.y - 12, reasonLabel, INK, {
      bg: '#FFE482',
      fontSize: 11,
    });
  }

  function applyPlacement(piece, r0, c0, ownerCode = 1, fromNet = false) {
    for (let i = 0; i < piece.cells.length; i++) {
      const cx = piece.cells[i][0];
      const cy = piece.cells[i][1];
      const idx = (r0 + cy) * GRID + (c0 + cx);
      grid[idx] = piece.colorIdx;
      owners[idx] = ownerCode;
      cellPop[idx] = 1.0;
      if (piece.honeyCellIdx === i) honeyMask[idx] = 1;
      const px = BOARD_X + (c0 + cx + 0.5) * CELL;
      const py = BOARD_Y + (r0 + cy + 0.5) * CELL;
      const col = PASTRY_COLORS[piece.colorIdx % PASTRY_COLORS.length];
      pool.spawnBurst(px, py, 3, [col.hi, col.fill, CREAM_PURE], {
        speed: 36,
        size: 2.6,
        life: 0.34,
      });
    }

    const mult = getFeverMultiplier(fever);
    const placePts = Math.round(piece.cells.length * 4 * mult);
    if (!fromNet) {
      score += placePts;
      moves += 1;
      host.sound('woodClick');
      playCozyHaptic('soft');
    }

    const { fullRows, fullCols } = computeClearsFast(null, 0, 0);
    const totalLines = fullRows.length + fullCols.length;

    if (totalLines > 0) {
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;
      linesCleared += totalLines;
      let partnerTouch = false;
      let honeyHits = 0;
      clearMask.fill(0);

      for (let i = 0; i < fullRows.length; i++) {
        const r = fullRows[i];
        flashRows.push({ r, t: 0.44 });
        for (let c = 0; c < GRID; c++) {
          const idx = r * GRID + c;
          if (owners[idx] && owners[idx] !== ownerCode) partnerTouch = true;
          clearMask[idx] = 1;
        }
      }
      for (let i = 0; i < fullCols.length; i++) {
        const c = fullCols[i];
        flashCols.push({ c, t: 0.44 });
        for (let r = 0; r < GRID; r++) {
          const idx = r * GRID + c;
          if (owners[idx] && owners[idx] !== ownerCode) partnerTouch = true;
          clearMask[idx] = 1;
        }
      }

      for (let idx = 0; idx < 49; idx++) {
        if (!clearMask[idx]) continue;
        const r = Math.floor(idx / GRID);
        const c = idx % GRID;
        const col = PASTRY_COLORS[(grid[idx] >= 0 ? grid[idx] : 0) % PASTRY_COLORS.length];
        if (honeyMask[idx]) honeyHits += 1;
        pool.spawnBurst(
          BOARD_X + (c + 0.5) * CELL,
          BOARD_Y + (r + 0.5) * CELL,
          honeyMask[idx] ? 9 : 6,
          honeyMask[idx] ? ['#FFE478', '#FFAE34', CREAM_PURE] : [BUTTER_LT, BUTTER, col.hi, CREAM_PURE],
          { speed: honeyMask[idx] ? 96 : 76, size: 3.4, life: 0.56 }
        );
        grid[idx] = -1;
        owners[idx] = 0;
        honeyMask[idx] = 0;
        cellPop[idx] = 0;
      }

      const honeyMult = honeyHits > 0 ? 2 : 1;
      if (honeyHits > 0) goldenClears += honeyHits;

      const baseLineScore =
        (totalLines * 42 + (totalLines > 1 ? totalLines * 24 : 0)) *
        (1 + (combo - 1) * 0.28) *
        honeyMult;
      const lineBonus = Math.round(baseLineScore * getFeverMultiplier(fever));
      score += lineBonus;

      const feverGain = 24 * totalLines + (combo > 1 ? 10 : 0) + honeyHits * 26;
      const feverTriggered = addFeverCharge(fever, feverGain);
      if (feverTriggered) {
        hadFever = true;
        host.fever(true, fever.charge);
        host.sound('feverStart');
        spawnPopup(popups, LOGICAL_W / 2, 114, `GOLDEN OVEN x${getFeverMultiplier(fever)}!`, INK, {
          bg: '#FFE885',
          fontSize: 12.5,
        });
      }

      // Multi-line clear or 3-pip combo meter refills +1 Reroll!
      if (totalLines >= 2) {
        rerollMeter = 0;
        grantRerollBonus('+1 REROLL!');
        triggerShake(juice, 4.5, 0.2);
      } else {
        rerollMeter += 1;
        if (rerollMeter >= 3) {
          rerollMeter = 0;
          grantRerollBonus('COMBO +1 REROLL!');
        } else {
          triggerShake(juice, 2.5, 0.14);
        }
      }

      if (partnerTouch && host.enabled) {
        harmonyCount += 1;
        score += 25;
        spawnPopup(popups, BOARD_X + BOARD_W / 2, BOARD_Y + BOARD_H / 2 - 18, '+25 Harmony Heart!', TERRACOTTA, {
          bg: ROSE_LT,
        });
      }

      // Spawn fresh Golden Honey cell after clears to reward momentum
      if (countBoardHoney() < 3) spawnGoldenHoneyCells(1);

      triggerHitstop(juice, totalLines >= 2 || honeyHits > 0 ? 38 : 28);
      playCozyHaptic(totalLines >= 2 ? 'merge' : 'pop');
      host.sound('comboStep', combo);
      if (honeyHits > 0 || totalLines >= 2) host.sound('perfectHit');
      else host.sound('bell');

      // Row-0 safe floating popup Y so row 0 & top HUD never clip
      const safePopY = Math.max(82, BOARD_Y + r0 * CELL + 12);
      const tag =
        honeyHits > 0
          ? `HONEY 2x +${lineBonus}!`
          : totalLines >= 2
            ? `${totalLines} LINES +${lineBonus}!`
            : combo > 1
              ? `+${lineBonus} x${combo}!`
              : `+${lineBonus}!`;
      spawnPopup(popups, BOARD_X + (c0 + piece.dims.w / 2) * CELL, safePopY, tag, INK, {
        bg: honeyHits > 0 ? '#FFE26E' : BUTTER_LT,
        fontSize: combo > 1 || honeyHits > 0 ? 12.5 : 11.5,
      });
      host.status(
        honeyHits > 0
          ? 'Golden Honey 2x line clear!'
          : totalLines >= 2
            ? `Multi-line clear! +1 Reroll!`
            : combo > 1
              ? `Crispy ${combo}x combo!`
              : 'Golden tray cleared!',
        { score, canCollectEarly: moves >= 1 && score > 0 }
      );
    } else if (!fromNet) {
      combo = 0;
    }

    host.progress({
      score,
      linesCleared,
      moves,
      combo,
      canCollectEarly: moves >= 1 && score > 0,
    });
  }

  function snapFromPoint(piece, px, py) {
    const rawC = (px - BOARD_X) / CELL - piece.dims.w / 2;
    const rawR = (py - BOARD_Y) / CELL - piece.dims.h / 2;
    const bestC = Math.round(rawC);
    const bestR = Math.round(rawR);
    if (canPlace(piece, bestR, bestC)) return { r: bestR, c: bestC };
    let chosen = null;
    let bestDist = 0.78;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = bestR + dr;
        const cc = bestC + dc;
        const d = Math.hypot(rr - rawR, cc - rawC);
        if (d < bestDist && canPlace(piece, rr, cc)) {
          bestDist = d;
          chosen = { r: rr, c: cc };
        }
      }
    }
    return chosen;
  }

  function finishGame(reason = 'bake') {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, BLOCK_BAKE_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(Math.round(14 + score / 24 + linesCleared * 2.5 + stars * 4), 8, 68)
        : 0;
    const feverBonusCoins =
      score > 0 ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + linesCleared), 6, 18) : 0;
    const oak = score > 0 ? clamp(1 + Math.floor(linesCleared / 3) + (stars >= 3 ? 1 : 0), 1, 4) : 0;
    const berries =
      score > 0 ? clamp(1 + Math.floor(goldenClears / 2) + (stars >= 2 ? 1 : 0), 1, 4) : 0;
    const yarn = score > 0 ? (stars >= 2 || harmonyCount > 0 ? 2 : 1) : 0;

    host.complete(
      buildCanonicalReward({
        title: reason === 'auto' ? 'Cozy Tray Baked!' : 'Warm Biscuit Batch!',
        summary: `Score ${score} | ${linesCleared} lines cleared`,
        score,
        thresholds: BLOCK_BAKE_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: { linesCleared },
      })
    );
  }

  function handlePointerDown(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    if (pointInRect(pt.x, pt.y, REROLL_BTN)) {
      if (rerollsLeft > 0) {
        rerollsLeft -= 1;
        refillTray();
        host.sound('paper');
        playCozyHaptic('soft');
        spawnPopup(popups, REROLL_BTN.x + REROLL_BTN.w / 2, REROLL_BTN.y - 8, 'Fresh Dough!', INK, {
          bg: '#FFF1D4',
        });
      } else {
        host.sound('missBuzz');
      }
      runtime.ensureLoop();
      return;
    }

    if (pointInRect(pt.x, pt.y, BAKE_BTN)) {
      if (moves >= 1 && score > 0) {
        finishGame('bake');
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, BAKE_BTN.x + BAKE_BTN.w / 2, BAKE_BTN.y - 10, 'Place 1 pastry first!', TERRACOTTA, {
          bg: CREAM_PURE,
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    for (let i = 0; i < 3; i++) {
      if (tray[i] && pointInRect(pt.x, pt.y, SLOT_RECTS[i])) {
        drag = {
          slot: i,
          pointerId: e.pointerId,
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
          moved: false,
          snap: null,
        };
        host.sound('boop');
        runtime.ensureLoop();
        return;
      }
    }

    if (selectedSlot >= 0 && tray[selectedSlot]) {
      const piece = tray[selectedSlot];
      if (
        pt.x >= BOARD_X - 8 &&
        pt.x <= BOARD_X + BOARD_W + 8 &&
        pt.y >= BOARD_Y - 8 &&
        pt.y <= BOARD_Y + BOARD_H + 8
      ) {
        const snap = snapFromPoint(piece, pt.x, pt.y);
        if (snap) {
          tray[selectedSlot] = null;
          selectedSlot = -1;
          applyPlacement(piece, snap.r, snap.c, 1, false);
          host.send({
            type: 'block_place',
            cells: piece.cells,
            colorIdx: piece.colorIdx,
            honeyCellIdx: piece.honeyCellIdx,
            r: snap.r,
            c: snap.c,
          });
          if (tray.every((p) => p === null)) refillTray();
          else checkStuckState();
        } else {
          host.sound('missBuzz');
          spawnPopup(popups, pt.x, Math.max(82, pt.y - 10), 'Try another spot!', TERRACOTTA, {
            bg: CREAM_PURE,
            fontSize: 10,
          });
        }
      }
    }
  }

  function handlePointerMove(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('block_cursor', pt.x, pt.y, Boolean(drag));
    if (!drag || (e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;
    drag.curX = pt.x;
    drag.curY = pt.y;
    if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= 8) drag.moved = true;
    const piece = tray[drag.slot];
    if (piece && drag.moved) {
      drag.snap = snapFromPoint(piece, pt.x, pt.y - LIFT_Y);
    }
  }

  function handlePointerUp(e) {
    releasePointer(e);
    if (!drag) return;
    if (e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
    const d = drag;
    drag = null;
    host.sendCursor('block_cursor', d.curX, d.curY, false);

    const piece = tray[d.slot];
    if (!piece) return;

    if (!d.moved) {
      selectedSlot = selectedSlot === d.slot ? -1 : d.slot;
      host.status(
        selectedSlot >= 0 ? 'Tap a tray cell to place!' : 'Drag a pastry onto the tray',
        { score, canCollectEarly: moves >= 1 && score > 0 }
      );
      return;
    }

    const snap = d.snap || snapFromPoint(piece, d.curX, d.curY - LIFT_Y);
    if (snap) {
      tray[d.slot] = null;
      selectedSlot = -1;
      applyPlacement(piece, snap.r, snap.c, 1, false);
      host.send({
        type: 'block_place',
        cells: piece.cells,
        colorIdx: piece.colorIdx,
        honeyCellIdx: piece.honeyCellIdx,
        r: snap.r,
        c: snap.c,
      });
      if (tray.every((p) => p === null)) refillTray();
      else checkStuckState();
    } else {
      host.sound('paper');
    }
  }

  function drawGoldenHoneyEmblem(cx, cy, r, pulse) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = 1 + pulse * 0.08;
    ctx.scale(s, s);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 6 + (Math.PI * i) / 3;
      const hx = Math.cos(a) * r;
      const hy = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fillStyle = '#FFD95A';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    drawStarPath(ctx, 0, 0, r * 0.48, r * 0.22, 4);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.restore();
  }

  function drawPastryTile(x, y, size, colorIdx, alpha = 1, isPartner = false, isHoney = false, scale = 1) {
    const col = PASTRY_COLORS[colorIdx % PASTRY_COLORS.length];
    ctx.save();
    ctx.globalAlpha = alpha;
    if (scale !== 1) {
      const cx = x + size / 2;
      const cy = y + size / 2;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
    }
    rRect(ctx, x + 1.5, y + 1.5, size - 3, size - 3, Math.max(5, size * 0.2));
    ctx.fillStyle = col.fill;
    ctx.fill();
    rRect(ctx, x + 2.5, y + size - 8.5, size - 5, 6, 3);
    ctx.fillStyle = col.shade;
    ctx.fill();
    rRect(ctx, x + 5, y + 4.5, Math.max(6, size - 14), Math.max(4, size * 0.22), 3);
    ctx.fillStyle = col.hi;
    ctx.fill();
    rRect(ctx, x + 1.5, y + 1.5, size - 3, size - 3, Math.max(5, size * 0.2));
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (isHoney) {
      drawStarPath(ctx, x + size * 0.5, y + size * 0.52, size * 0.24, size * 0.11, 4);
      ctx.fillStyle = '#FFE875';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (isPartner) {
      drawHeartPath(ctx, x + size * 0.72, y + size * 0.68, 4.2);
      ctx.fillStyle = '#FFE4EA';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(59, 40, 32, 0.22)';
      ctx.beginPath();
      ctx.arc(x + size - 8.5, y + size - 8.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function onStep(dt) {
    for (let i = 0; i < 49; i++) {
      if (cellPop[i] > 0) {
        cellPop[i] = Math.max(0, cellPop[i] - dt * 4.6);
      }
    }
    for (let i = 0; i < 3; i++) {
      if (tray[i] && tray[i].popAnim > 0) {
        tray[i].popAnim = Math.max(0, tray[i].popAnim - dt * 4.2);
      }
    }
    if (autoEndTimer > 0) {
      autoEndTimer -= dt;
      if (autoEndTimer <= 0) finishGame('auto');
    }
  }

  function onRender(dt, elapsed) {
    backdrop.draw(ctx);

    drawHeaderBar(ctx, 'Block Bake', `${score}`, {
      titleW: 112,
      centerText: combo > 1 ? `${combo}x Combo` : `Lines ${linesCleared}`,
      centerX: 132,
      centerW: 94,
      centerBg: combo > 1 ? '#FFE482' : '#FFF1D8',
      rightW: 92,
    });

    const honeyPulse = 0.5 + 0.5 * Math.sin(elapsed * 4.5);

    // Golden Honey Cells & Placed Pastry Tiles
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const idx = r * GRID + c;
        const cx = BOARD_X + c * CELL;
        const cy = BOARD_Y + r * CELL;
        if (grid[idx] < 0 && honeyMask[idx]) {
          rRect(ctx, cx + 2.5, cy + 2.5, CELL - 5, CELL - 5, 6);
          ctx.fillStyle = 'rgba(255, 226, 108, 0.45)';
          ctx.fill();
          drawGoldenHoneyEmblem(cx + CELL / 2, cy + CELL / 2, 9.5, honeyPulse);
        } else if (grid[idx] >= 0) {
          const popT = cellPop[idx];
          const sc = popT > 0 ? easeOutBack(1 - popT) : 1;
          drawPastryTile(
            cx,
            cy,
            CELL,
            grid[idx],
            1,
            owners[idx] === 2,
            honeyMask[idx] === 1,
            sc
          );
        }
      }
    }

    // Active ghost preview & golden line-completion outline
    if (drag && drag.moved && drag.snap && tray[drag.slot]) {
      const piece = tray[drag.slot];
      const { fullRows, fullCols } = computeClearsFast(piece, drag.snap.r, drag.snap.c);
      for (let i = 0; i < fullRows.length; i++) {
        const r = fullRows[i];
        rRect(ctx, BOARD_X - 2, BOARD_Y + r * CELL - 1, BOARD_W + 4, CELL + 2, 8);
        ctx.fillStyle = 'rgba(255, 224, 110, 0.38)';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#F5B02A';
        ctx.stroke();
      }
      for (let i = 0; i < fullCols.length; i++) {
        const c = fullCols[i];
        rRect(ctx, BOARD_X + c * CELL - 1, BOARD_Y - 2, CELL + 2, BOARD_H + 4, 8);
        ctx.fillStyle = 'rgba(255, 224, 110, 0.38)';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#F5B02A';
        ctx.stroke();
      }
      for (let i = 0; i < piece.cells.length; i++) {
        const [dx, dy] = piece.cells[i];
        drawPastryTile(
          BOARD_X + (drag.snap.c + dx) * CELL,
          BOARD_Y + (drag.snap.r + dy) * CELL,
          CELL,
          piece.colorIdx,
          0.48,
          false,
          piece.honeyCellIdx === i
        );
      }
    }

    // Golden clear sweep flashes
    for (let i = flashRows.length - 1; i >= 0; i--) {
      const f = flashRows[i];
      f.t -= dt;
      if (f.t <= 0) {
        flashRows.splice(i, 1);
        continue;
      }
      const u = f.t / 0.44;
      rRect(ctx, BOARD_X, BOARD_Y + f.r * CELL, BOARD_W, CELL, 8);
      ctx.fillStyle = `rgba(255, 236, 148, ${u * 0.85})`;
      ctx.fill();
    }
    for (let i = flashCols.length - 1; i >= 0; i--) {
      const f = flashCols[i];
      f.t -= dt;
      if (f.t <= 0) {
        flashCols.splice(i, 1);
        continue;
      }
      const u = f.t / 0.44;
      rRect(ctx, BOARD_X + f.c * CELL, BOARD_Y, CELL, BOARD_H, 8);
      ctx.fillStyle = `rgba(255, 236, 148, ${u * 0.85})`;
      ctx.fill();
    }

    // Tray slots
    for (let i = 0; i < 3; i++) {
      const sr = SLOT_RECTS[i];
      const isSel = selectedSlot === i;
      rRect(ctx, sr.x, sr.y, sr.w, sr.h, 12);
      ctx.fillStyle = isSel ? '#FFF2C2' : '#F4E8D6';
      ctx.fill();
      ctx.lineWidth = isSel ? 2.4 : 1.4;
      ctx.strokeStyle = isSel ? '#E5A030' : 'rgba(59, 40, 32, 0.25)';
      ctx.stroke();

      const piece = tray[i];
      if (!piece || (drag && drag.slot === i && drag.moved)) continue;
      const fits = canPlaceAnywhere(piece);
      const cellSize = Math.min(
        18,
        Math.floor((sr.w - 14) / piece.dims.w),
        Math.floor((sr.h - 14) / piece.dims.h)
      );
      const ox = sr.x + (sr.w - piece.dims.w * cellSize) / 2;
      const oy = sr.y + (sr.h - piece.dims.h * cellSize) / 2;
      const popSc = piece.popAnim > 0 ? easeOutBack(1 - piece.popAnim) : 1;
      for (let k = 0; k < piece.cells.length; k++) {
        const [dx, dy] = piece.cells[k];
        drawPastryTile(
          ox + dx * cellSize,
          oy + dy * cellSize,
          cellSize,
          piece.colorIdx,
          fits ? 1 : 0.42,
          false,
          piece.honeyCellIdx === k,
          popSc
        );
      }
    }

    // 3-pip combo reroll refill meter above Reroll button
    for (let p = 0; p < 3; p++) {
      const px = REROLL_BTN.x + 25 + p * 14;
      const py = 313;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = p < rerollMeter ? '#FFBA38' : '#E5D8C6';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    const stuckNeedsReroll = !anyTrayFits() && rerollsLeft > 0;
    drawPillButton(ctx, REROLL_BTN, rerollsLeft > 0 ? `Reroll x${rerollsLeft}` : 'No Roll', {
      bg: '#FFE2B3',
      disabled: rerollsLeft <= 0,
      fontSize: 10.2,
      pulse: stuckNeedsReroll ? elapsed * 7 : 0,
    });
    drawPillButton(ctx, BAKE_BTN, 'Bake & Go', {
      bg: moves >= 1 && score > 0 ? BUTTER_LT : '#E7DDD0',
      disabled: moves < 1 || score <= 0,
      fontSize: 10.2,
    });

    // Lifted dragged piece with crisp solid comic offset shadow
    if (drag && drag.moved && tray[drag.slot]) {
      const piece = tray[drag.slot];
      const lx = drag.curX;
      const ly = drag.curY - LIFT_Y;
      const ox = lx - (piece.dims.w * CELL) / 2;
      const oy = ly - (piece.dims.h * CELL) / 2;
      ctx.save();
      ctx.fillStyle = INK;
      for (let i = 0; i < piece.cells.length; i++) {
        const [dx, dy] = piece.cells[i];
        rRect(ctx, ox + dx * CELL + 4.5, oy + dy * CELL + 5.5, CELL - 3, CELL - 3, 7);
        ctx.fill();
      }
      for (let i = 0; i < piece.cells.length; i++) {
        const [dx, dy] = piece.cells[i];
        drawPastryTile(
          ox + dx * CELL,
          oy + dy * CELL,
          CELL,
          piece.colorIdx,
          0.97,
          false,
          piece.honeyCellIdx === i
        );
      }
      ctx.restore();
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'block_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed);
    } else if (packet.type === 'block_place' && Array.isArray(packet.cells)) {
      const fakePiece = {
        cells: packet.cells,
        colorIdx: Number(packet.colorIdx) || 0,
        honeyCellIdx: Number.isFinite(packet.honeyCellIdx) ? Number(packet.honeyCellIdx) : -1,
        dims: shapeDims(packet.cells),
      };
      const r = Number(packet.r);
      const c = Number(packet.c);
      if (canPlace(fakePiece, r, c)) {
        applyPlacement(fakePiece, r, c, 2, true);
        checkStuckState();
      }
    }
  }

  spawnGoldenHoneyCells(3);
  refillTray();
  host.status('Drag pastries! Clear Golden Honey cells for 2x!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: () => finishGame('bake'),
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

// ============================================================================
// GAME 2: BOBA PEARL POP (Frosted Cup Hex Ricochet + Cached Pearl Sprites)
// ============================================================================

const BOBA_POP_THRESHOLDS = [220, 480, 860];

const BOBA_FLAVORS = [
  { name: 'Brown Sugar', fill: '#8B563A', hi: '#D49E76', rim: '#5B3420', mark: 'heart' },
  { name: 'Taro', fill: '#A98ECF', hi: '#E2D4F5', rim: '#74599A', mark: 'crescent' },
  { name: 'Strawberry', fill: '#EB7D94', hi: '#FFD1DC', rim: '#BD4B65', mark: 'dots' },
  { name: 'Matcha', fill: '#7DB673', hi: '#CBEBC4', rim: '#4E8245', mark: 'leaf' },
  { name: 'Mango', fill: '#F5B83E', hi: '#FFEBAA', rim: '#C28518', mark: 'star' },
  { name: 'Wildcard', fill: '#FFF4CE', hi: '#FFFFFF', rim: '#E0922B', mark: 'rainbow' },
];

export function startBobaPopGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const {
    ctx,
    getDpr,
    toLogical,
    useBackdrop,
    trackOffscreen,
    untrackOffscreen,
    capturePointer,
    releasePointer,
  } = canvasKit;
  const host = createHostBridge('bobaPop', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(200);
  const popups = [];
  const partnerCursor = createPartnerCursor(170, 200);

  const CUP_L = 36;
  const CUP_R = 304;
  const CUP_T = 56;
  const CUP_B = 336;
  const R = 18;
  const D = R * 2;
  const ROW_H = R * Math.sqrt(3);
  const MAX_ROWS = 8;
  const MAX_COLS = 7;
  const LAUNCH_X = 170;
  const LAUNCH_Y = 344;
  const CANCEL_Y = 382;
  const NEXT_BUBBLE = { x: 56, y: 366, r: 21 };
  const FINISH_BTN = { x: 248, y: 350, w: 78, h: 32 };

  function rowCols(r) {
    return r % 2 === 0 ? 7 : 6;
  }

  function cellPos(r, c) {
    const startX = r % 2 === 0 ? CUP_L + 26 : CUP_L + 44;
    return { x: startX + c * D, y: CUP_T + 20 + r * ROW_H };
  }

  const grid = Array.from({ length: MAX_ROWS }, (_, r) => Array(rowCols(r)).fill(-1));
  const goldenMask = new Uint8Array(MAX_ROWS * MAX_COLS);
  const bfsMask = new Uint8Array(MAX_ROWS * MAX_COLS);
  const fallingPearls = [];
  const partnerShots = [];

  // Offscreen cached pearl sprites (6 flavors + 1 Golden Tapioca overlay) -> ZERO per-frame radial gradients!
  let spriteCacheDpr = 0;
  let pearlSprites = [];
  const SPRITE_PAD = 4;
  const SPRITE_LOGICAL = (R + SPRITE_PAD) * 2;

  function ensurePearlSprites() {
    const dpr = getDpr();
    if (spriteCacheDpr === dpr && pearlSprites.length === 7) return;
    for (const old of pearlSprites) untrackOffscreen(old);
    pearlSprites = [];
    spriteCacheDpr = dpr;

    for (let idx = 0; idx < 7; idx++) {
      const off = document.createElement('canvas');
      off.width = Math.round(SPRITE_LOGICAL * dpr);
      off.height = Math.round(SPRITE_LOGICAL * dpr);
      trackOffscreen(off);
      const pctx = off.getContext('2d');
      pctx.scale(dpr, dpr);
      const cx = SPRITE_LOGICAL / 2;
      const cy = SPRITE_LOGICAL / 2;
      const pr = R - 1;

      if (idx === 5) {
        // Rainbow Wildcard sprite
        const grad = pctx.createRadialGradient(cx - pr * 0.3, cy - pr * 0.3, 2, cx, cy, pr);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.32, '#FFE88A');
        grad.addColorStop(0.65, '#F8B4C6');
        grad.addColorStop(1, '#9AD2EC');
        pctx.beginPath();
        pctx.arc(cx, cy, pr, 0, Math.PI * 2);
        pctx.fillStyle = grad;
        pctx.fill();
        pctx.lineWidth = 2.2;
        pctx.strokeStyle = INK;
        pctx.stroke();
        drawStarPath(pctx, cx, cy, pr * 0.48, pr * 0.22, 4, 0);
        pctx.fillStyle = '#FFFFFF';
        pctx.fill();
        pctx.lineWidth = 1.2;
        pctx.strokeStyle = INK;
        pctx.stroke();
      } else if (idx === 6) {
        // Golden Tapioca bonus halo crown badge
        pctx.beginPath();
        pctx.arc(cx, cy, pr + 1.5, 0, Math.PI * 2);
        pctx.strokeStyle = '#FFD644';
        pctx.lineWidth = 2.8;
        pctx.stroke();
        drawStarPath(pctx, cx + pr * 0.48, cy - pr * 0.48, 5.5, 2.4, 4);
        pctx.fillStyle = '#FFF3A8';
        pctx.fill();
        pctx.lineWidth = 1.3;
        pctx.strokeStyle = INK;
        pctx.stroke();
      } else {
        const flav = BOBA_FLAVORS[idx];
        const grad = pctx.createRadialGradient(cx - pr * 0.3, cy - pr * 0.3, pr * 0.14, cx, cy, pr);
        grad.addColorStop(0, flav.hi);
        grad.addColorStop(0.56, flav.fill);
        grad.addColorStop(1, flav.rim);
        pctx.beginPath();
        pctx.arc(cx, cy, pr, 0, Math.PI * 2);
        pctx.fillStyle = grad;
        pctx.fill();
        pctx.lineWidth = 2;
        pctx.strokeStyle = INK;
        pctx.stroke();

        pctx.beginPath();
        pctx.ellipse(cx - pr * 0.32, cy - pr * 0.32, pr * 0.26, pr * 0.16, -0.7, 0, Math.PI * 2);
        pctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
        pctx.fill();

        pctx.fillStyle = 'rgba(255, 253, 247, 0.58)';
        if (flav.mark === 'star') {
          drawStarPath(pctx, cx + 2, cy + 3, 4.2, 2, 5);
          pctx.fill();
        } else if (flav.mark === 'dots') {
          pctx.beginPath();
          pctx.arc(cx - 2, cy + 4, 1.5, 0, Math.PI * 2);
          pctx.arc(cx + 4, cy + 2, 1.5, 0, Math.PI * 2);
          pctx.fill();
        } else if (flav.mark === 'leaf') {
          pctx.beginPath();
          pctx.ellipse(cx + 2, cy + 3, 4.5, 2.2, -0.5, 0, Math.PI * 2);
          pctx.fill();
        } else if (flav.mark === 'crescent') {
          pctx.beginPath();
          pctx.arc(cx + 2, cy + 3, 3.8, 0.2, Math.PI * 1.4);
          pctx.strokeStyle = 'rgba(255, 253, 247, 0.72)';
          pctx.lineWidth = 1.6;
          pctx.stroke();
        } else if (flav.mark === 'heart') {
          drawHeartPath(pctx, cx + 2, cy + 3.2, 3.6);
          pctx.fill();
        }
      }
      pearlSprites.push(off);
    }
  }

  const backdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#FFF8F0', '#FDEBD8', '#F2DAC2', 11);
    bctx.save();
    bctx.translate(256, 48);
    bctx.rotate(0.18);
    inkCard(bctx, -10, 0, 20, 40, 6, ROSE_LT, { lw: 2, shadowY: 0 });
    bctx.restore();

    inkCard(bctx, CUP_L - 8, CUP_T - 4, CUP_R - CUP_L + 16, CUP_B - CUP_T + 14, 24, '#FFFDF9', {
      lw: 2.5,
      shadowX: 2.5,
      shadowY: 4,
    });

    bctx.save();
    rRect(bctx, CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T, 18);
    bctx.clip();
    const teaGrad = bctx.createLinearGradient(0, CUP_T, 0, CUP_B);
    teaGrad.addColorStop(0, '#FDF6EC');
    teaGrad.addColorStop(0.75, '#F2DFC6');
    teaGrad.addColorStop(1, '#DFBE96');
    bctx.fillStyle = teaGrad;
    bctx.fillRect(CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T);
    bctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    bctx.fillRect(CUP_L + 7, CUP_T + 10, 12, CUP_B - CUP_T - 26);
    bctx.restore();
  });

  function seedBoard(rowsToFill = 4) {
    goldenMask.fill(0);
    const filledCells = [];
    for (let r = 0; r < MAX_ROWS; r++) {
      const cols = rowCols(r);
      for (let c = 0; c < cols; c++) {
        if (r < rowsToFill) {
          let col = Math.floor(rng() * 5);
          if (c > 0 && grid[r][c - 1] >= 0 && rng() < 0.36) col = grid[r][c - 1];
          grid[r][c] = col;
          if (r >= 1) filledCells.push(r * MAX_COLS + c);
        } else {
          grid[r][c] = -1;
        }
      }
    }
    // Seed 3 Golden Tapioca bonus pearls
    for (let k = 0; k < 3 && filledCells.length > 0; k++) {
      const pick = Math.floor(rng() * filledCells.length);
      goldenMask[filledCells[pick]] = 1;
      filledCells[pick] = filledCells[filledCells.length - 1];
      filledCells.pop();
    }
  }

  function existingColors() {
    const mask = [false, false, false, false, false];
    const out = [];
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        const v = grid[r][c];
        if (v >= 0 && v < 5 && !mask[v]) {
          mask[v] = true;
          out.push(v);
        }
      }
    }
    return out.length > 0 ? out : [0, 1, 2, 3, 4];
  }

  function pickPearlColor() {
    const avail = existingColors();
    return avail[Math.floor(rng() * avail.length)];
  }

  seedBoard(4);
  let curColor = pickPearlColor();
  let nextColor = pickPearlColor();
  let movesLeft = 22;
  let shotsFired = 0;
  let cupsCleared = 0;
  let streak = 0;
  let bestCombo = 0;
  let score = 0;
  let poppedTotal = 0;
  let droppedTotal = 0;
  let harmonyCount = 0;
  let hadFever = false;
  let finished = false;
  let swapAnim = 0;
  let activeShot = null;
  let aiming = null;

  const EVEN_OFFSETS = [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
  const ODD_OFFSETS = [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]];

  function getNeighbors(r, c) {
    const res = [];
    const offsets = r % 2 === 0 ? EVEN_OFFSETS : ODD_OFFSETS;
    for (let i = 0; i < offsets.length; i++) {
      const nr = r + offsets[i][0];
      const nc = c + offsets[i][1];
      if (nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < rowCols(nr)) res.push([nr, nc]);
    }
    return res;
  }

  // Unified aim & release vector so aim preview and released shot match 100%
  function normalizeAimVector(dx, dy) {
    const len = Math.hypot(dx, dy) || 1;
    let vx = dx / len;
    let vy = dy / len;
    if (vy > -0.18) {
      vy = -0.18;
      const horiz = Math.sqrt(Math.max(0, 1 - vy * vy));
      vx = dx >= 0 ? horiz : -horiz;
    }
    return { vx, vy };
  }

  function computeAimPath(dx, dy) {
    let { vx, vy } = normalizeAimVector(dx, dy);
    const pts = [{ x: LAUNCH_X, y: LAUNCH_Y }];
    let x = LAUNCH_X;
    let y = LAUNCH_Y;
    let bounces = 0;
    let hit = false;
    const step = 4;

    for (let i = 0; i < 165; i++) {
      x += vx * step;
      y += vy * step;
      if (x <= CUP_L + R) {
        x = CUP_L + R;
        if (bounces < 1) {
          pts.push({ x, y });
          vx = -vx;
          bounces += 1;
        } else {
          break;
        }
      } else if (x >= CUP_R - R) {
        x = CUP_R - R;
        if (bounces < 1) {
          pts.push({ x, y });
          vx = -vx;
          bounces += 1;
        } else {
          break;
        }
      }
      if (y <= CUP_T + 20) {
        y = CUP_T + 20;
        hit = true;
        break;
      }
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < rowCols(r); c++) {
          if (grid[r][c] < 0) continue;
          const p = cellPos(r, c);
          if (Math.hypot(x - p.x, y - p.y) <= D - 3) {
            hit = true;
            break;
          }
        }
        if (hit) break;
      }
      if (hit) break;
    }
    pts.push({ x, y });
    return pts;
  }

  function hasOccupiedNeighborOrCeiling(r, c) {
    if (r === 0) return true;
    const nbs = getNeighbors(r, c);
    for (let i = 0; i < nbs.length; i++) {
      if (grid[nbs[i][0]][nbs[i][1]] >= 0) return true;
    }
    return false;
  }

  function snapShotToGrid(x, y, color, bounced = false) {
    let best = null;
    let bestD = Infinity;
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) continue;
        if (!hasOccupiedNeighborOrCeiling(r, c)) continue;
        const p = cellPos(r, c);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestD) {
          bestD = d;
          best = { r, c };
        }
      }
    }
    if (!best) {
      // Fallback to nearest empty top-row cell
      for (let c = 0; c < rowCols(0); c++) {
        if (grid[0][c] >= 0) continue;
        const p = cellPos(0, c);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestD) {
          bestD = d;
          best = { r: 0, c };
        }
      }
    }
    if (!best) {
      finishGame('full');
      return;
    }
    grid[best.r][best.c] = color;
    goldenMask[best.r * MAX_COLS + best.c] = 0;
    const pos = cellPos(best.r, best.c);
    resolveMatchAndDrops(best.r, best.c, color, pos, bounced);
  }

  // Index-cursor BFS (zero Array.shift())
  function floodColor(sr, sc, targetColor) {
    bfsMask.fill(0);
    const startIdx = sr * MAX_COLS + sc;
    bfsMask[startIdx] = 1;
    const queue = [[sr, sc]];
    let head = 0;
    while (head < queue.length) {
      const [r, c] = queue[head++];
      const nbs = getNeighbors(r, c);
      for (let i = 0; i < nbs.length; i++) {
        const [nr, nc] = nbs[i];
        const idx = nr * MAX_COLS + nc;
        if (bfsMask[idx]) continue;
        if (grid[nr][nc] === targetColor) {
          bfsMask[idx] = 1;
          queue.push([nr, nc]);
        }
      }
    }
    return queue;
  }

  function dropOrphans() {
    bfsMask.fill(0);
    const q = [];
    for (let c = 0; c < rowCols(0); c++) {
      if (grid[0][c] >= 0) {
        bfsMask[c] = 1;
        q.push([0, c]);
      }
    }
    let head = 0;
    while (head < q.length) {
      const [r, c] = q[head++];
      const nbs = getNeighbors(r, c);
      for (let i = 0; i < nbs.length; i++) {
        const [nr, nc] = nbs[i];
        const idx = nr * MAX_COLS + nc;
        if (!bfsMask[idx] && grid[nr][nc] >= 0) {
          bfsMask[idx] = 1;
          q.push([nr, nc]);
        }
      }
    }

    let dropped = 0;
    let goldenDropped = 0;
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        const idx = r * MAX_COLS + c;
        if (grid[r][c] >= 0 && !bfsMask[idx]) {
          const p = cellPos(r, c);
          const isGold = goldenMask[idx] === 1;
          if (isGold) goldenDropped += 1;
          fallingPearls.push({
            x: p.x,
            y: p.y,
            vx: (rng() - 0.5) * 90,
            vy: -42 - rng() * 50,
            color: grid[r][c],
            golden: isGold,
            splashed: false,
          });
          grid[r][c] = -1;
          goldenMask[idx] = 0;
          dropped += 1;
        }
      }
    }
    return { dropped, goldenDropped };
  }

  function isBoardEmpty() {
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) return false;
      }
    }
    return true;
  }

  function resolveMatchAndDrops(r, c, color, pos, bounced) {
    const popMask = new Uint8Array(MAX_ROWS * MAX_COLS);
    let popCount = 0;

    if (color === 5) {
      // Rainbow Wildcard pops itself + every adjacent connected color cluster!
      popMask[r * MAX_COLS + c] = 1;
      popCount += 1;
      const nbs = getNeighbors(r, c);
      for (let i = 0; i < nbs.length; i++) {
        const [nr, nc] = nbs[i];
        if (grid[nr][nc] >= 0 && grid[nr][nc] < 5) {
          const g = floodColor(nr, nc, grid[nr][nc]);
          for (let k = 0; k < g.length; k++) {
            const idx = g[k][0] * MAX_COLS + g[k][1];
            if (!popMask[idx]) {
              popMask[idx] = 1;
              popCount += 1;
            }
          }
        }
      }
    } else {
      const g = floodColor(r, c, color);
      if (g.length >= 3) {
        for (let k = 0; k < g.length; k++) {
          const idx = g[k][0] * MAX_COLS + g[k][1];
          popMask[idx] = 1;
          popCount += 1;
        }
      }
    }

    if (popCount > 0) {
      streak += 1;
      if (streak > bestCombo) bestCombo = streak;
      let goldenHit = 0;

      for (let pr = 0; pr < MAX_ROWS; pr++) {
        for (let pc = 0; pc < rowCols(pr); pc++) {
          const idx = pr * MAX_COLS + pc;
          if (!popMask[idx]) continue;
          const flav = BOBA_FLAVORS[(grid[pr][pc] ?? 0) % BOBA_FLAVORS.length];
          const pp = cellPos(pr, pc);
          if (goldenMask[idx]) goldenHit += 1;
          pool.spawnBurst(
            pp.x,
            pp.y,
            goldenMask[idx] ? 10 : 7,
            goldenMask[idx] ? ['#FFE26E', '#FFAE34', CREAM_PURE] : [flav.hi, flav.fill, CREAM_PURE],
            { speed: 80, size: 3.3, life: 0.5 }
          );
          grid[pr][pc] = -1;
          goldenMask[idx] = 0;
        }
      }

      poppedTotal += popCount;
      const { dropped, goldenDropped } = dropOrphans();
      droppedTotal += dropped;
      goldenHit += goldenDropped;

      const mult = getFeverMultiplier(fever);
      const streakMult = 1 + Math.min(1.2, (streak - 1) * 0.2);
      const bankBonus = bounced ? 25 : 0;
      const pts = Math.round(
        (popCount * 18 + dropped * 26 + goldenHit * 45 + bankBonus) * streakMult * mult
      );
      score += pts;

      const triggered = addFeverCharge(fever, popCount * 8 + dropped * 10 + goldenHit * 20);
      if (triggered) {
        hadFever = true;
        host.fever(true, fever.charge);
        host.sound('feverStart');
        spawnPopup(popups, LOGICAL_W / 2, 114, `BOBA BLISS x${getFeverMultiplier(fever)}!`, INK, {
          bg: '#FFE885',
          fontSize: 12,
        });
      }

      // Every 3-streak earns a Rainbow Wildcard Pearl (and gifts partner in Co-Op!)
      if (streak > 0 && streak % 3 === 0) {
        if (curColor !== 5) curColor = 5;
        else nextColor = 5;
        host.sound('perfectHit');
        spawnPopup(popups, LAUNCH_X, LAUNCH_Y - 30, '3x STREAK RAINBOW!', INK, {
          bg: '#FFE482',
          fontSize: 11.5,
        });
        host.send({ type: 'boba_wildcard' });
      }

      triggerHitstop(juice, goldenHit > 0 || dropped >= 3 ? 34 : 26);
      if (dropped >= 3 || goldenHit > 0) triggerShake(juice, 3.5, 0.16);
      playCozyHaptic('pop');
      host.sound('comboStep', streak);
      if (goldenHit > 0) host.sound('perfectHit');
      else host.sound(dropped > 0 ? 'celebrate' : 'pop');

      const tag =
        goldenHit > 0
          ? `GOLDEN +${pts}!`
          : bounced
            ? `BANK +${pts}!`
            : dropped > 0
              ? `+${pts} Splash!`
              : streak > 1
                ? `+${pts} x${streak}!`
                : `+${pts}!`;
      spawnPopup(popups, pos.x, Math.max(80, pos.y - 10), tag, INK, {
        bg: goldenHit > 0 || dropped > 0 ? '#FFE885' : CREAM_PURE,
      });
      host.status(
        goldenHit > 0
          ? 'Golden Tapioca popped!'
          : dropped > 0
            ? `Avalanche! ${dropped} pearls splashed!`
            : `Popped ${popCount} pearls! (${streak}x streak)`,
        { score, canCollectEarly: shotsFired >= 1 && score > 0 }
      );
    } else {
      streak = 0;
      host.sound('boop');
      // Check if bottom row overflowed
      for (let c = 0; c < rowCols(MAX_ROWS - 1); c++) {
        if (grid[MAX_ROWS - 1][c] >= 0) {
          finishGame('full');
          return;
        }
      }
    }

    host.progress({
      score,
      movesLeft,
      poppedTotal,
      droppedTotal,
      canCollectEarly: shotsFired >= 1 && score > 0,
    });

    if (isBoardEmpty()) {
      cupsCleared += 1;
      const clearBonus = Math.round((220 + movesLeft * 12) * getFeverMultiplier(fever));
      score += clearBonus;
      host.sound('pourTick');
      host.sound('celebrate');
      if (movesLeft >= 3 && cupsCleared < 3) {
        movesLeft = Math.min(26, movesLeft + 6);
        seedBoard(Math.min(5, 3 + cupsCleared));
        curColor = 5; // Celebratory Rainbow starter pearl on fresh cup!
        nextColor = pickPearlColor();
        spawnPopup(
          popups,
          LOGICAL_W / 2,
          164,
          `CUP #${cupsCleared} CLEAR +${clearBonus}! (+6 Moves)`,
          INK,
          { bg: '#FFE482', fontSize: 12 }
        );
        host.status(`Fresh Boba Cup #${cupsCleared + 1} poured! +6 moves!`, {
          score,
          canCollectEarly: true,
        });
        return;
      }
      spawnPopup(popups, LOGICAL_W / 2, 164, `CUP CLEAR +${clearBonus}!`, INK, {
        bg: BUTTER_LT,
        fontSize: 13,
      });
      finishGame('clear');
      return;
    }

    const avail = existingColors();
    if (curColor < 5 && !avail.includes(curColor)) curColor = pickPearlColor();
    if (nextColor < 5 && !avail.includes(nextColor)) nextColor = pickPearlColor();

    if (movesLeft <= 0) {
      finishGame('moves');
    }
  }

  function finishGame(reason = 'done') {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, BOBA_POP_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(Math.round(14 + score / 26 + cupsCleared * 6 + stars * 4), 8, 68)
        : 0;
    const feverBonusCoins =
      score > 0
        ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + Math.floor(droppedTotal / 3)), 6, 18)
        : 0;
    const berries =
      score > 0 ? clamp(1 + Math.floor(poppedTotal / 10) + (stars >= 2 ? 1 : 0), 1, 4) : 0;
    const yarn =
      score > 0 ? clamp(1 + cupsCleared + (droppedTotal >= 5 ? 1 : 0), 1, 4) : 0;
    const oak = score > 0 ? (stars >= 2 ? 2 : 1) : 0;

    host.complete(
      buildCanonicalReward({
        title: reason === 'clear' || cupsCleared > 0 ? 'Sparkling Boba Master!' : 'Sweet Boba Sip!',
        summary: `Score ${score} | ${poppedTotal} popped, ${droppedTotal} splashed`,
        score,
        thresholds: BOBA_POP_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: { poppedTotal, droppedTotal, cupsCleared },
      })
    );
  }

  function drawCachedPearl(x, y, r, colorIdx, alpha = 1, isGolden = false) {
    ensurePearlSprites();
    const sprite = pearlSprites[colorIdx % 6];
    if (!sprite) return;
    const scale = r / (R - 1);
    const size = SPRITE_LOGICAL * scale;
    ctx.save();
    if (alpha < 0.999) ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
    if (isGolden && pearlSprites[6]) {
      ctx.drawImage(pearlSprites[6], x - size / 2, y - size / 2, size, size);
    }
    ctx.restore();
  }

  function handlePointerDown(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    if (pointInRect(pt.x, pt.y, FINISH_BTN)) {
      if (shotsFired >= 1 && score > 0) {
        finishGame('done');
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, FINISH_BTN.x + FINISH_BTN.w / 2, FINISH_BTN.y - 10, 'Pop 1 pearl first!', TERRACOTTA, {
          bg: CREAM_PURE,
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    if (
      Math.hypot(pt.x - NEXT_BUBBLE.x, pt.y - NEXT_BUBBLE.y) <= NEXT_BUBBLE.r + 6 &&
      !activeShot
    ) {
      const tmp = curColor;
      curColor = nextColor;
      nextColor = tmp;
      swapAnim = 1;
      host.sound('pourTick');
      playCozyHaptic('soft');
      host.status('Swapped pearl flavor!', {
        score,
        canCollectEarly: shotsFired >= 1 && score > 0,
      });
      runtime.ensureLoop();
      return;
    }

    if (activeShot || movesLeft <= 0) return;
    aiming = {
      pointerId: e.pointerId,
      x: pt.x,
      y: pt.y,
      cancelled: pt.y > CANCEL_Y,
      path: computeAimPath(pt.x - LAUNCH_X, pt.y - LAUNCH_Y),
    };
    runtime.ensureLoop();
  }

  function handlePointerMove(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('boba_cursor', pt.x, pt.y, Boolean(aiming));
    if (!aiming || (e.pointerId !== undefined && aiming.pointerId !== e.pointerId)) return;
    aiming.x = pt.x;
    aiming.y = pt.y;
    aiming.cancelled = pt.y > CANCEL_Y;
    if (!aiming.cancelled) {
      aiming.path = computeAimPath(pt.x - LAUNCH_X, pt.y - LAUNCH_Y);
    }
  }

  function handlePointerUp(e) {
    releasePointer(e);
    if (!aiming) return;
    if (e.pointerId !== undefined && aiming.pointerId !== e.pointerId) return;
    const a = aiming;
    aiming = null;
    host.sendCursor('boba_cursor', a.x, a.y, false);
    if (a.cancelled || activeShot) {
      host.status('Aim cancelled', { score, canCollectEarly: shotsFired >= 1 && score > 0 });
      return;
    }
    const { vx, vy } = normalizeAimVector(a.x - LAUNCH_X, a.y - LAUNCH_Y);
    const speed = 650;
    const firedColor = curColor;
    activeShot = {
      x: LAUNCH_X,
      y: LAUNCH_Y,
      vx: vx * speed,
      vy: vy * speed,
      color: firedColor,
      bounced: false,
    };
    shotsFired += 1;
    movesLeft = Math.max(0, movesLeft - 1);
    curColor = nextColor;
    nextColor = pickPearlColor();
    host.sound('pop');
    host.send({ type: 'boba_shot', vx, vy, color: firedColor });
  }

  function onStep(dt) {
    swapAnim = Math.max(0, swapAnim - dt * 4.5);

    if (activeShot) {
      const substeps = 4;
      const sdt = dt / substeps;
      let landed = false;
      for (let s = 0; s < substeps; s++) {
        activeShot.x += activeShot.vx * sdt;
        activeShot.y += activeShot.vy * sdt;
        if (activeShot.x <= CUP_L + R) {
          activeShot.x = CUP_L + R;
          activeShot.vx = Math.abs(activeShot.vx);
          activeShot.bounced = true;
          host.sound('woodClick');
        } else if (activeShot.x >= CUP_R - R) {
          activeShot.x = CUP_R - R;
          activeShot.vx = -Math.abs(activeShot.vx);
          activeShot.bounced = true;
          host.sound('woodClick');
        }
        if (activeShot.y <= CUP_T + 20) {
          activeShot.y = CUP_T + 20;
          landed = true;
          break;
        }
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < rowCols(r); c++) {
            if (grid[r][c] < 0) continue;
            const p = cellPos(r, c);
            if (Math.hypot(activeShot.x - p.x, activeShot.y - p.y) <= D - 3) {
              landed = true;
              break;
            }
          }
          if (landed) break;
        }
        if (landed) break;
      }
      if (landed) {
        const sh = activeShot;
        activeShot = null;
        snapShotToGrid(sh.x, sh.y, sh.color, sh.bounced);
      }
    }

    // Step live partner shots and actually pop matched bubbles on the shared grid
    for (let i = partnerShots.length - 1; i >= 0; i--) {
      const ps = partnerShots[i];
      ps.age += dt;
      ps.x += ps.vx * dt;
      ps.y += ps.vy * dt;
      let hitGrid = false;
      if (ps.x <= CUP_L + R) {
        ps.x = CUP_L + R;
        ps.vx = Math.abs(ps.vx);
      } else if (ps.x >= CUP_R - R) {
        ps.x = CUP_R - R;
        ps.vx = -Math.abs(ps.vx);
      }
      if (ps.y <= CUP_T + 20) {
        hitGrid = true;
      } else {
        for (let r = 0; r < MAX_ROWS && !hitGrid; r++) {
          for (let c = 0; c < rowCols(r); c++) {
            if (grid[r][c] < 0) continue;
            const p = cellPos(r, c);
            if (Math.hypot(ps.x - p.x, ps.y - p.y) <= D - 3) {
              hitGrid = true;
              break;
            }
          }
        }
      }
      if (hitGrid || ps.age >= 1.2) {
        if (hitGrid) {
          snapShotToGrid(ps.x, Math.max(CUP_T + 20, ps.y), ps.color, false);
        } else {
          pool.spawnBurst(ps.x, Math.max(CUP_T + 24, ps.y), 5, [ROSE_LT, BUTTER_LT, CREAM_PURE], {
            speed: 48,
            size: 2.6,
            life: 0.35,
          });
        }
        partnerShots.splice(i, 1);
      }
    }

    let splashedThisFrame = false;
    for (let i = fallingPearls.length - 1; i >= 0; i--) {
      const fp = fallingPearls[i];
      fp.vy += 640 * dt;
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      if (!fp.splashed && fp.y >= 314) {
        fp.splashed = true;
        splashedThisFrame = true;
        pool.spawnBurst(
          fp.x,
          316,
          5,
          [CREAM_PURE, '#E6B980', BOBA_FLAVORS[fp.color % BOBA_FLAVORS.length].hi],
          { speed: 54, size: 2.5, life: 0.42 }
        );
      }
      if (fp.y > CUP_B + 32) fallingPearls.splice(i, 1);
    }
    if (splashedThisFrame) host.sound('splash');
  }

  function onRender(dt, elapsed) {
    backdrop.draw(ctx);

    drawHeaderBar(ctx, cupsCleared > 0 ? `Boba #${cupsCleared + 1}` : 'Boba Pop', `${score}`, {
      titleW: 104,
      centerText: streak > 1 ? `${movesLeft}m | ${streak}x` : `${movesLeft} moves`,
      centerX: 124,
      centerW: 90,
      centerBg: movesLeft <= 4 ? ROSE_LT : streak > 1 ? '#FFE482' : '#FFF2D6',
      rightW: 92,
    });

    ctx.save();
    rRect(ctx, CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T, 18);
    ctx.clip();

    // Wavy milk-tea surface at bottom
    ctx.beginPath();
    ctx.moveTo(CUP_L, CUP_B);
    for (let x = CUP_L; x <= CUP_R; x += 12) {
      const wy = 314 + Math.sin(x * 0.045 + elapsed * 2.8) * 3.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(CUP_R, CUP_B);
    ctx.closePath();
    ctx.fillStyle = 'rgba(182, 128, 78, 0.34)';
    ctx.fill();

    // Aim dotted ricochet ray
    if (aiming && !aiming.cancelled && aiming.path) {
      ctx.save();
      ctx.setLineDash([6, 7]);
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(59, 40, 32, 0.56)';
      ctx.beginPath();
      ctx.moveTo(aiming.path[0].x, aiming.path[0].y);
      for (let i = 1; i < aiming.path.length; i++) {
        ctx.lineTo(aiming.path[i].x, aiming.path[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const tip = aiming.path[aiming.path.length - 1];
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, R - 2, 0, Math.PI * 2);
      ctx.strokeStyle = BOBA_FLAVORS[curColor % BOBA_FLAVORS.length].rim;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }

    // Grid pearls (drawn via offscreen cached sprites)
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < rowCols(r); c++) {
        if (grid[r][c] >= 0) {
          const p = cellPos(r, c);
          const isGold = goldenMask[r * MAX_COLS + c] === 1;
          drawCachedPearl(p.x, p.y, R - 1, grid[r][c], 1, isGold);
        }
      }
    }

    // Partner ghost shots
    for (let i = 0; i < partnerShots.length; i++) {
      const ps = partnerShots[i];
      drawCachedPearl(ps.x, ps.y, R - 2, ps.color, 0.55, false);
      drawHeartPath(ctx, ps.x, ps.y - R - 2, 4.5);
      ctx.fillStyle = ROSE_LT;
      ctx.fill();
    }

    // Falling orphan pearls
    for (let i = 0; i < fallingPearls.length; i++) {
      const fp = fallingPearls[i];
      drawCachedPearl(fp.x, fp.y, R - 1, fp.color, 0.95, fp.golden);
    }

    // Active flying shot
    if (activeShot) {
      drawCachedPearl(activeShot.x, activeShot.y, R - 1, activeShot.color, 1, false);
    }

    ctx.restore();

    // Crisp rim outline over cup clip
    rRect(ctx, CUP_L, CUP_T, CUP_R - CUP_L, CUP_B - CUP_T, 18);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Launcher base & 3-pip Rainbow Streak Meter
    inkCard(ctx, LAUNCH_X - 32, LAUNCH_Y - 6, 64, 44, 18, CREAM, {
      lw: 2,
      shadowX: 1.5,
      shadowY: 2.5,
    });
    const streakMod = streak % 3;
    for (let p = 0; p < 3; p++) {
      const px = LAUNCH_X - 13 + p * 13;
      const py = LAUNCH_Y + 29;
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = p < streakMod || curColor === 5 ? '#FFB838' : '#E5D8C6';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    if (!activeShot && movesLeft > 0) {
      const hop = Math.sin(swapAnim * Math.PI) * 10;
      drawCachedPearl(LAUNCH_X, LAUNCH_Y - hop, R - 1, curColor, 1, false);
    }

    if (aiming && aiming.cancelled) {
      inkCard(ctx, LAUNCH_X - 58, LAUNCH_Y - 38, 116, 22, 11, ROSE_LT, { lw: 1.8, shadowY: 1.5 });
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Release to cancel', LAUNCH_X, LAUNCH_Y - 26.5);
    }

    // Bottom-left Next Pearl swap bubble
    ctx.save();
    ctx.beginPath();
    ctx.arc(NEXT_BUBBLE.x + 1.5, NEXT_BUBBLE.y + 2, NEXT_BUBBLE.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(NEXT_BUBBLE.x, NEXT_BUBBLE.y, NEXT_BUBBLE.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    drawCachedPearl(
      NEXT_BUBBLE.x,
      NEXT_BUBBLE.y - Math.sin(swapAnim * Math.PI) * 6,
      13.5,
      nextColor,
      1,
      false
    );
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText('SWAP', NEXT_BUBBLE.x, NEXT_BUBBLE.y + NEXT_BUBBLE.r + 11);
    ctx.restore();

    drawPillButton(ctx, FINISH_BTN, 'Finish', {
      bg: shotsFired >= 1 && score > 0 ? BUTTER_LT : '#E7DDD0',
      disabled: shotsFired < 1 || score <= 0,
      fontSize: 11,
    });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'boba_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed);
    } else if (packet.type === 'boba_shot') {
      const vx = clamp(Number(packet.vx) || 0, -1, 1);
      const vy = clamp(Number(packet.vy) || -0.8, -1, -0.15);
      if (partnerShots.length < 4) {
        partnerShots.push({
          x: LAUNCH_X,
          y: LAUNCH_Y,
          vx: vx * 560,
          vy: vy * 560,
          color: clamp(Number(packet.color) || 0, 0, 5),
          age: 0,
        });
      }
      harmonyCount += 1;
    } else if (packet.type === 'boba_wildcard') {
      if (curColor !== 5) curColor = 5;
      else nextColor = 5;
      harmonyCount += 1;
      spawnPopup(popups, LAUNCH_X, LAUNCH_Y - 28, 'Partner Rainbow!', TERRACOTTA, {
        bg: '#FFE885',
      });
      host.sound('perfectHit');
    }
  }

  ensurePearlSprites();
  host.status('Bounce pearls! 3x streak earns Rainbow Pearl!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: () => finishGame('done'),
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

// ============================================================================
// GAME 3: RIBBON-TIE BENTO PACK (12 Curated 5x4 Bento Puzzles + Buddy Links)
// ============================================================================

const BENTO_PACK_THRESHOLDS = [240, 520, 860];

const BENTO_FOODS = {
  o: { id: 'onigiri', name: 'Onigiri', fill: '#FFFDF7', hi: '#FFFFFF', edge: '#DFD2BE', buddy: ['c', 'e', 't'] },
  t: { id: 'tamago', name: 'Tamago', fill: '#F9DC6D', hi: '#FFF2B2', edge: '#D6A62F', buddy: ['e', 'o'] },
  c: { id: 'octo', name: 'Octo', fill: '#E47E66', hi: '#F8B8A8', edge: '#B64F38', buddy: ['o', 'b'] },
  e: { id: 'edamame', name: 'Edamame', fill: '#8CC47B', hi: '#CCEBC2', edge: '#5A924B', buddy: ['t', 'o'] },
  s: { id: 'sando', name: 'Sando', fill: '#F4A6B4', hi: '#FFDDE3', edge: '#CE6E82', buddy: ['m'] },
  m: { id: 'mochi', name: 'Mochi', fill: '#C8AEE3', hi: '#EFE3FA', edge: '#9170B5', buddy: ['s'] },
  b: { id: 'broccoli', name: 'Broccoli', fill: '#6CA667', hi: '#B0DAA9', edge: '#467441', buddy: ['c'] },
};

const BENTO_LAYOUTS = [
  ['oottt', 'oeees', 'ccmms', 'ccbbb'],
  ['ttoos', 'ttocs', 'eeecb', 'mmmbb'],
  ['cccss', 'oeess', 'ooomb', 'tttmb'],
  ['ooocc', 'toeee', 'tssbb', 'mmmbb'],
  ['ttees', 'tmess', 'omccb', 'ooocb'],
  ['oommb', 'ocmbb', 'tcees', 'ttess'],
  ['cccco', 'tteeo', 'tmmeb', 'sssbb'],
  ['sstto', 'sstoo', 'eeecc', 'mmbbb'],
  ['oottc', 'bootc', 'beemc', 'ssemm'],
  ['tooee', 'ttose', 'ccmsb', 'ccmbb'],
  ['bbbss', 'ottss', 'ootcc', 'eeemm'],
  ['mmooo', 'emtto', 'esstc', 'ebbcc'],
];

function rotateCells90(cells) {
  const rot = cells.map(([x, y]) => [-y, x]);
  let minX = Infinity;
  let minY = Infinity;
  for (let i = 0; i < rot.length; i++) {
    if (rot[i][0] < minX) minX = rot[i][0];
    if (rot[i][1] < minY) minY = rot[i][1];
  }
  return rot.map(([x, y]) => [x - minX, y - minY]);
}

function cellsDims(cells) {
  let maxX = 0;
  let maxY = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i][0] > maxX) maxX = cells[i][0];
    if (cells[i][1] > maxY) maxY = cells[i][1];
  }
  return { w: maxX + 1, h: maxY + 1 };
}

function findCentroidCellIndex(cells) {
  if (!cells || cells.length === 0) return 0;
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < cells.length; i++) {
    sumX += cells[i][0];
    sumY += cells[i][1];
  }
  const cx = sumX / cells.length;
  const cy = sumY / cells.length;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < cells.length; i++) {
    const d = Math.hypot(cells[i][0] - cx, cells[i][1] - cy);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function extractBentoPieces(layout) {
  const map = new Map();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const ch = layout[r][c];
      if (!map.has(ch)) map.set(ch, []);
      map.get(ch).push([c, r]);
    }
  }
  const pieces = [];
  for (const [ch, rawCells] of map.entries()) {
    const minX = Math.min(...rawCells.map((p) => p[0]));
    const minY = Math.min(...rawCells.map((p) => p[1]));
    const norm = rawCells.map(([x, y]) => [x - minX, y - minY]);
    pieces.push({
      key: ch,
      solvedR: minY,
      solvedC: minX,
      baseCells: norm,
      rot: 0,
      cells: norm,
      centerIdx: findCentroidCellIndex(norm),
      placed: null,
    });
  }
  return pieces;
}

export function startBentoPackGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const { ctx, toLogical, useBackdrop, capturePointer, releasePointer } = canvasKit;
  const host = createHostBridge('bentoPack', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];
  const partnerCursor = createPartnerCursor(170, 150);

  const COLS = 5;
  const ROWS = 4;
  const CELL = 44;
  const BOX_X = 60;
  const BOX_Y = 54;
  const BOX_W = COLS * CELL;
  const BOX_H = ROWS * CELL;
  const LIFT_Y = 36;
  const HINT_BTN = { x: 14, y: 245, w: 76, h: 25 };
  const SERVE_BTN = { x: 250, y: 245, w: 76, h: 25 };
  const PAR_SEC = 28;

  // Symmetric tray margins: canvas width 340, tray x=10..330; slots span x=16..324 (16px left & 16px right!)
  const TRAY_SLOTS = [];
  for (let i = 0; i < 7; i++) {
    if (i < 4) {
      const w = 74;
      const gap = 4;
      TRAY_SLOTS.push({ x: 16 + i * (w + gap), y: 282, w, h: 48 });
    } else {
      const col = i - 4;
      const w = 98;
      const gap = 7;
      TRAY_SLOTS.push({ x: 16 + col * (w + gap), y: 336, w, h: 48 });
    }
  }

  const occBuf = new Uint8Array(20);
  const keyBuf = new Array(20).fill(null);

  let puzzleIdx = Math.floor(rng() * BENTO_LAYOUTS.length);
  let boxesPacked = 0;
  let score = 0;
  let buddySparkles = 0;
  let bestCombo = 0;
  let harmonyCount = 0;
  let hintCharges = 1;
  let activeHint = null; // { key, r, c, cells, timer }
  let boxTimer = 0;
  let hadFever = false;
  let finished = false;
  let wrapAnim = -1;
  let pieces = [];
  let drag = null;

  // Per-box anti-exploit sets: each piece & each unique buddy pair can ONLY award score/berries ONCE per box!
  const scoredPiecesInBox = new Set();
  const scoredBuddyPairsInBox = new Set();
  let activeBuddyLinks = [];

  const backdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#FFF8EE', '#FCEAD6', '#F4DCC2', 19);
    inkCard(bctx, BOX_X - 12, BOX_Y - 9, BOX_W + 24, BOX_H + 18, 18, '#B85B43', {
      lw: 2.5,
      shadowX: 2.5,
      shadowY: 4,
    });
    inkCard(bctx, BOX_X - 4, BOX_Y - 4, BOX_W + 8, BOX_H + 8, 11, '#6E4735', {
      lw: 1.8,
      shadowY: 0,
    });
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        rRect(bctx, BOX_X + c * CELL + 1, BOX_Y + r * CELL + 1, CELL - 2, CELL - 2, 6);
        bctx.fillStyle = (r + c) % 2 === 0 ? '#FFF7E8' : '#F8ECD6';
        bctx.fill();
        bctx.lineWidth = 1;
        bctx.strokeStyle = 'rgba(110, 71, 53, 0.28)';
        bctx.stroke();
      }
    }
    inkCard(bctx, 10, 276, 320, 116, 16, CREAM, { lw: 2.2, shadowX: 2, shadowY: 3 });
  });

  function loadBox(nextIdx = puzzleIdx) {
    puzzleIdx = nextIdx;
    const layout = BENTO_LAYOUTS[puzzleIdx % BENTO_LAYOUTS.length];
    pieces = extractBentoPieces(layout);
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const spins = 1 + Math.floor(rng() * 3);
      let cur = p.baseCells;
      for (let s = 0; s < spins; s++) cur = rotateCells90(cur);
      p.rot = spins % 4;
      p.cells = cur;
      p.centerIdx = findCentroidCellIndex(cur);
      p.placed = null;
    }
    scoredPiecesInBox.clear();
    scoredBuddyPairsInBox.clear();
    activeBuddyLinks = [];
    activeHint = null;
    boxTimer = 0;
    wrapAnim = -1;
  }

  function fillOccBuffer(excludePiece = null) {
    occBuf.fill(0);
    for (let i = 0; i < 20; i++) keyBuf[i] = null;
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (p === excludePiece || !p.placed) continue;
      for (let k = 0; k < p.cells.length; k++) {
        const r = p.placed.r + p.cells[k][1];
        const c = p.placed.c + p.cells[k][0];
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
          const idx = r * COLS + c;
          occBuf[idx] = 1;
          keyBuf[idx] = p.key;
        }
      }
    }
  }

  function canPlaceBento(piece, r0, c0, exclude = piece) {
    fillOccBuffer(exclude);
    for (let i = 0; i < piece.cells.length; i++) {
      const r = r0 + piece.cells[i][1];
      const c = c0 + piece.cells[i][0];
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      if (occBuf[r * COLS + c]) return false;
    }
    return true;
  }

  function canonicalPairKey(a, b) {
    return a < b ? `${a}_${b}` : `${b}_${a}`;
  }

  function recomputeActiveBuddies() {
    fillOccBuffer(null);
    const pairs = new Set();
    const linkByPair = new Map();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k1 = keyBuf[r * COLS + c];
        if (!k1) continue;
        const meta = BENTO_FOODS[k1];
        // Check right and down adjacencies once
        if (c + 1 < COLS) {
          const k2 = keyBuf[r * COLS + (c + 1)];
          if (k2 && k2 !== k1 && meta.buddy.includes(k2)) {
            const pk = canonicalPairKey(k1, k2);
            pairs.add(pk);
            if (!linkByPair.has(pk)) {
              linkByPair.set(pk, {
                x1: BOX_X + (c + 0.5) * CELL,
                y1: BOX_Y + (r + 0.5) * CELL,
                x2: BOX_X + (c + 1.5) * CELL,
                y2: BOX_Y + (r + 0.5) * CELL,
              });
            }
          }
        }
        if (r + 1 < ROWS) {
          const k2 = keyBuf[(r + 1) * COLS + c];
          if (k2 && k2 !== k1 && meta.buddy.includes(k2)) {
            const pk = canonicalPairKey(k1, k2);
            pairs.add(pk);
            if (!linkByPair.has(pk)) {
              linkByPair.set(pk, {
                x1: BOX_X + (c + 0.5) * CELL,
                y1: BOX_Y + (r + 0.5) * CELL,
                x2: BOX_X + (c + 0.5) * CELL,
                y2: BOX_Y + (r + 1.5) * CELL,
              });
            }
          }
        }
      }
    }
    activeBuddyLinks = Array.from(linkByPair.values());
    return pairs;
  }

  function awardUniquePlacementAndBuddies(piece, snap, fromNet = false) {
    const mult = getFeverMultiplier(fever);
    let earnedPts = 0;

    if (!fromNet && !scoredPiecesInBox.has(piece.key)) {
      scoredPiecesInBox.add(piece.key);
      earnedPts += Math.round(12 * mult);
    }

    const activePairs = recomputeActiveBuddies();
    let newBuddies = 0;
    for (const pk of activePairs) {
      if (!scoredBuddyPairsInBox.has(pk)) {
        scoredBuddyPairsInBox.add(pk);
        newBuddies += 1;
      }
    }

    if (newBuddies > 0) {
      buddySparkles += newBuddies;
      if (scoredBuddyPairsInBox.size > bestCombo) bestCombo = scoredBuddyPairsInBox.size;
      const buddyPts = Math.round(newBuddies * 24 * mult);
      earnedPts += buddyPts;
      const trig = addFeverCharge(fever, newBuddies * 12);
      if (trig) {
        hadFever = true;
        host.fever(true, fever.charge);
        host.sound('feverStart');
      }
      if (!fromNet) {
        host.sound('comboStep', scoredBuddyPairsInBox.size);
        playCozyHaptic('pop');
      }
      const px = BOX_X + (snap.c + 0.5) * CELL;
      const py = Math.max(80, BOX_Y + snap.r * CELL + 12);
      pool.spawnBurst(px, py, 10, [ROSE_LT, BUTTER_LT, CREAM_PURE], {
        speed: 64,
        size: 3.4,
      });
      spawnPopup(popups, px, py, `Buddy Link +${earnedPts}!`, INK, {
        bg: ROSE_LT,
        fontSize: 11,
      });
    } else if (!fromNet) {
      host.sound('woodClick');
      playCozyHaptic('soft');
    }

    score += earnedPts;
    if (activeHint && activeHint.key === piece.key) activeHint = null;
    host.progress({
      score,
      boxesPacked,
      buddySparkles,
      canCollectEarly: boxesPacked >= 1 || score > 0,
    });
  }

  function snapBento(piece, px, py) {
    const dims = cellsDims(piece.cells);
    const rawC = (px - BOX_X) / CELL - dims.w / 2;
    const rawR = (py - BOX_Y) / CELL - dims.h / 2;
    const bc = Math.round(rawC);
    const br = Math.round(rawR);
    if (canPlaceBento(piece, br, bc)) return { r: br, c: bc };
    let best = null;
    let bd = 0.85;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = br + dr;
        const cc = bc + dc;
        const d = Math.hypot(rr - rawR, cc - rawC);
        if (d < bd && canPlaceBento(piece, rr, cc)) {
          bd = d;
          best = { r: rr, c: cc };
        }
      }
    }
    return best;
  }

  function triggerBoxWrap(fromNet = false) {
    if (wrapAnim >= 0) return;
    wrapAnim = 0;
    boxesPacked += 1;
    if (boxesPacked % 2 === 0 && hintCharges < 2) hintCharges += 1;

    const mult = getFeverMultiplier(fever);
    const parBonus = boxTimer < PAR_SEC ? Math.round(clamp((PAR_SEC - boxTimer) * 2.2, 10, 48) * mult) : 0;
    const bonus = Math.round(110 * mult) + parBonus;
    score += bonus;
    if (boxesPacked + 2 > bestCombo) bestCombo = boxesPacked + 2;

    if (fromNet && host.enabled) {
      harmonyCount += 1;
      score += 25;
    }

    const trig = addFeverCharge(fever, 45);
    if (trig) {
      hadFever = true;
      host.fever(true, fever.charge);
      host.sound('feverStart');
    }
    playCozyHaptic('win');
    if (parBonus > 0) host.sound('perfectHit');
    host.sound('celebrate');
    triggerShake(juice, 3.5, 0.18);
    pool.spawnBurst(BOX_X + BOX_W / 2, BOX_Y + BOX_H / 2, 24, [ROSE_LT, BUTTER_LT, SAGE_LT, CREAM_PURE], {
      speed: 112,
      size: 4,
      life: 0.78,
    });
    spawnPopup(
      popups,
      BOX_X + BOX_W / 2,
      BOX_Y + 30,
      parBonus > 0 ? `FAST WRAP +${bonus}!` : `BENTO WRAPPED +${bonus}!`,
      INK,
      { bg: ROSE_LT, fontSize: 12.2 }
    );
    host.status(
      parBonus > 0 ? 'Speedy satin bow! Next bento incoming!' : 'Tied with a satin bow! Next box coming!',
      { score, canCollectEarly: true }
    );
    host.progress({ score, boxesPacked, buddySparkles, canCollectEarly: true });
    if (!fromNet) {
      host.send({ type: 'bento_wrap', box: boxesPacked, puzzleIdx });
    }
  }

  function checkBoxComplete() {
    if (pieces.every((p) => p.placed !== null) && wrapAnim < 0) {
      triggerBoxWrap(false);
    }
  }

  function useSilhouetteHint() {
    if (hintCharges <= 0 || wrapAnim >= 0) {
      host.sound('missBuzz');
      return;
    }
    const unplaced = pieces.filter((p) => !p.placed);
    if (unplaced.length === 0) return;
    const target = unplaced[Math.floor(rng() * unplaced.length)];
    hintCharges -= 1;
    activeHint = {
      key: target.key,
      name: BENTO_FOODS[target.key].name,
      r: target.solvedR,
      c: target.solvedC,
      cells: target.baseCells,
      timer: 5.5,
    };
    host.sound('bell');
    playCozyHaptic('soft');
    host.status(`Hint: Place ${activeHint.name} in the glowing outline!`, {
      score,
      canCollectEarly: boxesPacked >= 1 || score > 0,
    });
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, BENTO_PACK_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(Math.round(14 + boxesPacked * 14 + score / 34 + stars * 4), 8, 70)
        : 0;
    const feverBonusCoins =
      score > 0
        ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + boxesPacked * 2), 6, 18)
        : 0;
    const oak = score > 0 ? clamp(1 + boxesPacked, 1, 4) : 0;
    const yarn =
      score > 0 ? clamp(1 + Math.floor((boxesPacked + 1) / 2) + (stars >= 3 ? 1 : 0), 1, 4) : 0;
    const berries = score > 0 ? clamp(1 + Math.floor(buddySparkles / 3), 1, 4) : 0;

    host.complete(
      buildCanonicalReward({
        title: boxesPacked >= 2 ? 'Ribbon Bento Chef!' : 'Cozy Bento Served!',
        summary: `${boxesPacked} boxes tied | ${buddySparkles} buddy links`,
        score,
        thresholds: BENTO_PACK_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: { boxesPacked, boxesWrapped: boxesPacked, buddySparkles },
      })
    );
  }

  function drawFoodCell(x, y, size, key, isFaceCell = false) {
    const food = BENTO_FOODS[key];
    rRect(ctx, x + 2, y + 2, size - 4, size - 4, Math.max(6, size * 0.24));
    ctx.fillStyle = food.fill;
    ctx.fill();
    rRect(ctx, x + 3, y + size - 8.5, size - 6, 5.5, 3);
    ctx.fillStyle = food.edge;
    ctx.fill();
    rRect(ctx, x + 6, y + 4.5, Math.max(5, size - 14), Math.max(3.5, size * 0.2), 3);
    ctx.fillStyle = food.hi;
    ctx.fill();
    rRect(ctx, x + 2, y + 2, size - 4, size - 4, Math.max(6, size * 0.24));
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (isFaceCell && size >= 16) {
      const cx = x + size / 2;
      const cy = y + size / 2;
      const fScale = clamp(size / 44, 0.52, 1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(fScale, fScale);
      if (key === 'o') {
        ctx.fillStyle = '#3B4539';
        ctx.fillRect(-5, 3, 10, 7);
      } else if (key === 's') {
        ctx.beginPath();
        ctx.arc(0, 2, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = '#DE4E64';
        ctx.fill();
      } else if (key === 't') {
        ctx.beginPath();
        ctx.arc(0, 1, 5, 0.2, Math.PI * 1.6);
        ctx.strokeStyle = '#C98A22';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-4.5, -1.5, 1.5, 0, Math.PI * 2);
      ctx.arc(4.5, -1.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 130, 145, 0.7)';
      ctx.beginPath();
      ctx.arc(-7.5, 1.2, 2.2, 0, Math.PI * 2);
      ctx.arc(7.5, 1.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPieceCells(piece, ox, oy, cellSize, alpha = 1) {
    ctx.save();
    if (alpha < 0.999) ctx.globalAlpha = alpha;
    const faceIdx = piece.centerIdx ?? 0;
    for (let i = 0; i < piece.cells.length; i++) {
      const [dx, dy] = piece.cells[i];
      drawFoodCell(ox + dx * cellSize, oy + dy * cellSize, cellSize, piece.key, i === faceIdx);
    }
    ctx.restore();
  }

  function hitTestPlacedPiece(px, py) {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (!p.placed) continue;
      for (let k = 0; k < p.cells.length; k++) {
        const cx = BOX_X + (p.placed.c + p.cells[k][0]) * CELL;
        const cy = BOX_Y + (p.placed.r + p.cells[k][1]) * CELL;
        if (px >= cx && px <= cx + CELL && py >= cy && py <= cy + CELL) return i;
      }
    }
    return -1;
  }

  function handlePointerDown(e) {
    if (finished || wrapAnim >= 0) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    if (pointInRect(pt.x, pt.y, HINT_BTN)) {
      useSilhouetteHint();
      runtime.ensureLoop();
      return;
    }

    if (pointInRect(pt.x, pt.y, SERVE_BTN)) {
      if (boxesPacked >= 1 || score > 0) {
        finishGame();
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, SERVE_BTN.x + SERVE_BTN.w / 2, SERVE_BTN.y - 10, 'Pack foods first!', TERRACOTTA, {
          bg: CREAM_PURE,
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    const hitIdx = hitTestPlacedPiece(pt.x, pt.y);
    if (hitIdx >= 0) {
      const p = pieces[hitIdx];
      drag = {
        idx: hitIdx,
        pointerId: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        curX: pt.x,
        curY: pt.y,
        moved: false,
        prevPlaced: { ...p.placed },
        prevRot: p.rot,
        prevCells: p.cells,
        snap: null,
      };
      p.placed = null;
      recomputeActiveBuddies();
      host.sound('boop');
      runtime.ensureLoop();
      return;
    }

    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].placed) continue;
      if (pointInRect(pt.x, pt.y, TRAY_SLOTS[i])) {
        drag = {
          idx: i,
          pointerId: e.pointerId,
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
          moved: false,
          prevPlaced: null,
          prevRot: pieces[i].rot,
          prevCells: pieces[i].cells,
          snap: null,
        };
        host.sound('boop');
        runtime.ensureLoop();
        return;
      }
    }
  }

  function handlePointerMove(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('bento_cursor', pt.x, pt.y, Boolean(drag));
    if (!drag || (e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;
    drag.curX = pt.x;
    drag.curY = pt.y;
    if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= 8) drag.moved = true;
    if (drag.moved && pieces[drag.idx]) {
      drag.snap = snapBento(pieces[drag.idx], pt.x, pt.y - LIFT_Y);
    }
  }

  function handlePointerUp(e) {
    releasePointer(e);
    if (!drag) return;
    if (e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
    const d = drag;
    drag = null;
    host.sendCursor('bento_cursor', d.curX, d.curY, false);
    const p = pieces[d.idx];
    if (!p) return;

    if (!d.moved) {
      // Tap to rotate 90deg (preserve prevPlaced if possible!)
      if (d.prevPlaced) {
        let fitted = false;
        let testCells = p.cells;
        for (let step = 1; step <= 3; step++) {
          testCells = rotateCells90(testCells);
          p.cells = testCells;
          p.rot = (d.prevRot + step) % 4;
          p.centerIdx = findCentroidCellIndex(testCells);
          if (canPlaceBento(p, d.prevPlaced.r, d.prevPlaced.c)) {
            p.placed = d.prevPlaced;
            fitted = true;
            break;
          }
        }
        if (!fitted) {
          p.cells = d.prevCells;
          p.rot = d.prevRot;
          p.centerIdx = findCentroidCellIndex(d.prevCells);
          p.placed = d.prevPlaced;
          host.sound('missBuzz');
          spawnPopup(popups, d.curX, Math.max(76, d.curY - 12), 'Drag out to spin!', TERRACOTTA, {
            bg: CREAM_PURE,
            fontSize: 10,
          });
        } else {
          host.sound('woodClick');
          playCozyHaptic('soft');
          awardUniquePlacementAndBuddies(p, p.placed, false);
          host.send({ type: 'bento_place', idx: d.idx, r: p.placed.r, c: p.placed.c, rot: p.rot });
          checkBoxComplete();
        }
        recomputeActiveBuddies();
        return;
      }

      p.cells = rotateCells90(p.cells);
      p.rot = (p.rot + 1) % 4;
      p.centerIdx = findCentroidCellIndex(p.cells);
      host.sound('woodClick');
      playCozyHaptic('soft');
      return;
    }

    const snap = d.snap || snapBento(p, d.curX, d.curY - LIFT_Y);
    if (snap) {
      p.placed = snap;
      awardUniquePlacementAndBuddies(p, snap, false);
      host.send({ type: 'bento_place', idx: d.idx, r: snap.r, c: snap.c, rot: p.rot });
      checkBoxComplete();
    } else if (d.prevPlaced && d.curY < 274 && canPlaceBento(p, d.prevPlaced.r, d.prevPlaced.c)) {
      // Restore prevPlaced cleanly on invalid drop inside/around the bento box!
      p.placed = d.prevPlaced;
      recomputeActiveBuddies();
      host.sound('paper');
    } else {
      // Explicitly dropped back onto the tray area
      p.placed = null;
      recomputeActiveBuddies();
      host.sound('paper');
      host.send({ type: 'bento_place', idx: d.idx, r: -1, c: -1, rot: p.rot });
    }
  }

  function onStep(dt) {
    if (wrapAnim < 0) boxTimer += dt;
    if (activeHint) {
      activeHint.timer -= dt;
      if (activeHint.timer <= 0) activeHint = null;
    }
    if (wrapAnim >= 0) {
      wrapAnim += dt;
      if (wrapAnim >= 1.5) {
        loadBox(puzzleIdx + 1);
      }
    }
  }

  function onRender(dt, elapsed) {
    backdrop.draw(ctx);

    const parLeft = Math.max(0, Math.ceil(PAR_SEC - boxTimer));
    drawHeaderBar(ctx, `Bento #${boxesPacked + 1}`, `${score}`, {
      titleW: 108,
      centerText: parLeft > 0 && wrapAnim < 0 ? `Speed ${parLeft}s` : `Buddies ${buddySparkles}`,
      centerX: 128,
      centerW: 94,
      centerBg: parLeft > 0 && wrapAnim < 0 ? '#FFF2D6' : ROSE_LT,
      rightW: 94,
    });

    // Silhouette Hint overlay inside box
    if (activeHint) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 7);
      ctx.save();
      for (let i = 0; i < activeHint.cells.length; i++) {
        const [dx, dy] = activeHint.cells[i];
        const hx = BOX_X + (activeHint.c + dx) * CELL;
        const hy = BOX_Y + (activeHint.r + dy) * CELL;
        rRect(ctx, hx + 2.5, hy + 2.5, CELL - 5, CELL - 5, 9);
        ctx.fillStyle = `rgba(255, 224, 108, ${0.28 + pulse * 0.22})`;
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#E08F1E';
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Placed pieces
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (!p.placed) continue;
      drawPieceCells(p, BOX_X + p.placed.c * CELL, BOX_Y + p.placed.r * CELL, CELL, 1);
    }

    // Cute dotted pink heart links between placed buddies!
    if (activeBuddyLinks.length > 0 && wrapAnim < 0) {
      const beat = 1 + Math.sin(elapsed * 6) * 0.1;
      ctx.save();
      for (let i = 0; i < activeBuddyLinks.length; i++) {
        const ln = activeBuddyLinks[i];
        ctx.beginPath();
        ctx.moveTo(ln.x1, ln.y1);
        ctx.lineTo(ln.x2, ln.y2);
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = CREAM_PURE;
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#E66A86';
        ctx.stroke();
        ctx.setLineDash([]);

        const mx = (ln.x1 + ln.x2) / 2;
        const my = (ln.y1 + ln.y2) / 2;
        ctx.save();
        ctx.translate(mx, my);
        ctx.scale(beat, beat);
        drawHeartPath(ctx, 0, 0, 6.2);
        ctx.fillStyle = '#FF9EB3';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Ghost preview
    if (drag && drag.moved && drag.snap && pieces[drag.idx]) {
      drawPieceCells(
        pieces[drag.idx],
        BOX_X + drag.snap.c * CELL,
        BOX_Y + drag.snap.r * CELL,
        CELL,
        0.46
      );
    }

    // Satin ribbon bow-tie wrap animation
    if (wrapAnim >= 0) {
      const prog = clamp(wrapAnim / 0.65, 0, 1);
      const ease = easeOutCubic(prog);
      const cx = BOX_X + BOX_W / 2;
      const cy = BOX_Y + BOX_H / 2;
      ctx.save();
      ctx.fillStyle = '#F28DA1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      const rw = (BOX_W + 24) * ease;
      rRect(ctx, cx - rw / 2, cy - 11, rw, 22, 4);
      ctx.fill();
      ctx.stroke();
      const rh = (BOX_H + 18) * ease;
      rRect(ctx, cx - 11, cy - rh / 2, 22, rh, 4);
      ctx.fill();
      ctx.stroke();
      if (wrapAnim > 0.32) {
        const bs = easeOutBack(clamp((wrapAnim - 0.32) / 0.35, 0, 1));
        ctx.translate(cx, cy);
        ctx.scale(bs, bs);
        ctx.beginPath();
        ctx.ellipse(-20, -4, 20, 13, -0.35, 0, Math.PI * 2);
        ctx.ellipse(20, -4, 20, 13, 0.35, 0, Math.PI * 2);
        ctx.fillStyle = '#F7A8B8';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#E8708A';
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Action & Buddy strip (Hint button | Tap to spin cue | Serve button)
    drawPillButton(ctx, HINT_BTN, hintCharges > 0 ? `Hint (${hintCharges})` : 'No Hint', {
      bg: '#FFE899',
      disabled: hintCharges <= 0,
      fontSize: 10,
      lw: 1.8,
    });

    inkCard(ctx, 96, 246, 148, 23, 11.5, '#FFF5DC', { lw: 1.6, shadowX: 1, shadowY: 1.5 });
    ctx.font = `700 9.6px ${FONT_STACK}`;
    ctx.fillStyle = INK_SOFT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Tap food to spin 90 deg', 170, 258);

    drawPillButton(ctx, SERVE_BTN, 'Serve', {
      bg: boxesPacked >= 1 || score > 0 ? ROSE_LT : '#E7DDD0',
      disabled: boxesPacked < 1 && score <= 0,
      fontSize: 10.2,
      lw: 1.8,
    });

    // Symmetric tray slots
    for (let i = 0; i < pieces.length; i++) {
      const slot = TRAY_SLOTS[i];
      rRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.fillStyle = '#F3E7D4';
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = 'rgba(59, 40, 32, 0.22)';
      ctx.stroke();

      const p = pieces[i];
      if (p.placed || (drag && drag.idx === i)) continue;
      const dims = cellsDims(p.cells);
      const cs = Math.min(
        18,
        Math.floor((slot.w - 12) / dims.w),
        Math.floor((slot.h - 10) / dims.h)
      );
      const ox = slot.x + (slot.w - dims.w * cs) / 2;
      const oy = slot.y + (slot.h - dims.h * cs) / 2;
      drawPieceCells(p, ox, oy, cs, 1);
    }

    // Dragged piece with crisp solid comic offset shadow
    if (drag && pieces[drag.idx]) {
      const p = pieces[drag.idx];
      const dims = cellsDims(p.cells);
      const ly = drag.moved ? drag.curY - LIFT_Y : drag.curY;
      const ox = drag.curX - (dims.w * CELL) / 2;
      const oy = ly - (dims.h * CELL) / 2;
      ctx.save();
      ctx.fillStyle = INK;
      for (let i = 0; i < p.cells.length; i++) {
        const [dx, dy] = p.cells[i];
        rRect(ctx, ox + dx * CELL + 4.5, oy + dy * CELL + 5.5, CELL - 4, CELL - 4, 10);
        ctx.fill();
      }
      drawPieceCells(p, ox, oy, CELL, 0.97);
      ctx.restore();
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'bento_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed);
    } else if (packet.type === 'bento_place' && pieces[packet.idx]) {
      // Lock locally dragged piece against remote overwrite!
      if (drag && drag.idx === packet.idx) return;
      const p = pieces[packet.idx];
      if (Number(packet.r) < 0) {
        p.placed = null;
        recomputeActiveBuddies();
        return;
      }
      let cur = p.baseCells;
      const rot = (((Number(packet.rot) || 0) % 4) + 4) % 4;
      for (let s = 0; s < rot; s++) cur = rotateCells90(cur);
      p.rot = rot;
      p.cells = cur;
      p.centerIdx = findCentroidCellIndex(cur);
      const r = Number(packet.r);
      const c = Number(packet.c);
      if (canPlaceBento(p, r, c)) {
        p.placed = { r, c };
        harmonyCount += 1;
        awardUniquePlacementAndBuddies(p, p.placed, true);
        checkBoxComplete();
      }
    } else if (packet.type === 'bento_wrap') {
      if (wrapAnim < 0) {
        for (let i = 0; i < pieces.length; i++) {
          const p = pieces[i];
          p.rot = 0;
          p.cells = p.baseCells;
          p.centerIdx = findCentroidCellIndex(p.baseCells);
          p.placed = { r: p.solvedR, c: p.solvedC };
        }
        recomputeActiveBuddies();
        triggerBoxWrap(true);
      }
    }
  }

  loadBox(puzzleIdx);
  host.status('Pack foods! Link best buddies for pink hearts!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: finishGame,
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

// ============================================================================
// GAME 4: KAYA TOAST FLIP & BUTTER (3 Order Types + 3-Zone Knife Smear Trail)
// ============================================================================

const KAYA_TOAST_THRESHOLDS = [220, 460, 780];

const KAYA_ORDER_TYPES = [
  { id: 'classic', label: 'Classic Kaya', spreadColor: '#8BC46C', rimColor: '#4F7E36', passes: 1, bonus: 0 },
  { id: 'butter', label: 'Extra Butter', spreadColor: '#FFD95A', rimColor: '#C2891E', passes: 1, bonus: 10 },
  { id: 'double', label: 'Double Jam', spreadColor: '#76B85E', rimColor: '#3E6C2A', passes: 2, bonus: 22 },
];

export function startKayaToastGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const { ctx, toLogical, useBackdrop, capturePointer, releasePointer } = canvasKit;
  const host = createHostBridge('kayaToast', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];
  const partnerCursor = createPartnerCursor(170, 200);

  const SLOTS = [
    { cx: 74, cy: 130, w: 72, h: 88 },
    { cx: 170, cy: 130, w: 72, h: 88 },
    { cx: 266, cy: 130, w: 72, h: 88 },
  ];
  const PLATE = { cx: 170, cy: 280, rx: 94, ry: 50 };
  const FINISH_BTN = { x: 222, y: 354, w: 104, h: 32 };
  const GOAL_ORDERS = 10;

  const backdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#FFF7EA', '#FBE7CE', '#ECCDA8', 27);
    inkCard(bctx, 16, 56, 308, 140, 22, '#514039', { lw: 2.5, shadowX: 2, shadowY: 4 });
    inkCard(bctx, 24, 64, 292, 124, 16, '#624E46', { lw: 1.6, shadowY: 0 });

    bctx.strokeStyle = 'rgba(255, 232, 198, 0.09)';
    bctx.lineWidth = 3;
    for (let x = 38; x < 304; x += 22) {
      bctx.beginPath();
      bctx.moveTo(x, 72);
      bctx.lineTo(x, 180);
      bctx.stroke();
    }

    inkCard(bctx, 10, 210, 320, 134, 18, '#E6C29A', { lw: 2.2, shadowX: 2, shadowY: 3 });
    bctx.beginPath();
    bctx.ellipse(PLATE.cx + 2, PLATE.cy + 4, PLATE.rx, PLATE.ry, 0, 0, Math.PI * 2);
    bctx.fillStyle = INK;
    bctx.fill();
    bctx.beginPath();
    bctx.ellipse(PLATE.cx, PLATE.cy, PLATE.rx, PLATE.ry, 0, 0, Math.PI * 2);
    bctx.fillStyle = CREAM_PURE;
    bctx.fill();
    bctx.lineWidth = 2.4;
    bctx.strokeStyle = INK;
    bctx.stroke();
    bctx.beginPath();
    bctx.ellipse(PLATE.cx, PLATE.cy, PLATE.rx - 14, PLATE.ry - 11, 0, 0, Math.PI * 2);
    bctx.strokeStyle = '#9BC294';
    bctx.lineWidth = 2;
    bctx.stroke();
  });

  const toasts = SLOTS.map((_, i) => ({
    cook: i * 0.22,
    speed: 0.145 + rng() * 0.05,
    respawn: 0,
    burnHold: 0,
    sizzledGolden: false,
    steamPhase: rng() * Math.PI * 2,
  }));

  function pickOrder(orderIndex) {
    if (orderIndex === 0) return KAYA_ORDER_TYPES[0];
    const roll = rng();
    if (roll < 0.44) return KAYA_ORDER_TYPES[0];
    if (roll < 0.74) return KAYA_ORDER_TYPES[1];
    return KAYA_ORDER_TYPES[2];
  }

  let currentOrder = pickOrder(0);
  let flying = null;
  let plated = null;
  let swipe = null;
  const knifeTrail = [];
  let knifePos = null;

  let timeLeft = 60;
  let ordersServed = 0;
  let perfectFlips = 0;
  let streak = 0;
  let bestCombo = 0;
  let harmonyCount = 0;
  let score = 0;
  let timeBonusAwarded = false;
  let hadFever = false;
  let finished = false;
  let endDelayTimer = -1;
  let partnerHelped = false;

  function toastColor(cook) {
    if (cook < 0.34) return { fill: '#FFF4DA', crust: '#E3B67A' };
    if (cook < 0.54) return { fill: '#F6D4A0', crust: '#CA8E4C' };
    if (cook <= 0.8) return { fill: '#E39A44', crust: '#A86224' };
    return { fill: '#7B4729', crust: '#472512' };
  }

  function flipQuality(cook) {
    if (cook >= 0.54 && cook <= 0.8) return 'perfect';
    if (cook >= 0.34 && cook < 0.54) return 'blush';
    if (cook > 0.8) return 'crisp';
    return 'pale';
  }

  function spawnCharSmoke(x, y) {
    pool.spawnBurst(x, y, 12, ['#6E5D53', '#9E8F85', '#DDD3CA'], {
      speed: 52,
      gravity: -45,
      size: 4.8,
      life: 0.65,
      shape: 'dot',
    });
  }

  function drawBreadSlice(cx, cy, w, h, cook, rot = 0, scale = 1, butterAmt = 0, orderType = currentOrder, landBounce = 0) {
    const col = toastColor(cook);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const sx = scale * (1 + landBounce * 0.14);
    const sy = scale * (1 - landBounce * 0.11);
    ctx.scale(sx, sy);

    rRect(ctx, -w / 2, -h / 2, w, h, 14);
    ctx.fillStyle = col.crust;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    rRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 10);
    ctx.fillStyle = col.fill;
    ctx.fill();

    if (cook >= 0.45) {
      ctx.strokeStyle = cook > 0.8 ? 'rgba(45, 22, 10, 0.45)' : 'rgba(168, 98, 36, 0.26)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, -h * 0.18);
      ctx.lineTo(w * 0.24, h * 0.18);
      ctx.moveTo(w * 0.24, -h * 0.18);
      ctx.lineTo(-w * 0.24, h * 0.18);
      ctx.stroke();
    }

    if (butterAmt > 0.02) {
      const kw = (w - 22) * clamp(butterAmt, 0, 1);
      rRect(ctx, -w / 2 + 11, -18, kw, 36, 12);
      ctx.fillStyle = orderType.spreadColor;
      ctx.fill();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = orderType.rimColor;
      ctx.stroke();
      if (orderType.id === 'double' && butterAmt > 0.5) {
        const kw2 = (w - 30) * clamp((butterAmt - 0.5) * 2, 0, 1);
        rRect(ctx, -w / 2 + 15, -10, kw2, 20, 8);
        ctx.fillStyle = '#B7E493';
        ctx.fill();
      }
      if (kw > 18) {
        rRect(ctx, -w / 2 + 16, -12, kw - 12, 6.5, 4);
        ctx.fillStyle = 'rgba(255, 255, 240, 0.54)';
        ctx.fill();
      }
      if (butterAmt >= 0.92) {
        if (orderType.id === 'butter') {
          rRect(ctx, -23, -13, 22, 24, 5);
          ctx.fillStyle = '#FFE878';
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = INK;
          ctx.stroke();
          rRect(ctx, 1, -11, 22, 24, 5);
          ctx.fillStyle = '#FFDF5D';
          ctx.fill();
          ctx.stroke();
        } else {
          rRect(ctx, -15, -13, 30, 25, 6);
          ctx.fillStyle = '#FFE478';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, KAYA_TOAST_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(
            Math.round(14 + ordersServed * 3.5 + perfectFlips * 2.5 + score / 42 + stars * 4),
            8,
            70
          )
        : 0;
    const feverBonusCoins =
      score > 0
        ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + Math.floor(perfectFlips / 2)), 6, 18)
        : 0;
    const berries =
      score > 0 ? clamp(1 + Math.floor(perfectFlips / 3) + (stars >= 2 ? 1 : 0), 1, 4) : 0;
    const oak = score > 0 ? clamp(1 + Math.floor(ordersServed / 3), 1, 4) : 0;
    const yarn = score > 0 ? (bestCombo >= 4 ? 2 : 1) : 0;

    host.complete(
      buildCanonicalReward({
        title: ordersServed >= GOAL_ORDERS ? 'Hawker Toast Master!' : 'Warm Kaya Shift!',
        summary: `${ordersServed} orders | ${perfectFlips} golden flips`,
        score,
        thresholds: KAYA_TOAST_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: { toastServed: ordersServed, perfectFlips },
      })
    );
  }

  function completeButterServe() {
    if (!plated || plated.butterDone) return;
    plated.butterDone = true;
    plated.butterProg = 1;
    plated.serveAnim = 0;
    knifePos = null;
    ordersServed += 1;

    const goodFlip = plated.quality === 'perfect' || plated.quality === 'blush';
    if (goodFlip) {
      streak += 1;
      if (streak > bestCombo) bestCombo = streak;
      host.sound('comboStep', streak);
    } else {
      streak = 0;
    }

    const base =
      plated.quality === 'perfect'
        ? 38 + plated.order.bonus
        : plated.quality === 'blush'
          ? 24 + Math.round(plated.order.bonus * 0.5)
          : 12;
    const coopBonus = partnerHelped ? 15 : 0;
    if (partnerHelped && host.enabled) harmonyCount += 1;
    partnerHelped = false;

    const pts = Math.round((base + streak * 5 + coopBonus) * getFeverMultiplier(fever));
    score += pts;

    if (goodFlip) {
      const trig = addFeverCharge(fever, plated.quality === 'perfect' ? 28 : 16);
      if (trig) {
        hadFever = true;
        host.fever(true, fever.charge);
        host.sound('feverStart');
        spawnPopup(popups, LOGICAL_W / 2, 196, `GOLDEN HOUR x${getFeverMultiplier(fever)}!`, INK, {
          bg: '#FFE885',
          fontSize: 12,
        });
      }
    }

    triggerHitstop(juice, plated.quality === 'perfect' ? 32 : 18);
    playCozyHaptic('pop');
    host.sound('syrup');
    pool.spawnBurst(
      PLATE.cx,
      PLATE.cy,
      14,
      [plated.order.spreadColor, '#FFE885', CREAM_PURE],
      { speed: 78, size: 3.4 }
    );
    spawnPopup(
      popups,
      PLATE.cx,
      PLATE.cy - 46,
      coopBonus > 0 ? `+${pts} Team ${plated.order.label}!` : `+${pts} ${plated.order.label}!`,
      INK,
      { bg: '#E3F5CE' }
    );

    // +12 pts/sec early-clear speed bonus!
    if (ordersServed >= GOAL_ORDERS && !timeBonusAwarded) {
      timeBonusAwarded = true;
      const speedBonus = Math.round(Math.max(0, timeLeft) * 12);
      if (speedBonus > 0) {
        score += speedBonus;
        spawnPopup(popups, LOGICAL_W / 2, 134, `EARLY CLEAR +${speedBonus}!`, INK, {
          bg: '#FFE26E',
          fontSize: 12.5,
        });
      }
      endDelayTimer = 0.65;
    } else {
      currentOrder = pickOrder(ordersServed);
    }

    host.progress({
      score,
      ordersServed,
      streak,
      canCollectEarly: ordersServed >= 1 && score > 0,
    });
    host.send({ type: 'kaya_butter', orders: ordersServed });
  }

  function zoneBitForX(px) {
    const dx = px - PLATE.cx;
    if (dx < -15 && dx >= -64) return 1;
    if (dx >= -15 && dx <= 15) return 2;
    if (dx > 15 && dx <= 64) return 4;
    return 0;
  }

  function countBits3(m) {
    return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  }

  function handlePointerDown(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    if (pointInRect(pt.x, pt.y, FINISH_BTN)) {
      if (ordersServed >= 1 && score > 0) {
        finishGame();
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, FINISH_BTN.x + FINISH_BTN.w / 2, FINISH_BTN.y - 10, 'Serve 1 toast first!', TERRACOTTA, {
          bg: CREAM_PURE,
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    // Beat 2: 3-zone directional knife smear across plated toast
    if (plated && !plated.butterDone && pt.y >= 205 && pt.y <= 346) {
      const bit = zoneBitForX(pt.x);
      swipe = {
        pointerId: e.pointerId,
        anchorX: pt.x,
        lastX: pt.x,
        minX: pt.x,
        maxX: pt.x,
        zoneMask: bit,
      };
      knifePos = { x: pt.x, y: pt.y };
      knifeTrail.push({ x: pt.x, y: clamp(pt.y, PLATE.cy - 26, PLATE.cy + 18), age: 0 });
      runtime.ensureLoop();
      return;
    }

    // Beat 1: tap a toast slice on the griddle to flip to plate
    if (pt.y >= 56 && pt.y <= 198) {
      for (let i = 0; i < 3; i++) {
        const s = SLOTS[i];
        if (Math.abs(pt.x - s.cx) <= s.w * 0.56 && Math.abs(pt.y - s.cy) <= s.h * 0.56) {
          const t = toasts[i];
          if (t.respawn > 0) return;
          if (plated || flying) {
            spawnPopup(popups, PLATE.cx, PLATE.cy - 48, 'Spread toast on plate first!', TERRACOTTA, {
              bg: CREAM_PURE,
              fontSize: 10.5,
            });
            return;
          }
          const q = flipQuality(t.cook);
          if (q === 'perfect') {
            perfectFlips += 1;
            host.sound('perfectHit');
            pool.spawnBurst(s.cx, s.cy, 10, [BUTTER_LT, '#FFD452', CREAM_PURE], { speed: 65 });
            spawnPopup(popups, s.cx, Math.max(76, s.cy - 40), 'GOLDEN FLIP!', INK, { bg: BUTTER_LT });
          } else if (q === 'blush') {
            host.sound('woodClick');
            spawnPopup(popups, s.cx, Math.max(76, s.cy - 40), 'Warm Toast!', INK, {
              bg: CREAM_PURE,
              fontSize: 10.5,
            });
          } else if (q === 'crisp') {
            streak = 0;
            host.sound('missBuzz');
            triggerShake(juice, 3.5, 0.16);
            spawnCharSmoke(s.cx, s.cy);
            spawnPopup(popups, s.cx, Math.max(76, s.cy - 40), 'BURNT! Streak 0', CREAM_PURE, {
              bg: '#5B3926',
              fontSize: 10.5,
            });
          } else {
            streak = 0;
            host.sound('missBuzz');
            spawnPopup(popups, s.cx, Math.max(76, s.cy - 40), 'PALE! Streak 0', TERRACOTTA, {
              bg: CREAM_PURE,
              fontSize: 10.5,
            });
          }

          flying = { fromIdx: i, t: 0, quality: q, cook: t.cook, order: currentOrder };
          t.respawn = 1.05;
          t.cook = 0;
          t.burnHold = 0;
          t.sizzledGolden = false;
          t.speed = 0.145 + rng() * 0.06;
          playCozyHaptic(q === 'perfect' ? 'pop' : 'soft');
          host.send({ type: 'kaya_flip', idx: i, quality: q });
          runtime.ensureLoop();
          return;
        }
      }
    }
  }

  function handlePointerMove(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('kaya_cursor', pt.x, pt.y, Boolean(swipe));
    if (!swipe || !plated || plated.butterDone) return;
    if (e.pointerId !== undefined && swipe.pointerId !== e.pointerId) return;

    knifePos = { x: pt.x, y: pt.y };
    if (Math.abs(pt.x - swipe.lastX) >= 4) {
      knifeTrail.push({
        x: clamp(pt.x, PLATE.cx - 48, PLATE.cx + 48),
        y: clamp(pt.y, PLATE.cy - 24, PLATE.cy + 14),
        age: 0,
      });
      if (knifeTrail.length > 26) knifeTrail.shift();
    }

    swipe.lastX = pt.x;
    if (pt.x < swipe.minX) swipe.minX = pt.x;
    if (pt.x > swipe.maxX) swipe.maxX = pt.x;
    swipe.zoneMask |= zoneBitForX(pt.x);

    const zonesHit = countBits3(swipe.zoneMask);
    const directionalSpan = swipe.maxX - swipe.minX;
    const passProgress = clamp((zonesHit / 3) * 0.62 + clamp(directionalSpan / 68, 0, 1) * 0.38, 0, 1);

    const totalPasses = plated.order.passes || 1;
    if (totalPasses === 1) {
      plated.butterProg = Math.max(plated.butterProg, passProgress);
      if (zonesHit === 3 && directionalSpan >= 60) {
        swipe = null;
        completeButterServe();
      }
    } else {
      // Double Jam: 2 directional passes across all 3 zones!
      const baseHalf = plated.passesDone * 0.5;
      plated.butterProg = Math.max(plated.butterProg, baseHalf + passProgress * 0.5);
      if (zonesHit === 3 && directionalSpan >= 58) {
        plated.passesDone += 1;
        if (plated.passesDone >= 2) {
          swipe = null;
          completeButterServe();
        } else {
          // Reset swipe window for the return pass!
          swipe.minX = pt.x;
          swipe.maxX = pt.x;
          swipe.zoneMask = zoneBitForX(pt.x);
          host.sound('syrup');
          playCozyHaptic('soft');
          spawnPopup(popups, PLATE.cx, PLATE.cy - 44, '1/2 Swipe back!', INK, {
            bg: '#E3F5CE',
            fontSize: 10.5,
          });
        }
      }
    }
  }

  function handlePointerUp(e) {
    releasePointer(e);
    if (!swipe) return;
    if (e.pointerId !== undefined && swipe.pointerId !== e.pointerId) return;
    swipe = null;
    knifePos = null;
    host.sendCursor('kaya_cursor', PLATE.cx, PLATE.cy, false);
  }

  function onStep(dt) {
    for (let i = knifeTrail.length - 1; i >= 0; i--) {
      knifeTrail[i].age += dt;
      if (knifeTrail[i].age >= 0.36) knifeTrail.splice(i, 1);
    }

    if (endDelayTimer < 0) {
      timeLeft = Math.max(0, timeLeft - dt);
      if (timeLeft <= 0) {
        finishGame();
        return;
      }
    } else {
      endDelayTimer -= dt;
      if (endDelayTimer <= 0) {
        finishGame();
        return;
      }
    }

    for (let i = 0; i < 3; i++) {
      const t = toasts[i];
      const s = SLOTS[i];
      if (t.respawn > 0) {
        t.respawn = Math.max(0, t.respawn - dt);
      } else {
        t.cook = Math.min(1, t.cook + t.speed * dt);
        if (t.cook >= 0.54 && !t.sizzledGolden) {
          t.sizzledGolden = true;
          host.sound('sizzle');
          pool.spawnBurst(s.cx, s.cy, 6, ['#FFE482', BUTTER_LT, CREAM_PURE], {
            speed: 42,
            size: 2.6,
            life: 0.4,
          });
        }
        if (t.cook >= 1) {
          t.burnHold += dt;
          if (t.burnHold >= 0.65) {
            // Auto-burn on neglected overcooked slice!
            streak = 0;
            t.cook = 0;
            t.burnHold = 0;
            t.sizzledGolden = false;
            t.respawn = 1.1;
            host.sound('missBuzz');
            triggerShake(juice, 3.5, 0.16);
            spawnCharSmoke(s.cx, s.cy);
            spawnPopup(popups, s.cx, Math.max(76, s.cy - 36), 'CHARRED! Streak 0', CREAM_PURE, {
              bg: '#5B3926',
              fontSize: 10.2,
            });
          }
        }
      }
    }

    if (flying) {
      flying.t += dt;
      if (flying.t >= 0.3) {
        plated = {
          quality: flying.quality,
          cook: flying.cook,
          order: flying.order,
          butterProg: 0,
          passesDone: 0,
          butterDone: false,
          landBounce: 1,
          serveAnim: 0,
        };
        knifeTrail.length = 0;
        flying = null;
      }
    }

    if (plated) {
      if (plated.landBounce > 0) {
        plated.landBounce = Math.max(0, plated.landBounce - dt * 5.5);
      }
      if (plated.butterDone) {
        plated.serveAnim += dt;
        if (plated.serveAnim >= 0.36) {
          plated = null;
          knifeTrail.length = 0;
        }
      }
    }
  }

  function onRender(dt, elapsed) {
    backdrop.draw(ctx);

    drawHeaderBar(ctx, 'Kaya Toast', `${score}`, {
      titleW: 110,
      centerText: `${ordersServed}/${GOAL_ORDERS} | ${Math.ceil(timeLeft)}s`,
      centerX: 128,
      centerW: 104,
      centerBg: timeLeft <= 10 ? ROSE_LT : '#FFF2D6',
      rightW: 84,
    });

    for (let i = 0; i < 3; i++) {
      const s = SLOTS[i];
      const t = toasts[i];
      if (t.respawn > 0) {
        rRect(ctx, s.cx - 32, s.cy - 38, 64, 76, 12);
        ctx.strokeStyle = 'rgba(255, 240, 220, 0.22)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }

      const q = flipQuality(t.cook);
      if (q === 'perfect') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 8);
        rRect(
          ctx,
          s.cx - 40 - pulse * 2,
          s.cy - 48 - pulse * 2,
          80 + pulse * 4,
          96 + pulse * 4,
          18
        );
        ctx.strokeStyle = `rgba(255, 214, 78, ${0.72 + pulse * 0.28})`;
        ctx.lineWidth = 3.4;
        ctx.stroke();
      } else if (q === 'crisp') {
        const warn = 0.5 + 0.5 * Math.sin(elapsed * 14);
        rRect(ctx, s.cx - 40, s.cy - 48, 80, 96, 18);
        ctx.strokeStyle = `rgba(235, 96, 68, ${0.55 + warn * 0.4})`;
        ctx.lineWidth = 2.8;
        ctx.stroke();
      }

      drawBreadSlice(s.cx, s.cy, s.w, s.h, t.cook, 0, 1, 0, currentOrder, 0);

      // Doneness bar
      const bx = s.cx - 30;
      const by = s.cy + 48;
      rRect(ctx, bx, by, 60, 6, 3);
      ctx.fillStyle = '#3B2C26';
      ctx.fill();
      rRect(ctx, bx + 32, by, 16, 6, 2);
      ctx.fillStyle = 'rgba(255, 216, 92, 0.55)';
      ctx.fill();
      const fillW = Math.max(4, clamp(t.cook, 0, 1) * 60);
      rRect(ctx, bx, by, fillW, 6, 3);
      ctx.fillStyle = q === 'perfect' ? '#FFD452' : q === 'crisp' ? '#D65A38' : '#FFF1C8';
      ctx.fill();

      // Steam / char smoke curls
      ctx.save();
      ctx.strokeStyle =
        q === 'crisp' ? 'rgba(92, 72, 62, 0.72)' : 'rgba(255, 250, 240, 0.48)';
      ctx.lineWidth = q === 'crisp' ? 2.6 : 2;
      ctx.lineCap = 'round';
      const sy = s.cy - 32 - ((elapsed * (q === 'crisp' ? 32 : 20) + t.steamPhase * 6) % 24);
      ctx.beginPath();
      ctx.moveTo(s.cx - 10, sy + 12);
      ctx.quadraticCurveTo(s.cx - 4, sy + 6, s.cx - 10, sy);
      ctx.moveTo(s.cx + 12, sy + 15);
      ctx.quadraticCurveTo(s.cx + 18, sy + 9, s.cx + 12, sy + 3);
      ctx.stroke();
      ctx.restore();

      if (q === 'perfect' || q === 'crisp') {
        ctx.font = `700 9.8px ${FONT_STACK}`;
        ctx.fillStyle = q === 'perfect' ? '#FFE482' : '#FFB4A2';
        ctx.textAlign = 'center';
        ctx.fillText(q === 'perfect' ? 'FLIP!' : 'HOT!', s.cx, s.cy - 52);
      }
    }

    // Active Order Ticket Badge at top of counter
    const activeOrd = plated ? plated.order : currentOrder;
    const ordBg =
      activeOrd.id === 'butter' ? '#FFE899' : activeOrd.id === 'double' ? '#D5F0BE' : CREAM_PURE;
    inkCard(ctx, 102, 203, 136, 22, 11, ordBg, { lw: 1.8, shadowX: 1, shadowY: 2 });
    ctx.font = `700 10.2px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Order: ${activeOrd.label}`, 170, 214.5);

    if (plated) {
      const offX = plated.butterDone ? easeOutCubic(clamp(plated.serveAnim / 0.34, 0, 1)) * 220 : 0;
      drawBreadSlice(
        PLATE.cx + offX,
        PLATE.cy - 6,
        106,
        76,
        plated.cook,
        0,
        1,
        plated.butterProg,
        plated.order,
        plated.landBounce || 0
      );

      // Glossy knife smear ribbon following the pointer
      if (!plated.butterDone && knifeTrail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(knifeTrail[0].x, knifeTrail[0].y);
        for (let i = 1; i < knifeTrail.length; i++) {
          ctx.lineTo(knifeTrail[i].x, knifeTrail[i].y);
        }
        ctx.lineWidth = 10;
        ctx.strokeStyle = plated.order.spreadColor;
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255, 255, 240, 0.65)';
        ctx.stroke();
        ctx.restore();
      }

      // Wooden butter knife cursor while swiping
      if (!plated.butterDone && knifePos) {
        ctx.save();
        ctx.translate(knifePos.x, knifePos.y);
        ctx.rotate(-0.45);
        rRect(ctx, -4, -24, 9, 26, 4.5);
        ctx.fillStyle = '#E8EEF2';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = INK;
        ctx.stroke();
        rRect(ctx, -4.5, 0, 10, 18, 4.5);
        ctx.fillStyle = '#C98A55';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Non-overlapping swipe arrow (cy + 37) and comic label pill (cy + 53)
      if (!plated.butterDone) {
        const dir = plated.order.passes === 2 && plated.passesDone === 1 ? -1 : 1;
        const ax = Math.sin(elapsed * 5.5) * 14 * dir;
        ctx.save();
        ctx.strokeStyle = plated.order.rimColor;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(PLATE.cx - 34 * dir + ax * 0.35, PLATE.cy + 36);
        ctx.lineTo(PLATE.cx + 34 * dir + ax * 0.35, PLATE.cy + 36);
        ctx.lineTo(PLATE.cx + 26 * dir + ax * 0.35, PLATE.cy + 31);
        ctx.stroke();

        const promptLabel =
          plated.order.passes === 2
            ? plated.passesDone === 0
              ? 'DOUBLE JAM: SWIPE 1/2!'
              : 'SWIPE BACK 2/2!'
            : plated.order.id === 'butter'
              ? 'SWIPE EXTRA BUTTER!'
              : 'SWIPE KAYA!';
        inkCard(ctx, PLATE.cx - 72, PLATE.cy + 43, 144, 19, 9.5, CREAM_PURE, {
          lw: 1.6,
          shadowX: 1,
          shadowY: 1.5,
        });
        ctx.font = `700 9.6px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(promptLabel, PLATE.cx, PLATE.cy + 53);
        ctx.restore();
      }
    } else if (!flying) {
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = INK_SOFT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Tap golden sizzling toast to plate', PLATE.cx, PLATE.cy + 2);
    }

    if (flying) {
      const s = SLOTS[flying.fromIdx];
      const u = clamp(flying.t / 0.3, 0, 1);
      const fx = lerp(s.cx, PLATE.cx, u);
      const fy = lerp(s.cy, PLATE.cy - 6, u) - Math.sin(u * Math.PI) * 56;
      drawBreadSlice(
        fx,
        fy,
        lerp(s.w, 106, u),
        lerp(s.h, 76, u),
        flying.cook,
        u * Math.PI * 2,
        1 + Math.sin(u * Math.PI) * 0.14,
        0,
        flying.order,
        0
      );
    }

    inkCard(ctx, 14, 354, 198, 32, 16, CREAM, { lw: 2, shadowX: 1.5, shadowY: 2.2 });
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      streak > 1 ? `Streak x${streak} Sizzling!` : 'Pale or Burnt resets streak',
      113,
      370.5
    );
    drawPillButton(ctx, FINISH_BTN, 'Finish Shift', {
      bg: ordersServed >= 1 && score > 0 ? BUTTER_LT : '#E7DDD0',
      disabled: ordersServed < 1 || score <= 0,
      fontSize: 10.5,
    });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'kaya_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed);
    } else if (packet.type === 'kaya_flip' || packet.type === 'kaya_butter') {
      partnerHelped = true;
    }
  }

  host.status('Flip at golden sizzle, then swipe across toast!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: finishGame,
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

// ============================================================================
// GAME 5: MATCHA POUR & SWIRL (5-Cup Barista Set + Hand-Inked Foam Art)
// ============================================================================

const MATCHA_POUR_THRESHOLDS = [200, 380, 540];

const LATTE_DESIGNS = [
  { id: 'heart', name: 'Cozy Heart', short: 'H' },
  { id: 'tulip', name: 'Barista Tulip', short: 'T' },
  { id: 'leaf', name: 'Fern Leaf', short: 'L' },
  { id: 'star', name: 'Sleepy Star', short: 'S' },
  { id: 'cat', name: 'Cafe Kitty', short: 'K' },
];

// Continuous, smooth 1-thumb ordered stroke checkpoints (zero disconnected jumps!)
function getOrderedStencilPoints(id, cx, cy, r) {
  const pts = [];
  if (id === 'heart') {
    for (let i = 0; i <= 18; i++) {
      const t = (Math.PI * 2 * i) / 18;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: cx + hx * (r * 0.032), y: cy + hy * (r * 0.032) - 2 });
    }
  } else if (id === 'tulip') {
    // Continuous serpentine S-pour through 3 tulip tiers + central pull-through stem!
    for (let tier = 0; tier < 3; tier++) {
      const ty = cy + 28 - tier * 23;
      const w = 34 - tier * 6;
      const leftToRight = tier % 2 === 0;
      for (let i = 0; i <= 5; i++) {
        const u = i / 5;
        const dirU = leftToRight ? u : 1 - u;
        pts.push({ x: cx - w + dirU * w * 2, y: ty + Math.sin(u * Math.PI) * 11 });
      }
    }
    pts.push({ x: cx, y: cy - 34 }, { x: cx, y: cy - 2 }, { x: cx, y: cy + 32 });
  } else if (id === 'leaf') {
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const y = cy + 44 - u * 88;
      const sway = Math.sin(u * Math.PI * 5) * (28 * Math.sin(u * Math.PI));
      pts.push({ x: cx + sway, y });
    }
  } else if (id === 'star') {
    const verts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 5;
      const rad = i % 2 === 0 ? r * 0.56 : r * 0.27;
      verts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
    }
    for (let i = 0; i < 10; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % 10];
      pts.push({ x: a.x, y: a.y });
      pts.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  } else {
    // Continuous cat silhouette loop: left cheek -> chin -> right cheek -> right ear -> forehead -> left ear!
    const angles = [2.65, 2.2, 1.75, 1.35, 0.95, 0.5, 0.05, -0.35];
    for (let i = 0; i < angles.length; i++) {
      pts.push({ x: cx + Math.cos(angles[i]) * 35, y: cy + 10 + Math.sin(angles[i]) * 28 });
    }
    pts.push(
      { x: cx + 28, y: cy - 34 },
      { x: cx + 11, y: cy - 17 },
      { x: cx, y: cy - 19 },
      { x: cx - 11, y: cy - 17 },
      { x: cx - 28, y: cy - 34 },
      { x: cx - 32, y: cy - 6 }
    );
  }
  return pts;
}

function drawFinishedLatteFoamArt(ctx, id, cx, cy, revealProg) {
  const s = easeOutBack(clamp(revealProg, 0, 1));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (id === 'heart') {
    // Outer soft cream glow
    drawHeartPath(ctx, 0, -2, 46);
    ctx.fillStyle = '#EBF5E0';
    ctx.fill();
    drawHeartPath(ctx, 0, -4, 41);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    // Inner Rosetta crema ribs & central pull-through
    ctx.strokeStyle = '#75AB68';
    ctx.lineWidth = 2;
    for (let k = 1; k <= 3; k++) {
      const hs = 41 - k * 9.5;
      drawHeartPath(ctx, 0, -4 + k * 1.5, hs);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 38);
    ctx.strokeStyle = '#538648';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Flanking barista micro-hearts
    drawHeartPath(ctx, -36, -34, 7.5);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    drawHeartPath(ctx, 36, -34, 7.5);
    ctx.fill();
  } else if (id === 'tulip') {
    // Cradling bottom wing leaves
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.bezierCurveTo(-52, 34, -52, -8, -10, 8);
    ctx.bezierCurveTo(0, 14, 0, 14, 10, 8);
    ctx.bezierCurveTo(52, -8, 52, 34, 0, 42);
    ctx.closePath();
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    // Middle tulip tier
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-38, 8, -36, -24, 0, -8);
    ctx.bezierCurveTo(36, -24, 38, 8, 0, 16);
    ctx.closePath();
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.stroke();

    // Top heart bud
    drawHeartPath(ctx, 0, -26, 20);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.stroke();

    // Pull-through barista stem
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 44);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#538648';
    ctx.stroke();
  } else if (id === 'leaf') {
    // 6 symmetrical Rosetta fern fronds + top heart crown
    for (let i = 0; i < 6; i++) {
      const y = 34 - i * 11.5;
      const w = 36 - Math.abs(i - 2) * 5.5;
      ctx.beginPath();
      ctx.moveTo(0, y + 6);
      ctx.quadraticCurveTo(-w, y + 2, -w * 0.92, y - 7);
      ctx.quadraticCurveTo(-w * 0.4, y - 3, 0, y - 2);
      ctx.quadraticCurveTo(w * 0.4, y - 3, w * 0.92, y - 7);
      ctx.quadraticCurveTo(w, y + 2, 0, y + 6);
      ctx.closePath();
      ctx.fillStyle = CREAM_PURE;
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = '#4B7D42';
      ctx.stroke();
    }
    drawHeartPath(ctx, 0, -34, 13.5);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -45);
    ctx.quadraticCurveTo(3, 0, 0, 46);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#538648';
    ctx.stroke();
  } else if (id === 'star') {
    // Puffed 5-point Sleepy Star with happy eyes & foam sparkles
    drawStarPath(ctx, 0, 0, 48, 25, 5);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    // Happy sleepy curved eyes
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-10, -1, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -1, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // Tiny smile
    ctx.beginPath();
    ctx.arc(0, 5, 3.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // Rosy foam cheeks
    ctx.fillStyle = 'rgba(242, 148, 162, 0.72)';
    ctx.beginPath();
    ctx.arc(-16, 4, 3.5, 0, Math.PI * 2);
    ctx.arc(16, 4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    drawStarPath(ctx, -40, -30, 6.5, 2.8, 4);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    drawStarPath(ctx, 41, -24, 5.5, 2.4, 4);
    ctx.fill();
  } else {
    // Cafe Kitty: pointed ears, chubby cream head, whiskers, :3 smile & little paw!
    ctx.beginPath();
    ctx.moveTo(-30, -8);
    ctx.lineTo(-29, -38);
    ctx.lineTo(-8, -20);
    ctx.closePath();
    ctx.moveTo(30, -8);
    ctx.lineTo(29, -38);
    ctx.lineTo(8, -20);
    ctx.closePath();
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    // Matcha inner ears
    ctx.beginPath();
    ctx.moveTo(-25, -14);
    ctx.lineTo(-25, -30);
    ctx.lineTo(-13, -19);
    ctx.closePath();
    ctx.moveTo(25, -14);
    ctx.lineTo(25, -30);
    ctx.lineTo(13, -19);
    ctx.closePath();
    ctx.fillStyle = '#89BE78';
    ctx.fill();

    // Chubby kitty head
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 29, 0, 0, Math.PI * 2);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();

    // Happy arched eyes & :3 mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-13, 2, 4.8, Math.PI + 0.25, -0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, 2, 4.8, Math.PI + 0.25, -0.25);
    ctx.stroke();

    ctx.fillStyle = '#E8909C';
    ctx.beginPath();
    ctx.arc(0, 8, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-3.5, 11, 3.5, 0, Math.PI);
    ctx.arc(3.5, 11, 3.5, 0, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#5B8A52';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-24, 6);
    ctx.lineTo(-42, 3);
    ctx.moveTo(-24, 12);
    ctx.lineTo(-42, 14);
    ctx.moveTo(24, 6);
    ctx.lineTo(42, 3);
    ctx.moveTo(24, 12);
    ctx.lineTo(42, 14);
    ctx.stroke();

    // Little cream paw peeking below chin
    ctx.beginPath();
    ctx.ellipse(20, 34, 10, 7, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = CREAM_PURE;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#4B7D42';
    ctx.stroke();
  }

  ctx.restore();
}

export function startMatchaPourGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const { ctx, toLogical, useBackdrop, capturePointer, releasePointer } = canvasKit;
  const host = createHostBridge('matchaPour', callbacks, coopOpts);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];
  const partnerCursor = createPartnerCursor(170, 200);

  const PACK_BTN = { x: 244, y: 353, w: 82, h: 32 };
  const initialOwnedSet = new Set(host.latteStamps || []);
  const sessionUnlockedSet = new Set(initialOwnedSet);
  const collectedStamps = [];

  const pourBackdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#F8FBF2', '#EEF5E4', '#E0ECD2', 33);
    const mx = 158;
    const my = 258;
    const mw = 148;
    const mh = 132;
    bctx.beginPath();
    bctx.ellipse(mx + 2, my + mh / 2 + 8, 98, 22, 0, 0, Math.PI * 2);
    bctx.fillStyle = INK;
    bctx.fill();
    bctx.beginPath();
    bctx.ellipse(mx, my + mh / 2 + 6, 98, 22, 0, 0, Math.PI * 2);
    bctx.fillStyle = CREAM_PURE;
    bctx.fill();
    bctx.lineWidth = 2.2;
    bctx.strokeStyle = INK;
    bctx.stroke();

    bctx.beginPath();
    bctx.arc(mx + mw / 2 + 4, my, 27, -Math.PI / 2, Math.PI / 2);
    bctx.lineWidth = 14;
    bctx.strokeStyle = INK;
    bctx.stroke();
    bctx.lineWidth = 9;
    bctx.strokeStyle = CREAM_PURE;
    bctx.stroke();

    inkCard(bctx, mx - mw / 2, my - mh / 2, mw, mh, 24, CREAM_PURE, {
      lw: 2.5,
      shadowX: 2,
      shadowY: 4,
    });
  });

  const swirlBackdrop = useBackdrop((bctx) => {
    drawWarmBg(bctx, '#F8FBF2', '#EEF5E4', '#E0ECD2', 33);
    const cx = 170;
    const cy = 216;
    const r = 96;
    bctx.beginPath();
    bctx.arc(cx + r - 2, cy, 24, -Math.PI / 2, Math.PI / 2);
    bctx.lineWidth = 16;
    bctx.strokeStyle = INK;
    bctx.stroke();
    bctx.lineWidth = 10;
    bctx.strokeStyle = CREAM_PURE;
    bctx.stroke();

    bctx.beginPath();
    bctx.arc(cx + 2, cy + 3, r + 10, 0, Math.PI * 2);
    bctx.fillStyle = INK;
    bctx.fill();
    bctx.beginPath();
    bctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    bctx.fillStyle = CREAM_PURE;
    bctx.fill();
    bctx.lineWidth = 2.6;
    bctx.strokeStyle = INK;
    bctx.stroke();

    bctx.beginPath();
    bctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    const fg = bctx.createRadialGradient(cx - 24, cy - 24, 10, cx, cy, r);
    fg.addColorStop(0, '#9CD088');
    fg.addColorStop(0.7, '#75AA66');
    fg.addColorStop(1, '#58894D');
    bctx.fillStyle = fg;
    bctx.fill();
    bctx.lineWidth = 1.8;
    bctx.strokeStyle = INK;
    bctx.stroke();
  });

  let cupIdx = 0;
  let phase = 'pour';
  let pourLevel = 0;
  let pouring = false;
  let pourTickTimer = 0;
  let kettleAngle = 0;
  let pourQuality = 'perfect';
  let stencilPts = [];
  let traced = [];
  let nextCheckIdx = 0;
  let offPathPenalty = 0;
  let traceTrail = [];
  let revealTimer = 0;
  let score = 0;
  let perfectPours = 0;
  let baristaStreak = 0;
  let bestCombo = 0;
  let harmonyCount = 0;
  let hadFever = false;
  let finished = false;
  let isTracing = false;

  function currentDesign() {
    return LATTE_DESIGNS[cupIdx % LATTE_DESIGNS.length];
  }

  function startSwirlPhase() {
    phase = 'swirl';
    const d = currentDesign();
    stencilPts = getOrderedStencilPoints(d.id, 170, 216, 90);
    traced = stencilPts.map(() => false);
    nextCheckIdx = 0;
    offPathPenalty = 0;
    traceTrail = [];
    host.status(`Follow the golden arrow to swirl ${d.name}!`, {
      score,
      canCollectEarly: collectedStamps.length >= 1,
    });
  }

  function finishPourBeat() {
    pouring = false;
    const mult = getFeverMultiplier(fever);
    if (pourLevel >= 0.7 && pourLevel <= 0.85) {
      const bullseye = pourLevel >= 0.75 && pourLevel <= 0.81;
      pourQuality = 'perfect';
      perfectPours += 1;
      const pts = Math.round((bullseye ? 65 : 52) * mult);
      score += pts;
      const trig = addFeverCharge(fever, bullseye ? 34 : 28);
      if (trig) {
        hadFever = true;
        host.fever(true, fever.charge);
        host.sound('feverStart');
      }
      triggerHitstop(juice, 30);
      playCozyHaptic('pop');
      host.sound('perfectHit');
      pool.spawnBurst(158, 224, 14, [SAGE_LT, BUTTER_LT, CREAM_PURE], { speed: 70 });
      spawnPopup(
        popups,
        158,
        172,
        bullseye ? `BULLSEYE POUR +${pts}!` : `PERFECT POUR +${pts}!`,
        INK,
        { bg: SAGE_LT }
      );
    } else {
      pourQuality = pourLevel < 0.7 ? 'light' : 'full';
      const pts = Math.round(26 * mult);
      score += pts;
      addFeverCharge(fever, 10);
      host.sound('syrup');
      spawnPopup(
        popups,
        158,
        172,
        pourLevel < 0.7 ? `Cozy Pour +${pts}` : `Brimming +${pts}`,
        INK,
        { bg: CREAM_PURE }
      );
    }
    host.send({ type: 'matcha_pour', cupIdx, quality: pourQuality });
    host.progress({
      score,
      cupIdx: cupIdx + 1,
      canCollectEarly: collectedStamps.length >= 1,
    });
    startSwirlPhase();
  }

  function finishSwirlBeat() {
    isTracing = false;
    const d = currentDesign();
    if (!collectedStamps.includes(d.id)) collectedStamps.push(d.id);
    sessionUnlockedSet.add(d.id);

    const mult = getFeverMultiplier(fever);
    const accuracyBonus = Math.round(clamp(20 - offPathPenalty * 2, 6, 20));
    const duoBonus = pourQuality === 'perfect' && accuracyBonus >= 12 ? 15 : 0;
    if (pourQuality === 'perfect') {
      baristaStreak += 1;
      if (baristaStreak > bestCombo) bestCombo = baristaStreak;
      host.sound('comboStep', baristaStreak);
    } else {
      baristaStreak = 0;
    }

    const pts = Math.round((45 + accuracyBonus + duoBonus) * mult);
    score += pts;

    // Properly check addFeverCharge return value during swirl!
    const trig = addFeverCharge(fever, duoBonus > 0 ? 30 : 24);
    if (trig) {
      hadFever = true;
      host.fever(true, fever.charge);
      host.sound('feverStart');
      spawnPopup(popups, LOGICAL_W / 2, 108, `BARISTA GLOW x${getFeverMultiplier(fever)}!`, INK, {
        bg: '#FFE885',
        fontSize: 12,
      });
    }

    playCozyHaptic('merge');
    host.sound('celebrate');
    pool.spawnBurst(170, 216, 20, [CREAM_PURE, SAGE_LT, BUTTER_LT], { speed: 86, size: 3.6 });
    spawnPopup(
      popups,
      170,
      142,
      duoBonus > 0 ? `${d.name} DUO +${pts}!` : `${d.name} +${pts}!`,
      INK,
      { bg: BUTTER_LT }
    );
    host.send({ type: 'matcha_swirl', cupIdx, stamp: d.id });
    host.status(`${d.name} foam art revealed! (${sessionUnlockedSet.size}/5 stamps)`, {
      score,
      canCollectEarly: true,
    });
    phase = 'reveal';
    revealTimer = 1.3;
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, MATCHA_POUR_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(
            Math.round(14 + collectedStamps.length * 7 + perfectPours * 3.5 + score / 32 + stars * 4),
            8,
            70
          )
        : 0;
    const feverBonusCoins =
      score > 0
        ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + perfectPours * 2), 6, 18)
        : 0;
    const berries = score > 0 ? clamp(1 + Math.floor((perfectPours + 1) / 2), 1, 4) : 0;
    const yarn =
      score > 0
        ? clamp(1 + Math.floor(collectedStamps.length / 2) + (stars >= 3 ? 1 : 0), 1, 4)
        : 0;
    const oak = score > 0 ? (collectedStamps.length >= 3 ? 2 : 1) : 0;
    const lastStamp =
      collectedStamps.length > 0 ? collectedStamps[collectedStamps.length - 1] : null;
    // Merge initial + session stamps so any consumer receives the full unlocked stamp array too!
    const allStamps = Array.from(new Set([...collectedStamps]));

    host.complete(
      buildCanonicalReward({
        title: collectedStamps.length >= 5 ? 'Master Matcha Barista!' : 'Warm Matcha Set!',
        summary: `${collectedStamps.length}/5 cups poured | ${perfectPours} golden pours`,
        score,
        thresholds: MATCHA_POUR_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: {
          latteStamps: allStamps,
          ...(lastStamp ? { latteStamp: lastStamp } : {}),
        },
      })
    );
  }

  function advanceOrderedStencil(px, py) {
    if (stencilPts.length === 0 || phase !== 'swirl') return;
    let matchedAny = false;
    // Ordered checkpoint window (lookahead 3 points so smooth fast swipes feel effortless)
    while (nextCheckIdx < stencilPts.length) {
      let hitOffset = -1;
      const maxLook = Math.min(3, stencilPts.length - nextCheckIdx);
      for (let k = 0; k < maxLook; k++) {
        const sp = stencilPts[nextCheckIdx + k];
        if (Math.hypot(px - sp.x, py - sp.y) <= 27) {
          hitOffset = k;
          break;
        }
      }
      if (hitOffset < 0) break;
      matchedAny = true;
      for (let j = 0; j <= hitOffset; j++) {
        const idx = nextCheckIdx + j;
        if (!traced[idx]) {
          traced[idx] = true;
          pool.spawn(stencilPts[idx].x, stencilPts[idx].y, {
            color: CREAM_PURE,
            speed: 24,
            size: 2.6,
            life: 0.3,
          });
        }
      }
      nextCheckIdx += hitOffset + 1;
    }

    if (!matchedAny && nextCheckIdx < stencilPts.length) {
      const target = stencilPts[nextCheckIdx];
      if (Math.hypot(px - target.x, py - target.y) > 54) {
        offPathPenalty = Math.min(8, offPathPenalty + 0.12);
      }
    }

    if (nextCheckIdx >= stencilPts.length - 1) {
      for (let i = 0; i < traced.length; i++) traced[i] = true;
      finishSwirlBeat();
    }
  }

  function handlePointerDown(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    // Always guard PACK_BTN first even when disabled so tapping it never triggers pouring!
    if (pointInRect(pt.x, pt.y, PACK_BTN)) {
      if (collectedStamps.length >= 1) {
        finishGame();
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, PACK_BTN.x + PACK_BTN.w / 2, PACK_BTN.y - 10, 'Finish Cup 1 first!', TERRACOTTA, {
          bg: CREAM_PURE,
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    if (phase === 'pour') {
      pouring = true;
      pourTickTimer = 0;
      host.sound('pourTick');
    } else if (phase === 'swirl') {
      isTracing = true;
      traceTrail.push({ x: pt.x, y: pt.y });
      advanceOrderedStencil(pt.x, pt.y);
    }
    runtime.ensureLoop();
  }

  function handlePointerMove(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('matcha_cursor', pt.x, pt.y, pouring || isTracing);
    if (phase === 'swirl' && isTracing) {
      traceTrail.push({ x: pt.x, y: pt.y });
      if (traceTrail.length > 75) traceTrail.shift();
      advanceOrderedStencil(pt.x, pt.y);
    }
  }

  function handlePointerUp(e) {
    releasePointer(e);
    host.sendCursor('matcha_cursor', 170, 216, false);
    if (phase === 'pour' && pouring) {
      // Guard < 0.08 micro-taps so accidental taps do not advance with an empty mug!
      if (pourLevel < 0.08) {
        pouring = false;
        pourLevel = 0;
        host.status('Hold down to pour silky matcha to the golden band!', {
          score,
          canCollectEarly: collectedStamps.length >= 1,
        });
        return;
      }
      finishPourBeat();
    }
    if (phase === 'swirl') {
      isTracing = false;
      traceTrail = [];
    }
  }

  function onStep(dt) {
    const targetAngle = pouring ? -0.62 : 0;
    kettleAngle = lerp(kettleAngle, targetAngle, 1 - Math.exp(-12 * dt));

    if (phase === 'pour' && pouring) {
      pourLevel = clamp(pourLevel + dt * 0.34, 0, 1);
      pourTickTimer += dt;
      if (pourTickTimer >= 0.11) {
        pourTickTimer -= 0.11;
        host.sound('pourTick');
      }
      if (pourLevel >= 0.99) finishPourBeat();
    } else if (phase === 'reveal') {
      revealTimer -= dt;
      if (revealTimer <= 0) {
        cupIdx += 1;
        if (cupIdx >= 5) {
          finishGame();
        } else {
          pourLevel = 0;
          kettleAngle = 0;
          phase = 'pour';
          host.status(`Pour cup ${cupIdx + 1}/5 to the golden band!`, {
            score,
            canCollectEarly: collectedStamps.length >= 1,
          });
        }
      }
    }
  }

  function onRender(dt, elapsed) {
    if (phase === 'pour') {
      pourBackdrop.draw(ctx);
    } else {
      swirlBackdrop.draw(ctx);
    }

    drawHeaderBar(ctx, 'Matcha Pour', `${score}`, {
      titleW: 112,
      centerText: `Cup ${Math.min(5, cupIdx + 1)}/5`,
      centerX: 132,
      centerW: 84,
      centerBg: SAGE_LT,
      rightW: 86,
    });

    // Mini X/5 Latte Stamp Collection Ribbon
    const d = currentDesign();
    const isNew = !initialOwnedSet.has(d.id) && !collectedStamps.includes(d.id);
    inkCard(ctx, 20, 48, 300, 25, 12.5, CREAM_PURE, { lw: 1.7, shadowX: 1, shadowY: 1.8 });
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isNew ? `NEW: ${d.name}` : `${d.name}`,
      32,
      61
    );

    // 5 Stamp pips + X/5 counter on right side of ribbon
    for (let i = 0; i < 5; i++) {
      const sd = LATTE_DESIGNS[i];
      const owned = sessionUnlockedSet.has(sd.id);
      const isCur = i === cupIdx % 5;
      const px = 196 + i * 17;
      const py = 60.5;
      ctx.beginPath();
      ctx.arc(px, py, isCur ? 6.8 : 5.8, 0, Math.PI * 2);
      ctx.fillStyle = owned ? '#8EC87E' : isCur ? BUTTER_LT : '#EAE0D2';
      ctx.fill();
      ctx.lineWidth = isCur ? 1.8 : 1.3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `700 7.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(sd.short, px, py + 0.3);
    }
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = INK_SOFT;
    ctx.textAlign = 'right';
    ctx.fillText(`${sessionUnlockedSet.size}/5`, 311, 61);

    if (phase === 'pour') {
      const mx = 158;
      const my = 258;
      const mw = 148;
      const mh = 132;

      ctx.save();
      rRect(ctx, mx - mw / 2 + 6, my - mh / 2 + 6, mw - 12, mh - 12, 18);
      ctx.clip();

      const liqH = pourLevel * (mh - 16);
      const liqY = my + mh / 2 - 8 - liqH;
      if (liqH > 2) {
        // Crisp 2-tone cel-art matcha fill + frothy cream meniscus (zero per-frame gradient alloc!)
        ctx.fillStyle = '#73A964';
        ctx.fillRect(mx - mw / 2, liqY + 8, mw, mh);

        ctx.beginPath();
        ctx.moveTo(mx - mw / 2, my + mh / 2);
        for (let x = mx - mw / 2; x <= mx + mw / 2; x += 8) {
          const wave =
            Math.sin(x * 0.08 + elapsed * (pouring ? 11 : 3.2)) * (pouring ? 4.2 : 1.8);
          ctx.lineTo(x, liqY + wave);
        }
        ctx.lineTo(mx + mw / 2, my + mh / 2);
        ctx.closePath();
        ctx.fillStyle = '#9ED08E';
        ctx.fill();

        // Frothy top crema band
        ctx.beginPath();
        for (let x = mx - mw / 2; x <= mx + mw / 2; x += 8) {
          const wave =
            Math.sin(x * 0.08 + elapsed * (pouring ? 11 : 3.2)) * (pouring ? 4.2 : 1.8);
          if (x === mx - mw / 2) ctx.moveTo(x, liqY + wave);
          else ctx.lineTo(x, liqY + wave);
        }
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#DCEFD2';
        ctx.stroke();
      }
      ctx.restore();

      // Target golden sweet-spot band on mug (70% - 85%)
      const bandTop = my + mh / 2 - 8 - 0.85 * (mh - 16);
      const bandBot = my + mh / 2 - 8 - 0.7 * (mh - 16);
      const inSweetSpot = pourLevel >= 0.7 && pourLevel <= 0.85;
      rRect(ctx, mx - mw / 2 + 12, bandTop, mw - 24, bandBot - bandTop, 6);
      ctx.fillStyle = inSweetSpot
        ? 'rgba(255, 224, 92, 0.54)'
        : 'rgba(255, 224, 108, 0.32)';
      ctx.fill();
      ctx.lineWidth = inSweetSpot ? 2.5 : 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = inSweetSpot ? '#C27812' : '#D99322';
      ctx.stroke();
      ctx.setLineDash([]);

      // Compute exact rotated kettle spout world coordinates!
      const kettleCx = 254;
      const kettleCy = 122;
      const localSpoutX = -62;
      const localSpoutY = -6;
      const cosA = Math.cos(kettleAngle);
      const sinA = Math.sin(kettleAngle);
      const spoutWorldX = kettleCx + (localSpoutX * cosA - localSpoutY * sinA);
      const spoutWorldY = kettleCy + (localSpoutX * sinA + localSpoutY * cosA);

      if (pouring && kettleAngle < -0.14) {
        const targetStreamY = Math.max(my - mh / 2 + 12, liqY + 5);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(spoutWorldX, spoutWorldY);
        ctx.quadraticCurveTo(
          (spoutWorldX + mx) * 0.5 - 8,
          spoutWorldY + 18,
          mx,
          targetStreamY
        );
        ctx.lineWidth = 8.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#9ED08E';
        ctx.stroke();
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = CREAM_PURE;
        ctx.stroke();
        ctx.restore();
      }

      // Rising warm matcha steam curls
      if (pourLevel > 0.25) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 253, 247, 0.55)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        const sy = my - mh / 2 - 6 - ((elapsed * 18) % 18);
        ctx.beginPath();
        ctx.moveTo(mx - 18, sy + 12);
        ctx.quadraticCurveTo(mx - 12, sy + 6, mx - 18, sy);
        ctx.moveTo(mx + 14, sy + 15);
        ctx.quadraticCurveTo(mx + 20, sy + 9, mx + 14, sy + 3);
        ctx.stroke();
        ctx.restore();
      }

      // Graceful brass gooseneck kettle
      ctx.save();
      ctx.translate(kettleCx, kettleCy);
      ctx.rotate(kettleAngle);
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.quadraticCurveTo(-48, 22, localSpoutX, localSpoutY);
      ctx.lineWidth = 9.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = '#E5B454';
      ctx.stroke();

      // Kettle handle
      ctx.beginPath();
      ctx.arc(24, 0, 15, -Math.PI / 2, Math.PI / 2);
      ctx.lineWidth = 8;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = '#8B5E3C';
      ctx.stroke();

      inkCard(ctx, -26, -24, 52, 48, 18, '#E7B452', { lw: 2.3, shadowX: 1.5, shadowY: 2 });
      inkCard(ctx, -10, -32, 20, 10, 5, '#D49A3A', { lw: 2, shadowY: 0 });
      ctx.restore();
    } else if (phase === 'swirl') {
      // Ordered dotted stencil guide + glowing directional checkpoint arrow!
      ctx.save();
      for (let i = 0; i < stencilPts.length; i++) {
        const sp = stencilPts[i];
        const isTarget = i === nextCheckIdx;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, traced[i] ? 7.5 : isTarget ? 7 : 4, 0, Math.PI * 2);
        ctx.fillStyle = traced[i]
          ? CREAM_PURE
          : isTarget
            ? '#FFE478'
            : 'rgba(255, 253, 247, 0.42)';
        ctx.fill();
        if (isTarget) {
          const pulse = 1 + 0.25 * Math.sin(elapsed * 8);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 11 * pulse, 0, Math.PI * 2);
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = '#FFE478';
          ctx.stroke();
        }
      }

      // Directional guide arrow from nextCheckIdx -> nextCheckIdx + 1
      if (nextCheckIdx < stencilPts.length - 1) {
        const a = stencilPts[nextCheckIdx];
        const b = stencilPts[Math.min(stencilPts.length - 1, nextCheckIdx + 2)];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(22, 0);
        ctx.lineTo(17, -4.5);
        ctx.moveTo(22, 0);
        ctx.lineTo(17, 4.5);
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#FFE478';
        ctx.stroke();
        ctx.restore();
      }

      if (traceTrail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(traceTrail[0].x, traceTrail[0].y);
        for (let i = 1; i < traceTrail.length; i++) ctx.lineTo(traceTrail[i].x, traceTrail[i].y);
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(255, 253, 247, 0.9)';
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Phase === 'reveal': Hand-inked finished latte foam art illustration!
      const revealProg = clamp((1.3 - revealTimer) / 0.42, 0.15, 1);
      drawFinishedLatteFoamArt(ctx, d.id, 170, 216, revealProg);
    }

    // Bottom bar
    inkCard(ctx, 14, 353, 222, 32, 16, CREAM, { lw: 2, shadowX: 1.5, shadowY: 2.2 });
    ctx.font = `700 10.6px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      phase === 'pour'
        ? 'Hold to pour to the golden band'
        : phase === 'swirl'
          ? 'Glide along the glowing arrow!'
          : `${d.name} Stamp Saved!`,
      125,
      369.5
    );
    drawPillButton(ctx, PACK_BTN, 'Pack Set', {
      bg: collectedStamps.length >= 1 ? BUTTER_LT : '#E7DDD0',
      disabled: collectedStamps.length < 1,
      fontSize: 10.5,
    });

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawPartnerCursor(ctx, partnerCursor, host.partnerName);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'matcha_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed);
    } else if (packet.type === 'matcha_pour' || packet.type === 'matcha_swirl') {
      harmonyCount += 1;
      if (packet.stamp && typeof packet.stamp === 'string') {
        sessionUnlockedSet.add(packet.stamp);
      }
      pool.spawnBurst(170, 180, 8, [ROSE_LT, BUTTER_LT], { speed: 55 });
    }
  }

  host.status('Hold to pour silky matcha to the golden band!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: finishGame,
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

// ============================================================================
// GAME 6: LANTERN POND RIPPLE FISHING (Interactive Nibbling Fish + Rarity Rings)
// ============================================================================

const LANTERN_FISH_THRESHOLDS = [140, 300, 480];

const POND_TREASURES = [
  { id: 'calico_koi', name: 'Calico Koi', rarity: 'common', color: '#F59E70', accent: '#FFFDF7', pts: 48, weight: 14 },
  { id: 'sleepy_turtle', name: 'Sleepy Turtle', rarity: 'common', color: '#7BAF74', accent: '#CBE4BE', pts: 45, weight: 14 },
  { id: 'origami_boat', name: 'Origami Boat', rarity: 'common', color: '#FFF6E2', accent: '#F2C06E', pts: 45, weight: 14 },
  { id: 'tea_pearl', name: 'Tea Pearl', rarity: 'common', color: '#D7B9E8', accent: '#FFFFFF', pts: 50, weight: 12 },
  { id: 'lotus_frog', name: 'Lotus Frog', rarity: 'common', color: '#8CC47B', accent: '#F4A6B8', pts: 52, weight: 12 },
  { id: 'gold_tadpole', name: 'Golden Tadpole', rarity: 'common', color: '#F7D25C', accent: '#FFF4C2', pts: 55, weight: 10 },
  { id: 'love_note', name: 'Bottled Love Note', rarity: 'rare', color: '#9CCCE6', accent: '#F29CA8', pts: 88, weight: 7 },
  { id: 'paper_lantern', name: 'Paper Lantern', rarity: 'rare', color: '#F58A6E', accent: '#FFE69C', pts: 92, weight: 6 },
  { id: 'ribbon_shell', name: 'Ribbon Shell', rarity: 'rare', color: '#F2A3B8', accent: '#FFE2EA', pts: 88, weight: 5 },
  { id: 'jade_carp', name: 'Jade Carp', rarity: 'rare', color: '#6BB8A2', accent: '#C6EFE2', pts: 98, weight: 5 },
  { id: 'peach_koi', name: 'Peach Koi', rarity: 'rare', color: '#F7B49A', accent: '#FFF1E8', pts: 105, weight: 4 },
  { id: 'giant_star_koi', name: 'Giant Star Koi', rarity: 'legendary', color: '#FFE06B', accent: '#FFFDF7', pts: 185, weight: 2.5 },
];

export function startLanternFishGame(canvas, callbacks = {}, coopOpts = null) {
  const canvasKit = setupGameCanvas(canvas);
  const { ctx, toLogical, useBackdrop, capturePointer, releasePointer } = canvasKit;
  const host = createHostBridge('lanternFish', callbacks, coopOpts);
  const rng = createRng(host.seed);
  const juice = createJuiceState();
  const fever = createFeverState();
  const pool = createParticlePool(180);
  const popups = [];
  const partnerCursor = createPartnerCursor(112, 156);

  const BASKET_GOAL = 5;
  const PACK_BTN = { x: 230, y: 353, w: 96, h: 32 };
  const CARD_KEEP_BTN = { x: 60, y: 280, w: 106, h: 33 };
  const CARD_PACK_BTN = { x: 174, y: 280, w: 106, h: 33 };
  const CARD_DONE_BTN = { x: 94, y: 280, w: 152, h: 34 };

  const backdrop = useBackdrop((bctx) => {
    const bg = bctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, '#1F3847');
    bg.addColorStop(0.52, '#2C5266');
    bg.addColorStop(1, '#1C3342');
    bctx.fillStyle = bg;
    bctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const lg1 = bctx.createRadialGradient(80, 74, 6, 80, 74, 92);
    lg1.addColorStop(0, 'rgba(255, 224, 128, 0.24)');
    lg1.addColorStop(1, 'rgba(255, 224, 128, 0)');
    bctx.fillStyle = lg1;
    bctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const lg2 = bctx.createRadialGradient(268, 228, 6, 268, 228, 82);
    lg2.addColorStop(0, 'rgba(255, 198, 138, 0.16)');
    lg2.addColorStop(1, 'rgba(255, 198, 138, 0)');
    bctx.fillStyle = lg2;
    bctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  });

  const sessionOwnedSet = new Set(host.pondLog || []);
  const caughtIds = [];
  let lastCatch = null;
  let lastCatchAwardedPts = 0;
  let lastCatchWasNew = false;
  let lastCatchHadFever = false;
  let lastCatchCoopBonus = 0;

  let score = 0;
  let catchStreak = 0;
  let bestCombo = 0;
  let hadFever = false;
  let harmonyCount = 0;
  let partnerCastRecentAt = -99;
  let finished = false;

  let state = 'idle'; // 'idle' | 'casting' | 'waiting' | 'bite' | 'card'
  let bobber = { x: 170, y: 185, targetX: 170, targetY: 185, castT: 0, dip: 0 };
  let biteRipple = 62;
  let biteHits = 0;
  let biteNeeded = 1;
  let bullseyesInCatch = 0;
  let targetCatch = null;
  let activeBiterIdx = -1;
  const ripples = [];

  const lilyPads = [
    { x: 54, y: 108, r: 24, flower: true, rot: 0.4 },
    { x: 288, y: 132, r: 26, flower: true, rot: 2.1 },
    { x: 62, y: 288, r: 28, flower: false, rot: 1.2 },
    { x: 280, y: 276, r: 22, flower: true, rot: 3.8 },
  ];

  const fireflies = Array.from({ length: 14 }, () => ({
    x: rng() * LOGICAL_W,
    y: 48 + rng() * 270,
    phase: rng() * Math.PI * 2,
    spd: 0.6 + rng() * 0.9,
  }));

  // 6 LIVE interactive pond fish (index 0 is a shimmering Golden Koi silhouette!)
  const fishList = Array.from({ length: 6 }, (_, i) => ({
    x: 48 + rng() * 244,
    y: 88 + i * 38,
    ang: rng() * Math.PI * 2,
    baseSpd: i === 0 ? 28 : 19 + rng() * 13,
    size: i === 0 ? 22 : 14 + rng() * 8,
    golden: i === 0,
    turnT: 1 + rng() * 2,
    ai: 'roam', // 'roam' | 'curious' | 'nibble' | 'scatter'
    nibblesDone: 0,
    nibbleMax: 2,
    nibbleTimer: 0,
  }));

  function maxCastsAllowed() {
    return BASKET_GOAL + (hadFever ? 1 : 0);
  }

  function pickTreasure(rareBoost = 1) {
    let total = 0;
    for (let i = 0; i < POND_TREASURES.length; i++) {
      const t = POND_TREASURES[i];
      const w = t.rarity === 'common' ? t.weight : t.weight * rareBoost;
      total += w;
    }
    let roll = rng() * total;
    for (let i = 0; i < POND_TREASURES.length; i++) {
      const t = POND_TREASURES[i];
      const w = t.rarity === 'common' ? t.weight : t.weight * rareBoost;
      roll -= w;
      if (roll <= 0) return t;
    }
    return POND_TREASURES[0];
  }

  function addRipple(x, y, maxR = 44, color = 'rgba(220, 244, 248, ') {
    if (ripples.length >= 24) ripples.shift();
    ripples.push({ x, y, r: 6, maxR, alpha: 0.92, color });
  }

  function scatterFishFromBobber() {
    for (let i = 0; i < fishList.length; i++) {
      const f = fishList[i];
      if (f.ai === 'curious' || f.ai === 'nibble') {
        f.ai = 'scatter';
        f.ang = Math.atan2(f.y - bobber.y, f.x - bobber.x) + (rng() - 0.5) * 0.5;
        f.turnT = 0.9 + rng() * 0.6;
      }
    }
    activeBiterIdx = -1;
  }

  function assignCuriousFish() {
    // Nearest 2 fish swim curiously toward the cast bobber; lead fish nibbles it!
    let bestIdx = 0;
    let secondIdx = -1;
    let bestD = Infinity;
    let secondD = Infinity;
    for (let i = 0; i < fishList.length; i++) {
      const f = fishList[i];
      f.ai = 'roam';
      const d = Math.hypot(f.x - bobber.x, f.y - bobber.y);
      // Slight preference so Golden Koi responds eagerly if player casts near it!
      const effD = f.golden && d <= 68 ? d * 0.65 : d;
      if (effD < bestD) {
        secondD = bestD;
        secondIdx = bestIdx;
        bestD = effD;
        bestIdx = i;
      } else if (effD < secondD) {
        secondD = effD;
        secondIdx = i;
      }
    }
    activeBiterIdx = bestIdx;
    const lead = fishList[bestIdx];
    lead.ai = 'curious';
    lead.nibblesDone = 0;
    lead.nibbleMax = 1 + Math.floor(rng() * 2);
    lead.nibbleTimer = 0.3;
    if (secondIdx >= 0 && secondIdx !== bestIdx) {
      fishList[secondIdx].ai = 'curious';
      fishList[secondIdx].nibblesDone = 0;
      fishList[secondIdx].nibbleMax = 2;
      fishList[secondIdx].nibbleTimer = 0.45;
    }
  }

  function triggerBiteFromFish(fish) {
    const rareBoost = fish && fish.golden ? 2.6 : 1.0;
    targetCatch = pickTreasure(rareBoost);
    // Distinct 1 / 2 / 3-ring rarity ripples!
    biteNeeded =
      targetCatch.rarity === 'legendary' ? 3 : targetCatch.rarity === 'rare' ? 2 : 1;
    biteHits = 0;
    bullseyesInCatch = 0;
    biteRipple = 62;
    state = 'bite';
    bobber.dip = 1;
    const ringCol =
      targetCatch.rarity === 'legendary'
        ? 'rgba(255, 224, 102, '
        : targetCatch.rarity === 'rare'
          ? 'rgba(218, 198, 248, '
          : 'rgba(220, 244, 248, ';
    addRipple(bobber.x, bobber.y, 54, ringCol);
    if (biteNeeded >= 2) addRipple(bobber.x, bobber.y, 38, ringCol);
    host.sound('splash');
    playCozyHaptic('soft');
    host.status(
      biteNeeded === 3
        ? 'GOLDEN 3-RING BITE! Tap as rings align!'
        : biteNeeded === 2
          ? 'Rare 2-ring bite! Tap on the lotus ring!'
          : 'A nibble! Tap when rings align!',
      { score, canCollectEarly: caughtIds.length >= 1 }
    );
  }

  function drawTreasureIcon(cx, cy, t, s = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;

    if (t.id.includes('koi') || t.id.includes('carp')) {
      ctx.beginPath();
      ctx.ellipse(-4, 0, 22, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(29, -10);
      ctx.lineTo(29, 10);
      ctx.closePath();
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-14, -2, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      if (t.id === 'giant_star_koi') {
        drawStarPath(ctx, -2, 0, 6.8, 3.1, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
    } else if (t.id === 'tea_pearl') {
      // Shimmering Luster Pearl cradled in an open scalloped shell!
      ctx.beginPath();
      ctx.ellipse(0, 11, 22, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F6C8D8';
      ctx.fill();
      ctx.stroke();

      // Scalloped back shell fan
      ctx.beginPath();
      ctx.moveTo(-20, 8);
      ctx.quadraticCurveTo(-22, -16, 0, -20);
      ctx.quadraticCurveTo(22, -16, 20, 8);
      ctx.closePath();
      ctx.fillStyle = '#FDE4EC';
      ctx.fill();
      ctx.stroke();

      // Iridescent luster pearl body
      ctx.beginPath();
      ctx.arc(0, 1, 12.5, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();

      // Soft pink-gold luster crescent & specular star glint
      ctx.beginPath();
      ctx.arc(2, 3, 9, 0.2, Math.PI * 1.15);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.78)';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-4.5, -4, 4.2, 2.6, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      drawStarPath(ctx, 11, -11, 5.2, 2.1, 4);
      ctx.fillStyle = '#FFF7C2';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (t.id === 'paper_lantern') {
      rRect(ctx, -15, -18, 30, 34, 12);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 7, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    } else if (t.id === 'origami_boat') {
      ctx.beginPath();
      ctx.moveTo(-24, 2);
      ctx.lineTo(24, 2);
      ctx.lineTo(14, 14);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(10, 2);
      ctx.lineTo(-10, 2);
      ctx.closePath();
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.stroke();
    } else if (t.id === 'sleepy_turtle') {
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.arc(-20, 0, 7, 0, Math.PI * 2);
      ctx.arc(8, -14, 5, 0, Math.PI * 2);
      ctx.arc(8, 14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, 0, 17, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-22, -1.5, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    } else if (t.id === 'lotus_frog') {
      ctx.beginPath();
      ctx.arc(-11, -13, 7, 0, Math.PI * 2);
      ctx.arc(11, -13, 7, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 2, 20, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-11, -13, 2.2, 0, Math.PI * 2);
      ctx.arc(11, -13, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -14, 6, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    } else if (t.id === 'gold_tadpole') {
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.quadraticCurveTo(22, -10, 30, 4);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = t.color;
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 14, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-12, -2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    } else if (t.id === 'ribbon_shell') {
      ctx.beginPath();
      ctx.moveTo(-20, 10);
      ctx.quadraticCurveTo(-24, -18, 0, -20);
      ctx.quadraticCurveTo(24, -18, 20, 10);
      ctx.quadraticCurveTo(0, 18, -20, 10);
      ctx.closePath();
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 14);
      ctx.moveTo(-10, -14);
      ctx.lineTo(-6, 12);
      ctx.moveTo(10, -14);
      ctx.lineTo(6, 12);
      ctx.strokeStyle = t.accent;
      ctx.stroke();
    } else {
      rRect(ctx, -12, -16, 24, 34, 8);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.stroke();
      drawHeartPath(ctx, 0, 2, 7.5);
      ctx.fillStyle = t.accent;
      ctx.fill();
    }
    ctx.restore();
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    if (score > 0) {
      playCozyHaptic('win');
      host.sound('celebrate');
    }
    const stars = makeStars(score, LANTERN_FISH_THRESHOLDS);
    const baseCoins =
      score > 0
        ? clamp(Math.round(14 + caughtIds.length * 7 + score / 28 + stars * 4), 8, 70)
        : 0;
    const feverBonusCoins =
      score > 0
        ? clamp(Math.round(6 + (fever.triggeredCount || 1) * 4 + caughtIds.length * 2), 6, 18)
        : 0;
    const yarn =
      score > 0
        ? clamp(1 + Math.floor(caughtIds.length / 2) + (stars >= 2 ? 1 : 0), 1, 4)
        : 0;
    const berries = score > 0 ? clamp(1 + Math.floor(score / 160), 1, 4) : 0;
    const oak = score > 0 ? (caughtIds.length >= 4 ? 2 : 1) : 0;
    const latestId =
      lastCatch ? lastCatch.id : caughtIds.length > 0 ? caughtIds[caughtIds.length - 1] : null;

    host.complete(
      buildCanonicalReward({
        title: caughtIds.length >= BASKET_GOAL ? 'Full Lantern Basket!' : 'Twilight Pond Catch!',
        summary: `${caughtIds.length} pond treasures | Pond Log ${sessionOwnedSet.size}/12`,
        score,
        thresholds: LANTERN_FISH_THRESHOLDS,
        baseCoins,
        feverBonusCoins,
        harmonyBonus: host.enabled ? harmonyCount * 4 : 0,
        materials: { oak, berries, yarn },
        bestCombo,
        fever,
        hadFever,
        extra: {
          pondItems: [...caughtIds],
          ...(latestId ? { pondItem: latestId } : {}),
          catches: caughtIds.length,
        },
      })
    );
  }

  function completeCatch(nowElapsed) {
    const t = targetCatch || pickTreasure(1);
    lastCatch = t;
    lastCatchWasNew = !sessionOwnedSet.has(t.id);
    sessionOwnedSet.add(t.id);
    caughtIds.push(t.id);

    catchStreak += 1;
    if (catchStreak > bestCombo) bestCombo = catchStreak;

    const feverMult = getFeverMultiplier(fever);
    lastCatchHadFever = feverMult > 1;
    const hookBonus = bullseyesInCatch * 18;
    const streakBonus = (catchStreak - 1) * 10;
    let totalEarned = Math.round((t.pts + hookBonus + streakBonus) * feverMult);

    // Co-Op Twin Lantern Harmony only when partner cursor/cast is genuinely live (4s/8s TTL!)
    lastCatchCoopBonus = 0;
    if (
      host.enabled &&
      (partnerCursor.active || nowElapsed - partnerCastRecentAt <= 8.0)
    ) {
      harmonyCount += 1;
      lastCatchCoopBonus = 20;
      totalEarned += 20;
    }

    lastCatchAwardedPts = totalEarned;
    score += totalEarned;

    const prevHadFever = hadFever;
    const trig = addFeverCharge(
      fever,
      (t.rarity === 'legendary' ? 52 : t.rarity === 'rare' ? 36 : 24) + bullseyesInCatch * 10
    );
    if (trig) {
      hadFever = true;
      host.fever(true, fever.charge);
      host.sound('feverStart');
      if (!prevHadFever) {
        spawnPopup(popups, LOGICAL_W / 2, 72, 'FEVER! +1 ENCORE CAST!', INK, {
          bg: '#FFE478',
          fontSize: 11.5,
        });
      }
    }

    scatterFishFromBobber();
    playCozyHaptic('merge');
    host.sound('splash');
    host.sound('comboStep', catchStreak);
    host.sound('celebrate');
    pool.spawnBurst(bobber.x, bobber.y, 20, [BUTTER_LT, t.color, CREAM_PURE], {
      speed: 90,
      size: 3.6,
    });
    state = 'card';
    host.progress({
      score,
      caughtCount: caughtIds.length,
      latest: t.id,
      canCollectEarly: true,
    });
    host.send({ type: 'pond_catch', id: t.id });
  }

  function handlePointerDown(e) {
    if (finished) return;
    const pt = toLogical(e.clientX, e.clientY);
    capturePointer(e);

    if (state === 'card') {
      const cap = maxCastsAllowed();
      const basketFull = caughtIds.length >= cap;
      if (basketFull) {
        if (pointInRect(pt.x, pt.y, CARD_DONE_BTN)) {
          finishGame();
        }
        runtime.ensureLoop();
        return;
      }
      if (pointInRect(pt.x, pt.y, CARD_KEEP_BTN)) {
        state = 'idle';
        const isEncore = caughtIds.length >= BASKET_GOAL && hadFever;
        host.status(
          isEncore
            ? 'Golden Encore Cast! Aim near the Golden Koi!'
            : 'Aim near swimming fish to cast your bobber!',
          { score, canCollectEarly: true }
        );
        runtime.ensureLoop();
        return;
      }
      if (pointInRect(pt.x, pt.y, CARD_PACK_BTN)) {
        finishGame();
        runtime.ensureLoop();
        return;
      }
      return;
    }

    if (pointInRect(pt.x, pt.y, PACK_BTN)) {
      if (caughtIds.length >= 1) {
        finishGame();
      } else {
        host.sound('missBuzz');
        spawnPopup(popups, PACK_BTN.x + PACK_BTN.w / 2, PACK_BTN.y - 10, 'Catch 1 treasure first!', CREAM_PURE, {
          bg: '#2E5266',
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
      return;
    }

    if (state === 'idle' && pt.y >= 62 && pt.y <= 326) {
      if (caughtIds.length >= maxCastsAllowed()) {
        finishGame();
        return;
      }
      bobber.targetX = clamp(pt.x, 42, LOGICAL_W - 42);
      bobber.targetY = clamp(pt.y, 82, 300);
      bobber.castT = 0;
      bobber.dip = 0;
      state = 'casting';
      host.sound('pop');
      playCozyHaptic('soft');
      host.send({ type: 'pond_cast', x: bobber.targetX, y: bobber.targetY });
      runtime.ensureLoop();
      return;
    }

    if (state === 'bite') {
      const diff = Math.abs(biteRipple - 26);
      if (diff <= 19) {
        const isBullseye = diff <= 8;
        if (isBullseye) bullseyesInCatch += 1;
        biteHits += 1;
        bobber.dip = 0.8;
        addRipple(bobber.x, bobber.y, 52, isBullseye ? 'rgba(255, 228, 118, ' : 'rgba(220, 244, 248, ');
        host.sound(isBullseye ? 'perfectHit' : 'bell');
        playCozyHaptic('pop');
        if (biteHits >= biteNeeded) {
          completeCatch(runtime.getElapsed());
        } else {
          biteRipple = 62;
          spawnPopup(
            popups,
            bobber.x,
            bobber.y - 26,
            isBullseye ? `PERFECT! ${biteHits}/${biteNeeded}` : `Hooked ${biteHits}/${biteNeeded}!`,
            INK,
            { bg: isBullseye ? '#FFE478' : BUTTER_LT }
          );
        }
      } else {
        // Shy fish scatters briefly & resets catchStreak, then invites another curious fish!
        catchStreak = 0;
        host.sound('missBuzz');
        scatterFishFromBobber();
        state = 'waiting';
        assignCuriousFish();
        spawnPopup(popups, bobber.x, bobber.y - 22, 'Too early! Wait for ring...', CREAM_PURE, {
          bg: '#3B5C6E',
          fontSize: 10,
        });
      }
      runtime.ensureLoop();
    }
  }

  function handlePointerMove(e) {
    if (finished) return;
    if (state !== 'waiting' && state !== 'bite' && state !== 'casting') return;
    const pt = toLogical(e.clientX, e.clientY);
    host.sendCursor('pond_cursor', pt.x, pt.y, true);
  }

  function handlePointerUp(e) {
    releasePointer(e);
  }

  function onStep(dt) {
    bobber.dip = Math.max(0, bobber.dip - dt * 3.8);

    // Interactive fish AI: roam, swim toward cast bobber, nibble with ripples, or scatter!
    for (let i = 0; i < fishList.length; i++) {
      const f = fishList[i];
      if ((state === 'waiting' || state === 'bite') && (f.ai === 'curious' || f.ai === 'nibble')) {
        const dx = bobber.x - f.x;
        const dy = bobber.y - f.y;
        const dist = Math.hypot(dx, dy);
        const desiredAng = Math.atan2(dy, dx);
        let diff = desiredAng - f.ang;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.ang += diff * Math.min(1, dt * 5.5);

        if (state === 'bite') {
          // Hold eager nose right at bobber during active bite!
          if (dist > 20) {
            f.x += Math.cos(f.ang) * f.baseSpd * 1.1 * dt;
            f.y += Math.sin(f.ang) * f.baseSpd * 1.1 * dt;
          }
        } else if (f.ai === 'curious') {
          const rushSpd = f.baseSpd * (i === activeBiterIdx ? 1.85 : 1.25);
          if (dist > 24) {
            f.x += Math.cos(f.ang) * rushSpd * dt;
            f.y += Math.sin(f.ang) * rushSpd * dt;
          } else if (i === activeBiterIdx) {
            f.ai = 'nibble';
            f.nibbleTimer = 0.22;
          }
        } else if (f.ai === 'nibble' && i === activeBiterIdx) {
          f.nibbleTimer -= dt;
          if (f.nibbleTimer <= 0) {
            f.nibblesDone += 1;
            bobber.dip = 0.65;
            addRipple(
              bobber.x,
              bobber.y,
              28,
              f.golden ? 'rgba(255, 224, 110, ' : 'rgba(220, 244, 248, '
            );
            if (f.nibblesDone > f.nibbleMax) {
              triggerBiteFromFish(f);
            } else {
              host.sound('boop');
              f.x -= Math.cos(f.ang) * 7;
              f.y -= Math.sin(f.ang) * 7;
              f.nibbleTimer = 0.52 + rng() * 0.25;
            }
          } else if (dist > 19) {
            f.x += Math.cos(f.ang) * f.baseSpd * dt;
            f.y += Math.sin(f.ang) * f.baseSpd * dt;
          }
        }
      } else {
        f.turnT -= dt;
        const mult = f.ai === 'scatter' ? 2.1 : 1;
        if (f.turnT <= 0) {
          f.ai = 'roam';
          f.turnT = 1.5 + rng() * 2.4;
          f.ang += (rng() - 0.5) * 1.4;
        }
        f.x += Math.cos(f.ang) * f.baseSpd * mult * dt;
        f.y += Math.sin(f.ang) * f.baseSpd * mult * dt;
        if (f.x < 34) {
          f.x = 34;
          f.ang = Math.PI - f.ang;
        } else if (f.x > LOGICAL_W - 34) {
          f.x = LOGICAL_W - 34;
          f.ang = Math.PI - f.ang;
        }
        if (f.y < 78) {
          f.y = 78;
          f.ang = -f.ang;
        } else if (f.y > 312) {
          f.y = 312;
          f.ang = -f.ang;
        }
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rip = ripples[i];
      rip.r += 36 * dt;
      rip.alpha = Math.max(0, 1 - rip.r / rip.maxR);
      if (rip.r >= rip.maxR) ripples.splice(i, 1);
    }

    if (state === 'casting') {
      bobber.castT += dt;
      const u = clamp(bobber.castT / 0.34, 0, 1);
      bobber.x = lerp(170, bobber.targetX, u);
      bobber.y = lerp(340, bobber.targetY, u) - Math.sin(u * Math.PI) * 32;
      if (u >= 1) {
        bobber.x = bobber.targetX;
        bobber.y = bobber.targetY;
        bobber.dip = 0.7;
        addRipple(bobber.x, bobber.y, 46);
        host.sound('splash');
        state = 'waiting';
        assignCuriousFish();
        host.status('A curious shadow is swimming over...', {
          score,
          canCollectEarly: caughtIds.length >= 1,
        });
      }
    } else if (state === 'bite') {
      const ringSpeed = biteNeeded === 3 ? 52 : biteNeeded === 2 ? 46 : 40;
      biteRipple -= dt * ringSpeed;
      if (biteRipple < 8) {
        biteRipple = 62;
      }
    }
  }

  function onRender(dt, elapsed) {
    backdrop.draw(ctx);

    // Swimming interactive silhouettes (including Golden Shimmer Koi!)
    for (let i = 0; i < fishList.length; i++) {
      const f = fishList[i];
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.ang);
      ctx.fillStyle = f.golden
        ? 'rgba(255, 214, 92, 0.42)'
        : f.ai === 'curious' || f.ai === 'nibble'
          ? 'rgba(14, 26, 34, 0.65)'
          : 'rgba(16, 28, 36, 0.46)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      const wagSpd = f.ai === 'curious' || f.ai === 'nibble' ? 12 : 6;
      const wag = Math.sin(elapsed * wagSpd + f.size) * 4.5;
      ctx.beginPath();
      ctx.moveTo(-f.size + 2, 0);
      ctx.lineTo(-f.size - 10, -7 + wag);
      ctx.lineTo(-f.size - 10, 7 + wag);
      ctx.closePath();
      ctx.fill();
      if (f.golden) {
        drawStarPath(ctx, 4, 0, 4.5, 2, 4, elapsed * 1.5);
        ctx.fillStyle = 'rgba(255, 248, 196, 0.72)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Lily pads & blossoms
    for (let i = 0; i < lilyPads.length; i++) {
      const lp = lilyPads[i];
      ctx.save();
      ctx.translate(lp.x, lp.y);
      ctx.rotate(lp.rot + Math.sin(elapsed * 1.1 + lp.x) * 0.05);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, lp.r, 0.25, Math.PI * 2 - 0.25);
      ctx.closePath();
      ctx.fillStyle = '#568B64';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (lp.flower) {
        for (let k = 0; k < 5; k++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * k) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -6, 4.5, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = ROSE_LT;
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = BUTTER;
        ctx.fill();
      }
      ctx.restore();
    }

    // Concentric ambient, nibble & cast ripples
    for (let i = 0; i < ripples.length; i++) {
      const rip = ripples[i];
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.strokeStyle = `${rip.color || 'rgba(220, 244, 248, '}${rip.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Partner twin lantern bobber in Co-Op (fades cleanly with 4s active TTL!)
    if (host.enabled && partnerCursor.alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = partnerCursor.alpha;
      ctx.beginPath();
      ctx.arc(partnerCursor.x, partnerCursor.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(247, 168, 184, 0.28)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(partnerCursor.x, partnerCursor.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#F7A8B8';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = CREAM_PURE;
      ctx.stroke();
      ctx.restore();
    }

    // Fishing line + glowing lotus bobber + 1/2/3-ring rarity ripples!
    if (state !== 'idle' && state !== 'card') {
      const bx = bobber.x;
      const by =
        bobber.y +
        bobber.dip * 4.5 +
        (state === 'bite' ? Math.sin(elapsed * 18) * 2.8 : Math.sin(elapsed * 3) * 1.4);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(170, 398);
      ctx.quadraticCurveTo((170 + bx) / 2, by - 42, bx, by);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.8)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (state === 'bite') {
        // Target ring
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.strokeStyle =
          biteNeeded === 3 ? '#FFD94A' : biteNeeded === 2 ? '#DFC6FF' : '#FFE482';
        ctx.lineWidth = 3.2;
        ctx.stroke();

        // Distinct 1, 2, or 3 concentric rarity ripple rings!
        const aligned = Math.abs(biteRipple - 26) <= 16;
        for (let rIdx = 0; rIdx < biteNeeded; rIdx++) {
          const rr = biteRipple + rIdx * 11;
          if (rr > 68) continue;
          ctx.beginPath();
          ctx.arc(bx, by, rr, 0, Math.PI * 2);
          ctx.strokeStyle = aligned
            ? '#9EF2A2'
            : biteNeeded === 3
              ? '#FFE680'
              : biteNeeded === 2
                ? '#E6D6FF'
                : CREAM_PURE;
          ctx.lineWidth = rIdx === 0 ? 3.2 : 1.9;
          ctx.globalAlpha = rIdx === 0 ? 1 : 0.62 - rIdx * 0.15;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Layered cel-art lantern halo (zero per-frame gradient allocation)
      ctx.beginPath();
      ctx.arc(bx, by, 21, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 228, 128, 0.22)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 228, 128, 0.38)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, 8.8, 0, Math.PI * 2);
      ctx.fillStyle = ROSE_LT;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();

      if (state === 'bite') {
        const badgeLabel =
          biteNeeded > 1 ? `TAP! ${biteHits + 1}/${biteNeeded}` : 'TAP ON RING!';
        ctx.font = `700 10.8px ${FONT_STACK}`;
        ctx.fillStyle = '#FFE482';
        ctx.textAlign = 'center';
        ctx.fillText(badgeLabel, bx, by - 36);
      }
    }

    // Bamboo rod butt at bottom
    ctx.save();
    ctx.translate(170, 404);
    ctx.rotate(-0.12);
    inkCard(ctx, -6, -54, 12, 60, 6, '#C49A5E', { lw: 2, shadowY: 0 });
    ctx.restore();

    // Drifting fireflies
    for (let i = 0; i < fireflies.length; i++) {
      const ff = fireflies[i];
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 * ff.spd + ff.phase));
      ctx.beginPath();
      ctx.arc(
        ff.x + Math.sin(elapsed + ff.phase) * 8,
        ff.y + Math.cos(elapsed * 0.8 + ff.phase) * 6,
        2.4,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255, 238, 148, ${a})`;
      ctx.fill();
    }

    const cap = maxCastsAllowed();
    drawHeaderBar(ctx, 'Lantern Pond', `${score}`, {
      titleW: 116,
      centerText: `Basket ${caughtIds.length}/${cap}`,
      centerX: 134,
      centerW: 98,
      centerBg: hadFever ? '#FFE482' : '#FFF1D4',
      rightW: 86,
    });

    inkCard(ctx, 14, 353, 208, 32, 16, CREAM, { lw: 2, shadowX: 1.5, shadowY: 2.2 });
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      state === 'idle'
        ? 'Cast near fish (Gold Koi = Rare!)'
        : state === 'waiting'
          ? 'Watch the fish nibble your bobber...'
          : state === 'bite'
            ? 'TAP when rings hit golden circle!'
            : `Pond Log ${sessionOwnedSet.size}/12`,
      118,
      369.5
    );
    drawPillButton(ctx, PACK_BTN, 'Pack Basket', {
      bg: caughtIds.length >= 1 ? BUTTER_LT : '#D8D0C5',
      disabled: caughtIds.length < 1,
      fontSize: 10.2,
    });

    // Catch Card Popup with accurate Fever-multiplied points + X/12 Pond Log + Basket Goal enforcement!
    if (state === 'card' && lastCatch) {
      ctx.fillStyle = 'rgba(18, 30, 38, 0.58)';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      inkCard(ctx, 42, 80, 256, 246, 22, CREAM_PURE, {
        lw: 2.6,
        shadowX: 3.5,
        shadowY: 4.5,
      });

      if (lastCatchWasNew) {
        inkCard(ctx, 54, 92, 54, 22, 11, BUTTER_LT, { lw: 1.8, shadowX: 1, shadowY: 1.5 });
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NEW!', 81, 103.5);
      }

      const rarBg =
        lastCatch.rarity === 'legendary'
          ? '#FFE06B'
          : lastCatch.rarity === 'rare'
            ? LAVENDER_LT
            : SAGE_LT;
      inkCard(ctx, 204, 92, 82, 22, 11, rarBg, { lw: 1.8, shadowX: 1, shadowY: 1.5 });
      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lastCatch.rarity.toUpperCase(), 245, 103.5);

      drawTreasureIcon(170, 162, lastCatch, 1.42);

      ctx.font = `700 15.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(lastCatch.name, 170, 214);

      const multTag = lastCatchHadFever
        ? ' (Fever!)'
        : lastCatchCoopBonus > 0
          ? ' (Co-Op!)'
          : '';
      ctx.font = `700 11.8px ${FONT_STACK}`;
      ctx.fillStyle = TERRACOTTA;
      ctx.fillText(`+${lastCatchAwardedPts} pts${multTag}`, 170, 234);

      // X/12 Pond Log + Basket counter pill
      inkCard(ctx, 64, 245, 212, 23, 11.5, '#FFF5DC', { lw: 1.5, shadowY: 0 });
      ctx.font = `700 10.2px ${FONT_STACK}`;
      ctx.fillStyle = INK_SOFT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `Pond Log ${sessionOwnedSet.size}/12 | Basket ${caughtIds.length}/${cap}`,
        170,
        257
      );

      const basketFull = caughtIds.length >= cap;
      const isEncoreReady = !basketFull && caughtIds.length >= BASKET_GOAL && hadFever;
      if (basketFull) {
        drawPillButton(ctx, CARD_DONE_BTN, 'Complete Basket!', {
          bg: '#FFE478',
          fontSize: 11,
          pulse: elapsed * 6,
        });
      } else {
        drawPillButton(
          ctx,
          CARD_KEEP_BTN,
          isEncoreReady ? 'Encore Cast!' : 'Keep Fishing',
          {
            bg: isEncoreReady ? '#FFE478' : SAGE_LT,
            fontSize: 10.2,
            pulse: isEncoreReady ? elapsed * 6 : 0,
          }
        );
        drawPillButton(ctx, CARD_PACK_BTN, 'Pack Basket', {
          bg: BUTTER_LT,
          fontSize: 10.2,
        });
      }
    }

    pool.draw(ctx);
    drawFloatingPopups(ctx, popups, dt, LOGICAL_W);
    drawFeverRim(ctx, fever, LOGICAL_W, LOGICAL_H);
  }

  function onPacket(packet, elapsed) {
    if (finished) return;
    if (packet.type === 'pond_cursor') {
      applyPartnerCursorPacket(partnerCursor, packet, elapsed, 70, 310);
    } else if (packet.type === 'pond_cast') {
      const px = clamp(Number(packet.x) || 170, 24, LOGICAL_W - 24);
      const py = clamp(Number(packet.y) || 180, 72, 308);
      partnerCastRecentAt = elapsed;
      applyPartnerCursorPacket(partnerCursor, { x: px, y: py, active: true }, elapsed, 70, 310);
      addRipple(px, py, 44, 'rgba(247, 168, 184, ');
    } else if (packet.type === 'pond_catch') {
      harmonyCount += 1;
      if (packet.id && typeof packet.id === 'string') {
        sessionOwnedSet.add(packet.id);
      }
      pool.spawnBurst(partnerCursor.x, partnerCursor.y, 10, [ROSE_LT, BUTTER_LT], { speed: 58 });
    }
  }

  host.status('Cast into the pond! Fish swim over to nibble!', {
    score: 0,
    canCollectEarly: false,
  });

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  const runtime = createMidGameRuntime({
    canvasKit,
    host,
    juice,
    fever,
    pool,
    popups,
    partnerCursor,
    isFinished: () => finished,
    onStep,
    onRender,
    onFinishEarly: finishGame,
    getScore: () => score,
    onPacket,
    onTeardown() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    },
  });

  return runtime;
}

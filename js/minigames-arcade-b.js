// Second Home v17: Overhauled Arcade Mini-Games 6 to 10 (Comic Cel-Art + Fever + Co-Op Race)
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis, zero canvas blur,
// and cached offscreen backdrops via api.backdrop for zero per-frame gradient allocations.

import {
  INK,
  CREAM,
  createArcadeRunner as juiceCreateArcadeRunner,
} from './minigames-juice.js';

const COOP_CURSOR_THROTTLE_MS = 80;
const COOP_CURSOR_FADE_START_MS = 2000;
const COOP_CURSOR_MAX_AGE_MS = 3000;
const COOP_ASSIST_WINDOW_MS = 2000;
const COOP_ASSIST_COOLDOWN_MS = 3500;
const COOP_ASSIST_BONUS_PTS = 15;
const COOP_ASSIST_BANNER_SEC = 1.65;

function drawHeartCursorShape(ctx, cx, cy, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.65);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.05, cx - s * 1.05, cy - s * 0.95, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 1.05, cy - s * 0.95, cx + s * 1.15, cy + s * 0.05, cx, cy + s * 0.65);
  ctx.closePath();
}

function drawUpgradedPartnerCursor(ctx, state, w, h) {
  if (!ctx || !state.active || state.targetX < 0) return;
  const age = Date.now() - state.at;
  if (age >= COOP_CURSOR_MAX_AGE_MS) {
    state.active = false;
    return;
  }
  if (state.x < 0) {
    state.x = state.targetX;
    state.y = state.targetY;
  } else {
    state.x += (state.targetX - state.x) * 0.32;
    state.y += (state.targetY - state.y) * 0.32;
  }
  const px = clamp(state.x * w, 10, w - 10);
  const py = clamp(state.y * h, 10, h - 10);
  const alpha = age > COOP_CURSOR_FADE_START_MS
    ? Math.max(0, 1 - (age - COOP_CURSOR_FADE_START_MS) / (COOP_CURSOR_MAX_AGE_MS - COOP_CURSOR_FADE_START_MS))
    : 0.95;
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);

  // Drop shadow heart
  drawHeartCursorShape(ctx, 1.3, 1.8, 9.2);
  ctx.fillStyle = INK;
  ctx.fill();

  // Pastel heart body
  drawHeartCursorShape(ctx, 0, 0, 9.2);
  ctx.fillStyle = state.accentColor || ROSE;
  ctx.fill();
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Cute glossy highlight dot
  ctx.beginPath();
  ctx.arc(-3.2, -3.1, 1.9, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 253, 247, 0.85)';
  ctx.fill();

  // Small pill name label
  const label = String(state.name || 'Partner').trim().slice(0, 10) || 'Partner';
  ctx.font = `800 8.5px ${FONT}`;
  const tw = Math.max(28, Math.ceil(ctx.measureText(label).width + 10));
  const pillY = 9;
  const pillH = 13.5;
  drawComicRect(ctx, -tw / 2, pillY, tw, pillH, 6.75, CREAM_WARM, INK, 1.5, 1.1);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, pillY + pillH * 0.5 + 0.3);

  ctx.restore();
}

function drawCoopAssistBurstBanner(ctx, timer, totalBonus, w) {
  if (!ctx || timer <= 0) return;
  const progress = 1 - timer / COOP_ASSIST_BANNER_SEC;
  const alpha = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
  const scale = progress < 0.16 ? 0.65 + 0.45 * easeOutBack(progress / 0.16) : 1.0 + Math.sin(progress * Math.PI * 4) * 0.03;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w * 0.5, 76);
  ctx.scale(scale, scale);

  // Subtle golden starburst rays behind the pill
  const rayCount = 8;
  for (let i = 0; i < rayCount; i += 1) {
    const a = (Math.PI * 2 * i) / rayCount + progress * 0.8;
    const rx = Math.cos(a) * 68;
    const ry = Math.sin(a) * 20;
    drawFourPointStar(ctx, rx, ry, i % 2 === 0 ? 6.5 : 4.5, BUTTER, INK, 1.2);
  }

  const text = `+${COOP_ASSIST_BONUS_PTS} Co-Op Assist`;
  ctx.font = `800 12px ${FONT}`;
  const tw = Math.ceil(ctx.measureText(text).width + 26);
  const th = 26;
  drawComicRect(ctx, -tw / 2, -th / 2, tw, th, th / 2, BUTTER, INK, 2.2, 2.4);

  // Gloss strip
  roundRectPath(ctx, -tw / 2 + 6, -th / 2 + 3, tw - 12, 5, 2.5);
  ctx.fillStyle = 'rgba(255, 253, 247, 0.78)';
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0.8);

  if (totalBonus > COOP_ASSIST_BONUS_PTS) {
    ctx.font = `800 8px ${FONT}`;
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(`Team Bonus +${totalBonus}`, 0, th / 2 + 9);
  }

  ctx.restore();
}

export function createArcadeRunner(canvas, callbacks = {}, config = {}, coopOpts = null) {
  const opts = coopOpts && typeof coopOpts === 'object' ? coopOpts : null;
  const cb = callbacks && typeof callbacks === 'object' ? callbacks : {};
  const cfg = config && typeof config === 'object' ? config : {};
  const logicalW = Math.max(120, Number(cfg.width ?? cfg.w) || W);
  const logicalH = Math.max(120, Number(cfg.height ?? cfg.h) || H);

  const partnerCursor = {
    x: -1,
    y: -1,
    targetX: -1,
    targetY: -1,
    at: 0,
    active: false,
    name: String(opts?.partnerName || cb.partnerName || 'Partner').trim().slice(0, 14) || 'Partner',
    accentColor: opts?.accentColor || ROSE,
  };

  let lastCursorEmitAt = 0;
  let lastLocalScoreAt = 0;
  let lastPartnerScoreAt = 0;
  let lastAssistAt = 0;
  let lastSeenScore = 0;
  let assistBannerTimer = 0;
  let assistBonusTotal = 0;
  let runnerApiRef = null;
  let localPointerCleanup = null;

  function setPartnerCursor(x, y, name) {
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
    partnerCursor.targetX = clamp(nx, 0, 1);
    partnerCursor.targetY = clamp(ny, 0, 1);
    partnerCursor.at = Date.now();
    partnerCursor.active = true;
    if (name && typeof name === 'string') {
      partnerCursor.name = name.trim().slice(0, 14) || partnerCursor.name;
    }
  }

  function maybeTriggerAssist() {
    if (lastLocalScoreAt <= 0 || lastPartnerScoreAt <= 0) return false;
    const now = Date.now();
    if (Math.abs(lastLocalScoreAt - lastPartnerScoreAt) > COOP_ASSIST_WINDOW_MS) return false;
    if (now - lastAssistAt < COOP_ASSIST_COOLDOWN_MS) return false;
    lastAssistAt = now;
    assistBonusTotal += COOP_ASSIST_BONUS_PTS;
    assistBannerTimer = COOP_ASSIST_BANNER_SEC;
    try {
      runnerApiRef?.burst?.(logicalW * 0.5, 76, 10, [BUTTER, HONEY, ROSE, CREAM_WARM], {
        shapes: ['star', 'heart'],
        speed: 68,
        size: 3.4,
        life: 0.65,
      });
      runnerApiRef?.sfx?.('chime', 5);
    } catch {
      // Ignore visual/audio errors
    }
    try {
      opts?.onCoopAssist?.({
        kind: 'assist',
        bonus: COOP_ASSIST_BONUS_PTS,
        label: `+${COOP_ASSIST_BONUS_PTS} Co-Op Assist`,
        totalBonus: assistBonusTotal,
        ts: now,
      });
    } catch {
      // Ignore callback errors
    }
    return true;
  }

  function handleLocalScoreDelta(pts) {
    const delta = Number(pts);
    if (!Number.isFinite(delta) || delta <= 0) return;
    const ts = Date.now();
    lastLocalScoreAt = ts;
    if (opts && typeof opts.sendAssist === 'function') {
      try {
        opts.sendAssist({ kind: 'score', ts, pts: Math.round(delta) });
      } catch {
        // Ignore send errors
      }
    } else if (runnerApiRef?.coop?.enabled && typeof runnerApiRef.sendCoopAction === 'function') {
      runnerApiRef.sendCoopAction('score', { ts, pts: Math.round(delta) });
    }
    maybeTriggerAssist();
  }

  function triggerPartnerAssist(pts = 1, ts = Date.now()) {
    const parsedTs = Number(ts);
    lastPartnerScoreAt = Number.isFinite(parsedTs) ? parsedTs : Date.now();
    if (pts > 0) {
      maybeTriggerAssist();
    }
  }

  const wrappedCallbacks = {
    ...cb,
    onComplete(payload) {
      let finalPayload = payload;
      if (assistBonusTotal > 0 && finalPayload && typeof finalPayload === 'object') {
        const baseScore = Number.isFinite(Number(finalPayload.score)) ? Number(finalPayload.score) : 0;
        finalPayload = {
          ...finalPayload,
          score: Math.round(baseScore + assistBonusTotal),
          coopAssistBonus: assistBonusTotal,
        };
      }
      cb.onComplete?.(finalPayload);
    },
  };

  let wrappedCoopOpts = opts;
  if (opts && (typeof opts.onEvent === 'function' || opts.enabled)) {
    const origOnEvent = typeof opts.onEvent === 'function' ? opts.onEvent.bind(opts) : null;
    wrappedCoopOpts = {
      ...opts,
      onEvent: origOnEvent
        ? (handler) => origOnEvent((pkt) => {
            if (pkt && typeof pkt === 'object') {
              if (pkt.type === 'arcade_cursor') {
                const cx = Number(pkt.nx ?? pkt.x);
                const cy = Number(pkt.ny ?? pkt.y);
                const pName = pkt.name || opts.partnerName || cb.partnerName || 'Partner';
                setPartnerCursor(cx, cy, pName);
                try {
                  opts.onPartnerCursor?.({ x: clamp(cx, 0, 1), y: clamp(cy, 0, 1), name: pName, ts: Date.now() });
                } catch {
                  // Ignore listener errors
                }
              } else if (pkt.type === 'arcade_assist' && (pkt.kind === 'score' || pkt.kind === 'assist' || !pkt.kind)) {
                const pTs = Number(pkt.payload?.ts ?? pkt.ts);
                const pPts = Number(pkt.payload?.pts ?? pkt.pts ?? 1);
                triggerPartnerAssist(pPts, Number.isFinite(pTs) ? pTs : Date.now());
              }
            }
            handler?.(pkt);
          })
        : undefined,
    };
  }

  const origOnInit = cfg.onInit;
  const origOnDraw = cfg.onDraw;
  const origOnDestroy = cfg.onDestroy;

  const wrappedCfg = {
    ...cfg,
    onInit(api) {
      runnerApiRef = api;
      // Suppress legacy dot cursor so only the upgraded pastel heart cursor draws
      if (api && typeof api.drawPartnerCursor === 'function') {
        api.drawPartnerCursor = () => {};
      }
      if (api && !api._v26CoopPatched) {
        api._v26CoopPatched = true;
        if (typeof api.emitProgress === 'function') {
          const origEmit = api.emitProgress.bind(api);
          api.emitProgress = (info) => {
            if (info && typeof info === 'object' && Number.isFinite(Number(info.score))) {
              const nextScore = Number(info.score);
              if (nextScore > lastSeenScore) {
                const delta = nextScore - lastSeenScore;
                lastSeenScore = nextScore;
                handleLocalScoreDelta(delta);
              }
            }
            return origEmit(info);
          };
        }
        if (typeof api.reportScore === 'function') {
          const origReport = api.reportScore.bind(api);
          api.reportScore = (score, combo) => {
            if (Number.isFinite(Number(score))) {
              const nextScore = Number(score);
              if (nextScore > lastSeenScore) {
                const delta = nextScore - lastSeenScore;
                lastSeenScore = nextScore;
                handleLocalScoreDelta(delta);
              }
            }
            return origReport(score, combo);
          };
        }
      }
      if (canvas && typeof canvas.addEventListener === 'function' && opts && typeof opts.sendCursor === 'function') {
        const handleMove = (evt) => {
          const now = Date.now();
          if (now - lastCursorEmitAt < COOP_CURSOR_THROTTLE_MS) return;
          lastCursorEmitAt = now;
          const rect = canvas.getBoundingClientRect?.();
          if (!rect || rect.width <= 0 || rect.height <= 0) return;
          const nx = clamp((evt.clientX - rect.left) / rect.width, 0, 1);
          const ny = clamp((evt.clientY - rect.top) / rect.height, 0, 1);
          try {
            opts.sendCursor({
              x: Math.round(nx * 1000) / 1000,
              y: Math.round(ny * 1000) / 1000,
              ts: now,
            });
          } catch {
            // Ignore send errors
          }
        };
        canvas.addEventListener('pointermove', handleMove, { passive: true });
        localPointerCleanup = () => {
          try { canvas.removeEventListener('pointermove', handleMove); } catch { /* ignore */ }
        };
      }
      return origOnInit?.(api);
    },
    onDraw(ctx, dt, api) {
      const res = origOnDraw?.(ctx, dt, api);
      if (assistBannerTimer > 0) {
        assistBannerTimer = Math.max(0, assistBannerTimer - Math.max(0, Number(dt) || 0.016));
      }
      drawUpgradedPartnerCursor(ctx, partnerCursor, logicalW, logicalH);
      if (assistBannerTimer > 0) {
        drawCoopAssistBurstBanner(ctx, assistBannerTimer, assistBonusTotal, logicalW);
      }
      return res;
    },
    onDestroy(api) {
      if (localPointerCleanup) {
        localPointerCleanup();
        localPointerCleanup = null;
      }
      return origOnDestroy?.(api);
    },
  };

  const runner = juiceCreateArcadeRunner(canvas, wrappedCallbacks, wrappedCfg, wrappedCoopOpts);
  if (runner && typeof runner === 'object') {
    runner.setPartnerCursor = setPartnerCursor;
    runner.triggerPartnerAssist = triggerPartnerAssist;
    runner.getCoopAssistBonus = () => assistBonusTotal;
  }
  return runner;
}

const W = 340;
const H = 400;
const FONT = "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', system-ui, sans-serif";

const INK_SOFT = '#6E5041';
const CREAM_WARM = '#FFF7E8';
const BUTTER = '#FFE07D';
const BUTTER_SOFT = '#FFF0B8';
const HONEY = '#F2A93B';
const HONEY_DEEP = '#D67C22';
const ROSE = '#F49CB0';
const ROSE_SOFT = '#FCE3EA';
const ROSE_DEEP = '#D85F7A';
const SAGE = '#8DC476';
const SAGE_SOFT = '#E4F3DC';
const SAGE_DEEP = '#5B9548';
const MINT = '#8AD6C6';
const MINT_SOFT = '#E0F6F0';
const SKY = '#88CBE8';
const SKY_DEEP = '#4F98BC';
const LAVENDER = '#C2ACE6';
const TERRACOTTA = '#E2825C';
const OAT = '#EAD8BE';
const WOOD = '#C69264';
const WOOD_DARK = '#94623C';

// Non-overlapping top overlay positions: Co-Op Race pill on left, Fever Glow pill on right
const SHARED_FEVER_RIM_OPTS = { pillX: 224, pillY: 53, pillW: 102, pillH: 17 };
const SHARED_COOP_BANNER_OPTS = { x: 12, y: 53, h: 17 };

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutBack(t) {
  const u = clamp(t, 0, 1) - 1;
  const s = 1.85;
  return u * u * ((s + 1) * u + s) + 1;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawComicRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2, shadowOffset = 0) {
  if (shadowOffset > 0) {
    roundRectPath(ctx, x + shadowOffset * 0.85, y + shadowOffset, w, h, r);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawArcadeHud(ctx, {
  leftText = '',
  midText = '',
  midBg = BUTTER,
  rightText = '',
  progress = null,
  progressColor = SAGE,
}) {
  drawComicRect(ctx, 12, 10, W - 24, 30, 12, CREAM, INK, 2.2, 2.4);
  // Top inner cel gloss
  roundRectPath(ctx, 18, 12.5, W - 36, 5, 2.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fill();

  ctx.font = `800 12.5px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(leftText, 22, 25.5);

  ctx.textAlign = 'right';
  ctx.fillText(rightText, W - 22, 25.5);

  if (midText) {
    ctx.font = `800 10.5px ${FONT}`;
    const mw = Math.max(46, Math.ceil(ctx.measureText(midText).width + 16));
    const mx = Math.round((W - mw) / 2);
    drawComicRect(ctx, mx, 15, mw, 20, 10, midBg, INK, 1.8, 1.5);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(midText, W / 2, 25.5);
  }

  if (progress !== null && Number.isFinite(progress)) {
    const pct = clamp(progress, 0, 1);
    drawComicRect(ctx, 16, 44, W - 32, 6.5, 3.25, '#EADAC4', INK, 1.4, 0);
    const fillW = (W - 34.8) * pct;
    if (fillW > 2) {
      roundRectPath(ctx, 17.4, 45.2, fillW, 4.1, 2);
      ctx.fillStyle = pct < 0.2 ? ROSE_DEEP : progressColor;
      ctx.fill();
    }
  }
}

function drawFourPointStar(ctx, cx, cy, r, fill = BUTTER, stroke = INK, lw = 1.5) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI * i) / 4;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function createSeededRandom(seedInput) {
  let s = (Math.abs(Math.floor(Number(seedInput) || 0)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ============================================================================
   6. PANTRY MOUSE BOOP (9-Tin Bakery Whack-a-Mole)
   Thresholds: [240, 520, 860], Material: 'berries'
   ============================================================================ */
export function startMouseBoopGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [240, 520, 860];
  const ROUND_DURATION = 40;
  const TIN_LABELS = [
    'FLOUR', 'SUGAR', 'OATS',
    'COCOA', 'HONEY', 'SPICE',
    'BERRY', 'YEAST', 'CREAM',
  ];
  const TIN_TINTS = [
    '#F5CED6', '#FBE5A2', '#CBE7D8',
    '#E7D4EC', '#FCE09C', '#F6CDBB',
    '#F4C4D0', '#E8DFC8', '#C8E7E2',
  ];

  const tins = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const idx = r * 3 + c;
      tins.push({
        idx,
        x: 68 + c * 102,
        y: 142 + r * 88,
        label: TIN_LABELS[idx],
        tint: TIN_TINTS[idx],
        kind: null, // 'mouse' | 'crown' | 'boss' | 'cat'
        hp: 0,
        maxHp: 1,
        cracked: false,
        phase: 'idle', // 'idle' | 'rising' | 'up' | 'sinking' | 'bonked' | 'catShoo'
        phaseT: 0,
        stayDur: 1,
        peek: 0,
        wobbleT: 0,
        graceT: 0,
        tinBounce: 0,
        seedPhase: idx * 1.17,
      });
    }
  }

  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let miceBooped = 0;
  let crownsBooped = 0;
  let bossesBooped = 0;
  let timeLeft = ROUND_DURATION;
  let elapsed = 0;
  let spawnTimer = 0.28;
  let backdrop = null;

  function buildMouseReward(api) {
    const headline =
      score >= THRESHOLDS[2]
        ? 'Master Pantry Guardian!'
        : score >= THRESHOLDS[1]
          ? 'Sharp Biscuit Booper!'
          : score >= THRESHOLDS[0]
            ? 'Cozy Tin Patrol!'
            : 'Sleepy Pantry Practice!';
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'berries',
      bestCombo,
      headline,
      summary: `${miceBooped} mice booped | Best x${bestCombo} streak`,
    });
  }

  function spawnCritterInTin(tin, forceMouse, feverActive) {
    const progress = clamp(elapsed / ROUND_DURATION, 0, 1);
    const roll = Math.random();
    let kind = 'mouse';
    if (!forceMouse && roll < (feverActive ? 0.13 : 0.22)) {
      kind = 'cat';
    } else if (roll < (feverActive ? 0.44 : 0.37)) {
      kind = 'crown';
    } else if (elapsed > 6 && roll < (feverActive ? 0.62 : 0.50 + progress * 0.06)) {
      kind = 'boss';
    }

    tin.kind = kind;
    tin.maxHp = kind === 'boss' ? 2 : 1;
    tin.hp = tin.maxHp;
    tin.cracked = false;
    tin.phase = 'rising';
    tin.phaseT = 0;
    tin.peek = 0;
    tin.wobbleT = 0;
    tin.tinBounce = 0.6;
    const baseStay =
      kind === 'boss'
        ? 1.55 - progress * 0.28
        : kind === 'crown'
          ? 1.06 - progress * 0.22
          : kind === 'cat'
            ? 1.28 - progress * 0.2
            : 1.25 - progress * 0.32;
    tin.stayDur = Math.max(0.68, baseStay + (Math.random() - 0.5) * 0.18);
  }

  function handleTinTap(tin, api) {
    if (!tin) return;
    const activeHittable =
      tin.kind && (tin.phase === 'rising' || tin.phase === 'up' || (tin.phase === 'sinking' && tin.peek > 0.35));

    if (!activeHittable) {
      if (tin.graceT > 0 || tin.phase === 'bonked' || tin.phase === 'catShoo') {
        return;
      }
      // Genuine empty-tin whiff resets combo cleanly
      tin.tinBounce = 0.45;
      api.sfx('woodClick');
      api.haptic('soft');
      if (combo > 0) {
        combo = 0;
        api.popup(tin.x, tin.y - 22, 'WHIFF!', INK_SOFT, { bg: '#F4EAE0', fontSize: 10.5, life: 0.65 });
      } else {
        api.popup(tin.x, tin.y - 20, 'EMPTY', INK_SOFT, { bg: '#F4EAE0', fontSize: 9.5, life: 0.5 });
      }
      api.burst(tin.x, tin.y - 4, 5, [CREAM, OAT], { shapes: ['dot'], speed: 34, size: 2.6, life: 0.32 });
      api.emitProgress({
        score,
        combo,
        canCollectEarly: score >= THRESHOLDS[0],
        statusText: `Score: ${score}`,
        hintText: 'Wait for round-eared biscuit mice to peek!',
      });
      return;
    }

    if (tin.kind === 'cat') {
      // Sleepy Calico Kitten penalty
      combo = 0;
      score = Math.max(0, score - 22);
      tin.phase = 'catShoo';
      tin.phaseT = 0;
      tin.graceT = 0.25;
      tin.tinBounce = 0.9;
      api.sfx('mew');
      api.sfx('missBuzz');
      api.haptic('warn');
      api.shake(5, 0.2);
      api.popup(tin.x, tin.y - 34, 'MEW! SHH! -22', ROSE_DEEP, { bg: ROSE_SOFT, fontSize: 11.5 });
      api.burst(tin.x, tin.y - 22, 8, [ROSE, CREAM, '#F6C28B'], {
        shapes: ['petal', 'dot'],
        speed: 48,
        life: 0.45,
      });
      api.emitProgress({
        score,
        combo: 0,
        canCollectEarly: score >= THRESHOLDS[0],
        statusText: `Score: ${score}`,
        hintText: 'Shh! Pointy-eared calico kittens are napping!',
      });
      return;
    }

    // Valid mouse hit!
    combo += 1;
    bestCombo = Math.max(bestCombo, combo);
    const streakMult = 1 + Math.min(1.0, Math.floor((combo - 1) / 4) * 0.2);

    if (tin.kind === 'boss' && tin.hp > 1) {
      // Hit 1 on 2-Hit Biscuit Boss Mouse: crack biscuit shield & tilt baker hat!
      tin.hp = 1;
      tin.cracked = true;
      tin.wobbleT = 0.34;
      tin.tinBounce = 0.85;
      tin.stayDur = Math.max(tin.stayDur, tin.phaseT + 0.82);
      tin.graceT = 0.14;

      const pts = Math.round(22 * streakMult * api.feverMult());
      score += pts;
      api.sfx('woodClick');
      api.sfx('comboStep', combo);
      api.haptic('medium');
      api.hitstop(20);
      api.addFever(12, { x: W / 2, y: 84 });
      api.popup(tin.x, tin.y - 38, `CRACK! +${pts}`, HONEY_DEEP, { bg: BUTTER_SOFT, fontSize: 11.5 });
      api.burst(tin.x, tin.y - 22, 11, ['#E6B67E', '#C98E54', BUTTER], {
        shapes: ['crumb', 'dot'],
        speed: 68,
        size: 3.5,
      });
      api.emitProgress({
        score,
        combo,
        canCollectEarly: score >= THRESHOLDS[0],
        statusText: `Score: ${score} | x${combo}`,
        hintText: 'Biscuit cracked! Boop the Baker Boss once more!',
      });
      return;
    }

    // Final bonk on Mouse, Crown Mouse, or cracked Boss Mouse
    const hitKind = tin.kind;
    tin.phase = 'bonked';
    tin.phaseT = 0;
    tin.graceT = 0.24;
    tin.tinBounce = 1;
    miceBooped += 1;

    let pts = 0;
    let label = '';
    if (hitKind === 'crown') {
      crownsBooped += 1;
      // Golden Crown Mouse gives TRIPLE points during Fever!
      const crownFeverMult = api.fever.active ? 3.0 : 1.0;
      pts = Math.round(46 * streakMult * crownFeverMult);
      label = api.fever.active ? `CROWN 3x! +${pts}` : `CROWN! +${pts}`;
      api.sfx('perfectHit');
      api.sfx('comboStep', combo);
      api.haptic('pop');
      api.hitstop(28);
      api.shake(3.5, 0.14);
      api.addFever(26, { x: W / 2, y: 84 });
      api.burst(tin.x, tin.y - 28, 18, ['#FFE36E', '#FFB938', CREAM, ROSE], {
        shapes: ['star', 'spark'],
        speed: 86,
        size: 3.8,
      });
      if (api.fever.active) {
        api.sendCheer('3x Golden Crown!', { kind: 'crown' });
      }
    } else if (hitKind === 'boss') {
      bossesBooped += 1;
      pts = Math.round(62 * streakMult * api.feverMult());
      label = `BONK! +${pts}`;
      api.sfx('boop');
      api.sfx('comboStep', combo);
      api.haptic('heavy');
      api.hitstop(34);
      api.shake(4.8, 0.18);
      api.addFever(25, { x: W / 2, y: 84 });
      // Shower of biscuit crumbs!
      api.burst(tin.x, tin.y - 26, 22, ['#E4B074', '#C8894E', BUTTER, CREAM], {
        shapes: ['crumb', 'star', 'crumb'],
        speed: 94,
        size: 4.1,
        gravity: 175,
      });
      api.sendCheer('Bonked Baker Boss!', { kind: 'boss' });
    } else {
      pts = Math.round(24 * streakMult * api.feverMult());
      label = combo >= 4 ? `BOOP! +${pts} x${combo}` : `BOOP! +${pts}`;
      api.sfx('boop');
      api.sfx('comboStep', combo);
      api.haptic('tap');
      api.addFever(14, { x: W / 2, y: 84 });
      api.burst(tin.x, tin.y - 22, 10, ['#E5B782', BUTTER, ROSE], {
        shapes: ['crumb', 'star'],
        speed: 62,
        size: 3.2,
      });
    }

    score += pts;
    api.popup(tin.x, tin.y - 36, label, hitKind === 'crown' ? HONEY_DEEP : INK, {
      bg: hitKind === 'crown' ? '#FFE680' : hitKind === 'boss' ? '#FFD9AE' : CREAM_WARM,
      fontSize: hitKind === 'Mouse' ? 11.5 : 12,
    });

    api.emitProgress({
      score,
      combo,
      canCollectEarly: score >= THRESHOLDS[0],
      statusText: combo >= 2 ? `Score: ${score} | Combo x${combo}` : `Score: ${score}`,
      hintText: api.fever.active
        ? 'FEVER GLOW! Golden Crown Mice award 3x points!'
        : 'Boop round-eared mice! Spare pointy-eared sleepy kittens!',
    });
  }

  function drawCritter(ctx, tin, nowSec) {
    if (!tin.kind || tin.peek <= 0.01) return;

    const riseY = 38 * tin.peek;
    let sx = 1;
    let sy = 1;
    if (tin.phase === 'bonked') {
      const u = clamp(tin.phaseT / 0.22, 0, 1);
      sx = 1.34 - u * 0.26;
      sy = 0.62 + u * 0.2;
    } else if (tin.wobbleT > 0) {
      const w = Math.sin(tin.wobbleT * 42) * 0.16;
      sx = 1 + w;
      sy = 1 - w;
    } else if (tin.phase === 'rising') {
      const u = clamp(tin.phaseT / 0.14, 0, 1);
      sx = 0.9 + u * 0.1;
      sy = 1.12 - u * 0.12;
    } else {
      const breathe = Math.sin(nowSec * 5.2 + tin.seedPhase) * 0.03;
      sx = 1 - breathe;
      sy = 1 + breathe;
    }

    // Clip above the front inner rim of the pastry tin so critters emerge cleanly from inside
    ctx.save();
    ctx.beginPath();
    ctx.rect(tin.x - 46, tin.y - 76, 92, 80);
    ctx.clip();

    ctx.translate(tin.x, tin.y + 4 - riseY);
    ctx.scale(sx, sy);

    if (tin.kind === 'cat') {
      // UNMISTAKABLE SLEEPY CALICO KITTEN: Sharp triangular ears, calico patches, closed eyes, Zzz!
      const earTilt = Math.sin(nowSec * 2.5 + tin.seedPhase) * 1.2;

      // Left sharp triangular ear
      ctx.fillStyle = '#E88A4C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-19, -8);
      ctx.lineTo(-23 + earTilt, -31);
      ctx.lineTo(-5, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right sharp triangular ear (dark calico patch)
      ctx.fillStyle = '#6B4839';
      ctx.beginPath();
      ctx.moveTo(19, -8);
      ctx.lineTo(23 - earTilt, -31);
      ctx.lineTo(5, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pink inner ear triangles
      ctx.fillStyle = '#F7B4C2';
      ctx.beginPath();
      ctx.moveTo(-16, -11);
      ctx.lineTo(-19 + earTilt * 0.6, -24);
      ctx.lineTo(-9, -15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, -11);
      ctx.lineTo(19 - earTilt * 0.6, -24);
      ctx.lineTo(9, -15);
      ctx.closePath();
      ctx.fill();

      // Plump cream kitten head
      ctx.fillStyle = '#FFF4E2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(0, -3, 20, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Calico fur patches + tabby stripes on forehead & cheeks
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -3, 19, 16, 0, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#EC9255';
      ctx.beginPath();
      ctx.arc(-13, -12, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6E4B3A';
      ctx.beginPath();
      ctx.arc(14, -11, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Forehead striped tabby markings
      ctx.strokeStyle = '#9D623C';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (let s = -1; s <= 1; s += 1) {
        ctx.beginPath();
        ctx.moveTo(s * 3.5, -17);
        ctx.lineTo(s * 2.5, -11.5);
        ctx.stroke();
      }
      ctx.restore();

      // Rosy cheeks
      ctx.fillStyle = 'rgba(244, 146, 168, 0.62)';
      ctx.beginPath();
      ctx.ellipse(-11, 0, 3.6, 2.3, 0, 0, Math.PI * 2);
      ctx.ellipse(11, 0, 3.6, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes: closed peaceful U-curves normally, startled > < if bumped!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      if (tin.phase === 'catShoo') {
        ctx.beginPath();
        ctx.moveTo(-10, -6);
        ctx.lineTo(-5, -3.5);
        ctx.lineTo(-10, -1);
        ctx.moveTo(10, -6);
        ctx.lineTo(5, -3.5);
        ctx.lineTo(10, -1);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-7.5, -4.5, 3.8, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(7.5, -4.5, 3.8, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }

      // Cute pink triangle cat nose + 'w' mouth
      ctx.fillStyle = '#E87A90';
      ctx.beginPath();
      ctx.moveTo(-2.4, -0.5);
      ctx.lineTo(2.4, -0.5);
      ctx.lineTo(0, 2.2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-2.2, 2.8, 2.2, 0, Math.PI * 0.9);
      ctx.arc(2.2, 2.8, 2.2, Math.PI * 0.1, Math.PI);
      ctx.stroke();

      // Twin whiskers on each side
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.lineTo(-24, -4);
      ctx.moveTo(-15, 1.5);
      ctx.lineTo(-24, 2.5);
      ctx.moveTo(15, -2);
      ctx.lineTo(24, -4);
      ctx.moveTo(15, 1.5);
      ctx.lineTo(24, 2.5);
      ctx.stroke();

      // Floating Zzz letters
      if (tin.phase !== 'catShoo') {
        const zLift = (nowSec * 14 + tin.idx * 5) % 14;
        ctx.fillStyle = '#5E4674';
        ctx.font = `800 9.5px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('Z', 16, -24 - zLift * 0.5);
        ctx.font = `800 8px ${FONT}`;
        ctx.fillText('z', 23, -31 - zLift * 0.55);
      }
    } else {
      // ROUND-EARED CHEEKY BISCUIT MOUSE (Normal, Golden Crown, or 2-Hit Baker Boss)
      const isCrown = tin.kind === 'crown';
      const isBoss = tin.kind === 'boss';
      const furColor = isCrown ? '#FAD66B' : isBoss ? '#BC8C68' : '#CFA17C';
      const bellyColor = isCrown ? '#FFF4C8' : '#F8E7D2';

      // Wide BIG ROUND CIRCULAR MOUSE EARS set wide on head
      for (const side of [-1, 1]) {
        const ex = side * 16.5;
        const ey = -16;
        ctx.fillStyle = furColor;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey, 9.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F5A6B8';
        ctx.beginPath();
        ctx.arc(ex, ey + 0.5, 5.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chubby biscuit mouse head/body
      ctx.fillStyle = furColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(0, -2, isBoss ? 20 : 17.5, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream muzzle / belly patch
      ctx.fillStyle = bellyColor;
      ctx.beginPath();
      ctx.ellipse(0, 3, 11.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes (dizzy X/curves when bonked, glossy open beads with catchlights when active!)
      if (tin.phase === 'bonked') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-9, -8);
        ctx.lineTo(-4, -3);
        ctx.moveTo(-4, -8);
        ctx.lineTo(-9, -3);
        ctx.moveTo(4, -8);
        ctx.lineTo(9, -3);
        ctx.moveTo(9, -8);
        ctx.lineTo(4, -3);
        ctx.stroke();
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-6.8, -6, 2.9, 0, Math.PI * 2);
        ctx.arc(6.8, -6, 2.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(-7.6, -7, 1.15, 0, Math.PI * 2);
        ctx.arc(6.0, -7, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cheeky twitching round berry nose + tiny buck tooth
      const noseTwitch = Math.sin(nowSec * 16 + tin.seedPhase) * 0.7;
      ctx.fillStyle = ROSE_DEEP;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(noseTwitch, -1, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny white biscuit-nibbler tooth
      ctx.fillStyle = CREAM;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, -2.2, 2.2, 4.4, 3.6, 1.2);
      ctx.fill();
      ctx.stroke();

      // Held biscuit / crumb prop in front paws
      if (isBoss) {
        // Whole round butter biscuit shield (cracks on Hit 1!)
        ctx.fillStyle = '#EAB56E';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 10, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (tin.cracked) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(-4, 2);
          ctx.lineTo(1, 8);
          ctx.lineTo(-2, 12);
          ctx.lineTo(3, 18);
          ctx.stroke();
        } else {
          // Biscuit bake dots
          ctx.fillStyle = WOOD_DARK;
          ctx.beginPath();
          ctx.arc(-3.2, 8.5, 1, 0, Math.PI * 2);
          ctx.arc(3.2, 8.5, 1, 0, Math.PI * 2);
          ctx.arc(0, 12.2, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Cheeky held golden biscuit crumb + tiny paws
        ctx.fillStyle = '#E9B368';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 9.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = furColor;
        ctx.beginPath();
        ctx.arc(-5.5, 9.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.5, 9.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Headgear: Golden Crown or Tiny Puffy Baker Hat!
      if (isCrown) {
        ctx.save();
        ctx.translate(0, -18);
        ctx.fillStyle = '#FFD94A';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-9.5, 2);
        ctx.lineTo(-11.5, -9);
        ctx.lineTo(-4.5, -4);
        ctx.lineTo(0, -12);
        ctx.lineTo(4.5, -4);
        ctx.lineTo(11.5, -9);
        ctx.lineTo(9.5, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ruby crown gem
        ctx.fillStyle = ROSE_DEEP;
        ctx.beginPath();
        ctx.arc(0, -2.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isBoss) {
        // Puffy white Baker Toque Hat (tilts jaunty once cracked!)
        ctx.save();
        ctx.translate(tin.cracked ? 2.5 : 0, -17);
        ctx.rotate(tin.cracked ? 0.24 : -0.04);
        ctx.fillStyle = CREAM;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        // Pleated cloud top
        ctx.beginPath();
        ctx.arc(-6, -8, 6, 0, Math.PI * 2);
        ctx.arc(6, -8, 6, 0, Math.PI * 2);
        ctx.arc(0, -10.5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-7, -9, 14, 7);
        // Toque band
        drawComicRect(ctx, -8.5, -3.5, 17, 5.5, 2, '#FFF2D6', INK, 1.7, 0);
        ctx.restore();
      }

      // Bonk halo star
      if (tin.phase === 'bonked') {
        drawFourPointStar(ctx, -12, -24, 5, BUTTER, INK, 1.2);
        drawFourPointStar(ctx, 13, -22, 4.2, ROSE, INK, 1.2);
      }
    }

    ctx.restore();
  }

  function drawTin(ctx, tin, nowSec) {
    const squish = tin.tinBounce > 0 ? Math.sin(tin.tinBounce * Math.PI) * 2.2 : 0;
    const tx = tin.x;
    const ty = tin.y + squish * 0.5;

    // Solid comic offset tin shadow
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(tx + 2, ty + 31, 35, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back rim & dark inner pantry tin opening
    ctx.fillStyle = tin.tint;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 3, 33, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4A3328';
    ctx.beginPath();
    ctx.ellipse(tx, ty + 3.5, 27.5, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Critter emerges from inside the tin opening
    drawCritter(ctx, tin, nowSec);

    // Front cylindrical tin body + curved front rim lip covering lower critter torso
    ctx.fillStyle = tin.tint;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tx - 32, ty + 4);
    ctx.lineTo(tx - 30, ty + 27);
    ctx.quadraticCurveTo(tx, ty + 36, tx + 30, ty + 27);
    ctx.lineTo(tx + 32, ty + 4);
    ctx.quadraticCurveTo(tx, ty + 13.5, tx - 32, ty + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular enamel highlight stripe on left side of tin
    ctx.fillStyle = 'rgba(255, 253, 247, 0.52)';
    roundRectPath(ctx, tx - 25, ty + 10, 5.5, 15, 2.5);
    ctx.fill();

    // Rolled metallic upper front lip
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty + 3, 32.5, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();

    // Cream vintage pantry label plaque
    drawComicRect(ctx, tx - 20, ty + 13, 40, 13, 4.5, CREAM_WARM, INK, 1.5, 0);
    ctx.fillStyle = INK;
    ctx.font = `800 8px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tin.label, tx, ty + 19.8);
  }

  const KEY_TO_TIN = {
    Digit1: 0, Digit2: 1, Digit3: 2,
    Digit4: 3, Digit5: 4, Digit6: 5,
    Digit7: 6, Digit8: 7, Digit9: 8,
    KeyQ: 0, KeyW: 1, KeyE: 2,
    KeyA: 3, KeyS: 4, KeyD: 5,
    KeyZ: 6, KeyX: 7, KeyC: 8,
  };

  return createArcadeRunner(canvas, callbacks, {
    gameId: 'mouseBoop',
    feverDuration: 7.5,
    feverRimOpts: SHARED_FEVER_RIM_OPTS,
    coopBannerOpts: SHARED_COOP_BANNER_OPTS,
    updateWhileFinishing: true,
    onInit(api) {
      backdrop = api.backdrop((bctx, bw, bh) => {
        const g = bctx.createLinearGradient(0, 0, 0, bh);
        g.addColorStop(0, '#FFF6EA');
        g.addColorStop(0.35, '#F9E8D0');
        g.addColorStop(1, '#E7CEAE');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, bw, bh);

        // Cozy bakery beadboard vertical grooves on upper wall
        bctx.strokeStyle = 'rgba(110, 80, 65, 0.11)';
        bctx.lineWidth = 1.5;
        for (let x = 22; x < bw; x += 28) {
          bctx.beginPath();
          bctx.moveTo(x, 0);
          bctx.lineTo(x, 96);
          bctx.stroke();
        }

        // Wooden pantry shelf molding at y = 96
        drawComicRect(bctx, -4, 92, bw + 8, 12, 2, '#D9A978', INK, 2, 0);

        // Subtle gingham pantry mat on counter
        drawComicRect(bctx, 14, 114, bw - 28, 274, 18, '#FBF0DF', INK, 2.2, 3);
        bctx.fillStyle = 'rgba(226, 130, 92, 0.08)';
        for (let r = 0; r < 9; r += 1) {
          for (let c = 0; c < 10; c += 1) {
            if ((r + c) % 2 === 0) {
              bctx.fillRect(22 + c * 30, 122 + r * 29, 15, 15);
            }
          }
        }
      });

      api.emitProgress({
        score: 0,
        combo: 0,
        canCollectEarly: false,
        statusText: 'Score: 0',
        hintText: 'Boop round-eared biscuit mice! Leave pointy-eared kittens asleep!',
      });
    },
    onDown(x, y, _e, api) {
      let bestTin = null;
      let bestDist = 45;
      for (let i = 0; i < tins.length; i += 1) {
        const t = tins[i];
        const d = Math.hypot(x - t.x, y - (t.y - 4));
        if (d < bestDist) {
          bestDist = d;
          bestTin = t;
        }
      }
      if (bestTin) {
        handleTinTap(bestTin, api);
      }
    },
    onKeyDown(e, api) {
      if (e.repeat) return;
      const idx = KEY_TO_TIN[e.code];
      if (idx !== undefined && tins[idx]) {
        handleTinTap(tins[idx], api);
      }
    },
    onUpdate(dt, api) {
      elapsed += dt;
      if (!api.isFinishing()) {
        timeLeft = Math.max(0, timeLeft - dt);
      }

      // Advance tin tweens
      for (let i = 0; i < tins.length; i += 1) {
        const t = tins[i];
        if (t.graceT > 0) t.graceT = Math.max(0, t.graceT - dt);
        if (t.wobbleT > 0) t.wobbleT = Math.max(0, t.wobbleT - dt);
        if (t.tinBounce > 0) t.tinBounce = Math.max(0, t.tinBounce - dt * 5.2);

        if (!t.kind) continue;
        t.phaseT += dt;
        if (t.phase === 'rising') {
          t.peek = clamp(easeOutBack(t.phaseT / 0.14), 0, 1.12);
          if (t.phaseT >= 0.14) {
            t.phase = 'up';
            t.phaseT = 0;
            t.peek = 1;
          }
        } else if (t.phase === 'up') {
          t.peek = 1;
          if (t.phaseT >= t.stayDur) {
            t.phase = 'sinking';
            t.phaseT = 0;
          }
        } else if (t.phase === 'sinking') {
          t.peek = clamp(1 - t.phaseT / 0.15, 0, 1);
          if (t.phaseT >= 0.15) {
            t.kind = null;
            t.phase = 'idle';
            t.peek = 0;
            t.graceT = Math.max(t.graceT, 0.16);
          }
        } else if (t.phase === 'bonked' || t.phase === 'catShoo') {
          const dur = t.phase === 'bonked' ? 0.22 : 0.26;
          t.peek = t.phaseT < dur * 0.45 ? 1 : clamp(1 - (t.phaseT - dur * 0.45) / (dur * 0.55), 0, 1);
          if (t.phaseT >= dur) {
            t.kind = null;
            t.phase = 'idle';
            t.peek = 0;
          }
        }
      }

      if (api.isFinishing()) return;

      // Progressive speed ramp + occasional twin-peek wave
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const freeTins = [];
        for (let i = 0; i < tins.length; i += 1) {
          if (!tins[i].kind && tins[i].graceT <= 0.02) {
            freeTins.push(tins[i]);
          }
        }
        if (freeTins.length > 0) {
          const pick = freeTins[Math.floor(Math.random() * freeTins.length)];
          spawnCritterInTin(pick, false, api.fever.active);

          // Twin spawn chance ramps up in second half or Fever
          if (
            freeTins.length >= 3 &&
            (api.fever.active || (elapsed > 14 && Math.random() < 0.34))
          ) {
            let second = freeTins[Math.floor(Math.random() * freeTins.length)];
            if (second === pick) {
              second = freeTins[(freeTins.indexOf(pick) + 1) % freeTins.length];
            }
            if (second && second !== pick) {
              spawnCritterInTin(second, true, api.fever.active);
            }
          }
        }
        const progress = clamp(elapsed / ROUND_DURATION, 0, 1);
        const baseInterval = 0.74 - progress * 0.34;
        spawnTimer = Math.max(0.32, (api.fever.active ? baseInterval * 0.8 : baseInterval));
      }

      if (timeLeft <= 0) {
        api.sfx('celebrate');
        api.haptic('win');
        api.popup(W / 2, 185, 'TIME UP!', INK, { bg: BUTTER, fontSize: 13 });
        api.finishAfter(0.55, () => buildMouseReward(api));
      }
    },
    onDraw(ctx, _renderDt, api) {
      backdrop?.draw(ctx, api.dpr);

      for (let i = 0; i < tins.length; i += 1) {
        drawTin(ctx, tins[i], elapsed);
      }

      drawArcadeHud(ctx, {
        leftText: `Score: ${score}`,
        midText: combo >= 2 ? `x${combo} BOOP` : '',
        midBg: api.fever.active ? '#FFD55A' : BUTTER,
        rightText: `${Math.max(0, Math.ceil(timeLeft))}s`,
        progress: timeLeft / ROUND_DURATION,
        progressColor: SAGE,
      });
    },
    buildReward: buildMouseReward,
  }, coopOption);
}

/* ============================================================================
   7. POSTCARD MEMORY PAIR (2-Round Wax-Seal Travel & Bakery Stamp Flip)
   Thresholds: [220, 480, 780], Material: 'yarn'
   ============================================================================ */
export function startMemoryPairGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [220, 480, 780];
  const STREAK_MULTS = [1.0, 1.5, 2.0, 2.5];

  // 12 Illustrated Wax-Seal Travel & Bakery Stamps + #12 Wild Heart Bonus Stamp
  const STAMPS = [
    { id: 0, label: 'Croissant', seal: '#F3B35E', paper: '#FFF6E6' },
    { id: 1, label: 'Teacup',    seal: '#E994A8', paper: '#FFF2F6' },
    { id: 2, label: 'Sakura',    seal: '#F5A6BC', paper: '#FFF4F8' },
    { id: 3, label: 'Eiffel',    seal: '#88B8DC', paper: '#EFF7FC' },
    { id: 4, label: 'Lantern',   seal: '#EA865E', paper: '#FFF3EC' },
    { id: 5, label: 'Matcha',    seal: '#88BF74', paper: '#F1F9EC' },
    { id: 6, label: 'Honey Jar', seal: '#F0BA48', paper: '#FFF9E5' },
    { id: 7, label: 'Postcard',  seal: '#92C7BE', paper: '#EFFAF7' },
    { id: 8, label: 'Compass',   seal: '#B29CD9', paper: '#F6F1FC' },
    { id: 9, label: 'Star',      seal: '#F5CA52', paper: '#FFF9E6' },
    { id: 10, label: 'Tart',     seal: '#DC748E', paper: '#FFF1F5' },
    { id: 11, label: 'Cat Paw',  seal: '#D99E76', paper: '#FDF4EC' },
    { id: 12, label: 'Wild',     seal: '#FF6B8E', paper: '#FFF0CB', wild: true },
  ];

  let round = 1; // Round 1: 4x3 (6 pairs) -> Round 2: 4x4 (8 pairs + Wild Heart)
  let deck = [];
  let openIndices = [];
  let phase = 'peek'; // 'peek' | 'play' | 'mismatch' | 'roundClear'
  let phaseTimer = 0.9;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let roundPairs = 0;
  let roundTargetPairs = 6;
  let totalPairsMatched = 0;
  let roundMoves = 0;
  let totalMoves = 0;
  let roundElapsed = 0;
  let totalElapsed = 0;
  let usedRound1Ids = [];
  let rng = createSeededRandom(Date.now());
  let backdrop = null;

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function setupRound(roundNum) {
    round = roundNum;
    openIndices = [];
    roundPairs = 0;
    roundMoves = 0;
    roundElapsed = 0;
    phase = 'peek';
    phaseTimer = 0.9; // 0.9s opening peek so skilled players can memorize fast!

    let chosenIds = [];
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    if (roundNum === 1) {
      roundTargetPairs = 6;
      shuffleArray(pool);
      chosenIds = pool.slice(0, 6);
      usedRound1Ids = chosenIds.slice();
    } else {
      roundTargetPairs = 8;
      // Prefer unseen stamps first so players enjoy all 12 illustrated stamps!
      const unseen = pool.filter((id) => !usedRound1Ids.includes(id));
      const seen = pool.filter((id) => usedRound1Ids.includes(id));
      shuffleArray(unseen);
      shuffleArray(seen);
      chosenIds = unseen.concat(seen).slice(0, 7);
      chosenIds.push(12); // Add the Wild Heart Bonus Stamp pair!
    }

    const rawCards = [];
    for (let i = 0; i < chosenIds.length; i += 1) {
      const sid = chosenIds[i];
      rawCards.push({ stampId: sid }, { stampId: sid });
    }
    shuffleArray(rawCards);

    deck = rawCards.map((item, idx) => ({
      idx,
      stampId: item.stampId,
      open: true, // Open during the 0.9s opening peek
      matched: false,
      flip: 1, // 1 = face-up, 0 = face-down
      flipDelay: 0,
      matchPop: 0,
      shakeT: 0,
    }));
  }

  function getGridMetrics() {
    const cols = 4;
    const rows = round === 1 ? 3 : 4;
    const cw = 68;
    const ch = round === 1 ? 82 : 66;
    const gapX = 9;
    const gapY = round === 1 ? 11 : 8;
    const ox = Math.round((W - (cols * cw + (cols - 1) * gapX)) / 2);
    const oy = round === 1 ? 96 : 82;
    return { cols, rows, cw, ch, gapX, gapY, ox, oy };
  }

  function drawStampIcon(ctx, id) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.75;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (id) {
      case 0: {
        // Croissant: flaky golden crescent pastry
        ctx.fillStyle = '#F6BC5E';
        ctx.beginPath();
        ctx.arc(0, 2, 11.5, Math.PI * 0.95, Math.PI * 2.05, false);
        ctx.quadraticCurveTo(7, 8, 4.5, 4);
        ctx.arc(0, 3, 5.2, 0, Math.PI, true);
        ctx.quadraticCurveTo(-7, 8, -11.4, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, -7.5);
        ctx.lineTo(-3, -2.5);
        ctx.moveTo(5, -7.5);
        ctx.lineTo(3, -2.5);
        ctx.stroke();
        break;
      }
      case 1: {
        // Teacup: porcelain cup + handle + saucer + steam curl
        ctx.beginPath();
        ctx.moveTo(9, -3);
        ctx.arc(10.5, 0, 3.6, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.moveTo(-9, -5);
        ctx.lineTo(9, -5);
        ctx.quadraticCurveTo(8, 6, 0, 6);
        ctx.quadraticCurveTo(-8, 6, -9, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-11, 8.5);
        ctx.lineTo(11, 8.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-2, -8.5);
        ctx.quadraticCurveTo(-4, -11.5, -1, -13.5);
        ctx.moveTo(3, -8);
        ctx.quadraticCurveTo(1, -11, 4, -13);
        ctx.stroke();
        break;
      }
      case 2: {
        // Sakura: 5-petal cherry blossom
        ctx.fillStyle = '#FFD7E4';
        for (let p = 0; p < 5; p += 1) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 5 - Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-5, -6, -3, -11.5);
          ctx.lineTo(0, -9.5);
          ctx.lineTo(3, -11.5);
          ctx.quadraticCurveTo(5, -6, 0, 0);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = BUTTER;
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 3: {
        // Eiffel: Parisian tower silhouette
        ctx.fillStyle = '#FCE6B8';
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(3, -2);
        ctx.lineTo(9.5, 11);
        ctx.lineTo(5, 11);
        ctx.arc(0, 11, 5, 0, Math.PI, true);
        ctx.lineTo(-9.5, 11);
        ctx.lineTo(-3, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, 2);
        ctx.lineTo(5, 2);
        ctx.moveTo(-3.2, -3.5);
        ctx.lineTo(3.2, -3.5);
        ctx.stroke();
        break;
      }
      case 4: {
        // Lantern: glowing market paper lantern + tassel
        ctx.fillStyle = '#FFD480';
        ctx.beginPath();
        ctx.ellipse(0, -1, 9.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -1, 4.5, 8.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        drawComicRect(ctx, -4.5, -11.5, 9, 2.8, 1, INK, INK, 1, 0);
        drawComicRect(ctx, -4.5, 7, 9, 2.6, 1, INK, INK, 1, 0);
        ctx.beginPath();
        ctx.moveTo(0, 9.6);
        ctx.lineTo(0, 13.5);
        ctx.stroke();
        break;
      }
      case 5: {
        // Matcha: tea bowl with twin tea leaf sprout
        ctx.fillStyle = '#C9E8B2';
        ctx.beginPath();
        ctx.arc(0, 1, 9.5, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#79B862';
        ctx.beginPath();
        ctx.ellipse(-3.5, -5.5, 4.8, 2.6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(3.5, -5.5, 4.8, 2.6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 6: {
        // Honey Jar: chubby glass pot + golden drip + cloth lid
        ctx.fillStyle = '#FFD55E';
        roundRectPath(ctx, -8, -4, 16, 14, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CREAM;
        roundRectPath(ctx, -9.5, -8.5, 19, 5, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF3BE';
        roundRectPath(ctx, -4.5, 0.5, 9, 5.5, 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 7: {
        // Postcard: airmail envelope with heart wax seal
        ctx.fillStyle = CREAM;
        roundRectPath(ctx, -10.5, -7.5, 21, 15, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-10, -6.5);
        ctx.lineTo(0, 1.5);
        ctx.lineTo(10, -6.5);
        ctx.stroke();
        ctx.fillStyle = ROSE_DEEP;
        ctx.beginPath();
        ctx.arc(0, 1.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 8: {
        // Compass: 4-point travel compass rose
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawFourPointStar(ctx, 0, 0, 8.5, BUTTER, INK, 1.4);
        ctx.fillStyle = ROSE_DEEP;
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 9: {
        // Star: plump 5-point shooting star
        ctx.fillStyle = '#FFE26A';
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
          const a = (Math.PI * i) / 5 - Math.PI / 2;
          const r = i % 2 === 0 ? 11 : 5.2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 10: {
        // Berry Tart: fluted tart shell + cream + 3 berries
        ctx.fillStyle = '#EAB572';
        ctx.beginPath();
        ctx.moveTo(-10.5, 2);
        ctx.lineTo(10.5, 2);
        ctx.lineTo(7.5, 9.5);
        ctx.lineTo(-7.5, 9.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(0, 2, 8.2, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ROSE_DEEP;
        for (const bx of [-4.2, 0, 4.2]) {
          ctx.beginPath();
          ctx.arc(bx, bx === 0 ? -5.5 : -3, 2.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 11: {
        // Cat Paw: soft palm bean + 3 toe beans
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F294AA';
        ctx.beginPath();
        ctx.ellipse(0, 3.2, 4.6, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (const [bx, by] of [[-5, -3], [0, -5.2], [5, -3]]) {
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 12:
      default: {
        // Wild Heart Bonus Stamp: crowned golden-rose heart crest!
        ctx.fillStyle = '#FFE36E';
        ctx.beginPath();
        ctx.moveTo(-5, -8);
        ctx.lineTo(-6, -13);
        ctx.lineTo(-2, -10.5);
        ctx.lineTo(0, -14);
        ctx.lineTo(2, -10.5);
        ctx.lineTo(6, -13);
        ctx.lineTo(5, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FF7092';
        ctx.beginPath();
        ctx.moveTo(0, 10.5);
        ctx.bezierCurveTo(-13, 3, -12, -8, -4.5, -7.5);
        ctx.bezierCurveTo(-1, -7.5, 0, -3.5, 0, -3.5);
        ctx.bezierCurveTo(0, -3.5, 1, -7.5, 4.5, -7.5);
        ctx.bezierCurveTo(12, -8, 13, 3, 0, 10.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  function drawPostcardTile(ctx, card, x, y, w, h, nowSec) {
    const stamp = STAMPS[card.stampId] || STAMPS[0];
    const angle = card.flip * Math.PI;
    const scaleX = Math.max(0.05, Math.abs(Math.cos(angle)));
    const showFront = card.flip >= 0.5;
    const popScale = card.matchPop > 0 ? 1 + Math.sin(card.matchPop * Math.PI) * 0.11 : 1;
    const shakeX = card.shakeT > 0 ? Math.sin(card.shakeT * 46) * 3.5 : 0;

    ctx.save();
    ctx.translate(x + w / 2 + shakeX, y + h / 2);
    ctx.scale(scaleX * popScale, popScale);

    // Solid comic card shadow
    roundRectPath(ctx, -w / 2 + 2, -h / 2 + 2.5, w, h, 10);
    ctx.fillStyle = INK;
    ctx.fill();

    if (!showFront) {
      // Face-down card back: warm kraft postcard with airmail corner ticks & wax seal
      roundRectPath(ctx, -w / 2, -h / 2, w, h, 10);
      ctx.fillStyle = '#E8CDAE';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Inner stitched postcard frame
      roundRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 6);
      ctx.strokeStyle = 'rgba(59, 40, 32, 0.28)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Center rose wax seal emblem
      ctx.fillStyle = ROSE;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawFourPointStar(ctx, 0, 0, 5.5, CREAM, INK, 1.1);
    } else {
      // Face-up card front: crisp illustrated wax-seal stamp
      const bgFill = card.matched
        ? (stamp.wild ? '#FFF2B8' : '#ECF8E4')
        : stamp.paper;
      roundRectPath(ctx, -w / 2, -h / 2, w, h, 10);
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.lineWidth = stamp.wild ? 2.4 : 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Perforated inner postage border
      ctx.save();
      ctx.setLineDash([3, 3]);
      roundRectPath(ctx, -w / 2 + 4.5, -h / 2 + 4.5, w - 9, h - 9, 6);
      ctx.strokeStyle = stamp.wild ? HONEY_DEEP : 'rgba(59, 40, 32, 0.26)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();

      // Colored wax-seal circle behind illustration
      const sealY = h >= 76 ? -5 : -3;
      const sealR = h >= 76 ? 19.5 : 17.5;
      ctx.fillStyle = stamp.seal;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, sealY, sealR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(0, sealY);
      if (h < 76) ctx.scale(0.9, 0.9);
      drawStampIcon(ctx, stamp.id);
      ctx.restore();

      // Stamp caption at bottom of taller cards or subtle label
      ctx.fillStyle = INK;
      ctx.font = `800 ${h >= 76 ? 8.5 : 7.8}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stamp.wild ? 'WILD FEVER' : stamp.label.toUpperCase(), 0, h / 2 - (h >= 76 ? 11 : 8.5));

      if (stamp.wild && !card.matched) {
        const pulse = 0.7 + 0.3 * Math.sin(nowSec * 6);
        drawFourPointStar(ctx, w / 2 - 11, -h / 2 + 11, 4.5 * pulse, BUTTER, INK, 1.1);
      }

      if (card.matched) {
        // Sage matched badge dot in top-right
        ctx.fillStyle = stamp.wild ? BUTTER : SAGE;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w / 2 - 10, -h / 2 + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w / 2 - 12.6, -h / 2 + 10);
        ctx.lineTo(w / 2 - 10.4, -h / 2 + 12.2);
        ctx.lineTo(w / 2 - 7.3, -h / 2 + 8);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function buildMemoryReward(api) {
    // Unified score used for BOTH finishEarly and natural completion; score < 220 = 0 stars!
    const headline =
      score >= THRESHOLDS[2]
        ? 'Postcard Archivist Laureate!'
        : score >= THRESHOLDS[1]
          ? 'Sharp Wax-Seal Collector!'
          : score >= THRESHOLDS[0]
            ? 'Sweet Stamp Matcher!'
            : 'Warm Stamp Practice!';
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'yarn',
      bestCombo: bestStreak,
      headline,
      summary: `${totalPairsMatched}/14 pairs in ${totalMoves} flips | Best x${STREAK_MULTS[Math.min(3, Math.max(0, bestStreak - 1))]} streak`,
    });
  }

  function flipCardAt(index, api) {
    if (phase !== 'play') return;
    const card = deck[index];
    if (!card || card.open || card.matched || openIndices.length >= 2) return;

    card.open = true;
    card.flipDelay = 0;
    openIndices.push(index);
    api.sfx('paper');
    api.haptic('tap');

    const { cols, cw, ch, gapX, gapY, ox, oy } = getGridMetrics();
    const r = Math.floor(index / cols);
    const c = index % cols;
    const cx = ox + c * (cw + gapX) + cw / 2;
    const cy = oy + r * (ch + gapY) + ch / 2;

    if (card.stampId === 12 && openIndices.length === 1) {
      api.popup(cx, cy - 22, 'WILD HEART?', ROSE_DEEP, { bg: '#FFF0CB', fontSize: 10, life: 0.7 });
    }

    if (openIndices.length < 2) return;

    roundMoves += 1;
    totalMoves += 1;
    const [aIdx, bIdx] = openIndices;
    const cardA = deck[aIdx];
    const cardB = deck[bIdx];

    if (cardA.stampId === cardB.stampId) {
      // Match!
      cardA.matched = true;
      cardB.matched = true;
      cardA.matchPop = 1;
      cardB.matchPop = 1;
      openIndices = [];
      roundPairs += 1;
      totalPairsMatched += 1;

      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      const streakMult = STREAK_MULTS[Math.min(STREAK_MULTS.length - 1, streak - 1)];

      // Efficiency factor prevents 999-move blind clicking from farming free stars
      const excessMoves = Math.max(0, roundMoves - roundTargetPairs);
      const efficiency = Math.max(0.32, 1 - excessMoves * 0.06);
      const isWild = cardA.stampId === 12;

      if (isWild) {
        // Wild Heart Bonus Stamp triggers INSTANT FEVER!
        api.addFever(100, { x: W / 2, y: 84, text: 'WILD HEART FEVER!' });
        api.sendCheer('Wild Heart Fever!', { kind: 'fever' });
      } else {
        api.addFever(14 + streak * 4, { x: W / 2, y: 84 });
      }

      const basePts = isWild ? 58 : 30;
      const pts = Math.max(8, Math.round(basePts * streakMult * efficiency * api.feverMult()));
      score += pts;

      if (isWild) {
        api.sfx('perfectHit');
        api.haptic('fever');
      } else {
        api.sfx('comboStep', streak);
        api.haptic('pop');
      }

      const ar = Math.floor(aIdx / cols);
      const ac = aIdx % cols;
      const ax = ox + ac * (cw + gapX) + cw / 2;
      const ay = oy + ar * (ch + gapY) + ch / 2;
      api.burst(ax, ay, isWild ? 16 : 9, [ROSE, BUTTER, CREAM], {
        shapes: isWild ? ['heart', 'star'] : ['star', 'petal'],
        speed: 58,
      });
      api.burst(cx, cy, isWild ? 16 : 9, [SAGE, BUTTER, ROSE], {
        shapes: isWild ? ['heart', 'star'] : ['star', 'petal'],
        speed: 58,
      });

      const multTag = streakMult > 1 ? ` (${streakMult}x)` : '';
      api.popup(
        cx,
        cy - 18,
        isWild ? `WILD HEART! +${pts}` : `MATCH! +${pts}${multTag}`,
        isWild ? ROSE_DEEP : SAGE_DEEP,
        { bg: isWild ? '#FFE688' : SAGE_SOFT, fontSize: 11.5 }
      );

      // Check round completion!
      if (roundPairs >= roundTargetPairs) {
        const parMoves = round === 1 ? 9 : 13;
        const parSec = round === 1 ? 22 : 34;
        // Par move + speed bonus scales to 0 if excessive moves were used
        const moveBonus = Math.max(0, (parMoves + 3 - roundMoves) * 14);
        const speedBonus = roundMoves <= roundTargetPairs * 2.2
          ? Math.max(0, Math.round((parSec - roundElapsed) * 3.2))
          : 0;
        const clearBase = roundMoves <= roundTargetPairs * 2.4 ? (round === 1 ? 38 : 62) : 0;
        const parTotal = clearBase + moveBonus + speedBonus;
        score += parTotal;

        if (round === 1) {
          phase = 'roundClear';
          phaseTimer = 0.85;
          api.sfx('celebrate');
          api.haptic('celebrate');
          api.popup(
            W / 2,
            195,
            parTotal > 0 ? `ROUND 1 CLEAR! +${parTotal}` : 'ROUND 1 CLEAR!',
            INK,
            { bg: BUTTER, fontSize: 12.5, life: 0.9 }
          );
          api.burst(W / 2, 195, 22, [BUTTER, ROSE, MINT, LAVENDER], {
            shapes: ['star', 'heart', 'petal'],
            speed: 92,
          });
        } else {
          api.sfx('celebrate');
          api.haptic('win');
          api.popup(
            W / 2,
            195,
            parTotal > 0 ? `ALL STAMPS! +${parTotal}` : 'ALL STAMPS MATCHED!',
            INK,
            { bg: '#FFE27A', fontSize: 12.5, life: 0.95 }
          );
          api.burst(W / 2, 195, 28, [BUTTER, ROSE, MINT, CREAM], {
            shapes: ['star', 'heart'],
            speed: 102,
          });
          api.emitProgress({
            score,
            combo: streak,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Score: ${score} | All 14 Pairs!`,
            hintText: 'Complete postcard stamp album!',
          });
          api.finishAfter(0.8, () => buildMemoryReward(api));
          return;
        }
      }

      api.emitProgress({
        score,
        combo: streak,
        canCollectEarly: score >= THRESHOLDS[0] || totalPairsMatched >= 4,
        statusText: `Score: ${score} | R${round}: ${roundPairs}/${roundTargetPairs}`,
        hintText: streak >= 2
          ? `x${streakMult} Memory Streak! Keep matching back to back!`
          : round === 2
            ? 'Find the Wild Heart pair for instant Fever!'
            : 'Chain consecutive matches up to 2.5x!',
      });
    } else {
      // Mismatch!
      streak = 0;
      phase = 'mismatch';
      phaseTimer = 0.56;
      cardA.shakeT = 0.34;
      cardB.shakeT = 0.34;
      api.sfx('woodClick');
      api.haptic('soft');
      api.emitProgress({
        score,
        combo: 0,
        canCollectEarly: score >= THRESHOLDS[0] || totalPairsMatched >= 4,
        statusText: `Score: ${score} | Moves: ${totalMoves}`,
        hintText: 'Remember those two wax seals for your next flip!',
      });
    }
  }

  return createArcadeRunner(canvas, callbacks, {
    gameId: 'memoryPair',
    feverDuration: 9.0,
    feverRimOpts: SHARED_FEVER_RIM_OPTS,
    coopBannerOpts: SHARED_COOP_BANNER_OPTS,
    updateWhileFinishing: true,
    onInit(api) {
      if (api.coop.enabled && api.coop.seed > 0) {
        rng = createSeededRandom(api.coop.seed);
      }
      backdrop = api.backdrop((bctx, bw, bh) => {
        const g = bctx.createLinearGradient(0, 0, 0, bh);
        g.addColorStop(0, '#FBF3E5');
        g.addColorStop(1, '#EAD6B8');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, bw, bh);

        // Travel album linen desk mat with diagonal airmail trim along bottom edge
        drawComicRect(bctx, 11, 74, bw - 22, 314, 16, '#F5E8D3', INK, 2.2, 3);

        // Subtle airmail red/blue chevrons along bottom border of album mat
        bctx.save();
        roundRectPath(bctx, 13, 76, bw - 26, 310, 14);
        bctx.clip();
        for (let i = 0; i < 18; i += 1) {
          bctx.fillStyle = i % 2 === 0 ? 'rgba(216, 95, 122, 0.25)' : 'rgba(79, 152, 188, 0.25)';
          bctx.beginPath();
          const sx = 12 + i * 20;
          bctx.moveTo(sx, 381);
          bctx.lineTo(sx + 10, 381);
          bctx.lineTo(sx + 5, 387);
          bctx.lineTo(sx - 5, 387);
          bctx.closePath();
          bctx.fill();
        }
        bctx.restore();
      });

      setupRound(1);
      api.emitProgress({
        score: 0,
        combo: 0,
        canCollectEarly: false,
        statusText: 'Round 1/2 | Quick Peek!',
        hintText: 'Memorize the 6 wax-seal stamp pairs during the 0.9s peek!',
      });
    },
    onDown(x, y, _e, api) {
      if (phase !== 'play') return;
      const { cols, cw, ch, gapX, gapY, ox, oy } = getGridMetrics();
      for (let i = 0; i < deck.length; i += 1) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = ox + c * (cw + gapX);
        const cy = oy + r * (ch + gapY);
        if (x >= cx && x <= cx + cw && y >= cy && y <= cy + ch) {
          flipCardAt(i, api);
          break;
        }
      }
    },
    onUpdate(dt, api) {
      totalElapsed += dt;
      if (phase === 'play' || phase === 'mismatch') {
        roundElapsed += dt;
      }

      // Smooth 3D scaleX card flip & pop tweens
      for (let i = 0; i < deck.length; i += 1) {
        const c = deck[i];
        if (c.flipDelay > 0) {
          c.flipDelay = Math.max(0, c.flipDelay - dt);
        } else {
          const target = c.open || c.matched ? 1 : 0;
          if (c.flip < target) {
            c.flip = Math.min(1, c.flip + dt * 7.4);
          } else if (c.flip > target) {
            c.flip = Math.max(0, c.flip - dt * 7.4);
          }
        }
        if (c.matchPop > 0) c.matchPop = Math.max(0, c.matchPop - dt * 4.2);
        if (c.shakeT > 0) c.shakeT = Math.max(0, c.shakeT - dt);
      }

      if (api.isFinishing()) return;

      if (phase === 'peek') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          phase = 'play';
          for (let i = 0; i < deck.length; i += 1) {
            deck[i].open = false;
            deck[i].flipDelay = (i % 4) * 0.035 + Math.floor(i / 4) * 0.03;
          }
          api.sfx('paper');
          api.emitProgress({
            score,
            combo: streak,
            canCollectEarly: score >= THRESHOLDS[0] || totalPairsMatched >= 4,
            statusText: `Score: ${score} | R${round}: 0/${roundTargetPairs}`,
            hintText: round === 2
              ? 'Round 2! Match the Wild Heart stamp for instant Fever!'
              : 'Flip matching wax-seal stamps to build up to 2.5x streak!',
          });
        }
      } else if (phase === 'mismatch') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          for (let i = 0; i < openIndices.length; i += 1) {
            const card = deck[openIndices[i]];
            if (card && !card.matched) card.open = false;
          }
          openIndices = [];
          phase = 'play';
        }
      } else if (phase === 'roundClear') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          setupRound(2);
          api.sfx('paper');
          api.popup(W / 2, 92, 'ROUND 2: 4x4 + WILD HEART!', INK, { bg: '#FFE484', fontSize: 11.5 });
          api.emitProgress({
            score,
            combo: streak,
            canCollectEarly: score >= THRESHOLDS[0] || totalPairsMatched >= 4,
            statusText: `Score: ${score} | R2 Peek!`,
            hintText: 'Quick 0.9s peek! Spot the Wild Heart pair!',
          });
        }
      }
    },
    onDraw(ctx, _renderDt, api) {
      backdrop?.draw(ctx, api.dpr);

      const { cols, cw, ch, gapX, gapY, ox, oy } = getGridMetrics();
      for (let i = 0; i < deck.length; i += 1) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = ox + c * (cw + gapX);
        const y = oy + r * (ch + gapY);
        drawPostcardTile(ctx, deck[i], x, y, cw, ch, totalElapsed);
      }

      const activeMult = STREAK_MULTS[Math.min(STREAK_MULTS.length - 1, Math.max(0, streak - 1))];
      const midBadge =
        phase === 'peek'
          ? 'PEEK!'
          : streak >= 2
            ? `${activeMult}x STREAK`
            : `R${round}/2`;

      drawArcadeHud(ctx, {
        leftText: `Score: ${score}`,
        midText: midBadge,
        midBg: phase === 'peek' ? '#FFE27A' : streak >= 2 ? ROSE_SOFT : BUTTER_SOFT,
        rightText: `${roundPairs}/${roundTargetPairs} | ${totalMoves}m`,
        progress: phase === 'peek' ? phaseTimer / 0.9 : roundPairs / roundTargetPairs,
        progressColor: phase === 'peek' ? HONEY : SAGE,
      });
    },
    buildReward: buildMemoryReward,
  }, coopOption);
}

/* ============================================================================
   8. STEPPING-STONE CREEK (Lily-Pad & Tea-Tray Hopper to Sunny Meadow)
   Thresholds: [180, 420, 720], Material: 'oak'
   ============================================================================ */
export function startCreekHopGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [180, 420, 720];
  const FINISH_ROW = 30;
  const LANE_H = 38;
  const PLAYER_BASE_Y = 278;
  const HOP_STEP_X = 54;
  const HOP_DUR = 0.135;

  // 3 Tactile Bottom Comic Hop Buttons (<, ^, >)
  const HOP_BUTTONS = [
    { id: 'left',  dx: -HOP_STEP_X, dr: 0,  x: 16,  y: 354, w: 90,  h: 36, label: 'LEFT' },
    { id: 'up',    dx: 0,           dr: 1,  x: 115, y: 354, w: 110, h: 36, label: 'HOP UP' },
    { id: 'right', dx: HOP_STEP_X,  dr: 0,  x: 234, y: 354, w: 90,  h: 36, label: 'RIGHT' },
  ];

  let rng = createSeededRandom(Date.now());
  const lanes = [];
  const ripples = []; // { x, row, age, life, maxR, color }

  let row = 0;
  let maxRow = 0;
  let playerX = W / 2;
  let facing = 0; // -1 left, 0 up, 1 right
  let score = 0;
  let hopCombo = 0;
  let bestCombo = 0;
  let paceTimer = 0;
  let collectiblesGot = 0;
  let elapsed = 0;
  let dunked = false;
  let finishedMeadow = false;
  let landSquash = 0;
  let btnPress = { left: 0, up: 0, right: 0 };
  let bufferedHop = null;
  let swipeStart = null;
  let backdrop = null;

  const hopAnim = {
    active: false,
    t: 0,
    fromX: W / 2,
    toX: W / 2,
    fromRow: 0,
    toRow: 0,
  };

  function makeLane(idx) {
    if (idx === 0 || idx === 1) {
      return { id: idx, type: 'grass', speed: 0, offset: 0, pads: [], item: null };
    }
    if (idx >= FINISH_ROW) {
      return { id: idx, type: 'meadow', speed: 0, offset: 0, pads: [], item: null };
    }
    if (idx % 5 === 0) {
      const hasBerry = rng() < 0.65;
      return {
        id: idx,
        type: 'grass',
        speed: 0,
        offset: 0,
        pads: [],
        item: hasBerry ? { kind: 'berry', x: 58 + rng() * (W - 116), got: false } : null,
      };
    }
    if (idx % 5 === 2 && idx < 26) {
      // Stationary mossy stepping stones across shallow brook
      const stoneXs = idx % 2 === 0 ? [62, 146, 224, 286] : [54, 122, 198, 276];
      const pickStone = Math.floor(rng() * stoneXs.length);
      return {
        id: idx,
        type: 'stones',
        speed: 0,
        offset: 0,
        stones: stoneXs,
        item: rng() < 0.6
          ? { kind: rng() < 0.4 ? 'lotus' : 'berry', stoneIdx: pickStone, got: false }
          : null,
      };
    }

    // Drifting water lane: either Lily Pads or Floating Wooden Tea-Trays!
    const isTray = idx % 3 === 1;
    const dir = idx % 2 === 0 ? 1 : -1;
    const difficulty = clamp(idx / FINISH_ROW, 0, 1);
    const speed = dir * ((isTray ? 46 : 38) + difficulty * 32 + (idx % 3) * 6);
    const period = 480;
    const count = isTray ? 3 : 4;
    const halfW = isTray ? 37 : 30;
    const hasCollectible = rng() < 0.58;
    const itemPadIdx = Math.floor(rng() * count);

    return {
      id: idx,
      type: isTray ? 'trays' : 'lily',
      speed,
      offset: rng() * period,
      period,
      count,
      halfW,
      item: hasCollectible
        ? { kind: rng() < 0.48 ? 'lotus' : 'berry', padIdx: itemPadIdx, got: false }
        : null,
    };
  }

  function ensureLanesUpTo(targetRow) {
    while (lanes.length <= targetRow + 10) {
      lanes.push(makeLane(lanes.length));
    }
  }

  function getPadCenterX(lane, k) {
    const spacing = lane.period / lane.count;
    const raw = (k * spacing + lane.offset) % lane.period;
    const wrapped = raw < 0 ? raw + lane.period : raw;
    return wrapped - 70;
  }

  function findSupportingPlatform(lane, x, extraGrace = 0) {
    if (!lane) return null;
    if (lane.type === 'grass' || lane.type === 'meadow') {
      return { kind: lane.type, cx: x, vx: 0 };
    }
    if (lane.type === 'stones') {
      for (let i = 0; i < lane.stones.length; i += 1) {
        const sx = lane.stones[i];
        if (Math.abs(x - sx) <= 27 + extraGrace) {
          return { kind: 'stone', cx: sx, vx: 0, idx: i };
        }
      }
      return null;
    }
    if (lane.type === 'lily' || lane.type === 'trays') {
      let best = null;
      let bestDist = Infinity;
      for (let k = 0; k < lane.count; k += 1) {
        const cx = getPadCenterX(lane, k);
        const dist = Math.abs(x - cx);
        if (dist <= lane.halfW + 4 + extraGrace && dist < bestDist) {
          bestDist = dist;
          best = { kind: lane.type, cx, vx: lane.speed, idx: k };
        }
      }
      return best;
    }
    return null;
  }

  function spawnRipple(x, rRow, maxR = 26, color = CREAM) {
    if (ripples.length >= 24) ripples.shift();
    ripples.push({ x, row: rRow, age: 0, life: 0.55, maxR, color });
  }

  function buildCreekReward(api) {
    const headline = finishedMeadow
      ? 'Sunny Meadow Crossing Champion!'
      : score >= THRESHOLDS[2]
        ? 'Master Creek Hopper!'
        : score >= THRESHOLDS[1]
          ? 'Nimble Lily-Pad Rider!'
          : score >= THRESHOLDS[0]
            ? 'Dry-Socks Creek Stroll!'
            : 'Splashy Creek Practice!';
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'oak',
      bestCombo,
      headline,
      summary: finishedMeadow
        ? `Crossed all ${FINISH_ROW} lanes + ${collectiblesGot} creek treats!`
        : `Reached lane ${maxRow}/${FINISH_ROW} | ${collectiblesGot} creek treats`,
    });
  }

  function triggerDunk(api) {
    if (dunked || finishedMeadow || api.isFinishing()) return;
    dunked = true;
    hopCombo = 0;
    api.sfx('splash');
    api.haptic('warn');
    api.shake(5.5, 0.22);
    spawnRipple(playerX, row, 38, CREAM);
    spawnRipple(playerX, row, 26, '#BEEEF8');
    api.burst(playerX, PLAYER_BASE_Y, 18, ['#8EE0F4', CREAM, SKY], {
      shapes: ['dot', 'ring'],
      speed: 82,
      gravity: 170,
    });
    api.popup(playerX, PLAYER_BASE_Y - 26, 'SPLASH!', SKY_DEEP, {
      bg: '#E8F8FE',
      fontSize: 13,
      life: 0.75,
    });
    api.finishAfter(0.65, () => buildCreekReward(api));
  }

  function checkLandingAndCollect(api) {
    const curLane = lanes[row];
    if (!curLane) return;

    const support = findSupportingPlatform(curLane, playerX, 4);
    if (!support) {
      triggerDunk(api);
      return;
    }

    // Gentle landing centering if slightly on the rim of a stepping stone
    if (support.kind === 'stone' && Math.abs(playerX - support.cx) > 14) {
      playerX = lerp(playerX, support.cx, 0.55);
    }

    landSquash = 1;
    if (curLane.type !== 'grass' && curLane.type !== 'meadow') {
      spawnRipple(playerX, row, 28, CREAM);
    }

    // Forward progress scoring
    if (row > maxRow) {
      const gainedRows = row - maxRow;
      maxRow = row;
      if (paceTimer > 0) {
        hopCombo += 1;
      } else {
        hopCombo = Math.max(1, hopCombo);
      }
      paceTimer = 1.65;
      bestCombo = Math.max(bestCombo, hopCombo);

      const paceBonus = Math.min(10, Math.floor((hopCombo - 1) / 3) * 3);
      const pts = Math.round((16 + paceBonus) * gainedRows * api.feverMult());
      score += pts;
      api.addFever(7, { x: W / 2, y: 84 });
    }

    // Collectible Lotus Blossoms & Wild Berries
    const item = curLane.item;
    if (item && !item.got) {
      let ix = item.x ?? -999;
      if (curLane.type === 'stones' && item.stoneIdx !== undefined) {
        ix = curLane.stones[item.stoneIdx];
      } else if ((curLane.type === 'lily' || curLane.type === 'trays') && item.padIdx !== undefined) {
        ix = getPadCenterX(curLane, item.padIdx);
      }
      if (Math.abs(playerX - ix) <= 32) {
        item.got = true;
        collectiblesGot += 1;
        hopCombo += 1;
        bestCombo = Math.max(bestCombo, hopCombo);
        paceTimer = 1.9;

        const isLotus = item.kind === 'lotus';
        const pts = Math.round((isLotus ? 45 : 26) * api.feverMult());
        score += pts;
        api.sfx('comboStep', Math.min(14, hopCombo));
        api.haptic('pop');
        api.addFever(isLotus ? 28 : 16, { x: W / 2, y: 84 });
        api.popup(
          playerX,
          PLAYER_BASE_Y - 28,
          isLotus ? `LOTUS! +${pts}` : `BERRIES! +${pts}`,
          isLotus ? ROSE_DEEP : HONEY_DEEP,
          { bg: isLotus ? ROSE_SOFT : BUTTER_SOFT, fontSize: 11.5 }
        );
        api.burst(playerX, PLAYER_BASE_Y - 8, 12, isLotus ? [ROSE, CREAM, BUTTER] : [ROSE_DEEP, BUTTER, SAGE], {
          shapes: isLotus ? ['petal', 'star'] : ['dot', 'star'],
          speed: 66,
        });
      }
    }

    // Sunny Meadow Finish Bank at Lane 30!
    if (row >= FINISH_ROW && !finishedMeadow) {
      finishedMeadow = true;
      const meadowBonus = Math.round(210 * api.feverMult());
      score += meadowBonus;
      api.sfx('celebrate');
      api.haptic('win');
      api.sendCheer('Reached Sunny Meadow!', { kind: 'win' });
      api.popup(W / 2, 180, `SUNNY MEADOW! +${meadowBonus}`, INK, {
        bg: '#FFE270',
        fontSize: 13,
        life: 0.95,
      });
      api.burst(W / 2, 210, 30, [BUTTER, ROSE, SAGE, CREAM], {
        shapes: ['star', 'petal', 'heart'],
        speed: 105,
      });
      api.emitProgress({
        score,
        combo: hopCombo,
        canCollectEarly: true,
        statusText: `Score: ${score} | Sunny Meadow!`,
        hintText: 'Dry wool socks all the way to Sunny Meadow!',
      });
      api.finishAfter(0.75, () => buildCreekReward(api));
      return;
    }

    api.emitProgress({
      score,
      combo: hopCombo,
      canCollectEarly: score >= THRESHOLDS[0] || maxRow >= 8,
      statusText: `Score: ${score} | Lane ${maxRow}/${FINISH_ROW}`,
      hintText: curLane.type === 'lily' || curLane.type === 'trays'
        ? 'Ride drifting pads smoothly and collect pink lotus blossoms!'
        : 'Tap <, HOP UP, > or swipe to hop across the creek!',
    });
  }

  function startHop(dx, dr, api) {
    if (dunked || finishedMeadow || api.isFinishing()) return;
    if (hopAnim.active) {
      if (hopAnim.t / HOP_DUR > 0.42) {
        bufferedHop = { dx, dr };
      }
      return;
    }

    const minAllowedRow = Math.max(0, maxRow - 3);
    const nextRow = clamp(row + dr, minAllowedRow, FINISH_ROW);
    let nextX = clamp(playerX + dx, 24, W - 24);
    if (nextRow === row && Math.abs(nextX - playerX) < 3) return;

    ensureLanesUpTo(nextRow);
    const destLane = lanes[nextRow];

    // Forgiving landing magnet if hopping onto a nearby stone or pad center
    if (destLane) {
      const near = findSupportingPlatform(destLane, nextX, 9);
      if (near && (destLane.type === 'stones' || destLane.type === 'lily' || destLane.type === 'trays')) {
        // Pull gently inside safe pad edge if landing near the rim
        const predictedCx = near.cx + (near.vx || 0) * HOP_DUR;
        const maxOff = destLane.type === 'stones' ? 14 : (destLane.halfW - 8);
        if (Math.abs(nextX - predictedCx) > maxOff) {
          nextX = clamp(predictedCx + Math.sign(nextX - predictedCx) * maxOff * 0.75, 24, W - 24);
        }
      }
    }

    facing = dx < -5 ? -1 : dx > 5 ? 1 : 0;
    hopAnim.active = true;
    hopAnim.t = 0;
    hopAnim.fromX = playerX;
    hopAnim.toX = nextX;
    hopAnim.fromRow = row;
    hopAnim.toRow = nextRow;

    if (dx < 0) btnPress.left = 1;
    else if (dx > 0) btnPress.right = 1;
    else if (dr > 0) btnPress.up = 1;

    api.sfx('footTap');
    api.haptic('tap');
  }

  function drawCollectible(ctx, kind, x, y, nowSec) {
    const bob = Math.sin(nowSec * 4.5 + x * 0.05) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    if (kind === 'lotus') {
      // Glowing pink Lotus Blossom
      ctx.fillStyle = '#F7A8BE';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      for (const ang of [-0.55, 0.55, -0.25, 0.25, 0]) {
        ctx.save();
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, -3, 3.8, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = BUTTER;
      ctx.beginPath();
      ctx.arc(0, -1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Wild Berry Cluster
      ctx.fillStyle = SAGE;
      ctx.beginPath();
      ctx.ellipse(0, -5, 5, 2.4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ROSE_DEEP;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      for (const [bx, by] of [[-3.2, 0], [3.2, 0], [0, -3.2]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 3.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFrogHoodJumper(ctx, x, y, jumpLift, nowSec) {
    ctx.save();

    if (dunked) {
      // Cute bobbing recovery floatie ring during 0.65s SPLASH animation!
      const bob = Math.sin(nowSec * 14) * 2.5;
      ctx.translate(x, y + 4 + bob);

      // Yellow rubber-ducky life ring
      ctx.fillStyle = BUTTER;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 5, 19, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Frog hood peeking happily out of floatie
      ctx.fillStyle = '#92CC7A';
      ctx.beginPath();
      ctx.arc(0, -2, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = CREAM_WARM;
      ctx.beginPath();
      ctx.arc(0, -0.5, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Blink > < eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5, -2.5);
      ctx.lineTo(-2, -0.5);
      ctx.lineTo(-5, 1.5);
      ctx.moveTo(5, -2.5);
      ctx.lineTo(2, -0.5);
      ctx.lineTo(5, 1.5);
      ctx.stroke();

      ctx.restore();
      return;
    }

    // Drop shadow shrinks as jumper arcs through the air
    const shadowScale = clamp(1 - jumpLift / 34, 0.52, 1);
    ctx.fillStyle = 'rgba(59, 40, 32, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 13 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Squash-and-stretch on landing vs airborne stretch
    let sx = 1;
    let sy = 1;
    if (hopAnim.active) {
      sx = 0.91;
      sy = 1.11;
    } else if (landSquash > 0) {
      const s = Math.sin(landSquash * Math.PI) * 0.19;
      sx = 1 + s;
      sy = 1 - s;
    }

    ctx.translate(x, y - jumpLift);
    ctx.scale(sx, sy);

    // Yellow rainboots
    ctx.fillStyle = '#FFD35A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, -9, 6, 7, 7, 3);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 2, 6, 7, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Cozy matcha frog-hoodie cloak body
    ctx.fillStyle = '#8BC874';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Frog-hood head + twin frog-eye bumps on top of hood!
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#8BC874';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(side * 7.5, -18, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(side * 7.5, -18.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(side * 7.5 + facing * 0.7, -18.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#97D280';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -7, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chibi face opening inside frog hood
    ctx.fillStyle = '#FFEFE0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(facing * 1.5, -5.5, 9.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chibi eyes & rosy cheeks
    const fx = facing * 1.8;
    ctx.fillStyle = 'rgba(244, 146, 168, 0.7)';
    ctx.beginPath();
    ctx.arc(fx - 5.2, -3.5, 2.1, 0, Math.PI * 2);
    ctx.arc(fx + 5.2, -3.5, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(fx - 3.6, -6, 1.7, 0, Math.PI * 2);
    ctx.arc(fx + 3.6, -6, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(fx, -3.8, 2.2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  function drawBottomHopButtons(ctx) {
    for (let i = 0; i < HOP_BUTTONS.length; i += 1) {
      const b = HOP_BUTTONS[i];
      const press = btnPress[b.id] || 0;
      const py = b.y + press * 2;
      const shadow = Math.max(0.8, 2.6 - press * 1.8);
      const fill = b.id === 'up' ? '#FFE27A' : CREAM;

      drawComicRect(ctx, b.x, py, b.w, b.h, 12, fill, INK, 2.1, shadow);

      // Top highlight strip
      roundRectPath(ctx, b.x + 6, py + 3, b.w - 12, 4, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fill();

      // Hand-inked directional chevron + label
      const cx = b.x + b.w / 2;
      const cy = py + b.h / 2;
      ctx.strokeStyle = INK;
      ctx.fillStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (b.id === 'left') {
        ctx.beginPath();
        ctx.moveTo(cx - 17, cy - 5);
        ctx.lineTo(cx - 23, cy);
        ctx.lineTo(cx - 17, cy + 5);
        ctx.stroke();
        ctx.font = `800 11px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LEFT', cx + 7, cy + 0.5);
      } else if (b.id === 'right') {
        ctx.beginPath();
        ctx.moveTo(cx + 17, cy - 5);
        ctx.lineTo(cx + 23, cy);
        ctx.lineTo(cx + 17, cy + 5);
        ctx.stroke();
        ctx.font = `800 11px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RIGHT', cx - 6, cy + 0.5);
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - 28, cy + 3);
        ctx.lineTo(cx - 23, cy - 3);
        ctx.lineTo(cx - 18, cy + 3);
        ctx.stroke();
        ctx.font = `800 12px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HOP', cx + 8, cy + 0.5);
      }
    }
  }

  return createArcadeRunner(canvas, callbacks, {
    gameId: 'creekHop',
    feverDuration: 8.5,
    feverRimOpts: SHARED_FEVER_RIM_OPTS,
    coopBannerOpts: SHARED_COOP_BANNER_OPTS,
    updateWhileFinishing: true,
    onInit(api) {
      if (api.coop.enabled && api.coop.seed > 0) {
        rng = createSeededRandom(api.coop.seed);
      }
      ensureLanesUpTo(12);

      backdrop = api.backdrop((bctx, bw, bh) => {
        const g = bctx.createLinearGradient(0, 0, 0, bh);
        g.addColorStop(0, '#96DCE8');
        g.addColorStop(0.75, '#6FC0D6');
        g.addColorStop(1, '#58ABC4');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, bw, bh);

        // Soft bottom wooden dock tray behind the 3 hop buttons
        drawComicRect(bctx, 8, 347, bw - 16, 48, 16, '#EBD7BC', INK, 2, 0);
      });

      api.emitProgress({
        score: 0,
        combo: 0,
        canCollectEarly: false,
        statusText: `Score: 0 | Lane 0/${FINISH_ROW}`,
        hintText: 'Use bottom < HOP > buttons, swipe, or arrow keys to cross the creek!',
      });
    },
    onDown(x, y, _e, api) {
      if (dunked || finishedMeadow) return;
      // Check 3 tactile bottom comic hop buttons first!
      for (let i = 0; i < HOP_BUTTONS.length; i += 1) {
        const b = HOP_BUTTONS[i];
        if (x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 4 && y <= b.y + b.h + 4) {
          swipeStart = null;
          startHop(b.dx, b.dr, api);
          return;
        }
      }
      swipeStart = { x, y, handled: false };
    },
    onMove(x, y, _e, api) {
      if (!swipeStart || swipeStart.handled || dunked || finishedMeadow) return;
      const dx = x - swipeStart.x;
      const dy = y - swipeStart.y;
      if (Math.hypot(dx, dy) >= 22) {
        swipeStart.handled = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          startHop(dx > 0 ? HOP_STEP_X : -HOP_STEP_X, 0, api);
        } else {
          startHop(0, dy < 0 ? 1 : -1, api);
        }
      }
    },
    onUp(x, y, e, api) {
      if (!swipeStart) return;
      const start = swipeStart;
      swipeStart = null;
      if (start.handled || e?.type === 'cancel' || e?.type === 'blur' || dunked || finishedMeadow) return;

      // Tap-zone hop above the bottom button dock
      const dxToPlayer = x - playerX;
      const dyToPlayer = y - PLAYER_BASE_Y;
      if (dyToPlayer > 34 && y < 346) {
        startHop(0, -1, api);
      } else if (Math.abs(dxToPlayer) > 52 && Math.abs(dyToPlayer) < 48) {
        startHop(dxToPlayer > 0 ? HOP_STEP_X : -HOP_STEP_X, 0, api);
      } else {
        startHop(0, 1, api);
      }
    },
    onKeyDown(e, api) {
      if (e.repeat) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        startHop(0, 1, api);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        startHop(0, -1, api);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        startHop(-HOP_STEP_X, 0, api);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        startHop(HOP_STEP_X, 0, api);
      }
    },
    onUpdate(dt, api) {
      elapsed += dt;
      if (paceTimer > 0) paceTimer = Math.max(0, paceTimer - dt);
      if (landSquash > 0) landSquash = Math.max(0, landSquash - dt * 5.8);
      btnPress.left = Math.max(0, btnPress.left - dt * 7);
      btnPress.up = Math.max(0, btnPress.up - dt * 7);
      btnPress.right = Math.max(0, btnPress.right - dt * 7);

      // Update expanding water ripple rings
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].age += dt;
        if (ripples[i].age >= ripples[i].life) {
          ripples.splice(i, 1);
        }
      }

      // Drift all active water lanes
      for (let i = 0; i < lanes.length; i += 1) {
        const l = lanes[i];
        if (l.speed !== 0) {
          l.offset = (l.offset + l.speed * dt) % l.period;
        }
      }

      if (dunked || finishedMeadow || api.isFinishing()) return;

      if (hopAnim.active) {
        hopAnim.t += dt;
        const u = clamp(hopAnim.t / HOP_DUR, 0, 1);
        playerX = lerp(hopAnim.fromX, hopAnim.toX, u);
        if (u >= 1) {
          hopAnim.active = false;
          row = hopAnim.toRow;
          playerX = clamp(hopAnim.toX, 20, W - 20);
          checkLandingAndCollect(api);
          if (bufferedHop && !dunked && !finishedMeadow) {
            const next = bufferedHop;
            bufferedHop = null;
            startHop(next.dx, next.dr, api);
          }
        }
      } else {
        // FIX DRIFTING LILY-PAD BUG: smoothly ride horizontal velocity of the lily pad or tea-tray!
        const curLane = lanes[row];
        if (curLane && (curLane.type === 'lily' || curLane.type === 'trays')) {
          const support = findSupportingPlatform(curLane, playerX, 4);
          if (!support) {
            triggerDunk(api);
            return;
          }
          playerX = clamp(playerX + support.vx * dt, 18, W - 18);
          // Re-verify if pad drifted completely out from under a bank-clamped player
          if (!findSupportingPlatform(curLane, playerX, 5)) {
            triggerDunk(api);
          }
        }
      }
    },
    onDraw(ctx, _renderDt, api) {
      backdrop?.draw(ctx, api.dpr);

      const camRow = hopAnim.active
        ? lerp(hopAnim.fromRow, hopAnim.toRow, clamp(hopAnim.t / HOP_DUR, 0, 1))
        : row;

      // Clip creek viewport above the bottom button dock
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, 346);
      ctx.clip();

      // Animated subtle water shimmer lines
      ctx.strokeStyle = 'rgba(255, 253, 247, 0.25)';
      ctx.lineWidth = 1.6;
      for (let w = 0; w < 10; w += 1) {
        const wx = ((w * 67 + elapsed * 22 * (w % 2 === 0 ? 1 : -1)) % (W + 40) + (W + 40)) % (W + 40) - 20;
        const wy = 70 + w * 27;
        ctx.beginPath();
        ctx.moveTo(wx - 12, wy);
        ctx.lineTo(wx + 12, wy);
        ctx.stroke();
      }

      const startLane = Math.max(0, Math.floor(camRow) - 2);
      const endLane = Math.min(lanes.length - 1, Math.ceil(camRow) + 7);

      for (let idx = startLane; idx <= endLane; idx += 1) {
        const lane = lanes[idx];
        if (!lane) continue;
        const centerY = PLAYER_BASE_Y - (idx - camRow) * LANE_H;
        const topY = centerY - LANE_H / 2;

        if (lane.type === 'grass') {
          ctx.fillStyle = '#B5DF98';
          ctx.fillRect(0, topY, W, LANE_H);
          ctx.fillStyle = '#9ACA7C';
          ctx.fillRect(0, topY + LANE_H - 5, W, 5);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, topY);
          ctx.lineTo(W, topY);
          ctx.moveTo(0, topY + LANE_H);
          ctx.lineTo(W, topY + LANE_H);
          ctx.stroke();

          // Little clover tufts & daisies
          for (let d = 0; d < 4; d += 1) {
            const dx = ((idx * 53 + d * 89) % (W - 36)) + 18;
            ctx.fillStyle = CREAM;
            ctx.beginPath();
            ctx.arc(dx, centerY + (d % 2 === 0 ? -6 : 6), 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (lane.item && !lane.item.got) {
            drawCollectible(ctx, lane.item.kind, lane.item.x, centerY - 2, elapsed);
          }
        } else if (lane.type === 'meadow') {
          // Sunny Meadow Finish Bank at Lane 30+!
          ctx.fillStyle = '#C6EA96';
          ctx.fillRect(0, topY - 40, W, LANE_H + 40);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, topY + LANE_H);
          ctx.lineTo(W, topY + LANE_H);
          ctx.stroke();

          if (idx === FINISH_ROW) {
            // Checkered picnic finish ribbon & Sunny Meadow wooden banner!
            for (let c = 0; c < 17; c += 1) {
              ctx.fillStyle = c % 2 === 0 ? ROSE : CREAM;
              ctx.fillRect(c * 20, topY + LANE_H - 8, 20, 6);
            }
            drawComicRect(ctx, W / 2 - 74, centerY - 15, 148, 24, 10, '#FFE47A', INK, 2, 2);
            ctx.fillStyle = INK;
            ctx.font = `800 10.5px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('SUNNY MEADOW +210!', W / 2, centerY - 2.5);
          }
        } else if (lane.type === 'stones') {
          for (let s = 0; s < lane.stones.length; s += 1) {
            const sx = lane.stones[s];
            ctx.fillStyle = 'rgba(255, 253, 247, 0.35)';
            ctx.beginPath();
            ctx.ellipse(sx, centerY + 2, 27, 13, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#C9C4BA';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.ellipse(sx, centerY, 23, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#A0C886';
            ctx.beginPath();
            ctx.ellipse(sx - 5, centerY - 2, 8, 4, -0.2, 0, Math.PI * 2);
            ctx.fill();

            if (lane.item && !lane.item.got && lane.item.stoneIdx === s) {
              drawCollectible(ctx, lane.item.kind, sx, centerY - 2, elapsed);
            }
          }
        } else if (lane.type === 'lily') {
          for (let k = 0; k < lane.count; k += 1) {
            const px = getPadCenterX(lane, k);
            // Water wake ring
            ctx.strokeStyle = 'rgba(255, 253, 247, 0.42)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(px, centerY + 1, lane.halfW + 4, 14.5, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Notched green lily pad
            ctx.fillStyle = '#8BC874';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.moveTo(px + 6, centerY);
            ctx.ellipse(px, centerY, lane.halfW, 13, 0, 0.22, Math.PI * 2 - 0.22);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Pad vein lines
            ctx.strokeStyle = '#5F9A4E';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px + 2, centerY);
            ctx.lineTo(px - 12, centerY - 5);
            ctx.moveTo(px + 2, centerY);
            ctx.lineTo(px - 12, centerY + 5);
            ctx.stroke();

            if (lane.item && !lane.item.got && lane.item.padIdx === k) {
              drawCollectible(ctx, lane.item.kind, px, centerY - 2, elapsed);
            }
          }
        } else if (lane.type === 'trays') {
          // Floating Wooden Bakery Tea-Trays!
          for (let k = 0; k < lane.count; k += 1) {
            const px = getPadCenterX(lane, k);
            const tw = lane.halfW * 2;
            ctx.fillStyle = 'rgba(255, 253, 247, 0.36)';
            roundRectPath(ctx, px - lane.halfW - 3, centerY - 12, tw + 6, 26, 9);
            ctx.fill();

            drawComicRect(ctx, px - lane.halfW, centerY - 12, tw, 24, 7, '#CFA072', INK, 1.9, 1.6);
            drawComicRect(ctx, px - lane.halfW + 4, centerY - 8.5, tw - 8, 17, 4.5, '#E5BC90', INK, 1.2, 0);

            // Tiny decorative porcelain cup on edge of tray
            ctx.fillStyle = CREAM;
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(px + lane.halfW - 11, centerY, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            if (lane.item && !lane.item.got && lane.item.padIdx === k) {
              drawCollectible(ctx, lane.item.kind, px - 4, centerY - 2, elapsed);
            }
          }
        }
      }

      // Expanding water ripple rings
      for (let i = 0; i < ripples.length; i += 1) {
        const rp = ripples[i];
        const u = clamp(rp.age / rp.life, 0, 1);
        const ry = PLAYER_BASE_Y - (rp.row - camRow) * LANE_H;
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.85;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = Math.max(1, 2.4 * (1 - u));
        ctx.beginPath();
        ctx.ellipse(rp.x, ry + 3, 10 + rp.maxR * u, 5 + rp.maxR * 0.45 * u, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Parabolic jump lift for Frog-Hood Chibi Jumper
      const hopU = hopAnim.active ? clamp(hopAnim.t / HOP_DUR, 0, 1) : 0;
      const jumpLift = hopAnim.active ? Math.sin(hopU * Math.PI) * 19 : 0;
      drawFrogHoodJumper(ctx, playerX, PLAYER_BASE_Y, jumpLift, elapsed);

      ctx.restore();

      // 3 Tactile Bottom Comic Hop Buttons (<, ^, >)
      drawBottomHopButtons(ctx);

      drawArcadeHud(ctx, {
        leftText: `Score: ${score}`,
        midText: hopCombo >= 3 ? `x${hopCombo} HOP` : '',
        midBg: api.fever.active ? '#FFD55A' : SAGE_SOFT,
        rightText: `${maxRow}/${FINISH_ROW}`,
        progress: maxRow / FINISH_ROW,
        progressColor: SAGE,
      });
    },
    buildReward: buildCreekReward,
  }, coopOption);
}

/* ============================================================================
   9. HONEYBEE PEG DROP (Release-to-Drop Pachinko + 3 Golden Chime Bells)
   Thresholds: [240, 500, 820], Material: 'berries'
   ============================================================================ */
export function startPegDropGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [240, 500, 820];
  const RAIL_MIN_X = 36;
  const RAIL_MAX_X = W - 36;
  const DROP_Y = 78;
  const GRAVITY = 470;
  const BALL_R = 8.5;
  const PEG_R = 5.5;
  const WALL_L = 20;
  const WALL_R = W - 20;
  const BIN_TOP_Y = 342;
  const BIN_VALUES = [15, 25, 45, 75, 45, 25, 15];

  const pegs = [];
  for (let r = 0; r < 5; r += 1) {
    const y = 118 + r * 42;
    const cols = r % 2 === 0 ? 7 : 6;
    const startX = r % 2 === 0 ? 44 : 65;
    for (let c = 0; c < cols; c += 1) {
      const px = startX + c * 42;
      // Leave room around the 3 Golden Chime Bells & 2 Bouncy Honeycombs
      if ((r === 1 && (c === 1 || c === 4)) || (r === 3 && (c === 2 || c === 3))) continue;
      if (r === 2 && (c === 1 || c === 5)) continue;
      pegs.push({ x: px, y, r: PEG_R, glow: 0 });
    }
  }

  // 3 Golden Chime Bells positioned across the board
  const bells = [
    { id: 0, x: 107, y: 158, r: 12.5, lit: false, swing: 0, cd: 0 },
    { id: 1, x: 233, y: 158, r: 12.5, lit: false, swing: 0, cd: 0 },
    { id: 2, x: 170, y: 244, r: 13.5, lit: false, swing: 0, cd: 0 },
  ];

  // 2 Bouncy Hexagonal Honeycombs
  const bumpers = [
    { x: 86,  y: 202, r: 14, pulse: 0, cd: 0 },
    { x: 254, y: 202, r: 14, pulse: 0, cd: 0 },
  ];

  // Jam-jar wooden divider posts
  const binWidth = (WALL_R - WALL_L) / BIN_VALUES.length;
  const dividerPosts = [];
  for (let i = 1; i < BIN_VALUES.length; i += 1) {
    dividerPosts.push({ x: WALL_L + i * binWidth, y: BIN_TOP_Y + 3, r: 4 });
  }

  let aimX = W / 2;
  let aiming = false;
  let ballsLeft = 8;
  let ball = null;
  let score = 0;
  let dropPegHits = 0;
  let bestDropHits = 0;
  let dropBellMult = 1; // Lighting each bell adds 2x multiplier!
  let bellsTrioCount = 0;
  let stallTimer = 0;
  let plinkAudioCd = 0;
  let elapsed = 0;
  let feverBinPhase = 0;
  let backdrop = null;

  function getActiveGlowingBinIndex() {
    // Active Fever 2x Glowing Bin slides gently across the 7 wooden jam jars
    const u = 0.5 + 0.5 * Math.sin(feverBinPhase);
    return clamp(Math.floor(u * BIN_VALUES.length), 0, BIN_VALUES.length - 1);
  }

  function computeTrajectoryPreview(startX) {
    // Deterministic 3-bounce dotted trajectory preview
    const pts = [];
    const bounceRings = [];
    let x = startX;
    let y = DROP_Y;
    let vx = 0;
    let vy = 26;
    let bounces = 0;
    const stepDt = 0.013;

    for (let step = 0; step < 96; step += 1) {
      vy += GRAVITY * stepDt;
      x += vx * stepDt;
      y += vy * stepDt;

      if (x - BALL_R < WALL_L) {
        x = WALL_L + BALL_R;
        vx = Math.abs(vx) * 0.76;
        bounces += 1;
      } else if (x + BALL_R > WALL_R) {
        x = WALL_R - BALL_R;
        vx = -Math.abs(vx) * 0.76;
        bounces += 1;
      }

      // Check pegs, bells, bumpers
      let hitObj = null;
      let hitRest = 0.78;
      for (let i = 0; i < pegs.length; i += 1) {
        const p = pegs[i];
        if (Math.hypot(x - p.x, y - p.y) < BALL_R + p.r) {
          hitObj = p;
          hitRest = 0.78;
          break;
        }
      }
      if (!hitObj) {
        for (let i = 0; i < bells.length; i += 1) {
          const b = bells[i];
          if (Math.hypot(x - b.x, y - b.y) < BALL_R + b.r) {
            hitObj = b;
            hitRest = 0.84;
            break;
          }
        }
      }
      if (!hitObj) {
        for (let i = 0; i < bumpers.length; i += 1) {
          const bm = bumpers[i];
          if (Math.hypot(x - bm.x, y - bm.y) < BALL_R + bm.r) {
            hitObj = bm;
            hitRest = 1.12;
            break;
          }
        }
      }

      if (hitObj) {
        let dx = x - hitObj.x;
        let dy = y - hitObj.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.001) {
          dx = x >= W / 2 ? -0.15 : 0.15;
          dy = -1;
          dist = Math.hypot(dx, dy);
        }
        const nx = dx / dist;
        const ny = dy / dist;
        const minD = BALL_R + hitObj.r + 0.5;
        x = hitObj.x + nx * minD;
        y = hitObj.y + ny * minD;
        const dot = vx * nx + vy * ny;
        if (dot < 0) {
          vx = (vx - (1 + hitRest) * dot * nx) * 0.92;
          vy = (vy - (1 + hitRest) * dot * ny) * 0.92;
          if (Math.abs(vx) < 14) {
            vx += (hitObj.x <= W / 2 ? 18 : -18);
          }
        }
        bounces += 1;
        bounceRings.push({ x, y });
        if (bounces >= 3) break;
      }

      if (y >= BIN_TOP_Y) break;
      if (step % 3 === 1) {
        pts.push({ x, y, bounceIdx: bounces });
      }
    }
    return { pts, bounceRings };
  }

  function dropMarble(api) {
    if (ball || ballsLeft <= 0 || api.isFinishing()) return;
    ballsLeft -= 1;
    dropPegHits = 0;
    dropBellMult = 1;
    stallTimer = 0;
    ball = {
      x: aimX,
      y: DROP_Y,
      vx: 0,
      vy: 26,
      r: BALL_R,
    };
    api.sfx('pop');
    api.haptic('tap');
    api.emitProgress({
      score,
      combo: dropPegHits,
      canCollectEarly: score >= THRESHOLDS[0],
      statusText: `Score: ${score} | ${ballsLeft} marbles left`,
      hintText: 'Ring all 3 Golden Chime Bells for +1 bonus marble and instant Fever!',
    });
  }

  function buildPegReward(api) {
    const headline =
      score >= THRESHOLDS[2]
        ? 'Golden Bell Pachinko Master!'
        : score >= THRESHOLDS[1]
          ? 'Sweet Jam-Jar Sharpshooter!'
          : score >= THRESHOLDS[0]
            ? 'Warm Honeybee Plinker!'
            : 'Cozy Pegboard Practice!';
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'berries',
      bestCombo: bestDropHits,
      headline,
      summary: `${bellsTrioCount > 0 ? 'Triple Bell Chime! | ' : ''}Best ${bestDropHits}-plink cascade`,
    });
  }

  function drawHexagon(ctx, cx, cy, r, fill, stroke = INK, lw = 2) {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function drawChimeBell(ctx, bell) {
    const angle = bell.swing > 0 ? Math.sin(bell.swing * 26) * 0.28 * bell.swing : 0;
    ctx.save();
    ctx.translate(bell.x, bell.y);
    ctx.rotate(angle);

    // Outer glow halo if lit
    if (bell.lit) {
      ctx.strokeStyle = 'rgba(242, 169, 59, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, bell.r + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Top brass hanger ring
    ctx.fillStyle = WOOD_DARK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -bell.r + 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden bell dome
    ctx.fillStyle = bell.lit ? '#FFE162' : '#E5B96E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-bell.r * 0.88, bell.r * 0.58);
    ctx.quadraticCurveTo(-bell.r * 0.65, -bell.r * 0.78, 0, -bell.r * 0.78);
    ctx.quadraticCurveTo(bell.r * 0.65, -bell.r * 0.78, bell.r * 0.88, bell.r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clapper bead
    ctx.fillStyle = HONEY_DEEP;
    ctx.beginPath();
    ctx.arc(0, bell.r * 0.66, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // '2x' badge on bell
    ctx.fillStyle = INK;
    ctx.font = `800 8px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2x', 0, 0.5);

    ctx.restore();
  }

  return createArcadeRunner(canvas, callbacks, {
    gameId: 'pegDrop',
    feverDuration: 9.0,
    feverRimOpts: SHARED_FEVER_RIM_OPTS,
    coopBannerOpts: SHARED_COOP_BANNER_OPTS,
    updateWhileFinishing: true,
    onInit(api) {
      backdrop = api.backdrop((bctx, bw, bh) => {
        const g = bctx.createLinearGradient(0, 0, 0, bh);
        g.addColorStop(0, '#FFF8E5');
        g.addColorStop(1, '#EED7B2');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, bw, bh);

        // Wooden cabinet frame
        drawComicRect(bctx, 12, 62, bw - 24, 328, 16, '#E2BF93', INK, 2.3, 3);
        drawComicRect(bctx, WALL_L, 68, WALL_R - WALL_L, 316, 12, '#FFF6E4', INK, 2, 0);

        // Decorative subtle honeycomb watermarks on backplate
        bctx.strokeStyle = 'rgba(242, 169, 59, 0.14)';
        bctx.lineWidth = 1.4;
        for (const [hx, hy] of [[56, 166], [284, 166], [170, 198], [62, 290], [278, 290]]) {
          drawHexagon(bctx, hx, hy, 18, null, 'rgba(242, 169, 59, 0.16)', 1.4);
        }

        // Top brass launcher rail bar
        drawComicRect(bctx, 30, 75, bw - 60, 6, 3, '#D8A36A', INK, 1.5, 0);
      });

      api.emitProgress({
        score: 0,
        combo: 0,
        canCollectEarly: false,
        statusText: `Score: 0 | ${ballsLeft} marbles`,
        hintText: 'Drag along the top rail to aim the 3-bounce arc, then release to drop!',
      });
    },
    onDown(x, _y, _e, api) {
      // FIX: Drag-to-aim ONLY on pointerdown, NEVER drop immediately!
      if (ball || ballsLeft <= 0 || api.isFinishing()) return;
      aiming = true;
      aimX = clamp(x, RAIL_MIN_X, RAIL_MAX_X);
      api.haptic('soft');
    },
    onMove(x) {
      if (aiming && !ball) {
        aimX = clamp(x, RAIL_MIN_X, RAIL_MAX_X);
      }
    },
    onUp(x, _y, e, api) {
      // Drop ONLY on clean pointer release!
      if (!aiming) return;
      aiming = false;
      if (e?.type === 'cancel' || e?.type === 'blur') return;
      if (Number.isFinite(x) && x > -100) {
        aimX = clamp(x, RAIL_MIN_X, RAIL_MAX_X);
      }
      dropMarble(api);
    },
    onKeyDown(e, api) {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') {
        dropMarble(api);
      }
    },
    onUpdate(dt, api) {
      elapsed += dt;
      if (plinkAudioCd > 0) plinkAudioCd = Math.max(0, plinkAudioCd - dt);

      // Gentle sliding motion for the active Fever 2x Glowing Bin
      feverBinPhase += dt * (api.fever.active ? 1.85 : 1.15);

      // Keyboard rail aiming
      if (!ball && ballsLeft > 0 && !api.isFinishing()) {
        if (api.keys.has('ArrowLeft') || api.keys.has('KeyA')) {
          aimX = clamp(aimX - 185 * dt, RAIL_MIN_X, RAIL_MAX_X);
        }
        if (api.keys.has('ArrowRight') || api.keys.has('KeyD')) {
          aimX = clamp(aimX + 185 * dt, RAIL_MIN_X, RAIL_MAX_X);
        }
      }

      for (let i = 0; i < pegs.length; i += 1) {
        if (pegs[i].glow > 0) pegs[i].glow = Math.max(0, pegs[i].glow - dt * 2.4);
      }
      for (let i = 0; i < bells.length; i += 1) {
        if (bells[i].swing > 0) bells[i].swing = Math.max(0, bells[i].swing - dt * 1.8);
        if (bells[i].cd > 0) bells[i].cd = Math.max(0, bells[i].cd - dt);
      }
      for (let i = 0; i < bumpers.length; i += 1) {
        if (bumpers[i].pulse > 0) bumpers[i].pulse = Math.max(0, bumpers[i].pulse - dt * 4);
        if (bumpers[i].cd > 0) bumpers[i].cd = Math.max(0, bumpers[i].cd - dt);
      }

      if (!ball || api.isFinishing()) return;

      // 3x physics sub-steps per frame so marbles NEVER tunnel!
      const SUBS = 3;
      const sdt = dt / SUBS;

      for (let s = 0; s < SUBS; s += 1) {
        if (!ball) break;
        ball.vy += GRAVITY * sdt;
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Left & right cabinet walls
        if (ball.x - ball.r < WALL_L) {
          ball.x = WALL_L + ball.r;
          ball.vx = Math.abs(ball.vx) * 0.76 + 8;
        } else if (ball.x + ball.r > WALL_R) {
          ball.x = WALL_R - ball.r;
          ball.vx = -Math.abs(ball.vx) * 0.76 - 8;
        }

        // Peg collisions with escalating musical rhythmNote plinks
        for (let i = 0; i < pegs.length; i += 1) {
          const p = pegs[i];
          const dx = ball.x - p.x;
          const dy = ball.y - p.y;
          const dist = Math.hypot(dx, dy);
          const minD = ball.r + p.r;
          if (dist < minD) {
            const nx = dist > 0.001 ? dx / dist : (ball.x < W / 2 ? 0.2 : -0.2);
            const ny = dist > 0.001 ? dy / dist : -0.98;
            ball.x = p.x + nx * (minD + 0.4);
            ball.y = p.y + ny * (minD + 0.4);
            const dot = ball.vx * nx + ball.vy * ny;
            if (dot < 0) {
              ball.vx = (ball.vx - 1.78 * dot * nx) * 0.92 + (Math.random() - 0.5) * 14;
              ball.vy = (ball.vy - 1.78 * dot * ny) * 0.92;
            }
            if (p.glow <= 0.22) {
              dropPegHits += 1;
              bestDropHits = Math.max(bestDropHits, dropPegHits);
              const pts = Math.round(5 * api.feverMult());
              score += pts;
              api.addFever(3.5);
              if (plinkAudioCd <= 0) {
                plinkAudioCd = 0.045;
                const pitchIdx = Math.min(14, dropPegHits - 1);
                const qual = dropPegHits >= 9 ? 'perfect' : dropPegHits >= 5 ? 'great' : 'good';
                api.sfx('rhythmNote', pitchIdx, qual);
                api.haptic('soft');
              }
              api.burst(p.x, p.y, 4, [BUTTER, CREAM], {
                shapes: ['spark', 'dot'],
                speed: 42,
                size: 2.5,
                life: 0.3,
              });
            }
            p.glow = 1;
          }
        }

        // 3 Golden Chime Bells: lighting each adds 2x multiplier; all 3 = +1 marble + instant Fever!
        for (let i = 0; i < bells.length; i += 1) {
          const b = bells[i];
          const dx = ball.x - b.x;
          const dy = ball.y - b.y;
          const dist = Math.hypot(dx, dy);
          const minD = ball.r + b.r;
          if (dist < minD) {
            const nx = dist > 0.001 ? dx / dist : 0;
            const ny = dist > 0.001 ? dy / dist : -1;
            ball.x = b.x + nx * (minD + 0.5);
            ball.y = b.y + ny * (minD + 0.5);
            const dot = ball.vx * nx + ball.vy * ny;
            if (dot < 0) {
              ball.vx = (ball.vx - 1.84 * dot * nx) * 0.94;
              ball.vy = (ball.vy - 1.84 * dot * ny) * 0.94;
            }
            if (b.cd <= 0) {
              b.cd = 0.25;
              b.swing = 1;
              const wasUnlit = !b.lit;
              b.lit = true;
              dropBellMult = dropBellMult === 1 ? 2 : dropBellMult + 1;
              const bellPts = Math.round((wasUnlit ? 24 : 14) * api.feverMult());
              score += bellPts;
              api.sfx('bell');
              api.haptic('medium');
              api.popup(b.x, b.y - 18, `BELL ${dropBellMult}x! +${bellPts}`, HONEY_DEEP, {
                bg: '#FFE478',
                fontSize: 11,
              });
              api.burst(b.x, b.y, 12, ['#FFE36E', HONEY, CREAM], {
                shapes: ['star', 'spark'],
                speed: 74,
              });

              if (wasUnlit && bells.every((bl) => bl.lit)) {
                // All 3 Golden Chime Bells lit! Award +1 Bonus Marble + Instant Fever!
                bellsTrioCount += 1;
                ballsLeft += 1;
                api.addFever(100, { x: W / 2, y: 86, text: '3 BELLS! +1 MARBLE & FEVER!' });
                api.sendCheer('Triple Bell +1 Marble!', { kind: 'fever' });
                api.shake(4.5, 0.18);
                for (let k = 0; k < bells.length; k += 1) {
                  bells[k].lit = false;
                }
              } else {
                api.addFever(18, { x: W / 2, y: 86 });
              }
            }
          }
        }

        // Bouncy Hexagonal Honeycombs
        for (let i = 0; i < bumpers.length; i += 1) {
          const bm = bumpers[i];
          const dx = ball.x - bm.x;
          const dy = ball.y - bm.y;
          const dist = Math.hypot(dx, dy);
          const minD = ball.r + bm.r;
          if (dist < minD) {
            const nx = dist > 0.001 ? dx / dist : 0;
            const ny = dist > 0.001 ? dy / dist : -1;
            ball.x = bm.x + nx * (minD + 0.6);
            ball.y = bm.y + ny * (minD + 0.6);
            const speed = Math.max(175, Math.hypot(ball.vx, ball.vy) * 1.12);
            ball.vx = nx * speed;
            ball.vy = ny * speed - 35;
            if (bm.cd <= 0) {
              bm.cd = 0.2;
              bm.pulse = 1;
              const pts = Math.round(16 * api.feverMult());
              score += pts;
              api.addFever(12, { x: W / 2, y: 86 });
              api.sfx('boing');
              api.haptic('pop');
              api.popup(bm.x, bm.y - 18, `HONEY! +${pts}`, HONEY_DEEP, {
                bg: BUTTER_SOFT,
                fontSize: 10.5,
              });
              api.burst(bm.x, bm.y, 9, [BUTTER, HONEY, CREAM], {
                shapes: ['crumb', 'star'],
                speed: 66,
              });
            }
          }
        }

        // Jam-jar divider post caps
        for (let i = 0; i < dividerPosts.length; i += 1) {
          const dp = dividerPosts[i];
          if (ball.y > dp.y && Math.abs(ball.x - dp.x) < ball.r + 3) {
            ball.x = ball.x < dp.x ? dp.x - ball.r - 3 : dp.x + ball.r + 3;
            ball.vx = -ball.vx * 0.55;
          } else {
            const dx = ball.x - dp.x;
            const dy = ball.y - dp.y;
            const dist = Math.hypot(dx, dy);
            const minD = ball.r + dp.r;
            if (dist < minD && dist > 0.001) {
              const nx = dx / dist;
              const ny = dy / dist;
              ball.x = dp.x + nx * (minD + 0.3);
              ball.y = dp.y + ny * (minD + 0.3);
              const dot = ball.vx * nx + ball.vy * ny;
              if (dot < 0) {
                ball.vx = (ball.vx - 1.6 * dot * nx) * 0.8 + (nx >= 0 ? 12 : -12);
                ball.vy = (ball.vy - 1.6 * dot * ny) * 0.8;
              }
            }
          }
        }

        // Check Jam-Jar scoring bin landing
        if (ball.y >= 362) {
          const binIdx = clamp(Math.floor((ball.x - WALL_L) / binWidth), 0, BIN_VALUES.length - 1);
          const glowingBinIdx = getActiveGlowingBinIndex();
          const isGlowingBin = binIdx === glowingBinIdx;
          const binMult = dropBellMult * (isGlowingBin ? 2 : 1);
          const baseVal = BIN_VALUES[binIdx];
          const pts = Math.round(baseVal * binMult * api.feverMult());
          score += pts;

          const landX = WALL_L + binIdx * binWidth + binWidth / 2;
          ball = null;

          if (isGlowingBin || baseVal >= 75 || dropBellMult >= 2) {
            api.sfx('perfectHit');
            api.haptic('celebrate');
            api.addFever(24, { x: W / 2, y: 86 });
          } else {
            api.sfx('coinClink', Math.max(1, dropPegHits));
            api.haptic('pop');
            api.addFever(12, { x: W / 2, y: 86 });
          }

          const tag = binMult > 1 ? `JAR ${binMult}x! +${pts}` : `+${pts}`;
          api.popup(landX, 328, tag, isGlowingBin ? HONEY_DEEP : INK, {
            bg: isGlowingBin ? '#FFE26A' : CREAM_WARM,
            fontSize: binMult > 1 ? 12.5 : 11.5,
          });
          api.burst(landX, 348, isGlowingBin ? 18 : 10, [BUTTER, ROSE, HONEY, CREAM], {
            shapes: ['star', 'dot'],
            speed: 74,
          });

          api.emitProgress({
            score,
            combo: dropPegHits,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Score: ${score} | ${ballsLeft} marbles left`,
            hintText: ballsLeft > 0
              ? 'Aim for unlit Golden Bells and the sliding 2x Honey Jar!'
              : 'All brass marbles settled!',
          });

          if (ballsLeft <= 0) {
            // 0.7s settle celebration delay so final jar popup & particles shine!
            api.sfx('celebrate');
            api.finishAfter(0.7, () => buildPegReward(api));
          }
          break;
        }
      }

      // Anti-stuck micro-nudge safeguard if marble stalls on top of a peg or bell
      if (ball) {
        if (Math.hypot(ball.vx, ball.vy) < 28 && ball.y < BIN_TOP_Y - 8) {
          stallTimer += dt;
          if (stallTimer >= 0.22) {
            ball.vx += ball.x <= W / 2 ? 56 : -56;
            ball.vy = Math.max(ball.vy, 72);
            stallTimer = 0;
          }
        } else {
          stallTimer = 0;
        }
      }
    },
    onDraw(ctx, _renderDt, api) {
      backdrop?.draw(ctx, api.dpr);

      // 3-bounce dotted trajectory preview while aiming or ready at top rail!
      if (!ball && ballsLeft > 0 && !api.isFinishing()) {
        const preview = computeTrajectoryPreview(aimX);
        for (let i = 0; i < preview.pts.length; i += 1) {
          const pt = preview.pts[i];
          const alpha = clamp(0.82 - i * 0.022, 0.16, 0.85);
          ctx.fillStyle = pt.bounceIdx === 0
            ? `rgba(214, 124, 34, ${alpha.toFixed(2)})`
            : `rgba(216, 95, 122, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.bounceIdx === 0 ? 2.4 : 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < preview.bounceRings.length; i += 1) {
          const br = preview.bounceRings[i];
          ctx.strokeStyle = 'rgba(214, 124, 34, 0.55)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(br.x, br.y, 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Brass launcher carriage & ready marble on top rail
        drawComicRect(ctx, aimX - 13, 66, 26, 10, 4, WOOD, INK, 1.8, 0);
        ctx.fillStyle = '#F6BC4D';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(aimX, DROP_Y, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(aimX - 2.6, DROP_Y - 2.6, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wooden & amber pegs
      for (let i = 0; i < pegs.length; i += 1) {
        const p = pegs[i];
        if (p.glow > 0.05) {
          ctx.fillStyle = `rgba(255, 214, 88, ${(p.glow * 0.45).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 4.5 * p.glow, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.glow > 0.15 ? '#FFE066' : '#C68C5E';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 253, 247, 0.65)';
        ctx.beginPath();
        ctx.arc(p.x - 1.6, p.y - 1.6, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2 Bouncy Hexagonal Honeycombs
      for (let i = 0; i < bumpers.length; i += 1) {
        const bm = bumpers[i];
        const s = 1 + Math.sin(bm.pulse * Math.PI) * 0.22;
        ctx.save();
        ctx.translate(bm.x, bm.y);
        ctx.scale(s, s);
        drawHexagon(ctx, 0, 0, bm.r, '#F7BE46', INK, 2);
        drawHexagon(ctx, 0, 0, bm.r * 0.58, '#FFE68C', INK, 1.3);
        ctx.restore();
      }

      // 3 Golden Chime Bells
      for (let i = 0; i < bells.length; i += 1) {
        drawChimeBell(ctx, bells[i]);
      }

      // 7 Wooden Jam-Jar Scoring Bins + Active Sliding Fever 2x Glowing Bin
      const glowingBin = getActiveGlowingBinIndex();
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6.5);
      for (let i = 0; i < BIN_VALUES.length; i += 1) {
        const bx = WALL_L + i * binWidth + 2;
        const bw = binWidth - 4;
        const isGlow = i === glowingBin;
        const isCenter = i === 3;
        const jarFill = isGlow
          ? '#FFE06E'
          : isCenter
            ? '#FAD089'
            : i % 2 === 0
              ? '#F7CED6'
              : '#F6DFC4';

        drawComicRect(ctx, bx, BIN_TOP_Y + 4, bw, 36, 7, jarFill, INK, isGlow ? 2.2 : 1.7, 0);

        // Gingham lid rim band
        roundRectPath(ctx, bx + 2, BIN_TOP_Y + 6, bw - 4, 6, 3);
        ctx.fillStyle = isGlow ? '#FFF6C4' : 'rgba(255, 253, 247, 0.65)';
        ctx.fill();

        ctx.fillStyle = INK;
        ctx.font = `800 10.5px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${BIN_VALUES[i]}`, bx + bw / 2, BIN_TOP_Y + 25);

        if (isGlow) {
          // Active Sliding 2x Glowing Bin badge!
          const badgeY = BIN_TOP_Y - 5 - pulse * 2;
          drawComicRect(ctx, bx + 2, badgeY - 7, bw - 4, 14, 7, '#FFD24C', INK, 1.6, 1.2);
          ctx.fillStyle = INK;
          ctx.font = `800 8.5px ${FONT}`;
          ctx.fillText('2x JAR', bx + bw / 2, badgeY + 0.5);
        }
      }

      // Wooden divider posts between jam jars
      for (let i = 0; i < dividerPosts.length; i += 1) {
        const dp = dividerPosts[i];
        drawComicRect(ctx, dp.x - 2.5, dp.y, 5, 39, 2.5, WOOD_DARK, INK, 1.5, 0);
      }

      // Active brass honey marble
      if (ball) {
        ctx.fillStyle = '#F5B335';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(ball.x - 2.6, ball.y - 2.6, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      const litCount = bells.filter((b) => b.lit).length;
      const midLabel = ball && dropBellMult > 1
        ? `${dropBellMult}x BELL!`
        : `BELLS ${litCount}/3`;

      drawArcadeHud(ctx, {
        leftText: `Score: ${score}`,
        midText: midLabel,
        midBg: litCount >= 2 || dropBellMult > 1 ? '#FFE16C' : BUTTER_SOFT,
        rightText: `${ballsLeft} left`,
        progress: ballsLeft / 8,
        progressColor: HONEY,
      });
    },
    buildReward: buildPegReward,
  }, coopOption);
}

/* ============================================================================
   10. TEACUP CHIME DUET (3 BPM-Synced Musical Melody Charts + Duets & Holds)
   Thresholds: [320, 720, 1200], Material: 'yarn'
   ============================================================================ */
export function startTeacupChimeGame(canvas, callbacks = {}, coopOption = null) {
  const THRESHOLDS = [320, 720, 1200];
  const LANES = [76, 170, 264];
  const HIT_Y = 322;
  const SPAWN_TOP_Y = 66;
  const NOTE_SPEED = 186; // px/sec approach speed

  const CUP_STYLES = [
    { name: 'Rose',   body: '#F7B0C0', band: '#E4728D', tea: '#D86A80', keyHint: '1 / A' },
    { name: 'Butter', body: '#FFE38A', band: '#EDA53A', tea: '#E09634', keyHint: '2 / S' },
    { name: 'Mint',   body: '#9CE2CE', band: '#5CAE98', tea: '#68B684', keyHint: '3 / D' },
  ];

  // Exact equal-temperament musical pitches (Hz) played via api.sfx('rhythmNote', hz, quality)
  const HZ = {
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.00,
    B5: 987.77,
    C6: 1046.50,
    D6: 1174.66,
    E6: 1318.51,
  };

  // 3 Catchy BPM-Synced Melody Charts progressing seamlessly across one performance!
  const CHARTS = [
    {
      title: 'I. Bakery Waltz (104 BPM)',
      bpm: 104,
      startSec: 1.45,
      events: [
        { b: 0,  lane: 0, hz: HZ.C5 },
        { b: 1,  lane: 1, hz: HZ.E5 },
        { b: 2,  lane: 2, hz: HZ.G5 },
        { b: 3,  lane: 2, hz: HZ.A5 },
        { b: 4,  lane: 1, hz: HZ.G5 },
        { b: 5,  lane: 0, hz: HZ.E5 },
        { b: 6,  lane: 0, hz: HZ.D5 },
        { b: 7,  lane: 1, hz: HZ.F5 },
        { b: 8,  lane: 2, hz: HZ.A5 },
        { b: 9,  lane: 1, hz: HZ.G5, dur: 1.65 }, // Hold-Ribbon Note
        { b: 12, lane: 0, hz: HZ.E5 },
        { b: 13, lane: 1, hz: HZ.G5 },
        { b: 14, lane: 2, hz: HZ.C6 },
        { b: 15, lane: 2, hz: HZ.D6 },
        { b: 16, lane: 1, hz: HZ.B5 },
        { b: 17, lane: 2, hz: HZ.C6 },
        { b: 18, duet: [[0, HZ.C5], [2, HZ.G5]] }, // Twin-Cup Duet Chord!
      ],
    },
    {
      title: 'II. Honey Pop (114 BPM)',
      bpm: 114,
      startSec: 13.85,
      events: [
        { b: 0,    lane: 0, hz: HZ.C5 },
        { b: 1,    lane: 1, hz: HZ.E5 },
        { b: 2,    lane: 1, hz: HZ.G5 },
        { b: 3,    lane: 2, hz: HZ.A5 },
        { b: 4,    lane: 2, hz: HZ.C6 },
        { b: 5,    lane: 1, hz: HZ.A5 },
        { b: 6,    lane: 1, hz: HZ.G5, dur: 1.5 }, // Hold-Ribbon Note
        { b: 8,    lane: 0, hz: HZ.F5 },
        { b: 9,    lane: 1, hz: HZ.A5 },
        { b: 10,   lane: 2, hz: HZ.C6 },
        { b: 11,   lane: 1, hz: HZ.A5 },
        { b: 12,   duet: [[0, HZ.E5], [1, HZ.G5]] }, // Twin-Cup Duet Chord!
        { b: 13.5, lane: 2, hz: HZ.C6 },
        { b: 15,   lane: 1, hz: HZ.G5 },
        { b: 16,   lane: 0, hz: HZ.D5 },
        { b: 17,   lane: 1, hz: HZ.G5 },
        { b: 18,   lane: 2, hz: HZ.B5 },
        { b: 19,   lane: 2, hz: HZ.D6 },
        { b: 20,   duet: [[1, HZ.G5], [2, HZ.C6]] }, // Twin-Cup Duet Chord!
        { b: 21.5, lane: 0, hz: HZ.C5, dur: 1.4 }, // Hold-Ribbon Note
      ],
    },
    {
      title: 'III. Matcha Finale (122 BPM)',
      bpm: 122,
      startSec: 26.85,
      events: [
        { b: 0,     lane: 0, hz: HZ.E5 },
        { b: 1,     lane: 1, hz: HZ.G5 },
        { b: 2,     lane: 2, hz: HZ.A5 },
        { b: 3,     lane: 2, hz: HZ.C6 },
        { b: 4,     lane: 2, hz: HZ.D6 },
        { b: 5,     lane: 2, hz: HZ.E6 },
        { b: 6,     lane: 1, hz: HZ.C6 },
        { b: 7,     lane: 0, hz: HZ.A5 },
        { b: 8,     duet: [[0, HZ.F5], [2, HZ.C6]] }, // Twin-Cup Duet Chord!
        { b: 10,    lane: 2, hz: HZ.D6, dur: 1.5 }, // Hold-Ribbon Note
        { b: 12,    lane: 0, hz: HZ.G5 },
        { b: 13,    lane: 1, hz: HZ.A5 },
        { b: 14,    lane: 2, hz: HZ.C6 },
        { b: 15,    lane: 1, hz: HZ.A5 },
        { b: 16,    lane: 0, hz: HZ.C5 },
        { b: 16.75, lane: 1, hz: HZ.E5 },
        { b: 17.5,  lane: 2, hz: HZ.G5 },
        { b: 18.5,  duet: [[1, HZ.A5], [2, HZ.C6]] }, // Twin-Cup Duet Chord!
        { b: 20,    lane: 2, hz: HZ.D6 },
        { b: 21,    lane: 1, hz: HZ.B5 },
        { b: 22,    lane: 0, hz: HZ.G5 },
        { b: 23.5,  duet: [[0, HZ.C5], [2, HZ.C6]] }, // Grand Finale Twin-Cup Duet Chord!
      ],
    },
  ];

  const notes = [];
  let duetSeq = 1;
  let songEndSec = 40;

  function buildFullMedleyNotes() {
    notes.length = 0;
    duetSeq = 1;
    let maxEnd = 0;
    for (let c = 0; c < CHARTS.length; c += 1) {
      const ch = CHARTS[c];
      const beatSec = 60 / ch.bpm;
      for (let i = 0; i < ch.events.length; i += 1) {
        const ev = ch.events[i];
        const hitTime = ch.startSec + ev.b * beatSec;
        if (ev.duet) {
          const gid = duetSeq;
          duetSeq += 1;
          const pairLanes = [ev.duet[0][0], ev.duet[1][0]];
          for (let k = 0; k < 2; k += 1) {
            notes.push({
              lane: ev.duet[k][0],
              hz: ev.duet[k][1],
              kind: 'duet',
              duetId: gid,
              partnerLane: pairLanes[1 - k],
              hitTime,
              endTime: hitTime,
              hit: false,
              missed: false,
              holding: false,
              holdCompleted: false,
              holdTickT: 0,
            });
          }
          maxEnd = Math.max(maxEnd, hitTime);
        } else {
          const isHold = Number(ev.dur) > 0;
          const endTime = isHold ? hitTime + ev.dur * beatSec : hitTime;
          notes.push({
            lane: ev.lane,
            hz: ev.hz,
            kind: isHold ? 'hold' : 'tap',
            duetId: 0,
            partnerLane: -1,
            hitTime,
            endTime,
            hit: false,
            missed: false,
            holding: false,
            holdCompleted: false,
            holdTickT: 0,
          });
          maxEnd = Math.max(maxEnd, endTime);
        }
      }
    }
    songEndSec = maxEnd + 1.05;
  }

  let songTime = 0;
  let activeChartIdx = 0;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let perfectCount = 0;
  let greatCount = 0;
  let goodCount = 0;
  let duetCount = 0;
  let missBuzzCd = 0;

  const cupSquash = [0, 0, 0];
  const cupGlow = [0, 0, 0];
  const saucerRipples = []; // { lane, age, life, color }
  const activePointers = new Map(); // pointerId -> lane
  let backdrop = null;

  function isLaneHeld(lane, api) {
    for (const heldLane of activePointers.values()) {
      if (heldLane === lane) return true;
    }
    if (lane === 0 && (api.keys.has('Digit1') || api.keys.has('KeyA') || api.keys.has('ArrowLeft'))) return true;
    if (lane === 1 && (api.keys.has('Digit2') || api.keys.has('KeyS') || api.keys.has('ArrowDown'))) return true;
    if (lane === 2 && (api.keys.has('Digit3') || api.keys.has('KeyD') || api.keys.has('ArrowRight'))) return true;
    return false;
  }

  function spawnSaucerRipple(lane, color) {
    if (saucerRipples.length >= 16) saucerRipples.shift();
    saucerRipples.push({ lane, age: 0, life: 0.45, color });
  }

  function getActiveChart() {
    for (let i = CHARTS.length - 1; i >= 0; i -= 1) {
      if (songTime >= CHARTS[i].startSec - 1.1) return i;
    }
    return 0;
  }

  function scoreSingleNote(note, dtErr, api, silentPopup = false) {
    note.hit = true;
    if (note.kind === 'hold') {
      note.holding = true;
      note.holdTickT = 0.16;
    }

    let quality = 'good';
    let basePts = 13;
    let feverGain = 5;
    let judgeWord = 'GOOD';
    let wordColor = SAGE_DEEP;
    let pillBg = SAGE_SOFT;

    if (dtErr <= 0.088) {
      quality = 'perfect';
      basePts = 28;
      feverGain = 12;
      judgeWord = 'PERFECT!';
      wordColor = HONEY_DEEP;
      pillBg = '#FFE47E';
      perfectCount += 1;
    } else if (dtErr <= 0.17) {
      quality = 'great';
      basePts = 20;
      feverGain = 8;
      judgeWord = 'GREAT!';
      wordColor = ROSE_DEEP;
      pillBg = ROSE_SOFT;
      greatCount += 1;
    } else {
      goodCount += 1;
    }

    combo += 1;
    bestCombo = Math.max(bestCombo, combo);
    const comboMult = 1 + Math.min(0.8, Math.floor((combo - 1) / 6) * 0.2);
    const pts = Math.round(basePts * comboMult * api.feverMult());
    score += pts;

    cupSquash[note.lane] = 1;
    cupGlow[note.lane] = 1;
    spawnSaucerRipple(note.lane, CUP_STYLES[note.lane].band);

    // Real musical pitch chime via audio.js rhythmNote(hz, quality)!
    api.sfx('rhythmNote', note.hz, quality);
    api.addFever(feverGain, { x: W / 2, y: 84 });

    api.burst(LANES[note.lane], HIT_Y - 10, quality === 'perfect' ? 12 : 7, [
      CUP_STYLES[note.lane].body,
      BUTTER,
      CREAM,
    ], {
      shapes: quality === 'perfect' ? ['star', 'spark'] : ['petal', 'dot'],
      speed: quality === 'perfect' ? 76 : 52,
    });

    if (!silentPopup) {
      api.popup(LANES[note.lane], HIT_Y - 38, `${judgeWord} +${pts}`, wordColor, {
        bg: pillBg,
        fontSize: quality === 'perfect' ? 11.5 : 10.5,
      });
    }

    // Check if partner note of a Twin-Cup Duet Chord was also hit!
    if (note.kind === 'duet' && note.duetId > 0) {
      const sibling = notes.find((n) => n !== note && n.duetId === note.duetId);
      if (sibling && sibling.hit) {
        duetCount += 1;
        const duetBonus = Math.round(45 * api.feverMult());
        score += duetBonus;
        api.addFever(18, { x: W / 2, y: 84 });
        const midX = (LANES[note.lane] + LANES[sibling.lane]) / 2;
        api.popup(midX, HIT_Y - 56, `DUET CHORD! +${duetBonus}`, ROSE_DEEP, {
          bg: '#FFE278',
          fontSize: 12,
        });
        api.burst(midX, HIT_Y - 24, 16, [ROSE, BUTTER, MINT, CREAM], {
          shapes: ['heart', 'star'],
          speed: 86,
        });
        api.sendCheer('Twin-Cup Duet Chord!', { kind: 'duet' });
      }
    }

    api.emitProgress({
      score,
      combo,
      canCollectEarly: score >= THRESHOLDS[0],
      statusText: combo >= 2 ? `Score: ${score} | Combo x${combo}` : `Score: ${score}`,
      hintText: CHARTS[activeChartIdx].title,
    });
  }

  function tapLane(lane, api) {
    if (api.isFinishing()) return;
    cupSquash[lane] = Math.max(cupSquash[lane], 0.72);
    cupGlow[lane] = Math.max(cupGlow[lane], 0.55);

    let bestNote = null;
    let bestErr = 0.255; // +/-255ms hit window (~47px)
    for (let i = 0; i < notes.length; i += 1) {
      const n = notes[i];
      if (n.lane !== lane || n.hit || n.missed) continue;
      const err = Math.abs(n.hitTime - songTime);
      if (err <= bestErr) {
        bestErr = err;
        bestNote = n;
      }
    }

    if (bestNote) {
      scoreSingleNote(bestNote, bestErr, api, false);
    } else {
      // Gentle porcelain tap feedback when tapping an empty cup
      const fallbackHz = lane === 0 ? HZ.C5 : lane === 1 ? HZ.E5 : HZ.G5;
      api.sfx('rhythmNote', fallbackHz, 'good');
      spawnSaucerRipple(lane, 'rgba(59, 40, 32, 0.25)');
    }
  }

  function tryTapDuetTieBar(x, y, api) {
    // Single-mouse / accessibility assist: tapping the Golden Heart Tie-Bar between a duet chord rings BOTH cups!
    for (let i = 0; i < notes.length; i += 1) {
      const a = notes[i];
      if (a.kind !== 'duet' || a.hit || a.missed) continue;
      const err = Math.abs(a.hitTime - songTime);
      if (err > 0.245) continue;
      const b = notes.find((n) => n !== a && n.duetId === a.duetId && !n.hit && !n.missed);
      if (!b) continue;
      const minX = Math.min(LANES[a.lane], LANES[b.lane]);
      const maxX = Math.max(LANES[a.lane], LANES[b.lane]);
      const midX = (minX + maxX) / 2;
      const ny = HIT_Y - (a.hitTime - songTime) * NOTE_SPEED;
      if (Math.abs(x - midX) <= 28 && Math.abs(y - ny) <= 36) {
        scoreSingleNote(a, err, api, true);
        scoreSingleNote(b, err, api, true);
        return true;
      }
    }
    return false;
  }

  function buildChimeReward(api) {
    // Latches hadFever properly via api.fever.hadFever inside api.buildReward!
    const headline =
      score >= THRESHOLDS[2]
        ? 'Porcelain Chime Virtuoso!'
        : score >= THRESHOLDS[1]
          ? 'Sweet Melody Maestro!'
          : score >= THRESHOLDS[0]
            ? 'Cozy Teacup Musician!'
            : 'Warm Chime Rehearsal!';
    return api.buildReward({
      score,
      thresholds: THRESHOLDS,
      materialKey: 'yarn',
      hadFever: Boolean(api.fever.hadFever),
      bestCombo,
      headline,
      summary: `${perfectCount} Perfect | ${duetCount} Duets | Best x${bestCombo}`,
    });
  }

  function drawPorcelainTeacup(ctx, laneIdx, beatPulse, feverActive) {
    const cx = LANES[laneIdx];
    const cy = HIT_Y;
    const style = CUP_STYLES[laneIdx];
    const sq = cupSquash[laneIdx];
    const glow = cupGlow[laneIdx];

    // Rising curling steam wisps above warm tea!
    const steamCount = feverActive ? 3 : 2;
    for (let s = 0; s < steamCount; s += 1) {
      const phase = (songTime * 1.15 + s * 0.5 + laneIdx * 0.33) % 1;
      const sy = cy - 18 - phase * 26;
      const sx = cx + (s - 0.5) * 8 + Math.sin(phase * Math.PI * 2 + laneIdx) * 3.5;
      ctx.save();
      ctx.globalAlpha = (1 - phase) * (feverActive ? 0.55 : 0.38);
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx - 3, sy + 2, sx + 1, sy - 3);
      ctx.stroke();
      ctx.restore();
    }

    // BPM-synced pulsing beat ring around saucer rim!
    const ringR = 32 + beatPulse * 6;
    ctx.save();
    ctx.globalAlpha = 0.22 + (1 - beatPulse) * 0.32;
    ctx.strokeStyle = feverActive ? HONEY : style.band;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 9, ringR, 12 + beatPulse * 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Tap ripple rings expanding from saucer
    for (let i = 0; i < saucerRipples.length; i += 1) {
      const rp = saucerRipples[i];
      if (rp.lane !== laneIdx) continue;
      const u = clamp(rp.age / rp.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.78;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2.2 * (1 - u);
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 28 + u * 20, 11 + u * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Joyful clink squash-and-stretch transform
    const scaleX = 1 + Math.sin(sq * Math.PI) * 0.17;
    const scaleY = 1 - Math.sin(sq * Math.PI) * 0.15;

    ctx.save();
    ctx.translate(cx, cy + 8);
    ctx.scale(scaleX, scaleY);

    // Solid comic saucer shadow
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(1.5, 4.5, 32, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Porcelain saucer
    ctx.fillStyle = glow > 0.2 ? '#FFF4CE' : CREAM;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, 2, 31, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = style.band;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Curved porcelain D-handle on right
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(19, -9, 6.5, -Math.PI * 0.52, Math.PI * 0.52);
    ctx.stroke();
    ctx.strokeStyle = style.body;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(19, -9, 6.5, -Math.PI * 0.52, Math.PI * 0.52);
    ctx.stroke();

    // Rounded porcelain teacup bowl
    ctx.fillStyle = style.body;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, -18);
    ctx.lineTo(20, -18);
    ctx.quadraticCurveTo(19, 3, 0, 3);
    ctx.quadraticCurveTo(-19, 3, -20, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Painted decorative stripe band + happy closed-eye smile on front of mug
    ctx.strokeStyle = style.band;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-17.5, -11.5);
    ctx.quadraticCurveTo(0, -9, 17.5, -11.5);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-5.5, -5.5, 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5.5, -5.5, 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Top rim & glossy warm tea surface (target saucer-rim hit line!)
    ctx.fillStyle = CREAM;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -18, 20, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = style.tea;
    ctx.beginPath();
    ctx.ellipse(0, -17.6, 16.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tea specular crescent
    ctx.fillStyle = 'rgba(255, 253, 247, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-5, -18.5, 5.5, 1.4, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Subtle keybind pill below saucer
    drawComicRect(ctx, cx - 20, cy + 26, 40, 15, 7.5, CREAM_WARM, INK, 1.4, 0);
    ctx.fillStyle = INK_SOFT;
    ctx.font = `800 9px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(style.keyHint, cx, cy + 33.8);
  }

  function drawChimeNote(ctx, note) {
    const headY = HIT_Y - (note.hitTime - songTime) * NOTE_SPEED;
    const tailY = HIT_Y - (note.endTime - songTime) * NOTE_SPEED;
    if (headY < SPAWN_TOP_Y - 26 && tailY < SPAWN_TOP_Y - 26) return;
    if (tailY > H + 24) return;

    const cx = LANES[note.lane];
    const style = CUP_STYLES[note.lane];

    // Hold-Ribbon sustained satin tail
    if (note.kind === 'hold') {
      const clampedHeadY = note.holding ? HIT_Y - 8 : headY;
      const topY = Math.max(SPAWN_TOP_Y - 8, tailY);
      if (clampedHeadY > topY + 2) {
        drawComicRect(
          ctx,
          cx - 9,
          topY,
          18,
          clampedHeadY - topY,
          9,
          note.holding ? '#FFE278' : style.body,
          INK,
          1.8,
          0
        );
        // Inner cream ribbon stitch
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, topY + 6);
        ctx.lineTo(cx, clampedHeadY - 6);
        ctx.stroke();

        // Tail cap star
        drawFourPointStar(ctx, cx, topY, 6.5, BUTTER, INK, 1.4);
      }
      if (note.hit) return;
    }

    if (note.hit || headY < SPAWN_TOP_Y - 18) return;

    const isDuet = note.kind === 'duet';
    const w = 34;
    const h = 24;
    drawComicRect(
      ctx,
      cx - w / 2,
      headY - h / 2,
      w,
      h,
      9,
      isDuet ? '#FFE074' : style.body,
      INK,
      2.1,
      2
    );

    // Top glaze highlight
    roundRectPath(ctx, cx - w / 2 + 4, headY - h / 2 + 2.5, w - 8, 4.5, 2.2);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.72)';
    ctx.fill();

    // Little eighth-note glyph on sugar charm
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx - 2, headY + 3, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 0.8, headY + 3);
    ctx.lineTo(cx + 0.8, headY - 5.5);
    ctx.lineTo(cx + 5.5, headY - 3.5);
    ctx.stroke();
  }

  return createArcadeRunner(canvas, callbacks, {
    gameId: 'teacupChime',
    feverDuration: 8.5,
    feverRimOpts: SHARED_FEVER_RIM_OPTS,
    coopBannerOpts: SHARED_COOP_BANNER_OPTS,
    updateWhileFinishing: true,
    onInit(api) {
      buildFullMedleyNotes();

      backdrop = api.backdrop((bctx, bw, bh) => {
        const g = bctx.createLinearGradient(0, 0, 0, bh);
        g.addColorStop(0, '#F5F0FC');
        g.addColorStop(0.55, '#FDF1EE');
        g.addColorStop(1, '#F5E3CE');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, bw, bh);

        // Cozy patisserie table surface at bottom
        drawComicRect(bctx, -4, 304, bw + 8, 100, 4, '#EAD4B8', INK, 2, 0);
        // Lace table runner strip
        drawComicRect(bctx, 16, 310, bw - 32, 62, 16, '#FFF9EE', INK, 1.8, 2);

        // 3 Vertical musical staff lane tracks
        for (let i = 0; i < LANES.length; i += 1) {
          const lx = LANES[i];
          roundRectPath(bctx, lx - 22, 68, 44, HIT_Y - 68, 12);
          bctx.fillStyle = 'rgba(255, 253, 247, 0.5)';
          bctx.fill();

          bctx.save();
          bctx.strokeStyle = 'rgba(59, 40, 32, 0.16)';
          bctx.lineWidth = 1.8;
          bctx.setLineDash([5, 5]);
          bctx.beginPath();
          bctx.moveTo(lx, 74);
          bctx.lineTo(lx, HIT_Y - 16);
          bctx.stroke();
          bctx.restore();
        }

        // Horizontal golden saucer-rim judgement line
        bctx.strokeStyle = 'rgba(214, 124, 34, 0.42)';
        bctx.lineWidth = 2;
        bctx.beginPath();
        bctx.moveTo(32, HIT_Y - 8);
        bctx.lineTo(bw - 32, HIT_Y - 8);
        bctx.stroke();
      });

      api.emitProgress({
        score: 0,
        combo: 0,
        canCollectEarly: false,
        statusText: 'Score: 0',
        hintText: CHARTS[0].title,
      });
    },
    onDown(x, y, e, api) {
      if (tryTapDuetTieBar(x, y, api)) {
        return;
      }
      const lane = x < 123 ? 0 : x < 217 ? 1 : 2;
      const pid = e && e.pointerId !== undefined ? e.pointerId : 'mouse';
      activePointers.set(pid, lane);
      tapLane(lane, api);
    },
    onUp(_x, _y, e) {
      if (!e || e.type === 'blur' || e.type === 'cancel') {
        activePointers.clear();
        return;
      }
      const pid = e.pointerId !== undefined ? e.pointerId : 'mouse';
      activePointers.delete(pid);
    },
    onKeyDown(e, api) {
      if (e.repeat) return;
      if (e.code === 'Digit1' || e.code === 'KeyA' || e.code === 'ArrowLeft') {
        tapLane(0, api);
      } else if (e.code === 'Digit2' || e.code === 'KeyS' || e.code === 'ArrowDown') {
        tapLane(1, api);
      } else if (e.code === 'Digit3' || e.code === 'KeyD' || e.code === 'ArrowRight') {
        tapLane(2, api);
      }
    },
    onUpdate(dt, api) {
      songTime += dt;
      if (missBuzzCd > 0) missBuzzCd = Math.max(0, missBuzzCd - dt);

      for (let i = 0; i < 3; i += 1) {
        if (cupSquash[i] > 0) cupSquash[i] = Math.max(0, cupSquash[i] - dt * 5.2);
        if (cupGlow[i] > 0) cupGlow[i] = Math.max(0, cupGlow[i] - dt * 3.4);
      }
      for (let i = saucerRipples.length - 1; i >= 0; i -= 1) {
        saucerRipples[i].age += dt;
        if (saucerRipples[i].age >= saucerRipples[i].life) {
          saucerRipples.splice(i, 1);
        }
      }

      if (api.isFinishing()) return;

      // Track melody chart transitions!
      const nextChart = getActiveChart();
      if (nextChart !== activeChartIdx) {
        activeChartIdx = nextChart;
        api.popup(W / 2, 102, CHARTS[activeChartIdx].title, INK, {
          bg: '#FFE89A',
          fontSize: 11,
          life: 1.15,
        });
        api.emitProgress({
          score,
          combo,
          canCollectEarly: score >= THRESHOLDS[0],
          statusText: `Score: ${score}`,
          hintText: CHARTS[activeChartIdx].title,
        });
      }

      // Update Hold-Ribbon sustain ticks & Miss checks
      for (let i = 0; i < notes.length; i += 1) {
        const n = notes[i];
        if (n.holding && !n.holdCompleted) {
          if (songTime >= n.endTime) {
            n.holding = false;
            n.holdCompleted = true;
            const bonus = Math.round(24 * api.feverMult());
            score += bonus;
            cupSquash[n.lane] = 0.85;
            api.sfx('rhythmNote', Math.min(1975, n.hz * 1.498), 'perfect');
            api.addFever(10, { x: W / 2, y: 84 });
            api.popup(LANES[n.lane], HIT_Y - 40, `RIBBON! +${bonus}`, HONEY_DEEP, {
              bg: '#FFE580',
              fontSize: 11,
            });
            api.burst(LANES[n.lane], HIT_Y - 12, 10, [BUTTER, CREAM, CUP_STYLES[n.lane].body], {
              shapes: ['star', 'spark'],
              speed: 68,
            });
          } else if (isLaneHeld(n.lane, api)) {
            cupGlow[n.lane] = Math.max(cupGlow[n.lane], 0.8);
            n.holdTickT -= dt;
            if (n.holdTickT <= 0) {
              n.holdTickT = 0.18;
              score += Math.round(6 * api.feverMult());
              api.addFever(3);
              api.particles.spawn(LANES[n.lane] + (Math.random() - 0.5) * 14, HIT_Y - 14, {
                vy: -55,
                vx: (Math.random() - 0.5) * 24,
                shape: 'star',
                color: BUTTER,
                size: 3.1,
                life: 0.36,
              });
            }
          } else {
            // Early release ends ribbon hold cleanly without breaking initial hit combo
            n.holding = false;
            n.holdCompleted = true;
          }
        }

        // Missed note check: resets combo cleanly + MISS popup + missBuzz SFX!
        if (!n.hit && !n.missed && songTime > n.hitTime + 0.255) {
          n.missed = true;
          combo = 0;
          if (missBuzzCd <= 0) {
            missBuzzCd = 0.18;
            api.sfx('missBuzz');
          }
          api.popup(LANES[n.lane], HIT_Y - 26, 'MISS', ROSE_DEEP, {
            bg: '#FBE6EA',
            fontSize: 10.5,
            life: 0.65,
          });
          api.emitProgress({
            score,
            combo: 0,
            canCollectEarly: score >= THRESHOLDS[0],
            statusText: `Score: ${score}`,
            hintText: 'Tap right as sugar notes cross the porcelain saucer rims!',
          });
        }
      }

      if (songTime >= songEndSec) {
        api.sfx('celebrate');
        api.haptic('win');
        api.popup(W / 2, 185, 'BRAVO ENCORE!', INK, { bg: '#FFE274', fontSize: 13 });
        api.finishAfter(0.65, () => buildChimeReward(api));
      }
    },
    onDraw(ctx, _renderDt, api) {
      backdrop?.draw(ctx, api.dpr);

      const curChart = CHARTS[activeChartIdx];
      const beatSec = 60 / curChart.bpm;
      const chartLocalSec = Math.max(0, songTime - curChart.startSec);
      const beatPulse = (chartLocalSec % beatSec) / beatSec;

      // Clip falling notes cleanly below HUD area
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 66, W, HIT_Y - 40);
      ctx.clip();

      // Golden tie-bars connecting Twin-Cup Duet Chords!
      const drawnDuetBars = new Set();
      for (let i = 0; i < notes.length; i += 1) {
        const a = notes[i];
        if (a.kind !== 'duet' || a.hit || a.missed || drawnDuetBars.has(a.duetId)) continue;
        const b = notes.find((n) => n !== a && n.duetId === a.duetId && !n.hit && !n.missed);
        if (!b) continue;
        drawnDuetBars.add(a.duetId);
        const ny = HIT_Y - (a.hitTime - songTime) * NOTE_SPEED;
        if (ny < SPAWN_TOP_Y - 20 || ny > HIT_Y + 34) continue;
        const x1 = Math.min(LANES[a.lane], LANES[b.lane]);
        const x2 = Math.max(LANES[a.lane], LANES[b.lane]);
        const midX = (x1 + x2) / 2;

        drawComicRect(ctx, x1, ny - 4, x2 - x1, 8, 4, '#FFE274', INK, 1.8, 0);
        // Center Duet Heart badge
        ctx.fillStyle = ROSE;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(midX, ny, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawFourPointStar(ctx, midX, ny, 4.5, CREAM, INK, 1);
      }

      // Draw Hold-Ribbons & Sugar Chime Notes
      for (let i = 0; i < notes.length; i += 1) {
        if (!notes[i].missed) {
          drawChimeNote(ctx, notes[i]);
        }
      }
      ctx.restore();

      // 3 Hand-Inked Porcelain Teacups (Rose, Butter, Mint)
      for (let i = 0; i < 3; i += 1) {
        drawPorcelainTeacup(ctx, i, beatPulse, api.fever.active);
      }

      const timeLeft = Math.max(0, songEndSec - songTime);
      drawArcadeHud(ctx, {
        leftText: `Score: ${score}`,
        midText: combo >= 3 ? `x${combo} CHIME` : `${curChart.bpm} BPM`,
        midBg: api.fever.active ? '#FFD55A' : combo >= 5 ? ROSE_SOFT : MINT_SOFT,
        rightText: `${Math.ceil(timeLeft)}s`,
        progress: clamp(songTime / songEndSec, 0, 1),
        progressColor: MINT,
      });
    },
    buildReward: buildChimeReward,
  }, coopOption);
}

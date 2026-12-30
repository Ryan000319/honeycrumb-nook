// Honeycrumb Nook: Shared Mini-Game Juice, Fever, Particles, Popups, Arcade Shell & How-To Card
// Zero-dependency Canvas/UI helpers used across all 22 mini-games.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.

export const INK = '#3B2820';
export const CREAM = '#FFFDF7';
const FONT_STACK =
  "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', 'Hiragino Maru Gothic ProN', system-ui, sans-serif";

const ZERO_OFFSET = { x: 0, y: 0 };
let activeRunnerFrameSeq = 0;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeText(value) {
  return String(value ?? '').replace(/[\u2013\u2014]/g, '-');
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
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

let cachedReducedMotionMql = null;

function isReducedMotion() {
  if (typeof window === 'undefined') return false;
  const power = window.__shPower;
  if (power && typeof power.getState === 'function') {
    const gs = power.getState();
    if (gs && typeof gs.reducedMotion === 'boolean') {
      return gs.reducedMotion;
    }
  }
  try {
    if (!cachedReducedMotionMql && typeof window.matchMedia === 'function') {
      cachedReducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    }
    return Boolean(cachedReducedMotionMql && cachedReducedMotionMql.matches);
  } catch {
    return false;
  }
}

// ============================================================================
// Hitstop & Tactile Screen Shake (Clamped <= 45ms Hitstop, Reduced-Motion Safe)
// ============================================================================

export function createJuiceState() {
  return {
    hitstop: 0,
    shakeTime: 0,
    shakeDur: 0,
    shakeAmp: 0,
    shakePhase: 0,
    shakeX: 0,
    shakeY: 0,
  };
}

export function triggerHitstop(juiceState, ms = 32) {
  if (!juiceState || typeof juiceState !== 'object') return;
  const clampedMs = clamp(Number(ms) || 0, 0, 45);
  const nextSec = clampedMs / 1000;
  juiceState.hitstop = Math.max(Number(juiceState.hitstop) || 0, nextSec);
}

export function consumeHitstop(juiceState, dtSec = 0.016) {
  if (!juiceState || typeof juiceState !== 'object') return false;
  const remaining = Number(juiceState.hitstop) || 0;
  if (remaining <= 0) return false;
  const step = Math.max(0, Math.min(Number(dtSec) || 0.016, 0.05));
  juiceState.hitstop = Math.max(0, remaining - step);
  return true;
}

export function triggerShake(juice, amp = 4, durSec = 0.18) {
  if (!juice || typeof juice !== 'object') return;
  if (isReducedMotion()) {
    juice.shakeTime = 0;
    juice.shakeDur = 0;
    juice.shakeAmp = 0;
    juice.shakeX = 0;
    juice.shakeY = 0;
    return;
  }
  const nextAmp = clamp(Number(amp) || 0, 0, 14);
  const nextDur = clamp(Number(durSec) || 0.18, 0.03, 0.65);
  if (nextAmp <= 0) return;

  const prevTime = Math.max(0, Number(juice.shakeTime) || 0);
  const prevDur = Math.max(0.03, Number(juice.shakeDur) || nextDur);
  const prevEnv = prevTime > 0 ? clamp(prevTime / prevDur, 0, 1) : 0;
  const prevEffectiveAmp = (Number(juice.shakeAmp) || 0) * prevEnv;

  if (nextAmp >= prevEffectiveAmp) {
    juice.shakeAmp = nextAmp;
    juice.shakeDur = nextDur;
    juice.shakeTime = Math.max(prevTime, nextDur);
  } else {
    juice.shakeTime = Math.max(prevTime, nextDur * 0.6);
  }
  if (!Number.isFinite(juice.shakePhase) || prevEffectiveAmp <= 0.05) {
    juice.shakePhase = Math.random() * Math.PI * 2;
  }
  juice.shakeX = Math.cos(juice.shakePhase) * juice.shakeAmp;
  juice.shakeY = Math.sin(juice.shakePhase * 1.37) * juice.shakeAmp * 0.82;
}

export function updateJuiceState(juice, dtSec = 0.016) {
  if (!juice || typeof juice !== 'object') return;
  if (isReducedMotion()) {
    juice.shakeTime = 0;
    juice.shakeAmp = 0;
    juice.shakeX = 0;
    juice.shakeY = 0;
    return;
  }
  const rem = Number(juice.shakeTime) || 0;
  if (rem <= 0) {
    juice.shakeTime = 0;
    juice.shakeAmp = 0;
    juice.shakeX = 0;
    juice.shakeY = 0;
    return;
  }
  const step = Math.max(0, Math.min(Number(dtSec) || 0.016, 0.08));
  const nextTime = Math.max(0, rem - step);
  juice.shakeTime = nextTime;
  if (nextTime <= 0) {
    juice.shakeAmp = 0;
    juice.shakeX = 0;
    juice.shakeY = 0;
    return;
  }
  const dur = Math.max(0.03, Number(juice.shakeDur) || 0.18);
  const ratio = clamp(nextTime / dur, 0, 1);
  const env = ratio * ratio;
  const phase = (Number(juice.shakePhase) || 0) + step * 54;
  juice.shakePhase = phase;
  const amp = (Number(juice.shakeAmp) || 0) * env;
  juice.shakeX = Math.cos(phase) * amp;
  juice.shakeY = Math.sin(phase * 1.37) * amp * 0.82;
}

export function getShakeOffset(juice) {
  if (!juice || typeof juice !== 'object' || isReducedMotion()) {
    return { x: 0, y: 0 };
  }
  if (!((Number(juice.shakeTime) || 0) > 0)) {
    return { x: 0, y: 0 };
  }
  return {
    x: Number(juice.shakeX) || 0,
    y: Number(juice.shakeY) || 0,
  };
}

// ============================================================================
// Cozy Haptics (Core Haptics Native Bridge + Power Governor + Vibrate Fallback)
// ============================================================================

const HAPTIC_KIND_MAP = {
  soft: 'soft',
  light: 'light',
  tap: 'tap',
  merge: 'merge',
  medium: 'medium',
  pop: 'pop',
  heavy: 'heavy',
  warn: 'warn',
  warning: 'warn',
  miss: 'warn',
  error: 'warn',
  fever: 'fever',
  win: 'win',
  success: 'win',
  celebrate: 'celebrate',
  nudge: 'nudge',
};

const HAPTIC_PATTERNS = {
  soft: 10,
  light: 10,
  tap: 10,
  pop: 15,
  medium: 18,
  merge: [14, 18, 22],
  heavy: 26,
  warn: [18, 28, 18],
  nudge: [20, 36, 20],
  fever: [20, 26, 20, 26, 36],
  win: [24, 30, 24, 30, 48],
  celebrate: [18, 28, 22, 28, 42],
};

export function playCozyHaptic(kind = 'soft') {
  try {
    const win = typeof window !== 'undefined' ? window : null;
    const power = win ? win.__shPower : null;
    if (power) {
      const gs = typeof power.getState === 'function' ? power.getState() : null;
      const profile = typeof power.getProfile === 'function' ? power.getProfile() : null;
      if (gs && gs.hapticsEnabled === false) return false;
      if (profile && profile.hapticsAllowed === false) return false;
    }

    const raw = String(kind || 'soft').trim().toLowerCase();
    const mappedKind = HAPTIC_KIND_MAP[raw] || 'soft';

    if (win && typeof win.__shTriggerHaptic === 'function') {
      return Boolean(win.__shTriggerHaptic(mappedKind));
    }

    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return false;
    }
    const pattern = HAPTIC_PATTERNS[mappedKind] || HAPTIC_PATTERNS.soft;
    navigator.vibrate(pattern);
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// Golden Hour Oven Glow (Escalating Fever Meter & Zero-Gradient Comic Rim)
// ============================================================================

export function createFeverState(duration = 8.5) {
  const dur = Math.max(2, Number(duration) || 8.5);
  return {
    charge: 0,
    active: false,
    timer: 0,
    duration: dur,
    triggeredCount: 0,
    feverCount: 0,
    hadFever: false,
    glowPhase: 0,
  };
}

export function addFeverCharge(fever, amount = 22) {
  if (!fever || typeof fever !== 'object') return false;
  const add = Math.max(0, Number(amount) || 0);
  const dur = Math.max(2, Number(fever.duration) || 8.5);
  fever.duration = dur;

  if (fever.active) {
    fever.hadFever = true;
    fever.timer = Math.min(dur, (Number(fever.timer) || 0) + Math.min(1.8, add * 0.035));
    return false;
  }

  fever.charge = clamp((Number(fever.charge) || 0) + add, 0, 100);
  if (fever.charge >= 100) {
    fever.charge = 100;
    fever.active = true;
    fever.timer = dur;
    const nextCount = Math.max(Number(fever.feverCount) || 0, Number(fever.triggeredCount) || 0) + 1;
    fever.triggeredCount = nextCount;
    fever.feverCount = nextCount;
    fever.hadFever = true;
    playCozyHaptic('fever');
    return true;
  }
  return false;
}

export function updateFeverState(fever, dtSec = 0.016) {
  if (!fever || typeof fever !== 'object') return;
  const dt = Math.max(0, Math.min(Number(dtSec) || 0.016, 0.1));
  fever.glowPhase = ((Number(fever.glowPhase) || 0) + dt * (fever.active ? 4.4 : 2.1)) % (Math.PI * 2);

  if (fever.active) {
    fever.hadFever = true;
    if (!((Number(fever.feverCount) || 0) > 0)) {
      const count = Math.max(1, Number(fever.triggeredCount) || 1);
      fever.feverCount = count;
      fever.triggeredCount = count;
    }
    const dur = Math.max(0.1, Number(fever.duration) || 8.5);
    fever.timer = Math.max(0, (Number(fever.timer) || 0) - dt);
    fever.charge = clamp((fever.timer / dur) * 100, 0, 100);
    if (fever.timer <= 0) {
      fever.active = false;
      fever.timer = 0;
      fever.charge = 0;
    }
  } else if (fever.charge > 0) {
    fever.charge = Math.max(0, fever.charge - dt * 1.15);
  }
}

export function getFeverMultiplier(fever) {
  if (!fever || typeof fever !== 'object' || !fever.active) return 1;
  const count = Math.max(1, Number(fever.feverCount) || Number(fever.triggeredCount) || 1);
  if (count >= 3) return 2.0;
  if (count === 2) return 1.75;
  return 1.5;
}

export function drawFeverRim(ctx, fever, w = 340, h = 400, opts = {}) {
  if (!ctx || !fever || typeof fever !== 'object') return;
  if (activeRunnerFrameSeq > 0) {
    fever._drawnFrame = activeRunnerFrameSeq;
  }
  const chargeRatio = clamp((Number(fever.charge) || 0) / 100, 0, 1);
  if (!fever.active && chargeRatio <= 0.01) return;

  const options = opts && typeof opts === 'object' ? opts : {};
  const pulse = isReducedMotion() ? 0.5 : 0.5 + 0.5 * Math.sin(Number(fever.glowPhase) || 0);

  ctx.save();

  if (fever.active && options.showFrame !== false) {
    // Layered warm cel-shaded comic strokes (zero per-frame gradient allocations)
    ctx.lineJoin = 'round';
    ctx.lineWidth = 11;
    ctx.strokeStyle = `rgba(255, 212, 96, ${(0.12 + pulse * 0.09).toFixed(3)})`;
    ctx.strokeRect(5.5, 5.5, Math.max(2, w - 11), Math.max(2, h - 11));

    ctx.lineWidth = 5.5;
    ctx.strokeStyle = `rgba(255, 186, 66, ${(0.19 + pulse * 0.12).toFixed(3)})`;
    ctx.strokeRect(2.75, 2.75, Math.max(2, w - 5.5), Math.max(2, h - 5.5));

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = `rgba(240, 162, 40, ${(0.55 + pulse * 0.24).toFixed(3)})`;
    ctx.strokeRect(1.5, 1.5, Math.max(2, w - 3), Math.max(2, h - 3));
  }

  if (options.showBar !== false) {
    const barX = Number.isFinite(options.barX) ? options.barX : 12;
    const barY = Number.isFinite(options.barY) ? options.barY : 3;
    const barW = Math.max(40, Number.isFinite(options.barW) ? options.barW : w - 24);
    const barH = fever.active ? 5.5 : 4.5;
    const dur = Math.max(0.1, Number(fever.duration) || 8.5);
    const progress = fever.active ? clamp((Number(fever.timer) || 0) / dur, 0, 1) : chargeRatio;
    const fillW = Math.min(barW, Math.max(barH, barW * progress));

    drawRoundedRectPath(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = 'rgba(59, 40, 32, 0.14)';
    ctx.fill();

    drawRoundedRectPath(ctx, barX, barY, fillW, barH, barH / 2);
    ctx.fillStyle = fever.active ? '#FFB53D' : '#F2BA49';
    ctx.fill();

    if (fillW > 8) {
      drawRoundedRectPath(ctx, barX + 2, barY + 0.8, fillW - 4, Math.max(1.5, barH * 0.42), barH / 4);
      ctx.fillStyle = fever.active ? '#FFF09E' : '#FFE38A';
      ctx.fill();
    }

    drawRoundedRectPath(ctx, barX, barY, fillW, barH, barH / 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  if (fever.active && options.showPill !== false) {
    const mult = getFeverMultiplier(fever);
    const multText = mult === 2 ? '2.0' : String(mult);
    const label = sanitizeText(options.label || `GLOW x${multText}!`);

    ctx.font = `800 9.5px ${FONT_STACK}`;
    const textW = ctx.measureText(label).width;
    const pillW = Number.isFinite(options.pillW) ? options.pillW : Math.max(92, Math.ceil(textW + 20));
    const pillH = Number.isFinite(options.pillH) ? options.pillH : 18;
    const px = Number.isFinite(options.pillX) ? options.pillX : (w - pillW) / 2;
    const py = Number.isFinite(options.pillY) ? options.pillY : 44;
    const scale = isReducedMotion() ? 1 : 1 + pulse * 0.03;

    ctx.save();
    ctx.translate(px + pillW / 2, py + pillH / 2);
    ctx.scale(scale, scale);

    // Solid comic offset shadow (2px 2px 0 #3B2820)
    drawRoundedRectPath(ctx, -pillW / 2 + 2, -pillH / 2 + 2, pillW, pillH, pillH / 2);
    ctx.fillStyle = INK;
    ctx.fill();

    // Pill surface
    drawRoundedRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    ctx.fillStyle = mult >= 2 ? '#FFD55A' : mult >= 1.75 ? '#FFDD6E' : '#FFE482';
    ctx.fill();

    // Top cel-art specular strip
    drawRoundedRectPath(ctx, -pillW / 2 + 6, -pillH / 2 + 2, Math.max(8, pillW - 12), 4, 2);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.65)';
    ctx.fill();

    // 2px #3B2820 comic border
    drawRoundedRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0.5);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// O(1) Reusable Particle Pool (Swap-Pop Expiry + Ring Overwrite, 8 Shapes)
// ============================================================================

const DEFAULT_PALETTE = ['#FFE37A', '#F7A8B2', '#9ED372', '#FFF6DC', '#F4B844'];
const DEFAULT_SHAPES = ['star', 'dot', 'petal'];

function drawMiniStar(ctx, r, color, outline) {
  ctx.beginPath();
  const inner = r * 0.38;
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI * i) / 4;
    const rad = i % 2 === 0 ? r : inner;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function drawMiniHeart(ctx, r, color, outline) {
  const s = r * 0.95;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.78);
  ctx.bezierCurveTo(-s * 1.2, s * 0.08, -s * 1.08, -s * 0.88, 0, -s * 0.28);
  ctx.bezierCurveTo(s * 1.08, -s * 0.88, s * 1.2, s * 0.08, 0, s * 0.78);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function drawMiniCrumb(ctx, r, color, outline) {
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, -r * 0.35);
  ctx.lineTo(-r * 0.15, -r * 0.92);
  ctx.lineTo(r * 0.88, -r * 0.42);
  ctx.lineTo(r * 0.72, r * 0.68);
  ctx.lineTo(-r * 0.52, r * 0.82);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function drawMiniSpark(ctx, r, color, outline) {
  ctx.beginPath();
  ctx.moveTo(r * 1.65, 0);
  ctx.lineTo(0, r * 0.44);
  ctx.lineTo(-r * 1.25, 0);
  ctx.lineTo(0, -r * 0.44);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.lineWidth = 0.95;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function drawMiniSlice(ctx, r, color, outline) {
  const rad = r * 1.25;
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  if (rad > 2.2) {
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.72, 0.14, Math.PI - 0.14, false);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = Math.max(0.8, rad * 0.16);
    ctx.stroke();
  }

  if (outline) {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI, false);
    ctx.closePath();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function createEmptyParticleSlot() {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    gravity: 145,
    drag: 0.96,
    size: 3.4,
    color: '#FFE37A',
    shape: 'dot',
    rot: 0,
    vrot: 0,
    age: 0,
    life: 0.5,
    outline: true,
  };
}

export function createParticlePool(maxItems = 180) {
  const capacity = Math.max(16, Math.min(512, Math.floor(Number(maxItems) || 180)));
  const slots = Array.from({ length: capacity }, createEmptyParticleSlot);
  let activeCount = 0;
  let ringCursor = 0;

  const pool = {
    items: slots,
    _drawnFrame: 0,
    get count() {
      return activeCount;
    },
    get activeCount() {
      return activeCount;
    },
    spawn(x, y, opts = {}) {
      let p;
      if (activeCount < capacity) {
        p = slots[activeCount];
        activeCount += 1;
      } else {
        const idx = ringCursor % capacity;
        ringCursor = (ringCursor + 1) % capacity;
        p = slots[idx];
      }

      const angle = Number.isFinite(opts.angle) ? opts.angle : Math.random() * Math.PI * 2;
      const speed = Number.isFinite(opts.speed) ? opts.speed : 38 + Math.random() * 88;
      const vx = Number.isFinite(opts.vx) ? opts.vx : Math.cos(angle) * speed;
      const vy = Number.isFinite(opts.vy) ? opts.vy : Math.sin(angle) * speed - 22;

      p.x = Number(x) || 0;
      p.y = Number(y) || 0;
      p.vx = vx;
      p.vy = vy;
      p.gravity = Number.isFinite(opts.gravity) ? opts.gravity : 145;
      p.drag = Number.isFinite(opts.drag) ? opts.drag : 0.96;
      p.size = Number.isFinite(opts.size) ? opts.size : 3.2 + Math.random() * 3.4;
      p.color = opts.color || DEFAULT_PALETTE[Math.floor(Math.random() * DEFAULT_PALETTE.length)];
      p.shape =
        opts.shape ||
        (Array.isArray(opts.shapes) && opts.shapes.length > 0
          ? opts.shapes[Math.floor(Math.random() * opts.shapes.length)]
          : DEFAULT_SHAPES[Math.floor(Math.random() * DEFAULT_SHAPES.length)]);
      p.rot = Number.isFinite(opts.rot)
        ? opts.rot
        : p.shape === 'spark'
          ? Math.atan2(vy, vx)
          : Math.random() * Math.PI * 2;
      p.vrot = Number.isFinite(opts.vrot)
        ? opts.vrot
        : p.shape === 'spark'
          ? 0
          : (Math.random() - 0.5) * 6;
      p.age = 0;
      p.life = Number.isFinite(opts.life) ? Math.max(0.12, opts.life) : 0.42 + Math.random() * 0.36;
      p.outline = opts.outline !== false;
    },
    spawnBurst(x, y, count = 12, palette = DEFAULT_PALETTE, opts = {}) {
      const colors = Array.isArray(palette) && palette.length > 0 ? palette : DEFAULT_PALETTE;
      const powerMode =
        typeof window !== 'undefined' && typeof window.__shPower?.getProfile === 'function'
          ? window.__shPower.getProfile()?.mode
          : 'nominal';
      const rawCount = Math.max(1, Math.min(48, Math.round(Number(count) || 12)));
      const n = powerMode === 'cool' ? Math.max(2, Math.ceil(rawCount * 0.55)) : rawCount;
      const shapesList =
        Array.isArray(opts.shapes) && opts.shapes.length > 0 ? opts.shapes : DEFAULT_SHAPES;

      for (let i = 0; i < n; i += 1) {
        const spreadAngle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        const speedBase = Number.isFinite(opts.speed) ? opts.speed : 62;
        this.spawn(x, y, {
          angle: spreadAngle,
          speed: speedBase * (0.55 + Math.random() * 0.85),
          color: colors[i % colors.length],
          shape: opts.shape || shapesList[i % shapesList.length],
          size: Number.isFinite(opts.size) ? opts.size : 3.0 + Math.random() * 3.2,
          gravity: Number.isFinite(opts.gravity) ? opts.gravity : 140,
          drag: opts.drag,
          life: Number.isFinite(opts.life) ? opts.life : 0.45 + Math.random() * 0.35,
          outline: opts.outline,
        });
      }
    },
    update(dt = 0.016) {
      if (activeCount === 0) return;
      const step = Math.max(0, Math.min(Number(dt) || 0.016, 0.08));
      for (let i = activeCount - 1; i >= 0; i -= 1) {
        const p = slots[i];
        p.age += step;
        if (p.age >= p.life) {
          const lastIdx = activeCount - 1;
          activeCount = lastIdx;
          if (i !== lastIdx) {
            const swapped = slots[lastIdx];
            slots[lastIdx] = p;
            slots[i] = swapped;
          }
          continue;
        }
        const damp = Math.pow(p.drag, step * 60);
        p.vx *= damp;
        p.vy = p.vy * damp + p.gravity * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        if (p.shape === 'spark') {
          p.rot = Math.atan2(p.vy, p.vx);
        } else {
          p.rot += p.vrot * step;
        }
      }
    },
    draw(ctx) {
      if (activeRunnerFrameSeq > 0) {
        this._drawnFrame = activeRunnerFrameSeq;
      }
      if (!ctx || activeCount === 0) return;
      for (let i = 0; i < activeCount; i += 1) {
        const p = slots[i];
        const u = clamp(p.age / p.life, 0, 1);
        const alpha = u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 1.4);
        const s = p.size * (u < 0.2 ? 0.6 + u * 2.2 : 1.04 - u * 0.42);
        if (s <= 0.3 || alpha <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        const shape = p.shape;
        if (shape === 'ring') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, s * (1 + u * 2.8), 0, Math.PI * 2);
          ctx.lineWidth = Math.max(0.85, 2.5 * (1 - u));
          ctx.strokeStyle = p.color;
          ctx.stroke();
        } else if (shape === 'dot') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, s * 0.82, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          if (p.outline) {
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = INK;
            ctx.stroke();
          }
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (shape === 'star') {
            drawMiniStar(ctx, s * 1.15, p.color, p.outline);
          } else if (shape === 'petal') {
            ctx.beginPath();
            ctx.ellipse(0, 0, s * 1.16, s * 0.64, 0, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            if (p.outline) {
              ctx.lineWidth = 1.05;
              ctx.strokeStyle = INK;
              ctx.stroke();
            }
          } else if (shape === 'heart') {
            drawMiniHeart(ctx, s * 1.08, p.color, p.outline);
          } else if (shape === 'crumb') {
            drawMiniCrumb(ctx, s * 1.05, p.color, p.outline);
          } else if (shape === 'spark') {
            drawMiniSpark(ctx, s * 1.1, p.color, p.outline);
          } else if (shape === 'slice') {
            drawMiniSlice(ctx, s * 1.05, p.color, p.outline);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, s * 0.82, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            if (p.outline) {
              ctx.lineWidth = 1.0;
              ctx.strokeStyle = INK;
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }
    },
    clear() {
      activeCount = 0;
      ringCursor = 0;
    },
  };

  return pool;
}

// ============================================================================
// Floating Juice Popups (Hand-Inked Comic Pill Badges + Dynamic Width Clamping)
// ============================================================================

export function spawnPopup(popups, x, y, text, color = INK, opts = {}) {
  if (!Array.isArray(popups)) return;
  const maxPopups = Math.max(8, Number(opts.maxPopups) || 18);
  while (popups.length >= maxPopups) {
    popups.shift();
  }
  popups.push({
    x: Number.isFinite(Number(x)) ? Number(x) : 170,
    y: Number.isFinite(Number(y)) ? Number(y) : 180,
    text: sanitizeText(text),
    color: color || INK,
    bg: opts.bg || '#FFF8E3',
    borderColor: opts.borderColor || INK,
    fontSize: Number.isFinite(opts.fontSize) ? opts.fontSize : 11.5,
    scale: Number.isFinite(opts.scale) ? opts.scale : 1,
    age: 0,
    life: Number.isFinite(opts.life) ? Math.max(0.2, opts.life) : 0.95,
    vy: Number.isFinite(opts.vy) ? opts.vy : -30,
  });
}

export function drawFloatingPopups(ctx, popups, dtSec = 0, canvasW = 340) {
  if (activeRunnerFrameSeq > 0 && Array.isArray(popups)) {
    popups._drawnFrame = activeRunnerFrameSeq;
  }
  if (!ctx || !Array.isArray(popups) || popups.length === 0) return;

  const step = Math.max(0, Math.min(Number(dtSec) || 0, 0.1));
  const w = Math.max(120, Number(canvasW) || 340);
  const reduced = isReducedMotion();

  for (let i = popups.length - 1; i >= 0; i -= 1) {
    const pop = popups[i];
    if (!pop) {
      popups.splice(i, 1);
      continue;
    }
    if (step > 0) {
      pop.age = (Number(pop.age) || 0) + step;
      pop.y = (Number(pop.y) || 0) + (Number.isFinite(pop.vy) ? pop.vy : -30) * step;
    }
    const life = Math.max(0.15, Number(pop.life) || 0.95);
    if ((Number(pop.age) || 0) >= life) {
      popups.splice(i, 1);
      continue;
    }

    const u = clamp((Number(pop.age) || 0) / life, 0, 1);
    const alpha = u < 0.12 ? u / 0.12 : u > 0.72 ? (1 - u) / 0.28 : 1;
    const bounce = reduced
      ? 1
      : u < 0.15
        ? 0.72 + (u / 0.15) * 0.35
        : u < 0.26
          ? 1.07 - ((u - 0.15) / 0.11) * 0.07
          : 1;
    const scale = (Number(pop.scale) || 1) * bounce;

    ctx.save();
    const fontSize = Number(pop.fontSize) || 11.5;
    ctx.font = `800 ${fontSize}px ${FONT_STACK}`;
    const label = sanitizeText(pop.text);
    const tw = ctx.measureText(label).width;
    const bw = Math.min(w - 14, Math.max(36, tw + 18));
    const bh = Math.max(20, Math.round(fontSize + 10));
    const halfW = (bw * scale) / 2 + 6;
    const clampedX = halfW * 2 >= w ? w / 2 : clamp(Number(pop.x) || w / 2, halfW, w - halfW);
    const clampedY = Math.max(bh / 2 + 4, Number(pop.y) || 180);

    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(clampedX, clampedY);
    ctx.scale(scale, scale);

    // Solid #3B2820 offset comic shadow
    drawRoundedRectPath(ctx, -bw / 2 + 2, -bh / 2 + 2.5, bw, bh, bh / 2);
    ctx.fillStyle = INK;
    ctx.fill();

    // Pill fill
    drawRoundedRectPath(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
    ctx.fillStyle = pop.bg || '#FFF8E3';
    ctx.fill();

    // Top inner gloss strip
    drawRoundedRectPath(ctx, -bw / 2 + 6, -bh / 2 + 2, Math.max(8, bw - 12), 4, 2);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.58)';
    ctx.fill();

    // Crisp comic ink outline
    drawRoundedRectPath(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = pop.borderColor || INK;
    ctx.stroke();

    ctx.fillStyle = pop.color || INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0.5);
    ctx.restore();
  }
}

// ============================================================================
// Shared HiDPI Canvas DPR Sync & Offscreen Backdrop Cache
// ============================================================================

const CANVAS_DPR_CACHE = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

export function getClampedCanvasDpr() {
  const raw =
    typeof window !== 'undefined'
      ? window.__shPower?.getCanvasDpr?.() || window.devicePixelRatio || 1
      : 1;
  return clamp(Number(raw) || 1, 1, 2);
}

export function syncCanvasDpr(canvas, ctx, w = 340, h = 400, cacheObj = null) {
  if (!canvas) return { dpr: 1, resized: false };
  const logicalW = Math.max(1, Number(w) || 340);
  const logicalH = Math.max(1, Number(h) || 400);
  const dpr = getClampedCanvasDpr();
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);

  let store = cacheObj && typeof cacheObj === 'object' ? cacheObj : null;
  if (!store && CANVAS_DPR_CACHE) {
    store = CANVAS_DPR_CACHE.get(canvas);
    if (!store) {
      store = {};
      CANVAS_DPR_CACHE.set(canvas, store);
    }
  }

  const needsResize =
    canvas.width !== targetW ||
    canvas.height !== targetH ||
    (store ? store.dpr !== dpr || store.w !== logicalW || store.h !== logicalH : false);

  if (needsResize || !store || !store.styled) {
    if (canvas.style) {
      if (canvas.style.touchAction !== 'none') canvas.style.touchAction = 'none';
      if (canvas.style.userSelect !== 'none') canvas.style.userSelect = 'none';
      if (canvas.style.webkitUserSelect !== 'none') canvas.style.webkitUserSelect = 'none';
    }
    if (store) store.styled = true;
  }

  const targetCtx =
    ctx || (typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null);

  if (needsResize) {
    canvas.width = targetW;
    canvas.height = targetH;
    if (store) {
      store.dpr = dpr;
      store.w = logicalW;
      store.h = logicalH;
    }
    if (targetCtx && typeof targetCtx.setTransform === 'function') {
      targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { dpr, resized: true };
  }

  if (targetCtx && typeof targetCtx.setTransform === 'function') {
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return { dpr, resized: false };
}

function createOffscreenBuffer() {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    return document.createElement('canvas');
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(1, 1);
  }
  return null;
}

export function createCachedBackdrop(w = 340, h = 400, dpr = null, drawFn = null) {
  let resolvedDrawFn = drawFn;
  let initialDpr = dpr;
  if (typeof dpr === 'function') {
    resolvedDrawFn = dpr;
    initialDpr = null;
  }

  const offCanvas = createOffscreenBuffer();
  const offCtx = offCanvas && typeof offCanvas.getContext === 'function' ? offCanvas.getContext('2d') : null;
  const state = {
    w: Math.max(1, Number(w) || 340),
    h: Math.max(1, Number(h) || 400),
    dpr: clamp(Number(initialDpr) || getClampedCanvasDpr(), 1, 2),
    dirty: true,
    destroyed: false,
  };

  function paint() {
    if (!offCanvas || !offCtx || typeof resolvedDrawFn !== 'function') return;
    const pw = Math.round(state.w * state.dpr);
    const ph = Math.round(state.h * state.dpr);
    if (offCanvas.width !== pw || offCanvas.height !== ph) {
      offCanvas.width = pw;
      offCanvas.height = ph;
    }
    offCtx.save();
    offCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    offCtx.clearRect(0, 0, state.w, state.h);
    resolvedDrawFn(offCtx, state.w, state.h, state.dpr);
    offCtx.restore();
    state.dirty = false;
    state.destroyed = false;
  }

  function refresh(nextDpr = null, nextW = null, nextH = null) {
    const targetDpr = clamp(Number(nextDpr) || getClampedCanvasDpr(), 1, 2);
    const targetW = nextW !== null && nextW !== undefined ? Math.max(1, Number(nextW) || state.w) : state.w;
    const targetH = nextH !== null && nextH !== undefined ? Math.max(1, Number(nextH) || state.h) : state.h;
    state.dpr = targetDpr;
    state.w = targetW;
    state.h = targetH;
    state.dirty = true;
    paint();
  }

  paint();

  return {
    get canvas() {
      if (state.dirty) paint();
      return offCanvas;
    },
    get w() {
      return state.w;
    },
    get h() {
      return state.h;
    },
    get dpr() {
      return state.dpr;
    },
    refresh,
    invalidate() {
      state.dirty = true;
    },
    draw(ctx, dprOrX, maybeY) {
      if (!ctx || !offCanvas) return;
      let destX = 0;
      let destY = 0;
      let targetDpr = getClampedCanvasDpr();
      if (maybeY !== undefined) {
        destX = Number(dprOrX) || 0;
        destY = Number(maybeY) || 0;
      } else if (typeof dprOrX === 'number' && Number.isFinite(dprOrX) && dprOrX > 0) {
        targetDpr = clamp(dprOrX, 1, 2);
      }
      if (state.dirty || state.destroyed || targetDpr !== state.dpr) {
        state.dpr = targetDpr;
        paint();
      }
      if (offCanvas.width > 0 && offCanvas.height > 0) {
        ctx.drawImage(offCanvas, destX, destY, state.w, state.h);
      }
    },
    destroy() {
      if (offCanvas) {
        offCanvas.width = 0;
        offCanvas.height = 0;
      }
      state.dirty = true;
      state.destroyed = true;
    },
  };
}

// ============================================================================
// Canonical Arcade Reward Builder & Shared Arcade Game Runner (10 Arcade Games)
// ============================================================================

export function buildArcadeReward(opts = {}) {
  const rawScore = Math.max(0, Math.round(Number(opts.score) || 0));
  const thresholds = Array.isArray(opts.thresholds) && opts.thresholds.length >= 3
    ? opts.thresholds
    : [180, 420, 760];
  const t1 = Number(thresholds[0]) || 180;
  const t2 = Number(thresholds[1]) || 420;
  const t3 = Number(thresholds[2]) || 760;
  const stars = rawScore >= t3 ? 3 : rawScore >= t2 ? 2 : rawScore >= t1 ? 1 : 0;

  const feverObj = opts.fever && typeof opts.fever === 'object' ? opts.fever : null;
  const feverCount = Math.max(
    0,
    Math.round(Number(opts.feverCount ?? feverObj?.feverCount ?? feverObj?.triggeredCount) || 0)
  );
  const hadFever = Boolean(opts.hadFever ?? feverObj?.hadFever ?? feverCount > 0);

  const baseCoins = Number.isFinite(opts.baseCoins)
    ? Math.max(0, Math.round(opts.baseCoins))
    : clamp(Math.round(14 + rawScore * 0.045 + stars * 9), 10, 82);
  const feverBonusCoins = Number.isFinite(opts.feverBonusCoins)
    ? Math.max(0, Math.round(opts.feverBonusCoins))
    : hadFever
      ? Math.min(24, 5 * Math.max(1, feverCount) + stars * 2)
      : 0;
  const coins = baseCoins + feverBonusCoins;

  const harmonyBonus = Number.isFinite(opts.harmonyBonus)
    ? Math.max(0, Math.round(opts.harmonyBonus))
    : opts.coopActive
      ? 4 + Math.min(10, stars * 2 + (opts.partnerActive ? 2 : 0))
      : 0;

  const materials = { berries: 0, yarn: 0, oak: 0 };
  if (opts.materials && typeof opts.materials === 'object') {
    materials.berries = Math.max(0, Math.round(Number(opts.materials.berries) || 0));
    materials.yarn = Math.max(0, Math.round(Number(opts.materials.yarn) || 0));
    materials.oak = Math.max(0, Math.round(Number(opts.materials.oak) || 0));
  } else if (opts.materialKey) {
    const keys = Array.isArray(opts.materialKey) ? opts.materialKey : [opts.materialKey];
    const primary = keys[0];
    const secondary = keys[1];
    if (primary && Object.prototype.hasOwnProperty.call(materials, primary)) {
      materials[primary] = stars >= 3 ? 3 : stars >= 2 ? 2 : stars >= 1 ? 1 : 0;
    }
    if (secondary && Object.prototype.hasOwnProperty.call(materials, secondary)) {
      materials[secondary] = stars >= 2 ? 1 : 0;
    }
  }

  const bestCombo = Math.max(0, Math.round(Number(opts.bestCombo) || 0));
  const defaultHeadline =
    stars === 3
      ? 'Three-Star Cozy Master!'
      : stars === 2
        ? 'Sweet Golden Run!'
        : stars === 1
          ? 'Warm Cozy Clear!'
          : 'Cozy Practice Round!';
  const headline = sanitizeText(opts.headline || defaultHeadline);
  const summary = opts.summary ? sanitizeText(opts.summary) : '';

  const extra = opts.extra && typeof opts.extra === 'object' ? opts.extra : {};
  return {
    ...extra,
    score: rawScore,
    stars,
    coins,
    baseCoins,
    feverBonusCoins,
    harmonyBonus,
    materials,
    bestCombo,
    hadFever,
    feverCount,
    headline,
    ...(summary ? { summary } : {}),
  };
}

const GAME_NAV_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

function isInteractiveDomTarget(target) {
  if (!target || typeof target !== 'object') return false;
  if (target.isContentEditable) return true;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
    return true;
  }
  if (typeof target.closest === 'function') {
    if (
      target.closest(
        'button, input, textarea, select, a, [contenteditable="true"], .mg-howto-backdrop'
      )
    ) {
      return true;
    }
  }
  return false;
}

export function createArcadeRunner(canvas, callbacks = {}, config = {}, coopOption = null) {
  const cb = callbacks && typeof callbacks === 'object' ? callbacks : {};
  const cfg = config && typeof config === 'object' ? config : {};
  const W = Math.max(120, Number(cfg.width ?? cfg.w) || 340);
  const H = Math.max(120, Number(cfg.height ?? cfg.h) || 400);
  const ctx = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  const dprCache = {};
  const initialSync = syncCanvasDpr(canvas, ctx, W, H, dprCache);

  const juice = createJuiceState();
  const fever = createFeverState(cfg.feverDuration || 8.5);
  const particles = createParticlePool(cfg.maxParticles || 160);
  const popups = [];
  const pressedKeys = new Set();
  const pointer = { x: W / 2, y: H / 2, down: false };
  const ownedBackdrops = [];

  const rawCoop =
    (coopOption && coopOption.enabled ? coopOption : null) ||
    (cfg.coop && cfg.coop.enabled ? cfg.coop : null) ||
    (cb.coop && cb.coop.enabled ? cb.coop : null) ||
    null;

  const coopSendFn =
    rawCoop && typeof rawCoop.send === 'function'
      ? (pkt) => rawCoop.send(pkt)
      : rawCoop && typeof rawCoop.sendPacket === 'function'
        ? (pkt) => rawCoop.sendPacket(pkt)
        : null;

  const coopState = {
    enabled: Boolean(rawCoop && rawCoop.enabled && coopSendFn),
    role: rawCoop?.role === 'guest' ? 'guest' : 'host',
    seed: Number(rawCoop?.seed) || 0,
    partnerName: sanitizeText(rawCoop?.partnerName || cb.partnerName || 'Partner').slice(0, 14) || 'Partner',
    myScore: 0,
    myCombo: 0,
    myDone: false,
    partnerScore: 0,
    partnerCombo: 0,
    partnerFever: false,
    partnerDone: false,
    partnerSeen: false,
    partnerPulse: 0,
    cheersReceived: 0,
    partnerCursorX: -1,
    partnerCursorY: -1,
    partnerCursorTargetX: -1,
    partnerCursorTargetY: -1,
    partnerCursorAt: 0,
    partnerActionCount: 0,
  };
  let lastCursorSentAt = 0;
  const coopActionListeners = [];

  let destroyed = false;
  let manualPaused = false;
  let contentSkipped = false;
  let rafId = 0;
  let lastTickMs = 0;
  let lastRenderMs = 0;
  let accumRenderDt = 0;
  let frameSeq = 0;
  let coopDrawFrame = 0;

  let finishing = false;
  let finishTimer = 0;
  let finishBuilder = null;
  let completed = false;

  let raceBroadcastTimer = 0;
  let raceHeartbeatTimer = 0;
  let lastSentScore = -1;
  let lastSentCombo = -1;
  let lastSentFever = false;
  let cheerOutCooldown = 0;
  let cheerInCooldown = 0;
  let lastAutoCheerCombo = 0;

  function sfx(name, ...args) {
    if (!name) return false;
    try {
      if (cb.sound && typeof cb.sound[name] === 'function') {
        cb.sound[name](...args);
        return true;
      }
      if (cb.sound && typeof cb.sound.play === 'function') {
        cb.sound.play(name, ...args);
        return true;
      }
      if (typeof cb.onSound === 'function') {
        cb.onSound(name, ...args);
        return true;
      }
    } catch {
      // Ignore audio errors
    }
    return false;
  }

  function haptic(kind = 'soft') {
    return playCozyHaptic(kind);
  }

  function sendCoop(pkt) {
    if (!coopState.enabled || !coopSendFn || !pkt || destroyed) return false;
    try {
      coopSendFn(cfg.gameId ? { gameId: cfg.gameId, ...pkt } : pkt);
      return true;
    } catch {
      return false;
    }
  }

  function sendCheer(label = 'Sweet move!', opts = {}) {
    if (!coopState.enabled || cheerOutCooldown > 0) return false;
    cheerOutCooldown = Number.isFinite(opts.cooldown) ? Math.max(0.5, opts.cooldown) : 3.2;
    return sendCoop({
      type: 'arcade_cheer',
      label: sanitizeText(label || 'Sweet move!').slice(0, 26),
      kind: opts.kind || 'combo',
    });
  }

  function reportScore(score, combo = null) {
    if (Number.isFinite(Number(score))) {
      coopState.myScore = Math.max(0, Math.round(Number(score)));
    }
    if (combo !== null && combo !== undefined && Number.isFinite(Number(combo))) {
      const nextCombo = Math.max(0, Math.round(Number(combo)));
      coopState.myCombo = nextCombo;
      if (nextCombo === 0) {
        lastAutoCheerCombo = 0;
      } else if (
        cfg.autoCheer !== false &&
        coopState.enabled &&
        nextCombo >= 5 &&
        nextCombo % 5 === 0 &&
        nextCombo !== lastAutoCheerCombo
      ) {
        lastAutoCheerCombo = nextCombo;
        sendCheer(`x${nextCombo} Streak!`, { kind: 'combo' });
      }
    }
  }

  function emitProgress(info = {}) {
    if (destroyed || !info || typeof info !== 'object') return;
    if (info.score !== undefined) {
      reportScore(info.score, info.combo);
    } else if (info.combo !== undefined) {
      reportScore(coopState.myScore, info.combo);
    }
    const payload = {
      ...(cfg.gameId ? { gameId: cfg.gameId } : {}),
      ...info,
    };
    if (typeof payload.statusText === 'string') {
      payload.statusText = sanitizeText(payload.statusText);
    }
    if (typeof payload.hintText === 'string') {
      payload.hintText = sanitizeText(payload.hintText);
    }
    if (typeof payload.text === 'string') {
      payload.text = sanitizeText(payload.text);
    }
    if (typeof payload.hint === 'string') {
      payload.hint = sanitizeText(payload.hint);
    }
    try {
      if (typeof cb.onProgress === 'function') {
        cb.onProgress(payload);
      } else if (typeof cb.onStatus === 'function') {
        cb.onStatus(payload);
      }
    } catch {
      // Ignore HUD callback errors
    }
  }

  function addFever(amount = 22, popupOpts = null) {
    const triggered = addFeverCharge(fever, amount);
    if (triggered) {
      sfx('feverStart');
      if (cfg.autoCheer !== false && coopState.enabled) {
        const mult = getFeverMultiplier(fever);
        const multStr = mult === 2 ? '2.0' : String(mult);
        sendCheer(`Oven Glow x${multStr}!`, { kind: 'fever', cooldown: 2.5 });
      }
      if (popupOpts && typeof popupOpts === 'object') {
        const mult = getFeverMultiplier(fever);
        const multStr = mult === 2 ? '2.0' : String(mult);
        spawnPopup(
          popups,
          popupOpts.x ?? W / 2,
          popupOpts.y ?? 92,
          popupOpts.text || `OVEN GLOW x${multStr}!`,
          INK,
          { bg: '#FFE482', fontSize: 12, ...popupOpts }
        );
      }
    }
    return triggered;
  }

  function drawCoopBanner(targetCtx = ctx, opts = {}) {
    if (activeRunnerFrameSeq > 0) {
      coopDrawFrame = activeRunnerFrameSeq;
    }
    if (!targetCtx || !coopState.enabled) return;
    const options = opts && typeof opts === 'object' ? opts : {};
    if (options.hidden) return;

    const teamTotal = coopState.myScore + coopState.partnerScore;
    const comboSuffix = coopState.partnerCombo >= 2 ? ` x${coopState.partnerCombo}` : '';
    const statusLabel = coopState.partnerSeen
      ? `Team ${teamTotal} (${coopState.partnerName} ${coopState.partnerScore}${comboSuffix})`
      : `${coopState.partnerName}: Joining...`;

    targetCtx.save();
    targetCtx.font = `800 9.5px ${FONT_STACK}`;
    const tw = targetCtx.measureText(statusLabel).width;
    const pillW = Math.min(230, Math.max(88, Math.ceil(tw + 24)));
    const pillH = Number.isFinite(options.h) ? options.h : 17;
    const px = Number.isFinite(options.x) ? options.x : 14;
    const py = Number.isFinite(options.y) ? options.y : 55;
    const pulseScale = isReducedMotion() ? 1 : 1 + coopState.partnerPulse * 0.05;

    targetCtx.translate(px + pillW / 2, py + pillH / 2);
    targetCtx.scale(pulseScale, pulseScale);

    // Crisp comic offset shadow
    drawRoundedRectPath(targetCtx, -pillW / 2 + 1.5, -pillH / 2 + 2, pillW, pillH, pillH / 2);
    targetCtx.fillStyle = INK;
    targetCtx.fill();

    // Pill fill
    drawRoundedRectPath(targetCtx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    targetCtx.fillStyle = coopState.partnerFever ? '#FFE694' : '#FCEEF2';
    targetCtx.fill();
    targetCtx.lineWidth = 1.8;
    targetCtx.strokeStyle = INK;
    targetCtx.stroke();

    // Live indicator dot
    targetCtx.beginPath();
    targetCtx.arc(-pillW / 2 + 9, 0, 3.2, 0, Math.PI * 2);
    targetCtx.fillStyle = coopState.partnerFever
      ? '#F2A22C'
      : coopState.partnerSeen
        ? '#63AC66'
        : '#E8909C';
    targetCtx.fill();
    targetCtx.lineWidth = 1.1;
    targetCtx.strokeStyle = INK;
    targetCtx.stroke();

    targetCtx.fillStyle = INK;
    targetCtx.textAlign = 'left';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText(statusLabel, -pillW / 2 + 16, 0.5, Math.max(36, pillW - 22));
    targetCtx.restore();
  }

  function stepCoopSync(dt) {
    if (coopState.partnerPulse > 0) {
      coopState.partnerPulse = Math.max(0, coopState.partnerPulse - dt * 3.2);
    }
    if (cheerOutCooldown > 0) {
      cheerOutCooldown = Math.max(0, cheerOutCooldown - dt);
    }
    if (cheerInCooldown > 0) {
      cheerInCooldown = Math.max(0, cheerInCooldown - dt);
    }
    if (!coopState.enabled) return;

    raceBroadcastTimer += dt;
    raceHeartbeatTimer += dt;
    if (raceBroadcastTimer >= 0.5) {
      raceBroadcastTimer = 0;
      const feverActive = Boolean(fever.active);
      const changed =
        coopState.myScore !== lastSentScore ||
        coopState.myCombo !== lastSentCombo ||
        feverActive !== lastSentFever;
      if (changed || raceHeartbeatTimer >= 2.0) {
        raceHeartbeatTimer = 0;
        lastSentScore = coopState.myScore;
        lastSentCombo = coopState.myCombo;
        lastSentFever = feverActive;
        sendCoop({
          type: 'arcade_race',
          score: coopState.myScore,
          combo: coopState.myCombo,
          fever: feverActive,
          done: coopState.myDone,
        });
      }
    }
  }

  function isEnvironmentPaused() {
    if (contentSkipped) return true;
    if (typeof document !== 'undefined' && document.hidden) return true;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    const profile = power && typeof power.getProfile === 'function' ? power.getProfile() : null;
    return Boolean(profile && profile.mode === 'paused');
  }

  function shouldRunLoop() {
    return !destroyed && !manualPaused && !isEnvironmentPaused();
  }

  function stopLoop(releaseInput = true) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTickMs = 0;
    lastRenderMs = 0;
    accumRenderDt = 0;
    pressedKeys.clear();
    if (releaseInput && pointer.down) {
      pointer.down = false;
      cfg.onUp?.(-999, -999, { type: 'cancel' }, api);
    }
  }

  function startLoop() {
    if (!shouldRunLoop() || rafId) return;
    lastTickMs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function completeNow(payloadOrFn) {
    if (completed || destroyed) return;
    completed = true;
    finishing = false;
    coopState.myDone = true;
    let payload =
      typeof payloadOrFn === 'function' ? payloadOrFn(api) : payloadOrFn;
    if (!payload || typeof payload !== 'object') {
      payload = buildArcadeReward({
        score: coopState.myScore,
        fever,
        coopActive: coopState.enabled,
        partnerActive: coopState.partnerSeen,
      });
    }
    if (coopState.enabled) {
      if (Number.isFinite(Number(payload.score))) {
        coopState.myScore = Math.max(coopState.myScore, Math.round(Number(payload.score)));
      }
      sendCoop({
        type: 'arcade_race',
        score: coopState.myScore,
        combo: coopState.myCombo,
        fever: Boolean(fever.active),
        done: true,
      });
    }
    destroy();
    cb.onComplete?.(payload);
  }

  function finishAfter(delaySec = 0.6, buildPayloadFn = null) {
    if (completed || destroyed || finishing) return;
    finishing = true;
    finishTimer = clamp(Number(delaySec) || 0.6, 0.05, 3.0);
    finishBuilder = buildPayloadFn;
    pointer.down = false;
  }

  const api = {
    canvas,
    ctx,
    w: W,
    h: H,
    width: W,
    height: H,
    dpr: initialSync.dpr,
    juice,
    fever,
    particles,
    popups,
    keys: pressedKeys,
    pointer,
    inHitstop: false,
    herBest: Math.max(0, Number(cb.herBest) || 0),
    partnerName: coopState.partnerName,
    coop: {
      get enabled() {
        return coopState.enabled;
      },
      get role() {
        return coopState.role;
      },
      get seed() {
        return coopState.seed;
      },
      get partnerName() {
        return coopState.partnerName;
      },
      get partnerScore() {
        return coopState.partnerScore;
      },
      get partnerCombo() {
        return coopState.partnerCombo;
      },
      get partnerFever() {
        return coopState.partnerFever;
      },
      get partnerDone() {
        return coopState.partnerDone;
      },
      get partnerSeen() {
        return coopState.partnerSeen;
      },
      get cheersReceived() {
        return coopState.cheersReceived;
      },
      getPartnerScore() {
        return coopState.partnerScore;
      },
      getPartnerCombo() {
        return coopState.partnerCombo;
      },
      isPartnerFever() {
        return coopState.partnerFever;
      },
      getCombinedScore() {
        return coopState.myScore + coopState.partnerScore;
      },
    },
    isPaused() {
      return !shouldRunLoop();
    },
    isFinishing() {
      return finishing;
    },
    reducedMotion: isReducedMotion,
    sfx,
    haptic,
    hitstop(ms = 28) {
      triggerHitstop(juice, ms);
    },
    shake(amp = 4, durSec = 0.18) {
      triggerShake(juice, amp, durSec);
    },
    getShake() {
      return getShakeOffset(juice);
    },
    addFever,
    feverMult() {
      return getFeverMultiplier(fever);
    },
    popup(x, y, text, color = INK, opts = {}) {
      spawnPopup(popups, x, y, text, color, opts);
    },
    burst(x, y, count = 12, palette = DEFAULT_PALETTE, opts = {}) {
      particles.spawnBurst(x, y, count, palette, opts);
    },
    backdrop(drawFn, bw = W, bh = H) {
      const bd = createCachedBackdrop(bw, bh, api.dpr, drawFn);
      ownedBackdrops.push(bd);
      return bd;
    },
    emitProgress,
    reportScore,
    sendCoop,
    sendCheer,
    sendCursor(nx, ny, extra = null) {
      if (!coopState.enabled || !coopSendFn) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastCursorSentAt < 38) return;
      lastCursorSentAt = now;
      const cx = clamp(Number(nx) || 0, 0, 1);
      const cy = clamp(Number(ny) || 0, 0, 1);
      try {
        coopSendFn({ type: 'arcade_cursor', isCursor: true, cursorOnly: true, nx: Math.round(cx * 1000) / 1000, ny: Math.round(cy * 1000) / 1000, extra: extra || undefined });
      } catch { /* ignore */ }
    },
    sendCoopAction(kind, payload = null) {
      if (!coopState.enabled || !coopSendFn) return;
      try {
        coopSendFn({ type: 'arcade_assist', kind: String(kind || 'assist'), payload: payload || undefined, score: coopState.myScore });
      } catch { /* ignore */ }
    },
    onCoopAction(cbFn) {
      if (typeof cbFn !== 'function') return () => {};
      coopActionListeners.push(cbFn);
      return () => {
        const idx = coopActionListeners.indexOf(cbFn);
        if (idx >= 0) coopActionListeners.splice(idx, 1);
      };
    },
    drawPartnerCursor(targetCtx = ctx) {
      if (!targetCtx || !coopState.enabled || !coopState.partnerSeen) return;
      const age = Date.now() - (coopState.partnerCursorAt || 0);
      if (coopState.partnerCursorTargetX < 0 || age > 3500) return;
      if (coopState.partnerCursorX < 0) {
        coopState.partnerCursorX = coopState.partnerCursorTargetX;
        coopState.partnerCursorY = coopState.partnerCursorTargetY;
      } else {
        coopState.partnerCursorX += (coopState.partnerCursorTargetX - coopState.partnerCursorX) * 0.28;
        coopState.partnerCursorY += (coopState.partnerCursorTargetY - coopState.partnerCursorY) * 0.28;
      }
      const px = coopState.partnerCursorX * W;
      const py = coopState.partnerCursorY * H;
      const alpha = age > 2400 ? Math.max(0.15, 1 - (age - 2400) / 1100) : 0.92;
      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.beginPath();
      targetCtx.arc(px, py, 9, 0, Math.PI * 2);
      targetCtx.fillStyle = 'rgba(247, 168, 178, 0.34)';
      targetCtx.fill();
      targetCtx.lineWidth = 2;
      targetCtx.strokeStyle = '#3B2820';
      targetCtx.stroke();
      targetCtx.beginPath();
      targetCtx.arc(px, py, 3.2, 0, Math.PI * 2);
      targetCtx.fillStyle = '#F07D8F';
      targetCtx.fill();
      // Partner mini tag
      targetCtx.font = `800 8.5px ${FONT_STACK}`;
      const tag = coopState.partnerName.slice(0, 8);
      const tw = targetCtx.measureText(tag).width + 8;
      drawRoundedRectPath(targetCtx, px + 8, py - 18, tw, 13, 6);
      targetCtx.fillStyle = '#FCEEF2';
      targetCtx.fill();
      targetCtx.lineWidth = 1.3;
      targetCtx.strokeStyle = INK;
      targetCtx.stroke();
      targetCtx.fillStyle = INK;
      targetCtx.textAlign = 'left';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(tag, px + 12, py - 11.5);
      targetCtx.restore();
    },
    drawParticles(targetCtx = ctx) {
      particles.draw(targetCtx);
    },
    drawFever(targetCtx = ctx, opts = cfg.feverRimOpts) {
      drawFeverRim(targetCtx, fever, W, H, opts);
    },
    drawCoopBanner,
    drawPopups(targetCtx = ctx, dt = 0.016) {
      drawFloatingPopups(targetCtx, popups, dt, W);
    },
    buildReward(opts = {}) {
      return buildArcadeReward({
        fever,
        coopActive: coopState.enabled,
        partnerActive: coopState.partnerSeen,
        ...opts,
      });
    },
    finish: completeNow,
    finishAfter,
  };

  const coopUnsub =
    rawCoop && typeof rawCoop.onEvent === 'function'
      ? rawCoop.onEvent((pkt) => {
          if (destroyed || !pkt || typeof pkt !== 'object') return;
          if (pkt.type === 'arcade_cursor') {
            coopState.partnerCursorTargetX = clamp(Number(pkt.nx) || 0, 0, 1);
            coopState.partnerCursorTargetY = clamp(Number(pkt.ny) || 0, 0, 1);
            coopState.partnerCursorAt = Date.now();
            coopState.partnerSeen = true;
            return;
          }
          if (pkt.type === 'arcade_assist') {
            coopState.partnerSeen = true;
            coopState.partnerActionCount += 1;
            coopState.partnerPulse = 1;
            for (const fn of coopActionListeners) {
              try { fn(pkt.kind, pkt.payload, coopState, api); } catch { /* ignore */ }
            }
            cfg.onCoopAssist?.(pkt.kind, pkt.payload, coopState, api);
            return;
          }
          if (pkt.type === 'arcade_race') {
            coopState.partnerScore = Math.max(0, Math.round(Number(pkt.score) || 0));
            coopState.partnerCombo = Math.max(0, Math.round(Number(pkt.combo) || 0));
            coopState.partnerFever = Boolean(pkt.fever);
            coopState.partnerDone = Boolean(pkt.done);
            coopState.partnerSeen = true;
            coopState.partnerPulse = Math.max(coopState.partnerPulse, 0.75);
            cfg.onCoopRace?.(coopState, pkt, api);
            return;
          }
          if (pkt.type === 'arcade_cheer') {
            if (cheerInCooldown > 0) return;
            cheerInCooldown = 1.2;
            coopState.partnerSeen = true;
            coopState.partnerPulse = 1;
            coopState.cheersReceived += 1;
            if (!fever.active) {
              addFeverCharge(fever, 8);
            }
            const cleanMsg = sanitizeText(pkt.label || 'Nice move!').slice(0, 26);
            spawnPopup(
              popups,
              W / 2,
              68,
              `${coopState.partnerName}: ${cleanMsg}`,
              '#8E354A',
              { bg: '#FCEEF2', fontSize: 10.5, life: 1.1 }
            );
            particles.spawnBurst(W / 2, 68, 7, ['#F7A8B2', '#FFE37A', CREAM], {
              shapes: ['heart', 'star'],
              speed: 48,
              size: 3.1,
              life: 0.5,
            });
            cfg.onCoopCheer?.(pkt, api);
            return;
          }
          cfg.onCoopEvent?.(pkt, api);
        })
      : null;

  const powerRef = typeof window !== 'undefined' ? window.__shPower : null;
  const powerUnsub =
    powerRef && typeof powerRef.subscribe === 'function'
      ? powerRef.subscribe((profile) => {
          if (destroyed) return;
          if (!profile || profile.mode === 'paused' || isEnvironmentPaused()) {
            stopLoop(true);
          } else {
            startLoop();
          }
        })
      : null;

  function toLogical(evt) {
    const rect = canvas.getBoundingClientRect();
    const rw = Math.max(1, rect.width || W);
    const rh = Math.max(1, rect.height || H);
    return {
      x: ((evt.clientX - rect.left) / rw) * W,
      y: ((evt.clientY - rect.top) / rh) * H,
    };
  }

  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const sig = ac ? { signal: ac.signal } : undefined;

  function handlePointerDown(e) {
    if (!shouldRunLoop() || finishing) return;
    e.preventDefault?.();
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    cfg.onDown?.(p.x, p.y, e, api);
  }

  function handlePointerMove(e) {
    if (!shouldRunLoop() || finishing) return;
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    if (coopState.enabled) {
      api.sendCursor(p.x / W, p.y / H);
    }
    cfg.onMove?.(p.x, p.y, e, api);
  }

  function handlePointerUp(e) {
    if (!shouldRunLoop()) return;
    const wasDown = pointer.down;
    pointer.down = false;
    if (finishing && !wasDown) return;
    const p = toLogical(e);
    pointer.x = p.x;
    pointer.y = p.y;
    cfg.onUp?.(p.x, p.y, e, api);
  }

  function handleKeyDown(e) {
    if (!shouldRunLoop() || finishing) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (
      isInteractiveDomTarget(e.target) ||
      (typeof document !== 'undefined' && isInteractiveDomTarget(document.activeElement))
    ) {
      return;
    }
    if (GAME_NAV_KEYS.has(e.code)) {
      e.preventDefault?.();
    }
    pressedKeys.add(e.code);
    cfg.onKeyDown?.(e, api);
    cfg.onKey?.(e, api);
  }

  function handleKeyUp(e) {
    pressedKeys.delete(e.code);
    if (!shouldRunLoop() || finishing) return;
    if (
      isInteractiveDomTarget(e.target) ||
      (typeof document !== 'undefined' && isInteractiveDomTarget(document.activeElement))
    ) {
      return;
    }
    cfg.onKeyUp?.(e, api);
    cfg.onKey?.(e, api);
  }

  function handleBlur() {
    pressedKeys.clear();
    if (pointer.down) {
      pointer.down = false;
      cfg.onUp?.(-999, -999, { type: 'blur' }, api);
    }
  }

  function handleVisibilityChange() {
    if (isEnvironmentPaused()) {
      stopLoop(true);
    } else {
      startLoop();
    }
  }

  function handleContentVisibility(e) {
    contentSkipped = Boolean(e && e.skipped);
    if (contentSkipped) {
      stopLoop(true);
    } else {
      startLoop();
    }
  }

  if (canvas && typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('pointerdown', handlePointerDown, sig);
    canvas.addEventListener('contentvisibilityautostatechange', handleContentVisibility, sig);
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pointermove', handlePointerMove, sig);
    window.addEventListener('pointerup', handlePointerUp, sig);
    window.addEventListener('pointercancel', handlePointerUp, sig);
    window.addEventListener('keydown', handleKeyDown, sig);
    window.addEventListener('keyup', handleKeyUp, sig);
    window.addEventListener('blur', handleBlur, sig);
  }
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', handleVisibilityChange, sig);
  }

  function tick(now) {
    rafId = 0;
    if (!shouldRunLoop()) return;

    const dt = lastTickMs > 0 ? clamp((now - lastTickMs) / 1000, 0.001, 0.055) : 1 / 60;
    lastTickMs = now;

    updateJuiceState(juice, dt);
    const inHitstop = consumeHitstop(juice, dt);
    api.inHitstop = inHitstop;
    updateFeverState(fever, dt);
    particles.update(dt);
    stepCoopSync(dt);

    if (finishing && !completed) {
      finishTimer -= dt;
      if (finishTimer <= 0) {
        completeNow(finishBuilder);
        return;
      }
    }

    if (!inHitstop && (!finishing || cfg.updateWhileFinishing)) {
      cfg.onUpdate?.(dt, api);
    }
    if (destroyed || !shouldRunLoop()) return;

    accumRenderDt += dt;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    const canRender =
      !power ||
      (typeof power.shouldRenderFrame === 'function'
        ? power.shouldRenderFrame(now, lastRenderMs)
        : typeof power.shouldRender === 'function'
          ? power.shouldRender(now) !== false
          : true);

    if (canRender && ctx) {
      const renderDt = Math.min(0.1, accumRenderDt || dt);
      accumRenderDt = 0;
      lastRenderMs = now;
      frameSeq += 1;

      const { dpr } = syncCanvasDpr(canvas, ctx, W, H, dprCache);
      api.dpr = dpr;

      activeRunnerFrameSeq = frameSeq;
      ctx.save();
      const shake = cfg.autoShake === false ? ZERO_OFFSET : getShakeOffset(juice);
      if (shake.x !== 0 || shake.y !== 0) {
        ctx.translate(shake.x, shake.y);
      }
      cfg.onDraw?.(ctx, renderDt, api);
      ctx.restore();
      activeRunnerFrameSeq = 0;

      if (cfg.autoOverlay !== false) {
        if (particles._drawnFrame !== frameSeq) {
          particles.draw(ctx);
        }
        if (fever._drawnFrame !== frameSeq) {
          drawFeverRim(ctx, fever, W, H, cfg.feverRimOpts);
        }
        if (coopDrawFrame !== frameSeq) {
          drawCoopBanner(ctx, cfg.coopBannerOpts);
        }
        api.drawPartnerCursor(ctx);
        if (popups._drawnFrame !== frameSeq) {
          drawFloatingPopups(ctx, popups, renderDt, W);
        }
      }
    }

    if (shouldRunLoop() && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function pause() {
    if (destroyed || manualPaused) return;
    manualPaused = true;
    stopLoop(true);
    cfg.onPause?.(api);
  }

  function resume() {
    if (destroyed || !manualPaused) return;
    manualPaused = false;
    cfg.onResume?.(api);
    startLoop();
  }

  function finishEarly() {
    if (completed || destroyed) return;
    if (finishing) {
      completeNow(finishBuilder);
      return;
    }
    if (typeof cfg.onFinishEarly === 'function') {
      const res = cfg.onFinishEarly(api);
      if (res && typeof res === 'object' && !completed) {
        completeNow(res);
      }
      return;
    }
    if (typeof cfg.buildReward === 'function') {
      completeNow(cfg.buildReward(api));
      return;
    }
    completeNow(null);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopLoop(false);

    if (ac) {
      ac.abort();
    } else {
      if (canvas && typeof canvas.removeEventListener === 'function') {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('contentvisibilityautostatechange', handleContentVisibility);
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', handleBlur);
      }
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    }

    try {
      powerUnsub?.();
    } catch {
      // Ignore power unsubscribe errors
    }
    try {
      coopUnsub?.();
    } catch {
      // Ignore coop unsubscribe errors
    }

    for (let i = 0; i < ownedBackdrops.length; i += 1) {
      ownedBackdrops[i].destroy?.();
    }
    ownedBackdrops.length = 0;
    particles.clear();
    popups.length = 0;

    try {
      cfg.onDestroy?.(api);
    } catch {
      // Ignore custom destroy errors
    }

    if (canvas) {
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore canvas release errors
      }
    }
  }

  cfg.onInit?.(api);
  startLoop();

  return {
    destroy,
    pause,
    resume,
    finishEarly,
    finishNow: finishEarly,
    finish: completeNow,
    finishAfter,
    api,
  };
}

// ============================================================================
// Scalloped Comic 3-Panel Visual How-To-Play Card (Inline SVG Verbs)
// ============================================================================

function getVerbIconSvg(verb) {
  const s = `stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"`;
  switch (String(verb || 'tap').toLowerCase()) {
    case 'drag':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FFF3D4" ${s}/>
        <path d="M13 24 L35 24 M17 19 L12 24 L17 29 M31 19 L36 24 L31 29" fill="none" ${s}/>
        <circle cx="24" cy="24" r="5" fill="#F2B441" ${s}/>
      </svg>`;
    case 'swipe':
    case 'slice':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#EBF7E6" ${s}/>
        <path d="M14 29 Q24 14 35 23" fill="none" ${s}/>
        <path d="M30 18 L36 23 L30 28" fill="none" ${s}/>
        <circle cx="15" cy="28" r="3.6" fill="#8CC074" ${s}/>
      </svg>`;
    case 'hold':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FCEEF2" ${s}/>
        <circle cx="24" cy="24" r="11" fill="none" stroke="#E57A8E" stroke-width="2.4" stroke-dasharray="4 3"/>
        <circle cx="24" cy="24" r="6" fill="#F4A2B0" ${s}/>
      </svg>`;
    case 'match':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FFF8DC" ${s}/>
        <rect x="11" y="16" width="11" height="16" rx="3" fill="#F7D794" ${s}/>
        <rect x="26" y="16" width="11" height="16" rx="3" fill="#F7D794" ${s}/>
        <path d="M22 24 L26 24" fill="none" stroke="#D97C46" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;
    case 'merge':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#F4ECFA" ${s}/>
        <circle cx="16" cy="27" r="6" fill="#F3A6B6" ${s}/>
        <circle cx="32" cy="27" r="6" fill="#F3A6B6" ${s}/>
        <path d="M20 20 L24 14 L28 20" fill="none" ${s}/>
        <circle cx="24" cy="14" r="4" fill="#FFE07D" ${s}/>
      </svg>`;
    case 'rotate':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#EAF4FB" ${s}/>
        <path d="M33 20 A10 10 0 1 0 34 26" fill="none" ${s}/>
        <path d="M29 14 L34 20 L27 22" fill="none" ${s}/>
      </svg>`;
    case 'flip':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FDF0E1" ${s}/>
        <rect x="13" y="15" width="10" height="18" rx="3" fill="#F2C68A" ${s}/>
        <rect x="25" y="15" width="10" height="18" rx="3" fill="#FFE8A8" ${s}/>
        <path d="M20 12 Q24 9 28 12" fill="none" ${s}/>
      </svg>`;
    case 'ripple':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#E9F5F2" ${s}/>
        <circle cx="24" cy="24" r="12" fill="none" stroke="#6FB4A8" stroke-width="2"/>
        <circle cx="24" cy="24" r="7" fill="none" stroke="#6FB4A8" stroke-width="2"/>
        <circle cx="24" cy="24" r="3" fill="#89C9BE" ${s}/>
      </svg>`;
    case 'aim':
    case 'sling':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FFF2D6" ${s}/>
        <path d="M13 31 Q21 15 33 19" fill="none" stroke="#D97C46" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
        <circle cx="26" cy="22" r="8.5" fill="none" ${s}/>
        <path d="M26 11 L26 15 M26 29 L26 33 M15 22 L19 22 M33 22 L37 22" fill="none" ${s}/>
        <circle cx="26" cy="22" r="3.6" fill="#F2A93B" ${s}/>
      </svg>`;
    case 'chime':
    case 'rhythm':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#F7ECF9" ${s}/>
        <path d="M14 18 A11 11 0 0 1 17 13 M34 18 A11 11 0 0 0 31 13" fill="none" stroke="#C87D9B" stroke-width="2" stroke-linecap="round"/>
        <path d="M20 29 L20 16 L31 14 L31 27" fill="none" ${s}/>
        <circle cx="17.5" cy="30" r="3.8" fill="#F4A2B0" ${s}/>
        <circle cx="28.5" cy="28" r="3.8" fill="#FFE07D" ${s}/>
      </svg>`;
    case 'goal':
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FFF4CC" ${s}/>
        <polygon points="24,11 27.8,19.2 36.8,20.2 30.2,26.4 31.9,35.2 24,30.8 16.1,35.2 17.8,26.4 11.2,20.2 20.2,19.2" fill="#FFD95E" ${s}/>
      </svg>`;
    case 'tap':
    default:
      return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#FFF5E2" ${s}/>
        <circle cx="24" cy="21" r="9" fill="none" stroke="#E89A58" stroke-width="2" stroke-dasharray="3 3"/>
        <circle cx="24" cy="21" r="4.8" fill="#F4C268" ${s}/>
        <path d="M24 27 L24 35" fill="none" ${s}/>
      </svg>`;
  }
}

export function renderHowToOverlayHtml(gameId, cardData = {}) {
  const safeId = escapeHtml(gameId || 'game');
  const title = escapeHtml(sanitizeText(cardData.title || 'How to Play'));
  const subtitle = escapeHtml(sanitizeText(cardData.subtitle || 'Quick cozy guide before you begin!'));
  const rawSteps = Array.isArray(cardData.panels) && cardData.panels.length > 0
    ? cardData.panels
    : (Array.isArray(cardData.steps) && cardData.steps.length > 0 ? cardData.steps : null);
  const steps = rawSteps
    ? rawSteps.slice(0, 3)
    : [
        { verb: 'tap', label: 'Act', desc: 'Tap or drag gently.' },
        { verb: 'merge', label: 'Match', desc: 'Build cozy combos.' },
        { verb: 'goal', label: 'Score', desc: 'Fill the Fever glow!' },
      ];
  const coopTwist = cardData.coopTip
    ? sanitizeText(cardData.coopTip)
    : (cardData.coopTwist
      ? sanitizeText(cardData.coopTwist)
      : (cardData.coop ? sanitizeText(cardData.coop) : ''));
  const buttonLabel = escapeHtml(sanitizeText(cardData.ctaLabel || "Let's Play!"));

  const panelsHtml = steps
    .map((step, idx) => {
      const verb = escapeHtml(step.verb || 'tap');
      const label = escapeHtml(sanitizeText(step.label || `Step ${idx + 1}`));
      const desc = escapeHtml(sanitizeText(step.desc || ''));
      return `
        <div class="mg-howto-step" data-verb="${verb}" style="
          flex:1 1 0;
          min-width:0;
          background:${CREAM};
          border:2px solid ${INK};
          border-radius:18px 22px 16px 20px;
          padding:10px 7px 9px;
          box-shadow:2px 3px 0 ${INK};
          text-align:center;
        ">
          <div style="display:flex;justify-content:center;margin-bottom:4px;">${getVerbIconSvg(step.verb)}</div>
          <div style="font-size:12px;font-weight:800;color:${INK};line-height:1.15;margin-bottom:2px;">${label}</div>
          <div style="font-size:10px;font-weight:600;color:#6E5041;line-height:1.25;">${desc}</div>
        </div>
      `;
    })
    .join('');

  const coopChipHtml = coopTwist
    ? `<div class="mg-howto-coop" style="
        display:inline-flex;
        align-items:center;
        gap:6px;
        margin:10px auto 0;
        padding:5px 12px;
        background:#EBF7E4;
        border:2px solid ${INK};
        border-radius:999px;
        font-size:11px;
        font-weight:700;
        color:#2E6534;
        box-shadow:2px 2px 0 ${INK};
      ">
        <span style="width:8px;height:8px;border-radius:50%;background:#63AC66;border:1.5px solid ${INK};display:inline-block;flex-shrink:0;"></span>
        <span>Co-Op: ${escapeHtml(coopTwist)}</span>
      </div>`
    : '';

  return `
    <div class="mg-howto-backdrop" data-howto-game="${safeId}" style="
      position:absolute;
      inset:0;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:12px;
      background:rgba(59,40,32,0.32);
      z-index:35;
      pointer-events:auto;
    ">
      <div class="mg-howto-card" role="dialog" aria-label="${title}" style="
        position:relative;
        width:100%;
        max-width:316px;
        max-height:100%;
        overflow-y:auto;
        background:linear-gradient(180deg, #FFFDF7 0%, #FFF3DA 100%);
        border:2.5px solid ${INK};
        border-radius:26px 20px 28px 22px;
        padding:22px 14px 14px;
        box-shadow:4px 5px 0 ${INK};
        font-family:${FONT_STACK};
        text-align:center;
      ">
        <div style="
          position:absolute;
          top:6px;
          left:50%;
          transform:translateX(-50%);
          display:flex;
          gap:6px;
        " aria-hidden="true">
          <span style="width:10px;height:10px;border-radius:50%;background:#FFF7E4;border:1.8px solid ${INK};display:block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#FFE596;border:1.8px solid ${INK};display:block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#FFF7E4;border:1.8px solid ${INK};display:block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#FFE596;border:1.8px solid ${INK};display:block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#FFF7E4;border:1.8px solid ${INK};display:block;"></span>
        </div>

        <h3 style="margin:4px 0 2px;font-size:18px;font-weight:800;color:${INK};letter-spacing:0.2px;">${title}</h3>
        <p style="margin:0 0 11px;font-size:11.5px;font-weight:600;color:#6E5041;">${subtitle}</p>

        <div style="display:flex;gap:7px;align-items:stretch;justify-content:center;">
          ${panelsHtml}
        </div>

        ${coopChipHtml}

        <div style="margin-top:12px;">
          <button id="dismiss-game-howto" type="button" data-action="dismiss-game-howto" class="cozy-btn cozy-btn--matcha" style="padding:9px 22px; font-size:13.5px;">${buttonLabel}</button>
        </div>
      </div>
    </div>
  `;
}

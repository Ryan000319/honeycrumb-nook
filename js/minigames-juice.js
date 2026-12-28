// Honeycrumb Nook: Shared Mini-Game Juice, Fever, Particles, Popups & Visual How-To Card
// Zero-dependency Canvas/UI helpers used across all 12 mini-games.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.

const INK = '#4A352A';
const CREAM = '#FFFDF7';
const FONT_STACK =
  "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', 'Hiragino Maru Gothic ProN', system-ui, sans-serif";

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

// ============================================================================
// Hitstop (Brief Tactile Freeze-Frames, Clamped <= 45ms)
// ============================================================================

export function createJuiceState() {
  return {
    hitstop: 0,
    shakeTime: 0,
    shakeAmp: 0,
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

// ============================================================================
// Cozy Haptics (Safe No-Op on iOS Safari & Desktop)
// ============================================================================

const HAPTIC_PATTERNS = {
  soft: 10,
  merge: [14, 18, 22],
  pop: 16,
  fever: [20, 26, 20, 26, 36],
  win: [24, 30, 24, 30, 48],
};

export function playCozyHaptic(kind = 'soft') {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return false;
    }
    const pattern = HAPTIC_PATTERNS[kind] || HAPTIC_PATTERNS.soft;
    navigator.vibrate(pattern);
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// Golden Hour Oven Glow (Fever Meter & Multiplier)
// ============================================================================

export function createFeverState() {
  return {
    charge: 0,
    active: false,
    timer: 0,
    duration: 8.5,
    triggeredCount: 0,
    glowPhase: 0,
  };
}

export function addFeverCharge(fever, amount = 22) {
  if (!fever || typeof fever !== 'object') return false;
  const add = Math.max(0, Number(amount) || 0);
  if (fever.active) {
    // Extend warm glow gently without exceeding max duration
    fever.timer = Math.min(fever.duration, fever.timer + Math.min(1.8, add * 0.035));
    return false;
  }
  fever.charge = clamp((Number(fever.charge) || 0) + add, 0, 100);
  if (fever.charge >= 100) {
    fever.charge = 100;
    fever.active = true;
    fever.timer = fever.duration;
    fever.triggeredCount = (Number(fever.triggeredCount) || 0) + 1;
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
    fever.timer = Math.max(0, (Number(fever.timer) || 0) - dt);
    fever.charge = fever.duration > 0 ? clamp((fever.timer / fever.duration) * 100, 0, 100) : 0;
    if (fever.timer <= 0) {
      fever.active = false;
      fever.timer = 0;
      fever.charge = 0;
    }
  } else if (fever.charge > 0) {
    // Very gentle decay so momentum rewards flow without feeling punishing
    fever.charge = Math.max(0, fever.charge - dt * 1.15);
  }
}

export function getFeverMultiplier(fever) {
  if (!fever || typeof fever !== 'object') return 1;
  return fever.active ? 1.5 : 1;
}

export function drawFeverRim(ctx, fever, w = 340, h = 400) {
  if (!ctx || !fever || typeof fever !== 'object') return;
  const chargeRatio = clamp((Number(fever.charge) || 0) / 100, 0, 1);
  if (!fever.active && chargeRatio <= 0.01) return;

  ctx.save();
  const pulse = 0.5 + 0.5 * Math.sin(Number(fever.glowPhase) || 0);

  if (fever.active) {
    const edgeAlpha = 0.14 + pulse * 0.13;
    const edgeThickness = 18;

    const topGrad = ctx.createLinearGradient(0, 0, 0, edgeThickness);
    topGrad.addColorStop(0, `rgba(255, 210, 92, ${edgeAlpha + 0.1})`);
    topGrad.addColorStop(1, 'rgba(255, 210, 92, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, edgeThickness);

    const botGrad = ctx.createLinearGradient(0, h, 0, h - edgeThickness);
    botGrad.addColorStop(0, `rgba(255, 186, 72, ${edgeAlpha})`);
    botGrad.addColorStop(1, 'rgba(255, 186, 72, 0)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h - edgeThickness, w, edgeThickness);

    const leftGrad = ctx.createLinearGradient(0, 0, edgeThickness, 0);
    leftGrad.addColorStop(0, `rgba(255, 200, 82, ${edgeAlpha})`);
    leftGrad.addColorStop(1, 'rgba(255, 200, 82, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, edgeThickness, h);

    const rightGrad = ctx.createLinearGradient(w, 0, w - edgeThickness, 0);
    rightGrad.addColorStop(0, `rgba(255, 200, 82, ${edgeAlpha})`);
    rightGrad.addColorStop(1, 'rgba(255, 200, 82, 0)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - edgeThickness, 0, edgeThickness, h);

    // Subtle crisp warm rim border
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = `rgba(244, 178, 52, ${0.42 + pulse * 0.25})`;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  }

  // Slim honey-gold progress rim along the top edge
  const barX = 12;
  const barY = 3;
  const barW = Math.max(40, w - 24);
  const barH = fever.active ? 5.5 : 4;
  const fillW = Math.max(barH, barW * (fever.active ? clamp(fever.timer / fever.duration, 0, 1) : chargeRatio));

  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, barH / 2);
  ctx.fillStyle = 'rgba(74, 53, 42, 0.14)';
  ctx.fill();

  const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  if (fever.active) {
    barGrad.addColorStop(0, '#FFAE42');
    barGrad.addColorStop(0.5, '#FFE885');
    barGrad.addColorStop(1, '#F6B640');
  } else {
    barGrad.addColorStop(0, '#F5C95D');
    barGrad.addColorStop(1, '#F0A441');
  }

  ctx.beginPath();
  ctx.roundRect(barX, barY, Math.min(barW, fillW), barH, barH / 2);
  ctx.fillStyle = barGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(74, 53, 42, 0.45)';
  ctx.stroke();

  if (fever.active) {
    ctx.save();
    const pillW = 92;
    const pillH = 16;
    const px = w - pillW - 10;
    const py = 10;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 8);
    ctx.fillStyle = '#FFE482';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.font = `700 8.8px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GLOW x1.5!', px + pillW / 2, py + pillH / 2 + 0.4);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// Reusable Particle Pool (Confetti, Stars, Dots & Butter Sizzle Bursts)
// ============================================================================

const DEFAULT_PALETTE = ['#FFE37A', '#F7A8B2', '#9ED372', '#FFF6DC', '#F4B844'];

function drawMiniStar(ctx, x, y, r, color) {
  ctx.beginPath();
  const inner = r * 0.36;
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const rad = i % 2 === 0 ? r : inner;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function createParticlePool(maxItems = 180) {
  const pool = {
    items: [],
    spawn(x, y, opts = {}) {
      if (this.items.length >= maxItems) {
        this.items.shift();
      }
      const angle = Number.isFinite(opts.angle) ? opts.angle : Math.random() * Math.PI * 2;
      const speed = Number.isFinite(opts.speed) ? opts.speed : 38 + Math.random() * 88;
      this.items.push({
        x: Number(x) || 0,
        y: Number(y) || 0,
        vx: Number.isFinite(opts.vx) ? opts.vx : Math.cos(angle) * speed,
        vy: Number.isFinite(opts.vy) ? opts.vy : Math.sin(angle) * speed - 22,
        gravity: Number.isFinite(opts.gravity) ? opts.gravity : 145,
        drag: Number.isFinite(opts.drag) ? opts.drag : 0.96,
        size: Number.isFinite(opts.size) ? opts.size : 3.2 + Math.random() * 3.4,
        color: opts.color || DEFAULT_PALETTE[Math.floor(Math.random() * DEFAULT_PALETTE.length)],
        shape: opts.shape || (Math.random() < 0.35 ? 'star' : Math.random() < 0.68 ? 'dot' : 'petal'),
        rot: Number.isFinite(opts.rot) ? opts.rot : Math.random() * Math.PI * 2,
        vrot: Number.isFinite(opts.vrot) ? opts.vrot : (Math.random() - 0.5) * 6,
        age: 0,
        life: Number.isFinite(opts.life) ? Math.max(0.12, opts.life) : 0.42 + Math.random() * 0.36,
        outline: opts.outline !== false,
      });
    },
    spawnBurst(x, y, count = 12, palette = DEFAULT_PALETTE, opts = {}) {
      const colors = Array.isArray(palette) && palette.length > 0 ? palette : DEFAULT_PALETTE;
      const n = Math.max(1, Math.min(48, Math.round(count)));
      for (let i = 0; i < n; i++) {
        const spreadAngle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        const speedBase = Number.isFinite(opts.speed) ? opts.speed : 62;
        this.spawn(x, y, {
          angle: spreadAngle,
          speed: speedBase * (0.55 + Math.random() * 0.85),
          color: colors[i % colors.length],
          shape: opts.shape || (i % 3 === 0 ? 'star' : i % 3 === 1 ? 'dot' : 'petal'),
          size: opts.size || 3.0 + Math.random() * 3.2,
          gravity: Number.isFinite(opts.gravity) ? opts.gravity : 140,
          life: Number.isFinite(opts.life) ? opts.life : 0.45 + Math.random() * 0.35,
          outline: opts.outline,
        });
      }
    },
    update(dt = 0.016) {
      const step = Math.max(0, Math.min(Number(dt) || 0.016, 0.08));
      for (let i = this.items.length - 1; i >= 0; i--) {
        const p = this.items[i];
        p.age += step;
        if (p.age >= p.life) {
          this.items.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, step * 60);
        p.vy = p.vy * Math.pow(p.drag, step * 60) + p.gravity * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.rot += p.vrot * step;
      }
    },
    draw(ctx) {
      if (!ctx || this.items.length === 0) return;
      for (const p of this.items) {
        const u = clamp(p.age / p.life, 0, 1);
        const alpha = u < 0.12 ? u / 0.12 : 1 - Math.pow((u - 0.12) / 0.88, 1.4);
        const s = p.size * (u < 0.2 ? 0.6 + u * 2.2 : 1.04 - u * 0.42);
        if (s <= 0.3 || alpha <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        if (p.shape === 'star') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          drawMiniStar(ctx, 0, 0, s * 1.15, p.color);
        } else if (p.shape === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 1.15, s * 0.62, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          if (p.outline) {
            ctx.lineWidth = 1.1;
            ctx.strokeStyle = INK;
            ctx.stroke();
          }
        } else if (p.shape === 'ring') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, s * (1 + u * 2.8), 0, Math.PI * 2);
          ctx.lineWidth = Math.max(0.8, 2.5 * (1 - u));
          ctx.strokeStyle = p.color;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, s * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          if (p.outline) {
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = INK;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    },
    clear() {
      this.items.length = 0;
    },
  };
  return pool;
}

// ============================================================================
// Floating Juice Popups (Hand-Inked Pill Badges)
// ============================================================================

export function spawnPopup(popups, x, y, text, color = INK, opts = {}) {
  if (!Array.isArray(popups)) return;
  if (popups.length >= 16) popups.shift();
  popups.push({
    x: Number(x) || 170,
    y: Number(y) || 180,
    text: sanitizeText(text),
    color: color || INK,
    bg: opts.bg || '#FFF8E3',
    fontSize: Number.isFinite(opts.fontSize) ? opts.fontSize : 11.5,
    age: 0,
    life: Number.isFinite(opts.life) ? opts.life : 0.95,
    vy: Number.isFinite(opts.vy) ? opts.vy : -30,
  });
}

export function drawFloatingPopups(ctx, popups, dtSec = 0) {
  if (!ctx || !Array.isArray(popups) || popups.length === 0) return;
  const step = Math.max(0, Math.min(Number(dtSec) || 0, 0.08));

  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    if (step > 0) {
      pop.age += step;
      pop.y += (pop.vy || -30) * step;
    }
    if (pop.age >= pop.life) {
      popups.splice(i, 1);
      continue;
    }
    const u = clamp(pop.age / pop.life, 0, 1);
    const alpha = u < 0.14 ? u / 0.14 : u > 0.72 ? (1 - u) / 0.28 : 1;
    const scale = u < 0.18 ? 0.72 + (u / 0.18) * 0.34 : 1;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(clamp(pop.x, 54, 286), pop.y);
    ctx.scale(scale, scale);
    ctx.font = `700 ${pop.fontSize || 11.5}px ${FONT_STACK}`;
    const tw = ctx.measureText(pop.text).width;
    const bw = Math.min(240, tw + 16);
    const bh = 21;

    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 10.5);
    ctx.fillStyle = pop.bg || '#FFF8E3';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = pop.color || INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, 0, 0.4);
    ctx.restore();
  }
}

// ============================================================================
// Scalloped Parchment 3-Panel Visual How-To-Play Card (Inline SVG Verbs)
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
          border:2.2px solid ${INK};
          border-radius:18px 22px 16px 20px;
          padding:10px 7px 9px;
          box-shadow:0 3px 0 rgba(74,53,42,0.16);
          text-align:center;
        ">
          <div style="display:flex;justify-content:center;margin-bottom:4px;">${getVerbIconSvg(step.verb)}</div>
          <div style="font-size:12px;font-weight:800;color:${INK};line-height:1.15;margin-bottom:2px;">${label}</div>
          <div style="font-size:10px;font-weight:600;color:#725544;line-height:1.25;">${desc}</div>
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
        box-shadow:0 2px 0 rgba(74,53,42,0.14);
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
      background:rgba(74,53,42,0.28);
      z-index:35;
      pointer-events:auto;
    ">
      <div class="mg-howto-card" role="dialog" aria-label="${title}" style="
        position:relative;
        width:100%;
        max-width:316px;
        max-height:100%;
        overflow-y:auto;
        background:radial-gradient(circle at 20% 0%, #FFFDF5 0%, #FFF3DA 75%, #F6E3BC 100%);
        border:2.6px solid ${INK};
        border-radius:26px 20px 28px 22px;
        padding:22px 14px 14px;
        box-shadow:0 10px 26px rgba(74,53,42,0.28), 0 4px 0 ${INK};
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
        <p style="margin:0 0 11px;font-size:11.5px;font-weight:600;color:#725544;">${subtitle}</p>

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

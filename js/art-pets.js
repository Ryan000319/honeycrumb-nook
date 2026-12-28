// Honeycrumb Nook: Hand-Inked Gouache Pets Art, Autonomous Zero-Guilt AI & Double-Petting Controller
// Aesthetic: Usagi Shima x Animal Crossing x Boba Story storybook gouache
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis. 2.5px #4A352A espresso ink.

import {
  PETS_CATALOG,
  PET_ACCESSORIES,
  ECONOMY_CONFIG,
  getRoomConfig,
} from './catalog.js';
import { clampToWalkMesh, sortDepthStage } from './coop.js';

const INK = '#4A352A';
const CREAM_HI = '#FFFDF7';
const FLOOR_SHADOW = 'rgba(74, 53, 42, 0.17)';
const PET_STAGE_SCALE = 0.86;
const DOUBLE_PET_WINDOW_MS = 3500;
const DOUBLE_BLISS_DURATION_MS = 4200;
const DOUBLE_BLISS_COOLDOWN_MS = 3800;

let svgUidCounter = 0;
function nextUid(prefix) {
  svgUidCounter += 1;
  return `${prefix}_${svgUidCounter}`;
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function normalizeSpeciesId(speciesId) {
  const found = PETS_CATALOG.find((p) => p.id === speciesId);
  return found ? found.id : 'pet_cat';
}

function getSpeciesMeta(speciesId) {
  return PETS_CATALOG.find((p) => p.id === speciesId) || PETS_CATALOG[0];
}

function normalizeAccessoryId(accessoryId) {
  const found = PET_ACCESSORIES.find((a) => a.id === accessoryId);
  return found ? found.id : 'pacc_none';
}

function getAccessoryMeta(accessoryId) {
  return PET_ACCESSORIES.find((a) => a.id === accessoryId) || PET_ACCESSORIES[0];
}

function normalizePose(pose) {
  const p = String(pose || 'awake').toLowerCase();
  if (p === 'nap' || p === 'sleep' || p === 'sleeping') return 'nap';
  return 'awake';
}

function normalizeWho(who, state) {
  const raw = String(who || state?.activePov || 'you').toLowerCase();
  if (raw === 'her' || raw === 'partner' || raw === 'p2') return 'her';
  return 'you';
}

function sanitizePetName(rawName, speciesId) {
  const fallback = getSpeciesMeta(speciesId).defaultName;
  const cleaned = String(rawName ?? '')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  return cleaned || fallback;
}

// ============================================================================
// IDEMPOTENT 60FPS PET MOTION & BLISS STYLESHEET
// ============================================================================

export function ensurePetMotionStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('hc-pet-motion-style')) return;

  const style = document.createElement('style');
  style.id = 'hc-pet-motion-style';
  style.textContent = `
    @keyframes hc-pet-idle-breathe {
      0%, 100% { transform: scale(1, 1); }
      50% { transform: scale(1.022, 0.98); }
    }
    @keyframes hc-pet-nap-breathe {
      0%, 100% { transform: scale(1, 1); }
      50% { transform: scale(1.028, 1.042); }
    }
    @keyframes hc-pet-eye-blink {
      0%, 91%, 100% { transform: scaleY(1); }
      95% { transform: scaleY(0.1); }
    }
    @keyframes hc-pet-tail-sway {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(9deg); }
    }
    @keyframes hc-pet-ear-twitch-l {
      0%, 84%, 100% { transform: rotate(0deg); }
      86.5% { transform: rotate(-9deg); }
      89% { transform: rotate(2deg); }
      91.5% { transform: rotate(-7deg); }
      94% { transform: rotate(0deg); }
    }
    @keyframes hc-pet-ear-twitch-r {
      0%, 84%, 100% { transform: rotate(0deg); }
      86.5% { transform: rotate(9deg); }
      89% { transform: rotate(-2deg); }
      91.5% { transform: rotate(7deg); }
      94% { transform: rotate(0deg); }
    }
    @keyframes hc-pet-ear-bob {
      0%, 100% { transform: rotate(-3deg); }
      50% { transform: rotate(5deg); }
    }
    @keyframes hc-pet-wing-flutter {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-10deg); }
    }

    /* Species-specific 60fps walking gaits */
    @keyframes hc-pet-gait-trot {
      0%, 100% { transform: translateY(0px) rotate(-1.5deg) scale(1, 1); }
      25% { transform: translateY(-3.2px) rotate(2deg) scale(0.98, 1.03); }
      50% { transform: translateY(0.4px) rotate(1.5deg) scale(1.03, 0.97); }
      75% { transform: translateY(-2.8px) rotate(-2deg) scale(0.98, 1.03); }
    }
    @keyframes hc-pet-gait-wiggle {
      0%, 100% { transform: translateY(0px) rotate(-4.5deg) scale(1.03, 0.97); }
      25% { transform: translateY(-3px) rotate(1.5deg) scale(0.97, 1.04); }
      50% { transform: translateY(0.5px) rotate(4.5deg) scale(1.03, 0.97); }
      75% { transform: translateY(-3px) rotate(-1.5deg) scale(0.97, 1.04); }
    }
    @keyframes hc-pet-gait-hop {
      0%, 100% { transform: translateY(0.6px) scale(1.08, 0.91); }
      22% { transform: translateY(-6.8px) rotate(-2.5deg) scale(0.93, 1.08); }
      52% { transform: translateY(-7.6px) rotate(2deg) scale(0.95, 1.06); }
      82% { transform: translateY(1px) scale(1.09, 0.9); }
    }
    @keyframes hc-pet-gait-waddle {
      0%, 100% { transform: translateY(0px) rotate(-5.2deg); }
      25% { transform: translateY(-2.2px) rotate(0deg); }
      50% { transform: translateY(0px) rotate(5.2deg); }
      75% { transform: translateY(-2.2px) rotate(0deg); }
    }
    @keyframes hc-pet-gait-zen {
      0%, 100% { transform: translateY(0px) scale(1, 1); }
      50% { transform: translateY(-1.6px) scale(1.015, 0.99); }
    }

    /* Tactile petting squish & celebratory hop */
    @keyframes hc-pet-squish-pop {
      0% { transform: scale(1, 1) translateY(0px); }
      22% { transform: scale(1.15, 0.85) translateY(2.2px); }
      52% { transform: scale(0.93, 1.1) translateY(-4.5px); }
      76% { transform: scale(1.04, 0.96) translateY(0.5px); }
      100% { transform: scale(1, 1) translateY(0px); }
    }
    @keyframes hc-pet-bliss-bounce {
      0%, 100% { transform: translateY(0px) scale(1, 1); }
      35% { transform: translateY(-4.2px) scale(0.97, 1.05); }
      68% { transform: translateY(0.8px) scale(1.05, 0.95); }
    }

    /* Nap drifting hand-inked Z glyphs */
    @keyframes hc-pet-zzz-drift {
      0% { transform: translate(0px, 3px) scale(0.76); opacity: 0; }
      22% { opacity: 0.95; }
      78% { opacity: 0.85; }
      100% { transform: translate(7px, -13px) scale(1.08); opacity: 0; }
    }

    /* Golden honey double-bliss aura & merged double-heart burst */
    @keyframes hc-pet-aura-pulse {
      0%, 100% { transform: scale(0.96); opacity: 0.78; }
      50% { transform: scale(1.07); opacity: 1; }
    }
    @keyframes hc-pet-aura-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes hc-pet-heart-burst {
      0%, 100% { transform: translateY(0px) scale(1); }
      45% { transform: translateY(-3.2px) scale(1.09); }
    }
    @keyframes hc-pet-fx-rise {
      0% { transform: translateY(3px) scale(0.65); opacity: 0; }
      18% { transform: translateY(-2px) scale(1.08); opacity: 1; }
      100% { transform: translateY(-22px) scale(0.92); opacity: 0; }
    }

    .hc-pet-gait-wrap {
      transform-box: fill-box;
      transform-origin: 50% 88%;
    }
    .hc-pet-breathe {
      transform-box: fill-box;
      transform-origin: 50% 90%;
      animation: hc-pet-idle-breathe 3.1s ease-in-out infinite;
    }
    .species-pet_duck .hc-pet-breathe { animation-delay: 0.65s; }
    .species-pet_corgi .hc-pet-breathe { animation-delay: 1.25s; }
    .species-pet_bunny .hc-pet-breathe { animation-delay: 1.85s; }
    .species-pet_capy .hc-pet-breathe { animation-delay: 2.4s; }
    .species-pet_shiba .hc-pet-breathe { animation-delay: 0.9s; }
    .species-pet_redpanda .hc-pet-breathe { animation-delay: 1.5s; }
    .species-pet_otter .hc-pet-breathe { animation-delay: 2.1s; }
    .species-pet_fox .hc-pet-breathe { animation-delay: 0.45s; }
    .species-pet_seal .hc-pet-breathe { animation-delay: 1.95s; }
    .hc-pet-walking .hc-pet-breathe,
    .hc-pet-happy .hc-pet-breathe,
    .hc-pet-squish .hc-pet-breathe,
    .hc-pet-nap .hc-pet-breathe {
      animation: none;
    }
    .hc-pet-nap .hc-pet-nap-body,
    .hc-pet-root.is-nap .hc-pet-nap-body {
      transform-box: fill-box;
      transform-origin: 50% 90%;
      animation: hc-pet-nap-breathe 3.6s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_cat .hc-pet-gait-wrap {
      animation: hc-pet-gait-trot 0.56s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_corgi .hc-pet-gait-wrap {
      animation: hc-pet-gait-wiggle 0.44s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_bunny .hc-pet-gait-wrap {
      animation: hc-pet-gait-hop 0.58s cubic-bezier(0.32, 0.08, 0.28, 1) infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_duck .hc-pet-gait-wrap {
      animation: hc-pet-gait-waddle 0.52s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_capy .hc-pet-gait-wrap {
      animation: hc-pet-gait-zen 0.92s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_shiba .hc-pet-gait-wrap {
      animation: hc-pet-gait-wiggle 0.46s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_redpanda .hc-pet-gait-wrap {
      animation: hc-pet-gait-trot 0.54s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_otter .hc-pet-gait-wrap {
      animation: hc-pet-gait-waddle 0.56s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_fox .hc-pet-gait-wrap {
      animation: hc-pet-gait-trot 0.5s ease-in-out infinite;
    }
    .hc-pet-walking.hc-pet-species-pet_seal .hc-pet-gait-wrap {
      animation: hc-pet-gait-waddle 0.68s ease-in-out infinite;
    }
    .hc-pet-happy .hc-pet-gait-wrap {
      animation: hc-pet-bliss-bounce 0.9s ease-in-out infinite;
    }
    .hc-pet-squish .hc-pet-gait-wrap {
      animation: hc-pet-squish-pop 0.48s cubic-bezier(0.34, 1.56, 0.64, 1) 1 !important;
    }
    .hc-pet-eye-blink {
      transform-box: fill-box;
      transform-origin: 50% 55%;
      animation: hc-pet-eye-blink 4.6s ease-in-out infinite;
    }
    .hc-pet-tail {
      transform-box: fill-box;
      transform-origin: 82% 85%;
      animation: hc-pet-tail-sway 2.2s ease-in-out infinite;
    }
    .hc-pet-walking .hc-pet-tail,
    .hc-pet-happy .hc-pet-tail {
      animation-duration: 0.58s;
    }
    .hc-pet-ear {
      transform-box: fill-box;
      transform-origin: 50% 15%;
    }
    .hc-pet-ear-l {
      transform-box: fill-box;
      transform-origin: 55% 88%;
      animation: hc-pet-ear-twitch-l 4.8s ease-in-out infinite;
    }
    .hc-pet-ear-r {
      transform-box: fill-box;
      transform-origin: 45% 88%;
      animation: hc-pet-ear-twitch-r 4.8s ease-in-out 0.14s infinite;
    }
    .species-pet_corgi .hc-pet-ear-l { animation-delay: 1.1s; }
    .species-pet_corgi .hc-pet-ear-r { animation-delay: 1.24s; }
    .species-pet_bunny .hc-pet-ear-l { transform-origin: 50% 15%; animation-delay: 2.1s; }
    .species-pet_bunny .hc-pet-ear-r { transform-origin: 50% 15%; animation-delay: 2.24s; }
    .species-pet_capy .hc-pet-ear-l { animation-delay: 2.8s; }
    .species-pet_capy .hc-pet-ear-r { animation-delay: 2.94s; }
    .hc-pet-nap .hc-pet-ear-l,
    .hc-pet-nap .hc-pet-ear-r {
      animation: none;
    }
    .hc-pet-walking .hc-pet-ear,
    .hc-pet-happy .hc-pet-ear {
      animation: hc-pet-ear-bob 0.56s ease-in-out infinite;
    }
    .hc-pet-wing {
      transform-box: fill-box;
      transform-origin: 70% 30%;
    }
    .hc-pet-walking .hc-pet-wing,
    .hc-pet-happy .hc-pet-wing {
      animation: hc-pet-wing-flutter 0.48s ease-in-out infinite;
    }
    .hc-pet-zzz-1 {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-zzz-drift 2.8s ease-out infinite;
    }
    .hc-pet-zzz-2 {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-zzz-drift 2.8s ease-out 0.92s infinite;
    }
    .hc-pet-zzz-3 {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-zzz-drift 2.8s ease-out 1.84s infinite;
    }
    .hc-pet-bliss-glow {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-aura-pulse 1.55s ease-in-out infinite;
    }
    .hc-pet-bliss-rays {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-aura-spin 16s linear infinite;
    }
    .hc-pet-double-hearts {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-pet-heart-burst 1.25s ease-in-out infinite;
    }
    .hc-pet-fx-item {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-pet-fx-rise 1.15s ease-out forwards;
      pointer-events: none;
    }
    .room-pet-actor:focus-visible .hc-pet-hitbox {
      stroke: #E47A56;
      stroke-width: 2.2;
      stroke-dasharray: 4 3;
    }
    @media (prefers-reduced-motion: reduce) {
      .hc-pet-gait-wrap,
      .hc-pet-breathe,
      .hc-pet-nap-body,
      .hc-pet-eye-blink,
      .hc-pet-tail,
      .hc-pet-ear,
      .hc-pet-ear-l,
      .hc-pet-ear-r,
      .hc-pet-wing,
      .hc-pet-zzz-1,
      .hc-pet-zzz-2,
      .hc-pet-zzz-3,
      .hc-pet-bliss-glow,
      .hc-pet-bliss-rays,
      .hc-pet-double-hearts,
      .hc-pet-fx-item {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

ensurePetMotionStyles();

// ============================================================================
// SHARED HAND-INKED GOUACHE VECTOR MOTIFS (HEARTS, SPARKLES, Z GLYPHS)
// ============================================================================

function heartPath(cx, cy, size = 1) {
  const s = size;
  return `M ${cx.toFixed(1)} ${(cy + 4.4 * s).toFixed(1)}
    C ${(cx - 6.6 * s).toFixed(1)} ${(cy + 0.2 * s).toFixed(1)}, ${(cx - 6.6 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}, ${(cx - 3.0 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}
    C ${(cx - 1.0 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}, ${cx.toFixed(1)} ${(cy - 3.4 * s).toFixed(1)}, ${cx.toFixed(1)} ${(cy - 2.2 * s).toFixed(1)}
    C ${cx.toFixed(1)} ${(cy - 3.4 * s).toFixed(1)}, ${(cx + 1.0 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}, ${(cx + 3.0 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}
    C ${(cx + 6.6 * s).toFixed(1)} ${(cy - 5.1 * s).toFixed(1)}, ${(cx + 6.6 * s).toFixed(1)} ${(cy + 0.2 * s).toFixed(1)}, ${cx.toFixed(1)} ${(cy + 4.4 * s).toFixed(1)} Z`;
}

function renderHeart(cx, cy, size = 1, fill = '#F38699', strokeWidth = 1.8) {
  return `
    <g>
      <path d="${heartPath(cx, cy, size)}" fill="${fill}" stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" />
      <ellipse cx="${(cx - 2.0 * size).toFixed(1)}" cy="${(cy - 2.1 * size).toFixed(1)}" rx="${(1.05 * size).toFixed(1)}" ry="${(0.68 * size).toFixed(1)}" transform="rotate(-26 ${(cx - 2.0 * size).toFixed(1)} ${(cy - 2.1 * size).toFixed(1)})" fill="${CREAM_HI}" opacity="0.88" />
    </g>
  `;
}

function renderSparkle(cx, cy, r = 4.6, fill = '#FFF4B8', stroke = INK, strokeWidth = 1.25) {
  const ir = r * 0.32;
  const d = [
    `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)}`,
    `Q ${(cx + ir * 0.35).toFixed(1)} ${(cy - ir * 0.35).toFixed(1)} ${(cx + r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx + ir * 0.35).toFixed(1)} ${(cy + ir * 0.35).toFixed(1)} ${cx.toFixed(1)} ${(cy + r).toFixed(1)}`,
    `Q ${(cx - ir * 0.35).toFixed(1)} ${(cy + ir * 0.35).toFixed(1)} ${(cx - r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx - ir * 0.35).toFixed(1)} ${(cy - ir * 0.35).toFixed(1)} ${cx.toFixed(1)} ${(cy - r).toFixed(1)} Z`,
  ].join(' ');
  const strokeAttr = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"` : '';
  return `<path d="${d}" fill="${fill}"${strokeAttr} />`;
}

// Hand-inked vector Z glyph (drawn with rounded strokes, zero font dependency)
function renderHandInkedZ(cx, cy, size = 1, cls = '') {
  const w = 3.2 * size;
  const h = 3.5 * size;
  const d = `M ${(cx - w).toFixed(1)} ${(cy - h).toFixed(1)} L ${(cx + w).toFixed(1)} ${(cy - h).toFixed(1)} L ${(cx - w).toFixed(1)} ${(cy + h).toFixed(1)} L ${(cx + w).toFixed(1)} ${(cy + h).toFixed(1)}`;
  return `
    <g class="${cls}">
      <path d="${d}" fill="none" stroke="${CREAM_HI}" stroke-width="${(3.8 * size).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.92" />
      <path d="${d}" fill="none" stroke="${INK}" stroke-width="${(1.85 * size).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

function renderNapZzzCluster(ax, ay) {
  return `
    <g class="hc-pet-zzz-cluster" aria-hidden="true">
      ${renderHandInkedZ(ax, ay, 0.72, 'hc-pet-zzz-1')}
      ${renderHandInkedZ(ax + 5.8, ay - 6.4, 0.92, 'hc-pet-zzz-2')}
      ${renderHandInkedZ(ax + 11.4, ay - 13.2, 1.12, 'hc-pet-zzz-3')}
    </g>
  `;
}

// Golden honey radiant aura behind pet during double-petting bliss
function renderDoubleBlissAuraBehind(cx, cy, uid) {
  const gradId = `${uid}_honey_aura`;
  const rays = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (i * 36 * Math.PI) / 180;
    const x1 = cx + Math.cos(angle) * 23;
    const y1 = cy + Math.sin(angle) * 19;
    const x2 = cx + Math.cos(angle) * 32;
    const y2 = cy + Math.sin(angle) * 26.5;
    rays.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#F7C95B" stroke-width="2.4" stroke-linecap="round" opacity="0.78" />`
    );
  }
  return `
    <g class="hc-pet-bliss-aura-back" aria-hidden="true">
      <defs>
        <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFF5C2" stop-opacity="0.92" />
          <stop offset="56%" stop-color="#FFE082" stop-opacity="0.54" />
          <stop offset="100%" stop-color="#FFD166" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g class="hc-pet-bliss-glow">
        <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="37" ry="30" fill="url(#${gradId})" />
        <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="28" ry="22.5" fill="none" stroke="#FFE48A" stroke-width="2" stroke-dasharray="5 5" opacity="0.88" />
      </g>
      <g class="hc-pet-bliss-rays">
        ${rays.join('')}
      </g>
    </g>
  `;
}

// Merged double-heart burst floating above pet during double-petting bliss
function renderDoubleBlissHeartsFront(hx, hy) {
  const cx = clamp(hx, 26, 58);
  const cy = clamp(hy, 16, 24);
  return `
    <g class="hc-pet-double-hearts" aria-hidden="true">
      <!-- Radiant honey starburst behind merged hearts -->
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="10.5" fill="#FFF3B8" opacity="0.72" />
      <!-- Left partner heart (berry rose) leaning inward -->
      <g transform="translate(${(cx - 5.2).toFixed(1)} ${(cy + 1.2).toFixed(1)}) rotate(-16)">
        ${renderHeart(0, 0, 1.05, '#F28598', 1.75)}
      </g>
      <!-- Right partner heart (warm honey apricot) leaning inward -->
      <g transform="translate(${(cx + 5.2).toFixed(1)} ${(cy + 1.2).toFixed(1)}) rotate(16)">
        ${renderHeart(0, 0, 1.05, '#F6A76B', 1.75)}
      </g>
      <!-- Center fused golden-blush heart crest -->
      <g transform="translate(${cx.toFixed(1)} ${(cy - 2.2).toFixed(1)})">
        ${renderHeart(0, 0, 1.18, '#FFD86B', 1.85)}
      </g>
      <!-- Orbiting sparkles & tiny floating bliss hearts -->
      ${renderSparkle(cx - 15.5, cy - 3.5, 4.1, '#FFF6C4', INK, 1.15)}
      ${renderSparkle(cx + 15.8, cy - 2.2, 4.3, '#FFF6C4', INK, 1.15)}
      ${renderSparkle(cx, cy - 10.2, 3.0, '#FFE98A', INK, 1.1)}
      ${renderHeart(cx - 12.2, cy + 7.2, 0.52, '#F7A8B6', 1.2)}
      ${renderHeart(cx + 12.6, cy + 6.8, 0.52, '#FFD27A', 1.2)}
    </g>
  `;
}

// ============================================================================
// PER-SPECIES ACCESSORY & OVERLAY ANCHORS
// ============================================================================

const PET_ANCHORS = {
  pet_cat: {
    awake: {
      neck: { x: 47.5, y: 44.5, scale: 0.94, rot: 4 },
      head: { x: 48.0, y: 18.0, scale: 0.88, rot: 2 },
      z: { x: 60, y: 20 },
      bliss: { x: 47, y: 14 },
    },
    nap: {
      neck: { x: 49, y: 50.5, scale: 0.82, rot: 8 },
      head: { x: 52.5, y: 33.5, scale: 0.86, rot: 6 },
      z: { x: 61, y: 31 },
      bliss: { x: 50, y: 20 },
    },
  },
  pet_duck: {
    awake: {
      neck: { x: 45, y: 42.5, scale: 0.95, rot: 2 },
      head: { x: 44.0, y: 21.5, scale: 0.86, rot: -2 },
      z: { x: 58, y: 20 },
      bliss: { x: 45, y: 14 },
    },
    nap: {
      neck: { x: 49, y: 48.5, scale: 0.82, rot: 6 },
      head: { x: 51.5, y: 32.5, scale: 0.84, rot: 4 },
      z: { x: 60, y: 30 },
      bliss: { x: 48, y: 20 },
    },
  },
  pet_corgi: {
    awake: {
      neck: { x: 50, y: 44, scale: 0.98, rot: 6 },
      head: { x: 51.0, y: 19.0, scale: 0.88, rot: 2 },
      z: { x: 62, y: 20 },
      bliss: { x: 48, y: 14 },
    },
    nap: {
      neck: { x: 52.5, y: 49.0, scale: 0.84, rot: 10 },
      head: { x: 54.0, y: 34.5, scale: 0.86, rot: 7 },
      z: { x: 62, y: 31 },
      bliss: { x: 51, y: 20 },
    },
  },
  pet_bunny: {
    awake: {
      neck: { x: 46.5, y: 44.5, scale: 0.92, rot: 4 },
      head: { x: 48.0, y: 18.8, scale: 0.88, rot: 1 },
      z: { x: 60, y: 20 },
      bliss: { x: 46, y: 14 },
    },
    nap: {
      neck: { x: 47, y: 50.5, scale: 0.82, rot: 5 },
      head: { x: 45.5, y: 34.0, scale: 0.86, rot: 2 },
      z: { x: 59, y: 30 },
      bliss: { x: 46, y: 20 },
    },
  },
  pet_capy: {
    awake: {
      neck: { x: 51, y: 46, scale: 0.98, rot: 8 },
      head: { x: 55.0, y: 25.0, scale: 0.90, rot: 5 },
      z: { x: 62, y: 22 },
      bliss: { x: 48, y: 14 },
    },
    nap: {
      neck: { x: 50.5, y: 50.5, scale: 0.84, rot: 8 },
      head: { x: 52.5, y: 33.5, scale: 0.88, rot: 4 },
      z: { x: 61, y: 30 },
      bliss: { x: 48, y: 20 },
    },
  },
  pet_shiba: {
    awake: {
      neck: { x: 48.5, y: 52.5, scale: 0.92, rot: 2 },
      head: { x: 48.0, y: 28.5, scale: 0.88, rot: 1 },
      z: { x: 62, y: 24 },
      bliss: { x: 48, y: 18 },
    },
    nap: {
      neck: { x: 49.5, y: 50.0, scale: 0.82, rot: 6 },
      head: { x: 48.0, y: 35.0, scale: 0.86, rot: 4 },
      z: { x: 62, y: 31 },
      bliss: { x: 48, y: 20 },
    },
  },
  pet_redpanda: {
    awake: {
      neck: { x: 49.0, y: 52.5, scale: 0.92, rot: 2 },
      head: { x: 47.0, y: 28.5, scale: 0.88, rot: 1 },
      z: { x: 61, y: 24 },
      bliss: { x: 48, y: 18 },
    },
    nap: {
      neck: { x: 49.5, y: 50.0, scale: 0.82, rot: 6 },
      head: { x: 48.5, y: 35.5, scale: 0.86, rot: 4 },
      z: { x: 61, y: 31 },
      bliss: { x: 48, y: 20 },
    },
  },
  pet_otter: {
    awake: {
      neck: { x: 47.5, y: 51.0, scale: 0.88, rot: 2 },
      head: { x: 46.0, y: 28.5, scale: 0.86, rot: 1 },
      z: { x: 60, y: 24 },
      bliss: { x: 47, y: 18 },
    },
    nap: {
      neck: { x: 46.5, y: 50.0, scale: 0.8, rot: 4 },
      head: { x: 45.0, y: 37.5, scale: 0.84, rot: 3 },
      z: { x: 60, y: 31 },
      bliss: { x: 46, y: 22 },
    },
  },
  pet_fox: {
    awake: {
      neck: { x: 48.0, y: 51.0, scale: 0.9, rot: 2 },
      head: { x: 46.5, y: 27.5, scale: 0.86, rot: 1 },
      z: { x: 62, y: 24 },
      bliss: { x: 47, y: 16 },
    },
    nap: {
      neck: { x: 48.0, y: 50.0, scale: 0.82, rot: 5 },
      head: { x: 46.5, y: 35.0, scale: 0.84, rot: 3 },
      z: { x: 61, y: 31 },
      bliss: { x: 47, y: 20 },
    },
  },
  pet_seal: {
    awake: {
      neck: { x: 35.0, y: 50.0, scale: 0.86, rot: 2 },
      head: { x: 35.0, y: 27.0, scale: 0.84, rot: 1 },
      z: { x: 51, y: 24 },
      bliss: { x: 35, y: 17 },
    },
    nap: {
      neck: { x: 36.5, y: 50.0, scale: 0.82, rot: 4 },
      head: { x: 36.5, y: 33.0, scale: 0.82, rot: 3 },
      z: { x: 52, y: 30 },
      bliss: { x: 36.5, y: 20 },
    },
  },
};

// ============================================================================
// ALL 6 PET ACCESSORIES (Centered at local 0,0 for Anchoring & Thumbnails)
// ============================================================================

function renderAccessoryArt(accessoryId) {
  switch (accessoryId) {
    case 'pacc_bell_collar':
      return `
        <g class="hc-pacc hc-pacc-bell-collar">
          <!-- Berry ribbon collar strap curving around neck -->
          <path d="M -13.5 -2.2 Q 0 4.6 13.5 -2.2 L 12.2 2.8 Q 0 9.4 -12.2 2.8 Z"
            fill="#E46B78" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M -9.2 0.2 Q 0 4.6 9.2 0.2" fill="none" stroke="#F8A8B2" stroke-width="1.4" stroke-linecap="round" opacity="0.82" />
          <!-- Small crimson ribbon bow ears behind brass bell -->
          <path d="M -1.4 4.2 L -6.6 2.1 C -8.2 3.8 -7.8 6.8 -5.4 7.4 L -1.2 5.6 Z"
            fill="#D85B68" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M 1.4 4.2 L 6.6 2.1 C 8.2 3.8 7.8 6.8 5.4 7.4 L 1.2 5.6 Z"
            fill="#D85B68" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Gleaming brass collar bell -->
          <circle cx="0" cy="8.2" r="5.2" fill="#F6CA54" stroke="${INK}" stroke-width="2.1" />
          <path d="M -4.2 8.7 Q 0 11.4 4.2 8.7" fill="none" stroke="#D1982E" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="0" cy="10.2" r="1.25" fill="${INK}" />
          <line x1="0" y1="10.2" x2="0" y2="12.7" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
          <ellipse cx="-1.9" cy="6.2" rx="1.6" ry="1.05" transform="rotate(-28 -1.9 6.2)" fill="${CREAM_HI}" opacity="0.92" />
        </g>
      `;

    case 'pacc_gingham_bow':
      return `
        <g class="hc-pacc hc-pacc-gingham-bow">
          <!-- Subtle gingham neckband -->
          <path d="M -12.5 -1.4 Q 0 3.6 12.5 -1.4" fill="none" stroke="#EE99A6" stroke-width="3.6" stroke-linecap="round" />
          <path d="M -12.5 -1.4 Q 0 3.6 12.5 -1.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <!-- Trailing ribbon tails -->
          <path d="M -2.2 4.2 L -7.6 12.8 L -3.8 11.6 L -1.8 14.2 L 0.2 5.6 Z"
            fill="#F39BA8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M 2.2 4.2 L 7.6 12.8 L 3.8 11.6 L 1.8 14.2 L -0.2 5.6 Z"
            fill="#F39BA8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <!-- Left plump picnic-gingham bow loop -->
          <path d="M -1.5 2.4 C -7.8 -3.6, -13.6 -0.8, -12.4 5.2 C -11.4 9.6, -5.6 9.8, -1.5 5.4 Z"
            fill="#FFF7EE" stroke="${INK}" stroke-width="2.05" stroke-linejoin="round" />
          <path d="M -10.8 1.8 L -4.2 1.8 M -11.4 5.2 L -3.8 5.2 M -8.6 -0.2 L -8.6 7.8 M -5.6 0.6 L -5.6 7.4"
            stroke="#EE8E9C" stroke-width="1.5" stroke-linecap="round" opacity="0.88" />
          <!-- Right plump picnic-gingham bow loop -->
          <path d="M 1.5 2.4 C 7.8 -3.6, 13.6 -0.8, 12.4 5.2 C 11.4 9.6, 5.6 9.8, 1.5 5.4 Z"
            fill="#FFF7EE" stroke="${INK}" stroke-width="2.05" stroke-linejoin="round" />
          <path d="M 4.2 1.8 L 10.8 1.8 M 3.8 5.2 L 11.4 5.2 M 5.6 0.6 L 5.6 7.4 M 8.6 -0.2 L 8.6 7.8"
            stroke="#EE8E9C" stroke-width="1.5" stroke-linecap="round" opacity="0.88" />
          <!-- Re-stroke loop outer rims crisply over check lines -->
          <path d="M -1.5 2.4 C -7.8 -3.6, -13.6 -0.8, -12.4 5.2 C -11.4 9.6, -5.6 9.8, -1.5 5.4 Z"
            fill="none" stroke="${INK}" stroke-width="2.05" stroke-linejoin="round" />
          <path d="M 1.5 2.4 C 7.8 -3.6, 13.6 -0.8, 12.4 5.2 C 11.4 9.6, 5.6 9.8, 1.5 5.4 Z"
            fill="none" stroke="${INK}" stroke-width="2.05" stroke-linejoin="round" />
          <!-- Center bow knot -->
          <rect x="-3.4" y="0.8" width="6.8" height="6.4" rx="2.6" fill="#E87D8E" stroke="${INK}" stroke-width="2" />
          <circle cx="-0.9" cy="2.9" r="0.95" fill="${CREAM_HI}" opacity="0.82" />
        </g>
      `;

    case 'pacc_straw_hat':
      return `
        <g class="hc-pacc hc-pacc-straw-hat">
          <!-- Wide scalloped straw garden boater brim -->
          <ellipse cx="0" cy="2.4" rx="18.2" ry="5.6" fill="#F2CC74" stroke="${INK}" stroke-width="2.2" />
          <path d="M -14 2.4 Q 0 5.4 14 2.4" fill="none" stroke="#CFA14B" stroke-width="1.4" stroke-linecap="round" />
          <!-- Woven straw boater crown -->
          <path d="M -10.5 1.2 L -9.2 -8.2 C -8.6 -10.8, 8.6 -10.8, 9.2 -8.2 L 10.5 1.2 C 6.2 3.2, -6.2 3.2, -10.5 1.2 Z"
            fill="#F8DA8B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Hand-inked woven straw hatch details -->
          <path d="M -7.5 -5.2 Q 0 -3.8 7.5 -5.2 M -6.8 -7.8 Q 0 -6.6 6.8 -7.8"
            fill="none" stroke="#D1A14E" stroke-width="1.3" stroke-linecap="round" />
          <path d="M -5.8 -8.2 L -3.8 -8.2" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.72" />
          <!-- Berry-rose ribbon hatband -->
          <path d="M -10.2 -1.2 Q 0 1.4 10.2 -1.2 L 10.5 1.4 Q 0 3.8 -10.5 1.4 Z"
            fill="#E58195" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <!-- Tiny garden daisy tucked into hatband -->
          <g transform="translate(8.4 -1.4)">
            <circle cx="0" cy="-2.5" r="1.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.15" />
            <circle cx="2.4" cy="-0.6" r="1.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.15" />
            <circle cx="1.4" cy="2.1" r="1.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.15" />
            <circle cx="-1.6" cy="2.1" r="1.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.15" />
            <circle cx="-2.4" cy="-0.6" r="1.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.15" />
            <circle cx="0" cy="0" r="1.65" fill="#F8C84A" stroke="${INK}" stroke-width="1.1" />
          </g>
        </g>
      `;

    case 'pacc_frog_hood':
      return `
        <g class="hc-pacc hc-pacc-frog-hood">
          <!-- Hand-knit frog bonnet dome -->
          <path d="M -13.8 3.2 C -14.2 -7.2, -7.8 -11.4, 0 -11.4 C 7.8 -11.4, 14.2 -7.2, 13.8 3.2 C 8.4 5.4, -8.4 5.4, -13.8 3.2 Z"
            fill="#8FC272" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Ribbed knit cuff trim along forehead -->
          <path d="M -14.2 1.4 Q 0 4.8 14.2 1.4 L 13.6 4.8 Q 0 8.0 -13.6 4.8 Z"
            fill="#AED694" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M -8.4 3.0 L -8.4 5.4 M -2.8 3.8 L -2.8 6.2 M 2.8 3.8 L 2.8 6.2 M 8.4 3.0 L 8.4 5.4"
            stroke="#6C9953" stroke-width="1.25" stroke-linecap="round" />
          <!-- Left plump frog eye puff -->
          <circle cx="-7.6" cy="-10.6" r="5.2" fill="#8FC272" stroke="${INK}" stroke-width="2.15" />
          <circle cx="-7.6" cy="-10.8" r="3.3" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.5" />
          <circle cx="-7.2" cy="-10.8" r="1.75" fill="${INK}" />
          <circle cx="-8.0" cy="-11.6" r="0.65" fill="${CREAM_HI}" />
          <!-- Right plump frog eye puff -->
          <circle cx="7.6" cy="-10.6" r="5.2" fill="#8FC272" stroke="${INK}" stroke-width="2.15" />
          <circle cx="7.6" cy="-10.8" r="3.3" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.5" />
          <circle cx="8.0" cy="-10.8" r="1.75" fill="${INK}" />
          <circle cx="7.2" cy="-11.6" r="0.65" fill="${CREAM_HI}" />
          <!-- Cozy stitched frog smile & knit blush dots -->
          <ellipse cx="-8.2" cy="-3.2" rx="2.1" ry="1.2" fill="#F49AA7" opacity="0.88" />
          <ellipse cx="8.2" cy="-3.2" rx="2.1" ry="1.2" fill="#F49AA7" opacity="0.88" />
          <path d="M -3.2 -3.6 Q 0 -1.2 3.2 -3.6" fill="none" stroke="${INK}" stroke-width="1.65" stroke-linecap="round" />
        </g>
      `;

    case 'pacc_yuzu_fruit':
      return `
        <g class="hc-pacc hc-pacc-yuzu-fruit">
          <!-- Crisp sage citrus leaves -->
          <path d="M 0.8 -12.6 C 3.4 -18.2, 10.6 -18.6, 11.4 -13.6 C 11.8 -10.8, 5.2 -9.4, 0.8 -12.6 Z"
            fill="#83B565" stroke="${INK}" stroke-width="1.85" stroke-linejoin="round" />
          <path d="M 2.8 -13.2 Q 6.4 -14.8 9.2 -13.8" fill="none" stroke="#5A8641" stroke-width="1.15" stroke-linecap="round" />
          <path d="M -0.8 -12.6 C -4.2 -16.8, -8.8 -15.6, -8.4 -12.2 C -8.0 -9.8, -3.4 -9.8, -0.8 -12.6 Z"
            fill="#9BC87B" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round" />
          <!-- Short woody stem -->
          <path d="M 0 -10.2 L 0.6 -14.2" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
          <!-- Plump golden yuzu citrus fruit -->
          <path d="M -10.2 -3.2 C -10.8 -9.4, -5.6 -12.2, 0 -12.2 C 5.6 -12.2, 10.8 -9.4, 10.2 -3.2 C 9.8 2.4, 5.4 4.8, 0 4.8 C -5.4 4.8, -9.8 2.4, -10.2 -3.2 Z"
            fill="#FFD14B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Warm golden underside shading & glossy dimple shine -->
          <path d="M -7.6 0.4 Q 0 4.4 7.6 0.4" fill="none" stroke="#EB9F28" stroke-width="2.4" stroke-linecap="round" opacity="0.65" />
          <ellipse cx="-4.2" cy="-7.2" rx="2.8" ry="1.6" transform="rotate(-24 -4.2 -7.2)" fill="#FFF7C8" opacity="0.92" />
          <circle cx="4.8" cy="-5.2" r="0.85" fill="#E39B24" opacity="0.7" />
          <circle cx="6.2" cy="-2.4" r="0.75" fill="#E39B24" opacity="0.7" />
          <circle cx="-5.8" cy="-1.6" r="0.75" fill="#E39B24" opacity="0.65" />
        </g>
      `;

    case 'pacc_sailor_kerchief':
      return `
        <g class="hc-pacc hc-pacc-sailor-kerchief">
          <path d="M -13.5 -2.2 L 0 11 L 13.5 -2.2 L 10.5 3.6 Q 0 12 -10.5 3.6 Z" fill="#6DAAD6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M -8.6 0.4 L 0 8.2 L 8.6 0.4" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="0" cy="3.2" r="2.6" fill="#FFE680" stroke="${INK}" stroke-width="1.4"/>
        </g>
      `;

    case 'pacc_tiny_crown':
      return `
        <g class="hc-pacc hc-pacc-tiny-crown">
          <path d="M -10.5 2 L -11.5 -8.5 L -5.2 -3 L 0 -10.8 L 5.2 -3 L 11.5 -8.5 L 10.5 2 Z" fill="#FFD966" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="-11.2" cy="-9.2" r="2.1" fill="#F8A4B4" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="0" cy="-11.4" r="2.4" fill="#9CE3E6" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="11.2" cy="-9.2" r="2.1" fill="#F8A4B4" stroke="${INK}" stroke-width="1.3"/>
        </g>
      `;

    case 'pacc_paris_beret':
      return `
        <g class="hc-pacc hc-pacc-paris-beret">
          <ellipse cx="0" cy="-2" rx="14.5" ry="7.4" transform="rotate(-8 0 -2)" fill="#E67A90" stroke="${INK}" stroke-width="2.1"/>
          <path d="M -10.5 1.8 Q 0 4.6 10.5 1.8" fill="none" stroke="#BA5268" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="-1.4" y="-11.5" width="2.8" height="4.2" rx="1.2" fill="#BA5268" stroke="${INK}" stroke-width="1.3"/>
        </g>
      `;

    case 'pacc_beach_lei':
      return `
        <g class="hc-pacc hc-pacc-beach-lei">
          <path d="M -12.5 0 Q 0 8.5 12.5 0" fill="none" stroke="#85B86E" stroke-width="2" stroke-linecap="round"/>
          ${[[-9.5, 1.8, '#FF9EB0'], [-3.4, 4.6, '#FFE67A'], [3.4, 4.6, '#9EE6D8'], [9.5, 1.8, '#FF9EB0']].map(([fx, fy, fc]) => `
            <g transform="translate(${fx}, ${fy})">
              <circle cx="-2.1" cy="0" r="2.3" fill="${fc}" stroke="${INK}" stroke-width="0.9"/>
              <circle cx="2.1" cy="0" r="2.3" fill="${fc}" stroke="${INK}" stroke-width="0.9"/>
              <circle cx="0" cy="-2.1" r="2.3" fill="${fc}" stroke="${INK}" stroke-width="0.9"/>
              <circle cx="0" cy="2.1" r="2.3" fill="${fc}" stroke="${INK}" stroke-width="0.9"/>
              <circle cx="0" cy="0" r="1.4" fill="#FFFDF7"/>
            </g>
          `).join('')}
        </g>
      `;

    case 'pacc_kyoto_bell':
      return `
        <g class="hc-pacc hc-pacc-kyoto-bell">
          <path d="M -13.5 -2 Q 0 4.6 13.5 -2 L 12 2.8 Q 0 9 -12 2.8 Z" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
          <circle cx="0" cy="8.2" r="5" fill="#F8D264" stroke="${INK}" stroke-width="1.9"/>
          <path d="M -4 8.2 L 4 8.2" stroke="${INK}" stroke-width="1.4"/>
          <path d="M 0 13.2 L -2.6 16.2 M 0 13.2 L 2.6 16.2" stroke="#EB6C6C" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;

    case 'pacc_alps_muffler':
      return `
        <g class="hc-pacc hc-pacc-alps-muffler">
          <path d="M -14 -2.2 Q 0 5.4 14 -2.2 L 13.2 4.6 Q 0 11.2 -13.2 4.6 Z" fill="#89C4E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M 6 3.2 L 9.6 13.6 L 3.4 14.6 L 1.6 4.8 Z" fill="#89C4E8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M -6.5 2.4 L -6.5 6.8 M 0 4.2 L 0 8.6 M 4.2 8.2 L 8.2 7.4 M 4.8 11.2 L 9 10.4" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;

    case 'pacc_sailor_mini':
      return `
        <g class="hc-pacc hc-pacc-sailor-mini">
          <ellipse cx="0" cy="-2" rx="13" ry="6.2" fill="#FFFFFF" stroke="${INK}" stroke-width="2.1"/>
          <path d="M -11 0 Q 0 -3.5 11 0 L 10 3.2 Q 0 0.5 -10 3.2 Z" fill="#3B78C8" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="0" cy="-8.2" r="2.6" fill="#3B78C8" stroke="${INK}" stroke-width="1.4"/>
        </g>
      `;

    case 'pacc_reindeer_antlers':
      return `
        <g class="hc-pacc hc-pacc-reindeer-antlers">
          <path d="M -13 2 Q 0 -2 13 2" fill="none" stroke="#E06D6D" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M -7 0 L -11 -11 M -9 -6 L -14 -8 M 7 0 L 11 -11 M 9 -6 L 14 -8" fill="none" stroke="#A66D42" stroke-width="3" stroke-linecap="round"/>
          <path d="M -7 0 L -11 -11 M -9 -6 L -14 -8 M 7 0 L 11 -11 M 9 -6 L 14 -8" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
          <circle cx="0" cy="-1.5" r="3" fill="#8AE8CE" stroke="${INK}" stroke-width="1.3"/>
        </g>
      `;

    case 'pacc_venice_scarf':
      return `
        <g class="hc-pacc hc-pacc-venice-scarf">
          <path d="M -13 -1 Q 0 5 13 -1 L 12 4 Q 0 9 -12 4 Z" fill="#F07F7F" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 3 3 L 7 12 L 1 13 L -1 4 Z" fill="#FFF7EE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
          <line x1="-8" y1="2" x2="-4" y2="3.5" stroke="#FFF7EE" stroke-width="1.8"/>
          <line x1="2" y1="2.5" x2="6" y2="1.5" stroke="#FFF7EE" stroke-width="1.8"/>
        </g>
      `;

    case 'pacc_seoul_apron':
      return `
        <g class="hc-pacc hc-pacc-seoul-apron">
          <path d="M -11 -2 Q 0 4 11 -2 L 12 8 L -12 8 Z" fill="#F7C27E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <rect x="-5" y="1" width="10" height="5" rx="1.5" fill="#FFF9EE" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="0" cy="3.5" r="1.4" fill="#E87A88"/>
        </g>
      `;

    case 'pacc_tuscany_sunflower':
      return `
        <g class="hc-pacc hc-pacc-tuscany-sunflower">
          <circle cx="0" cy="-2" r="8.2" fill="#FFD34A" stroke="${INK}" stroke-width="1.7"/>
          <circle cx="-6" cy="-6" r="3" fill="#FFE076" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="6" cy="-6" r="3" fill="#FFE076" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="-6" cy="2" r="3" fill="#FFE076" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="6" cy="2" r="3" fill="#FFE076" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="0" cy="-2" r="4.2" fill="#7D4C2D" stroke="${INK}" stroke-width="1.4"/>
        </g>
      `;

    case 'pacc_maldives_snorkel':
      return `
        <g class="hc-pacc hc-pacc-maldives-snorkel">
          <rect x="-12" y="-5" width="24" height="9" rx="4.5" fill="#7EE8E0" stroke="${INK}" stroke-width="1.8"/>
          <rect x="-8.5" y="-2.8" width="17" height="4.6" rx="2" fill="#E8FCF9" opacity="0.85"/>
          <path d="M 12 -1 L 14 -12" stroke="#F8A88C" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 12 -1 L 14 -12" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
        </g>
      `;

    case 'pacc_none':
    default:
      return '';
  }
}

// ============================================================================
// SHARED EXPRESSIVE FACE RENDERER (Per-Species Coordinate Fit)
// ============================================================================

function renderStandardEyes(lx, ly, rx, ry, expr, options = {}) {
  const { zenNormal = false, eyeR = 2.15 } = options;

  if (expr === 'sleepy') {
    return `
      <g class="hc-pet-eyes">
        <path d="M ${(lx - 2.6).toFixed(1)} ${(ly + 0.4).toFixed(1)} Q ${lx.toFixed(1)} ${(ly + 2.8).toFixed(1)} ${(lx + 2.6).toFixed(1)} ${(ly + 0.4).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        <path d="M ${(rx - 2.6).toFixed(1)} ${(ry + 0.4).toFixed(1)} Q ${rx.toFixed(1)} ${(ry + 2.8).toFixed(1)} ${(rx + 2.6).toFixed(1)} ${(ry + 0.4).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
      </g>
    `;
  }

  if (expr === 'happy' || expr === 'bliss') {
    const lift = expr === 'bliss' ? 2.8 : 2.5;
    return `
      <g class="hc-pet-eyes">
        <path d="M ${(lx - 2.6).toFixed(1)} ${(ly + 1.0).toFixed(1)} Q ${lx.toFixed(1)} ${(ly - lift).toFixed(1)} ${(lx + 2.6).toFixed(1)} ${(ly + 1.0).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.15" stroke-linecap="round" />
        <path d="M ${(rx - 2.6).toFixed(1)} ${(ry + 1.0).toFixed(1)} Q ${rx.toFixed(1)} ${(ry - lift).toFixed(1)} ${(rx + 2.6).toFixed(1)} ${(ry + 1.0).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.15" stroke-linecap="round" />
      </g>
    `;
  }

  if (expr === 'nom') {
    return `
      <g class="hc-pet-eyes">
        <path d="M ${(lx - 2.4).toFixed(1)} ${(ly - 0.6).toFixed(1)} L ${(lx + 2.0).toFixed(1)} ${(ly + 0.8).toFixed(1)} L ${(lx - 2.2).toFixed(1)} ${(ly + 2.0).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M ${(rx + 2.4).toFixed(1)} ${(ry - 0.6).toFixed(1)} L ${(rx - 2.0).toFixed(1)} ${(ry + 0.8).toFixed(1)} L ${(rx + 2.2).toFixed(1)} ${(ry + 2.0).toFixed(1)}"
          fill="none" stroke="${INK}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    `;
  }

  if (expr === 'sparkle') {
    return `
      <g class="hc-pet-eyes">
        <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${(eyeR + 0.35).toFixed(2)}" fill="${INK}" />
        <circle cx="${(lx - 0.7).toFixed(1)}" cy="${(ly - 0.8).toFixed(1)}" r="0.95" fill="${CREAM_HI}" />
        <circle cx="${(lx + 0.8).toFixed(1)}" cy="${(ly + 0.8).toFixed(1)}" r="0.55" fill="#FFE68C" />
        <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="${(eyeR + 0.35).toFixed(2)}" fill="${INK}" />
        <circle cx="${(rx - 0.7).toFixed(1)}" cy="${(ry - 0.8).toFixed(1)}" r="0.95" fill="${CREAM_HI}" />
        <circle cx="${(rx + 0.8).toFixed(1)}" cy="${(ry + 0.8).toFixed(1)}" r="0.55" fill="#FFE68C" />
      </g>
    `;
  }

  if (zenNormal) {
    // Capybara iconic unbothered zen half-moon eyes
    return `
      <g class="hc-pet-eyes hc-pet-eye-blink">
        <path d="M ${(lx - 2.8).toFixed(1)} ${(ly - 0.3).toFixed(1)} L ${(lx + 2.8).toFixed(1)} ${(ly - 0.3).toFixed(1)}"
          stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        <path d="M ${(lx - 1.7).toFixed(1)} ${ly.toFixed(1)} A 1.7 1.6 0 0 0 ${(lx + 1.7).toFixed(1)} ${ly.toFixed(1)} Z" fill="${INK}" />
        <circle cx="${(lx - 0.5).toFixed(1)}" cy="${(ly + 0.45).toFixed(1)}" r="0.55" fill="${CREAM_HI}" opacity="0.88" />
        <path d="M ${(rx - 2.8).toFixed(1)} ${(ry - 0.3).toFixed(1)} L ${(rx + 2.8).toFixed(1)} ${(ry - 0.3).toFixed(1)}"
          stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        <path d="M ${(rx - 1.7).toFixed(1)} ${ry.toFixed(1)} A 1.7 1.6 0 0 0 ${(rx + 1.7).toFixed(1)} ${ry.toFixed(1)} Z" fill="${INK}" />
        <circle cx="${(rx - 0.5).toFixed(1)}" cy="${(ry + 0.45).toFixed(1)}" r="0.55" fill="${CREAM_HI}" opacity="0.88" />
      </g>
    `;
  }

  return `
    <g class="hc-pet-eyes hc-pet-eye-blink">
      <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${eyeR.toFixed(2)}" fill="${INK}" />
      <circle cx="${(lx - 0.65).toFixed(1)}" cy="${(ly - 0.75).toFixed(1)}" r="0.8" fill="${CREAM_HI}" />
      <circle cx="${(lx + 0.65).toFixed(1)}" cy="${(ly + 0.65).toFixed(1)}" r="0.4" fill="${CREAM_HI}" opacity="0.8" />
      <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="${eyeR.toFixed(2)}" fill="${INK}" />
      <circle cx="${(rx - 0.65).toFixed(1)}" cy="${(ry - 0.75).toFixed(1)}" r="0.8" fill="${CREAM_HI}" />
      <circle cx="${(rx + 0.65).toFixed(1)}" cy="${(ry + 0.65).toFixed(1)}" r="0.4" fill="${CREAM_HI}" opacity="0.8" />
    </g>
  `;
}

// ============================================================================
// SPECIES 1: pet_cat - MISO (CALICO CAT)
// ============================================================================

function renderCatArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.88' : '0.68';

  if (pose === 'nap') {
    return `
      <g class="hc-pet-species-art hc-pet-cat-nap">
        <!-- Grounding contact shadow -->
        <ellipse cx="42" cy="64.5" rx="27.5" ry="4.8" fill="${FLOOR_SHADOW}" />
        <!-- Bread-loaf napping body -->
        <g class="hc-pet-nap-body">
          <path d="M 15.5 58 C 14.5 42.5, 25 34.5, 41.5 34.5 C 57.5 34.5, 68 43, 67.2 57.5 C 66.8 62.6, 58.8 64, 41.5 64 C 23 64, 16 62.5, 15.5 58 Z"
            fill="#FFF6E6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Apricot saddle calico patch -->
          <path d="M 27.5 36.2 C 36 33.8, 45.5 35.8, 48.5 43.2 C 42 46.8, 31.5 46.5, 25.5 42.4 C 25.5 39.2, 26.2 37.2, 27.5 36.2 Z"
            fill="#F19D5C" />
          <!-- Cocoa hip calico patch -->
          <path d="M 16.4 51.5 C 17 44, 21.5 39.2, 27.2 38.6 C 28.4 44.5, 26.2 51.8, 21.2 54.6 C 18.2 54.4, 16.5 53.2, 16.4 51.5 Z"
            fill="#6D4837" />
          <!-- Soft warm underside shade & cream highlight -->
          <path d="M 21 61 Q 41 63.6 62 61" fill="none" stroke="#E8D5BA" stroke-width="2.6" stroke-linecap="round" />
          <path d="M 32 38.6 Q 38 37.4 43.5 38.8" fill="none" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.6" />
          <!-- Re-ink crisp outer loaf contour -->
          <path d="M 15.5 58 C 14.5 42.5, 25 34.5, 41.5 34.5 C 57.5 34.5, 68 43, 67.2 57.5 C 66.8 62.6, 58.8 64, 41.5 64 C 23 64, 16 62.5, 15.5 58 Z"
            fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Curled calico tail tucked cozily around left flank -->
          <path d="M 17 55.2 C 13.5 58.6, 17 63.6, 26.5 63.4 C 31.5 63.2, 34 61.2, 33.4 58.6 C 32.8 56.4, 28.4 56.6, 24.4 57.6"
            fill="#FFF6E6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 27.6 57.2 C 30.8 56.8, 33.4 57.6, 33.2 59.8 C 32.8 61.8, 30.2 63.0, 27.0 63.2 Z" fill="#F19D5C" />
          <path d="M 17 55.2 C 13.5 58.6, 17 63.6, 26.5 63.4 C 31.5 63.2, 34 61.2, 33.4 58.6 C 32.8 56.4, 28.4 56.6, 24.4 57.6"
            fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Tucked sleeping head resting right -->
          <g class="hc-pet-cat-nap-head">
            <!-- Relaxed cat ears -->
            <path d="M 41.5 39.2 L 38.2 30.8 C 39.8 29.8, 46.2 32.6, 48.8 36.2 Z"
              fill="#F19D5C" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
            <path d="M 41.4 37.6 L 40.2 33.4 L 44.8 35.6 Z" fill="#F4A2AC" />
            <path d="M 56.8 36.6 L 63.8 31.4 C 65.8 32.8, 65.4 39.4, 63.2 42.6 Z"
              fill="#6D4837" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
            <path d="M 59.4 37.8 L 62.8 34.4 L 62.6 39.4 Z" fill="#F4A2AC" />
            <!-- Round mochi sleeping head -->
            <ellipse cx="52.6" cy="46.8" rx="14.4" ry="11.8" fill="#FFF6E6" stroke="${INK}" stroke-width="2.45" />
            <!-- Forehead calico blotches -->
            <path d="M 40.5 42.2 C 42 36.8, 48.2 35.2, 51.8 37.8 C 49.4 41.4, 44.4 43.2, 40.5 42.2 Z" fill="#F19D5C" />
            <path d="M 57.2 36.8 C 61.8 37.4, 65.8 41.2, 66.2 46.2 C 62 45.2, 58.6 41.8, 57.2 36.8 Z" fill="#6D4837" />
            <ellipse cx="52.6" cy="46.8" rx="14.4" ry="11.8" fill="none" stroke="${INK}" stroke-width="2.45" />
            <!-- Tiny tucked front paws under chin -->
            <ellipse cx="47.2" cy="60.4" rx="4.4" ry="2.7" fill="#FFF6E6" stroke="${INK}" stroke-width="2.1" />
            <ellipse cx="57.6" cy="60.4" rx="4.4" ry="2.7" fill="#FFF6E6" stroke="${INK}" stroke-width="2.1" />
            <!-- Sleepy rosy cheeks, eyes, nose & smile -->
            <ellipse cx="44.2" cy="50.4" rx="2.9" ry="1.75" fill="#F8A1AF" opacity="0.72" />
            <ellipse cx="62.2" cy="50.4" rx="2.9" ry="1.75" fill="#F8A1AF" opacity="0.72" />
            ${renderStandardEyes(47.4, 47.4, 59.0, 47.4, 'sleepy')}
            <polygon points="52.0,49.4 54.8,49.4 53.4,51.2" fill="#F398A6" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round" />
            <path d="M 50.8 52.6 Q 52.1 53.8 53.4 52.3 Q 54.7 53.8 56.0 52.6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
            <!-- Delicate sleeping whiskers -->
            <path d="M 38.2 48.2 L 33.8 47.6 M 38.6 51.0 L 34.4 51.8" stroke="${INK}" stroke-width="1.45" stroke-linecap="round" />
            <path d="M 66.8 48.2 L 71.2 47.6 M 66.4 51.0 L 70.6 51.8" stroke="${INK}" stroke-width="1.45" stroke-linecap="round" />
          </g>
        </g>
      </g>
    `;
  }

  return `
    <g class="hc-pet-species-art hc-pet-cat-awake">
      <!-- Grounding floor shadow -->
      <ellipse cx="42" cy="64.2" rx="23.5" ry="4.8" fill="${FLOOR_SHADOW}" />
      <!-- Curved calico tail (sways gently) -->
      <g class="hc-pet-tail">
        <path d="M 24.5 53.2 C 13.5 51.8, 10.2 41.2, 13.6 31.8 C 15.2 27.6, 20.6 26.8, 21.6 30.8 C 22.4 33.8, 18.8 36.2, 18.8 41.2 C 18.8 45.4, 22.2 48.2, 26.2 48.6 Z"
          fill="#FFF6E6" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
        <path d="M 12.6 34.8 C 13.8 29.2, 19.6 27.2, 21.2 30.6 C 21.6 32.8, 19.2 35.6, 17.6 37.2 C 15.4 36.8, 13.4 36.0, 12.6 34.8 Z" fill="#F19D5C" />
        <path d="M 12.4 42.4 C 13.8 40.6, 16.4 40.4, 18.6 41.4 C 19.0 43.4, 19.6 45.0, 20.8 46.2 C 17.6 47.4, 14.2 46.0, 12.4 42.4 Z" fill="#6D4837" />
        <path d="M 24.5 53.2 C 13.5 51.8, 10.2 41.2, 13.6 31.8 C 15.2 27.6, 20.6 26.8, 21.6 30.8 C 22.4 33.8, 18.8 36.2, 18.8 41.2 C 18.8 45.4, 22.2 48.2, 26.2 48.6 Z"
          fill="none" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
      </g>
      <!-- Plump calico body -->
      <path d="M 22.5 56.5 C 19.8 46.2, 25.5 36.2, 40.2 36.2 C 53.2 36.2, 58.6 44.8, 57.6 56.6 C 57.2 61.8, 50.8 63.4, 40.2 63.4 C 28.4 63.4, 23.2 61.4, 22.5 56.5 Z"
        fill="#FFF6E6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Calico body patches (cocoa hip + apricot back) -->
      <path d="M 22.8 53.2 C 21.8 46.2, 25.8 40.5, 32.4 39.2 C 35.2 44.2, 33.8 51.2, 28.8 54.4 C 25.8 54.8, 23.6 54.2, 22.8 53.2 Z" fill="#6D4837" />
      <path d="M 33.8 37.2 C 39.8 36.0, 45.8 37.6, 48.2 43.2 C 42.6 45.4, 36.8 44.4, 33.8 37.2 Z" fill="#F19D5C" />
      <path d="M 26 60.6 Q 40 63.2 54 60.6" fill="none" stroke="#E9D6BB" stroke-width="2.4" stroke-linecap="round" />
      <path d="M 22.5 56.5 C 19.8 46.2, 25.5 36.2, 40.2 36.2 C 53.2 36.2, 58.6 44.8, 57.6 56.6 C 57.2 61.8, 50.8 63.4, 40.2 63.4 C 28.4 63.4, 23.2 61.4, 22.5 56.5 Z"
        fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Cozy tucked hind leg curve & front paws -->
      <path d="M 26.6 57.6 C 26.2 52.8, 32.6 52.2, 34.4 56.8" fill="none" stroke="${INK}" stroke-width="2.0" stroke-linecap="round" />
      <ellipse cx="43.2" cy="61.5" rx="4.2" ry="3.0" fill="#FFF6E6" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="53.6" cy="61.5" rx="4.2" ry="3.0" fill="#FFF6E6" stroke="${INK}" stroke-width="2.2" />
      <line x1="43.2" y1="61.8" x2="43.2" y2="63.6" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" />
      <line x1="53.6" y1="61.8" x2="53.6" y2="63.6" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" />
      <!-- Pointy plush cat ears -->
      <g class="hc-pet-ear-l">
        <path d="M 34.2 25.6 L 32.2 13.6 C 35.4 12.6, 41.8 15.8, 44.2 20.4 Z"
          fill="#F19D5C" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
        <path d="M 35.4 22.8 L 34.8 16.8 L 39.8 19.6 Z" fill="#F4A2AC" />
      </g>
      <g class="hc-pet-ear-r">
        <path d="M 53.2 20.2 L 60.8 13.2 C 63.6 15.2, 64.2 22.0, 62.0 26.6 Z"
          fill="#6D4837" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
        <path d="M 56.6 21.8 L 60.2 17.2 L 60.6 23.0 Z" fill="#F4A2AC" />
      </g>
      <!-- Big round mochi cat head -->
      <ellipse cx="48.5" cy="30.6" rx="17.2" ry="14.2" fill="#FFF6E6" stroke="${INK}" stroke-width="2.5" />
      <!-- Head calico patches -->
      <path d="M 33.4 25.6 C 35.6 18.8, 43.4 16.4, 48.2 19.6 C 45.2 24.4, 39.2 26.8, 33.4 25.6 Z" fill="#F19D5C" />
      <path d="M 55.2 18.4 C 60.8 19.8, 65.2 24.8, 65.2 31.2 C 60.4 30.2, 56.4 25.8, 55.2 18.4 Z" fill="#6D4837" />
      <path d="M 41.2 19.8 Q 47.4 18.2 52.8 19.8" fill="none" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.65" />
      <ellipse cx="48.5" cy="30.6" rx="17.2" ry="14.2" fill="none" stroke="${INK}" stroke-width="2.5" />
      <!-- Rosy cheeks -->
      <ellipse cx="38.2" cy="34.2" rx="3.3" ry="2.0" fill="#F8A1AF" opacity="${blushOpacity}" />
      <ellipse cx="60.4" cy="34.2" rx="3.3" ry="2.0" fill="#F8A1AF" opacity="${blushOpacity}" />
      <!-- Expressive eyes -->
      ${renderStandardEyes(42.6, 30.2, 56.6, 30.2, expr)}
      <!-- Tiny pink cat nose & sweet mouth -->
      <polygon points="48.6,32.2 51.8,32.2 50.2,34.4" fill="#F398A6" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round" />
      ${
        expr === 'happy' || expr === 'bliss'
          ? `<path d="M 46.8 35.4 Q 48.5 37.0 50.2 35.0 Q 51.9 37.0 53.6 35.4" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round" />
             <path d="M 48.8 36.2 Q 50.2 39.2 51.6 36.2 Z" fill="#F398A6" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" />`
          : `<path d="M 46.8 35.6 Q 48.5 37.2 50.2 35.2 Q 51.9 37.2 53.6 35.6" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round" />`
      }
      <!-- Fine hand-inked cat whiskers -->
      <path d="M 33.4 31.6 L 27.6 30.6 M 33.8 34.8 L 28.0 35.8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
      <path d="M 64.2 31.6 L 69.8 30.6 M 63.8 34.8 L 69.4 35.8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
    </g>
  `;
}

// ============================================================================
// SPECIES 2: pet_duck - PUDDING (CHUBBY DUCKLING)
// ============================================================================

function renderDuckArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.9' : '0.72';

  if (pose === 'nap') {
    return `
      <g class="hc-pet-species-art hc-pet-duck-nap">
        <!-- Grounding shadow -->
        <ellipse cx="42" cy="64.5" rx="26.5" ry="4.6" fill="${FLOOR_SHADOW}" />
        <g class="hc-pet-nap-body">
          <!-- Peeking tiny tangerine webbed toe under pancake feathers -->
          <path d="M 30 62.2 C 28 64.8, 32.5 66.0, 35.5 64.2 C 36.8 63.4, 35.6 61.6, 33.2 61.6 Z"
            fill="#F49342" stroke="${INK}" stroke-width="2.0" stroke-linejoin="round" />
          <!-- Pancake-nest buttercream body -->
          <path d="M 16.5 56.5 C 15.5 46.2, 25.5 39.8, 42 39.8 C 57.5 39.8, 67.8 46.5, 67.2 56.8 C 66.6 62.6, 56.8 64.2, 42 64.2 C 26.2 64.2, 17 62.4, 16.5 56.5 Z"
            fill="#FFE482" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Fluffy tail feathers poking left -->
          <path d="M 17.8 52.8 C 12.2 50.8, 12.6 46.8, 17.6 47.4 C 15.6 44.6, 19.6 43.2, 22.8 45.8"
            fill="#FFE482" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Warm golden underside shading -->
          <path d="M 22 61.2 Q 42 63.8 61 61.2" fill="none" stroke="#ECC04A" stroke-width="2.6" stroke-linecap="round" />
          <!-- Tucked cozy side wing blanket -->
          <path d="M 26.4 51.6 C 24.8 46.8, 34.4 45.8, 40.4 49.4 C 42.6 52.8, 38.2 57.6, 31.8 56.6 C 28.4 56.0, 27.0 54.0, 26.4 51.6 Z"
            fill="#F9D567" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <!-- Droopy curled head-tuft -->
          <path d="M 49.5 32.8 C 47.5 27.8, 52.6 25.4, 54.4 29.4 C 56.2 27.4, 59.4 29.6, 56.8 33.4"
            fill="#FFE482" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Sleepy round duckling head nestled low -->
          <ellipse cx="52.6" cy="43.8" rx="13.8" ry="11.6" fill="#FFE482" stroke="${INK}" stroke-width="2.45" />
          <path d="M 45.2 35.8 Q 51.6 34.0 57.4 36.2" fill="none" stroke="#FFF7CE" stroke-width="2.1" stroke-linecap="round" opacity="0.82" />
          <!-- Resting tangerine duck bill -->
          <path d="M 62.6 44.6 C 67.6 43.8, 70.6 46.2, 69.2 48.8 C 67.8 51.0, 62.4 50.8, 60.8 48.2 C 60.2 46.8, 61.2 45.0, 62.6 44.6 Z"
            fill="#F49342" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 62.4 47.6 Q 66.2 48.4 68.4 47.4" fill="none" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" />
          <!-- Sleepy eyes & rosy blush -->
          <ellipse cx="45.8" cy="46.4" rx="2.8" ry="1.7" fill="#F99B9A" opacity="0.72" />
          <ellipse cx="59.4" cy="46.6" rx="2.4" ry="1.5" fill="#F99B9A" opacity="0.68" />
          ${renderStandardEyes(49.2, 43.2, 57.6, 43.4, 'sleepy')}
        </g>
      </g>
    `;
  }

  return `
    <g class="hc-pet-species-art hc-pet-duck-awake">
      <!-- Grounding floor shadow -->
      <ellipse cx="42" cy="64.5" rx="20.5" ry="4.6" fill="${FLOOR_SHADOW}" />
      <!-- Cute stubby tangerine webbed feet -->
      <path d="M 34.8 58.6 L 34.4 62.6 M 29.8 63.4 C 31.4 61.4, 37.8 61.4, 39.2 63.6 C 37.2 65.2, 31.8 65.2, 29.8 63.4 Z"
        fill="#F49342" stroke="${INK}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 48.2 58.6 L 48.6 62.6 M 44.0 63.6 C 45.4 61.4, 51.8 61.4, 53.4 63.4 C 51.4 65.2, 46.0 65.2, 44.0 63.6 Z"
        fill="#F49342" stroke="${INK}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Iconic curly head-tuft feathers -->
      <g class="hc-pet-ear-l">
        <path d="M 39.2 22.8 C 36.2 16.4, 41.8 13.0, 44.2 17.8 C 46.2 14.4, 50.8 16.8, 47.6 22.4"
          fill="#FFE482" stroke="${INK}" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <!-- Plump pear-shaped buttercream body + head silhouette -->
      <path d="M 21.5 47.2 C 19.6 39.0, 24.4 23.2, 42.4 21.8 C 55.6 20.8, 61.8 29.4, 61.2 41.2 C 62.4 55.2, 54.4 62.2, 41.2 62.2 C 27.6 62.2, 21.2 56.2, 21.5 47.2 Z"
        fill="#FFE482" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Cheeky little upturned tail feathers on back-left -->
      <g class="hc-pet-tail">
        <path d="M 22.6 49.4 C 15.6 48.6, 14.8 43.4, 20.2 43.2 C 17.6 40.4, 21.0 37.8, 25.0 40.8"
          fill="#FFE482" stroke="${INK}" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <!-- Warm yolk belly shading & buttercream highlight -->
      <path d="M 26.5 57.6 Q 41.5 62.2 56.2 56.8" fill="none" stroke="#F0C44C" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
      <ellipse cx="37.2" cy="27.2" rx="6.2" ry="3.0" transform="rotate(-12 37.2 27.2)" fill="#FFF7CE" opacity="0.88" />
      <ellipse cx="47.8" cy="48.5" rx="7.2" ry="6.2" fill="#FFF2B5" opacity="0.58" />
      <!-- Flapping plump duckling wing -->
      <g class="hc-pet-wing">
        <path d="M 27.4 45.2 C 25.4 39.2, 34.4 37.4, 39.6 42.6 C 42.2 46.8, 38.4 53.6, 31.8 52.8 C 28.4 52.4, 28.0 48.8, 27.4 45.2 Z"
          fill="#FAD86A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M 30.8 48.6 Q 34.2 49.8 36.6 48.2" fill="none" stroke="#DFB13E" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <!-- Juicy tangerine duckling bill -->
      <path d="M 58.6 32.2 C 64.4 30.8, 69.2 33.4, 68.4 36.8 C 67.6 39.8, 61.6 40.6, 58.2 38.2 C 56.8 36.6, 57.0 33.0, 58.6 32.2 Z"
        fill="#F49342" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
      <ellipse cx="63.2" cy="33.8" rx="2.4" ry="1.0" transform="rotate(6 63.2 33.8)" fill="#FDC287" opacity="0.85" />
      <path d="M 59.6 36.4 Q 63.6 37.6 67.2 35.8" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
      <!-- Rosy cheeks & glossy eyes -->
      <ellipse cx="42.2" cy="36.2" rx="3.4" ry="2.05" fill="#F99B9A" opacity="${blushOpacity}" />
      <ellipse cx="57.4" cy="37.4" rx="2.4" ry="1.5" fill="#F99B9A" opacity="${blushOpacity}" />
      ${renderStandardEyes(46.2, 31.8, 55.8, 32.0, expr, { eyeR: 2.2 })}
    </g>
  `;
}

// ============================================================================
// SPECIES 3: pet_corgi - BRIOCHE (CORGI PUP)
// ============================================================================

function renderCorgiArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.88' : '0.68';

  if (pose === 'nap') {
    // Iconic frog-leg corgi sploot nap!
    return `
      <g class="hc-pet-species-art hc-pet-corgi-nap">
        <!-- Wide sploot shadow -->
        <ellipse cx="42" cy="64.5" rx="31" ry="4.6" fill="${FLOOR_SHADOW}" />
        <g class="hc-pet-nap-body">
          <!-- Back-upper sploot frog leg -->
          <path d="M 21 53.6 C 14.5 52.8, 9.2 54.4, 9.6 57.8 C 10.0 60.4, 15.8 60.2, 22.4 58.2 Z"
            fill="#FFF8EC" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <ellipse cx="12.6" cy="56.8" rx="1.6" ry="1.2" fill="#F4A2AC" />
          <!-- Back-lower sploot frog leg -->
          <path d="M 23.4 57.8 C 16.4 57.8, 11.4 59.8, 12.2 62.6 C 13.0 64.8, 19.2 64.2, 25.4 61.4 Z"
            fill="#FFF8EC" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <ellipse cx="15.2" cy="61.6" rx="1.6" ry="1.1" fill="#F4A2AC" />
          <!-- Stretched golden brioche loaf torso -->
          <path d="M 19.5 56.6 C 18.8 45.8, 28.4 41.6, 43.2 41.6 C 55.6 41.6, 63.2 46.8, 63.4 56.8 C 63.4 61.8, 55.8 63.4, 41.4 63.4 C 25.8 63.4, 19.8 61.6, 19.5 56.6 Z"
            fill="#E9A054" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Cream underbelly stripe & warm toasted highlight -->
          <path d="M 24 60.4 Q 42 63.0 58 60.6" fill="none" stroke="#FFF8EC" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 30 44.6 Q 38 43.2 46 44.6" fill="none" stroke="#F8C688" stroke-width="2.2" stroke-linecap="round" opacity="0.72" />
          <path d="M 19.5 56.6 C 18.8 45.8, 28.4 41.6, 43.2 41.6 C 55.6 41.6, 63.2 46.8, 63.4 56.8 C 63.4 61.8, 55.8 63.4, 41.4 63.4 C 25.8 63.4, 19.8 61.6, 19.5 56.6 Z"
            fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Fluffy cream bobtail nub on rump -->
          <circle cx="21.4" cy="48.2" r="4.0" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" />
          <!-- Outstretched cream front paws under chin -->
          <ellipse cx="60.4" cy="61.2" rx="5.0" ry="2.8" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" />
          <ellipse cx="66.6" cy="59.8" rx="4.4" ry="2.6" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" />
          <!-- Relaxed radar ears flopped softly sideways -->
          <path d="M 43.2 40.4 L 35.4 30.8 C 38.2 28.4, 46.8 31.2, 49.4 36.8 Z"
            fill="#E9A054" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
          <path d="M 42.4 38.4 L 38.6 33.4 L 45.2 35.6 Z" fill="#F5B2AE" />
          <path d="M 57.6 36.8 L 67.2 31.0 C 70.0 33.4, 67.4 41.0, 63.2 43.6 Z"
            fill="#E9A054" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
          <path d="M 60.0 38.4 L 64.8 34.4 L 63.4 40.4 Z" fill="#F5B2AE" />
          <!-- Sleepy resting corgi head -->
          <ellipse cx="53.6" cy="46.4" rx="14.4" ry="11.4" fill="#E9A054" stroke="${INK}" stroke-width="2.45" />
          <!-- Cream muzzle mask & forehead blaze -->
          <path d="M 43.2 50.8 C 44.2 46.0, 50.6 46.4, 52.8 43.2 C 53.8 39.2, 56.0 39.2, 56.8 43.2 C 59.0 46.4, 65.2 46.0, 66.2 50.8 C 65.0 55.8, 59.8 57.4, 54.4 57.4 C 48.6 57.4, 44.2 55.6, 43.2 50.8 Z"
            fill="#FFF8EC" />
          <ellipse cx="53.6" cy="46.4" rx="14.4" ry="11.4" fill="none" stroke="${INK}" stroke-width="2.45" />
          <!-- Sleepy eyes, blush & tiny snooze smile -->
          <ellipse cx="46.2" cy="50.4" rx="2.8" ry="1.65" fill="#F79DA8" opacity="0.72" />
          <ellipse cx="63.0" cy="50.4" rx="2.6" ry="1.6" fill="#F79DA8" opacity="0.72" />
          ${renderStandardEyes(48.8, 46.8, 59.8, 46.8, 'sleepy')}
          <ellipse cx="56.2" cy="49.8" rx="2.3" ry="1.65" fill="${INK}" />
          <circle cx="55.6" cy="49.3" r="0.6" fill="${CREAM_HI}" />
          <path d="M 53.6 52.8 Q 55.2 54.2 56.8 52.6 Q 58.2 54.0 59.4 52.6" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linecap="round" />
        </g>
      </g>
    `;
  }

  return `
    <g class="hc-pet-species-art hc-pet-corgi-awake">
      <!-- Grounding floor shadow -->
      <ellipse cx="41" cy="64.5" rx="24.5" ry="4.8" fill="${FLOOR_SHADOW}" />
      <!-- Fluffy peach-rump bobtail nub (wiggles when walking!) -->
      <g class="hc-pet-tail">
        <path d="M 19.6 46.8 C 14.0 46.2, 13.6 40.6, 18.6 39.8 C 21.8 39.2, 23.4 42.6, 22.0 45.8 Z"
          fill="#FFF8EC" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
      </g>
      <!-- Four stubby cream drumstick corgi legs -->
      <rect x="22.4" y="54.2" width="6.2" height="9.2" rx="3.1" fill="#FFF8EC" stroke="${INK}" stroke-width="2.3" />
      <rect x="30.2" y="55.4" width="6.0" height="8.4" rx="3.0" fill="#F4E7D4" stroke="${INK}" stroke-width="2.2" />
      <rect x="43.8" y="55.4" width="6.0" height="8.4" rx="3.0" fill="#F4E7D4" stroke="${INK}" stroke-width="2.2" />
      <rect x="50.6" y="54.2" width="6.4" height="9.2" rx="3.2" fill="#FFF8EC" stroke="${INK}" stroke-width="2.3" />
      <!-- Golden brioche loaf body -->
      <path d="M 18.8 50.6 C 18.2 39.4, 26.2 35.4, 40.6 35.4 C 53.0 35.4, 59.4 41.2, 58.6 51.4 C 58.0 57.8, 51.6 59.4, 38.8 59.4 C 24.4 59.4, 19.2 56.8, 18.8 50.6 Z"
        fill="#E9A054" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Creamy belly & plush scalloped corgi chest bib -->
      <path d="M 23.2 55.6 C 28.4 58.8, 42.8 59.2, 48.2 55.8 L 48.2 52.8 C 41.2 54.4, 29.2 54.4, 23.2 52.8 Z" fill="#FFF8EC" />
      <path d="M 43.2 44.2 C 45.2 41.8, 55.6 41.8, 58.4 46.8 C 59.6 51.4, 56.2 56.4, 51.6 56.6 C 49.4 57.6, 46.4 56.4, 45.4 54.4 C 42.8 53.2, 41.6 48.2, 43.2 44.2 Z"
        fill="#FFF8EC" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
      <path d="M 27.6 38.6 Q 35.2 37.2 42.2 38.6" fill="none" stroke="#F7C588" stroke-width="2.2" stroke-linecap="round" opacity="0.72" />
      <!-- Re-ink torso back line cleanly -->
      <path d="M 18.8 50.6 C 18.2 39.4, 26.2 35.4, 40.6 35.4 C 46.8 35.4, 52.2 36.8, 55.4 39.8"
        fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
      <!-- Big iconic corgi radar ears -->
      <g class="hc-pet-ear-l">
        <path d="M 38.2 25.4 L 33.6 10.6 C 37.8 9.0, 45.4 13.4, 47.4 20.6 Z"
          fill="#E9A054" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 39.2 22.8 L 36.8 14.4 L 43.4 18.8 Z" fill="#F5B2AE" />
      </g>
      <g class="hc-pet-ear-r">
        <path d="M 55.4 20.6 L 63.2 10.6 C 67.2 12.6, 67.0 20.8, 63.6 26.4 Z"
          fill="#E9A054" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 58.2 22.0 L 62.6 14.8 L 62.4 22.8 Z" fill="#F5B2AE" />
      </g>
      <!-- Plump corgi head -->
      <ellipse cx="51.2" cy="31.2" rx="16.4" ry="13.6" fill="#E9A054" stroke="${INK}" stroke-width="2.5" />
      <!-- Cream forehead blaze & fluffy cheeks/muzzle -->
      <path d="M 38.2 35.6 C 39.6 30.2, 47.2 30.8, 50.2 26.4 C 51.0 20.4, 54.4 20.4, 55.0 26.4 C 57.6 30.8, 65.4 30.2, 66.8 35.6 C 65.4 42.2, 59.0 44.4, 52.4 44.4 C 45.4 44.4, 39.4 42.2, 38.2 35.6 Z"
        fill="#FFF8EC" />
      <ellipse cx="51.2" cy="31.2" rx="16.4" ry="13.6" fill="none" stroke="${INK}" stroke-width="2.5" />
      <!-- Rosy cheeks, bright eyes & corgi button nose + happy smile -->
      <ellipse cx="42.2" cy="35.6" rx="3.1" ry="1.9" fill="#F79DA8" opacity="${blushOpacity}" />
      <ellipse cx="62.6" cy="35.6" rx="2.9" ry="1.8" fill="#F79DA8" opacity="${blushOpacity}" />
      ${renderStandardEyes(46.2, 30.4, 58.8, 30.4, expr, { eyeR: 2.2 })}
      <ellipse cx="54.2" cy="34.2" rx="2.5" ry="1.85" fill="${INK}" />
      <circle cx="53.4" cy="33.5" r="0.65" fill="${CREAM_HI}" />
      ${
        expr === 'nom'
          ? `<path d="M 51.0 37.4 Q 54.2 39.6 57.4 37.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />`
          : `<path d="M 50.4 36.8 Q 52.3 38.4 54.2 36.6 Q 56.1 38.4 58.0 36.8" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round" />
             <path d="M 52.2 37.6 C 52.2 41.2, 56.2 41.2, 56.2 37.6 Z" fill="#F596A6" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round" />`
      }
    </g>
  `;
}

// ============================================================================
// SPECIES 4: pet_bunny - MOCHI (LOP BUNNY)
// ============================================================================

function renderBunnyArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.9' : '0.72';

  if (pose === 'nap') {
    // Cotton-puff marshmallow lop nap!
    return `
      <g class="hc-pet-species-art hc-pet-bunny-nap">
        <!-- Soft grounding oval -->
        <ellipse cx="42" cy="64.5" rx="26.5" ry="4.6" fill="${FLOOR_SHADOW}" />
        <g class="hc-pet-nap-body">
          <!-- Fluffy cotton-puff tail bob on left -->
          <path d="M 20.2 58.4 C 14.4 58.8, 13.0 52.6, 17.6 50.6 C 17.6 47.4, 22.8 47.4, 24.0 51.4 Z"
            fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
          <!-- Round marshmallow cotton-puff body -->
          <path d="M 19.6 56.4 C 18.8 40.6, 29.4 33.4, 44.2 33.4 C 58.8 33.4, 67.0 42.4, 66.2 56.2 C 65.8 62.4, 56.8 64.0, 43.2 64.0 C 27.6 64.0, 20.2 62.2, 19.6 56.4 Z"
            fill="#FBF4E9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 25 60.8 Q 43 63.6 61 60.8" fill="none" stroke="#E7D7C1" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="38.2" cy="39.6" rx="7.6" ry="3.2" transform="rotate(-8 38.2 39.6)" fill="${CREAM_HI}" opacity="0.82" />
          <!-- Back-right latte-tipped lop ear draped softly on floorboards -->
          <path d="M 59.6 41.2 C 66.6 42.8, 70.6 51.2, 68.8 58.8 C 67.6 62.6, 62.2 62.8, 60.8 58.4 C 59.4 53.8, 59.4 47.4, 59.6 41.2 Z"
            fill="#FBF4E9" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
          <path d="M 61.2 53.4 C 64.4 52.6, 67.6 53.6, 68.8 55.6 C 68.6 60.6, 64.2 62.6, 61.2 59.2 Z" fill="#C89B74" />
          <path d="M 59.6 41.2 C 66.6 42.8, 70.6 51.2, 68.8 58.8 C 67.6 62.6, 62.2 62.8, 60.8 58.4 C 59.4 53.8, 59.4 47.4, 59.6 41.2 Z"
            fill="none" stroke="${INK}" stroke-width="2.35" stroke-linejoin="round" />
          <!-- Front-left long latte-tipped lop ear pooled cozily on floor -->
          <path d="M 35.8 41.6 C 28.2 44.2, 23.6 52.8, 25.4 59.8 C 26.8 63.6, 32.8 63.6, 34.8 58.8 C 36.8 53.6, 37.6 47.6, 35.8 41.6 Z"
            fill="#FBF4E9" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 25.6 54.6 C 28.4 53.4, 32.4 53.8, 35.2 55.8 C 34.4 61.6, 28.6 63.6, 25.6 60.0 Z" fill="#C89B74" />
          <path d="M 35.8 41.6 C 28.2 44.2, 23.6 52.8, 25.4 59.8 C 26.8 63.6, 32.8 63.6, 34.8 58.8 C 36.8 53.6, 37.6 47.6, 35.8 41.6 Z"
            fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Tiny marshmallow paws peeking beneath chin -->
          <ellipse cx="44.2" cy="61.4" rx="3.8" ry="2.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.0" />
          <ellipse cx="54.2" cy="61.4" rx="3.8" ry="2.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.0" />
          <!-- Peaceful sleeping bunny face -->
          <ellipse cx="41.4" cy="52.4" rx="3.0" ry="1.75" fill="#F8A1AF" opacity="0.72" />
          <ellipse cx="58.6" cy="52.4" rx="3.0" ry="1.75" fill="#F8A1AF" opacity="0.72" />
          ${renderStandardEyes(45.0, 48.6, 55.6, 48.6, 'sleepy')}
          <path d="M 49.0 51.0 L 50.6 52.4 L 52.2 51.0" fill="none" stroke="#EA8D9C" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 50.6 52.4 L 50.6 54.4 M 48.6 54.4 Q 50.6 56.0 52.6 54.4" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linecap="round" />
        </g>
      </g>
    `;
  }

  return `
    <g class="hc-pet-species-art hc-pet-bunny-awake">
      <!-- Grounding floor shadow -->
      <ellipse cx="42" cy="64.5" rx="22" ry="4.6" fill="${FLOOR_SHADOW}" />
      <!-- Scalloped cotton-puff bunny tail -->
      <g class="hc-pet-tail">
        <path d="M 22.8 56.6 C 16.6 57.2, 14.8 51.0, 19.2 48.8 C 19.6 45.2, 25.0 45.6, 26.2 49.6 Z"
          fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
      </g>
      <!-- Back-right long latte-tipped lop ear -->
      <g class="hc-pet-ear hc-pet-ear-r">
        <path d="M 59.6 25.2 C 66.8 27.6, 70.2 38.6, 68.4 47.4 C 67.2 51.6, 61.6 51.4, 60.4 46.6 C 59.2 41.4, 58.6 32.8, 59.6 25.2 Z"
          fill="#FBF4E9" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M 60.6 40.8 C 63.6 39.8, 66.8 40.8, 68.8 43.2 C 68.4 49.0, 64.0 51.6, 60.8 47.8 Z" fill="#C89B74" />
        <path d="M 59.6 25.2 C 66.8 27.6, 70.2 38.6, 68.4 47.4 C 67.2 51.6, 61.6 51.4, 60.4 46.6 C 59.2 41.4, 58.6 32.8, 59.6 25.2 Z"
          fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
      </g>
      <!-- Round oat marshmallow bunny body -->
      <path d="M 23.2 54.6 C 21.4 42.6, 28.4 35.6, 41.2 35.6 C 53.8 35.6, 59.2 44.2, 58.4 55.2 C 57.8 61.8, 50.8 63.4, 40.6 63.4 C 28.8 63.4, 23.8 61.0, 23.2 54.6 Z"
        fill="#FBF4E9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 27.5 60.4 Q 40.6 63.2 54.2 60.4" fill="none" stroke="#E7D7C1" stroke-width="2.6" stroke-linecap="round" />
      <!-- Plump bunny haunch arc & neat marshmallow front paws -->
      <path d="M 27.4 56.6 C 27.2 51.2, 34.4 50.8, 36.2 56.2" fill="none" stroke="${INK}" stroke-width="1.95" stroke-linecap="round" />
      <ellipse cx="45.6" cy="61.6" rx="4.1" ry="2.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="54.8" cy="61.6" rx="4.1" ry="2.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.2" />
      <!-- Plush round marshmallow bunny head -->
      <ellipse cx="48.2" cy="31.2" rx="16.2" ry="13.8" fill="#FBF4E9" stroke="${INK}" stroke-width="2.5" />
      <ellipse cx="45.8" cy="22.4" rx="5.6" ry="2.4" fill="${CREAM_HI}" opacity="0.86" />
      <!-- Front-left long velvety latte-tipped lop ear -->
      <g class="hc-pet-ear hc-pet-ear-l">
        <path d="M 36.6 24.4 C 28.4 26.8, 24.2 38.2, 26.0 47.8 C 27.4 52.6, 33.4 52.4, 35.6 47.0 C 37.8 41.2, 38.6 31.8, 36.6 24.4 Z"
          fill="#FBF4E9" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
        <path d="M 26.0 41.2 C 29.0 40.0, 33.2 40.6, 36.0 43.2 C 34.8 49.8, 29.2 52.4, 26.2 48.4 Z" fill="#C89B74" />
        <path d="M 31.8 29.8 C 29.8 33.4, 28.8 37.4, 29.2 40.2" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
        <path d="M 36.6 24.4 C 28.4 26.8, 24.2 38.2, 26.0 47.8 C 27.4 52.6, 33.4 52.4, 35.6 47.0 C 37.8 41.2, 38.6 31.8, 36.6 24.4 Z"
          fill="none" stroke="${INK}" stroke-width="2.45" stroke-linejoin="round" />
      </g>
      <!-- Rosy marshmallow cheeks, bright eyes & tiny pink Y bunny nose -->
      <ellipse cx="40.4" cy="35.6" rx="3.3" ry="2.0" fill="#F8A1AF" opacity="${blushOpacity}" />
      <ellipse cx="60.4" cy="35.6" rx="3.0" ry="1.9" fill="#F8A1AF" opacity="${blushOpacity}" />
      ${renderStandardEyes(44.8, 30.8, 56.8, 30.8, expr, { eyeR: 2.25 })}
      <path d="M 49.8 33.4 L 51.6 35.0 L 53.4 33.4" fill="none" stroke="#EE8E9E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 51.6 35.0 L 51.6 37.2 M 49.2 37.4 Q 51.6 39.2 54.0 37.4" fill="none" stroke="${INK}" stroke-width="1.65" stroke-linecap="round" />
    </g>
  `;
}

// ============================================================================
// SPECIES 5: pet_capy - YUZU (CAPYBARA)
// ============================================================================

function renderCapyArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.88' : '0.68';

  if (pose === 'nap') {
    // Ultimate unbothered caramel river-boulder nap!
    return `
      <g class="hc-pet-species-art hc-pet-capy-nap">
        <!-- Wide boulder shadow -->
        <ellipse cx="42" cy="64.5" rx="29.5" ry="4.8" fill="${FLOOR_SHADOW}" />
        <g class="hc-pet-nap-body">
          <!-- Tiny relaxed capybara ears on crown -->
          <ellipse cx="44.8" cy="34.2" rx="3.6" ry="2.7" transform="rotate(-14 44.8 34.2)" fill="#8B5E41" stroke="${INK}" stroke-width="2.15" />
          <ellipse cx="55.6" cy="34.4" rx="3.4" ry="2.6" transform="rotate(14 55.6 34.4)" fill="#8B5E41" stroke="${INK}" stroke-width="2.15" />
          <!-- Melted caramel boulder loaf -->
          <path d="M 13.5 56.4 C 12.6 40.4, 23.4 33.2, 42.4 33.2 C 57.6 33.2, 69.8 39.4, 70.6 53.4 C 71.0 60.8, 63.4 63.6, 42.2 63.6 C 20.2 63.6, 13.8 61.6, 13.5 56.4 Z"
            fill="#B88358" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Sunlit caramel crown sheen & toasted belly shade -->
          <path d="M 24.5 38.4 Q 36.5 35.6 47.5 37.6" fill="none" stroke="#D3A479" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
          <path d="M 19 60.4 Q 42 63.4 64 60.2" fill="none" stroke="#966540" stroke-width="3.0" stroke-linecap="round" />
          <!-- Flat serene toasted-cocoa snout patch -->
          <path d="M 59.4 44.4 C 64.4 43.2, 69.8 46.2, 70.4 52.8 C 70.6 58.6, 66.2 61.4, 60.2 60.8 C 56.6 59.6, 56.0 46.8, 59.4 44.4 Z"
            fill="#83583D" />
          <!-- Re-ink boulder silhouette crisply -->
          <path d="M 13.5 56.4 C 12.6 40.4, 23.4 33.2, 42.4 33.2 C 57.6 33.2, 69.8 39.4, 70.6 53.4 C 71.0 60.8, 63.4 63.6, 42.2 63.6 C 20.2 63.6, 13.8 61.6, 13.5 56.4 Z"
            fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Subtle hand-inked fur tufts -->
          <path d="M 28.2 46.4 L 31.4 46.8 M 34.6 51.8 L 38.2 52.2" stroke="#8F5F3D" stroke-width="1.5" stroke-linecap="round" />
          <!-- Zen sleeping curves, blush, flat snout nostrils & calm smile -->
          <ellipse cx="47.2" cy="51.2" rx="3.1" ry="1.8" fill="#F2948E" opacity="0.68" />
          ${renderStandardEyes(49.2, 46.2, 60.4, 46.6, 'sleepy')}
          <circle cx="64.8" cy="50.6" r="1.0" fill="${INK}" />
          <circle cx="68.0" cy="50.8" r="1.0" fill="${INK}" />
          <path d="M 62.8 54.4 Q 65.4 55.8 67.8 54.2" fill="none" stroke="${INK}" stroke-width="1.65" stroke-linecap="round" />
        </g>
      </g>
    `;
  }

  return `
    <g class="hc-pet-species-art hc-pet-capy-awake">
      <!-- Grounding floor shadow -->
      <ellipse cx="42" cy="64.5" rx="26.5" ry="4.8" fill="${FLOOR_SHADOW}" />
      <!-- Sturdy short toasted-caramel capybara feet -->
      <rect x="21.8" y="54.6" width="6.8" height="9.0" rx="3.2" fill="#8B5E41" stroke="${INK}" stroke-width="2.3" />
      <rect x="30.6" y="55.6" width="6.4" height="8.2" rx="3.0" fill="#7C5238" stroke="${INK}" stroke-width="2.2" />
      <rect x="46.6" y="55.6" width="6.4" height="8.2" rx="3.0" fill="#7C5238" stroke="${INK}" stroke-width="2.2" />
      <rect x="53.8" y="54.6" width="6.8" height="9.0" rx="3.2" fill="#8B5E41" stroke="${INK}" stroke-width="2.3" />
      <!-- Tiny rounded capybara ears perched high-back -->
      <g class="hc-pet-ear-l">
        <ellipse cx="44.2" cy="25.8" rx="3.8" ry="3.2" transform="rotate(-16 44.2 25.8)" fill="#8B5E41" stroke="${INK}" stroke-width="2.25" />
        <ellipse cx="44.4" cy="26.2" rx="1.6" ry="1.3" fill="#B88358" />
      </g>
      <g class="hc-pet-ear-r">
        <ellipse cx="55.4" cy="25.6" rx="3.6" ry="3.0" transform="rotate(14 55.4 25.6)" fill="#8B5E41" stroke="${INK}" stroke-width="2.25" />
      </g>
      <!-- Iconic chunky caramel-boulder loaf & flat serene snout -->
      <path d="M 15.2 50.6 C 14.4 35.2, 24.4 26.8, 42.4 26.6 C 53.6 26.4, 65.4 28.6, 69.4 35.8 C 72.0 40.6, 70.6 49.4, 65.2 54.4 C 60.8 58.4, 53.2 59.8, 41.2 59.8 C 23.4 59.8, 15.6 57.4, 15.2 50.6 Z"
        fill="#B88358" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Sunlit back sheen & cozy toasted belly shading -->
      <path d="M 24.2 31.8 Q 35.2 29.2 46.2 30.8" fill="none" stroke="#D3A479" stroke-width="2.8" stroke-linecap="round" opacity="0.72" />
      <path d="M 21.0 56.6 Q 41.2 59.4 59.8 55.6" fill="none" stroke="#966540" stroke-width="2.8" stroke-linecap="round" />
      <!-- Iconic flat boxy-round cocoa snout muzzle -->
      <path d="M 60.2 33.6 C 65.2 33.0, 70.2 35.6, 70.6 42.2 C 70.8 48.0, 66.8 52.6, 61.2 52.2 C 57.4 50.8, 56.6 37.2, 60.2 33.6 Z"
        fill="#83583D" />
      <!-- Re-ink outer caramel boulder silhouette cleanly -->
      <path d="M 15.2 50.6 C 14.4 35.2, 24.4 26.8, 42.4 26.6 C 53.6 26.4, 65.4 28.6, 69.4 35.8 C 72.0 40.6, 70.6 49.4, 65.2 54.4 C 60.8 58.4, 53.2 59.8, 41.2 59.8 C 23.4 59.8, 15.6 57.4, 15.2 50.6 Z"
        fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Subtle fur tuft marks on boulder flank -->
      <path d="M 26.8 41.8 L 30.4 42.2 M 32.8 47.4 L 36.6 47.8" stroke="#8F5F3D" stroke-width="1.55" stroke-linecap="round" />
      <!-- Rosy cheek blush & iconic zen half-moon eyes -->
      <ellipse cx="47.2" cy="41.4" rx="3.3" ry="1.95" fill="#F2948E" opacity="${blushOpacity}" />
      ${renderStandardEyes(50.2, 36.2, 61.2, 36.2, expr, { zenNormal: true, eyeR: 2.0 })}
      <!-- Flat serene snout nostrils & calm capybara smile -->
      <circle cx="65.2" cy="40.4" r="1.05" fill="${INK}" />
      <circle cx="68.4" cy="40.6" r="1.05" fill="${INK}" />
      <path d="M 63.2 44.4 Q 65.6 46.2 68.0 44.2" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round" />
    </g>
  `;
}

function renderShibaArt(pose, expr) {
  const blushOpacity = expr === 'blush' || expr === 'bliss' || expr === 'happy' ? 0.85 : 0.45;
  if (pose === 'nap') {
    return `
      <g class="hc-pet-nap-body">
        <ellipse cx="42" cy="64.5" rx="28" ry="4.7" fill="${FLOOR_SHADOW}" />
        <ellipse cx="42" cy="49" rx="25" ry="13.5" fill="#E8A866" stroke="${INK}" stroke-width="2.4" />
        <path d="M 32 55 Q 44 59 58 52" fill="none" stroke="#FFF4E0" stroke-width="4.6" stroke-linecap="round" />
        <path d="M 20 41 L 24 30 L 32 37 Z" fill="#E8A866" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <path d="M 54 37 L 60 28 L 63 39 Z" fill="#E8A866" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <circle cx="48" cy="46" r="2.2" fill="#FFF4E0" />
        ${renderStandardEyes(44, 47, 55, 47, 'sleepy', { eyeR: 1.9 })}
      </g>
    `;
  }
  return `
    <g class="hc-pet-shiba-body">
      <ellipse cx="42" cy="64.5" rx="24" ry="4.6" fill="${FLOOR_SHADOW}" />
      <g class="hc-pet-tail">
        <path d="M 20 44 C 11 38, 11 24, 22 27 C 27 29, 25 38, 21 40" fill="#E8A866" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
      </g>
      <path d="M 22 50 C 21 36, 30 28, 44 28 C 58 28, 66 36, 65 50 C 64 58, 54 61, 43 61 C 30 61, 22 58, 22 50 Z" fill="#E8A866" stroke="${INK}" stroke-width="2.4" />
      <ellipse cx="32" cy="61.2" rx="5.2" ry="3.4" fill="#FFF5E2" stroke="${INK}" stroke-width="2" />
      <ellipse cx="53" cy="61.2" rx="5.2" ry="3.4" fill="#FFF5E2" stroke="${INK}" stroke-width="2" />
      <path d="M 38 42 C 42 36, 58 36, 62 45 C 62 54, 52 58, 42 56 Z" fill="#FFF5E2" />
      <path d="M 33 32 L 36 18 L 44 29 Z" fill="#E8A866" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M 52 29 L 60 18 L 62 32 Z" fill="#E8A866" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
      <circle cx="43" cy="36" r="1.9" fill="#FFF5E2" />
      <circle cx="55" cy="36" r="1.9" fill="#FFF5E2" />
      <ellipse cx="41" cy="46" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}" />
      <ellipse cx="59" cy="46" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}" />
      ${renderStandardEyes(43, 41.5, 56, 41.5, expr, { eyeR: 2.1 })}
      <ellipse cx="50" cy="46" rx="2.4" ry="1.7" fill="${INK}" />
      <path d="M 46 49.5 Q 50 53 54 49.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
    </g>
  `;
}

function renderRedPandaArt(pose, expr) {
  const blushOpacity = expr === 'blush' || expr === 'bliss' || expr === 'happy' ? 0.85 : 0.45;
  if (pose === 'nap') {
    return `
      <g class="hc-pet-nap-body">
        <ellipse cx="42" cy="64.5" rx="29" ry="4.7" fill="${FLOOR_SHADOW}" />
        <path d="M 10 50 C 8 37, 20 35, 30 43 C 26 53, 16 57, 10 50 Z" fill="#C96444" stroke="${INK}" stroke-width="2.2" />
        <ellipse cx="45" cy="49" rx="23" ry="13.5" fill="#D46D48" stroke="${INK}" stroke-width="2.4" />
        <circle cx="34" cy="37" r="5.2" fill="#FFF4E4" stroke="${INK}" stroke-width="2" />
        <circle cx="56" cy="37" r="5.2" fill="#FFF4E4" stroke="${INK}" stroke-width="2" />
        <ellipse cx="51" cy="49" rx="11" ry="7.8" fill="#FFF4E4" />
        ${renderStandardEyes(46, 47, 56, 47, 'sleepy', { eyeR: 1.9 })}
      </g>
    `;
  }
  return `
    <g class="hc-pet-redpanda-body">
      <ellipse cx="42" cy="64.5" rx="26" ry="4.6" fill="${FLOOR_SHADOW}" />
      <g class="hc-pet-tail">
        <path d="M 24 48 C 8 44, 6 28, 18 28 C 28 28, 28 42, 24 48 Z" fill="#D46D48" stroke="${INK}" stroke-width="2.3" />
        <path d="M 12 36 L 23 36 M 12 42 L 24 42" stroke="#FFF4E4" stroke-width="3.2" stroke-linecap="round" />
      </g>
      <path d="M 23 50 C 22 36, 31 28, 45 28 C 58 28, 66 36, 65 50 C 64 58, 54 61, 44 61 C 31 61, 23 58, 23 50 Z" fill="#D46D48" stroke="${INK}" stroke-width="2.4" />
      <ellipse cx="33" cy="61.2" rx="5.2" ry="3.4" fill="#4A352A" stroke="${INK}" stroke-width="1.9" />
      <ellipse cx="54" cy="61.2" rx="5.2" ry="3.4" fill="#4A352A" stroke="${INK}" stroke-width="1.9" />
      <circle cx="35" cy="27" r="6" fill="#FFF4E4" stroke="${INK}" stroke-width="2.1" />
      <circle cx="58" cy="27" r="6" fill="#FFF4E4" stroke="${INK}" stroke-width="2.1" />
      <path d="M 37 44 C 41 37, 58 37, 62 45 C 61 55, 51 58, 42 56 Z" fill="#FFF4E4" />
      <ellipse cx="42" cy="46.5" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}" />
      <ellipse cx="59" cy="46.5" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}" />
      ${renderStandardEyes(44, 41.5, 56, 41.5, expr, { eyeR: 2.1 })}
      <ellipse cx="50" cy="46" rx="2.3" ry="1.7" fill="${INK}" />
      <path d="M 46.5 49 Q 50 52 53.5 49" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
    </g>
  `;
}

function renderOtterArt(pose, expr) {
  const blushOpacity = expr === 'blush' || expr === 'bliss' || expr === 'happy' ? 0.85 : 0.45;
  if (pose === 'nap') {
    return `
      <g class="hc-pet-nap-body">
        <ellipse cx="42" cy="64.5" rx="28" ry="4.7" fill="${FLOOR_SHADOW}" />
        <ellipse cx="14" cy="52" rx="9" ry="4.2" transform="rotate(-12 14 52)" fill="#8B6C58" stroke="${INK}" stroke-width="2.1" />
        <ellipse cx="42" cy="50" rx="25" ry="12.5" fill="#9E7E68" stroke="${INK}" stroke-width="2.4" />
        <circle cx="34" cy="39" r="4.1" fill="#8B6C58" stroke="${INK}" stroke-width="1.9" />
        <circle cx="53" cy="39" r="4.1" fill="#8B6C58" stroke="${INK}" stroke-width="1.9" />
        <ellipse cx="46" cy="51" rx="14" ry="7.5" fill="#F3E4D2" />
        <circle cx="46" cy="54.5" r="4.4" fill="#F8C8D4" stroke="${INK}" stroke-width="1.4" />
        ${renderStandardEyes(42, 47, 52, 47, 'sleepy', { eyeR: 1.85 })}
      </g>
    `;
  }
  return `
    <g class="hc-pet-otter-body">
      <ellipse cx="42" cy="64.5" rx="24" ry="4.6" fill="${FLOOR_SHADOW}" />
      <g class="hc-pet-tail">
        <ellipse cx="14" cy="51" rx="9" ry="4.5" transform="rotate(-14 14 51)" fill="#8B6C58" stroke="${INK}" stroke-width="2.2" />
      </g>
      <path d="M 22 50 C 22 36, 30 28, 44 28 C 57 28, 65 36, 65 50 C 64 58, 54 61, 43 61 C 30 61, 22 58, 22 50 Z" fill="#9E7E68" stroke="${INK}" stroke-width="2.4" />
      <ellipse cx="32" cy="61.2" rx="4.8" ry="3.2" fill="#8B6C58" stroke="${INK}" stroke-width="1.9" />
      <ellipse cx="52" cy="61.2" rx="4.8" ry="3.2" fill="#8B6C58" stroke="${INK}" stroke-width="1.9" />
      <ellipse cx="48" cy="49" rx="12" ry="10" fill="#F3E4D2" />
      <circle cx="34" cy="30" r="4.4" fill="#8B6C58" stroke="${INK}" stroke-width="2" />
      <circle cx="57" cy="30" r="4.4" fill="#8B6C58" stroke="${INK}" stroke-width="2" />
      <ellipse cx="41" cy="45" rx="2.9" ry="1.7" fill="#F2948E" opacity="${blushOpacity}" />
      <ellipse cx="57" cy="45" rx="2.9" ry="1.7" fill="#F2948E" opacity="${blushOpacity}" />
      ${renderStandardEyes(43, 40.5, 55, 40.5, expr, { eyeR: 2.05 })}
      <ellipse cx="49" cy="44.5" rx="2.4" ry="1.7" fill="${INK}" />
      <circle cx="49" cy="53.5" r="5" fill="#F8C8D4" stroke="${INK}" stroke-width="1.6" />
      <path d="M 46 53.5 Q 49 50.5 52 53.5" fill="none" stroke="${INK}" stroke-width="1.2" />
    </g>
  `;
}

function renderFoxArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.68' : '0.45';
  if (pose === 'nap') {
    return `
      <g class="hc-pet-nap-body hc-pet-fox-nap">
        <ellipse cx="44" cy="59" rx="23" ry="4.2" fill="${FLOOR_SHADOW}" />
        <path d="M 22 50 C 16 40, 26 28, 44 28 C 60 28, 68 38, 64 52 C 58 58, 30 58, 22 50 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M 28 50 Q 44 59 60 48 C 64 42, 58 38, 52 44 C 46 50, 34 46, 28 50 Z" fill="#FFF7E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 29 36 L 22 18 L 38 29 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 29 33 L 25 22 L 35 29 Z" fill="#F8C8BE"/>
        <path d="M 52 34 L 59 17 L 44 29 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 52 31 L 56 21 L 46 29 Z" fill="#F8C8BE"/>
        <ellipse cx="36" cy="44" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}"/>
        <ellipse cx="52" cy="44" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}"/>
        ${renderStandardEyes(38, 40, 50, 40, 'sleepy', { eyeR: 1.9 })}
        <circle cx="44" cy="43" r="1.9" fill="${INK}"/>
      </g>
    `;
  }
  return `
    <g class="hc-pet-fox-awake">
      <ellipse cx="44" cy="61" rx="22" ry="4.4" fill="${FLOOR_SHADOW}" />
      <g class="hc-pet-tail">
        <path d="M 24 49 C 10 49, 8 34, 18 32 C 26 30, 30 40, 28 49 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 14 38 C 12 34, 16 31, 20 33 C 19 36, 17 38, 14 38 Z" fill="#FFF7E8"/>
      </g>
      <ellipse cx="44" cy="48" rx="16" ry="12" fill="#F2D1A6" stroke="${INK}" stroke-width="2.3"/>
      <ellipse cx="44" cy="52" rx="9" ry="7" fill="#FFF7E8"/>
      <ellipse cx="36" cy="58" rx="4.2" ry="3" fill="#E8BE8E" stroke="${INK}" stroke-width="1.9"/>
      <ellipse cx="52" cy="58" rx="4.2" ry="3" fill="#E8BE8E" stroke="${INK}" stroke-width="1.9"/>
      <g class="hc-pet-ear-l">
        <path d="M 32 34 L 22 10 L 42 26 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M 32 31 L 26 16 L 39 26 Z" fill="#F8C8BE"/>
      </g>
      <g class="hc-pet-ear-r">
        <path d="M 48 26 L 67 10 L 58 34 Z" fill="#F2D1A6" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M 51 26 L 63 16 L 56 31 Z" fill="#F8C8BE"/>
      </g>
      <ellipse cx="45" cy="36" rx="15" ry="12" fill="#F5D7AE" stroke="${INK}" stroke-width="2.3"/>
      <ellipse cx="45" cy="41" rx="8.5" ry="5.5" fill="#FFF7E8"/>
      <ellipse cx="36" cy="39" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}"/>
      <ellipse cx="54" cy="39" rx="3" ry="1.8" fill="#F2948E" opacity="${blushOpacity}"/>
      ${renderStandardEyes(39, 35, 51, 35, expr, { eyeR: 2.1 })}
      <ellipse cx="45" cy="39.5" rx="2.2" ry="1.6" fill="${INK}"/>
    </g>
  `;
}

function renderSealArt(pose, expr) {
  const blushOpacity = expr === 'bliss' || expr === 'happy' ? '0.68' : '0.45';
  if (pose === 'nap') {
    return `
      <g class="hc-pet-nap-body hc-pet-seal-nap">
        <ellipse cx="44" cy="59" rx="24" ry="4.2" fill="${FLOOR_SHADOW}" />
        <ellipse cx="44" cy="46" rx="22" ry="13" fill="#FBF8F2" stroke="${INK}" stroke-width="2.3"/>
        <path d="M 60 44 L 72 39 L 70 50 Z" fill="#EDE6DA" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <ellipse cx="36" cy="54" rx="6" ry="3.2" fill="#EDE6DA" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="29" cy="46" rx="3.2" ry="1.8" fill="#F4A6A6" opacity="${blushOpacity}"/>
        <ellipse cx="44" cy="46" rx="3.2" ry="1.8" fill="#F4A6A6" opacity="${blushOpacity}"/>
        ${renderStandardEyes(31, 42, 42, 42, 'sleepy', { eyeR: 1.9 })}
        <ellipse cx="36.5" cy="45.5" rx="2.3" ry="1.6" fill="${INK}"/>
      </g>
    `;
  }
  return `
    <g class="hc-pet-seal-awake">
      <ellipse cx="42" cy="60" rx="24" ry="4.4" fill="${FLOOR_SHADOW}" />
      <g class="hc-pet-tail">
        <path d="M 59 46 L 73 41 L 71 53 L 59 53 Z" fill="#EDE6DA" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
      <path d="M 19 46 C 18 30, 34 25, 48 28 C 60 31, 66 42, 62 52 C 56 58, 24 58, 19 46 Z" fill="#FBF8F2" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <ellipse cx="28" cy="54" rx="6.2" ry="3.3" fill="#EDE6DA" stroke="${INK}" stroke-width="1.9"/>
      <ellipse cx="48" cy="54" rx="5.5" ry="3" fill="#EDE6DA" stroke="${INK}" stroke-width="1.9"/>
      <ellipse cx="26" cy="43" rx="3.2" ry="1.8" fill="#F4A6A6" opacity="${blushOpacity}"/>
      <ellipse cx="44" cy="43" rx="3.2" ry="1.8" fill="#F4A6A6" opacity="${blushOpacity}"/>
      ${renderStandardEyes(29, 39, 41, 39, expr, { eyeR: 2.15 })}
      <ellipse cx="35" cy="43.5" rx="2.4" ry="1.7" fill="${INK}"/>
      <path d="M 31 46 Q 35 48.8 39 46" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M 24 44 L 18 43 M 24 46.5 L 18.5 47.5 M 46 44 L 52 43 M 46 46.5 L 51.5 47.5" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>
    </g>
  `;
}

function renderSpeciesBody(speciesId, pose, expr) {
  switch (speciesId) {
    case 'pet_duck':
      return renderDuckArt(pose, expr);
    case 'pet_corgi':
      return renderCorgiArt(pose, expr);
    case 'pet_bunny':
      return renderBunnyArt(pose, expr);
    case 'pet_capy':
      return renderCapyArt(pose, expr);
    case 'pet_shiba':
      return renderShibaArt(pose, expr);
    case 'pet_redpanda':
      return renderRedPandaArt(pose, expr);
    case 'pet_otter':
      return renderOtterArt(pose, expr);
    case 'pet_fox':
      return renderFoxArt(pose, expr);
    case 'pet_seal':
      return renderSealArt(pose, expr);
    case 'pet_cat':
    default:
      return renderCatArt(pose, expr);
  }
}

// ============================================================================
// EXPORT 1: renderPetSVG(speciesId, options = {})
// ============================================================================

export function renderPetSVG(speciesId, options = {}) {
  ensurePetMotionStyles();

  const safeSpecies = normalizeSpeciesId(speciesId);
  const meta = getSpeciesMeta(safeSpecies);
  const {
    accessoryId = 'pacc_none',
    pose = 'awake',
    expr = 'normal',
    facing = 1,
    doubleBliss = false,
    standalone = true,
    petName = '',
  } = options || {};

  const safeAccessory = normalizeAccessoryId(accessoryId);
  const accMeta = getAccessoryMeta(safeAccessory);
  const safePose = normalizePose(pose);
  const effectiveExpr = doubleBliss ? 'bliss' : (safePose === 'nap' ? 'sleepy' : String(expr || 'normal'));
  const dir = facing === -1 ? -1 : 1;

  const anchorSet = (PET_ANCHORS[safeSpecies] || PET_ANCHORS.pet_cat)[safePose];
  const uid = nextUid('hcpet');

  let accessoryMarkup = '';
  if (safeAccessory !== 'pacc_none' && accMeta.slot !== 'none') {
    const slotAnchor = accMeta.slot === 'head' ? anchorSet.head : anchorSet.neck;
    if (slotAnchor) {
      accessoryMarkup = `
        <g class="hc-pet-accessory-anchor" transform="translate(${slotAnchor.x.toFixed(1)} ${slotAnchor.y.toFixed(1)}) rotate(${slotAnchor.rot}) scale(${slotAnchor.scale})">
          ${renderAccessoryArt(safeAccessory)}
        </g>
      `;
    }
  }

  const bodyArt = renderSpeciesBody(safeSpecies, safePose, effectiveExpr);

  // Compute unflipped coordinates for Zzz glyphs & double-bliss overlay so letters and hearts stay upright
  const zX = dir === -1 ? 84 - anchorSet.z.x - 10 : anchorSet.z.x;
  const zY = anchorSet.z.y;
  const blissX = dir === -1 ? 84 - anchorSet.bliss.x : anchorSet.bliss.x;
  const blissY = anchorSet.bliss.y;

  const flipAttr = dir === -1 ? ' transform="translate(84 0) scale(-1 1)"' : '';

  const sparkleBurst =
    effectiveExpr === 'sparkle'
      ? `<g class="hc-pet-brush-sparkles" aria-hidden="true">
          ${renderSparkle(18, 24, 4.2, '#FFF5BC', INK, 1.15)}
          ${renderSparkle(68, 22, 4.6, '#FFE89B', INK, 1.15)}
          ${renderSparkle(24, 50, 3.0, '#FFFDF2', INK, 1.0)}
        </g>`
      : '';

  const nomCrumbs =
    effectiveExpr === 'nom'
      ? `<g class="hc-pet-nom-crumbs" aria-hidden="true">
          <circle cx="${dir === -1 ? 18 : 66}" cy="44" r="2.2" fill="#F2B86B" stroke="${INK}" stroke-width="1.2" />
          <circle cx="${dir === -1 ? 13 : 71}" cy="40" r="1.6" fill="#FFE08C" stroke="${INK}" stroke-width="1.1" />
          ${renderHeart(dir === -1 ? 22 : 62, 24, 0.72, '#F48A9B', 1.4)}
        </g>`
      : '';

  const innerBody =
    safePose === 'awake'
      ? `<g class="hc-pet-breathe">${bodyArt}${accessoryMarkup}</g>`
      : `${bodyArt}${accessoryMarkup}`;

  const innerContent = `
    <g class="hc-pet-root is-${safePose} species-${safeSpecies}${doubleBliss ? ' is-double-bliss' : ''}" data-species="${safeSpecies}" data-pose="${safePose}" data-accessory="${safeAccessory}">
      ${doubleBliss ? renderDoubleBlissAuraBehind(42, 42, uid) : ''}
      <g class="hc-pet-flip-wrap"${flipAttr}>
        ${innerBody}
      </g>
      ${safePose === 'nap' ? renderNapZzzCluster(zX, zY) : ''}
      ${sparkleBurst}
      ${nomCrumbs}
      ${doubleBliss ? renderDoubleBlissHeartsFront(blissX, blissY) : ''}
    </g>
  `;

  if (!standalone) {
    return innerContent;
  }

  const displayName = sanitizePetName(petName, safeSpecies);
  const label = `${displayName} the ${meta.species}${safePose === 'nap' ? ' napping' : ''}`;

  return `<svg class="hc-pet-svg species-${safeSpecies} is-${safePose}${doubleBliss ? ' is-double-bliss' : ''}" viewBox="0 0 84 74" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(label)}">${innerContent}</svg>`;
}

// ============================================================================
// EXPORT 2: renderPetThumbnail(speciesId, accessoryId = 'pacc_none')
// Crisp 88x78 sticker preview for Pets shop & wardrobe cards
// ============================================================================

export function renderPetThumbnail(speciesId, accessoryId = 'pacc_none') {
  ensurePetMotionStyles();
  const safeSpecies = normalizeSpeciesId(speciesId);
  const safeAcc = normalizeAccessoryId(accessoryId);
  const meta = getSpeciesMeta(safeSpecies);
  const accMeta = getAccessoryMeta(safeAcc);
  const imgFile = safeSpecies.replace('_', '-');

  const tints = {
    pet_cat: { bg: '#FFF7EC', ring: '#F1DEC2' },
    pet_duck: { bg: '#FFFBE9', ring: '#F2E2B0' },
    pet_corgi: { bg: '#FFF5EB', ring: '#F0D6BE' },
    pet_bunny: { bg: '#FCF6F1', ring: '#EAD9CB' },
    pet_capy: { bg: '#F7F9EF', ring: '#DCE6C9' },
    pet_shiba: { bg: '#FFF6E6', ring: '#F0D4A8' },
    pet_redpanda: { bg: '#F2FAF0', ring: '#E5BDA8' },
    pet_otter: { bg: '#ECF7FC', ring: '#C9DFEB' },
    pet_fox: { bg: '#FFF7E8', ring: '#ECD2AE' },
    pet_seal: { bg: '#F2F8FC', ring: '#CEDFEA' },
  };
  const palette = tints[safeSpecies] || tints.pet_cat;

  const petGroup = renderPetSVG(safeSpecies, {
    accessoryId: safeAcc,
    pose: 'awake',
    expr: 'happy',
    facing: 1,
    doubleBliss: false,
    standalone: false,
    petName: meta.defaultName,
  });

  const altLabel = escapeXml(`${meta.defaultName} the ${meta.species}`);
  const fallbackSvg = `<svg class="hc-pet-thumb-svg pet-thumb-svg" viewBox="0 0 88 78" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${altLabel}" style="display:none;width:100%;height:100%">
    <rect x="3" y="3" width="82" height="72" rx="18" fill="${palette.bg}" stroke="${palette.ring}" stroke-width="2" />
    <circle cx="15" cy="14" r="2.1" fill="${CREAM_HI}" opacity="0.92" />
    <circle cx="74" cy="65" r="1.8" fill="${palette.ring}" opacity="0.85" />
    <g transform="translate(4 4) scale(0.95)">
      ${petGroup}
    </g>
  </svg>`;

  const accessoryOverlay =
    safeAcc !== 'pacc_none' && accMeta.slot !== 'none'
      ? `<span class="pet-portrait-acc-badge" aria-label="${escapeXml(accMeta.name)}" title="${escapeXml(accMeta.name)}" style="position:absolute;right:4px;bottom:4px;width:24px;height:24px;border-radius:999px;background:#FFF9EE;border:1.8px solid ${INK};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(74,53,42,0.18);pointer-events:none"><svg viewBox="-20 -20 40 39" width="18" height="17" aria-hidden="true">${renderAccessoryArt(safeAcc)}</svg></span>`
      : '';

  return `<span class="pet-portrait-frame" style="position:relative;display:block;width:100%;height:100%;border-radius:16px;overflow:hidden;background:${palette.bg};border:2px solid ${palette.ring}">
    <img class="pet-portrait-img" src="./assets/pets/${imgFile}.webp" alt="${altLabel}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';const b=this.parentElement&&this.parentElement.querySelector('.pet-portrait-acc-badge');if(b)b.style.display='none';" />
    ${fallbackSvg}
    ${accessoryOverlay}
  </span>`;
}

// ============================================================================
// EXPORT 3: renderPetAccessoryThumbnail(accessoryId)
// Crisp 72x72 standalone sticker preview of each collar / bow / hat / yuzu
// ============================================================================

export function renderPetAccessoryThumbnail(accessoryId) {
  ensurePetMotionStyles();
  const safeAcc = normalizeAccessoryId(accessoryId);
  const meta = getAccessoryMeta(safeAcc);

  const slotPalette =
    meta.slot === 'head'
      ? { bg: '#F4F9EE', ring: '#D9E8CB' }
      : meta.slot === 'neck'
        ? { bg: '#FFF4F4', ring: '#F4D5D8' }
        : { bg: '#FFF9EC', ring: '#F1E0BD' };

  let artMarkup = '';
  if (safeAcc === 'pacc_none') {
    // Cozy brushed fluff cloud + sparkle motif for "Just Fluff"
    artMarkup = `
      <g class="hc-pacc-none-thumb">
        <ellipse cx="36" cy="54" rx="17" ry="3.8" fill="${FLOOR_SHADOW}" />
        <path d="M 21 44 C 16 44, 15 36, 20 34 C 20 27, 29 24, 34 28 C 39 23, 49 26, 49 33 C 55 34, 56 44, 49 44 Z"
          fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
        <path d="M 26 39 Q 35 42 45 39" fill="none" stroke="#EFE2CE" stroke-width="2" stroke-linecap="round" />
        ${renderSparkle(53, 21, 5.0, '#FFE892', INK, 1.25)}
        ${renderSparkle(19, 22, 3.4, '#F8BCC4', INK, 1.1)}
      </g>
    `;
  } else {
    const framing = {
      pacc_bell_collar: { tx: 36, ty: 30, scale: 1.58 },
      pacc_gingham_bow: { tx: 36, ty: 31, scale: 1.62 },
      pacc_straw_hat: { tx: 36, ty: 42, scale: 1.38 },
      pacc_frog_hood: { tx: 36, ty: 44, scale: 1.46 },
      pacc_yuzu_fruit: { tx: 36, ty: 46, scale: 1.66 },
      pacc_sailor_kerchief: { tx: 36, ty: 31, scale: 1.6 },
      pacc_tiny_crown: { tx: 36, ty: 44, scale: 1.56 },
      pacc_paris_beret: { tx: 36, ty: 40, scale: 1.52 },
      pacc_beach_lei: { tx: 36, ty: 34, scale: 1.64 },
      pacc_kyoto_bell: { tx: 36, ty: 29, scale: 1.56 },
      pacc_alps_muffler: { tx: 36, ty: 30, scale: 1.56 },
      pacc_sailor_mini: { tx: 36, ty: 42, scale: 1.56 },
      pacc_reindeer_antlers: { tx: 36, ty: 44, scale: 1.5 },
      pacc_venice_scarf: { tx: 36, ty: 34, scale: 1.62 },
      pacc_seoul_apron: { tx: 36, ty: 34, scale: 1.62 },
      pacc_tuscany_sunflower: { tx: 36, ty: 38, scale: 1.62 },
      pacc_maldives_snorkel: { tx: 36, ty: 40, scale: 1.58 },
    }[safeAcc] || { tx: 36, ty: 36, scale: 1.5 };

    artMarkup = `
      <ellipse cx="36" cy="57" rx="16.5" ry="3.6" fill="${FLOOR_SHADOW}" />
      <g transform="translate(${framing.tx} ${framing.ty}) scale(${framing.scale})">
        ${renderAccessoryArt(safeAcc)}
      </g>
      ${renderSparkle(57, 16, 4.0, '#FFF1B2', INK, 1.15)}
    `;
  }

  return `<svg class="hc-pacc-thumb-svg" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(meta.name)}">
    <rect x="3" y="3" width="66" height="66" rx="18" fill="${slotPalette.bg}" stroke="${slotPalette.ring}" stroke-width="2" />
    <circle cx="14" cy="14" r="2" fill="${CREAM_HI}" opacity="0.92" />
    ${artMarkup}
  </svg>`;
}

// ============================================================================
// STATE READERS FOR ROOM STAGE & AI CONTROLLER
// ============================================================================

const PET_ROOM_SPAWNS = {
  bakery: { x: 286, y: 392 },
  garden: { x: 298, y: 392 },
  loft: { x: 112, y: 386 },
  dest_paris: { x: 214, y: 388 },
  dest_beach: { x: 224, y: 388 },
  dest_kyoto: { x: 218, y: 388 },
  dest_alps: { x: 224, y: 388 },
  dest_santorini: { x: 218, y: 388 },
  dest_aurora: { x: 224, y: 388 },
  dest_venice: { x: 214, y: 388 },
  dest_seoul: { x: 216, y: 388 },
  dest_tuscany: { x: 218, y: 388 },
  dest_maldives: { x: 216, y: 388 },
};

const PET_ROOM_WAYPOINTS = {
  bakery: [
    { kind: 'spawn', x: 286, y: 392 },
    { kind: 'rug', x: 140, y: 388 },
    { kind: 'bed', x: 118, y: 376 },
    { kind: 'sunbeam', x: 216, y: 296 },
    { kind: 'bowl', x: 258, y: 302 },
    { kind: 'front', x: 204, y: 404 },
  ],
  garden: [
    { kind: 'spawn', x: 298, y: 392 },
    { kind: 'sunbeam', x: 276, y: 346 },
    { kind: 'pondside', x: 334, y: 368 },
    { kind: 'bed', x: 110, y: 304 },
    { kind: 'rug', x: 214, y: 312 },
    { kind: 'front', x: 274, y: 404 },
  ],
  loft: [
    { kind: 'spawn', x: 112, y: 386 },
    { kind: 'bed', x: 118, y: 344 },
    { kind: 'bowl', x: 86, y: 292 },
    { kind: 'rug', x: 210, y: 302 },
    { kind: 'vinyl', x: 314, y: 302 },
    { kind: 'front', x: 132, y: 404 },
  ],
  dest_paris: [
    { kind: 'spawn', x: 214, y: 388 },
    { kind: 'rug', x: 148, y: 394 },
    { kind: 'sunbeam', x: 176, y: 292 },
    { kind: 'bowl', x: 196, y: 356 },
    { kind: 'front', x: 256, y: 404 },
  ],
  dest_beach: [
    { kind: 'spawn', x: 224, y: 388 },
    { kind: 'rug', x: 148, y: 394 },
    { kind: 'sunbeam', x: 174, y: 312 },
    { kind: 'bowl', x: 196, y: 356 },
  ],
  dest_kyoto: [
    { kind: 'spawn', x: 218, y: 388 },
    { kind: 'rug', x: 152, y: 394 },
    { kind: 'sunbeam', x: 176, y: 292 },
    { kind: 'bowl', x: 198, y: 354 },
  ],
  dest_alps: [
    { kind: 'spawn', x: 224, y: 388 },
    { kind: 'rug', x: 172, y: 394 },
    { kind: 'sunbeam', x: 228, y: 318 },
    { kind: 'bowl', x: 256, y: 358 },
  ],
  dest_santorini: [
    { kind: 'spawn', x: 218, y: 388 },
    { kind: 'rug', x: 150, y: 394 },
    { kind: 'sunbeam', x: 176, y: 312 },
    { kind: 'bowl', x: 198, y: 356 },
  ],
  dest_aurora: [
    { kind: 'spawn', x: 224, y: 388 },
    { kind: 'rug', x: 172, y: 394 },
    { kind: 'sunbeam', x: 228, y: 318 },
    { kind: 'bowl', x: 256, y: 358 },
  ],
  dest_venice: [
    { kind: 'spawn', x: 214, y: 388 },
    { kind: 'rug', x: 162, y: 392 },
    { kind: 'sunbeam', x: 204, y: 320 },
    { kind: 'bowl', x: 248, y: 362 },
  ],
  dest_seoul: [
    { kind: 'spawn', x: 216, y: 388 },
    { kind: 'rug', x: 158, y: 392 },
    { kind: 'sunbeam', x: 200, y: 322 },
    { kind: 'bowl', x: 246, y: 364 },
  ],
  dest_tuscany: [
    { kind: 'spawn', x: 218, y: 388 },
    { kind: 'rug', x: 164, y: 394 },
    { kind: 'sunbeam', x: 206, y: 322 },
    { kind: 'bowl', x: 252, y: 364 },
  ],
  dest_maldives: [
    { kind: 'spawn', x: 216, y: 388 },
    { kind: 'rug', x: 156, y: 394 },
    { kind: 'sunbeam', x: 202, y: 322 },
    { kind: 'bowl', x: 244, y: 362 },
  ],
};

function resolveActivePetRoomId(state) {
  const t = state?.travel;
  const activeDestId = t && t.activeDestId && (!t.expiresAt || t.expiresAt > Date.now()) && PET_ROOM_SPAWNS[t.activeDestId]
    ? t.activeDestId
    : null;
  if (activeDestId) return activeDestId;
  const homeId = state?.activeRoomId || state?.currentRoomId || 'bakery';
  return PET_ROOM_SPAWNS[homeId] ? homeId : 'bakery';
}

function getLiveAvatarPositions(state) {
  const out = [];
  const actors = state?.actors;
  if (actors && typeof actors === 'object') {
    for (const who of ['you', 'her']) {
      const a = actors[who];
      if (a && Number.isFinite(Number(a.x)) && Number.isFinite(Number(a.y))) {
        out.push({ x: Number(a.x), y: Number(a.y) });
      }
    }
  }
  return out;
}

function applyAvatarSeparation(roomId, px, py, state) {
  const sepRx = 38;
  const sepRy = 16;
  let nx = px;
  let ny = py;
  const avatars = getLiveAvatarPositions(state);
  for (const av of avatars) {
    const dx = nx - av.x;
    const dy = ny - av.y;
    const normX = dx / sepRx;
    const normY = dy / sepRy;
    const d2 = normX * normX + normY * normY;
    if (d2 < 1) {
      const d = Math.sqrt(d2);
      if (d < 0.001) {
        nx += sepRx;
      } else {
        const push = (1 - d) * 1.02;
        nx += (normX / d) * sepRx * push;
        ny += (normY / d) * sepRy * push;
      }
    }
  }
  return clampToWalkMesh(roomId, nx, ny, state);
}

const PET_SPECIES_OFFSETS = {
  pet_cat:      { dx: 0,   dy: 0 },
  pet_duck:     { dx: -44, dy: -8 },
  pet_corgi:    { dx: 44,  dy: -10 },
  pet_bunny:    { dx: -82, dy: 4 },
  pet_capy:     { dx: 82,  dy: 2 },
  pet_shiba:    { dx: -24, dy: 12 },
  pet_redpanda: { dx: 26,  dy: 12 },
  pet_otter:    { dx: -62, dy: 14 },
  pet_fox:      { dx: 64,  dy: 14 },
  pet_seal:     { dx: -38, dy: 18 },
};

function readActivePetIds(state) {
  const pets = state?.pets && typeof state.pets === 'object' ? state.pets : {};
  const owned = Array.isArray(pets.owned) && pets.owned.length > 0
    ? pets.owned.map(normalizeSpeciesId)
    : [normalizeSpeciesId(pets.activeId || state?.activePetId || 'pet_cat')];
  const ownedSet = new Set(owned);
  const rawActiveIds = Array.isArray(pets.activeIds) ? pets.activeIds : null;
  let activeIds = rawActiveIds
    ? [...new Set(rawActiveIds.map(normalizeSpeciesId).filter((id) => ownedSet.has(id)))].slice(0, 5)
    : [];
  if (activeIds.length === 0) {
    activeIds = [normalizeSpeciesId(pets.activeId || pets.activePetId || owned[0] || 'pet_cat')];
  }
  const preview = state?.ui?.preview;
  if (preview?.type === 'pet' && preview.petId) {
    const pid = normalizeSpeciesId(preview.petId);
    if (!activeIds.includes(pid)) {
      activeIds = [...activeIds.slice(0, 4), pid];
    }
  }
  return activeIds;
}

function readPetInfoForSpecies(state, speciesIdArg) {
  const pets = state?.pets && typeof state.pets === 'object' ? state.pets : {};
  const uiPet = state?.ui?.petState && typeof state.ui.petState === 'object' ? state.ui.petState : {};
  const multiMap = state?.ui?.petStates && typeof state.ui.petStates === 'object' ? state.ui.petStates : {};
  const preview = state?.ui?.preview;

  const speciesId = normalizeSpeciesId(speciesIdArg || pets.activeId || pets.activePetId || 'pet_cat');
  const meta = getSpeciesMeta(speciesId);
  const isFocused = speciesId === normalizeSpeciesId(pets.activeId || pets.activePetId || 'pet_cat');
  const perPet = multiMap[speciesId] && typeof multiMap[speciesId] === 'object'
    ? multiMap[speciesId]
    : (isFocused ? uiPet : {});

  const rawAcc =
    pets.accessories?.[speciesId] ??
    pets.equippedAccessories?.[speciesId] ??
    pets.equippedAccessory?.[speciesId] ??
    (isFocused ? (pets.activeAccessoryId ?? pets.accessoryId) : null) ??
    'pacc_none';
  let accessoryId = normalizeAccessoryId(rawAcc);
  if (preview?.type === 'petAcc' && preview.itemId && isFocused) {
    accessoryId = normalizeAccessoryId(preview.itemId);
  }

  const rawName =
    pets.names?.[speciesId] ??
    pets.customNames?.[speciesId] ??
    (isFocused ? pets.activeName : null) ??
    meta.defaultName;
  const petName = sanitizePetName(rawName, speciesId);

  const pose = normalizePose(perPet.pose || (isFocused ? pets.pose : 'awake') || 'awake');
  const expr = String(perPet.expr || (pose === 'nap' ? 'sleepy' : 'normal'));
  const facing = perPet.facing === -1 ? -1 : 1;
  const doubleBliss = Boolean(perPet.doubleBliss || (isFocused && pets.doubleBliss));

  const resolvedRoomId = resolveActivePetRoomId(state);
  const roomCfg = PET_ROOM_SPAWNS[resolvedRoomId] && resolvedRoomId.startsWith('dest_') ? null : getRoomConfig(resolvedRoomId);
  const bounds = roomCfg?.walkBounds || { minX: 46, maxX: 356, minY: 258, maxY: 414 };
  const spawn = PET_ROOM_SPAWNS[resolvedRoomId] || PET_ROOM_SPAWNS.bakery;
  const offset = PET_SPECIES_OFFSETS[speciesId] || { dx: 0, dy: 0 };

  const rawX = Number(perPet.x);
  const rawY = Number(perPet.y);
  const baseX = Number.isFinite(rawX) ? rawX : (spawn.x + offset.dx);
  const baseY = Number.isFinite(rawY) ? rawY : (spawn.y + offset.dy);
  const clamped = clampToWalkMesh(resolvedRoomId, baseX, baseY, state);
  const x = clamp(clamped.x, bounds.minX, bounds.maxX);
  const y = clamp(clamped.y, bounds.minY, bounds.maxY);

  return {
    speciesId,
    meta,
    accessoryId,
    petName,
    pose,
    expr,
    facing,
    doubleBliss,
    aiState: perPet.aiState || (pose === 'nap' ? 'nap' : 'idle'),
    roomId: resolvedRoomId,
    bounds,
    x,
    y,
  };
}

function readActivePetInfo(state) {
  const pets = state?.pets && typeof state.pets === 'object' ? state.pets : {};
  const preview = state?.ui?.preview;
  let speciesId = normalizeSpeciesId(pets.activeId || pets.activePetId || 'pet_cat');
  if (preview?.type === 'pet' && preview.petId) speciesId = normalizeSpeciesId(preview.petId);
  return readPetInfoForSpecies(state, speciesId);
}

// ============================================================================
// EXPORT 4: renderPetStageInRoom(state, options = {})
// Embeddable multi-pet <g id="room-pet-stage"> inside the 400x440 room SVG
// ============================================================================

export function renderPetStageInRoom(state, options = {}) {
  ensurePetMotionStyles();
  const activeIds = readActivePetIds(state);
  const s = PET_STAGE_SCALE;
  const offsetX = (-42 * s).toFixed(2);
  const offsetY = (-63 * s).toFixed(2);

  const actorMarkups = activeIds.map((speciesId) => {
    const info = readPetInfoForSpecies(state, speciesId);
    const aiClass =
      info.pose === 'nap'
        ? 'hc-pet-nap'
        : info.doubleBliss || info.aiState === 'happy'
          ? 'hc-pet-happy'
          : info.aiState === 'walk'
            ? 'hc-pet-walking'
            : 'hc-pet-idle';

    const petGroup = renderPetSVG(info.speciesId, {
      accessoryId: info.accessoryId,
      pose: info.pose,
      expr: info.expr,
      facing: info.facing,
      doubleBliss: info.doubleBliss,
      standalone: false,
      petName: info.petName,
    });

    const ariaLabel = `Pet ${info.petName} the ${info.meta.species}`;
    return `<g id="room-pet-actor-${info.speciesId}"
         class="room-pet-actor ${aiClass} hc-pet-species-${info.speciesId}"
         data-depth-y="${Math.round(info.y)}"
         transform="translate(${info.x.toFixed(1)} ${info.y.toFixed(1)})"
         data-action="tap-pet"
         data-pet-id="${info.speciesId}"
         style="cursor:pointer"
         role="button"
         tabindex="0"
         aria-label="${escapeXml(ariaLabel)}">
        <g class="hc-pet-scale-wrap" transform="translate(${offsetX} ${offsetY}) scale(${s})">
          <g class="hc-pet-gait-wrap">
            ${petGroup}
          </g>
          <g class="hc-pet-fx-layer" aria-hidden="true"></g>
          <rect class="hc-pet-hitbox"
                x="4" y="4" width="76" height="68" rx="22"
                fill="transparent"
                data-action="tap-pet"
                data-pet-id="${info.speciesId}" />
        </g>
      </g>`;
  }).join('\n');

  if (options.unwrap === true) {
    return actorMarkups;
  }

  const focused = readActivePetInfo(state);
  return `
    <g id="room-pet-stage" class="room-pet-stage" data-pet-id="${focused.speciesId}" data-pet-count="${activeIds.length}" data-pet-pose="${focused.pose}">
      ${actorMarkups}
    </g>
  `;
}

// ============================================================================
// SPECIES PERSONALITY COPY & WALK SPEEDS (ZERO EMOJIS, ZERO EM-DASHES)
// ============================================================================

const SPECIES_WALK_SPEED = {
  pet_cat: 38,
  pet_duck: 31,
  pet_corgi: 44,
  pet_bunny: 42,
  pet_capy: 23,
  pet_shiba: 43,
  pet_redpanda: 39,
  pet_otter: 34,
  pet_fox: 45,
  pet_seal: 26,
};

const PET_CARE_LINES = {
  pet: {
    pet_cat: [
      '{name} purred loud enough to rattle the teacups!',
      '{name} leaned right into your chin scratches.',
      '{name} blinked slowly and claimed your warm spot.',
    ],
    pet_duck: [
      '{name} let out a proud little quack and flapped both wings!',
      '{name} waddled closer for bonus forehead pats.',
      '{name} puffed up like a warm buttercream bun!',
    ],
    pet_corgi: [
      '{name} wiggled so hard the whole rug shifted!',
      '{name} flopped into a happy loaf for belly rubs.',
      '{name} gave one cheerful yip and pranced in place!',
    ],
    pet_bunny: [
      '{name} twitched a pink nose and did a tiny happy hop!',
      '{name} melted into a soft oat marshmallow under your hand.',
      '{name} wiggled both velvety ears in pure approval.',
    ],
    pet_capy: [
      '{name} gave a deeply unbothered, ultra-warm nod of bliss.',
      '{name} closed both zen eyes and leaned calmly against you.',
      '{name} radiates quiet spa-day energy after those head pats.',
    ],
    pet_shiba: [
      '{name} smiled ear-to-ear and wagged that cinnamon-roll tail!',
      '{name} leaned in for gentle behind-the-ear scratches.',
      '{name} did a tiny happy paw-tap on the floorboards!',
    ],
    pet_redpanda: [
      '{name} stood up on tiptoes and gave the sweetest little chirp!',
      '{name} curled a fluffy striped tail warmly around your ankle.',
      '{name} soaked up forehead rubs with squinted cozy eyes!',
    ],
    pet_otter: [
      '{name} held onto your finger tightly like a favorite river buddy!',
      '{name} happily polished a lucky pastel seashell on its tummy.',
      '{name} gave a joyful little squeak during belly pats!',
    ],
    pet_fox: [
      '{name} perked both huge velvety ears and chirped with pure joy!',
      '{name} curled that golden fluffy tail tightly around your hand.',
      '{name} gave a happy little bounce across the sunlit rug!',
    ],
    pet_seal: [
      '{name} clapped both tiny flippers and beamed with rosy cheeks!',
      '{name} melted into a marshmallow puff under gentle head pats.',
      '{name} rolled happily sideways like a warm cloud dumpling!',
    ],
  },
  feed: {
    pet_cat: [
      '{name} crunched a warm honey-crumb biscuit with neat little bites!',
      '{name} happily licked up a spoonful of sweet cream.',
    ],
    pet_duck: [
      '{name} gobbled up toasted oat crumbs and tapped both webbed feet!',
      '{name} snacked happily on fresh meadow berries.',
    ],
    pet_corgi: [
      '{name} caught a peanut-butter biscuit mid-air without dropping a crumb!',
      '{name} trotted in a victory lap after snack time.',
    ],
    pet_bunny: [
      '{name} nibbled a crisp clover leaf at lightning speed!',
      '{name} munched a sweet strawberry slice with puffed cheeks.',
    ],
    pet_capy: [
      '{name} balanced a biscuit for one second before taking a polite nibble.',
      '{name} chewed a sunny citrus slice in total peaceful harmony.',
    ],
    pet_shiba: [
      '{name} crunched a toasted biscuit neatly and asked for one more!',
      '{name} trotted in a proud circle after snack time.',
    ],
    pet_redpanda: [
      '{name} munched crisp sweet apple slices with both tiny paws!',
      '{name} happily nibbled a warm berry tart crumb.',
    ],
    pet_otter: [
      '{name} cracked open a tasty biscuit right on its tummy!',
      '{name} happily shared a sunny snack by the mat.',
    ],
    pet_fox: [
      '{name} nibbled a honey biscuit and gave a tiny happy yip!',
      '{name} sniffed happily and munched crisp apple slices.',
    ],
    pet_seal: [
      '{name} happily gobbled a soft cream puff and clapped once!',
      '{name} beamed warmly after a chilly blueberry treat.',
    ],
  },
  brush: {
    pet_cat: [
      '{name} got brushed until every calico patch gleamed like satin!',
      '{name} stretched both paws out during the deluxe coat brush.',
    ],
    pet_duck: [
      '{name} is now 100% fluffy buttercream down from tuft to tail!',
      '{name} preened proudly after a gentle feather fluff.',
    ],
    pet_corgi: [
      '{name} looks like a freshly baked golden brioche loaf!',
      '{name} shook off sparkles after a thorough ear-to-rump brush.',
    ],
    pet_bunny: [
      '{name} coat is officially peak cloud marshmallow softness!',
      '{name} got both floppy ears brushed silky smooth.',
    ],
    pet_capy: [
      '{name} achieved maximum zen river-stone polish!',
      '{name} sighed softly through a five-star coat brushing.',
    ],
    pet_shiba: [
      '{name} coat is officially extra-toasted and ultra-fluffy!',
      '{name} shook off sparkles after a gentle cheek brush.',
    ],
    pet_redpanda: [
      '{name} bushy striped tail is now 100% cloud-soft!',
      '{name} beamed proudly with freshly fluffed round ears.',
    ],
    pet_otter: [
      '{name} sleek coat gleamed like sunlit ripples!',
      '{name} rolled happily through a cozy towel fluff.',
    ],
    pet_fox: [
      '{name} big sunlit ears and golden tail are freshly fluffed!',
      '{name} trotted proudly with a cloud-soft honey coat.',
    ],
    pet_seal: [
      '{name} snowy plush coat gleamed like fresh morning frost!',
      '{name} closed both eyes in total five-star spa bliss.',
    ],
  },
};

function formatCareLine(kind, speciesId, petName) {
  const bank = PET_CARE_LINES[kind]?.[speciesId] || PET_CARE_LINES[kind]?.pet_cat || ['{name} feels extra cozy!'];
  const tpl = pickRandom(bank);
  return tpl.replace(/\{name\}/g, petName);
}

// ============================================================================
// ROOM FLOOR WAYPOINTS (CENTER RUG, PET BED/BOWL CORNER & NEAR AVATARS)
// ============================================================================

function computeRoomWaypoints(state) {
  const resolvedRoomId = resolveActivePetRoomId(state);
  const baseSpots = (PET_ROOM_WAYPOINTS[resolvedRoomId] || PET_ROOM_WAYPOINTS.bakery).map((pt) => ({ ...pt }));

  // Add a friendly spot near the live avatars (never static spot.anchor)
  const liveAvatars = getLiveAvatarPositions(state);
  if (liveAvatars.length > 0) {
    const av = pickRandom(liveAvatars);
    const side = Math.random() < 0.5 ? -1 : 1;
    baseSpots.push({
      kind: 'avatars',
      x: av.x + side * randRange(40, 56),
      y: av.y + randRange(-4, 18),
    });
  }

  return baseSpots.map((pt) => {
    const safePt = applyAvatarSeparation(resolvedRoomId, pt.x, pt.y, state);
    return {
      kind: pt.kind,
      x: safePt.x,
      y: safePt.y,
    };
  });
}

// ============================================================================
// EXPORT 5: createPetController(...)
// Autonomous Zero-Guilt Pet AI & Co-Op Care + Double-Petting Controller
// ============================================================================

export function createPetController({
  getState,
  net,
  sound,
  onToast,
  onAwardCoins,
  onPetStateChange,
} = {}) {
  ensurePetMotionStyles();

  const initialInfo = readActivePetInfo(safeGetState());

  let aiState = initialInfo.pose === 'nap' ? 'nap' : 'idle'; // 'idle' | 'walk' | 'nap' | 'happy'
  let pose = initialInfo.pose;
  let expr = initialInfo.expr;
  let facing = initialInfo.facing;
  let doubleBliss = initialInfo.doubleBliss;
  let x = initialInfo.x;
  let y = initialInfo.y;
  let lastSpeciesId = initialInfo.speciesId;
  let lastAccessoryId = initialInfo.accessoryId;
  let lastRoomId = initialInfo.roomId;

  let walkTarget = null;
  let rafId = null;
  let lastFrameMs = 0;
  let stateTimerId = null;
  let happyTimerId = null;
  let doubleBlissTimerId = null;
  let squishTimerId = null;
  let destroyed = false;

  const lastPetBy = { you: 0, her: 0 };
  let lastDoubleBlissAt = 0;
  const netUnsubscribers = [];

  function safeGetState() {
    try {
      return typeof getState === 'function' ? getState() : null;
    } catch {
      return null;
    }
  }

  function writeUiPetSnapshot(state) {
    if (!state || typeof state !== 'object') return;
    if (state.ui && typeof state.ui === 'object') {
      state.ui.petState = {
        aiState,
        pose,
        expr,
        facing,
        doubleBliss,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      };
    }
  }

  function getSnapshot() {
    const info = readActivePetInfo(safeGetState());
    return {
      speciesId: info.speciesId,
      accessoryId: info.accessoryId,
      petName: info.petName,
      aiState,
      pose,
      expr,
      facing,
      doubleBliss,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
    };
  }

  function notifyChange() {
    const state = safeGetState();
    writeUiPetSnapshot(state);
    try {
      if (typeof onPetStateChange === 'function') {
        onPetStateChange(getSnapshot());
      }
    } catch {
      // Never allow listener errors to disrupt pet AI
    }
  }

  function playSpeciesSound(cue, fallback = 'pop') {
    if (!sound) return;
    try {
      if (cue && typeof sound[cue] === 'function') {
        sound[cue]();
        return;
      }
      if (typeof sound.petSound === 'function') {
        sound.petSound(cue);
        return;
      }
      if (typeof sound[fallback] === 'function') {
        sound[fallback]();
        return;
      }
      if (typeof sound.pop === 'function') {
        sound.pop();
      }
    } catch {
      // Safe no-op in sandboxed audio contexts
    }
  }

  function getActorEl(speciesIdArg = null) {
    if (typeof document === 'undefined') return null;
    const sid = speciesIdArg || readActivePetInfo(safeGetState()).speciesId;
    const cached = actorElCache.get(sid);
    if (cached && cached.isConnected) return cached;
    const el =
      document.getElementById(`room-pet-actor-${sid}`) ||
      (sid === readActivePetInfo(safeGetState()).speciesId ? document.getElementById('room-pet-actor') : null);
    if (el) actorElCache.set(sid, el);
    return el;
  }

  function getRoomSvgEl() {
    if (typeof document === 'undefined') return null;
    if (cachedRoomSvg && cachedRoomSvg.isConnected) return cachedRoomSvg;
    cachedRoomSvg = document.querySelector('.room-diorama-svg');
    return cachedRoomSvg;
  }

  let lastDepthY = null;
  const secondaryPets = new Map();
  const actorElCache = new Map();
  let cachedRoomSvg = null;
  let lastPlaydateAt = 0;
  let secondaryTickTimerId = null;
  let squishRafId = 0;
  const managedFxTimers = new Set();

  function clearFxTimers() {
    for (const id of managedFxTimers) {
      clearTimeout(id);
    }
    managedFxTimers.clear();
  }

  function clearSecondaryTimer() {
    if (secondaryTickTimerId) {
      clearTimeout(secondaryTickTimerId);
      secondaryTickTimerId = null;
    }
  }

  function scheduleSecondaryTick(delayMs = 1800) {
    clearSecondaryTimer();
    if (destroyed) return;
    secondaryTickTimerId = setTimeout(() => {
      secondaryTickTimerId = null;
      if (destroyed) return;
      const curState = safeGetState();
      const activeIds = readActivePetIds(curState);
      if (activeIds.length <= 1) return;
      if (
        (typeof document !== 'undefined' && document.hidden) ||
        !curState?.onboarding?.completed ||
        Boolean(curState?.ui?.activeGameId) ||
        (curState?.ui?.activeDrawer === 'play' && curState?.ui?.playPhase === 'playing')
      ) {
        scheduleSecondaryTick(2800);
        return;
      }
      const primaryId = readActivePetInfo(curState).speciesId;
      const nowWall = Date.now();
      let anyWalking = false;
      for (const sid of activeIds) {
        if (sid === primaryId) continue;
        const rt = ensureSecondaryPetRuntime(sid, curState);
        if (nowWall >= rt.nextSwitchAt) {
          if (rt.aiState === 'walk') {
            rt.aiState = 'idle';
            rt.target = null;
            rt.nextSwitchAt = nowWall + randRange(3200, 6800);
            const actor = getActorEl(sid);
            if (actor) {
              actor.classList.remove('hc-pet-walking');
              actor.classList.add('hc-pet-idle');
            }
          } else {
            const wps = computeRoomWaypoints(curState);
            const pick = pickRandom(wps);
            rt.target = { x: pick.x, y: pick.y };
            const nextFacing = pick.x < rt.x ? -1 : 1;
            rt.facing = nextFacing;
            rt.aiState = 'walk';
            rt.nextSwitchAt = nowWall + randRange(2600, 5600);
            const actor = getActorEl(sid);
            if (actor) {
              actor.classList.remove('hc-pet-idle', 'hc-pet-nap');
              actor.classList.add('hc-pet-walking');
              const flip = actor.querySelector('.hc-pet-flip-wrap');
              if (flip) flip.setAttribute('transform', nextFacing < 0 ? 'translate(84 0) scale(-1 1)' : '');
            }
          }
        }
        if (rt.aiState === 'walk' && rt.target) anyWalking = true;
      }
      if (anyWalking) ensureMotionLoop();
      scheduleSecondaryTick(1800);
    }, delayMs);
  }

  function handleVisibilityChange() {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const curState = safeGetState();
      const anySecondaryWalking = Array.from(secondaryPets.values()).some((rt) => rt.aiState === 'walk' && rt.target);
      if ((aiState === 'walk' && walkTarget) || anySecondaryWalking) {
        ensureMotionLoop();
      }
      if (readActivePetIds(curState).length > 1) {
        scheduleSecondaryTick(1200);
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  function ensureSecondaryPetRuntime(speciesId, state) {
    let rt = secondaryPets.get(speciesId);
    if (!rt) {
      const info = readPetInfoForSpecies(state, speciesId);
      rt = {
        speciesId,
        x: info.x,
        y: info.y,
        facing: info.facing,
        pose: info.pose,
        expr: info.expr,
        aiState: 'idle',
        target: null,
        nextSwitchAt: Date.now() + randRange(2400, 6200),
        lastDepthY: Math.round(info.y),
        lastAccessoryId: info.accessoryId,
      };
      secondaryPets.set(speciesId, rt);
    }
    return rt;
  }

  function stepSecondaryPets(curState, dt, nowMs, nowWall, activeIds, primaryId) {
    const roomId = resolveActivePetRoomId(curState);
    let depthDirty = false;
    let anySecondaryWalking = false;
    if (!curState.ui.petStates || typeof curState.ui.petStates !== 'object') {
      curState.ui.petStates = {};
    }

    for (const sid of activeIds) {
      if (sid === primaryId) continue;
      const rt = ensureSecondaryPetRuntime(sid, curState);
      const actor = getActorEl(sid);
      if (!actor) continue;

      if (rt.aiState === 'walk' && rt.target) {
        const dx = rt.target.x - rt.x;
        const dy = rt.target.y - rt.y;
        const dist = Math.hypot(dx, dy);
        const sp = SPECIES_WALK_SPEED[sid] || 34;
        if (dist <= sp * dt + 1.5) {
          rt.x = rt.target.x;
          rt.y = rt.target.y;
          rt.aiState = 'idle';
          rt.target = null;
          rt.nextSwitchAt = nowWall + randRange(3200, 6800);
          actor.classList.remove('hc-pet-walking');
          actor.classList.add('hc-pet-idle');
        } else {
          let nx = rt.x + (dx / dist) * sp * dt;
          let ny = rt.y + (dy / dist) * sp * dt;
          // Soft pet-to-pet separation from primary pet & siblings
          const dpx = nx - x;
          const dpy = ny - y;
          const pd = Math.hypot(dpx, dpy);
          if (pd < 34 && pd > 0.01) {
            nx += (dpx / pd) * (34 - pd) * 0.45;
            ny += (dpy / pd) * (34 - pd) * 0.45;
          }
          const safe = applyAvatarSeparation(roomId, nx, ny, curState);
          rt.x = safe.x;
          rt.y = safe.y;
          anySecondaryWalking = true;
        }
        actor.setAttribute('transform', `translate(${rt.x.toFixed(1)} ${rt.y.toFixed(1)})`);
        const ry = Math.round(rt.y);
        if (ry !== rt.lastDepthY) {
          rt.lastDepthY = ry;
          actor.setAttribute('data-depth-y', String(ry));
          depthDirty = true;
        }
      }

      // Cute pet-to-pet playdate greeting when meeting primary pet
      if (nowWall - lastPlaydateAt > 9500 && Math.hypot(rt.x - x, rt.y - y) < 46) {
        lastPlaydateAt = nowWall;
        spawnFxParticles('pet', sid);
        spawnFxParticles('pet', primaryId);
      }

      let snap = curState.ui.petStates[sid];
      if (!snap || typeof snap !== 'object') {
        snap = {};
        curState.ui.petStates[sid] = snap;
      }
      snap.aiState = rt.aiState;
      snap.pose = rt.pose;
      snap.expr = rt.expr;
      snap.facing = rt.facing;
      snap.doubleBliss = false;
      snap.x = Math.round(rt.x * 10) / 10;
      snap.y = Math.round(rt.y * 10) / 10;
    }

    return { depthDirty, anySecondaryWalking };
  }

  function applyActorTransformOnly() {
    const actor = getActorEl();
    if (!actor) return false;
    actor.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const roundedY = Math.round(y);
    if (roundedY !== lastDepthY) {
      lastDepthY = roundedY;
      actor.setAttribute('data-depth-y', String(roundedY));
      return true;
    }
    return false;
  }

  function ensureMotionLoop() {
    if (destroyed || rafId !== null || typeof requestAnimationFrame !== 'function') return;
    if (typeof document !== 'undefined' && document.hidden) return;
    lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const step = (nowMs) => {
      if (destroyed) {
        rafId = null;
        return;
      }
      const power = typeof window !== 'undefined' ? window.__shPower : null;
      const powerProfile = power?.getProfile?.();
      const curState = safeGetState();
      if (
        (typeof document !== 'undefined' && document.hidden) ||
        powerProfile?.mode === 'paused' ||
        power?.getState?.().nativeThermalState === 'critical' ||
        !curState?.onboarding?.completed ||
        Boolean(curState?.ui?.activeGameId) ||
        (curState?.ui?.activeDrawer === 'play' && curState?.ui?.playPhase === 'playing')
      ) {
        rafId = null;
        return;
      }

      if (power && !power.shouldRenderFrame(nowMs, lastFrameMs)) {
        rafId = requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(0.08, Math.max(0.004, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      const curInfo = readActivePetInfo(curState);
      const activeIds = readActivePetIds(curState);
      let depthDirty = false;
      let primaryStillWalking = false;

      if (aiState === 'walk' && walkTarget) {
        const speed = SPECIES_WALK_SPEED[curInfo.speciesId] || 36;
        const dx = walkTarget.x - x;
        const dy = walkTarget.y - y;
        const dist = Math.hypot(dx, dy);

        if (dist <= speed * dt + 1.2) {
          const reachedKind = walkTarget.kind;
          const safeEnd = applyAvatarSeparation(curInfo.roomId, walkTarget.x, walkTarget.y, curState);
          x = safeEnd.x;
          y = safeEnd.y;
          writeUiPetSnapshot(curState);
          if (applyActorTransformOnly()) depthDirty = true;
          walkTarget = null;

          const napChance = reachedKind === 'bed' || reachedKind === 'sunbeam' ? 0.52 : 0.16;
          if (!doubleBliss && Math.random() < napChance) {
            enterNap();
          } else {
            enterIdle();
          }
        } else {
          const rawNx = x + (dx / dist) * speed * dt;
          const rawNy = y + (dy / dist) * speed * dt;
          const safeNext = applyAvatarSeparation(curInfo.roomId, rawNx, rawNy, curState);
          const moved = Math.hypot(safeNext.x - x, safeNext.y - y);
          x = safeNext.x;
          y = safeNext.y;
          writeUiPetSnapshot(curState);
          if (applyActorTransformOnly()) depthDirty = true;

          if (moved < 0.12) {
            walkTarget = null;
            enterIdle();
          } else {
            primaryStillWalking = true;
          }
        }
      }

      let anySecondaryWalking = false;
      if (activeIds.length > 1) {
        const res = stepSecondaryPets(curState, dt, nowMs, Date.now(), activeIds, curInfo.speciesId);
        if (res.depthDirty) depthDirty = true;
        anySecondaryWalking = res.anySecondaryWalking;
      }

      if (depthDirty) {
        const svg = getRoomSvgEl();
        if (svg && typeof sortDepthStage === 'function') {
          sortDepthStage(svg);
        }
      }

      if (!primaryStillWalking && !anySecondaryWalking) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
  }

  function applyActorClasses(actor, speciesId) {
    if (!actor) return;
    const keepSquish = actor.classList.contains('hc-pet-squish');
    const stateCls =
      aiState === 'walk'
        ? 'hc-pet-walking'
        : aiState === 'nap'
          ? 'hc-pet-nap'
          : aiState === 'happy'
            ? 'hc-pet-happy'
            : 'hc-pet-idle';

    actor.setAttribute(
      'class',
      `room-pet-actor ${stateCls} hc-pet-species-${speciesId}${keepSquish ? ' hc-pet-squish' : ''}`
    );
  }

  function rerenderActorVisualInPlace() {
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const actor = getActorEl();
    if (!actor) return;

    const stage = document.getElementById('room-pet-stage');
    if (stage) {
      stage.setAttribute('data-pet-id', info.speciesId);
      stage.setAttribute('data-pet-pose', pose);
    }

    actor.setAttribute('data-pet-id', info.speciesId);
    actor.setAttribute('aria-label', `Pet ${info.petName} the ${info.meta.species}`);
    applyActorTransformOnly();
    applyActorClasses(actor, info.speciesId);

    const gaitWrap = actor.querySelector('.hc-pet-gait-wrap');
    if (gaitWrap) {
      gaitWrap.innerHTML = renderPetSVG(info.speciesId, {
        accessoryId: info.accessoryId,
        pose,
        expr,
        facing,
        doubleBliss,
        standalone: false,
        petName: info.petName,
      });
    }

    lastSpeciesId = info.speciesId;
    lastAccessoryId = info.accessoryId;
  }

  function triggerSquishAnim() {
    const actor = getActorEl();
    if (!actor) return;
    if (squishRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(squishRafId);
      squishRafId = 0;
    }
    actor.classList.remove('hc-pet-squish');
    if (typeof requestAnimationFrame === 'function') {
      squishRafId = requestAnimationFrame(() => {
        squishRafId = 0;
        if (destroyed) return;
        const el = getActorEl();
        if (el) el.classList.add('hc-pet-squish');
      });
    } else {
      actor.classList.add('hc-pet-squish');
    }
    if (squishTimerId) clearTimeout(squishTimerId);
    squishTimerId = setTimeout(() => {
      squishTimerId = null;
      const current = getActorEl();
      if (current) current.classList.remove('hc-pet-squish');
    }, 520);
  }

  function spawnFxParticles(kind, targetSpeciesId = null) {
    const actor = getActorEl(targetSpeciesId);
    if (!actor) return;
    const fxLayer = actor.querySelector('.hc-pet-fx-layer');
    if (!fxLayer) return;

    let markup = '';
    if (kind === 'double') {
      markup = `
        <g class="hc-pet-fx-item" style="animation-delay:0ms">${renderHeart(22, 16, 0.92, '#F38699', 1.5)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:90ms">${renderHeart(62, 14, 0.95, '#F6A868', 1.5)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:160ms">${renderHeart(42, 6, 1.15, '#FFD666', 1.6)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:60ms">${renderSparkle(14, 28, 4.4, '#FFF3B0', INK, 1.1)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:140ms">${renderSparkle(70, 26, 4.6, '#FFF3B0', INK, 1.1)}</g>
      `;
    } else if (kind === 'feed') {
      markup = `
        <g class="hc-pet-fx-item" style="animation-delay:0ms">${renderHeart(44, 14, 0.88, '#F6A76B', 1.45)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:80ms">
          <circle cx="30" cy="24" r="2.8" fill="#F2B96D" stroke="${INK}" stroke-width="1.3" />
          <circle cx="56" cy="22" r="2.4" fill="#FFE08B" stroke="${INK}" stroke-width="1.2" />
        </g>
        <g class="hc-pet-fx-item" style="animation-delay:140ms">${renderSparkle(58, 14, 3.8, '#FFF5BE', INK, 1.1)}</g>
      `;
    } else if (kind === 'brush') {
      markup = `
        <g class="hc-pet-fx-item" style="animation-delay:0ms">${renderSparkle(24, 18, 4.6, '#FFF5BC', INK, 1.2)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:90ms">${renderSparkle(60, 16, 5.0, '#FFE48C', INK, 1.2)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:160ms">${renderSparkle(42, 8, 4.0, '#FFFDF5', INK, 1.1)}</g>
      `;
    } else {
      // Single cozy pet heart burst
      markup = `
        <g class="hc-pet-fx-item" style="animation-delay:0ms">${renderHeart(42, 12, 0.96, '#F48698', 1.55)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:110ms">${renderHeart(56, 20, 0.68, '#F9AAB8', 1.35)}</g>
        <g class="hc-pet-fx-item" style="animation-delay:70ms">${renderSparkle(28, 18, 3.6, '#FFF4BA', INK, 1.1)}</g>
      `;
    }

    const ns = 'http://www.w3.org/2000/svg';
    while (fxLayer.children.length >= 4) {
      fxLayer.firstChild.remove();
    }
    const holder = document.createElementNS(ns, 'g');
    holder.innerHTML = markup;
    fxLayer.appendChild(holder);
    const tid = setTimeout(() => {
      managedFxTimers.delete(tid);
      try {
        holder.remove();
      } catch {
        // Ignore cleanup errors if room re-rendered
      }
    }, 1450);
    managedFxTimers.add(tid);
  }

  function clearStateTimer() {
    if (stateTimerId) {
      clearTimeout(stateTimerId);
      stateTimerId = null;
    }
  }

  function stopWalkLoop() {
    walkTarget = null;
    const anySecondaryWalking = Array.from(secondaryPets.values()).some((rt) => rt.aiState === 'walk' && rt.target);
    if (!anySecondaryWalking && rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function enterIdle(durationMs = null) {
    if (destroyed) return;
    stopWalkLoop();
    clearStateTimer();
    if (happyTimerId) {
      clearTimeout(happyTimerId);
      happyTimerId = null;
    }

    const nextExpr = doubleBliss ? 'bliss' : 'normal';
    const needsVisualSwap = pose !== 'awake' || expr !== nextExpr;
    aiState = 'idle';
    pose = 'awake';
    expr = nextExpr;

    if (needsVisualSwap) {
      rerenderActorVisualInPlace();
    } else {
      const actor = getActorEl();
      const info = readActivePetInfo(safeGetState());
      applyActorClasses(actor, info.speciesId);
    }
    notifyChange();

    const waitMs = durationMs ?? randRange(3400, 6800);
    stateTimerId = setTimeout(() => {
      if (destroyed || aiState !== 'idle') return;
      const curState = safeGetState();
      if (
        (typeof document !== 'undefined' && document.hidden) ||
        !curState?.onboarding?.completed ||
        Boolean(curState?.ui?.activeGameId) ||
        (curState?.ui?.activeDrawer === 'play' && curState?.ui?.playPhase === 'playing')
      ) {
        enterIdle(2800);
        return;
      }
      if (doubleBliss) {
        enterIdle(2200);
        return;
      }
      if (Math.random() < 0.27) {
        enterNap();
      } else {
        startWanderWalk();
      }
    }, waitMs);
  }

  function enterNap() {
    if (destroyed) return;
    stopWalkLoop();
    clearStateTimer();

    aiState = 'nap';
    pose = 'nap';
    expr = 'sleepy';
    rerenderActorVisualInPlace();
    notifyChange();

    // Cozy nap for 14 to 22 seconds
    const napMs = randRange(14000, 22000);
    stateTimerId = setTimeout(() => {
      if (destroyed || aiState !== 'nap') return;
      enterIdle(randRange(2600, 4800));
    }, napMs);
  }

  function startWanderWalk() {
    if (destroyed) return;
    clearStateTimer();
    stopWalkLoop();

    const state = safeGetState();
    const info = readActivePetInfo(state);
    const candidates = computeRoomWaypoints(state).filter(
      (pt) => Math.hypot(pt.x - x, pt.y - y) > 26
    );
    const chosen = candidates.length > 0 ? pickRandom(candidates) : { kind: 'rug', x: info.x, y: info.y };

    const nextFacing = chosen.x < x - 2 ? -1 : chosen.x > x + 2 ? 1 : facing;
    const nextExpr = doubleBliss ? 'bliss' : 'normal';
    const needsVisualSwap = nextFacing !== facing || pose !== 'awake' || expr !== nextExpr;
    facing = nextFacing;
    aiState = 'walk';
    pose = 'awake';
    expr = nextExpr;
    walkTarget = chosen;

    if (needsVisualSwap) {
      rerenderActorVisualInPlace();
    } else {
      applyActorClasses(getActorEl(), info.speciesId);
    }
    notifyChange();

    if (typeof requestAnimationFrame !== 'function') {
      // Non-browser test fallback: step straight to destination cleanly
      const safeEnd = applyAvatarSeparation(info.roomId, chosen.x, chosen.y, state);
      x = safeEnd.x;
      y = safeEnd.y;
      writeUiPetSnapshot(state);
      enterIdle();
      return;
    }

    ensureMotionLoop();
  }

  function enterHappyReaction(nextExpr, holdMs = 2600) {
    stopWalkLoop();
    clearStateTimer();
    if (happyTimerId) clearTimeout(happyTimerId);

    aiState = 'happy';
    pose = 'awake';
    expr = doubleBliss ? 'bliss' : nextExpr;
    rerenderActorVisualInPlace();
    triggerSquishAnim();
    notifyChange();

    happyTimerId = setTimeout(() => {
      happyTimerId = null;
      if (destroyed) return;
      if (doubleBliss) return;
      enterIdle(randRange(2600, 5200));
    }, holdMs);
  }

  function sendNetEvent(eventName, payload) {
    if (!net) return;
    try {
      if (eventName === 'pet_action' && typeof net.sendPetAction === 'function') {
        net.sendPetAction(payload);
        return;
      }
      if (typeof net.send === 'function') {
        net.send(eventName, payload);
      } else if (typeof net.broadcast === 'function') {
        net.broadcast(eventName, payload);
      }
    } catch {
      // Ignore offline/sandbox network errors
    }
  }

  function emitToast(message) {
    try {
      if (typeof onToast === 'function' && message) {
        onToast(message);
      }
    } catch {
      // Ignore UI toast callback errors
    }
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: triggerDoublePetCelebration(options = {})
  // --------------------------------------------------------------------------

  function triggerDoublePetCelebration(options = {}) {
    if (destroyed) return false;
    const now = Date.now();
    if (!options.force && now - lastDoubleBlissAt < 1200) {
      return false;
    }
    const skipCoins = doubleBliss || (!options.force && now - lastDoubleBlissAt < DOUBLE_BLISS_COOLDOWN_MS);
    lastDoubleBlissAt = now;
    lastPetBy.you = 0;
    lastPetBy.her = 0;

    const state = safeGetState();
    const info = readActivePetInfo(state);
    const bonusCoins = ECONOMY_CONFIG.doublePetBonusCoins || 10;

    stopWalkLoop();
    clearStateTimer();
    if (happyTimerId) {
      clearTimeout(happyTimerId);
      happyTimerId = null;
    }
    if (doubleBlissTimerId) {
      clearTimeout(doubleBlissTimerId);
      doubleBlissTimerId = null;
    }

    doubleBliss = true;
    aiState = 'happy';
    pose = 'awake';
    expr = 'bliss';

    if (state?.pets && typeof state.pets === 'object') {
      state.pets.doubleBliss = true;
      state.pets.lastDoublePetAt = now;
      state.pets.doublePetCount = (Number(state.pets.doublePetCount) || 0) + 1;
    }

    rerenderActorVisualInPlace();
    triggerSquishAnim();
    spawnFxParticles('double');

    // Play joyful golden chime + species sound cue
    try {
      if (typeof sound?.doublePet === 'function') {
        sound.doublePet();
      } else if (typeof sound?.celebrate === 'function') {
        sound.celebrate();
      } else {
        playSpeciesSound(info.meta.soundCue, 'bell');
      }
    } catch {
      // Safe no-op
    }

    try {
      if (!skipCoins && typeof onAwardCoins === 'function') {
        onAwardCoins(bonusCoins, 'double_pet');
      }
    } catch {
      // Safe no-op
    }

    emitToast(
      skipCoins
        ? `Double pet bliss! Both of you spoiled ${info.petName} together.`
        : `Double pet bliss! Both of you spoiled ${info.petName} together (+${bonusCoins} Cozy Coins).`
    );
    notifyChange();

    if (!options.fromNet) {
      sendNetEvent('pet_double', {
        speciesId: info.speciesId,
        petName: info.petName,
        timestamp: now,
      });
    }

    doubleBlissTimerId = setTimeout(() => {
      doubleBlissTimerId = null;
      if (happyTimerId) {
        clearTimeout(happyTimerId);
        happyTimerId = null;
      }
      doubleBliss = false;
      const curState = safeGetState();
      if (curState?.pets && typeof curState.pets === 'object') {
        curState.pets.doubleBliss = false;
      }
      if (!destroyed) {
        enterIdle(randRange(2600, 5000));
      }
    }, DOUBLE_BLISS_DURATION_MS);

    return true;
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: petCompanion(who, options = {})
  // --------------------------------------------------------------------------

  function petCompanion(who, options = {}) {
    if (destroyed) return { doubleBliss: false };
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const actor = normalizeWho(who, state);
    const other = actor === 'you' ? 'her' : 'you';
    const now = Date.now();

    lastPetBy[actor] = now;

    if (state?.pets && typeof state.pets === 'object') {
      state.pets.lastPetAt = now;
      state.pets.petsGiven = (Number(state.pets.petsGiven) || 0) + 1;
    }

    const otherTs = lastPetBy[other] || 0;
    const withinWindow = otherTs > 0 && now - otherTs <= DOUBLE_PET_WINDOW_MS;
    const cooledDown = now - lastDoubleBlissAt >= DOUBLE_BLISS_COOLDOWN_MS;

    if (withinWindow && cooledDown) {
      triggerDoublePetCelebration({ fromNet: Boolean(options.fromNet) });
      return { doubleBliss: true, speciesId: info.speciesId, petName: info.petName };
    }

    enterHappyReaction('happy', 2600);
    spawnFxParticles('pet');
    playSpeciesSound(info.meta.soundCue, 'pop');

    if (!options.silent) {
      emitToast(formatCareLine('pet', info.speciesId, info.petName));
    }

    if (!options.fromNet) {
      sendNetEvent('pet_action', {
        action: 'pet',
        who: actor,
        speciesId: info.speciesId,
        timestamp: now,
      });
    }

    return { doubleBliss: false, speciesId: info.speciesId, petName: info.petName };
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: feedCompanion(who, options = {})
  // --------------------------------------------------------------------------

  function feedCompanion(who, options = {}) {
    if (destroyed) return false;
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const actor = normalizeWho(who, state);
    const now = Date.now();

    if (state?.pets && typeof state.pets === 'object') {
      state.pets.lastFedAt = now;
      state.pets.treatsShared = (Number(state.pets.treatsShared) || 0) + 1;
    }

    enterHappyReaction('nom', 2800);
    spawnFxParticles('feed');
    playSpeciesSound(info.meta.soundCue, 'chime');

    if (!options.silent) {
      emitToast(formatCareLine('feed', info.speciesId, info.petName));
    }

    if (!options.fromNet) {
      sendNetEvent('pet_action', {
        action: 'feed',
        who: actor,
        speciesId: info.speciesId,
        timestamp: now,
      });
    }

    return true;
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: brushCompanion(who, options = {})
  // --------------------------------------------------------------------------

  function brushCompanion(who, options = {}) {
    if (destroyed) return false;
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const actor = normalizeWho(who, state);
    const now = Date.now();

    if (state?.pets && typeof state.pets === 'object') {
      state.pets.lastBrushedAt = now;
      state.pets.brushesGiven = (Number(state.pets.brushesGiven) || 0) + 1;
    }

    enterHappyReaction('sparkle', 2800);
    spawnFxParticles('brush');
    try {
      if (typeof sound?.paper === 'function') {
        sound.paper();
      }
    } catch {
      // Safe no-op
    }
    playSpeciesSound(info.meta.soundCue, 'chime');

    if (!options.silent) {
      emitToast(formatCareLine('brush', info.speciesId, info.petName));
    }

    if (!options.fromNet) {
      sendNetEvent('pet_action', {
        action: 'brush',
        who: actor,
        speciesId: info.speciesId,
        timestamp: now,
      });
    }

    return true;
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: renameCompanion(newName, who, options = {})
  // --------------------------------------------------------------------------

  function renameCompanion(newName, who, options = {}) {
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const actor = normalizeWho(who, state);
    const cleanName = sanitizePetName(newName, info.speciesId);

    if (state && typeof state === 'object') {
      if (!state.pets || typeof state.pets !== 'object') {
        state.pets = { activeId: info.speciesId, owned: [info.speciesId], names: {}, accessories: {} };
      }
      if (!state.pets.names || typeof state.pets.names !== 'object') {
        state.pets.names = {};
      }
      state.pets.names[info.speciesId] = cleanName;
    }

    enterHappyReaction('happy', 2200);
    spawnFxParticles('brush');
    playSpeciesSound('chime', 'pop');

    if (!options.silent) {
      emitToast(`${cleanName} perked right up at their cozy new name!`);
    }

    if (!options.fromNet) {
      sendNetEvent('pet_action', {
        action: 'rename',
        who: actor,
        speciesId: info.speciesId,
        newName: cleanName,
      });
    }

    return cleanName;
  }

  // --------------------------------------------------------------------------
  // PUBLIC METHOD: syncAfterRoomRender()
  // Re-binds live pet transform, pose, expression & classes after room SVG redraw
  // --------------------------------------------------------------------------

  function syncAfterRoomRender() {
    if (destroyed) return;
    ensurePetMotionStyles();
    cachedRoomSvg = null;
    actorElCache.clear();

    const state = safeGetState();
    const info = readActivePetInfo(state);
    const activeIds = readActivePetIds(state);
    const activeSet = new Set(activeIds);

    // Preserve live coordinates when switching primary focus so pets never teleport
    if (lastSpeciesId && lastSpeciesId !== info.speciesId && activeSet.has(lastSpeciesId)) {
      if (!state.ui.petStates || typeof state.ui.petStates !== 'object') {
        state.ui.petStates = {};
      }
      const prevSnap = {
        speciesId: lastSpeciesId,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        facing,
        pose,
        expr,
        aiState: aiState === 'walk' ? 'idle' : aiState,
        target: null,
        nextSwitchAt: Date.now() + randRange(2400, 6200),
        lastDepthY: Math.round(y),
        lastAccessoryId,
      };
      secondaryPets.set(lastSpeciesId, prevSnap);
      state.ui.petStates[lastSpeciesId] = { x: prevSnap.x, y: prevSnap.y, facing, pose, expr, aiState: prevSnap.aiState };
      const incomingRt = secondaryPets.get(info.speciesId);
      if (incomingRt && Number.isFinite(incomingRt.x) && Number.isFinite(incomingRt.y)) {
        x = incomingRt.x;
        y = incomingRt.y;
        facing = incomingRt.facing === -1 ? -1 : 1;
        pose = normalizePose(incomingRt.pose || pose);
      }
    }

    // Prune rested or promoted pets from secondaryPets and state.ui.petStates
    for (const sid of Array.from(secondaryPets.keys())) {
      if (!activeSet.has(sid) || sid === info.speciesId) {
        secondaryPets.delete(sid);
        if (state?.ui?.petStates && sid in state.ui.petStates) {
          delete state.ui.petStates[sid];
        }
      }
    }

    // Clamp live coordinates to active room's walkable floor bounds
    const roomChanged = info.roomId !== lastRoomId;
    if (roomChanged) {
      lastRoomId = info.roomId;
      stopWalkLoop();
      const roomSpawn = PET_ROOM_SPAWNS[info.roomId] || PET_ROOM_SPAWNS.bakery;
      const clampedSpawn = clampToWalkMesh(info.roomId, roomSpawn.x, roomSpawn.y, state);
      x = clampedSpawn.x;
      y = clampedSpawn.y;
      if (aiState === 'walk') {
        enterIdle(randRange(1800, 3600));
      }
    } else {
      const clamped = clampToWalkMesh(info.roomId, x, y, state);
      x = clamped.x;
      y = clamped.y;
    }

    const visualMismatch =
      info.speciesId !== lastSpeciesId ||
      info.accessoryId !== lastAccessoryId ||
      pose !== info.pose ||
      expr !== info.expr ||
      facing !== info.facing ||
      doubleBliss !== info.doubleBliss;

    writeUiPetSnapshot(state);

    const actor = getActorEl(info.speciesId);
    if (!actor) return;

    for (const sid of activeIds) {
      if (sid === info.speciesId) continue;
      const rt = ensureSecondaryPetRuntime(sid, state);
      const secEl = getActorEl(sid);
      if (secEl) {
        if (roomChanged) {
          const sp = PET_ROOM_SPAWNS[info.roomId] || PET_ROOM_SPAWNS.bakery;
          const off = PET_SPECIES_OFFSETS[sid] || { dx: -48, dy: -8 };
          const cl = clampToWalkMesh(info.roomId, sp.x + off.dx, sp.y + off.dy, state);
          rt.x = cl.x;
          rt.y = cl.y;
          rt.target = null;
          rt.aiState = 'idle';
        }
        secEl.setAttribute('transform', `translate(${rt.x.toFixed(1)} ${rt.y.toFixed(1)})`);
        secEl.setAttribute('data-depth-y', String(Math.round(rt.y)));
      }
    }
    if (activeIds.length > 1) {
      scheduleSecondaryTick(1800);
    } else {
      clearSecondaryTimer();
    }

    if (visualMismatch) {
      rerenderActorVisualInPlace();
    } else {
      applyActorTransformOnly();
      applyActorClasses(actor, info.speciesId);
    }
  }

  // --------------------------------------------------------------------------
  // NETWORK LISTENER REGISTRATION (HANDLES 'pet_double' & CO-OP PET ACTIONS)
  // --------------------------------------------------------------------------

  function registerNetListener(eventName, handler) {
    if (!net) return;
    try {
      if (typeof net.on === 'function') {
        const unsub = net.on(eventName, handler);
        if (typeof unsub === 'function') {
          netUnsubscribers.push(unsub);
        } else if (typeof net.off === 'function') {
          netUnsubscribers.push(() => net.off(eventName, handler));
        }
      } else if (typeof net.addEventListener === 'function') {
        net.addEventListener(eventName, handler);
        netUnsubscribers.push(() => net.removeEventListener(eventName, handler));
      }
    } catch {
      // Ignore incompatible net stubs
    }
  }

  registerNetListener('pet_double', () => {
    triggerDoublePetCelebration({ fromNet: true });
  });

  registerNetListener('pet_action', (payload) => {
    const data = payload?.detail || payload;
    if (!data || typeof data !== 'object') return;
    if (data.action === 'pet') {
      petCompanion(data.who || 'her', { fromNet: true, silent: false });
    } else if (data.action === 'feed') {
      feedCompanion(data.who || 'her', { fromNet: true, silent: false });
    } else if (data.action === 'brush') {
      brushCompanion(data.who || 'her', { fromNet: true, silent: false });
    } else if (data.action === 'rename' && data.newName) {
      renameCompanion(data.newName, data.who || 'her', { fromNet: true, silent: false });
    }
  });

  function reset() {
    secondaryPets.clear();
    actorElCache.clear();
    cachedRoomSvg = null;
    clearSecondaryTimer();
    clearFxTimers();
    if (squishRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(squishRafId);
      squishRafId = 0;
    }
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    stopWalkLoop();
    clearStateTimer();
    if (happyTimerId) {
      clearTimeout(happyTimerId);
      happyTimerId = null;
    }
    if (doubleBlissTimerId) {
      clearTimeout(doubleBlissTimerId);
      doubleBlissTimerId = null;
    }
    if (squishTimerId) {
      clearTimeout(squishTimerId);
      squishTimerId = null;
    }
    const state = safeGetState();
    const info = readActivePetInfo(state);
    const spawn = PET_ROOM_SPAWNS[info.roomId] || PET_ROOM_SPAWNS.bakery;
    const clampedSpawn = clampToWalkMesh(info.roomId, spawn.x, spawn.y, state);
    x = clampedSpawn.x;
    y = clampedSpawn.y;
    aiState = 'idle';
    pose = 'awake';
    expr = 'normal';
    facing = 1;
    doubleBliss = false;
    lastPetBy.you = 0;
    lastPetBy.her = 0;
    lastDoubleBlissAt = 0;
    lastRoomId = info.roomId;
    lastSpeciesId = info.speciesId;
    lastAccessoryId = info.accessoryId;
    if (state?.pets && typeof state.pets === 'object') {
      state.pets.doubleBliss = false;
    }
    writeUiPetSnapshot(state);
    if (!destroyed) {
      rerenderActorVisualInPlace();
      enterIdle(randRange(2200, 4400));
    }
  }

  function destroy() {
    destroyed = true;
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (squishRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(squishRafId);
      squishRafId = 0;
    }
    clearSecondaryTimer();
    clearFxTimers();
    secondaryPets.clear();
    actorElCache.clear();
    cachedRoomSvg = null;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    stopWalkLoop();
    clearStateTimer();
    if (happyTimerId) clearTimeout(happyTimerId);
    if (doubleBlissTimerId) clearTimeout(doubleBlissTimerId);
    if (squishTimerId) clearTimeout(squishTimerId);
    while (netUnsubscribers.length > 0) {
      const fn = netUnsubscribers.pop();
      try {
        fn();
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  // Kick off gentle autonomous wandering loop right away
  enterIdle(randRange(2200, 4400));
  if (readActivePetIds(safeGetState()).length > 1) {
    scheduleSecondaryTick(1800);
  }

  return {
    petCompanion,
    feedCompanion,
    brushCompanion,
    renameCompanion,
    syncAfterRoomRender,
    triggerDoublePetCelebration,
    getSnapshot,
    reset,
    destroy,
  };
}

// Honeycrumb Nook: Chibi Mochi Avatar, Duo Room Staging, Closet Stickers & Polaroid Vignettes
// Anti-Slop Kawaii Vector Art: Usagi Shima x Animal Crossing x Boba Story proportions
// Strict Rules: ZERO raw Unicode emojis, ZERO em-dashes, ZERO en-dashes. Warm #4A352A espresso outlines.

import {
  SKIN_TONES,
  HAIR_COLORS,
  ROOMS_CATALOG,
  ROOM_SPOTS,
  CLOSET_CATALOG,
  getRoomConfig,
  getSpotConfig,
  getSpotTierConfig,
} from './catalog.js';

const INK = '#4A352A';

export function ensureAvatarMotionStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('hc-avatar-motion-style')) return;
  const style = document.createElement('style');
  style.id = 'hc-avatar-motion-style';
  style.textContent = `
    @keyframes hc-eye-blink {
      0%, 92%, 100% { transform: scaleY(1); }
      95.5% { transform: scaleY(0.08); }
    }
    @keyframes hc-steam-drift {
      0%, 100% { transform: translateY(0px); opacity: 0.72; }
      50% { transform: translateY(-2.4px); opacity: 0.96; }
    }
    @keyframes hc-heart-bob {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-2.2px) scale(1.06); }
    }
    @keyframes hc-walk-bob {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-4.8px) rotate(-2.8deg); }
      50% { transform: translateY(0.5px) rotate(0deg); }
      75% { transform: translateY(-4.8px) rotate(2.8deg); }
    }
    @keyframes hc-leg-step-l {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-6.2px) rotate(20deg); }
      50% { transform: translateY(0px) rotate(0deg); }
      75% { transform: translateY(1.2px) rotate(-15deg); }
    }
    @keyframes hc-leg-step-r {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(1.2px) rotate(-15deg); }
      50% { transform: translateY(0px) rotate(0deg); }
      75% { transform: translateY(-6.2px) rotate(20deg); }
    }
    @keyframes hc-arm-swing-l {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-22deg); }
      50% { transform: rotate(0deg); }
      75% { transform: rotate(18deg); }
    }
    @keyframes hc-arm-swing-r {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(18deg); }
      50% { transform: rotate(0deg); }
      75% { transform: rotate(-22deg); }
    }
    @keyframes hc-shadow-pulse {
      0%, 100% { transform: scale(1, 1); }
      25% { transform: scale(0.86, 0.88); }
      50% { transform: scale(1, 1); }
      75% { transform: scale(0.86, 0.88); }
    }
    @keyframes hc-avatar-hop {
      0% { transform: translateY(0px) scale(1, 1); }
      22% { transform: translateY(2.5px) scale(1.07, 0.92); }
      55% { transform: translateY(-14px) scale(0.95, 1.07); }
      80% { transform: translateY(1.8px) scale(1.03, 0.97); }
      100% { transform: translateY(0px) scale(1, 1); }
    }
    @keyframes hc-avatar-twirl {
      0% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
      25% { transform: translateY(-10px) rotate(-6deg) scale(1.05, 0.96); }
      55% { transform: translateY(-14px) rotate(6deg) scale(0.97, 1.05); }
      80% { transform: translateY(1.8px) rotate(-2deg) scale(1.04, 0.96); }
      100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
    }
    @keyframes hc-duet-hug-l {
      0%, 100% { transform: translateX(0px) rotate(0deg); }
      45%, 65% { transform: translateX(5px) rotate(6deg) scale(1.03, 0.98); }
    }
    @keyframes hc-duet-hug-r {
      0%, 100% { transform: translateX(0px) rotate(0deg); }
      45%, 65% { transform: translateX(-5px) rotate(-6deg) scale(1.03, 0.98); }
    }
    @keyframes hc-duet-boop-l {
      0%, 100% { transform: translateX(0px) rotate(0deg); }
      40% { transform: translateX(6px) translateY(-2px) rotate(7deg); }
      70% { transform: translateX(2px) rotate(2deg); }
    }
    @keyframes hc-duet-boop-r {
      0%, 100% { transform: translateX(0px) rotate(0deg); }
      42% { transform: translateX(3px) translateY(-4px) rotate(-8deg); }
      72% { transform: translateX(0px) rotate(1deg); }
    }
    @keyframes hc-duet-highfive {
      0%, 100% { transform: translateY(0px) scale(1, 1); }
      28% { transform: translateY(2px) scale(1.06, 0.93); }
      56% { transform: translateY(-12px) scale(0.96, 1.06); }
      82% { transform: translateY(1px) scale(1.02, 0.98); }
    }
    @keyframes hc-duet-dance {
      0%, 100% { transform: translateY(0px) rotate(-5deg); }
      25% { transform: translateY(-6px) rotate(0deg) scale(0.97, 1.04); }
      50% { transform: translateY(0px) rotate(5deg); }
      75% { transform: translateY(-6px) rotate(0deg) scale(0.97, 1.04); }
    }
    @keyframes hc-duet-tea {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-2px) rotate(3.2deg); }
    }
    @keyframes hc-duet-pop {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-3px) scale(1.08); }
    }
    .eye-blink {
      transform-box: fill-box;
      transform-origin: 50% 55%;
      animation: hc-eye-blink 4.4s ease-in-out infinite;
    }
    .partner-her .eye-blink {
      animation-delay: 1.85s;
    }
    .steam-wisp {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-steam-drift 2.8s ease-in-out infinite;
    }
    .floating-heart {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-heart-bob 2.2s ease-in-out infinite;
    }
    .chibi-walk-rig {
      transform-box: fill-box;
      transform-origin: 50% 95%;
    }
    .chibi-leg-left,
    .chibi-leg-right {
      transform-box: fill-box;
      transform-origin: 50% 10%;
    }
    .arm-left {
      transform-box: fill-box;
      transform-origin: 85% 18%;
    }
    .arm-right {
      transform-box: fill-box;
      transform-origin: 15% 18%;
    }
    .chibi-ground-shadow {
      transform-box: fill-box;
      transform-origin: center;
    }
    .is-walking .chibi-walk-rig,
    .chibi-walk-rig.is-walking {
      animation: hc-walk-bob 0.36s ease-in-out infinite;
    }
    .is-walking .chibi-leg-left,
    .chibi-walk-rig.is-walking .chibi-leg-left {
      animation: hc-leg-step-l 0.36s ease-in-out infinite;
    }
    .is-walking .chibi-leg-right,
    .chibi-walk-rig.is-walking .chibi-leg-right {
      animation: hc-leg-step-r 0.36s ease-in-out infinite;
    }
    .is-walking .arm-left,
    .chibi-walk-rig.is-walking .arm-left {
      animation: hc-arm-swing-l 0.36s ease-in-out infinite;
    }
    .is-walking .arm-right,
    .chibi-walk-rig.is-walking .arm-right {
      animation: hc-arm-swing-r 0.36s ease-in-out infinite;
    }
    .is-walking .chibi-ground-shadow {
      animation: hc-shadow-pulse 0.36s ease-in-out infinite;
    }
    .diorama-stage .coop-actor[data-action="tap-avatar"].is-hopping,
    .diorama-stage .coop-actor[data-action="tap-avatar"].is-twirling,
    .diorama-stage .coop-actor[data-action="tap-avatar"].is-walking,
    .diorama-stage [data-avatar-actor].is-walking {
      animation: none !important;
    }
    .coop-actor-motion {
      transform-box: fill-box;
      transform-origin: center bottom;
    }
    .coop-actor.is-hopping .coop-actor-motion,
    .coop-actor-motion.is-hopping {
      animation: hc-avatar-hop 0.52s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .coop-actor.is-twirling .coop-actor-motion,
    .coop-actor-motion.is-twirling {
      animation: hc-avatar-twirl 0.62s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .coop-actor.duet-hug-left .coop-actor-motion {
      animation: hc-duet-hug-l 1.5s ease-in-out infinite;
    }
    .coop-actor.duet-hug-right .coop-actor-motion {
      animation: hc-duet-hug-r 1.5s ease-in-out infinite;
    }
    .coop-actor.duet-boop-left .coop-actor-motion {
      animation: hc-duet-boop-l 1.2s ease-in-out infinite;
    }
    .coop-actor.duet-boop-right .coop-actor-motion {
      animation: hc-duet-boop-r 1.2s ease-in-out infinite;
    }
    .coop-actor.duet-highfive .coop-actor-motion {
      animation: hc-duet-highfive 0.95s ease-in-out infinite;
    }
    .coop-actor.duet-dance .coop-actor-motion {
      animation: hc-duet-dance 0.84s ease-in-out infinite;
    }
    .coop-actor.duet-dance-alt .coop-actor-motion {
      animation: hc-duet-dance 0.84s ease-in-out 0.42s infinite;
    }
    .coop-actor.duet-tea .coop-actor-motion {
      animation: hc-duet-tea 1.6s ease-in-out infinite;
    }
    .duo-duet-fx {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-duet-pop 1.35s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .eye-blink,
      .steam-wisp,
      .floating-heart,
      .chibi-walk-rig,
      .chibi-ground-shadow,
      .chibi-leg-left,
      .chibi-leg-right,
      .arm-left,
      .arm-right,
      .coop-actor-motion,
      .duo-duet-fx {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

ensureAvatarMotionStyles();

let uidSeq = 0;
function nextUid(prefix) {
  uidSeq += 1;
  return `${prefix}_${uidSeq}`;
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSkin(skinId) {
  return SKIN_TONES.find((s) => s.id === skinId) || SKIN_TONES[0];
}

function getHairColor(colorId) {
  return HAIR_COLORS.find((c) => c.id === colorId) || HAIR_COLORS[0];
}

const DEFAULT_LOOKS = {
  you: {
    skin: 'peach',
    hairColor: 'espresso',
    hair: 'hair_fluffy_crop',
    outfit: 'out_cream_knit',
    hat: 'hat_none',
    prop: 'prop_warm_matcha',
  },
  her: {
    skin: 'warm',
    hairColor: 'chestnut',
    hair: 'hair_cinnamon_bun',
    outfit: 'out_baker_apron',
    hat: 'hat_strawberry_clip',
    prop: 'prop_croissant',
  },
};

function normalizeLook(look, who = 'you') {
  const base = DEFAULT_LOOKS[who] || DEFAULT_LOOKS.you;
  const src = look && typeof look === 'object' ? look : {};
  return {
    skin: src.skin || base.skin,
    hairColor: src.hairColor || base.hairColor,
    hair: src.hair || base.hair,
    outfit: src.outfit || base.outfit,
    hat: src.hat || base.hat,
    prop: src.prop || base.prop,
  };
}

function isFullCrownHat(hatId) {
  return (
    hatId === 'hat_cozy_beanie' ||
    hatId === 'hat_baker_toque' ||
    hatId === 'hat_durian_crown' ||
    hatId === 'hat_frog_beret' ||
    hatId === 'hat_chef_beret_rose' ||
    hatId === 'hat_sleepy_nightcap'
  );
}

// ---------------------------------------------------------------------------
// Shared Mini Vector Motifs (Hearts, Sparkles, Steam, Sticker Bubbles)
// ---------------------------------------------------------------------------

function heartPath(cx, cy, size = 1) {
  const s = size;
  return `M ${cx} ${cy + 4.4 * s}
    C ${cx - 6.8 * s} ${cy + 0.2 * s}, ${cx - 6.8 * s} ${cy - 5.2 * s}, ${cx - 3.1 * s} ${cy - 5.2 * s}
    C ${cx - 1.1 * s} ${cy - 5.2 * s}, ${cx} ${cy - 3.5 * s}, ${cx} ${cy - 2.3 * s}
    C ${cx} ${cy - 3.5 * s}, ${cx + 1.1 * s} ${cy - 5.2 * s}, ${cx + 3.1 * s} ${cy - 5.2 * s}
    C ${cx + 6.8 * s} ${cy - 5.2 * s}, ${cx + 6.8 * s} ${cy + 0.2 * s}, ${cx} ${cy + 4.4 * s} Z`;
}

function renderHeart(cx, cy, size = 1, fill = '#F58597', strokeWidth = 1.8) {
  return `
    <g>
      <path d="${heartPath(cx, cy, size)}" fill="${fill}" stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" />
      <ellipse cx="${(cx - 2.1 * size).toFixed(1)}" cy="${(cy - 2.2 * size).toFixed(1)}" rx="${(1.1 * size).toFixed(1)}" ry="${(0.7 * size).toFixed(1)}" transform="rotate(-25 ${(cx - 2.1 * size).toFixed(1)} ${(cy - 2.2 * size).toFixed(1)})" fill="#FFF8F8" opacity="0.85" />
    </g>
  `;
}

function renderSparkle(cx, cy, r = 5, fill = '#FFF5C2', stroke = INK, strokeWidth = 1.3) {
  const ir = r * 0.32;
  const d = [
    `M ${cx} ${cy - r}`,
    `Q ${cx + ir * 0.35} ${cy - ir * 0.35} ${cx + r} ${cy}`,
    `Q ${cx + ir * 0.35} ${cy + ir * 0.35} ${cx} ${cy + r}`,
    `Q ${cx - ir * 0.35} ${cy + ir * 0.35} ${cx - r} ${cy}`,
    `Q ${cx - ir * 0.35} ${cy - ir * 0.35} ${cx} ${cy - r} Z`,
  ].join(' ');
  return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"` : ''} />`;
}

// ---------------------------------------------------------------------------
// 1. Hair Layers (4 Hand-Drawn Styles)
// ---------------------------------------------------------------------------

function renderHairBack(hairId, hc) {
  switch (hairId) {
    case 'hair_wavy_bob':
      return `
        <g class="hair-back hair-wavy-bob">
          <path d="M 27 42
            C 17 50, 14 66, 17 81
            C 14 89, 21 98, 32 95
            C 39 98, 50 97, 60 97
            C 70 97, 81 98, 88 95
            C 99 98, 106 89, 103 81
            C 106 66, 103 50, 93 42
            C 86 24, 34 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 21 75 C 20 84, 26 90, 32 88" fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.55" />
          <path d="M 99 75 C 100 84, 94 90, 88 88" fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.55" />
        </g>
      `;

    case 'hair_twin_puffs':
      return `
        <g class="hair-back hair-twin-puffs">
          <!-- Soft nape cradle -->
          <path d="M 26 44 C 20 56, 21 77, 34 86 L 86 86 C 99 77, 100 56, 94 44 C 86 24, 34 24, 26 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Left cozy low puff -->
          <path d="M 24 61 C 12 60, 6 69, 9 79 C 11 87, 21 90, 29 84 C 33 78, 32 65, 24 61 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 14 70 C 13 65, 19 64, 22 67" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
          <!-- Left apricot hair tie -->
          <ellipse cx="26" cy="70" rx="3.2" ry="5.2" transform="rotate(14 26 70)" fill="#F6B89A" stroke="${INK}" stroke-width="2" />
          <!-- Right cozy low puff -->
          <path d="M 96 61 C 108 60, 114 69, 111 79 C 109 87, 99 90, 91 84 C 87 78, 88 65, 96 61 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 106 70 C 107 65, 101 64, 98 67" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
          <!-- Right apricot hair tie -->
          <ellipse cx="94" cy="70" rx="3.2" ry="5.2" transform="rotate(-14 94 70)" fill="#F6B89A" stroke="${INK}" stroke-width="2" />
        </g>
      `;

    case 'hair_cinnamon_bun':
      return `
        <g class="hair-back hair-cinnamon-bun">
          <path d="M 27 42 C 21 52, 21 69, 27 78 C 34 86, 86 86, 93 78 C 99 69, 99 52, 93 42 C 85 24, 35 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_fluffy_crop':
    default:
      return `
        <g class="hair-back hair-fluffy-crop">
          <path d="M 25 43
            C 18 51, 17 64, 21 73
            C 18 76, 21 82, 29 81
            L 91 81
            C 99 82, 102 76, 99 73
            C 103 64, 102 51, 95 43
            C 88 24, 32 24, 25 43 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;
  }
}

function renderHairFront(hairId, hc, hatId = 'hat_none') {
  const underFullHat = isFullCrownHat(hatId);

  switch (hairId) {
    case 'hair_wavy_bob':
      return `
        <g class="hair-front hair-wavy-bob">
          <!-- Crown cap & curtain-swept bangs -->
          <path d="M 22 61
            C 19 42, 34 24, 60 24
            C 86 24, 101 42, 98 61
            C 99 70, 96 77, 91 80
            C 94 69, 93 57, 87 49
            C 81 53, 71 52, 62 46
            C 56 54, 42 56, 33 50
            C 27 58, 26 69, 29 80
            C 24 77, 21 70, 22 61 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Subtle parting line -->
          <path d="M 61 30 Q 62 39 62 46" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />
          <!-- Twin glossy kawaii halo highlights -->
          <path d="M 35 42 C 41 34, 51 33, 55 36" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 68 36 C 74 33, 83 36, 87 42" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_cinnamon_bun':
      return `
        <g class="hair-front hair-cinnamon-bun">
          ${underFullHat ? '' : `
            <!-- High puffy swirled cinnamon bun -->
            <path d="M 43 27
              C 40 16, 48 6, 60 6
              C 72 6, 80 16, 77 27
              C 73 32, 47 32, 43 27 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
            <!-- Cinnamon swirl highlight & curl -->
            <path d="M 52 14 C 56 10, 66 10, 69 16 C 70 20, 65 23, 60 22 C 56 21, 56 17, 60 16"
              fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />
            <path d="M 50 18 C 53 12, 65 11, 70 17" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0.45" />
          `}
          <!-- Smooth tidy bangs with side wisps -->
          <path d="M 23 59
            C 21 40, 36 25, 60 25
            C 84 25, 99 40, 97 59
            C 97 65, 95 70, 92 73
            C 93 64, 91 54, 86 48
            C 80 54, 73 53, 68 47
            C 63 54, 54 55, 48 48
            C 43 54, 37 54, 34 48
            C 29 54, 27 64, 28 73
            C 25 70, 23 65, 23 59 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Glossy highlights -->
          <path d="M 36 40 C 43 33, 52 32, 57 34" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          <path d="M 67 34 C 74 33, 81 36, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          ${underFullHat ? '' : `
            <!-- Cream ribbon bow nestled at base of cinnamon bun -->
            <g class="cinnamon-bow">
              <!-- Ribbon tails -->
              <path d="M 56 28 Q 49 34 47 38" fill="none" stroke="#F4DFC2" stroke-width="4.2" stroke-linecap="round" />
              <path d="M 56 28 Q 49 34 47 38" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
              <path d="M 64 28 Q 71 34 73 38" fill="none" stroke="#F4DFC2" stroke-width="4.2" stroke-linecap="round" />
              <path d="M 64 28 Q 71 34 73 38" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
              <!-- Left bow loop -->
              <path d="M 58 26 C 50 20, 44 25, 46 30 C 48 34, 55 31, 58 28 Z"
                fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
              <!-- Right bow loop -->
              <path d="M 62 26 C 70 20, 76 25, 74 30 C 72 34, 65 31, 62 28 Z"
                fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
              <!-- Center knot -->
              <ellipse cx="60" cy="27.2" rx="4.2" ry="3.4" fill="#FBEBD2" stroke="${INK}" stroke-width="2" />
            </g>
          `}
        </g>
      `;

    case 'hair_twin_puffs':
      return `
        <g class="hair-front hair-twin-puffs">
          <!-- Cozy center-parted rounded bangs & cheek locks -->
          <path d="M 22 60
            C 20 40, 35 24, 60 24
            C 85 24, 100 40, 98 60
            C 98 66, 95 72, 91 75
            C 92 65, 90 55, 85 49
            C 79 55, 67 55, 60 47
            C 53 55, 41 55, 35 49
            C 30 55, 28 65, 29 75
            C 25 72, 22 66, 22 60 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Center part tick -->
          <path d="M 60 32 L 60 47" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" opacity="0.6" />
          <!-- Glossy curved highlights -->
          <path d="M 35 41 C 41 33, 50 32, 54 35" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 35 C 71 32, 80 34, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_fluffy_crop':
    default:
      return `
        <g class="hair-front hair-fluffy-crop">
          ${underFullHat ? '' : `
            <!-- Playful soft ahoge tuft on top -->
            <path d="M 57 25 C 57 17, 65 14, 68 20 C 65 20, 62 22, 62 26"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
          `}
          <!-- Fluffy feathered crop bangs -->
          <path d="M 22 60
            C 19 42, 32 23, 60 23
            C 88 23, 101 42, 98 60
            C 98 65, 95 70, 91 71
            C 93 62, 92 54, 87 49
            C 82 54, 77 54, 73 48
            C 69 55, 62 56, 57 48
            C 52 55, 44 55, 40 48
            C 36 53, 32 53, 29 50
            C 26 55, 27 63, 29 71
            C 25 70, 22 65, 22 60 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Glossy fluffy highlights -->
          <path d="M 35 39 C 42 32, 50 31, 56 33" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 33 C 74 32, 82 35, 86 40" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <circle cx="48" cy="39" r="1.7" fill="${hc.hi}" opacity="0.7" />
        </g>
      `;
  }
}

// ---------------------------------------------------------------------------
// 2. Ground Shadow, Legs, Shoes & Cozy Seated Forward-Sole Ovals
// ---------------------------------------------------------------------------

function renderGroundShadow(seated) {
  if (seated) {
    return `<ellipse class="chibi-ground-shadow" cx="60" cy="134" rx="28" ry="5.5" fill="#6E4B39" opacity="0.16" />`;
  }
  return `<ellipse class="chibi-ground-shadow" cx="60" cy="138.5" rx="26" ry="5.5" fill="#6E4B39" opacity="0.16" />`;
}

function getFootwearPalette(outfitId) {
  switch (outfitId) {
    case 'out_cloud_pajamas':
      return { shoeMain: '#FFF4E4', shoeShade: '#E4D4BE', sockFill: '#DCE7FA', solePad: '#F3DFC8', cuffColor: '' };
    case 'out_raincoat_duck':
      return { shoeMain: '#F59E4C', shoeShade: '#D67C2C', sockFill: '#FFE066', solePad: '#FBE5B8', cuffColor: '#FFF3BF' };
    case 'out_sakura_kimono':
      return { shoeMain: '#D99E72', shoeShade: '#B67B50', sockFill: '#FFFDF8', solePad: '#F5DFC4', cuffColor: '#E87A88' };
    case 'out_starry_hoodie':
      return { shoeMain: '#5B6799', shoeShade: '#424C75', sockFill: '#DCE5FA', solePad: '#FFE588', cuffColor: '#FFE588' };
    default:
      return { shoeMain: '#8D5B43', shoeShade: '#704531', sockFill: '#FFF8EE', solePad: '#EED6BC', cuffColor: '' };
  }
}

function renderLegsAndShoes(outfitId, seated) {
  const { shoeMain, shoeShade, sockFill, solePad, cuffColor } = getFootwearPalette(outfitId);

  if (seated) {
    return `
      <g class="chibi-legs-seated">
        <!-- Left stubby seated leg & forward-facing oval sole -->
        <g class="chibi-leg-left" transform="rotate(-11 45 128)">
          <rect x="37" y="116" width="16" height="12" rx="6" fill="${sockFill}" stroke="${INK}" stroke-width="2.2" />
          <ellipse cx="45" cy="129.5" rx="9.5" ry="7.6" fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" />
          <ellipse cx="45" cy="130.3" rx="6.2" ry="4.7" fill="${solePad}" stroke="${INK}" stroke-width="1.5" />
          <path d="M 41.5 130.5 Q 45 132.6 48.5 130.5" fill="none" stroke="${shoeShade}" stroke-width="1.3" stroke-linecap="round" opacity="0.6" />
        </g>
        <!-- Right stubby seated leg & forward-facing oval sole -->
        <g class="chibi-leg-right" transform="rotate(11 75 128)">
          <rect x="67" y="116" width="16" height="12" rx="6" fill="${sockFill}" stroke="${INK}" stroke-width="2.2" />
          <ellipse cx="75" cy="129.5" rx="9.5" ry="7.6" fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" />
          <ellipse cx="75" cy="130.3" rx="6.2" ry="4.7" fill="${solePad}" stroke="${INK}" stroke-width="1.5" />
          <path d="M 71.5 130.5 Q 75 132.6 78.5 130.5" fill="none" stroke="${shoeShade}" stroke-width="1.3" stroke-linecap="round" opacity="0.6" />
        </g>
      </g>
    `;
  }

  const cuffLeft = cuffColor
    ? `<path d="M 42.5 126.2 L 53 126.2" stroke="${cuffColor}" stroke-width="2.6" stroke-linecap="round" />`
    : '';
  const cuffRight = cuffColor
    ? `<path d="M 67 126.2 L 77.5 126.2" stroke="${cuffColor}" stroke-width="2.6" stroke-linecap="round" />`
    : '';

  return `
    <g class="chibi-legs-standing">
      <g class="chibi-leg-left">
        <!-- Left sock & rounded loaf shoe -->
        <rect x="42.5" y="121" width="10.5" height="11" rx="4.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
        ${cuffLeft}
        <path d="M 38 134 C 38 127.5, 54 127.5, 54 134 C 54 138.5, 38 138.5, 38 134 Z"
          fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 41 135.8 Q 46 137.4 51 135.8" fill="none" stroke="${shoeShade}" stroke-width="1.7" stroke-linecap="round" />
        <ellipse cx="43.5" cy="131.5" rx="2.3" ry="1.1" fill="#FFFDF7" opacity="0.45" />
      </g>
      <g class="chibi-leg-right">
        <!-- Right sock & rounded loaf shoe -->
        <rect x="67" y="121" width="10.5" height="11" rx="4.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
        ${cuffRight}
        <path d="M 66 134 C 66 127.5, 82 127.5, 82 134 C 82 138.5, 66 138.5, 66 134 Z"
          fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 69 135.8 Q 74 137.4 79 135.8" fill="none" stroke="${shoeShade}" stroke-width="1.7" stroke-linecap="round" />
        <ellipse cx="71.5" cy="131.5" rx="2.3" ry="1.1" fill="#FFFDF7" opacity="0.45" />
      </g>
    </g>
  `;
}

// ---------------------------------------------------------------------------
// 3. Sleeves, Mitten Paws & 8 Cozy Bell-Shaped Outfits
// ---------------------------------------------------------------------------

function getSleevePalette(outfitId) {
  switch (outfitId) {
    case 'out_baker_apron':
      return { fill: '#98C379', shade: '#7EA962', cuff: '#FFF8EE' };
    case 'out_gingham_overalls':
      return { fill: '#FFF6E8', shade: '#EFE0CA', cuff: '#F3B4BC' };
    case 'out_matcha_cardigan':
      return { fill: '#E08E6D', shade: '#C77554', cuff: '#B96848' };
    case 'out_cloud_pajamas':
      return { fill: '#B9CCF0', shade: '#9BB1DE', cuff: '#FFF9EE' };
    case 'out_raincoat_duck':
      return { fill: '#FFE066', shade: '#E8C446', cuff: '#F59E4C' };
    case 'out_sakura_kimono':
      return { fill: '#FAD4DC', shade: '#E5B4BF', cuff: '#FFF6F8' };
    case 'out_starry_hoodie':
      return { fill: '#5B6799', shade: '#46517D', cuff: '#7582B8' };
    case 'out_cream_knit':
    default:
      return { fill: '#FFF3DF', shade: '#EFDBBE', cuff: '#F2DCBC' };
  }
}

function renderArmsAndPaws(outfitId, skin, { hasProp = false, expression = 'normal', hidePaws = false, propMarkup = '' } = {}) {
  const sl = getSleevePalette(outfitId);
  const cheerfulLift = expression === 'happy' || expression === 'blush' || expression === 'celebrate';

  const leftArm = cheerfulLift
    ? `
      <g class="arm-left">
        <path d="M 40 90 C 31 92, 24 98, 25 106 C 26 111, 33 111, 37 107 L 42 100 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 26.5 104 Q 31 107 35 104" fill="none" stroke="${sl.cuff}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 26.5 104 Q 31 107 35 104" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
        ${hidePaws ? '' : `<ellipse cx="28" cy="108.5" rx="5.4" ry="4.9" fill="${skin.fill}" stroke="${INK}" stroke-width="2.3" />`}
      </g>
    `
    : `
      <g class="arm-left">
        <path d="M 41 90 C 32 94, 27 103, 29 111 C 31 115, 37 114, 39 109 L 43 100 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 29.8 109 Q 34 111 38 108.5" fill="none" stroke="${sl.cuff}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 29.8 109 Q 34 111 38 108.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
        ${hidePaws ? '' : `<ellipse cx="32.5" cy="113" rx="5.2" ry="4.8" fill="${skin.fill}" stroke="${INK}" stroke-width="2.3" />`}
      </g>
    `;

  const rightArm = hasProp
    ? `
      <g class="arm-right arm-holding">
        <path d="M 79 90 C 88 92, 95 98, 93 106 C 91 110, 85 110, 82 105 L 77 99 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 84.5 104 Q 88.5 106.8 92.5 104" fill="none" stroke="${sl.cuff}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 84.5 104 Q 88.5 106.8 92.5 104" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
        ${hidePaws ? '' : `<ellipse cx="90.5" cy="107.8" rx="5.4" ry="5" fill="${skin.fill}" stroke="${INK}" stroke-width="2.3" />`}
        ${propMarkup}
      </g>
    `
    : cheerfulLift
      ? `
        <g class="arm-right">
          <path d="M 80 90 C 89 92, 96 98, 95 106 C 94 111, 87 111, 83 107 L 78 100 Z"
            fill="${sl.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 85 104 Q 89 107 93.5 104" fill="none" stroke="${sl.cuff}" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 85 104 Q 89 107 93.5 104" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          ${hidePaws ? '' : `<ellipse cx="92" cy="108.5" rx="5.4" ry="4.9" fill="${skin.fill}" stroke="${INK}" stroke-width="2.3" />`}
        </g>
      `
      : `
        <g class="arm-right">
          <path d="M 79 90 C 88 94, 93 103, 91 111 C 89 115, 83 114, 81 109 L 77 100 Z"
            fill="${sl.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 82 108.5 Q 86 111 90.2 109" fill="none" stroke="${sl.cuff}" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 82 108.5 Q 86 111 90.2 109" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          ${hidePaws ? '' : `<ellipse cx="87.5" cy="113" rx="5.2" ry="4.8" fill="${skin.fill}" stroke="${INK}" stroke-width="2.3" />`}
        </g>
      `;

  return { leftArm, rightArm };
}

function renderOutfitTorso(outfitId) {
  switch (outfitId) {
    case 'out_baker_apron':
      return `
        <g class="outfit-torso out-baker-apron">
          <!-- Sage baker smock bell silhouette -->
          <path d="M 43 85
            C 38 97, 34 114, 34 123
            C 45 127, 75 127, 86 123
            C 86 114, 82 97, 77 85 Z"
            fill="#98C379" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft side shading -->
          <path d="M 76 88 C 80 100, 83 113, 83.5 121.5 Q 78 123 73 123.5 C 74 110, 74 96, 72 88 Z"
            fill="#7EA962" opacity="0.45" />
          <!-- Cream bib apron straps -->
          <path d="M 47.5 86 L 46 104 M 72.5 86 L 74 104" fill="none" stroke="#FFF8EE" stroke-width="4.2" stroke-linecap="round" />
          <path d="M 47.5 86 L 46 104 M 72.5 86 L 74 104" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
          <!-- Cream ruffled apron bib & skirt -->
          <path d="M 46 95
            L 74 95
            L 75 104
            C 80 107, 82 117, 81 124
            Q 75.5 127 70 124.5
            Q 65 127.5 60 124.8
            Q 55 127.5 50 124.5
            Q 44.5 127 39 124
            C 38 117, 40 107, 45 104 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Apron waistband & subtle shadow -->
          <path d="M 43.5 104.5 Q 60 107.2 76.5 104.5" fill="none" stroke="#E4D2BA" stroke-width="3" stroke-linecap="round" />
          <path d="M 44 104.5 Q 60 107 76 104.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          <!-- Front apron pocket with stitched coral heart -->
          <path d="M 51 110 L 69 110 L 69 117 C 69 121, 51 121, 51 117 Z"
            fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          ${renderHeart(60, 115.3, 0.62, '#F27D8C', 1.3)}
          <!-- Sweet cream Peter Pan collar -->
          <path d="M 45 86 C 46 93, 55 94, 60 89 C 65 94, 74 93, 75 86 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
        </g>
      `;

    case 'out_gingham_overalls': {
      const clipId = nextUid('gingham_clip');
      return `
        <g class="outfit-torso out-gingham-overalls">
          <defs>
            <clipPath id="${clipId}">
              <path d="M 44 96 L 76 96 C 81 106, 85 116, 85 123 C 73 127, 47 127, 35 123 C 35 116, 39 106, 44 96 Z" />
            </clipPath>
          </defs>
          <!-- Cream puff-sleeve blouse base -->
          <path d="M 43 85
            C 38 97, 35 113, 35 123
            C 47 127, 73 127, 85 123
            C 85 113, 82 97, 77 85 Z"
            fill="#FFF6E8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Berry gingham overalls body -->
          <path d="M 44 96
            L 76 96
            C 81 106, 85 116, 85 123
            C 73 127, 47 127, 35 123
            C 35 116, 39 106, 44 96 Z"
            fill="#E899A2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Subtle picnic gingham weave lines clipped cleanly inside overalls -->
          <g clip-path="url(#${clipId})" opacity="0.42">
            <rect x="35" y="102" width="50" height="5" fill="#D27682" />
            <rect x="35" y="113" width="50" height="5" fill="#D27682" />
            <rect x="44" y="95" width="5.5" height="33" fill="#D27682" />
            <rect x="57.2" y="95" width="5.5" height="33" fill="#D27682" />
            <rect x="70.5" y="95" width="5.5" height="33" fill="#D27682" />
          </g>
          <!-- Re-ink overalls top bib border & center pocket -->
          <path d="M 44 96 L 76 96 C 81 106, 85 116, 85 123 C 73 127, 47 127, 35 123 C 35 116, 39 106, 44 96 Z"
            fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Overall straps -->
          <path d="M 46 86 L 46 98.5 M 74 86 L 74 98.5" fill="none" stroke="#E899A2" stroke-width="5.6" stroke-linecap="round" />
          <path d="M 43.4 86 L 43.4 98.5 M 48.6 86 L 48.6 98.5 M 71.4 86 L 71.4 98.5 M 76.6 86 L 76.6 98.5"
            fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <!-- Chest pocket with tiny cream stitch -->
          <path d="M 52.5 103 L 67.5 103 L 67.5 110 C 67.5 113.5, 52.5 113.5, 52.5 110 Z"
            fill="#F1AEB6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <!-- Center seam & tiny pant cuff split -->
          <path d="M 60 116 L 60 125.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <!-- Gleaming round brass buttons -->
          <circle cx="46" cy="98.5" r="3.4" fill="#F3C257" stroke="${INK}" stroke-width="1.8" />
          <circle cx="45" cy="97.5" r="1" fill="#FFF7D1" />
          <circle cx="74" cy="98.5" r="3.4" fill="#F3C257" stroke="${INK}" stroke-width="1.8" />
          <circle cx="73" cy="97.5" r="1" fill="#FFF7D1" />
          <!-- Tiny scalloped blouse collar -->
          <path d="M 49 86 Q 54.5 91.5 60 88.5 Q 65.5 91.5 71 86" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
        </g>
      `;
    }

    case 'out_matcha_cardigan':
      return `
        <g class="outfit-torso out-matcha-cardigan">
          <!-- Warm caramel cardigan bell silhouette -->
          <path d="M 43 85
            C 37 97, 34 114, 34 123.5
            C 46 127, 74 127, 86 123.5
            C 86 114, 83 97, 77 85 Z"
            fill="#E08E6D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft cardigan bottom rib band -->
          <path d="M 34.5 119 Q 60 122.2 85.5 119 L 86 123.5 C 74 127, 46 127, 34 123.5 Z"
            fill="#CA7857" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <!-- Inner cream shirt V-neck & subtle matcha collar peek -->
          <path d="M 49 85 L 60 100 L 71 85 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 52 86.5 Q 60 91 68 86.5" fill="none" stroke="#96BD7B" stroke-width="2.4" stroke-linecap="round" />
          <!-- Center placket opening -->
          <path d="M 60 100 L 60 125.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
          <!-- Cozy cardigan patch pockets -->
          <rect x="39.5" y="109" width="11" height="8.5" rx="3" fill="#D58261" stroke="${INK}" stroke-width="1.7" />
          <rect x="69.5" y="109" width="11" height="8.5" rx="3" fill="#D58261" stroke="${INK}" stroke-width="1.7" />
          <!-- Three wooden duffle toggles with cream rope loops -->
          <g class="cardigan-toggles">
            <path d="M 53.5 102.5 L 66.5 102.5 M 53.5 110 L 66.5 110 M 53.5 117.5 L 66.5 117.5"
              fill="none" stroke="#FFF3DF" stroke-width="2.4" stroke-linecap="round" />
            <rect x="55.5" y="100.3" width="9" height="4.4" rx="2.2" fill="#8C582E" stroke="${INK}" stroke-width="1.6" />
            <rect x="55.5" y="107.8" width="9" height="4.4" rx="2.2" fill="#8C582E" stroke="${INK}" stroke-width="1.6" />
            <rect x="55.5" y="115.3" width="9" height="4.4" rx="2.2" fill="#8C582E" stroke="${INK}" stroke-width="1.6" />
          </g>
        </g>
      `;

    case 'out_cloud_pajamas':
      return `
        <g class="outfit-torso out-cloud-pajamas">
          <!-- Blueberry cloud-soft loungewear silhouette -->
          <path d="M 43 85
            C 37 97, 34 114, 34 123.5
            C 46 127, 74 127, 86 123.5
            C 86 114, 83 97, 77 85 Z"
            fill="#B9CCF0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft lower loungewear shadow -->
          <path d="M 75 88 C 79 100, 82 113, 83 122 Q 77 124 72 124.5 C 74 111, 73 98, 71 88 Z"
            fill="#9BB2DF" opacity="0.5" />
          <!-- Cream piping hem & center placket -->
          <path d="M 35 120.5 Q 60 123.6 85 120.5" fill="none" stroke="#FFF9EE" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 60 91 L 60 125.3" fill="none" stroke="#FFF9EE" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 60 91 L 60 125.3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
          <!-- Rounded pajama camp collar with cream trim -->
          <path d="M 44 86 C 45 94, 55 95, 60 90 C 65 95, 75 94, 76 86 Z"
            fill="#D0DEF7" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 46 87.5 C 48 92, 55 92.5, 59 89.2 M 74 87.5 C 72 92, 65 92.5, 61 89.2"
            fill="none" stroke="#FFF9EE" stroke-width="1.6" stroke-linecap="round" />
          <!-- Tiny pearly sleep buttons -->
          <circle cx="60" cy="99" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
          <circle cx="60" cy="107.5" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
          <circle cx="60" cy="116" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
          <!-- Embroidered butter-yellow crescent moon + two mini stars -->
          <g class="pajama-moon">
            <path d="M 73.5 101.5 A 5.2 5.2 0 1 0 74.5 110.2 A 3.9 3.9 0 1 1 73.5 101.5 Z"
              fill="#FFE680" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" />
            <circle cx="47.5" cy="105" r="1.6" fill="#FFE680" stroke="${INK}" stroke-width="0.9" />
            <circle cx="43.5" cy="113" r="1.2" fill="#FFF6C4" />
            <circle cx="76" cy="114.5" r="1.2" fill="#FFF6C4" />
          </g>
        </g>
      `;

    case 'out_raincoat_duck':
      return `
        <g class="outfit-torso out-raincoat-duck">
          <!-- Sunny yellow flared vinyl raincoat silhouette -->
          <path d="M 42 85
            C 36 97, 32 114, 32 123.8
            C 45 127.4, 75 127.4, 88 123.8
            C 88 114, 84 97, 78 85 Z"
            fill="#FFE066" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft golden raincoat shading on right -->
          <path d="M 76 88 C 80 100, 84 113, 85 122.4 Q 79 124.2 73.5 124.5 C 74.5 111, 74 97, 72 88 Z"
            fill="#EAC144" opacity="0.52" />
          <!-- Glossy waterproof vinyl gleam -->
          <path d="M 41 97 C 39 104, 38 111, 38 117" fill="none" stroke="#FFFDF4" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
          <!-- Center tangerine storm placket -->
          <rect x="56.5" y="91" width="7" height="34.2" rx="3" fill="#F9B85A" stroke="${INK}" stroke-width="1.8" />
          <!-- Three shiny duck-orange raincoat buttons -->
          <circle cx="60" cy="99" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <circle cx="60" cy="108" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <circle cx="60" cy="117" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <!-- Flap rain pockets -->
          <path d="M 38.5 110 L 51.5 110 L 51.5 118.5 C 51.5 120.5, 38.5 120.5, 38.5 118.5 Z"
            fill="#F7CF4B" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 38 110 L 52 110 L 50.5 113.4 L 39.5 113.4 Z" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M 68.5 110 L 81.5 110 L 81.5 118.5 C 81.5 120.5, 68.5 120.5, 68.5 118.5 Z"
            fill="#F7CF4B" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 68 110 L 82 110 L 80.5 113.4 L 69.5 113.4 Z" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          <!-- Cute embroidered mini duckling patch on right pocket -->
          <circle cx="75" cy="116.4" r="2.2" fill="#FFFDF4" stroke="${INK}" stroke-width="1.1" />
          <ellipse cx="77.4" cy="116.6" rx="1.4" ry="0.9" fill="#F59E4C" stroke="${INK}" stroke-width="0.9" />
          <!-- Snug scalloped rain-hood collar -->
          <path d="M 42.5 85.5 C 44 93.5, 55 95, 60 90 C 65 95, 76 93.5, 77.5 85.5 Z"
            fill="#F59E4C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <!-- Crisp orange hem piping -->
          <path d="M 33.5 122.4 Q 60 125.6 86.5 122.4" fill="none" stroke="#F59E4C" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;

    case 'out_sakura_kimono': {
      const miniSakura = (cx, cy, s = 1) => `
        <g transform="translate(${cx} ${cy}) scale(${s})">
          <circle cx="0" cy="-2.8" r="2" fill="#FFF7F9" stroke="#D97E92" stroke-width="0.8" />
          <circle cx="2.6" cy="-0.8" r="2" fill="#FFF7F9" stroke="#D97E92" stroke-width="0.8" />
          <circle cx="1.6" cy="2.2" r="2" fill="#FFF7F9" stroke="#D97E92" stroke-width="0.8" />
          <circle cx="-1.6" cy="2.2" r="2" fill="#FFF7F9" stroke="#D97E92" stroke-width="0.8" />
          <circle cx="-2.6" cy="-0.8" r="2" fill="#FFF7F9" stroke="#D97E92" stroke-width="0.8" />
          <circle cx="0" cy="0" r="1.4" fill="#FFE074" />
        </g>
      `;
      return `
        <g class="outfit-torso out-sakura-kimono">
          <!-- Graceful sakura-blush kimono robe silhouette -->
          <path d="M 43 85
            C 38 97, 35 113, 35 124
            C 47 127.2, 73 127.2, 85 124
            C 85 113, 82 97, 77 85 Z"
            fill="#FAD4DC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft blush skirt shadow -->
          <path d="M 74 92 C 78 103, 81 114, 82.5 122.6 Q 77 124.2 71.5 124.6 C 72.5 112, 72 100, 70 92 Z"
            fill="#E7B3C0" opacity="0.48" />
          <!-- Crisp cream inner juban collar + left-over-right kimono wrap -->
          <path d="M 48 85 L 60 97 L 72 85 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="#FFF8FA" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <!-- Delicate sakura blossoms across hem -->
          ${miniSakura(45, 118.5, 0.95)}
          ${miniSakura(73.5, 116.5, 1.05)}
          ${miniSakura(59, 121.5, 0.78)}
          <!-- Soft sage-matcha woven obi sash -->
          <path d="M 38.5 101.5 Q 60 104.2 81.5 101.5 L 82.8 110.5 Q 60 113.4 37.2 110.5 Z"
            fill="#98C379" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 38.2 106.4 Q 60 109.2 81.8 106.4" fill="none" stroke="#FFF7EB" stroke-width="2.2" stroke-linecap="round" />
          <path d="M 38.2 106.4 Q 60 109.2 81.8 106.4" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.5" />
          <!-- Plum-rose obijime knot & dangling gold-tipped ribbon ends -->
          <path d="M 58 107.8 L 55.5 116 M 62 107.8 L 64.5 116" fill="none" stroke="#F28594" stroke-width="2.6" stroke-linecap="round" />
          <path d="M 58 107.8 L 55.5 116 M 62 107.8 L 64.5 116" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" />
          <ellipse cx="60" cy="107.2" rx="4.4" ry="3.2" fill="#F28594" stroke="${INK}" stroke-width="1.7" />
          <circle cx="60" cy="107.2" r="1.4" fill="#FFE588" />
        </g>
      `;
    }

    case 'out_starry_hoodie':
      return `
        <g class="outfit-torso out-starry-hoodie">
          <!-- Oversized cozy twilight-indigo hoodie silhouette -->
          <path d="M 42 85
            C 36 97, 33 114, 33.5 123.5
            C 46 127.2, 74 127.2, 86.5 123.5
            C 87 114, 84 97, 78 85 Z"
            fill="#5B6799" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft midnight-indigo ribbed hem band -->
          <path d="M 34 118.8 Q 60 122 86 118.8 L 86.5 123.5 C 74 127.2, 46 127.2, 33.5 123.5 Z"
            fill="#46517D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <!-- Cozy draped hood collar around shoulders -->
          <path d="M 42 85.5 C 44 95, 56 96.5, 60 91 C 64 96.5, 76 95, 78 85.5 Z"
            fill="#6E7BB0" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <!-- Front kangaroo hand-warmer pocket -->
          <path d="M 45 109.5 L 75 109.5 L 78 119 C 70 120.8, 50 120.8, 42 119 Z"
            fill="#4E5988" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <!-- Glowing butter-gold constellation moon & sparkles -->
          <path d="M 63.2 95.8 A 4.8 4.8 0 1 0 64.2 104 A 3.6 3.6 0 1 1 63.2 95.8 Z"
            fill="#FFE588" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
          ${renderSparkle(46.5, 100.5, 3.6, '#FFE588', null, 0)}
          ${renderSparkle(74, 102.5, 3.2, '#FFF3BE', null, 0)}
          <circle cx="51" cy="105.5" r="1.2" fill="#FFF3BE" />
          <circle cx="69.5" cy="96.5" r="1.1" fill="#FFF3BE" />
          <!-- Cream hoodie drawstrings tipped with tiny golden stars -->
          <path d="M 55 92.5 C 54 97.5, 53.5 101.5, 54 105.5 M 65 92.5 C 66 97.5, 66.5 101.5, 66 105.5"
            fill="none" stroke="#FFF7E6" stroke-width="2.2" stroke-linecap="round" />
          <circle cx="54" cy="106" r="1.8" fill="#FFE588" stroke="${INK}" stroke-width="1.1" />
          <circle cx="66" cy="106" r="1.8" fill="#FFE588" stroke="${INK}" stroke-width="1.1" />
        </g>
      `;

    case 'out_cream_knit':
    default:
      return `
        <g class="outfit-torso out-cream-knit">
          <!-- Plump bell-shaped cream cable-knit sweater -->
          <path d="M 43 85
            C 37 97, 34 114, 34 123.5
            C 46 127, 74 127, 86 123.5
            C 86 114, 83 97, 77 85 Z"
            fill="#FFF3DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Warm biscuit bottom rib band -->
          <path d="M 34.5 118.5 Q 60 121.8 85.5 118.5 L 86 123.5 C 74 127, 46 127, 34 123.5 Z"
            fill="#F2DFC2" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <!-- Rib stitch ticks on hem -->
          <path d="M 43 120 L 43 124.5 M 51.5 120.8 L 51.5 125.5 M 60 121.2 L 60 125.8 M 68.5 120.8 L 68.5 125.5 M 77 120 L 77 124.5"
            fill="none" stroke="#C99667" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
          <!-- Hand-drawn cable-knit twist columns -->
          <g fill="none" stroke="#D9A16C" stroke-width="1.8" stroke-linecap="round" opacity="0.82">
            <!-- Center braided cable diamond -->
            <path d="M 57 96 Q 63 100 57 104 Q 63 108 57 112 Q 63 116 57 118" />
            <path d="M 63 96 Q 57 100 63 104 Q 57 108 63 112 Q 57 116 63 118" />
            <!-- Flanking vertical knit stitch lines -->
            <path d="M 47 97 L 45.5 116 M 73 97 L 74.5 116" stroke-dasharray="3.5 3.5" />
          </g>
          <!-- Chunky ribbed sweater collar -->
          <path d="M 44 85.5 C 46 93, 74 93, 76 85.5 C 71 89, 49 89, 44 85.5 Z"
            fill="#F7E6CA" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 52 88 L 52 91 M 60 89 L 60 92 M 68 88 L 68 91" fill="none" stroke="#C99667" stroke-width="1.4" stroke-linecap="round" />
        </g>
      `;
  }
}

// ---------------------------------------------------------------------------
// 4. Held Props (7 Hand-Drawn Props)
// ---------------------------------------------------------------------------

function renderProp(propId) {
  switch (propId) {
    case 'prop_boba_cup': {
      const bobaClip = nextUid('boba_clip');
      return `
        <g class="chibi-prop prop-boba-cup">
          <defs>
            <clipPath id="${bobaClip}">
              <path d="M 88.5 94.5 L 106.5 94.5 L 104.5 113.2 C 104 115.6, 91 115.6, 90.5 113.2 Z" />
            </clipPath>
          </defs>
          <!-- Wide rose-and-cream striped boba straw -->
          <g transform="rotate(14 99 88)">
            <rect x="96.6" y="75.5" width="4.4" height="16.5" rx="1.6" fill="#F49AA7" stroke="${INK}" stroke-width="1.9" />
            <path d="M 97.2 80 L 100.4 78.6 M 97.2 84.5 L 100.4 83.1 M 97.2 89 L 100.4 87.6" stroke="#FFF8EE" stroke-width="1.6" stroke-linecap="round" />
          </g>
          <!-- Translucent dome lid -->
          <path d="M 87.5 94.5 C 88 86.2, 107 86.2, 107.5 94.5 Z"
            fill="#F4FAFC" fill-opacity="0.88" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 91 90.2 C 92.5 88.4, 96 87.8, 98.5 88.4" fill="none" stroke="#FFFDF9" stroke-width="1.8" stroke-linecap="round" />
          <!-- Milk tea cup body -->
          <path d="M 88.5 94.5 L 106.5 94.5 L 104.5 113.2 C 104 115.6, 91 115.6, 90.5 113.2 Z"
            fill="#F5E2C6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Tiger brown-sugar caramel swirls & chewy tapioca pearls clipped inside cup -->
          <g clip-path="url(#${bobaClip})">
            <path d="M 88 99 C 92 100.5, 95 97.8, 98 100.5 C 101 102.5, 104 99, 107 101"
              fill="none" stroke="#9B5A32" stroke-width="2.4" stroke-linecap="round" opacity="0.68" />
            <path d="M 88.5 104.5 C 93 102.8, 96 106.5, 101 104.2 C 104 103, 106 105, 107 105.5"
              fill="none" stroke="#8C4E29" stroke-width="2.2" stroke-linecap="round" opacity="0.62" />
            <circle cx="92.5" cy="112" r="2.2" fill="#4A352A" />
            <circle cx="96.2" cy="112.8" r="2.2" fill="#4A352A" />
            <circle cx="100" cy="112.5" r="2.2" fill="#4A352A" />
            <circle cx="103" cy="111.5" r="2" fill="#4A352A" />
            <circle cx="94.4" cy="109.2" r="1.9" fill="#5D4235" />
            <circle cx="98.6" cy="109.6" r="1.9" fill="#5D4235" />
            <circle cx="101.8" cy="109.1" r="1.7" fill="#5D4235" />
            <circle cx="92" cy="111.3" r="0.6" fill="#FFFDF7" />
            <circle cx="95.7" cy="112.1" r="0.6" fill="#FFFDF7" />
            <circle cx="99.5" cy="111.8" r="0.6" fill="#FFFDF7" />
          </g>
          <!-- Re-ink cup rim & kraft sleeve band -->
          <path d="M 88.5 94.5 L 106.5 94.5 L 104.5 113.2 C 104 115.6, 91 115.6, 90.5 113.2 Z"
            fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 89.2 100.2 L 105.8 100.2 L 105.1 107.6 L 89.9 107.6 Z"
            fill="#E7BE90" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          ${renderHeart(97.5, 104.2, 0.56, '#E87A88', 1.1)}
          <path d="M 86.5 94.5 L 108.5 94.5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
        </g>
      `;
    }

    case 'prop_love_letter':
      return `
        <g class="chibi-prop prop-love-letter">
          <g transform="rotate(-11 97.5 103)">
            <!-- Cream stationery envelope body -->
            <rect x="85.5" y="94.5" width="24" height="17" rx="3" fill="#FFF9EE" stroke="${INK}" stroke-width="2.2" />
            <!-- Soft lower envelope fold creases -->
            <path d="M 86.8 110.2 L 94.5 103.5 M 108.2 110.2 L 100.5 103.5" fill="none" stroke="#E2CDB3" stroke-width="1.7" stroke-linecap="round" />
            <!-- Triangular top flap -->
            <path d="M 86.5 95.5 L 97.5 104.8 L 108.5 95.5 Z" fill="#F8E9D2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <!-- Tiny blush postage ticks -->
            <rect x="103" y="96.5" width="3.8" height="3.2" rx="0.6" fill="#F7B8C2" stroke="${INK}" stroke-width="0.9" />
            <!-- Scalloped berry-red wax seal with heart -->
            <circle cx="97.5" cy="103.8" r="4.6" fill="#E36576" stroke="${INK}" stroke-width="1.7" />
            <circle cx="97.5" cy="103.8" r="3.1" fill="#F07D8D" />
            ${renderHeart(97.5, 104, 0.45, '#FFF5F6', 0.9)}
          </g>
          ${renderSparkle(108.5, 91, 3.6, '#FFE885', INK, 1)}
        </g>
      `;

    case 'prop_warm_matcha':
      return `
        <g class="chibi-prop prop-warm-matcha">
          <!-- Rising delicate cream steam wisps -->
          <path class="steam-wisp" d="M 94 90 C 91 86, 97 83, 94 79" fill="none" stroke="#FFF8EE" stroke-width="2.4" stroke-linecap="round" opacity="0.92" />
          <path class="steam-wisp" d="M 101 89 C 98 85, 104 82, 101 78" fill="none" stroke="#FFF8EE" stroke-width="2.2" stroke-linecap="round" opacity="0.82" />
          <!-- Mug D-handle -->
          <path d="M 105 97 C 112 97, 112 107, 105 107" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 105 99 C 109.5 99, 109.5 105, 105 105" fill="none" stroke="#FFF6E8" stroke-width="1.8" stroke-linecap="round" />
          <!-- Ceramic cup belly -->
          <path d="M 88 95 L 106 95 L 105 108.5 C 104.5 113, 89.5 113, 89 108.5 Z"
            fill="#FFF6E8" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <!-- Subtle warm ceramic shade -->
          <path d="M 101 97 L 104.5 97 L 103.8 108 C 103.5 110.5, 100 111, 99.5 110.8 Z" fill="#EAD7BD" opacity="0.6" />
          <!-- Rich matcha surface rim + foam heart swirl -->
          <ellipse cx="97" cy="95" rx="9" ry="3.2" fill="#84B566" stroke="${INK}" stroke-width="2.1" />
          <ellipse cx="96.5" cy="94.7" rx="4.2" ry="1.3" fill="#E3F2D4" opacity="0.9" />
          <!-- Painted pink heart decal on mug front -->
          ${renderHeart(96.8, 104.2, 0.65, '#F27D8C', 1.2)}
        </g>
      `;

    case 'prop_croissant':
      return `
        <g class="chibi-prop prop-croissant">
          <!-- Scalloped cream bakery napkin cradle -->
          <path d="M 85 106 L 108 102 L 105 115 C 100 118, 91 118, 87 114 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 89 112.5 L 103 110.5" fill="none" stroke="#E8B8B8" stroke-width="1.5" stroke-dasharray="2.5 2.5" stroke-linecap="round" />
          <!-- Golden flaky laminated crescent croissant -->
          <path d="M 84 103
            C 85 95, 93 90, 100 92
            C 107 94, 111 101, 108 107
            C 104 109, 98 106, 94 106
            C 90 106, 86 108, 84 103 Z"
            fill="#E7A55B" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <!-- Laminated buttery pleats -->
          <path d="M 91 93.5 C 90 98, 91.5 103, 93 105.5" fill="none" stroke="#B76E2B" stroke-width="1.9" stroke-linecap="round" />
          <path d="M 100.5 92.8 C 101.5 97.5, 100.5 102.5, 98.5 106" fill="none" stroke="#B76E2B" stroke-width="1.9" stroke-linecap="round" />
          <!-- Golden glaze specular highlights -->
          <ellipse cx="96" cy="96.5" rx="3.2" ry="1.6" transform="rotate(-12 96 96.5)" fill="#FAE0AA" opacity="0.9" />
          <ellipse cx="88.5" cy="99.5" rx="1.8" ry="1" transform="rotate(-28 88.5 99.5)" fill="#FAE0AA" opacity="0.8" />
        </g>
      `;

    case 'prop_berry_whisk':
      return `
        <g class="chibi-prop prop-berry-whisk">
          <!-- Turned-oak wooden handle angled jauntily -->
          <path d="M 84.5 113.5 L 92.5 100.8 C 93.8 98.8, 97.6 101.2, 96.3 103.2 L 88.3 116 C 87 118, 83.2 115.6, 84.5 113.5 Z"
            fill="#C98C56" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 87.5 112 L 92.5 104" fill="none" stroke="#E9BC8D" stroke-width="1.6" stroke-linecap="round" />
          <!-- Balloon wire loops -->
          <g transform="rotate(31 96 100)">
            <ellipse cx="96" cy="88" rx="6.8" ry="12" fill="none" stroke="${INK}" stroke-width="2" />
            <ellipse cx="96" cy="88" rx="3.2" ry="11.5" fill="none" stroke="${INK}" stroke-width="1.7" />
            <line x1="96" y1="76.5" x2="96" y2="99.5" stroke="${INK}" stroke-width="1.6" />
            <!-- Glossy pink strawberry frosting dip on top half of whisk -->
            <path d="M 89.2 87
              C 89 79.5, 92.2 75.2, 96 75.2
              C 99.8 75.2, 103 79.5, 102.8 87
              C 101.2 89.5, 99.2 87.2, 97.6 89.6
              C 96.2 91.5, 94.2 87.5, 92.6 89.2
              C 91 90.5, 89.5 89, 89.2 87 Z"
              fill="#FF9BB0" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
            <!-- Frosting shine highlight & sprinkle -->
            <path d="M 93 79.5 C 94 77.6, 97 77.4, 98.5 79" fill="none" stroke="#FFE3EA" stroke-width="2" stroke-linecap="round" />
            <circle cx="101.2" cy="91.5" r="1.7" fill="#FF9BB0" stroke="${INK}" stroke-width="1.3" />
          </g>
        </g>
      `;

    case 'prop_plush_bee':
      return `
        <g class="chibi-prop prop-plush-bee">
          <!-- Tiny fluttering translucent pearl wings -->
          <ellipse cx="95" cy="92.5" rx="4.5" ry="6.2" transform="rotate(-22 95 92.5)" fill="#FFFDF8" stroke="${INK}" stroke-width="2" />
          <ellipse cx="102" cy="93" rx="4.2" ry="5.8" transform="rotate(20 102 93)" fill="#F3F8FF" stroke="${INK}" stroke-width="2" />
          <!-- Chubby round velvet honeybee body -->
          <ellipse cx="98.5" cy="103.5" rx="11.2" ry="9.2" fill="#FFD86B" stroke="${INK}" stroke-width="2.3" />
          <!-- Cozy espresso velvet stripes -->
          <path d="M 97 94.6 C 95.5 100.5, 95.5 106.5, 97 112.4" fill="none" stroke="#5B4032" stroke-width="3.6" stroke-linecap="round" />
          <path d="M 103.5 96 C 102.2 101, 102.2 106, 103.5 111" fill="none" stroke="#5B4032" stroke-width="3.4" stroke-linecap="round" />
          <!-- Re-stroke body outline neatly over stripe ends -->
          <ellipse cx="98.5" cy="103.5" rx="11.2" ry="9.2" fill="none" stroke="${INK}" stroke-width="2.3" />
          <!-- Tiny bee face & rosy blush -->
          <circle cx="91.5" cy="102.5" r="1.4" fill="${INK}" />
          <circle cx="91" cy="102" r="0.5" fill="#FFFDF7" />
          <ellipse cx="90.2" cy="105.2" rx="1.9" ry="1.1" fill="#FF8FA3" opacity="0.8" />
          <path d="M 89.2 104.2 Q 91.5 106 93.2 104.5" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" />
          <!-- Cute little antennae -->
          <path d="M 90 95.5 Q 88 91.5 86 92" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
          <circle cx="85.8" cy="92" r="1.3" fill="#5B4032" />
        </g>
      `;

    case 'prop_none':
    default:
      return '';
  }
}

// ---------------------------------------------------------------------------
// 5. Plush Mochi Head & Low-Set Kawaii Face (y: 60..76, ZERO NOSE!)
// ---------------------------------------------------------------------------

function renderMochiHead(skin) {
  return `
    <g class="chibi-head-base">
      <!-- Tiny soft rounded side ears -->
      <ellipse cx="24.5" cy="65.5" rx="5.2" ry="6.4" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
      <path d="M 22.8 64.5 Q 24.8 65.5 23.2 67.5" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
      <ellipse cx="95.5" cy="65.5" rx="5.2" ry="6.4" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
      <path d="M 97.2 64.5 Q 95.2 65.5 96.8 67.5" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />

      <!-- Plush bottom-heavy mochi head shape -->
      <path d="M 60 28
        C 37 28, 25 44, 24 63
        C 23 78, 36 87, 60 87
        C 84 87, 97 78, 96 63
        C 95 44, 83 28, 60 28 Z"
        fill="${skin.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />

      <!-- Warm lower-cheek shading crescent for soft plush depth -->
      <path d="M 27.5 72.5
        C 32.5 82.2, 44.5 85.4, 60 85.4
        C 75.5 85.4, 87.5 82.2, 92.5 72.5
        C 86 79.5, 74.5 82.2, 60 82.2
        C 45.5 82.2, 34 79.5, 27.5 72.5 Z"
        fill="${skin.shade}" opacity="0.52" />
    </g>
  `;
}

function renderFace(expression = 'normal') {
  const cleanExpr = normalizeExpression(expression);
  const blinkStyle = 'transform-box:fill-box;transform-origin:50% 55%;';

  if (cleanExpr === 'celebrate') {
    return `
      <g class="face-celebrate">
        <!-- Extra rosy oval blush cheeks -->
        <ellipse cx="34.2" cy="72.5" rx="7.2" ry="3.9" fill="#FF8FA3" opacity="0.78" />
        <ellipse cx="85.8" cy="72.5" rx="7.2" ry="3.9" fill="#FF8FA3" opacity="0.78" />
        <!-- Sparkly joyful curved eyes -->
        <g class="eyes-celebrate">
          <path d="M 37.8 66.8 Q 43.5 59.5 49.2 66.8" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round" />
          <path d="M 70.8 66.8 Q 76.5 59.5 82.2 66.8" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round" />
          ${renderSparkle(49.5, 59.5, 2.8, '#FFE688', INK, 0.9)}
          ${renderSparkle(70.5, 59.5, 2.6, '#FFF3B0', INK, 0.9)}
        </g>
        <!-- Wide open happy celebrate smile -->
        <path d="M 54 71.2 Q 60 72.6 66 71.2 Q 65.4 78.2 60 78.2 Q 54.6 78.2 54 71.2 Z"
          fill="#E57A86" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <path d="M 57 75.8 Q 60 73.8 63 75.8 Q 60 77.6 57 75.8 Z" fill="#FFAEBC" />
        <!-- Cheerful twinkling sparkles -->
        ${renderSparkle(98, 43, 5.6, '#FFE688', INK, 1.3)}
        ${renderSparkle(24, 46, 4.2, '#FFCFD8', INK, 1.1)}
      </g>
    `;
  }

  if (cleanExpr === 'sleepy') {
    return `
      <g class="face-sleepy">
        <!-- Soft drowsy blush cheeks -->
        <ellipse cx="34.5" cy="72.6" rx="6.6" ry="3.4" fill="#FF8FA3" opacity="0.56" />
        <ellipse cx="85.5" cy="72.6" rx="6.6" ry="3.4" fill="#FF8FA3" opacity="0.56" />
        <!-- Relaxed half-lidded curved eyes -->
        <g class="eyes-sleepy">
          <path d="M 38.6 63.2 Q 43.5 64.5 48.4 63.2" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.32" />
          <path d="M 71.6 63.2 Q 76.5 64.5 81.4 63.2" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.32" />
          <path d="M 38.2 65.4 Q 43.5 69.2 48.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 71.2 65.4 Q 76.5 69.2 81.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 38.2 65.4 L 36.6 66.6 M 81.8 65.4 L 83.4 66.6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
        </g>
        <!-- Tiny cozy o mouth -->
        <ellipse cx="60" cy="73.8" rx="2.6" ry="3.1" fill="#E88B97" stroke="${INK}" stroke-width="1.8" />
        <ellipse cx="59.4" cy="72.9" rx="0.9" ry="0.7" fill="#FFCFD8" opacity="0.85" />
        <!-- Soft hand-inked sleepy zzz lines -->
        <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.62">
          <path d="M 92.5 43 L 97.5 43 L 92.5 48 L 97.5 48" />
          <path d="M 99.5 35 L 103.5 35 L 99.5 39 L 103.5 39" />
        </g>
      </g>
    `;
  }

  if (cleanExpr === 'curious') {
    return `
      <g class="face-curious">
        <!-- Soft rosy blush cheeks -->
        <ellipse cx="34.5" cy="72.4" rx="6.0" ry="3.3" fill="#FF8FA3" opacity="0.56" />
        <ellipse cx="85.5" cy="72.4" rx="6.0" ry="3.3" fill="#FF8FA3" opacity="0.56" />
        <!-- Gently tilted curious brows -->
        <g fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round">
          <path d="M 38.2 58.2 Q 43.2 55.6 48.2 57.6" />
          <path d="M 72.2 57.8 Q 77.2 57.2 81.8 59.0" />
        </g>
        <!-- Wide bright glossy bean eyes with periodic CSS .eye-blink -->
        <g class="eye-blink" style="${blinkStyle}">
          <!-- Left wide eye -->
          <ellipse cx="43.5" cy="65.2" rx="4.8" ry="5.8" fill="#3B261E" />
          <ellipse cx="43.5" cy="68.5" rx="3.1" ry="1.8" fill="#8B5642" opacity="0.72" />
          <circle cx="41.9" cy="63.0" r="2.0" fill="#FFFDF7" />
          <circle cx="45.6" cy="67.8" r="0.95" fill="#FFFDF7" />
          <!-- Right wide eye -->
          <ellipse cx="76.5" cy="65.2" rx="4.8" ry="5.8" fill="#3B261E" />
          <ellipse cx="76.5" cy="68.5" rx="3.1" ry="1.8" fill="#8B5642" opacity="0.72" />
          <circle cx="74.9" cy="63.0" r="2.0" fill="#FFFDF7" />
          <circle cx="78.6" cy="67.8" r="0.95" fill="#FFFDF7" />
        </g>
        <!-- Slight curious o mouth -->
        <ellipse cx="60" cy="73.6" rx="2.5" ry="2.8" fill="#E88B97" stroke="${INK}" stroke-width="1.8" />
        <ellipse cx="59.4" cy="72.8" rx="0.85" ry="0.65" fill="#FFCFD8" opacity="0.85" />
      </g>
    `;
  }

  if (cleanExpr === 'happy') {
    return `
      <g class="face-happy">
        <!-- Rosy oval blush cheeks -->
        <ellipse cx="34.5" cy="72.5" rx="6.8" ry="3.8" fill="#FF8FA3" opacity="0.72" />
        <ellipse cx="85.5" cy="72.5" rx="6.8" ry="3.8" fill="#FF8FA3" opacity="0.72" />
        <!-- Joyful ^ ^ curved squint eyes (y: 61..68) -->
        <g class="eyes-happy">
          <path d="M 38.2 67.2 Q 43.5 60.5 48.8 67.2" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
          <path d="M 71.2 67.2 Q 76.5 60.5 81.8 67.2" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
        </g>
        <!-- Happy open bean smile (y: 71..77) -->
        <path d="M 55.2 71.4 Q 60 72.4 64.8 71.4 Q 64.4 77.2 60 77.2 Q 55.6 77.2 55.2 71.4 Z"
          fill="#E57A86" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <path d="M 57.5 75.2 Q 60 73.6 62.5 75.2 Q 60 76.8 57.5 75.2 Z" fill="#FFAEBC" />
        <!-- Cheerful temple sparkle -->
        ${renderSparkle(98, 46, 5.2, '#FFF3B0', INK, 1.3)}
      </g>
    `;
  }

  if (cleanExpr === 'blush') {
    return `
      <g class="face-blush">
        <!-- Extra rosy cheeks + cute diagonal blush hash ticks -->
        <ellipse cx="34.2" cy="72.5" rx="7.5" ry="4.1" fill="#FF8FA3" opacity="0.82" />
        <ellipse cx="85.8" cy="72.5" rx="7.5" ry="4.1" fill="#FF8FA3" opacity="0.82" />
        <g stroke="#EC647D" stroke-width="1.35" stroke-linecap="round" opacity="0.9">
          <line x1="30.5" y1="74.2" x2="32.5" y2="71" />
          <line x1="34" y1="74.5" x2="36" y2="71.2" />
          <line x1="83.5" y1="74.5" x2="85.5" y2="71.2" />
          <line x1="87" y1="74.2" x2="89" y2="71" />
        </g>
        <!-- Starry glossy bean eyes with periodic CSS .eye-blink -->
        <g class="eye-blink" style="${blinkStyle}">
          <!-- Left starry eye -->
          <ellipse cx="43.5" cy="65.6" rx="4.7" ry="5.5" fill="#3B261E" />
          <ellipse cx="43.5" cy="68.5" rx="3.1" ry="1.8" fill="#8B5642" opacity="0.72" />
          ${renderSparkle(42.2, 63.8, 2.7, '#FFFDF7', null, 0)}
          <circle cx="45.6" cy="68.3" r="0.95" fill="#FFF7F0" />
          <!-- Right starry eye -->
          <ellipse cx="76.5" cy="65.6" rx="4.7" ry="5.5" fill="#3B261E" />
          <ellipse cx="76.5" cy="68.5" rx="3.1" ry="1.8" fill="#8B5642" opacity="0.72" />
          ${renderSparkle(75.2, 63.8, 2.7, '#FFFDF7', null, 0)}
          <circle cx="78.6" cy="68.3" r="0.95" fill="#FFF7F0" />
        </g>
        <!-- Wavy w cat-smile (y: 72..76) -->
        <path d="M 53.8 72.5 Q 56.9 76.4 60 72.8 Q 63.1 76.4 66.2 72.5"
          fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Floating temple heart -->
        <g class="floating-heart">
          ${renderHeart(98.5, 42, 1.15, '#F68295', 1.7)}
        </g>
      </g>
    `;
  }

  // Default: 'normal' warm cozy mochi expression (low-set y: 60..76, zero nose)
  return `
    <g class="face-normal">
      <!-- Rosy oval blush cheeks -->
      <ellipse cx="34.5" cy="72.4" rx="6.4" ry="3.5" fill="#FF8FA3" opacity="0.62" />
      <ellipse cx="85.5" cy="72.4" rx="6.4" ry="3.5" fill="#FF8FA3" opacity="0.62" />
      <!-- Warm glossy bean eyes with dual white catchlights + periodic CSS .eye-blink -->
      <g class="eye-blink" style="${blinkStyle}">
        <!-- Left eye -->
        <ellipse cx="43.5" cy="65.6" rx="4.4" ry="5.2" fill="#3B261E" />
        <ellipse cx="43.5" cy="68.4" rx="2.7" ry="1.5" fill="#7D4E3A" opacity="0.68" />
        <circle cx="42" cy="63.6" r="1.75" fill="#FFFDF7" />
        <circle cx="45.3" cy="67.8" r="0.85" fill="#FFFDF7" />
        <!-- Right eye -->
        <ellipse cx="76.5" cy="65.6" rx="4.4" ry="5.2" fill="#3B261E" />
        <ellipse cx="76.5" cy="68.4" rx="2.7" ry="1.5" fill="#7D4E3A" opacity="0.68" />
        <circle cx="75" cy="63.6" r="1.75" fill="#FFFDF7" />
        <circle cx="78.3" cy="67.8" r="0.85" fill="#FFFDF7" />
      </g>
      <!-- Gentle tiny kawaii smile (ZERO nose) -->
      <path d="M 55.8 72.5 Q 60 76.2 64.2 72.5"
        fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
    </g>
  `;
}

export function renderAvatarFaceInner(look, expression = 'normal') {
  normalizeLook(look, look && look.who ? look.who : 'you');
  return renderFace(expression);
}

// ---------------------------------------------------------------------------
// 6. Hats (9 Hand-Drawn Hats)
// ---------------------------------------------------------------------------

function renderHat(hatId) {
  switch (hatId) {
    case 'hat_cat_ears':
      return `
        <g class="chibi-hat hat-cat-ears">
          <!-- Plush velvet headband curving softly across the crown -->
          <path d="M 27 44 C 33 23, 87 23, 93 44" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round" />
          <path d="M 27 44 C 33 23, 87 23, 93 44" fill="none" stroke="#E9C7AE" stroke-width="2.6" stroke-linecap="round" />
          <!-- Left plush calico neko ear -->
          <path d="M 26 39 C 22 25, 25 12, 34 11 C 41 11, 46 21, 46 31 C 39 32, 31 35, 26 39 Z"
            fill="#FFF6EB" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Warm caramel calico tip patch on left ear -->
          <path d="M 28.5 16 C 30.5 11.8, 34.5 11.4, 38.5 14.2 C 36 18, 31.8 19.5, 28.5 16 Z" fill="#C98A5B" opacity="0.72" />
          <!-- Left rosy inner ear triangle -->
          <path d="M 30.5 34 C 29 25, 31 18, 35 18 C 38.5 18, 41 24, 41.5 30 Z"
            fill="#F7B2BE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Right plush calico neko ear -->
          <path d="M 94 39 C 98 25, 95 12, 86 11 C 79 11, 74 21, 74 31 C 81 32, 89 35, 94 39 Z"
            fill="#FFF6EB" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Warm mocha patch on right ear -->
          <path d="M 91.5 16 C 89.5 11.8, 85.5 11.4, 81.5 14.2 C 84 18, 88.2 19.5, 91.5 16 Z" fill="#8D6249" opacity="0.65" />
          <!-- Right rosy inner ear triangle -->
          <path d="M 89.5 34 C 91 25, 89 18, 85 18 C 81.5 18, 79 24, 78.5 30 Z"
            fill="#F7B2BE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Sweet berry ribbon bow & tiny golden bell at right ear base -->
          <g transform="rotate(14 82 32)">
            <path d="M 80 31 C 74 27, 71 31, 73 35 C 75 37, 79 35, 81 33 Z" fill="#F28594" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
            <path d="M 84 31 C 90 27, 93 31, 91 35 C 89 37, 85 35, 83 33 Z" fill="#F28594" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
            <circle cx="82" cy="33" r="2.8" fill="#FFE074" stroke="${INK}" stroke-width="1.5" />
            <line x1="80.8" y1="33.8" x2="83.2" y2="33.8" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" />
          </g>
        </g>
      `;

    case 'hat_chef_beret_rose':
      return `
        <g class="chibi-hat hat-chef-beret-rose">
          <!-- Cute little beret stem pip on crown -->
          <path d="M 59 16 C 59 11, 63 9, 66 10.5" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" />
          <path d="M 59 16 C 59 11, 63 9, 66 10.5" fill="none" stroke="#DA7B8A" stroke-width="2" stroke-linecap="round" />
          <!-- Plump jaunty rose-blush French patisserie beret -->
          <path d="M 21 38
            C 18 22, 36 13, 61 14
            C 85 15, 102 25, 97 40
            C 93 46, 78 43, 59 42.5
            C 40 42, 23 45, 21 38 Z"
            fill="#F29CA8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft lower beret fold shade -->
          <path d="M 24 37.5 Q 59 33.5 94 38.5 C 92 43.5, 76 42, 59 41.5 C 42 41, 26 43, 24 37.5 Z"
            fill="#DA7B8A" opacity="0.56" />
          <!-- Creamy silk sheen highlight -->
          <path d="M 34 25 C 43 19, 57 18, 68 20" fill="none" stroke="#FFD6DC" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          <!-- Cream patisserie piping band -->
          <path d="M 25 40.5 Q 59 36.2 94 40.8" fill="none" stroke="#FFF6EA" stroke-width="3.4" stroke-linecap="round" />
          <path d="M 25 40.5 Q 59 36.2 94 40.8" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" />
          <!-- Whipped-cream rosette & glossy miniature strawberry charm on right side -->
          <g transform="translate(79, 32)">
            <circle cx="-3.5" cy="1.2" r="4.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" />
            <circle cx="3.5" cy="1.2" r="4.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" />
            <circle cx="0" cy="-2.2" r="4.4" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" />
            <path d="M 0 -5.6 C 2.8 -5.4, 4.4 -2.8, 3.4 0 C 2.4 2.2, -2.4 2.2, -3.4 0 C -4.4 -2.8, -2.8 -5.4, 0 -5.6 Z"
              fill="#EE6678" stroke="${INK}" stroke-width="1.6" />
            <path d="M -2.2 -5.4 Q 0 -7.5 2.2 -5.4" fill="#89B86D" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
            <circle cx="-1" cy="-2.6" r="0.7" fill="#FFF3D2" />
            <circle cx="1.2" cy="-1.4" r="0.7" fill="#FFF3D2" />
          </g>
        </g>
      `;

    case 'hat_sleepy_nightcap':
      return `
        <g class="chibi-hat hat-sleepy-nightcap">
          <!-- Slouchy starry periwinkle nightcap drooping into cozy tail -->
          <path d="M 26 40
            C 26 20, 44 10, 67 12
            C 86 14, 98 25, 102 42
            C 103 47, 97 48, 93 43
            C 91 35, 86 31, 80 31
            L 93 41 Z"
            fill="#6D7BB0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft midnight crease fold -->
          <path d="M 32 34 C 46 28, 72 28, 90 36 L 91 40 L 29 40 Z" fill="#525F92" opacity="0.52" />
          <path d="M 41 21 C 52 16, 67 16, 78 20" fill="none" stroke="#99A7D6" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
          <!-- Embroidered butter-gold moon & tiny sleep stars -->
          <path d="M 55.5 18.8 A 4.4 4.4 0 1 0 56.5 26.2 A 3.3 3.3 0 1 1 55.5 18.8 Z"
            fill="#FFE588" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" />
          ${renderSparkle(72, 22, 3.6, '#FFF3BE', null, 0)}
          <circle cx="42" cy="28" r="1.4" fill="#FFE588" />
          <circle cx="84" cy="28" r="1.3" fill="#FFF3BE" />
          <!-- Fluffy scalloped cream fleece cuff hugging forehead -->
          <path d="M 23 42
            C 22 36, 32 33, 41 35
            C 47 32, 55 32, 60 34.5
            C 65 32, 73 32, 79 35
            C 88 33, 97 36, 96 42
            C 95 47.5, 81 44.5, 60 44.5
            C 39 44.5, 24 47.5, 23 42 Z"
            fill="#FFF7EB" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Soft cream cloud pom-pom hanging at drooping cap tip -->
          <path d="M 96 43
            C 94 38, 100 35, 104 38
            C 108 38, 111 43, 108 47
            C 109 52, 103 55, 99 52
            C 94 53, 91 47, 96 43 Z"
            fill="#FFFDF7" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <circle cx="101" cy="43" r="1.6" fill="#F2E4CE" opacity="0.75" />
        </g>
      `;

    case 'hat_strawberry_clip':
      return `
        <g class="chibi-hat hat-strawberry-clip">
          <!-- Gold hairclip bar pinned on bangs -->
          <path d="M 73 43 L 91 49" fill="none" stroke="#F0BD56" stroke-width="4" stroke-linecap="round" />
          <path d="M 73 43 L 91 49" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          <!-- Plump glossy strawberry -->
          <g transform="rotate(18 82 44)">
            <path d="M 76 41 C 75 37, 81 36, 84 37 C 87 38, 90 42, 87 47 C 85 51, 80 52, 77 49 C 74.5 46.5, 75 43, 76 41 Z"
              fill="#F36877" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
            <!-- Strawberry seeds & glaze -->
            <circle cx="80" cy="43.5" r="0.9" fill="#FFF3D2" />
            <circle cx="84" cy="44.5" r="0.9" fill="#FFF3D2" />
            <circle cx="81.2" cy="47.5" r="0.9" fill="#FFF3D2" />
            <ellipse cx="78.8" cy="41.2" rx="1.4" ry="2.2" transform="rotate(-20 78.8 41.2)" fill="#FFA8B3" opacity="0.7" />
            <!-- Leafy berry calyx -->
            <path d="M 76.5 39.5 Q 80.5 35.5 85 37.5 Q 82.5 40.5 80 39.8 Q 78 41 76.5 39.5 Z"
              fill="#78B465" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          </g>
          <!-- Dainty white strawberry blossom beside berry -->
          <g transform="translate(88.5, 48)">
            <circle cx="0" cy="-3.5" r="2.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <circle cx="3.3" cy="-1" r="2.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <circle cx="2" cy="2.9" r="2.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <circle cx="-2" cy="2.9" r="2.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <circle cx="-3.3" cy="-1" r="2.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <circle cx="0" cy="0" r="2.2" fill="#F6C851" stroke="${INK}" stroke-width="1.2" />
          </g>
        </g>
      `;

    case 'hat_cozy_beanie':
      return `
        <g class="chibi-hat hat-cozy-beanie">
          <!-- Fluffy scalloped cloud pom-pom on top -->
          <path d="M 52 13
            C 50 7, 56 4, 60 6
            C 64 4, 70 7, 68 13
            C 71 17, 66 21, 60 20
            C 54 21, 49 17, 52 13 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <circle cx="57" cy="11" r="2" fill="#FFFDF7" opacity="0.85" />
          <!-- Ribbed knit dome -->
          <path d="M 27 42
            C 28 21, 42 14, 60 14
            C 78 14, 92 21, 93 42 Z"
            fill="#E79C7C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Cream fair-isle stripe -->
          <path d="M 30 33 Q 60 27 90 33 L 91.5 38 Q 60 32.5 28.5 38 Z"
            fill="#FFF3DF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Vertical knit rib grooves on dome -->
          <path d="M 45 18 C 42 25, 40 31, 39 36 M 60 15 L 60 35 M 75 18 C 78 25, 80 31, 81 36"
            fill="none" stroke="#C57758" stroke-width="1.7" stroke-linecap="round" opacity="0.65" />
          <!-- Chunky folded ribbed cuff -->
          <path d="M 23 44
            C 23 36, 39 33, 60 33
            C 81 33, 97 36, 97 44
            C 97 49, 81 45.5, 60 45.5
            C 39 45.5, 23 49, 23 44 Z"
            fill="#F2B496" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Cuff knit rib ticks -->
          <path d="M 33 38 L 32 45 M 42 36.5 L 41.5 44.5 M 51 35.5 L 51 44 M 60 35 L 60 44 M 69 35.5 L 69 44 M 78 36.5 L 78.5 44.5 M 87 38 L 88 45"
            fill="none" stroke="#C67E5D" stroke-width="1.6" stroke-linecap="round" opacity="0.72" />
        </g>
      `;

    case 'hat_baker_toque':
      return `
        <g class="chibi-hat hat-baker-toque">
          <!-- Airy 3-cloud pleated patisserie puff -->
          <path d="M 34 32
            C 22 28, 22 14, 35 12
            C 39 4, 52 2, 60 6
            C 68 2, 81 4, 85 12
            C 98 14, 98 28, 86 32 Z"
            fill="#FFFDF9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft warm shading along bottom of clouds -->
          <path d="M 35 29 Q 60 25 85 29 L 85 32 L 35 32 Z" fill="#EFE3D3" opacity="0.7" />
          <!-- Pleat crease arcs -->
          <path d="M 46 15 C 45 21, 46 27, 48 31 M 60 11 L 60 30 M 74 15 C 75 21, 74 27, 72 31"
            fill="none" stroke="#CBB7A1" stroke-width="1.8" stroke-linecap="round" opacity="0.75" />
          <!-- Crisp baker headband -->
          <path d="M 32 32
            Q 60 28 88 32
            L 90 42.5
            Q 60 38 30 42.5 Z"
            fill="#FFF6E8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Honey-gold patisserie ribbon accent -->
          <path d="M 31 39.2 Q 60 35 89 39.2" fill="none" stroke="#E5B26B" stroke-width="2.3" stroke-linecap="round" />
        </g>
      `;

    case 'hat_durian_crown':
      return `
        <g class="chibi-hat hat-durian-crown">
          <!-- Cute green stem sprout & twin leaves on top -->
          <path d="M 60 17 C 60 11, 63 7, 67 6.5" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round" />
          <path d="M 60 17 C 60 11, 63 7, 67 6.5" fill="none" stroke="#7E9C48" stroke-width="2.6" stroke-linecap="round" />
          <path d="M 61.5 11.2 C 56 6.2, 49.5 7.5, 48.5 11.8 C 53 13.8, 58 13.6, 61.5 11.2 Z"
            fill="#98C864" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 62.5 10.2 C 67 5.5, 74.5 6.4, 75.5 10.8 C 71.2 12.9, 66.2 12.8, 62.5 10.2 Z"
            fill="#B4DC7E" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <!-- Spiky golden-olive Musang King durian crown cap -->
          <path d="M 24 41
            L 20 34.5 L 27.5 31
            L 26.5 23.5 L 35.5 22.8
            L 39.5 15.2 L 48.2 18.2
            L 55.2 11.8 L 60 16.5 L 64.8 11.8
            L 71.8 18.2 L 80.5 15.2
            L 84.5 22.8 L 93.5 23.5
            L 92.5 31 L 100 34.5 L 96 41
            C 95 45.5, 80 42.5, 60 42.5
            C 40 42.5, 25 45.5, 24 41 Z"
            fill="#BAC854" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Warm golden custard glow across upper dome -->
          <path d="M 33 34 C 37 23, 50 18.5, 66 20 C 75 21, 82 25, 86 32 C 74 29, 48 29, 33 34 Z"
            fill="#E3DF76" opacity="0.62" />
          <!-- Soft mossy olive shading near cap rim -->
          <path d="M 27 38.5 Q 60 34.5 93 38.5 C 92 43, 78 41.2, 60 41.2 C 42 41.2, 28 43, 27 38.5 Z"
            fill="#93A840" opacity="0.56" />
          <!-- Subtle hand-inked durian ridge chevrons -->
          <path d="M 41 27.5 L 44.5 23.8 L 48 27.5 M 56.5 24.5 L 60 20.8 L 63.5 24.5 M 72 27.5 L 75.5 23.8 L 79 27.5"
            fill="none" stroke="#7A8F38" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Golden buttercream crown cuff hugging forehead -->
          <path d="M 24 41.8
            C 24 36.2, 40 34, 60 34
            C 80 34, 96 36.2, 96 41.8
            C 96 46.5, 80 43.2, 60 43.2
            C 40 43.2, 24 46.5, 24 41.8 Z"
            fill="#F7DD84" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Tiny royal golden crown emblem & rosy gem centered on brim -->
          <path d="M 52.8 39.2 L 54.4 31.8 L 57.6 34.8 L 60 30.2 L 62.4 34.8 L 65.6 31.8 L 67.2 39.2 Z"
            fill="#FFE27A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <circle cx="60" cy="36.2" r="2.2" fill="#F27D8C" stroke="${INK}" stroke-width="1.3" />
          <circle cx="59.3" cy="35.5" r="0.7" fill="#FFFDF7" />
          <!-- Rosy kawaii dots on the durian crown cap -->
          <ellipse cx="38.5" cy="34.2" rx="4.2" ry="2.2" fill="#FF8FA3" opacity="0.82" />
          <ellipse cx="81.5" cy="34.2" rx="4.2" ry="2.2" fill="#FF8FA3" opacity="0.82" />
          <circle cx="46.5" cy="39.4" r="1.5" fill="#FFF7D6" stroke="${INK}" stroke-width="1" />
          <circle cx="73.5" cy="39.4" r="1.5" fill="#FFF7D6" stroke="${INK}" stroke-width="1" />
          <!-- Twinkling golden crown sparkle -->
          ${renderSparkle(87.5, 14.5, 4.6, '#FFF3B0', INK, 1.25)}
        </g>
      `;

    case 'hat_frog_beret':
      return `
        <g class="chibi-hat hat-frog-beret">
          <!-- Two protruding domed frog eye bumps -->
          <circle cx="44" cy="21" r="9.2" fill="#8FBE73" stroke="${INK}" stroke-width="2.5" />
          <circle cx="76" cy="21" r="9.2" fill="#8FBE73" stroke="${INK}" stroke-width="2.5" />
          <!-- Plump matcha wool beret dome -->
          <path d="M 22 41
            C 21 25, 39 18, 60 18
            C 81 18, 99 25, 98 41
            C 98 46, 82 43, 60 43
            C 38 43, 22 46, 22 41 Z"
            fill="#8FBE73" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Soft wool beret shading -->
          <path d="M 25 40 Q 60 36 95 40 C 94 44, 79 42, 60 42 C 41 42, 26 44, 25 40 Z"
            fill="#75A35B" opacity="0.55" />
          <!-- Glossy frog eyes inside the twin bumps -->
          <circle cx="44" cy="21" r="5.3" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" />
          <circle cx="44.2" cy="21.2" r="3.1" fill="#3B261E" />
          <circle cx="43.1" cy="19.9" r="1.2" fill="#FFFDF7" />
          <circle cx="76" cy="21" r="5.3" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" />
          <circle cx="75.8" cy="21.2" r="3.1" fill="#3B261E" />
          <circle cx="74.7" cy="19.9" r="1.2" fill="#FFFDF7" />
          <!-- Cute rosy frog cheeks & tiny curved frog smile -->
          <ellipse cx="44" cy="34.5" rx="4.2" ry="2.2" fill="#FF8FA3" opacity="0.82" />
          <ellipse cx="76" cy="34.5" rx="4.2" ry="2.2" fill="#FF8FA3" opacity="0.82" />
          <path d="M 54.5 33.8 Q 60 37.8 65.5 33.8" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        </g>
      `;

    case 'hat_flower_crown': {
      const daisy = (cx, cy, petalFill = '#FFFDF7', scale = 1) => `
        <g transform="translate(${cx} ${cy}) scale(${scale})">
          <circle cx="0" cy="-4.6" r="3.3" fill="${petalFill}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="4.4" cy="-1.4" r="3.3" fill="${petalFill}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="2.7" cy="3.7" r="3.3" fill="${petalFill}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="-2.7" cy="3.7" r="3.3" fill="${petalFill}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="-4.4" cy="-1.4" r="3.3" fill="${petalFill}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="0" cy="0" r="3" fill="#F6C344" stroke="${INK}" stroke-width="1.5" />
          <circle cx="-0.9" cy="-0.8" r="0.8" fill="#FFF6C4" />
        </g>
      `;
      return `
        <g class="chibi-hat hat-flower-crown">
          <!-- Braided mossy-sage vine wreath + little leaves -->
          <path d="M 24 44 C 35 30, 85 30, 96 44" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round" />
          <path d="M 24 44 C 35 30, 85 30, 96 44" fill="none" stroke="#7EAA63" stroke-width="4.2" stroke-linecap="round" />
          <path d="M 28 41 C 42 32, 78 32, 92 41" fill="none" stroke="#5F8A47" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round" />
          <!-- Small sprouting leaves -->
          <ellipse cx="38" cy="31" rx="4.5" ry="2.4" transform="rotate(-24 38 31)" fill="#8BBC6E" stroke="${INK}" stroke-width="1.6" />
          <ellipse cx="82" cy="31" rx="4.5" ry="2.4" transform="rotate(24 82 31)" fill="#8BBC6E" stroke="${INK}" stroke-width="1.6" />
          <ellipse cx="60" cy="27.5" rx="4.2" ry="2.2" fill="#8BBC6E" stroke="${INK}" stroke-width="1.6" />
          <!-- 5 chubby daisies arranged across the crown -->
          ${daisy(29, 41.5, '#FFFDF7', 0.85)}
          ${daisy(44, 34.8, '#FFF5E1', 0.94)}
          ${daisy(60, 32.5, '#FFFDF7', 1.05)}
          ${daisy(76, 34.8, '#FFF0F3', 0.94)}
          ${daisy(91, 41.5, '#FFFDF7', 0.85)}
        </g>
      `;
    }

    case 'hat_none':
    default:
      return '';
  }
}

// ---------------------------------------------------------------------------
// 7. Speech Sticker Bubble (Optional speechText)
// ---------------------------------------------------------------------------

function renderSpeechSticker(text, cx = 60, cy = 6, compact = false) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  const shown = clean.length > 22 ? `${clean.slice(0, 21)}...` : clean;
  const fontSize = compact ? 9.6 : 10.6;
  const w = Math.max(58, Math.min(152, shown.length * (fontSize * 0.62) + 22));
  const h = compact ? 22 : 24;
  const x = cx - w / 2;
  const y = cy - h / 2;

  return `
    <g class="chibi-speech-sticker">
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${(h / 2).toFixed(1)}"
        fill="#FFFDF8" stroke="${INK}" stroke-width="2" />
      <path d="M ${(cx - 4.5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} L ${cx.toFixed(1)} ${(y + h + 5).toFixed(1)} L ${(cx + 4.5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} Z"
        fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
      <line x1="${(cx - 3.6).toFixed(1)}" y1="${(y + h - 0.6).toFixed(1)}" x2="${(cx + 3.6).toFixed(1)}" y2="${(y + h - 0.6).toFixed(1)}"
        stroke="#FFFDF8" stroke-width="2.4" />
      <text x="${cx.toFixed(1)}" y="${(cy + fontSize * 0.35).toFixed(1)}" text-anchor="middle"
        font-family="'Nunito', 'Quicksand', 'Fredoka', system-ui, sans-serif"
        font-size="${fontSize}" font-weight="800" fill="${INK}">${escapeXml(shown)}</text>
    </g>
  `;
}

// ---------------------------------------------------------------------------
// EXPORT 1: renderChibiAvatar(look, options = {})
// ---------------------------------------------------------------------------

function normalizeExpression(expr) {
  if (
    expr === 'happy' ||
    expr === 'blush' ||
    expr === 'celebrate' ||
    expr === 'sleepy' ||
    expr === 'curious' ||
    expr === 'normal'
  ) {
    return expr;
  }
  return 'normal';
}

export function renderChibiAvatar(look, options = {}) {
  ensureAvatarMotionStyles();

  const {
    who = 'you',
    expression = 'normal',
    seated = false,
    flipX = false,
    standalone = true,
    speechText = '',
    moving = false,
  } = options;

  const cleanExpr = normalizeExpression(expression);
  const resolved = normalizeLook(look, who);
  const skin = getSkin(resolved.skin);
  const hc = getHairColor(resolved.hairColor);
  const hasProp = resolved.prop && resolved.prop !== 'prop_none';
  const propMarkup = hasProp ? renderProp(resolved.prop) : '';
  const arms = renderArmsAndPaws(resolved.outfit, skin, { hasProp, expression: cleanExpr, propMarkup });
  const walkCls = moving && !seated ? ' is-walking' : '';

  const characterLayers = `
    <g class="chibi-body-layers"${flipX ? ' transform="translate(120 0) scale(-1 1)"' : ''}>
      ${renderGroundShadow(seated)}
      <g class="chibi-walk-rig${walkCls}">
        ${renderHairBack(resolved.hair, hc)}
        ${renderLegsAndShoes(resolved.outfit, seated)}
        ${arms.leftArm}
        ${renderOutfitTorso(resolved.outfit)}
        ${arms.rightArm}
        ${renderMochiHead(skin)}
        <g class="chibi-face">${renderAvatarFaceInner(resolved, cleanExpr)}</g>
        ${renderHairFront(resolved.hair, hc, resolved.hat)}
        ${renderHat(resolved.hat)}
      </g>
    </g>
    ${speechText ? renderSpeechSticker(speechText, 60, standalone ? 10 : -10, standalone) : ''}
  `;

  const partnerClass = `partner-${escapeXml(who)}`;
  if (standalone) {
    return `<svg class="chibi-svg ${partnerClass}" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(who === 'her' ? 'Partner avatar' : 'Your avatar')}">${characterLayers}</svg>`;
  }

  return `<g class="chibi-group ${partnerClass}">${characterLayers}</g>`;
}

// ---------------------------------------------------------------------------
// EXPORT 2: renderDuoStageInRoom(state)
// ---------------------------------------------------------------------------

function extractPartnerLook(state, who) {
  const candidates = [
    state?.avatars?.[who]?.look,
    state?.avatars?.[who],
    state?.partners?.[who]?.look,
    state?.partners?.[who],
    state?.looks?.[who],
    state?.couple?.[who]?.look,
    state?.couple?.[who],
    state?.[who]?.look,
    state?.[who],
  ];
  let base = normalizeLook(null, who);
  for (const c of candidates) {
    if (c && typeof c === 'object' && ('skin' in c || 'hair' in c || 'outfit' in c || 'hat' in c)) {
      base = normalizeLook(c, who);
      break;
    }
  }

  // Honor live Closet preview from state.ui.preview when present
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'closet' && prev.who === who && prev.itemId) {
    const fieldMap = {
      hairs: 'hair',
      hair: 'hair',
      outfits: 'outfit',
      outfit: 'outfit',
      hats: 'hat',
      hat: 'hat',
      props: 'prop',
      prop: 'prop',
      skin: 'skin',
      hairColor: 'hairColor',
    };
    const field = fieldMap[prev.category];
    if (field) {
      return { ...base, [field]: prev.itemId };
    }
  }
  return base;
}

function getSpotTierFromState(state, spotId) {
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'decor' && prev.spotId === spotId && typeof prev.tier === 'number') {
    return prev.tier;
  }
  const raw = state?.spots?.[spotId];
  if (typeof raw === 'number') return raw;
  if (raw && typeof raw === 'object') {
    if (typeof raw.activeTier === 'number') return raw.activeTier;
    if (typeof raw.tier === 'number') return raw.tier;
  }
  return 0;
}

function getActiveRoomId(state) {
  const validRooms = new Set(ROOMS_CATALOG.map((r) => r.id));
  const raw =
    state?.activeRoomId ||
    state?.activeRoom ||
    state?.currentRoomId ||
    state?.currentRoom ||
    state?.roomId ||
    'bakery';
  return validRooms.has(raw) ? raw : 'bakery';
}

function pickActiveDuoSpot(state, roomId = 'bakery') {
  const roomCfg = getRoomConfig(roomId);
  const roomSpots = roomCfg?.spots || ROOM_SPOTS;
  const roomSpotIds = new Set(roomSpots.map((s) => s.id));

  const previewSpot = state?.ui?.preview?.type === 'decor' ? state.ui.preview.spotId : null;
  const preferred = [
    previewSpot,
    state?.ui?.highlightSpotId,
    state?.ui?.selectedSpotId,
    state?.ui?.activeSpotId,
    state?.ui?.focusedSpotId,
    state?.ui?.duoSpotId,
    state?.roomSceneSpots?.[roomId],
    state?.activeSceneSpotId,
    state?.activeDuoSpot,
  ];
  for (const id of preferred) {
    if (id && roomSpotIds.has(id)) return id;
  }

  // Pick highest upgraded spot in active room, preferring room default spot on tie
  const defaultId = roomCfg?.defaultSceneSpotId || roomSpots[0]?.id || 'spot_lounge';
  const order = [defaultId, ...roomSpots.map((s) => s.id).filter((id) => id !== defaultId)];
  let bestSpot = defaultId;
  let bestTier = -1;
  for (const spotId of order) {
    const t = getSpotTierFromState(state, spotId);
    if (t > bestTier) {
      bestTier = t;
      bestSpot = spotId;
    }
  }
  return bestSpot;
}

function normalizeFacing(rawFacing, fallback = 'right') {
  if (rawFacing === 'left' || rawFacing === -1 || rawFacing === true) return 'left';
  if (rawFacing === 'right' || rawFacing === 1 || rawFacing === false) return 'right';
  return fallback;
}

function normalizeDuetId(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'hug') return 'hug';
  if (s === 'boop') return 'boop';
  if (s === 'highfive' || s === 'high_five' || s === 'high-five') return 'highfive';
  if (s === 'dance' || s === 'happy_dance' || s === 'happy-dance') return 'dance';
  if (s === 'tea' || s === 'share_tea' || s === 'share-tea') return 'tea';
  return '';
}

function extractFreeWalkPositions(state, roomId) {
  const sources = [
    state?.avatarPos,
    state?.coopPositions,
    state?.ui?.avatarPos,
    state?.ui?.coopPositions,
    state?.coop?.positions,
  ];
  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    const scoped = src[roomId] && typeof src[roomId] === 'object' ? src[roomId] : src;
    const you = scoped.you;
    const her = scoped.her;
    const hasYou = you && Number.isFinite(you.x) && Number.isFinite(you.y);
    const hasHer = her && Number.isFinite(her.x) && Number.isFinite(her.y);
    if (hasYou || hasHer) {
      return {
        you: hasYou ? you : null,
        her: hasHer ? her : null,
      };
    }
  }
  return null;
}

function resolveActiveDuet(state, youPos, herPos) {
  const directCandidates = [
    state?.ui?.activeDuet,
    state?.ui?.coopDuet,
    state?.coop?.activeDuet,
    state?.coop?.duet,
    state?.activeDuet,
  ];
  for (const cand of directCandidates) {
    if (!cand) continue;
    if (typeof cand === 'string') {
      const norm = normalizeDuetId(cand);
      if (norm) return norm;
    } else if (typeof cand === 'object') {
      const expired = typeof cand.until === 'number' && cand.until < Date.now();
      if (!expired) {
        const norm = normalizeDuetId(cand.poseId || cand.pose || cand.id || cand.type);
        if (norm) return norm;
      }
    }
  }

  const fromPos = normalizeDuetId(youPos?.pose) || normalizeDuetId(herPos?.pose);
  return fromPos || '';
}

function mapReactionAnimClass(anim) {
  if (!anim) return '';
  if (anim === 'hop' || anim === 'is-hopping') return ' is-hopping';
  if (anim === 'twirl' || anim === 'is-twirling') return ' is-twirling';
  return '';
}

function resolveDuoReaction(state, highlightActive) {
  let youExpr = highlightActive ? 'happy' : 'normal';
  let herExpr = highlightActive ? 'blush' : 'normal';
  let youSpeech = '';
  let herSpeech = '';
  let youAnimClass = '';
  let herAnimClass = '';
  let bubbleText = '';
  let celebrating = Boolean(highlightActive);

  // Support state.ui.avatarReactions ({ you: { expression, speechText, anim }, her: ... })
  const rxs = state?.ui?.avatarReactions;
  if (rxs && typeof rxs === 'object') {
    const yr = rxs.you;
    const hr = rxs.her;
    if (yr && typeof yr === 'object') {
      if (yr.expression && yr.expression !== 'idle' && yr.expression !== 'normal') {
        youExpr = normalizeExpression(yr.expression);
        celebrating = true;
      }
      if (yr.speechText) {
        youSpeech = String(yr.speechText);
        celebrating = true;
      }
      youAnimClass = mapReactionAnimClass(yr.anim);
      if (youAnimClass) celebrating = true;
    }
    if (hr && typeof hr === 'object') {
      if (hr.expression && hr.expression !== 'idle' && hr.expression !== 'normal') {
        herExpr = normalizeExpression(hr.expression);
        celebrating = true;
      }
      if (hr.speechText) {
        herSpeech = String(hr.speechText);
        celebrating = true;
      }
      herAnimClass = mapReactionAnimClass(hr.anim);
      if (herAnimClass) celebrating = true;
    }
  }

  // Also support singular state.ui.avatarReaction
  const rx = state?.ui?.avatarReaction;
  if (typeof rx === 'string' && rx) {
    celebrating = true;
    if (rx === 'blush' || rx === 'love' || rx === 'heart') {
      youExpr = 'blush';
      herExpr = 'blush';
    } else {
      youExpr = 'happy';
      herExpr = 'happy';
    }
  } else if (rx && typeof rx === 'object') {
    const expired = typeof rx.until === 'number' && rx.until < Date.now();
    if (!expired) {
      celebrating = true;
      bubbleText = rx.text || rx.message || '';
      if (rx.you || rx.her) {
        youExpr = normalizeExpression(rx.you || youExpr);
        herExpr = normalizeExpression(rx.her || herExpr);
      } else if (rx.who === 'you') {
        youExpr = normalizeExpression(rx.expression || 'happy');
        herExpr = 'blush';
      } else if (rx.who === 'her') {
        herExpr = normalizeExpression(rx.expression || 'blush');
        youExpr = 'happy';
      } else {
        youExpr = normalizeExpression(rx.expression || 'happy');
        herExpr = 'blush';
      }
    }
  }

  return {
    youExpr,
    herExpr,
    youSpeech,
    herSpeech,
    youAnimClass,
    herAnimClass,
    bubbleText,
    celebrating,
  };
}

function renderDuoStickerBubble(cx, cy, text, celebrating, spotId) {
  if (text) {
    const shown = text.length > 26 ? `${text.slice(0, 25)}...` : text;
    const w = Math.max(66, Math.min(156, shown.length * 5.6 + 24));
    const h = 23;
    const x = cx - w / 2;
    const y = cy - h / 2;
    return `
      <g class="duo-sticker-bubble">
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="11.5"
          fill="#FFFDF8" stroke="${INK}" stroke-width="2" />
        <path d="M ${(cx - 5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} L ${cx.toFixed(1)} ${(y + h + 5.5).toFixed(1)} L ${(cx + 5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} Z"
          fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
        <line x1="${(cx - 4).toFixed(1)}" y1="${(y + h - 0.7).toFixed(1)}" x2="${(cx + 4).toFixed(1)}" y2="${(y + h - 0.7).toFixed(1)}"
          stroke="#FFFDF8" stroke-width="2.4" />
        <text x="${cx.toFixed(1)}" y="${(cy + 3.2).toFixed(1)}" text-anchor="middle"
          font-family="'Nunito', 'Quicksand', 'Fredoka', system-ui, sans-serif"
          font-size="9.4" font-weight="800" fill="${INK}">${escapeXml(shown)}</text>
      </g>
    `;
  }

  // Hand-drawn cozy sticker pill with double hearts & scene sparkle (ZERO raw emojis)
  const w = celebrating ? 50 : 42;
  const h = 23;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const accentColor =
    spotId === 'spot_counter' || spotId === 'patio_pond' || spotId === 'patio_pergola'
      ? '#8AB86D'
      : spotId === 'spot_hearth' || spotId === 'patio_picnic'
        ? '#F2A35E'
        : spotId === 'loft_skylight' || spotId === 'loft_vinyl' || spotId === 'loft_bed'
          ? '#8B9AE0'
          : '#F58597';

  return `
    <g class="duo-sticker-bubble ${celebrating ? 'is-celebrating' : ''}">
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" rx="11.5"
        fill="#FFFDF8" stroke="${INK}" stroke-width="2" />
      <path d="M ${(cx - 4.5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} L ${cx.toFixed(1)} ${(y + h + 5.2).toFixed(1)} L ${(cx + 4.5).toFixed(1)} ${(y + h - 0.8).toFixed(1)} Z"
        fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
      <line x1="${(cx - 3.6).toFixed(1)}" y1="${(y + h - 0.7).toFixed(1)}" x2="${(cx + 3.6).toFixed(1)}" y2="${(y + h - 0.7).toFixed(1)}"
        stroke="#FFFDF8" stroke-width="2.4" />
      ${celebrating
        ? `
          ${renderHeart(cx - 8, cy + 0.6, 1.05, '#F58597', 1.6)}
          ${renderHeart(cx + 7.5, cy - 0.4, 0.88, '#FFAEBC', 1.5)}
          ${renderSparkle(cx + 0.5, cy - 5, 3.6, '#FFE885', INK, 1)}
        `
        : `
          ${renderHeart(cx - 3.5, cy + 0.5, 1.02, accentColor, 1.6)}
          ${renderSparkle(cx + 9, cy - 1.5, 3.5, '#FFE885', INK, 1.1)}
        `}
    </g>
  `;
}

function renderCoopDuetFX(duetId, midX, midY) {
  const cx = Number(midX.toFixed(1));
  const cy = Number(midY.toFixed(1));

  switch (duetId) {
    case 'hug':
      return `
        <g class="duo-duet-fx duet-fx-hug">
          <!-- Warm rosy embrace halo & twin cuddle hearts -->
          <ellipse cx="${cx}" cy="${(cy - 34).toFixed(1)}" rx="34" ry="26" fill="#FFD1DC" opacity="0.28" />
          <path d="M ${(cx - 34).toFixed(1)} ${(cy - 26).toFixed(1)} C ${(cx - 38).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx - 18).toFixed(1)} ${(cy - 56).toFixed(1)}"
            fill="none" stroke="#F5A4B4" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4" />
          <path d="M ${(cx + 34).toFixed(1)} ${(cy - 26).toFixed(1)} C ${(cx + 38).toFixed(1)} ${(cy - 44).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy - 54).toFixed(1)}, ${(cx + 18).toFixed(1)} ${(cy - 56).toFixed(1)}"
            fill="none" stroke="#F5A4B4" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4" />
          <g class="floating-heart">
            ${renderHeart(cx, cy - 64, 1.35, '#F58597', 1.7)}
          </g>
          ${renderHeart(cx - 17, cy - 52, 0.78, '#FFAEBC', 1.3)}
          ${renderHeart(cx + 17, cy - 50, 0.82, '#F793A5', 1.3)}
          ${renderSparkle(cx, cy - 82, 4.4, '#FFE688', INK, 1.1)}
        </g>
      `;

    case 'boop':
      return `
        <g class="duo-duet-fx duet-fx-boop">
          <!-- Playful nose-boop sunburst & comic pop -->
          <circle cx="${cx}" cy="${(cy - 42).toFixed(1)}" r="10" fill="#FFF3B8" opacity="0.65" />
          <path d="M ${(cx - 13).toFixed(1)} ${(cy - 46).toFixed(1)} L ${(cx - 7).toFixed(1)} ${(cy - 43).toFixed(1)} M ${(cx + 13).toFixed(1)} ${(cy - 46).toFixed(1)} L ${(cx + 7).toFixed(1)} ${(cy - 43).toFixed(1)} M ${cx} ${(cy - 56).toFixed(1)} L ${cx} ${(cy - 49).toFixed(1)}"
            stroke="${INK}" stroke-width="1.9" stroke-linecap="round" />
          ${renderSparkle(cx, cy - 42, 6.2, '#FFE27A', INK, 1.3)}
          <g transform="translate(${cx} ${(cy - 68).toFixed(1)})">
            <rect x="-23" y="-10" width="46" height="19" rx="9.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" />
            <text x="0" y="3" text-anchor="middle" font-family="'Nunito', 'Quicksand', 'Fredoka', system-ui, sans-serif" font-size="9.5" font-weight="800" fill="#E36D7E">boop!</text>
          </g>
        </g>
      `;

    case 'highfive':
      return `
        <g class="duo-duet-fx duet-fx-highfive">
          <!-- Crisp golden starburst clap between raised hands -->
          <circle cx="${cx}" cy="${(cy - 54).toFixed(1)}" r="15" fill="#FFE688" opacity="0.45" />
          <path d="M ${cx} ${(cy - 70).toFixed(1)} L ${(cx + 3.5).toFixed(1)} ${(cy - 60).toFixed(1)} L ${(cx + 14).toFixed(1)} ${(cy - 62).toFixed(1)} L ${(cx + 6).toFixed(1)} ${(cy - 54).toFixed(1)} L ${(cx + 13).toFixed(1)} ${(cy - 45).toFixed(1)} L ${(cx + 3).toFixed(1)} ${(cy - 49).toFixed(1)} L ${cx} ${(cy - 39).toFixed(1)} L ${(cx - 3).toFixed(1)} ${(cy - 49).toFixed(1)} L ${(cx - 13).toFixed(1)} ${(cy - 45).toFixed(1)} L ${(cx - 6).toFixed(1)} ${(cy - 54).toFixed(1)} L ${(cx - 14).toFixed(1)} ${(cy - 62).toFixed(1)} L ${(cx - 3.5).toFixed(1)} ${(cy - 60).toFixed(1)} Z"
            fill="#FFE27A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          ${renderSparkle(cx - 22, cy - 64, 4.4, '#FFF6C4', INK, 1.1)}
          ${renderSparkle(cx + 22, cy - 64, 4.4, '#FFCFD8', INK, 1.1)}
        </g>
      `;

    case 'dance':
      return `
        <g class="duo-duet-fx duet-fx-dance">
          <!-- Floor sock-spin motion ribbon & dancing musical notes -->
          <path d="M ${(cx - 36).toFixed(1)} ${(cy + 2).toFixed(1)} Q ${cx} ${(cy + 10).toFixed(1)} ${(cx + 36).toFixed(1)} ${(cy + 2).toFixed(1)}"
            fill="none" stroke="#F5C451" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 5" opacity="0.82" />
          <g transform="translate(${(cx - 24).toFixed(1)} ${(cy - 76).toFixed(1)})">
            <path d="M 0 10 L 0 0 L 9 -2 L 9 8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
            <ellipse cx="-2" cy="10.2" rx="2.8" ry="2.1" transform="rotate(-18 -2 10.2)" fill="#F28594" stroke="${INK}" stroke-width="1.4" />
            <ellipse cx="7" cy="8.2" rx="2.8" ry="2.1" transform="rotate(-18 7 8.2)" fill="#F5C451" stroke="${INK}" stroke-width="1.4" />
          </g>
          <g transform="translate(${(cx + 16).toFixed(1)} ${(cy - 72).toFixed(1)})">
            <path d="M 0 9 L 0 0 L 7 -1.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
            <ellipse cx="-1.8" cy="9.2" rx="2.6" ry="2" transform="rotate(-18 -1.8 9.2)" fill="#98C379" stroke="${INK}" stroke-width="1.4" />
          </g>
          ${renderSparkle(cx, cy - 82, 4.6, '#FFE688', INK, 1.1)}
        </g>
      `;

    case 'tea':
      return `
        <g class="duo-duet-fx duet-fx-tea">
          <!-- Twin clinking ceramic matcha mugs & rising heart steam -->
          <path class="steam-wisp" d="M ${(cx - 4).toFixed(1)} ${(cy - 44).toFixed(1)} C ${(cx - 8).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx - 1).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx - 3).toFixed(1)} ${(cy - 62).toFixed(1)}"
            fill="none" stroke="#FFF9EE" stroke-width="2.2" stroke-linecap="round" />
          <path class="steam-wisp" d="M ${(cx + 4).toFixed(1)} ${(cy - 44).toFixed(1)} C ${(cx + 8).toFixed(1)} ${(cy - 52).toFixed(1)}, ${(cx + 1).toFixed(1)} ${(cy - 56).toFixed(1)}, ${(cx + 3).toFixed(1)} ${(cy - 62).toFixed(1)}"
            fill="none" stroke="#FFF9EE" stroke-width="2.2" stroke-linecap="round" />
          <g transform="translate(${(cx - 8).toFixed(1)} ${(cy - 32).toFixed(1)}) rotate(14)">
            <rect x="-5" y="-5" width="10" height="10" rx="2.4" fill="#FFF6E8" stroke="${INK}" stroke-width="1.7" />
            <ellipse cx="0" cy="-5" rx="5" ry="1.8" fill="#98C379" stroke="${INK}" stroke-width="1.4" />
          </g>
          <g transform="translate(${(cx + 8).toFixed(1)} ${(cy - 32).toFixed(1)}) rotate(-14)">
            <rect x="-5" y="-5" width="10" height="10" rx="2.4" fill="#FFF6E8" stroke="${INK}" stroke-width="1.7" />
            <ellipse cx="0" cy="-5" rx="5" ry="1.8" fill="#F295A1" stroke="${INK}" stroke-width="1.4" />
          </g>
          ${renderSparkle(cx, cy - 42, 5.2, '#FFE47A', INK, 1.2)}
          ${renderHeart(cx, cy - 68, 0.95, '#F58597', 1.4)}
        </g>
      `;

    default:
      return '';
  }
}

function renderDuoSceneExtras(spotId, tier, cx, cy, celebrating) {
  let extras = '';

  if (spotId === 'spot_counter') {
    extras += `
      <g class="duo-counter-toast">
        <path class="steam-wisp" d="M ${cx - 4} ${cy + 58} C ${cx - 8} ${cy + 50}, ${cx - 1} ${cy + 46}, ${cx - 4} ${cy + 40}"
          fill="none" stroke="#FFF8EE" stroke-width="2.2" stroke-linecap="round" opacity="0.88" />
        <path class="steam-wisp" d="M ${cx + 4} ${cy + 58} C ${cx + 8} ${cy + 50}, ${cx + 1} ${cy + 46}, ${cx + 4} ${cy + 40}"
          fill="none" stroke="#FFF8EE" stroke-width="2.2" stroke-linecap="round" opacity="0.88" />
        ${renderSparkle(cx, cy + 54, 5.2, '#FFE680', INK, 1.3)}
        ${renderHeart(cx, cy + 36, 0.9, '#F68D9E', 1.5)}
      </g>
    `;
  } else if (spotId === 'spot_hearth') {
    extras += `
      <g class="duo-hearth-aroma">
        <path class="steam-wisp" d="M ${cx + 40} ${cy + 36} C ${cx + 35} ${cy + 27}, ${cx + 45} ${cy + 21}, ${cx + 39} ${cy + 13}"
          fill="none" stroke="#FFE3B3" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />
        <path class="steam-wisp" d="M ${cx + 50} ${cy + 42} C ${cx + 46} ${cy + 34}, ${cx + 54} ${cy + 29}, ${cx + 49} ${cy + 22}"
          fill="none" stroke="#FFF4DC" stroke-width="2" stroke-linecap="round" opacity="0.78" />
        ${renderSparkle(cx + 44, cy + 8, 4.5, '#FFE89A', INK, 1.2)}
      </g>
    `;
  } else if (spotId === 'spot_window') {
    const starFill = tier >= 3 ? '#FFF2A6' : '#FFF8D6';
    extras += `
      <g class="duo-window-motes">
        ${renderSparkle(cx - 44, cy + 12, 4.2, starFill, INK, 1.1)}
        ${renderSparkle(cx + 44, cy + 10, 4.6, starFill, INK, 1.1)}
      </g>
    `;
  } else if (spotId === 'spot_lounge' && tier >= 2) {
    extras += `
      <g class="duo-lounge-notes">
        <g transform="translate(${cx + 45} ${cy + 8})">
          <path d="M 0 9 L 0 0 L 9 -2 L 9 7" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="-2" cy="9.2" rx="2.7" ry="2" transform="rotate(-18 -2 9.2)" fill="#F58597" stroke="${INK}" stroke-width="1.4" />
          <ellipse cx="7" cy="7.2" rx="2.7" ry="2" transform="rotate(-18 7 7.2)" fill="#F58597" stroke="${INK}" stroke-width="1.4" />
        </g>
      </g>
    `;
  } else if (spotId === 'spot_wall') {
    extras += `
      <g class="duo-wall-sparkles">
        ${renderSparkle(cx - 38, cy + 6, 4.2, '#FFE899', INK, 1.1)}
        ${renderSparkle(cx + 40, cy + 10, 4.6, '#FFE899', INK, 1.1)}
      </g>
    `;
  } else if (spotId === 'patio_pergola') {
    extras += `
      <g class="duo-garden-pergola">
        <ellipse cx="${cx - 42}" cy="${cy + 14}" rx="4.2" ry="2.2" transform="rotate(-24 ${cx - 42} ${cy + 14})" fill="#FFB7C5" stroke="${INK}" stroke-width="1.1" />
        <ellipse cx="${cx + 44}" cy="${cy + 20}" rx="3.8" ry="2" transform="rotate(28 ${cx + 44} ${cy + 20})" fill="#F9C5D1" stroke="${INK}" stroke-width="1.1" />
        ${renderSparkle(cx - 34, cy - 2, 4, '#FFE688', INK, 1)}
        ${renderSparkle(cx + 38, cy + 4, 4.4, '#FFE688', INK, 1)}
      </g>
    `;
  } else if (spotId === 'patio_swing') {
    extras += `
      <g class="duo-garden-swing">
        <path d="M ${cx - 46} ${cy + 18} Q ${cx - 36} ${cy + 12} ${cx - 28} ${cy + 18}" fill="none" stroke="#FFF5E2" stroke-width="2" stroke-linecap="round" opacity="0.82" />
        <ellipse cx="${cx + 42}" cy="${cy + 14}" rx="4.2" ry="2.3" transform="rotate(22 ${cx + 42} ${cy + 14})" fill="#FFB7C5" stroke="${INK}" stroke-width="1.1" />
        ${renderSparkle(cx + 34, cy + 2, 4, '#FFE899', INK, 1)}
      </g>
    `;
  } else if (spotId === 'patio_pond') {
    extras += `
      <g class="duo-garden-pond">
        <ellipse cx="${cx + 42}" cy="${cy + 58}" rx="12" ry="4" fill="none" stroke="#E5F6FF" stroke-width="1.6" opacity="0.78" />
        ${renderSparkle(cx + 40, cy + 24, 4.4, '#DDF4FF', INK, 1.1)}
        ${renderSparkle(cx - 40, cy + 12, 3.8, '#FFE899', INK, 1)}
      </g>
    `;
  } else if (spotId === 'patio_picnic') {
    extras += `
      <g class="duo-garden-picnic">
        <path class="steam-wisp" d="M ${cx} ${cy + 56} C ${cx - 4} ${cy + 48}, ${cx + 4} ${cy + 44}, ${cx} ${cy + 37}"
          fill="none" stroke="#FFF8EE" stroke-width="2" stroke-linecap="round" opacity="0.86" />
        ${renderSparkle(cx - 40, cy + 10, 4.2, '#FFF2A6', INK, 1.1)}
        ${renderSparkle(cx + 42, cy + 14, 4, '#FFCFD8', INK, 1)}
      </g>
    `;
  } else if (spotId === 'loft_skylight') {
    extras += `
      <g class="duo-loft-skylight">
        ${renderSparkle(cx - 38, cy - 2, 4.8, '#FFE899', INK, 1.1)}
        ${renderSparkle(cx + 40, cy + 4, 4.2, '#FFF5C2', INK, 1.1)}
        <circle cx="${cx + 28}" cy="${cy - 10}" r="2" fill="#FFE688" />
      </g>
    `;
  } else if (spotId === 'loft_shelf') {
    extras += `
      <g class="duo-loft-shelf">
        ${renderSparkle(cx - 36, cy + 8, 4.2, '#FFE899', INK, 1.1)}
        ${renderSparkle(cx + 42, cy + 12, 4.5, '#FFCFD8', INK, 1.1)}
      </g>
    `;
  } else if (spotId === 'loft_vinyl') {
    extras += `
      <g class="duo-loft-vinyl">
        <g transform="translate(${cx + 42} ${cy + 6})">
          <path d="M 0 9 L 0 0 L 9 -2 L 9 7" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="-2" cy="9.2" rx="2.7" ry="2" transform="rotate(-18 -2 9.2)" fill="#FFE588" stroke="${INK}" stroke-width="1.4" />
          <ellipse cx="7" cy="7.2" rx="2.7" ry="2" transform="rotate(-18 7 7.2)" fill="#F58597" stroke="${INK}" stroke-width="1.4" />
        </g>
        ${renderSparkle(cx - 40, cy + 6, 4.4, '#FFE588', INK, 1.1)}
      </g>
    `;
  } else if (spotId === 'loft_bed') {
    extras += `
      <g class="duo-loft-bed">
        <path d="M ${cx + 44} ${cy + 4} A 5.4 5.4 0 1 0 ${cx + 45.2} ${cy + 13} A 4.1 4.1 0 1 1 ${cx + 44} ${cy + 4} Z"
          fill="#FFE688" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
        ${renderSparkle(cx - 42, cy + 8, 4.4, '#FFF3BE', INK, 1.1)}
      </g>
    `;
  }

  if (celebrating) {
    extras += `
      <g class="duo-celebration-burst">
        ${renderHeart(cx - 36, cy - 2, 0.85, '#FF9EB0', 1.4)}
        ${renderHeart(cx + 36, cy - 4, 0.9, '#F58597', 1.4)}
        ${renderSparkle(cx - 24, cy - 16, 4.4, '#FFF1A8', INK, 1.1)}
        ${renderSparkle(cx + 26, cy - 14, 4.8, '#FFF1A8', INK, 1.1)}
      </g>
    `;
  }

  return extras;
}

// Foot-centered staging coordinates across all 13 spots in bakery, garden, and loft
const DUO_STAGE_LAYOUTS = {
  // Bakery Nook (5 spots)
  spot_lounge: {
    seated: true,
    scale: 0.62,
    youX: 231,
    youY: 342,
    youTilt: 3.5,
    herX: 283,
    herY: 342,
    herTilt: -3.5,
    bubbleX: 257,
    bubbleY: 252,
  },
  spot_window: {
    seated: true,
    scale: 0.58,
    youX: 187,
    youY: 192,
    youTilt: 4,
    herX: 237,
    herY: 192,
    herTilt: -4,
    bubbleX: 212,
    bubbleY: 108,
  },
  spot_counter: {
    seated: false,
    scale: 0.56,
    youX: 84,
    youY: 261,
    youTilt: 2.5,
    herX: 136,
    herY: 261,
    herTilt: -2.5,
    bubbleX: 110,
    bubbleY: 178,
  },
  spot_hearth: {
    seated: false,
    scale: 0.58,
    youX: 273,
    youY: 266,
    youTilt: 2.5,
    herX: 325,
    herY: 266,
    herTilt: -2.5,
    bubbleX: 299,
    bubbleY: 180,
  },
  spot_wall: {
    seated: false,
    scale: 0.57,
    youX: 78,
    youY: 223,
    youTilt: 2.5,
    herX: 130,
    herY: 223,
    herTilt: -2.5,
    bubbleX: 104,
    bubbleY: 138,
  },
  // Sunlit Garden Patio (4 spots)
  patio_pergola: {
    seated: false,
    scale: 0.58,
    youX: 176,
    youY: 274,
    youTilt: 2.5,
    herX: 230,
    herY: 274,
    herTilt: -2.5,
    bubbleX: 203,
    bubbleY: 184,
  },
  patio_swing: {
    seated: true,
    scale: 0.59,
    youX: 92,
    youY: 246,
    youTilt: 4,
    herX: 140,
    herY: 246,
    herTilt: -4,
    bubbleX: 116,
    bubbleY: 158,
  },
  patio_pond: {
    seated: false,
    scale: 0.58,
    youX: 248,
    youY: 306,
    youTilt: 3,
    herX: 298,
    herY: 306,
    herTilt: -3,
    bubbleX: 273,
    bubbleY: 218,
  },
  patio_picnic: {
    seated: true,
    scale: 0.61,
    youX: 132,
    youY: 372,
    youTilt: 3.5,
    herX: 184,
    herY: 372,
    herTilt: -3.5,
    bubbleX: 158,
    bubbleY: 282,
  },
  // Starlight Attic Loft (4 spots)
  loft_skylight: {
    seated: false,
    scale: 0.57,
    youX: 174,
    youY: 266,
    youTilt: 3,
    herX: 226,
    herY: 266,
    herTilt: -3,
    bubbleX: 200,
    bubbleY: 178,
  },
  loft_shelf: {
    seated: false,
    scale: 0.57,
    youX: 78,
    youY: 272,
    youTilt: 2.5,
    herX: 130,
    herY: 272,
    herTilt: -2.5,
    bubbleX: 104,
    bubbleY: 184,
  },
  loft_vinyl: {
    seated: false,
    scale: 0.58,
    youX: 262,
    youY: 278,
    youTilt: 3.5,
    herX: 314,
    herY: 278,
    herTilt: -3.5,
    bubbleX: 288,
    bubbleY: 190,
  },
  loft_bed: {
    seated: true,
    scale: 0.62,
    youX: 218,
    youY: 354,
    youTilt: 4,
    herX: 272,
    herY: 354,
    herTilt: -4,
    bubbleX: 245,
    bubbleY: 264,
  },
};

function computeFreeWalkScale(y) {
  const t = Math.max(0, Math.min(1, (y - 254) / 150));
  return Number((0.56 + t * 0.06).toFixed(3));
}

function getDuetActorPoseConfig(duetId, who, isLeftSide) {
  if (!duetId) {
    return { extraClass: '', expression: '', tiltOffset: 0, forceFacing: '' };
  }
  const inwardFacing = isLeftSide ? 'right' : 'left';
  switch (duetId) {
    case 'hug':
      return {
        extraClass: isLeftSide ? ' duet-hug-left' : ' duet-hug-right',
        expression: who === 'you' ? 'happy' : 'blush',
        tiltOffset: isLeftSide ? 6 : -6,
        forceFacing: inwardFacing,
      };
    case 'boop':
      return {
        extraClass: isLeftSide ? ' duet-boop-left' : ' duet-boop-right',
        expression: isLeftSide ? 'happy' : 'blush',
        tiltOffset: isLeftSide ? 5 : -5,
        forceFacing: inwardFacing,
      };
    case 'highfive':
      return {
        extraClass: ' duet-highfive',
        expression: 'happy',
        tiltOffset: isLeftSide ? 4 : -4,
        forceFacing: inwardFacing,
      };
    case 'dance':
      return {
        extraClass: who === 'you' ? ' duet-dance' : ' duet-dance-alt',
        expression: 'happy',
        tiltOffset: 0,
        forceFacing: '',
      };
    case 'tea':
      return {
        extraClass: ' duet-tea',
        expression: who === 'you' ? 'happy' : 'blush',
        tiltOffset: isLeftSide ? 3.5 : -3.5,
        forceFacing: inwardFacing,
      };
    default:
      return { extraClass: '', expression: '', tiltOffset: 0, forceFacing: '' };
  }
}

function buildDuoStageData(state) {
  ensureAvatarMotionStyles();
  const safeState = state && typeof state === 'object' ? state : {};
  const roomId = getActiveRoomId(safeState);
  const spotId = pickActiveDuoSpot(safeState, roomId);
  const tier = getSpotTierFromState(safeState, spotId);
  const layout = DUO_STAGE_LAYOUTS[spotId] || DUO_STAGE_LAYOUTS.spot_lounge;

  const youLook = extractPartnerLook(safeState, 'you');
  const herLook = extractPartnerLook(safeState, 'her');

  const highlightActive = Boolean(
    (safeState?.ui?.highlightSpotId && safeState.ui.highlightSpotId === spotId) ||
    (safeState?.ui?.preview?.type === 'decor' && safeState.ui.preview.spotId === spotId),
  );
  const {
    youExpr: baseYouExpr,
    herExpr: baseHerExpr,
    youSpeech,
    herSpeech,
    youAnimClass,
    herAnimClass,
    bubbleText,
    celebrating,
  } = resolveDuoReaction(safeState, highlightActive);

  const freeWalk = extractFreeWalkPositions(safeState, roomId);
  const isFreeWalk = Boolean(freeWalk);
  const activeDuet = isFreeWalk ? '' : resolveActiveDuet(safeState, freeWalk?.you, freeWalk?.her);

  const youX = freeWalk?.you ? freeWalk.you.x : layout.youX;
  const youY = freeWalk?.you ? freeWalk.you.y : layout.youY;
  const herX = freeWalk?.her ? freeWalk.her.x : layout.herX;
  const herY = freeWalk?.her ? freeWalk.her.y : layout.herY;

  const youIsLeft = youX <= herX;
  const youDuetCfg = getDuetActorPoseConfig(activeDuet, 'you', youIsLeft);
  const herDuetCfg = getDuetActorPoseConfig(activeDuet, 'her', !youIsLeft);

  const youRawPose = String(freeWalk?.you?.pose || activeDuet || (layout.seated && !isFreeWalk ? 'seated' : 'idle'));
  const herRawPose = String(freeWalk?.her?.pose || activeDuet || (layout.seated && !isFreeWalk ? 'seated' : 'idle'));

  const youSeated = activeDuet
    ? false
    : freeWalk?.you
      ? youRawPose === 'sit' || youRawPose === 'seated'
      : layout.seated;
  const herSeated = activeDuet
    ? false
    : freeWalk?.her
      ? herRawPose === 'sit' || herRawPose === 'seated'
      : layout.seated;

  const youMoving = Boolean(freeWalk?.you && (freeWalk.you.moving || freeWalk.you.isWalking || freeWalk.you.walking)) && !youSeated && !activeDuet;
  const herMoving = Boolean(freeWalk?.her && (freeWalk.her.moving || freeWalk.her.isWalking || freeWalk.her.walking)) && !herSeated && !activeDuet;

  const youFacing = youDuetCfg.forceFacing || normalizeFacing(freeWalk?.you?.facing, 'right');
  const herFacing = herDuetCfg.forceFacing || normalizeFacing(freeWalk?.her?.facing, 'left');

  const youScale = freeWalk?.you ? computeFreeWalkScale(youY) : layout.scale;
  const herScale = freeWalk?.her ? computeFreeWalkScale(herY) : layout.scale;

  const youTilt = (freeWalk?.you ? 0 : layout.youTilt) + youDuetCfg.tiltOffset;
  const herTilt = (freeWalk?.her ? 0 : layout.herTilt) + herDuetCfg.tiltOffset;

  const youExpr = youDuetCfg.expression || baseYouExpr;
  const herExpr = herDuetCfg.expression || baseHerExpr;

  const actors = [
    {
      who: 'you',
      id: 'coop-actor-you',
      ariaLabel: 'Tap your character',
      look: youLook,
      x: youX,
      y: youY,
      scale: youScale,
      tilt: youTilt,
      facing: youFacing,
      seated: youSeated,
      moving: youMoving,
      pose: activeDuet || youRawPose,
      expression: youExpr,
      speechText: youSpeech,
      animClass: `${youAnimClass}${youDuetCfg.extraClass}`,
    },
    {
      who: 'her',
      id: 'coop-actor-her',
      ariaLabel: 'Tap partner character',
      look: herLook,
      x: herX,
      y: herY,
      scale: herScale,
      tilt: herTilt,
      facing: herFacing,
      seated: herSeated,
      moving: herMoving,
      pose: activeDuet || herRawPose,
      expression: herExpr,
      speechText: herSpeech,
      animClass: `${herAnimClass}${herDuetCfg.extraClass}`,
    },
  ];

  // Y-depth sorting so closer actor (larger y) always paints in front
  actors.sort((a, b) => a.y - b.y);

  const actorByWho = { you: '', her: '' };
  const actorMarkup = actors
    .map((actor) => {
      const chibiGroup = renderChibiAvatar(actor.look, {
        who: actor.who,
        expression: actor.expression,
        seated: actor.seated,
        flipX: false,
        standalone: false,
        speechText: '',
        moving: false,
      });

      const walkClass = actor.moving ? ' is-walking' : '';
      const dir = actor.facing === 'left' ? -1 : 1;
      const flipAttr = ` transform="scale(${dir}, 1)"`;
      const poseRigTransform =
        actor.tilt !== 0
          ? `scale(${actor.scale}) rotate(${actor.tilt} 0 -26)`
          : `scale(${actor.scale})`;

      const markup = `
      <g id="${actor.id}"
         class="duo-avatar-hit duo-avatar-${actor.who} coop-actor${walkClass}${actor.animClass}"
         data-avatar-actor="${actor.who}"
         data-depth-y="${Math.round(actor.y)}"
         data-action="tap-avatar"
         data-who="${actor.who}"
         data-facing="${escapeXml(actor.facing)}"
         data-pose="${escapeXml(actor.pose)}"
         transform="translate(${Number(actor.x).toFixed(1)} ${Number(actor.y).toFixed(1)})"
         style="cursor:pointer"
         role="button"
         tabindex="0"
         aria-label="${actor.ariaLabel}">
        <g class="coop-actor-motion">
          <g class="coop-actor-pose-rig" transform="${poseRigTransform}">
            <g class="coop-actor-flip-box" data-flip-layer="true"${flipAttr}>
              <g transform="translate(-60 -138)">
                ${chibiGroup}
              </g>
            </g>
            ${actor.speechText ? renderSpeechSticker(actor.speechText, 0, -148, false) : ''}
          </g>
        </g>
        <rect x="-32" y="-88" width="64" height="90" rx="18" fill="transparent" />
      </g>`;
      actorByWho[actor.who] = markup;
      return markup;
    })
    .join('');

  const midX = (youX + herX) / 2;
  const midY = (youY + herY) / 2;
  const bubbleX = isFreeWalk ? midX : layout.bubbleX;
  const bubbleY = isFreeWalk ? Math.min(youY, herY) - 94 : layout.bubbleY;

  const showCenterBubble = isFreeWalk
    ? Boolean(bubbleText)
    : Boolean(bubbleText) || (!activeDuet && !youSpeech && !herSpeech);

  return {
    roomId,
    spotId,
    tier,
    layout,
    isFreeWalk,
    activeDuet,
    actorByWho,
    actorMarkup,
    midX,
    midY,
    bubbleX,
    bubbleY,
    bubbleText,
    celebrating,
    showCenterBubble,
  };
}

export function renderDuoActorMarkupList(state) {
  const { actorByWho } = buildDuoStageData(state);
  return { you: actorByWho.you, her: actorByWho.her };
}

export function renderDuoStageInRoom(state, options = {}) {
  const {
    roomId,
    spotId,
    tier,
    layout,
    isFreeWalk,
    activeDuet,
    actorMarkup,
    midX,
    midY,
    bubbleX,
    bubbleY,
    bubbleText,
    celebrating,
    showCenterBubble,
  } = buildDuoStageData(state);

  if (options && options.unwrapStage === true) {
    return actorMarkup;
  }

  return `
    <g class="duo-stage" data-room="${escapeXml(roomId)}" data-spot="${escapeXml(spotId)}" data-tier="${tier}" data-mode="${isFreeWalk ? 'freewalk' : 'staged'}" data-duet="${escapeXml(activeDuet)}">
      ${actorMarkup}
      ${activeDuet && !isFreeWalk ? renderCoopDuetFX(activeDuet, midX, midY) : ''}
      ${!isFreeWalk ? renderDuoSceneExtras(spotId, tier, layout.bubbleX, layout.bubbleY, celebrating) : ''}
      ${showCenterBubble ? renderDuoStickerBubble(bubbleX, bubbleY, bubbleText, celebrating || Boolean(activeDuet), spotId) : ''}
    </g>
  `;
}

// ---------------------------------------------------------------------------
// EXPORT 3: renderClosetThumbnail(category, itemId, activeLook)
// ---------------------------------------------------------------------------

function normalizeCategory(category) {
  const c = String(category || '').toLowerCase();
  if (c === 'hair' || c === 'hairs') return 'hairs';
  if (c === 'outfit' || c === 'outfits') return 'outfits';
  if (c === 'hat' || c === 'hats') return 'hats';
  if (c === 'prop' || c === 'props') return 'props';
  return c;
}

function renderStickerBackdrop(category) {
  const tints = {
    hairs: { bg: '#FFF5E8', ring: '#F3DEC5' },
    outfits: { bg: '#FFF3F0', ring: '#F4D7D0' },
    hats: { bg: '#F4F9EE', ring: '#D9E8CB' },
    props: { bg: '#FFF8E6', ring: '#F3E0B8' },
  };
  const palette = tints[category] || tints.hairs;
  return `
    <g class="thumb-sticker-bg">
      <rect x="5" y="5" width="78" height="78" rx="22" fill="${palette.bg}" stroke="${palette.ring}" stroke-width="2" />
      <circle cx="17" cy="17" r="2.2" fill="#FFFDF7" opacity="0.9" />
      <circle cx="72" cy="70" r="1.8" fill="${palette.ring}" opacity="0.8" />
    </g>
  `;
}

export function renderClosetThumbnail(category, itemId, activeLook) {
  const cat = normalizeCategory(category);
  const look = normalizeLook(activeLook, 'you');
  const skin = getSkin(look.skin);
  const hc = getHairColor(look.hairColor);

  let content = '';

  if (cat === 'hairs') {
    // Zoomed mini mochi head preview in avatar's current skin & hairColor
    content = `
      <g transform="translate(44 47) scale(0.73) translate(-60 -55)">
        ${renderHairBack(itemId, hc)}
        ${renderMochiHead(skin)}
        <!-- Soft serene closed-eyes doll preview so the hairstyle is the hero -->
        <ellipse cx="35" cy="72.5" rx="6" ry="3.2" fill="#FF8FA3" opacity="0.58" />
        <ellipse cx="85" cy="72.5" rx="6" ry="3.2" fill="#FF8FA3" opacity="0.58" />
        <path d="M 39.5 66 Q 43.5 63.2 47.5 66" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
        <path d="M 72.5 66 Q 76.5 63.2 80.5 66" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
        <path d="M 56.5 72.6 Q 60 75.6 63.5 72.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
        ${renderHairFront(itemId, hc, 'hat_none')}
      </g>
    `;
  } else if (cat === 'outfits') {
    // Boutique wooden hanger + exact outfit torso & matching sleeves
    const arms = renderArmsAndPaws(itemId, skin, { hasProp: false, expression: 'normal', hidePaws: true });
    content = `
      <g transform="translate(44 47) scale(1.02) translate(-60 -100)">
        <!-- Honey-oak wooden boutique hanger -->
        <path d="M 59.5 74 C 59.5 69, 64.5 67.5, 64.5 64.5 C 64.5 61.5, 59 61, 57.5 64"
          fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 40 87 L 60 74 L 80 87" fill="none" stroke="#C98F5B" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 40 87 L 60 74 L 80 87" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${arms.leftArm}
        ${arms.rightArm}
        ${renderOutfitTorso(itemId)}
      </g>
    `;
  } else if (cat === 'hats') {
    if (itemId === 'hat_none') {
      content = `
        <g class="thumb-hat-none">
          <circle cx="44" cy="44" r="21" fill="#FFFDF8" stroke="#D7C3AC" stroke-width="2.2" stroke-dasharray="5 4" />
          ${renderSparkle(44, 42, 9.5, '#FFE899', INK, 1.7)}
          ${renderSparkle(57, 30, 4.5, '#FFCFD8', INK, 1.2)}
          <circle cx="31" cy="54" r="2.2" fill="#E6C59E" />
        </g>
      `;
    } else if (itemId === 'hat_strawberry_clip') {
      content = `
        <g transform="translate(44 46) scale(2.05) translate(-83 -44.5)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_cozy_beanie') {
      content = `
        <g transform="translate(44 47) scale(0.92) translate(-60 -27)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_baker_toque') {
      content = `
        <g transform="translate(44 47) scale(0.92) translate(-60 -23.5)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_durian_crown') {
      content = `
        <g transform="translate(44 48) scale(0.88) translate(-60 -26.5)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_frog_beret') {
      content = `
        <g transform="translate(44 48) scale(0.91) translate(-60 -29)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_cat_ears') {
      content = `
        <g transform="translate(44 48) scale(0.9) translate(-60 -27)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_chef_beret_rose') {
      content = `
        <g transform="translate(44 48) scale(0.91) translate(-60 -28)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_sleepy_nightcap') {
      content = `
        <g transform="translate(42 47) scale(0.82) translate(-65 -31)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_flower_crown') {
      content = `
        <g transform="translate(44 47) scale(0.92) translate(-60 -35)">
          ${renderHat(itemId)}
        </g>
      `;
    } else {
      content = `
        <g transform="translate(44 47) scale(0.9) translate(-60 -30)">
          ${renderHat(itemId)}
        </g>
      `;
    }
  } else if (cat === 'props') {
    if (itemId === 'prop_none') {
      // Cozy waving pair of chibi mitten paws ("Free Hands")
      content = `
        <g class="thumb-prop-none">
          <g transform="rotate(-14 33 47)">
            <ellipse cx="33" cy="47" rx="9.5" ry="11.5" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
            <ellipse cx="41.5" cy="45" rx="4.2" ry="3.2" transform="rotate(-20 41.5 45)" fill="${skin.fill}" stroke="${INK}" stroke-width="2.2" />
            <ellipse cx="32.5" cy="48.5" rx="4.2" ry="3" fill="#FF9EB0" opacity="0.45" />
          </g>
          <g transform="rotate(14 55 47)">
            <ellipse cx="55" cy="47" rx="9.5" ry="11.5" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
            <ellipse cx="46.5" cy="45" rx="4.2" ry="3.2" transform="rotate(20 46.5 45)" fill="${skin.fill}" stroke="${INK}" stroke-width="2.2" />
            <ellipse cx="55.5" cy="48.5" rx="4.2" ry="3" fill="#FF9EB0" opacity="0.45" />
          </g>
          ${renderSparkle(44, 24, 5.5, '#FFE899', INK, 1.3)}
        </g>
      `;
    } else if (itemId === 'prop_warm_matcha') {
      content = `
        <g transform="translate(44 48) scale(1.68) translate(-98.5 -96.5)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_croissant') {
      content = `
        <g transform="translate(44 46) scale(1.85) translate(-96.5 -104)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_boba_cup') {
      content = `
        <g transform="translate(44 48) scale(1.52) translate(-97.5 -96)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_berry_whisk') {
      content = `
        <g transform="translate(44 46) scale(1.48) translate(-96 -95)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_love_letter') {
      content = `
        <g transform="translate(44 46) scale(1.76) translate(-98 -102)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_plush_bee') {
      content = `
        <g transform="translate(44 46) scale(1.82) translate(-98 -101)">
          ${renderProp(itemId)}
        </g>
      `;
    } else {
      content = `
        <g transform="translate(44 46) scale(1.65) translate(-97 -100)">
          ${renderProp(itemId)}
        </g>
      `;
    }
  }

  // Fallback label lookup for accessibility
  const list = CLOSET_CATALOG[cat] || [];
  const itemMeta = list.find((i) => i.id === itemId);
  const label = itemMeta ? itemMeta.name : itemId;

  return `<svg class="closet-thumb-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(label)}">${renderStickerBackdrop(cat)}${content}</svg>`;
}

// ---------------------------------------------------------------------------
// EXPORT 4: renderPolaroidSVG(polaroid, youLook, herLook)
// ---------------------------------------------------------------------------

function renderPolaroidBackdrop(spotId, tier = 0) {
  switch (spotId) {
    case 'spot_window': {
      const isNight = tier >= 3;
      const skyFill = isNight ? '#39466E' : '#FDE9C9';
      const hillFill = isNight ? '#4E6288' : '#BCE0A6';
      return `
        <g class="polaroid-bg bg-window">
          <!-- Warm cottage wall -->
          <rect x="0" y="0" width="220" height="175" fill="#FBEEDB" />
          <!-- Subtle wallpaper stripes -->
          <g stroke="#F1DEC2" stroke-width="6" opacity="0.55">
            <line x1="20" y1="0" x2="20" y2="175" />
            <line x1="56" y1="0" x2="56" y2="175" />
            <line x1="164" y1="0" x2="164" y2="175" />
            <line x1="200" y1="0" x2="200" y2="175" />
          </g>
          <!-- Arched Bay Window -->
          <path d="M 38 134 L 38 48 C 38 20, 182 20, 182 48 L 182 134 Z"
            fill="${skyFill}" stroke="${INK}" stroke-width="2.6" />
          ${isNight
            ? `
              <!-- Starlit stargazer sky + golden crescent moon -->
              <path d="M 152 36 A 9 9 0 1 0 156 50 A 7 7 0 1 1 152 36 Z" fill="#FFE88A" />
              ${renderSparkle(68, 46, 4.5, '#FFF5BE', null, 0)}
              ${renderSparkle(112, 34, 3.8, '#FFF5BE', null, 0)}
              ${renderSparkle(92, 56, 3, '#FFF5BE', null, 0)}
              ${renderSparkle(140, 62, 3.2, '#FFF5BE', null, 0)}
            `
            : `
              <!-- Morning sunbeam glow & puffy cottage clouds -->
              <circle cx="148" cy="48" r="15" fill="#FFF3B8" opacity="0.9" />
              <path d="M 55 58 C 55 50, 67 48, 72 52 C 78 46, 92 49, 92 58 Z" fill="#FFFDF8" opacity="0.92" />
              <path d="M 116 68 C 116 62, 126 60, 130 64 C 135 59, 146 62, 146 68 Z" fill="#FFFDF8" opacity="0.85" />
            `}
          <!-- Distant meadow hills -->
          <path d="M 39 112 Q 86 92 132 110 Q 160 100 181 108 L 181 133 L 39 133 Z" fill="${hillFill}" opacity="0.85" />
          <!-- Window mullions -->
          <line x1="110" y1="24" x2="110" y2="132" stroke="#FFF8EE" stroke-width="4" />
          <line x1="39" y1="84" x2="181" y2="84" stroke="#FFF8EE" stroke-width="3.6" />
          <path d="M 38 134 L 38 48 C 38 20, 182 20, 182 48 L 182 134 Z" fill="none" stroke="${INK}" stroke-width="2.6" />
          ${tier >= 2
            ? `
              <!-- Scalloped café awning & flower box accents -->
              <path d="M 34 38 Q 48 48 62 38 Q 76 48 90 38 Q 104 48 118 38 Q 132 48 146 38 Q 160 48 174 38 Q 186 46 186 38 L 186 24 L 34 24 Z"
                fill="#F0A3AC" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
            `
            : `
              <!-- Soft gingham curtain corners -->
              <path d="M 28 20 L 62 20 C 56 54, 48 76, 30 92 Z" fill="#F4C7B8" stroke="${INK}" stroke-width="2" />
              <path d="M 192 20 L 158 20 C 164 54, 172 76, 190 92 Z" fill="#F4C7B8" stroke="${INK}" stroke-width="2" />
            `}
          <!-- Cozy window daybed / bench cushion -->
          <rect x="8" y="132" width="204" height="45" rx="14" fill="${tier >= 1 ? '#FFF5E4' : '#DFB182'}" stroke="${INK}" stroke-width="2.5" />
          <path d="M 18 146 Q 110 152 202 146" fill="none" stroke="${tier >= 1 ? '#E8C8A4' : '#B98756'}" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;
    }

    case 'spot_counter':
      return `
        <g class="polaroid-bg bg-counter">
          <!-- Soft mint-cream patisserie wall -->
          <rect x="0" y="0" width="220" height="175" fill="#F6F3E4" />
          <!-- Hanging café pennant bunting -->
          <path d="M 0 18 Q 110 36 220 18" fill="none" stroke="${INK}" stroke-width="1.8" />
          <polygon points="22,22 38,24 29,37" fill="#F4A4AE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <polygon points="56,26 72,27 63,40" fill="#FFE194" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <polygon points="94,28 110,28 102,41" fill="#A9CFA0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <polygon points="132,27 148,26 141,40" fill="#F4A4AE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <polygon points="170,24 186,21 179,36" fill="#FFE194" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Miniature bakery chalkboard menu on left -->
          <rect x="14" y="48" width="44" height="36" rx="5" fill="#4D5B53" stroke="#C89361" stroke-width="3" />
          <line x1="22" y1="60" x2="50" y2="60" stroke="#FFF7E6" stroke-width="2" stroke-linecap="round" opacity="0.8" />
          <line x1="22" y1="68" x2="43" y2="68" stroke="#FFF7E6" stroke-width="2" stroke-linecap="round" opacity="0.65" />
          <!-- Potted café herb on right shelf -->
          <rect x="166" y="72" width="40" height="6" rx="3" fill="#C98F5A" stroke="${INK}" stroke-width="1.8" />
          <path d="M 178 72 L 180 58 L 194 58 L 196 72 Z" fill="#E39774" stroke="${INK}" stroke-width="1.8" />
          <circle cx="187" cy="53" r="8" fill="#8EBF73" stroke="${INK}" stroke-width="1.8" />
          <!-- Foreground wooden / marble café counter ledge -->
          <rect x="-4" y="138" width="228" height="40" fill="${tier >= 3 ? '#FFF7EC' : '#D9A06C'}" stroke="${INK}" stroke-width="2.5" />
          <rect x="-4" y="134" width="228" height="10" rx="4" fill="${tier >= 2 ? '#E7B07C' : '#FFF4E2'}" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'spot_hearth':
      return `
        <g class="polaroid-bg bg-hearth">
          <!-- Warm honey-apricot bakery hearth room -->
          <rect x="0" y="0" width="220" height="175" fill="#FDEBD7" />
          <!-- Brick / honey-tile baking oven arch behind couple -->
          <path d="M 46 150 L 46 66 C 46 26, 174 26, 174 66 L 174 150 Z"
            fill="${tier >= 2 ? '#C5DFC1' : '#F7E7D5'}" stroke="${INK}" stroke-width="2.6" />
          <!-- Glowing amber hearth core -->
          <path d="M 74 146 L 74 88 C 74 62, 146 62, 146 88 L 146 146 Z"
            fill="#F9C07C" stroke="${INK}" stroke-width="2.2" />
          <ellipse cx="110" cy="118" rx="30" ry="20" fill="#FFE6A3" opacity="0.8" />
          <!-- Hanging copper pan & jam jar shelf -->
          <rect x="14" y="54" width="28" height="5" rx="2.5" fill="#C98F5A" stroke="${INK}" stroke-width="1.6" />
          <rect x="20" y="42" width="12" height="12" rx="3" fill="#F28492" stroke="${INK}" stroke-width="1.6" />
          <rect x="19" y="39" width="14" height="4" rx="1.5" fill="#FFF7E8" stroke="${INK}" stroke-width="1.5" />
          <circle cx="194" cy="58" r="11" fill="#DF9665" stroke="${INK}" stroke-width="2" />
          <line x1="194" y1="36" x2="194" y2="47" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <!-- Warm cottage wood floorboards -->
          <rect x="0" y="146" width="220" height="32" fill="#D9A77A" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'spot_wall':
      return `
        <g class="polaroid-bg bg-wall">
          <!-- Golden-hour honey wall -->
          <rect x="0" y="0" width="220" height="175" fill="#FBEAD6" />
          ${tier >= 3
            ? `
              <!-- Sunburst stained-glass roundel glow -->
              <circle cx="110" cy="64" r="46" fill="#FFE9B5" stroke="${INK}" stroke-width="2.2" opacity="0.92" />
              <circle cx="110" cy="64" r="30" fill="#FFD3D8" stroke="${INK}" stroke-width="1.8" opacity="0.8" />
              <circle cx="110" cy="64" r="14" fill="#FFF5CC" stroke="${INK}" stroke-width="1.6" />
            `
            : `
              <!-- Jute twine string with pinned mini Polaroids -->
              <path d="M 0 32 Q 110 52 220 32" fill="none" stroke="#9C7352" stroke-width="2.2" />
              <g transform="rotate(-8 42 44)">
                <rect x="28" y="34" width="26" height="30" rx="2.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" />
                <rect x="32" y="38" width="18" height="16" fill="#F9D5C4" />
              </g>
              <g transform="rotate(6 178 44)">
                <rect x="164" y="34" width="26" height="30" rx="2.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" />
                <rect x="168" y="38" width="18" height="16" fill="#CFE4C7" />
              </g>
            `}
          <!-- Trailing leafy vine accents -->
          <path d="M 10 10 Q 34 24 24 54" fill="none" stroke="#76A45C" stroke-width="2.2" stroke-linecap="round" />
          <ellipse cx="22" cy="24" rx="5" ry="3" transform="rotate(-20 22 24)" fill="#8DBE70" stroke="${INK}" stroke-width="1.3" />
          <ellipse cx="26" cy="40" rx="5" ry="3" transform="rotate(24 26 40)" fill="#8DBE70" stroke="${INK}" stroke-width="1.3" />
          <!-- Warm oak floor -->
          <rect x="0" y="146" width="220" height="32" fill="#DFB084" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'patio_pergola':
      return `
        <g class="polaroid-bg bg-patio-pergola">
          <!-- Open sunlit garden terrace sky & clover hills -->
          <rect x="0" y="0" width="220" height="175" fill="#DFF2FC" />
          <circle cx="176" cy="44" r="16" fill="#FFF3BA" opacity="0.92" />
          <path d="M 32 58 C 34 50, 46 48, 52 52 C 58 46, 72 49, 74 58 Z" fill="#FFFDF8" opacity="0.9" />
          <path d="M 0 116 Q 64 96 130 112 Q 176 100 220 114 L 220 148 L 0 148 Z" fill="#AED495" />
          <path d="M 0 128 Q 76 116 146 128 Q 186 122 220 128 L 220 148 L 0 148 Z" fill="#92BE78" />
          <!-- Cedar pergola posts & rafters overhead -->
          <rect x="8" y="14" width="12" height="134" rx="4" fill="#C98E59" stroke="${INK}" stroke-width="2.2" />
          <rect x="200" y="14" width="12" height="134" rx="4" fill="#C98E59" stroke="${INK}" stroke-width="2.2" />
          <rect x="-4" y="6" width="228" height="16" rx="5" fill="#D59B65" stroke="${INK}" stroke-width="2.3" />
          <line x1="48" y1="6" x2="48" y2="22" stroke="${INK}" stroke-width="1.8" />
          <line x1="110" y1="6" x2="110" y2="22" stroke="${INK}" stroke-width="1.8" />
          <line x1="172" y1="6" x2="172" y2="22" stroke="${INK}" stroke-width="1.8" />
          <!-- Trailing berry / wisteria vines & warm lanterns -->
          <path d="M 14 22 Q 46 44 64 26 Q 92 48 124 24 Q 162 46 206 24" fill="none" stroke="#6E9E56" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="38" cy="30" r="6" fill="#8EBF72" stroke="${INK}" stroke-width="1.6" />
          <circle cx="88" cy="34" r="6.5" fill="${tier >= 2 ? '#C6B4E8' : '#8EBF72'}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="144" cy="32" r="6.5" fill="${tier >= 2 ? '#C6B4E8' : '#8EBF72'}" stroke="${INK}" stroke-width="1.6" />
          <circle cx="182" cy="30" r="6" fill="#8EBF72" stroke="${INK}" stroke-width="1.6" />
          <circle cx="62" cy="30" r="3.4" fill="#F28492" stroke="${INK}" stroke-width="1.3" />
          <circle cx="164" cy="34" r="3.4" fill="#F28492" stroke="${INK}" stroke-width="1.3" />
          ${tier >= 1
            ? `
              <circle cx="52" cy="40" r="4.5" fill="#FFE688" stroke="${INK}" stroke-width="1.4" />
              <circle cx="110" cy="38" r="4.5" fill="#FFE688" stroke="${INK}" stroke-width="1.4" />
              <circle cx="168" cy="40" r="4.5" fill="#FFE688" stroke="${INK}" stroke-width="1.4" />
            `
            : ''}
          <!-- Mossy garden terrace stone floor -->
          <rect x="0" y="144" width="220" height="34" fill="#DDD4C3" stroke="${INK}" stroke-width="2.2" />
          <ellipse cx="42" cy="160" rx="22" ry="7" fill="#CBC1AE" stroke="${INK}" stroke-width="1.4" />
          <ellipse cx="176" cy="162" rx="24" ry="7" fill="#CBC1AE" stroke="${INK}" stroke-width="1.4" />
        </g>
      `;

    case 'patio_swing':
      return `
        <g class="polaroid-bg bg-patio-swing">
          <!-- Warm garden sky & blooming pastel rose hedge -->
          <rect x="0" y="0" width="220" height="175" fill="#FDEFD9" />
          <path d="M 0 112 Q 36 86 78 104 Q 112 82 152 102 Q 190 84 220 104 L 220 148 L 0 148 Z" fill="#9BC67F" stroke="${INK}" stroke-width="1.8" />
          <!-- Climbing garden blush roses -->
          <circle cx="28" cy="108" r="5" fill="#F6A2B0" stroke="${INK}" stroke-width="1.4" />
          <circle cx="192" cy="106" r="5.2" fill="#F6A2B0" stroke="${INK}" stroke-width="1.4" />
          <circle cx="110" cy="96" r="4.4" fill="#FFF3B8" stroke="${INK}" stroke-width="1.3" />
          <!-- Wooden A-frame canopy & braided swing ropes -->
          <rect x="8" y="8" width="204" height="12" rx="5" fill="#C98E59" stroke="${INK}" stroke-width="2.2" />
          <line x1="30" y1="20" x2="26" y2="140" stroke="#A67449" stroke-width="4" stroke-dasharray="5 3" />
          <line x1="190" y1="20" x2="194" y2="140" stroke="#A67449" stroke-width="4" stroke-dasharray="5 3" />
          ${tier >= 3
            ? `
              <!-- Scalloped rose awning top -->
              <path d="M 10 20 Q 32 34 54 20 Q 76 34 98 20 Q 120 34 142 20 Q 164 34 186 20 Q 202 32 210 20 L 210 8 L 10 8 Z"
                fill="#F4A5B0" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
            `
            : ''}
          <!-- Porch bench swing backrest & cozy cushion seat -->
          <rect x="18" y="102" width="184" height="44" rx="12" fill="${tier >= 2 ? '#DFB384' : '#E7C298'}" stroke="${INK}" stroke-width="2.3" />
          <rect x="14" y="136" width="192" height="28" rx="11" fill="${tier >= 1 ? '#FFF4E4' : '#D59C68'}" stroke="${INK}" stroke-width="2.4" />
          <rect x="0" y="160" width="220" height="18" fill="#B5D49B" />
        </g>
      `;

    case 'patio_pond':
      return `
        <g class="polaroid-bg bg-patio-pond">
          <!-- Soft misty sage garden backdrop -->
          <rect x="0" y="0" width="220" height="175" fill="#E9F5EA" />
          <path d="M 0 72 Q 56 54 112 68 Q 168 54 220 70 L 220 120 L 0 120 Z" fill="#B5D79E" />
          <!-- Shimmering garden lily pond -->
          <ellipse cx="110" cy="132" rx="106" ry="44" fill="#9ED3EC" stroke="${INK}" stroke-width="2.4" />
          <ellipse cx="110" cy="134" rx="84" ry="30" fill="#BCE4F6" opacity="0.65" />
          <!-- Mossy river stones framing the pond rim -->
          <ellipse cx="22" cy="110" rx="18" ry="11" fill="#CFC9BC" stroke="${INK}" stroke-width="2" />
          <ellipse cx="196" cy="112" rx="20" ry="12" fill="#CFC9BC" stroke="${INK}" stroke-width="2" />
          <ellipse cx="182" cy="103" rx="10" ry="5" fill="#89B86D" opacity="0.85" />
          <!-- Floating lily pads & blooming pink water lily -->
          <ellipse cx="40" cy="148" rx="14" ry="6" fill="#7FB566" stroke="${INK}" stroke-width="1.6" />
          <ellipse cx="182" cy="150" rx="15" ry="6.5" fill="#7FB566" stroke="${INK}" stroke-width="1.6" />
          <path d="M 176 148 C 178 140, 186 140, 188 148 Z" fill="#F7A7B8" stroke="${INK}" stroke-width="1.5" />
          ${tier >= 2
            ? `
              <!-- Bamboo garden spout & tiny koi silhouette -->
              <path d="M 176 74 L 198 62" stroke="#8FB86E" stroke-width="7" stroke-linecap="round" />
              <path d="M 176 74 L 198 62" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
              <ellipse cx="164" cy="132" rx="7" ry="3.2" fill="#F29559" opacity="0.82" />
            `
            : ''}
          <!-- Stone terrace edge in foreground -->
          <path d="M 0 156 Q 110 148 220 156 L 220 176 L 0 176 Z" fill="#DDD3C2" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'patio_picnic':
      return `
        <g class="polaroid-bg bg-patio-picnic">
          <!-- Sunlit clover meadow & blossoming garden hedge -->
          <rect x="0" y="0" width="220" height="175" fill="#E3F4FC" />
          <path d="M 0 88 Q 52 68 110 82 Q 168 68 220 86 L 220 175 L 0 175 Z" fill="#A2CE84" />
          <circle cx="30" cy="108" r="3" fill="#FFFDF7" />
          <circle cx="192" cy="104" r="3" fill="#FFE688" />
          <circle cx="176" cy="116" r="2.6" fill="#FFB7C5" />
          ${tier >= 2
            ? `
              <!-- Scalloped cream bistro parasol overhead -->
              <path d="M 14 34 Q 110 -12 206 34 Q 186 44 166 34 Q 146 44 126 34 Q 110 44 94 34 Q 74 44 54 34 Q 34 44 14 34 Z"
                fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
            `
            : ''}
          <!-- Gingham picnic blanket spread across foreground -->
          <path d="M 10 132 L 210 132 L 222 176 L -2 176 Z" fill="#FFF6EA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <g fill="#F29AA6" opacity="0.45">
            <rect x="16" y="142" width="188" height="10" />
            <rect x="8" y="160" width="204" height="10" />
            <rect x="46" y="132" width="14" height="44" />
            <rect x="103" y="132" width="14" height="44" />
            <rect x="160" y="132" width="14" height="44" />
          </g>
          <!-- Wicker snack basket tucked at left -->
          <rect x="12" y="114" width="32" height="22" rx="6" fill="#D9A06C" stroke="${INK}" stroke-width="2" />
          <path d="M 18 114 C 20 100, 36 100, 38 114" fill="none" stroke="${INK}" stroke-width="2" />
        </g>
      `;

    case 'loft_skylight':
      return `
        <g class="polaroid-bg bg-loft-skylight">
          <!-- Warm birch A-frame attic ceiling & slanted rafters -->
          <rect x="0" y="0" width="220" height="175" fill="#F4E7D5" />
          <polygon points="0,0 44,0 0,88" fill="#D59D6B" stroke="${INK}" stroke-width="2.2" />
          <polygon points="220,0 176,0 220,88" fill="#D59D6B" stroke="${INK}" stroke-width="2.2" />
          <!-- Slanted twilight roof skylight window -->
          <rect x="42" y="14" width="136" height="96" rx="10" fill="#2C3559" stroke="${INK}" stroke-width="2.6" />
          <path d="M 148 30 A 10 10 0 1 0 152 46 A 7.5 7.5 0 1 1 148 30 Z" fill="#FFE688" />
          ${renderSparkle(70, 38, 5, '#FFF5C2', null, 0)}
          ${renderSparkle(114, 30, 4.2, '#FFE688', null, 0)}
          ${renderSparkle(92, 62, 3.6, '#FFF5C2', null, 0)}
          ${renderSparkle(144, 68, 3.8, '#FFE688', null, 0)}
          <circle cx="62" cy="76" r="1.6" fill="#FFF8D6" />
          <circle cx="128" cy="52" r="1.4" fill="#FFF8D6" />
          <line x1="110" y1="16" x2="110" y2="108" stroke="#E8D2B4" stroke-width="3.6" />
          <rect x="42" y="14" width="136" height="96" rx="10" fill="none" stroke="${INK}" stroke-width="2.6" />
          ${tier >= 2
            ? `
              <!-- Mini brass telescope silhouetted beside skylight -->
              <path d="M 164 114 L 194 94" stroke="#E5B254" stroke-width="6" stroke-linecap="round" />
              <path d="M 164 114 L 194 94" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
              <path d="M 178 106 L 170 144 M 178 106 L 188 144" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
            `
            : ''}
          <!-- Pale Nordic birch loft floor -->
          <rect x="0" y="144" width="220" height="34" fill="#EADBC6" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'loft_shelf':
      return `
        <g class="polaroid-bg bg-loft-shelf">
          <!-- Starry twilight attic wall & timber eaves -->
          <rect x="0" y="0" width="220" height="175" fill="#3B446B" />
          <polygon points="0,0 38,0 0,72" fill="#B88255" stroke="${INK}" stroke-width="2.2" />
          <polygon points="220,0 182,0 220,72" fill="#B88255" stroke="${INK}" stroke-width="2.2" />
          <!-- Stepped honey-oak plushie & book cubbies -->
          <rect x="26" y="24" width="168" height="122" rx="8" fill="#D8A06B" stroke="${INK}" stroke-width="2.4" />
          <rect x="34" y="32" width="46" height="36" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8" />
          <rect x="87" y="32" width="46" height="36" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8" />
          <rect x="140" y="32" width="46" height="36" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8" />
          <rect x="34" y="76" width="46" height="36" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8" />
          <rect x="140" y="76" width="46" height="36" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8" />
          <!-- Tiny clawed plushies & storybook spines on shelves -->
          <circle cx="57" cy="54" r="10" fill="#F5CE93" stroke="${INK}" stroke-width="1.6" />
          <ellipse cx="52" cy="42" rx="3" ry="6" fill="#F5CE93" stroke="${INK}" stroke-width="1.4" />
          <ellipse cx="62" cy="42" rx="3" ry="6" fill="#F5CE93" stroke="${INK}" stroke-width="1.4" />
          <circle cx="110" cy="54" r="10" fill="#97C97E" stroke="${INK}" stroke-width="1.6" />
          <circle cx="105" cy="46" r="3.4" fill="#97C97E" stroke="${INK}" stroke-width="1.3" />
          <circle cx="115" cy="46" r="3.4" fill="#97C97E" stroke="${INK}" stroke-width="1.3" />
          <rect x="148" y="42" width="8" height="24" rx="1.5" fill="#F295A1" stroke="${INK}" stroke-width="1.3" />
          <rect x="158" y="46" width="8" height="20" rx="1.5" fill="#FFE280" stroke="${INK}" stroke-width="1.3" />
          <rect x="168" y="40" width="9" height="26" rx="1.5" fill="#9AC7E8" stroke="${INK}" stroke-width="1.3" />
          <rect x="0" y="146" width="220" height="32" fill="#EADBC6" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'loft_vinyl':
      return `
        <g class="polaroid-bg bg-loft-vinyl">
          <!-- Deep indigo attic illuminated by star projector glow -->
          <rect x="0" y="0" width="220" height="175" fill="#2D3559" />
          <circle cx="110" cy="48" r="68" fill="#54639E" opacity="0.45" />
          ${renderSparkle(40, 32, 4.8, '#FFE688', null, 0)}
          ${renderSparkle(84, 22, 3.8, '#FFF5C2', null, 0)}
          ${renderSparkle(142, 26, 4.4, '#FFCFD8', null, 0)}
          ${renderSparkle(182, 42, 4.6, '#FFE688', null, 0)}
          <circle cx="62" cy="52" r="1.8" fill="#FFE688" />
          <circle cx="164" cy="58" r="1.8" fill="#FFF5C2" />
          <!-- Walnut stereo console & spinning vinyl turntable -->
          <rect x="18" y="102" width="184" height="48" rx="8" fill="#B98055" stroke="${INK}" stroke-width="2.4" />
          <ellipse cx="66" cy="102" rx="22" ry="7" fill="#3B2E36" stroke="${INK}" stroke-width="2" />
          <ellipse cx="66" cy="102" rx="7" ry="2.4" fill="#F295A1" />
          <!-- Crystal planetarium orb lamp -->
          <circle cx="168" cy="88" r="13" fill="#FFE99B" stroke="${INK}" stroke-width="2" opacity="0.92" />
          ${renderSparkle(168, 88, 5, '#FFFDF7', null, 0)}
          <rect x="0" y="146" width="220" height="32" fill="#535C7A" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;

    case 'loft_bed':
      return `
        <g class="polaroid-bg bg-loft-bed">
          <!-- Starry midnight attic nook -->
          <rect x="0" y="0" width="220" height="175" fill="#2E365C" />
          <path d="M 176 24 A 9 9 0 1 0 180 38 A 6.8 6.8 0 1 1 176 24 Z" fill="#FFE688" />
          ${renderSparkle(44, 30, 4.4, '#FFE688', null, 0)}
          ${renderSparkle(110, 22, 4.2, '#FFF5C2', null, 0)}
          ${renderSparkle(146, 44, 3.4, '#FFF5C2', null, 0)}
          ${tier >= 3
            ? `
              <!-- Draped sheer starlight canopy curtains -->
              <path d="M 0 0 L 110 18 L 220 0 L 220 104 Q 172 64 156 16 L 64 16 Q 48 64 0 104 Z"
                fill="#E8EEFF" fill-opacity="0.28" stroke="#FFF4D4" stroke-width="1.8" stroke-linejoin="round" />
            `
            : ''}
          <!-- Warm moon-and-star fairy string -->
          <path d="M 0 26 Q 110 46 220 26" fill="none" stroke="#FFE688" stroke-width="1.6" opacity="0.85" />
          <circle cx="38" cy="33" r="3.8" fill="#FFE688" stroke="${INK}" stroke-width="1.2" />
          <circle cx="84" cy="39" r="3.8" fill="#FFE688" stroke="${INK}" stroke-width="1.2" />
          <circle cx="136" cy="39" r="3.8" fill="#FFE688" stroke="${INK}" stroke-width="1.2" />
          <circle cx="182" cy="33" r="3.8" fill="#FFE688" stroke="${INK}" stroke-width="1.2" />
          <!-- Marshmallow cloud floor-bed headboard & quilted duvet -->
          <path d="M 16 144 C 12 118, 34 102, 60 110 C 78 96, 142 96, 160 110 C 186 102, 208 118, 204 144 Z"
            fill="#FFF7EB" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <rect x="6" y="138" width="208" height="38" rx="16" fill="#C7D5F5" stroke="${INK}" stroke-width="2.4" />
          <path d="M 16 154 Q 110 162 204 154" fill="none" stroke="#FFF8EC" stroke-width="2.4" stroke-linecap="round" />
        </g>
      `;

    case 'spot_lounge':
    default:
      return `
        <g class="polaroid-bg bg-lounge">
          <!-- Snug pastel cream living nook -->
          <rect x="0" y="0" width="220" height="175" fill="#FDF2E6" />
          ${tier >= 3
            ? `
              <!-- Starlight pillow-fort draped linen canopy -->
              <path d="M 0 0 L 110 20 L 220 0 L 220 96 Q 170 60 156 16 L 64 16 Q 50 60 0 96 Z"
                fill="#FFF8EE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
            `
            : ''}
          <!-- Warm string of glowing fairy bulbs -->
          <path d="M 0 22 Q 110 42 220 22" fill="none" stroke="${INK}" stroke-width="1.7" />
          <circle cx="34" cy="29" r="4.2" fill="#FFE68C" stroke="${INK}" stroke-width="1.4" />
          <circle cx="76" cy="34" r="4.2" fill="#FFE68C" stroke="${INK}" stroke-width="1.4" />
          <circle cx="144" cy="34" r="4.2" fill="#FFE68C" stroke="${INK}" stroke-width="1.4" />
          <circle cx="186" cy="29" r="4.2" fill="#FFE68C" stroke="${INK}" stroke-width="1.4" />
          <!-- Plush cloud loveseat backrest / braided rug -->
          <rect x="16" y="106" width="188" height="58" rx="22" fill="${tier >= 1 ? '#F7E3D2' : '#E8C5A2'}" stroke="${INK}" stroke-width="2.4" />
          <ellipse cx="110" cy="158" rx="96" ry="22" fill="#F2B8B5" stroke="${INK}" stroke-width="2.2" opacity="0.88" />
          <ellipse cx="110" cy="158" rx="74" ry="14" fill="#FFF4E2" opacity="0.72" />
        </g>
      `;
  }
}

export function renderPolaroidSVG(polaroid, youLook, herLook) {
  const meta = polaroid && typeof polaroid === 'object' ? polaroid : {};
  const fallbackSpot =
    meta.roomId === 'garden'
      ? 'patio_swing'
      : meta.roomId === 'loft'
        ? 'loft_bed'
        : 'spot_lounge';
  const spotId = meta.spotId || fallbackSpot;
  const tier = typeof meta.tier === 'number' ? meta.tier : 0;
  const spotCfg = getSpotConfig(spotId);
  const tierCfg = getSpotTierConfig(spotId, tier);
  const label = meta.title || tierCfg.sceneTitle || spotCfg.name;

  const seated =
    spotId === 'spot_window' ||
    spotId === 'spot_lounge' ||
    spotId === 'patio_swing' ||
    spotId === 'patio_picnic' ||
    spotId === 'loft_bed';

  const youArt = renderChibiAvatar(normalizeLook(youLook, 'you'), {
    who: 'you',
    expression: 'happy',
    seated,
    flipX: false,
    standalone: false,
  });

  const herArt = renderChibiAvatar(normalizeLook(herLook, 'her'), {
    who: 'her',
    expression: 'blush',
    seated,
    flipX: true,
    standalone: false,
  });

  const lighting = meta.lighting || 'day';
  const lightingWash =
    lighting === 'golden'
      ? '<rect x="0" y="0" width="220" height="175" fill="#FFB96B" opacity="0.16" />'
      : lighting === 'dusk'
        ? `<rect x="0" y="0" width="220" height="175" fill="#334070" opacity="0.22" />
           <circle cx="38" cy="24" r="14" fill="#FFE8A3" opacity="0.26" />
           <circle cx="182" cy="26" r="14" fill="#FFE8A3" opacity="0.26" />`
        : '';

  return `
    <svg class="polaroid-scene-svg" viewBox="0 0 220 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(label)}">
      ${renderPolaroidBackdrop(spotId, tier)}

      <!-- Couple posing affectionately side-by-side -->
      <g class="polaroid-couple">
        <g transform="translate(26 42) scale(0.84) rotate(3 60 112)">
          ${youArt}
        </g>
        <g transform="translate(94 42) scale(0.84) rotate(-3 60 112)">
          ${herArt}
        </g>
      </g>

      ${lightingWash}

      <!-- Floating keepsake hearts & sparkles -->
      <g class="polaroid-overlay">
        ${renderHeart(110, 44, 1.55, '#F58597', 1.9)}
        ${renderHeart(86, 30, 0.92, '#FFB0BE', 1.5)}
        ${renderHeart(134, 32, 0.85, '#FF9EAE', 1.5)}
        ${renderSparkle(28, 34, 5.5, '#FFF3B0', INK, 1.3)}
        ${renderSparkle(192, 40, 5.8, '#FFF3B0', INK, 1.3)}
        ${renderSparkle(110, 22, 4.4, '#FFF8D6', INK, 1.2)}
        <!-- Subtle glossy printed-photo sheen across top-left corner -->
        <polygon points="0,0 82,0 0,68" fill="#FFFDF7" opacity="0.14" />
        <!-- Crisp warm inner photo frame edge -->
        <rect x="1.2" y="1.2" width="217.6" height="172.6" rx="4" fill="none" stroke="#4A352A" stroke-opacity="0.18" stroke-width="2.4" />
      </g>
    </svg>
  `;
}

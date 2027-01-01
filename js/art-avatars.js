// Honeycrumb Nook: Chibi Mochi Avatar, Duo Room Staging, Closet Stickers & Polaroid Vignettes
// Anti-Slop Kawaii Vector Art: Studio Ghibli x Usagi Shima x Animal Crossing proportions
// Strict Rules: ZERO raw Unicode emojis, ZERO em-dashes, ZERO en-dashes. Deep #3B2820 espresso outlines.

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

const INK = '#3B2820';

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
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1.01, 0.99); }
      25% { transform: translateY(-4.6px) rotate(-2.4deg) scale(0.985, 1.02); }
      50% { transform: translateY(0.6px) rotate(0deg) scale(1.015, 0.985); }
      75% { transform: translateY(-4.6px) rotate(2.4deg) scale(0.985, 1.02); }
    }
    @keyframes hc-leg-step-l {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-6px) rotate(19deg); }
      50% { transform: translateY(0px) rotate(0deg); }
      75% { transform: translateY(1px) rotate(-14deg); }
    }
    @keyframes hc-leg-step-r {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(1px) rotate(-14deg); }
      50% { transform: translateY(0px) rotate(0deg); }
      75% { transform: translateY(-6px) rotate(19deg); }
    }
    @keyframes hc-arm-swing-l {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-21deg); }
      50% { transform: rotate(0deg); }
      75% { transform: rotate(18deg); }
    }
    @keyframes hc-arm-swing-r {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(18deg); }
      50% { transform: rotate(0deg); }
      75% { transform: rotate(-21deg); }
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
    @keyframes hc-idle-breathe {
      0%, 100% { transform: translateY(0px) scale(1, 1); }
      50% { transform: translateY(-1.3px) scale(1.01, 1.015); }
    }
    @keyframes hc-seated-kick-l {
      0%, 100% { transform: translateY(0px) rotate(-2deg); }
      50% { transform: translateY(-2px) rotate(4deg); }
    }
    @keyframes hc-seated-kick-r {
      0%, 100% { transform: translateY(0px) rotate(2deg); }
      50% { transform: translateY(-2px) rotate(-4deg); }
    }
    @keyframes hc-hair-breeze {
      0%, 100% { transform: rotate(-1.3deg); }
      50% { transform: rotate(1.9deg); }
    }
    @keyframes hc-cuddle-sway-l {
      0%, 100% { transform: rotate(2deg) translateX(1.2px); }
      50% { transform: rotate(4deg) translateX(2.5px); }
    }
    @keyframes hc-cuddle-sway-r {
      0%, 100% { transform: rotate(-2deg) translateX(-1.2px); }
      50% { transform: rotate(-4deg) translateX(-2.5px); }
    }
    @keyframes hc-cuddle-heart-rise {
      0% { transform: translateY(4px) scale(0.76); opacity: 0; }
      22% { transform: translateY(-2px) scale(1); opacity: 0.92; }
      72% { transform: translateY(-13px) scale(1.04); opacity: 0.85; }
      100% { transform: translateY(-20px) scale(0.92); opacity: 0; }
    }
    @keyframes hc-act-tv-bob {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-1.2px) rotate(-0.8deg); }
    }
    @keyframes hc-act-soak-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.1px); }
    }
    @keyframes hc-act-type {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-0.8px) rotate(0.9deg); }
      75% { transform: translateY(0.5px) rotate(-0.7deg); }
    }
    @keyframes hc-act-cuddle {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(2.6deg); }
    }
    @keyframes hc-act-stir {
      0%, 100% { transform: translateX(0px) rotate(0deg); }
      50% { transform: translateX(1.6px) rotate(1.5deg); }
    }
    @keyframes hc-act-tv-lean {
      0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
      50% { transform: translate(1.2px, 0.5px) rotate(1.8deg); }
    }
    @keyframes hc-act-tv-kiss {
      0%, 100% { transform: scale(1) translate(0px, 0px); }
      45% { transform: scale(1.04) translate(2px, -1px); }
    }
    @keyframes hc-act-kiss-heart {
      0% { transform: translate(0px, 4px) scale(0.75); opacity: 0.45; }
      50% { transform: translate(2px, -4px) scale(1.08); opacity: 1; }
      100% { transform: translate(3px, -10px) scale(0.88); opacity: 0; }
    }
    @keyframes hc-zzz-float {
      0% { transform: translate3d(0px, 3px, 0) scale(0.88); opacity: 0; }
      20% { opacity: 0.94; }
      78% { opacity: 0.86; }
      100% { transform: translate3d(6px, -11px, 0) scale(1.06); opacity: 0; }
    }
    @keyframes hc-vanity-brush {
      0%, 100% { transform: translate3d(-1.8px, 0px, 0) rotate(-2deg); }
      50% { transform: translate3d(2.0px, -0.8px, 0) rotate(2.4deg); }
    }
    @keyframes hc-popcorn-arm {
      0%, 100% { transform: rotate(0deg); }
      45% { transform: translate3d(0px, -2.4px, 0) rotate(-7deg); }
    }
    @keyframes hc-popcorn-toss {
      0%, 100% { transform: translate3d(0px, 4px, 0) scale(0.88) rotate(-12deg); opacity: 0.72; }
      50% { transform: translate3d(-4px, -12px, 0) scale(1.08) rotate(18deg); opacity: 1; }
    }
    @keyframes hc-cook-spoon-stir {
      0%, 100% { transform: translate3d(-1.8px, 0px, 0) rotate(-3deg); }
      50% { transform: translate3d(2.2px, 0.8px, 0) rotate(3.5deg); }
    }
    @keyframes hc-arm-carry-steady {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: translateY(-1px) rotate(4deg); }
      50% { transform: rotate(0deg); }
      75% { transform: translateY(-1px) rotate(-4deg); }
    }
    .chibi-activity-anim {
      transform-box: fill-box;
      transform-origin: 50% 85%;
    }
    .chibi-activity-anim.is-activity-watch_tv,
    .chibi-activity-anim.is-activity-watch_tv_arm {
      animation: hc-act-tv-bob 4.2s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-watch_tv_lean {
      animation: hc-act-tv-lean 3.2s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-watch_tv_kiss {
      animation: hc-act-tv-kiss 1.8s ease-in-out infinite;
    }
    .chibi-tv-kiss-pop {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-act-kiss-heart 1.6s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-bath_soak {
      animation: hc-act-soak-float 3.4s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-desk_type {
      animation: hc-act-type 0.85s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-cuddle_lean,
    .chibi-activity-anim.is-activity-sofa_blanket,
    .chibi-activity-anim.is-activity-vanity_mask {
      animation: hc-act-cuddle 3.1s ease-in-out infinite;
    }
    .chibi-activity-anim.is-activity-cook_stir,
    .chibi-activity-anim.is-activity-kitchen_cook,
    .chibi-activity-anim.is-activity-water_plant {
      animation: hc-act-stir 1.1s ease-in-out infinite;
    }
    .chibi-zzz-float {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-zzz-float 2.9s ease-in-out infinite;
    }
    .chibi-brush-motion {
      transform-box: fill-box;
      transform-origin: 65% 45%;
      animation: hc-vanity-brush 0.48s ease-in-out infinite;
    }
    .chibi-popcorn-arm {
      transform-box: fill-box;
      transform-origin: 20% 80%;
      animation: hc-popcorn-arm 1.15s ease-in-out infinite;
    }
    .chibi-popcorn-puff {
      transform-box: fill-box;
      transform-origin: center;
      animation: hc-popcorn-toss 1.15s ease-in-out infinite;
    }
    .chibi-cook-spoon {
      transform-box: fill-box;
      transform-origin: 68% 60%;
      animation: hc-cook-spoon-stir 1.1s ease-in-out infinite;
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
    .chibi-breathe-wrap {
      transform-box: fill-box;
      transform-origin: 50% 92%;
      animation: hc-idle-breathe 3.4s ease-in-out infinite;
    }
    .partner-her .chibi-breathe-wrap {
      animation-delay: 1.35s;
    }
    .is-walking .chibi-breathe-wrap,
    .chibi-walk-rig.is-walking .chibi-breathe-wrap {
      animation: none;
    }
    .chibi-hair-breeze {
      transform-box: fill-box;
      transform-origin: 50% 10%;
      animation: hc-hair-breeze 3.8s ease-in-out infinite;
    }
    .partner-her .chibi-hair-breeze {
      animation-delay: 1.5s;
    }
    .chibi-leg-left,
    .chibi-leg-right {
      transform-box: fill-box;
      transform-origin: 50% 10%;
    }
    .chibi-toe-anim-l {
      transform-box: fill-box;
      transform-origin: 50% 15%;
      animation: hc-seated-kick-l 2.6s ease-in-out infinite;
    }
    .chibi-toe-anim-r {
      transform-box: fill-box;
      transform-origin: 50% 15%;
      animation: hc-seated-kick-r 2.6s ease-in-out 1.3s infinite;
    }
    .partner-her .chibi-toe-anim-l {
      animation-delay: 0.65s;
    }
    .partner-her .chibi-toe-anim-r {
      animation-delay: 1.95s;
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
      animation: hc-walk-bob 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
    }
    .is-walking .chibi-leg-left,
    .chibi-walk-rig.is-walking .chibi-leg-left {
      animation: hc-leg-step-l 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
    }
    .is-walking .chibi-leg-right,
    .chibi-walk-rig.is-walking .chibi-leg-right {
      animation: hc-leg-step-r 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
    }
    .is-walking .arm-left,
    .chibi-walk-rig.is-walking .arm-left {
      animation: hc-arm-swing-l 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
    }
    .is-walking .arm-right,
    .chibi-walk-rig.is-walking .arm-right {
      animation: hc-arm-swing-r 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
    }
    .is-walking .arm-right.arm-carry-steady,
    .chibi-walk-rig.is-walking .arm-right.arm-carry-steady {
      animation: hc-arm-carry-steady 0.38s ease-in-out infinite;
    }
    .is-walking .chibi-ground-shadow {
      animation: hc-shadow-pulse 0.38s cubic-bezier(0.36, 0, 0.64, 1) infinite;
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
    .coop-actor.is-cuddling-left .coop-actor-motion {
      animation: hc-cuddle-sway-l 3.2s ease-in-out infinite;
    }
    .coop-actor.is-cuddling-right .coop-actor-motion {
      animation: hc-cuddle-sway-r 3.2s ease-in-out infinite;
    }
    .chibi-cuddle-heart-1,
    .chibi-cuddle-heart-2 {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      pointer-events: none;
    }
    .coop-actor.is-cuddling-left .chibi-cuddle-heart-1 {
      animation: hc-cuddle-heart-rise 3.2s ease-in-out infinite;
    }
    .coop-actor.is-cuddling-right .chibi-cuddle-heart-2 {
      animation: hc-cuddle-heart-rise 3.2s ease-in-out 1.6s infinite;
    }
    [data-scene-paused="true"] .chibi-group *,
    [data-scene-paused="true"] .duo-stage *,
    [data-idle-cool="true"] .chibi-group *,
    [data-idle-cool="true"] .duo-stage *,
    [data-power-mode="cool"] .chibi-group *,
    [data-power-mode="cool"] .duo-stage *,
    [data-power-mode="saver"] .chibi-group *,
    [data-power-mode="saver"] .duo-stage * {
      animation-play-state: paused !important;
    }
    @media (prefers-reduced-motion: reduce) {
      .eye-blink,
      .steam-wisp,
      .floating-heart,
      .chibi-walk-rig,
      .chibi-breathe-wrap,
      .chibi-hair-breeze,
      .chibi-ground-shadow,
      .chibi-leg-left,
      .chibi-leg-right,
      .chibi-toe-anim-l,
      .chibi-toe-anim-r,
      .arm-left,
      .arm-right,
      .coop-actor-motion,
      .duo-duet-fx,
      .chibi-cuddle-heart-1,
      .chibi-cuddle-heart-2,
      .chibi-activity-anim,
      .chibi-tv-kiss-pop,
      .chibi-zzz-float,
      .chibi-brush-motion,
      .chibi-popcorn-arm,
      .chibi-popcorn-puff,
      .chibi-cook-spoon {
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

const VALID_STYLES = new Set(['masculine', 'feminine', 'cozy']);

const VALID_FACE_IDS = new Set([
  'face_cozy_smile',
  'face_sparkle_eyes',
  'face_cool_smirk',
  'face_cheeky_cat',
  'face_derpy_blep',
  'face_grumpy_pout',
  'face_sleepy_drool',
  'face_smug_gremlin',
  'face_starstruck',
  'face_dramatic_shock',
  'face_shy_swirl',
  'face_cool_shades',
  'face_kissy_blush',
  'face_heart_eyes',
  'face_tiny_uwu',
  'face_sun_grin',
  'face_freckle_grin',
]);

const DEFAULT_LOOKS = {
  you: {
    style: 'masculine',
    skin: 'warm',
    hairColor: 'espresso',
    hair: 'hair_curtain_flow',
    face: 'face_cozy_smile',
    outfit: 'out_cream_knit',
    hat: 'hat_none',
    prop: 'prop_warm_matcha',
  },
  her: {
    style: 'feminine',
    skin: 'peach',
    hairColor: 'chestnut',
    hair: 'hair_wavy_bob',
    face: 'face_sparkle_eyes',
    outfit: 'out_baker_apron',
    hat: 'hat_strawberry_clip',
    prop: 'prop_croissant',
  },
};

function normalizeStyle(style, who = 'you') {
  if (VALID_STYLES.has(style)) return style;
  return who === 'her' ? 'feminine' : 'masculine';
}

function normalizeFaceId(faceId, who = 'you') {
  if (VALID_FACE_IDS.has(faceId)) return faceId;
  return who === 'her' ? 'face_sparkle_eyes' : 'face_cozy_smile';
}

function normalizeLook(look, who = 'you') {
  const base = DEFAULT_LOOKS[who] || DEFAULT_LOOKS.you;
  const src = look && typeof look === 'object' ? look : {};
  return {
    style: normalizeStyle(src.style || base.style, who),
    skin: src.skin || base.skin,
    hairColor: src.hairColor || base.hairColor,
    hair: src.hair || base.hair,
    face: normalizeFaceId(src.face || base.face, who),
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
    hatId === 'hat_sleepy_nightcap' ||
    hatId === 'hat_corduroy_cap' ||
    hatId === 'hat_straw_boater' ||
    hatId === 'hat_bunny_hood' ||
    hatId === 'hat_bucket_sage' ||
    hatId === 'hat_sailor_cap' ||
    hatId === 'hat_paris_beret' ||
    hatId === 'hat_beach_sunhat' ||
    hatId === 'hat_aurora_fur_hood' ||
    hatId === 'hat_venice_boater' ||
    hatId === 'hat_seoul_bear_beanie' ||
    hatId === 'hat_tuscany_sunhat'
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
// 1. Hair Layers (16 Categorized Styles: 6 Male, 6 Female, 4 Cozy)
// ---------------------------------------------------------------------------

function renderHairBack(hairId, hc, hatId = 'hat_none') {
  const underFullHat = isFullCrownHat(hatId);
  switch (hairId) {
    // --- 6 Male Styles: Open ears, clean sideburns, short tapered nape (<= y:79) ---
    case 'hair_curtain_flow':
      return `
        <g class="hair-back hair-curtain-flow">
          <path d="M 27 42
            C 22 49, 23 58, 25 65
            L 28 73
            C 32 76, 44 76.5, 60 76.5
            C 76 76.5, 88 76, 92 73
            L 95 65
            C 97 58, 98 49, 93 42
            C 86 24, 34 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_textured_quiff':
      return `
        <g class="hair-back hair-textured-quiff">
          <path d="M 27 42
            C 23 48, 24 57, 26 62
            L 30 69
            C 38 71.5, 82 71.5, 90 69
            L 94 62
            C 96 57, 97 48, 93 42
            C 86 23, 34 23, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_clean_fade':
      return `
        <g class="hair-back hair-clean-fade">
          <path d="M 27.5 42
            C 24 47, 24.5 55, 26.5 60
            L 31 66
            C 40 68, 80 68, 89 66
            L 93.5 60
            C 95.5 55, 96 47, 92.5 42
            C 86 24, 34 24, 27.5 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 27.5 58 L 31 65.5 L 89 65.5 L 92.5 58" fill="${INK}" opacity="0.16" />
        </g>
      `;

    case 'hair_side_part_soft':
      return `
        <g class="hair-back hair-side-part-soft">
          <path d="M 27 42
            C 22.5 48.5, 23 57, 25.5 63.5
            L 29.5 71
            C 38 73.5, 82 73.5, 90.5 71
            L 94.5 63.5
            C 97 57, 97.5 48.5, 93 42
            C 86 24, 34 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_spiky_tuft':
      return `
        <g class="hair-back hair-spiky-tuft">
          <path d="M 26 43
            L 21.5 49 L 25.5 56 L 24 63
            L 30 71
            C 40 73.5, 80 73.5, 90 71
            L 96 63 L 94.5 56 L 98.5 49 L 94 43
            C 86 23, 34 23, 26 43 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_wolf_cut':
      return `
        <g class="hair-back hair-wolf-cut">
          <path d="M 26 42
            C 20 49, 21 59, 23.5 66
            L 19.5 73 L 26.5 73.5 L 25 78
            C 32 79, 44 77.5, 60 77.5
            C 76 77.5, 88 79, 95 78
            L 93.5 73.5 L 100.5 73 L 96.5 66
            C 99 59, 100 49, 94 42
            C 86 24, 34 24, 26 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 23.5 71 L 28 75.5 M 96.5 71 L 92 75.5" fill="none" stroke="${hc.hi}" stroke-width="2.1" stroke-linecap="round" opacity="0.6" />
        </g>
      `;

    // --- 6 Female Styles ---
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

    case 'hair_long_waves':
      return `
        <g class="hair-back hair-long-waves">
          <path d="M 26 42
            C 16 52, 14 70, 17 86
            C 13 94, 15 106, 23 111
            C 28 114, 33 111, 36 105
            C 44 109, 52 108, 60 108
            C 68 108, 76 109, 84 105
            C 87 111, 92 114, 97 111
            C 105 106, 107 94, 103 86
            C 106 70, 104 52, 94 42
            C 86 24, 34 24, 26 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 21 72 C 17 80, 22 89, 20 97 C 19 102, 23 106, 27 104" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.62" />
          <path d="M 99 72 C 103 80, 98 89, 100 97 C 101 102, 97 106, 93 104" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.62" />
        </g>
      `;

    case 'hair_twin_puffs':
      return `
        <g class="hair-back hair-twin-puffs">
          <path d="M 26 44 C 20 56, 21 77, 34 86 L 86 86 C 99 77, 100 56, 94 44 C 86 24, 34 24, 26 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <g class="chibi-hair-breeze">
            <path d="M 24 61 C 12 60, 6 69, 9 79 C 11 87, 21 90, 29 84 C 33 78, 32 65, 24 61 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
            <path d="M 14 70 C 13 65, 19 64, 22 67" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
          </g>
          <ellipse cx="26" cy="70" rx="3.2" ry="5.2" transform="rotate(14 26 70)" fill="#F6B89A" stroke="${INK}" stroke-width="2" />
          <g class="chibi-hair-breeze">
            <path d="M 96 61 C 108 60, 114 69, 111 79 C 109 87, 99 90, 91 84 C 87 78, 88 65, 96 61 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
            <path d="M 106 70 C 107 65, 101 64, 98 67" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
          </g>
          <ellipse cx="94" cy="70" rx="3.2" ry="5.2" transform="rotate(-14 94 70)" fill="#F6B89A" stroke="${INK}" stroke-width="2" />
        </g>
      `;

    case 'hair_side_braid':
      return `
        <g class="hair-back hair-side-braid">
          <path d="M 26 42 C 19 52, 19 72, 29 84 C 37 89, 83 89, 91 84 C 101 72, 101 52, 94 42 C 86 24, 34 24, 26 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Chunky woven side braid draping gently over right shoulder -->
          <g class="braid-tail chibi-hair-breeze">
            <path d="M 86 73 C 96 76, 98 85, 92 90 C 99 94, 99 102, 92 106 C 97 110, 95 117, 89 118 C 82 117, 81 110, 86 106 C 80 102, 81 94, 86 90 C 80 85, 81 76, 86 73 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
            <path d="M 84.5 82 Q 91 84 95 81 M 83.5 92 Q 91 95 95.5 91 M 84 102 Q 91 105 95 101"
              fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.6" />
            <path d="M 88 79 Q 92 80 92.5 84 M 88 89 Q 92 91 92 95 M 88 99 Q 92 101 91.5 105"
              fill="none" stroke="${hc.hi}" stroke-width="1.9" stroke-linecap="round" opacity="0.7" />
            <!-- Cream ribbon tie & wispy tail tip -->
            <path d="M 89 117 C 87 123, 91 126, 94 122 C 95 119, 93 116, 89 117 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
            <ellipse cx="89.5" cy="115.5" rx="5.2" ry="2.8" fill="#FFF7EB" stroke="${INK}" stroke-width="1.8" />
            <path d="M 87.5 116.5 Q 84 121 83 123 M 91.5 116.5 Q 95 121 96 123"
              fill="none" stroke="#FFF7EB" stroke-width="2.6" stroke-linecap="round" />
            <path d="M 87.5 116.5 Q 84 121 83 123 M 91.5 116.5 Q 95 121 96 123"
              fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" />
          </g>
        </g>
      `;

    case 'hair_high_ponytail':
      return `
        <g class="hair-back hair-high-ponytail">
          <path d="M 27 42 C 21 52, 21 69, 27 78 C 34 85, 86 85, 93 78 C 99 69, 99 52, 93 42 C 85 24, 35 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Swishy high ponytail behind crown -->
          <g class="chibi-hair-breeze">
            <path d="M 62 18 C 78 6, 102 15, 106 38 C 109 53, 105 68, 97 74 C 95 62, 97 49, 90 38 C 84 29, 73 25, 64 25 Z"
              fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
            <path d="M 74 17 C 87 17, 98 28, 101 44" fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
          </g>
        </g>
      `;

    case 'hair_cinnamon_bun':
      return `
        <g class="hair-back hair-cinnamon-bun">
          <path d="M 27 42 C 21 52, 21 69, 27 78 C 34 86, 86 86, 93 78 C 99 69, 99 52, 93 42 C 85 24, 35 24, 27 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    // --- 4 Cozy / Unisex Styles ---
    case 'hair_curly_cloud':
      return `
        <g class="hair-back hair-curly-cloud">
          <path d="M 28 36
            C 20 38, 16 47, 19 54
            C 13 60, 14 72, 21 76
            C 20 84, 28 90, 36 86
            L 84 86
            C 92 90, 100 84, 99 76
            C 106 72, 107 60, 101 54
            C 104 47, 100 38, 92 36
            C 84 22, 36 22, 28 36 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_half_up_knot':
      return `
        <g class="hair-back hair-half-up-knot">
          <path d="M 26 42
            C 18 51, 17 69, 21 82
            C 23 89, 32 90, 39 87
            L 81 87
            C 88 90, 97 89, 99 82
            C 103 69, 102 51, 94 42
            C 86 24, 34 24, 26 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_cozy_shag':
      return `
        <g class="hair-back hair-cozy-shag">
          <path d="M 26 42
            C 18 50, 16 64, 20 75
            L 17 81 L 24 81 L 26 86
            C 36 89, 84 89, 94 86
            L 96 81 L 103 81 L 100 75
            C 104 64, 102 50, 94 42
            C 86 24, 34 24, 26 42 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_boy_curls':
    case 'hair_beach_messy':
    case 'hair_mediterranean_waves':
      return `
        <g class="hair-back hair-mediterranean-waves">
          <path d="M 19 46 C 12 64, 12 86, 20 98 C 28 100, 38 94, 48 92 L 72 92 C 82 94, 92 100, 100 98 C 108 86, 108 64, 101 46 C 93 22, 27 22, 19 46 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 24 62 Q 19 72 25 82 Q 21 89 28 94 M 96 62 Q 101 72 95 82 Q 99 89 92 94"
            fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.7" />
        </g>
      `;

    case 'hair_nordic_braid':
      return `
        <g class="hair-back hair-nordic-braid">
          <path d="M 22 44 C 17 53, 18 68, 25 74 L 95 74 C 102 68, 103 53, 98 44 C 91 22, 29 22, 22 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 26 70 C 20 79, 21 90, 26 97 C 32 97, 35 90, 33 78 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 94 70 C 100 79, 99 90, 94 97 C 88 97, 85 90, 87 78 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 22 79 Q 28 82 33 79 M 23 87 Q 28 90 32 87 M 98 79 Q 92 82 87 79 M 97 87 Q 92 90 88 87"
            fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="27" cy="94" r="3.4" fill="#8CE8D0" stroke="${INK}" stroke-width="1.5" />
          <circle cx="93" cy="94" r="3.4" fill="#8CE8D0" stroke="${INK}" stroke-width="1.5" />
        </g>
      `;

    case 'hair_winter_fluff':
    case 'hair_seoul_twoblock':
      return `
        <g class="hair-back ${hairId}">
          <path d="M 22 44 C 17 52, 18 66, 24 72 L 96 72 C 102 66, 103 52, 98 44 C 91 22, 29 22, 22 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_french_wave':
    case 'hair_ribbon_halfup':
    case 'hair_venice_waves':
    case 'hair_maldives_breeze':
      return `
        <g class="hair-back ${hairId}">
          <path d="M 21 44 C 15 62, 14 82, 22 96 C 30 98, 42 94, 48 92 L 72 92 C 78 94, 90 98, 98 96 C 106 82, 105 62, 99 44 C 92 22, 28 22, 21 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          ${hairId === 'hair_ribbon_halfup' && !underFullHat ? `<rect x="44" y="25" width="32" height="7" rx="3.5" fill="#F291A3" stroke="${INK}" stroke-width="1.6"/>` : ''}
          ${hairId === 'hair_maldives_breeze' && !underFullHat ? `<circle cx="30" cy="40" r="5" fill="#FFE688" stroke="${INK}" stroke-width="1.3"/><circle cx="30" cy="40" r="2.2" fill="#FFFDF4"/>` : ''}
          ${hairId === 'hair_venice_waves' ? `<path d="M 24 66 Q 18 76 26 86 M 96 66 Q 102 76 94 86" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>` : ''}
        </g>
      `;

    case 'hair_space_buns':
      return `
        <g class="hair-back hair-space-buns">
          ${underFullHat ? '' : `<circle cx="24" cy="30" r="12" fill="${hc.fill}" stroke="${INK}" stroke-width="2.5"/><circle cx="96" cy="30" r="12" fill="${hc.fill}" stroke="${INK}" stroke-width="2.5"/>`}
          <path d="M 24 44 C 18 54, 18 68, 26 76 L 94 76 C 102 68, 102 54, 96 44 C 90 24, 30 24, 24 44 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      `;

    case 'hair_tuscany_updo':
      return `
        <g class="hair-back hair-tuscany-updo">
          ${underFullHat ? '' : `
            <!-- Warm braided Tuscan crown bun & trailing sage-olive ribbons -->
            <g class="chibi-hair-breeze">
              <path d="M 43 24 C 41 11, 50 4, 60 4 C 70 4, 79 11, 77 24 C 73 29, 47 29, 43 24 Z"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
              <path d="M 49 12 Q 55 8 61 12 Q 67 8 71 13 M 48 18 Q 56 14 63 18 Q 69 15 72 19"
                fill="none" stroke="${hc.hi}" stroke-width="2.2" stroke-linecap="round" opacity="0.82" />
              <!-- Gently fluttering olive-sage ribbon tails -->
              <path d="M 75 21 C 85 26, 90 36, 92 48 L 85 45 C 83 36, 79 29, 73 25 Z"
                fill="#88B46E" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
              <path d="M 77 23 C 89 29, 96 39, 98 52 L 92 49 C 90 39, 84 31, 76 26 Z"
                fill="#A2CA86" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
            </g>
          `}
          <!-- Soft swept-up Mediterranean nape & subtle face-framing curls -->
          <path d="M 26 43 C 20 53, 20 68, 28 77 C 37 83, 83 83, 92 77 C 100 68, 100 53, 94 43 C 86 24, 34 24, 26 43 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 26 73 C 22 79, 25 86, 30 85 C 27 81, 29 77, 32 76"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 94 73 C 98 79, 95 86, 90 85 C 93 81, 91 77, 88 76"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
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
    // --- 6 Male Styles ---
    case 'hair_curtain_flow':
      return `
        <g class="hair-front hair-curtain-flow">
          ${underFullHat ? '' : `
            <g class="chibi-hair-breeze">
              <path d="M 58.5 23.5 C 58 18.2, 63.8 16.5, 65.5 20.5 C 63 20.6, 61.4 21.8, 61 24"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          `}
          <!-- Swept center-parted fluffy curtain bangs, open ears & short sideburns -->
          <path d="M 25 57
            C 21 39, 34 22, 60 22
            C 86 22, 99 39, 95 57
            L 93 64
            C 91 58, 90 50, 86 45
            C 80 54, 71 57, 63 50
            C 61 45, 59 40, 60 35
            C 61 40, 59 45, 57 50
            C 49 57, 40 54, 34 45
            C 30 50, 29 58, 27 64 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 60 28 C 60 33, 60 38, 60 44" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />
          <path d="M 35 41 C 41 32, 50 30, 56 34" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.8" />
          <path d="M 64 34 C 70 30, 79 32, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.8" />
          <!-- Short tapered sideburns tucked cleanly above ears -->
          <path d="M 28 53 L 28.8 63.5 M 92 53 L 91.2 63.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0.45" />
        </g>
      `;

    case 'hair_textured_quiff':
      return `
        <g class="hair-front hair-textured-quiff">
          ${underFullHat ? '' : `
            <!-- Voluminous swept-up textured front quiff crest -->
            <g class="chibi-hair-breeze">
              <path d="M 31 35
                C 33 19, 49 12, 65 13
                C 79 14, 88 22, 88 33
                C 79 27, 65 25, 51 28
                C 42 30, 35 32, 31 35 Z"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
              <path d="M 43 22 C 53 16, 68 16, 78 21" fill="none" stroke="${hc.hi}" stroke-width="2.9" stroke-linecap="round" opacity="0.85" />
            </g>
          `}
          <!-- Clean short sides with open ears & swept forehead line -->
          <path d="M 25.5 56
            C 23 39, 36 25, 60 25
            C 84 25, 97 39, 94.5 56
            L 91.8 63
            C 91 53, 89 45, 84 41
            C 75 45, 64 41, 56 39
            C 47 41, 39 45, 34 42
            C 30 46, 29 53, 28.2 63 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 38 36 C 46 31, 56 30, 64 31" fill="none" stroke="${hc.hi}" stroke-width="2.7" stroke-linecap="round" opacity="0.78" />
          <path d="M 69 32 C 76 32, 83 34, 87 38" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.74" />
        </g>
      `;

    case 'hair_clean_fade':
      return `
        <g class="hair-front hair-clean-fade">
          <!-- Crisp tapered crop top, clean line-up & squared sideburns -->
          <path d="M 26 55
            C 24 38, 37 24, 60 24
            C 83 24, 96 38, 94 55
            L 91.5 60.5
            L 89.2 52
            C 86 43, 76 41, 60 40.5
            C 44 41, 34 43, 30.8 52
            L 28.5 60.5 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Subtle textured buzz ticks on top -->
          <path d="M 41 34 L 44 37 M 51 31 L 54 34 M 62 31 L 64 34 M 72 32 L 75 35 M 57 36 L 60 38.5"
            fill="none" stroke="${hc.hi}" stroke-width="2.1" stroke-linecap="round" opacity="0.78" />
          <path d="M 36 33 C 45 27, 59 26, 70 28" fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.65" />
          <!-- Soft fade gradient marks at temples -->
          <path d="M 27.5 52 L 30.5 52 M 89.5 52 L 92.5 52" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.4" />
        </g>
      `;

    case 'hair_side_part_soft':
      return `
        <g class="hair-front hair-side-part-soft">
          <!-- Soft 70/30 side part with diagonal swooped fringe & tidy sideburns -->
          <path d="M 25.5 57
            C 22.5 39, 35 23, 60 23
            C 85 23, 97.5 39, 94.5 57
            L 92 63
            C 91 54, 89 47, 84 44
            C 74 52, 60 51, 47 45
            C 42 48, 37 51, 33 48
            C 30 52, 29 58, 28 63 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Clean 70/30 side-part line -->
          <path d="M 42 29 C 43 35, 45 40, 47 45" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0.68" />
          <path d="M 52 33 C 62 30, 74 32, 83 39" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 33 38 C 36 33, 40 31, 43 31" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.72" />
        </g>
      `;

    case 'hair_spiky_tuft':
      return `
        <g class="hair-front hair-spiky-tuft">
          ${underFullHat ? '' : `
            <!-- Playful anime-cozy spiky crown tufts -->
            <g class="chibi-hair-breeze">
              <path d="M 35 29 L 33 17 L 45 23 L 52 10 L 60 21 L 70 11 L 74 23 L 86 18 L 83 30 Z"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
              <path d="M 48 21 L 52 14 L 56 20 M 65 21 L 69 15 L 72 21" fill="none" stroke="${hc.hi}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.82" />
            </g>
          `}
          <!-- Short jagged fringe with open ears -->
          <path d="M 25 57
            C 22.5 40, 35 24, 60 24
            C 85 24, 97.5 40, 95 57
            L 91.5 63.5
            C 91 55, 89 49, 85 45
            L 78 52 L 72 44 L 64 53 L 56 44 L 47 52 L 40 44 L 33 50
            C 30 54, 29 59, 28.5 63.5 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 36 37 C 44 31, 52 30, 58 32" fill="none" stroke="${hc.hi}" stroke-width="2.9" stroke-linecap="round" opacity="0.8" />
          <path d="M 65 32 C 73 31, 81 34, 85 39" fill="none" stroke="${hc.hi}" stroke-width="2.8" stroke-linecap="round" opacity="0.8" />
        </g>
      `;

    case 'hair_wolf_cut':
      return `
        <g class="hair-front hair-wolf-cut">
          <!-- Choppy layered wolf-cut with temple strands framing ears clearly -->
          <path d="M 24 58
            C 21 40, 34 23, 60 23
            C 86 23, 99 40, 96 58
            L 93 67
            C 91 59, 90 52, 85 47
            L 81 55 L 75 46 L 67 54 L 60 44 L 52 54 L 45 46 L 38 55 L 34 47
            C 30 52, 29 59, 27 67 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 35 39 C 42 31, 51 30, 57 33" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 33 C 74 31, 82 34, 86 40" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    // --- 6 Female Styles ---
    case 'hair_wavy_bob':
      return `
        <g class="hair-front hair-wavy-bob">
          ${underFullHat ? '' : `
            <g class="chibi-hair-breeze">
              <path d="M 59 25 C 58.2 19.6, 63.8 18, 65.4 21.8 C 63 22, 61.5 23.2, 61.2 25.4"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          `}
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
          <path d="M 61 30 Q 62 39 62 46" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />
          <path d="M 35 42 C 41 34, 51 33, 55 36" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 68 36 C 74 33, 83 36, 87 42" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_long_waves':
      return `
        <g class="hair-front hair-long-waves">
          <path d="M 22 61
            C 19 41, 34 23, 60 23
            C 86 23, 101 41, 98 61
            C 100 72, 96 81, 91 86
            C 94 74, 93 58, 86 48
            C 79 54, 68 54, 60 46
            C 52 54, 41 54, 34 48
            C 27 58, 26 74, 29 86
            C 24 81, 20 72, 22 61 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 60 30 L 60 46" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" opacity="0.6" />
          <path d="M 34 42 C 41 33, 50 32, 55 35" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 65 35 C 72 32, 81 35, 86 42" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_cinnamon_bun':
      return `
        <g class="hair-front hair-cinnamon-bun">
          ${underFullHat ? '' : `
            <g class="chibi-hair-breeze">
              <path d="M 43 27
                C 40 16, 48 6, 60 6
                C 72 6, 80 16, 77 27
                C 73 32, 47 32, 43 27 Z"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
              <path d="M 52 14 C 56 10, 66 10, 69 16 C 70 20, 65 23, 60 22 C 56 21, 56 17, 60 16"
                fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />
              <path d="M 50 18 C 53 12, 65 11, 70 17" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0.45" />
            </g>
          `}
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
          <path d="M 36 40 C 43 33, 52 32, 57 34" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          <path d="M 67 34 C 74 33, 81 36, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          ${underFullHat ? '' : `
            <g class="cinnamon-bow">
              <path d="M 56 28 Q 49 34 47 38" fill="none" stroke="#F4DFC2" stroke-width="4.2" stroke-linecap="round" />
              <path d="M 56 28 Q 49 34 47 38" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
              <path d="M 64 28 Q 71 34 73 38" fill="none" stroke="#F4DFC2" stroke-width="4.2" stroke-linecap="round" />
              <path d="M 64 28 Q 71 34 73 38" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
              <path d="M 58 26 C 50 20, 44 25, 46 30 C 48 34, 55 31, 58 28 Z"
                fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
              <path d="M 62 26 C 70 20, 76 25, 74 30 C 72 34, 65 31, 62 28 Z"
                fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
              <ellipse cx="60" cy="27.2" rx="4.2" ry="3.4" fill="#FBEBD2" stroke="${INK}" stroke-width="2" />
            </g>
          `}
        </g>
      `;

    case 'hair_twin_puffs':
      return `
        <g class="hair-front hair-twin-puffs">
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
          <path d="M 60 32 L 60 47" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" opacity="0.6" />
          <path d="M 35 41 C 41 33, 50 32, 54 35" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 35 C 71 32, 80 34, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_side_braid':
      return `
        <g class="hair-front hair-side-braid">
          <path d="M 22 60
            C 20 40, 35 24, 60 24
            C 85 24, 100 40, 98 60
            C 98 67, 95 73, 91 76
            C 93 66, 91 55, 85 48
            C 76 54, 60 54, 48 48
            C 42 52, 36 53, 33 49
            C 29 56, 27 65, 29 76
            C 25 73, 22 67, 22 60 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 46 31 C 46 38, 47 43, 48 48" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" opacity="0.6" />
          <path d="M 52 34 C 62 32, 74 34, 83 41" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
          <path d="M 33 41 C 36 36, 40 34, 43 34" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.72" />
        </g>
      `;

    case 'hair_high_ponytail':
      return `
        <g class="hair-front hair-high-ponytail">
          ${underFullHat ? '' : `
            <!-- Cream velvet scrunchie at crown base of ponytail -->
            <ellipse cx="66" cy="24.5" rx="7.5" ry="5" transform="rotate(-22 66 24.5)" fill="#FFF6E6" stroke="${INK}" stroke-width="2" />
            <path d="M 62 24.5 Q 66 26.5 70 23.5" fill="none" stroke="#E5B7B8" stroke-width="1.8" stroke-linecap="round" />
          `}
          <path d="M 23 59
            C 21 40, 36 24, 60 24
            C 84 24, 99 40, 97 59
            C 97 66, 95 72, 91 75
            C 92 64, 90 54, 85 48
            C 79 54, 70 53, 64 47
            C 58 54, 48 54, 42 47
            C 37 52, 34 52, 31 49
            C 28 56, 27 65, 29 75
            C 25 72, 23 66, 23 59 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 36 40 C 43 33, 52 32, 57 34" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          <path d="M 67 34 C 74 33, 81 36, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
        </g>
      `;

    // --- 4 Cozy / Unisex Styles ---
    case 'hair_curly_cloud':
      return `
        <g class="hair-front hair-curly-cloud">
          <path d="M 22 57
            C 17 50, 18 40, 25 36
            C 27 27, 37 22, 46 25
            C 53 19, 67 19, 74 25
            C 83 22, 93 27, 95 36
            C 102 40, 103 50, 98 57
            C 97 64, 94 70, 90 71
            C 92 61, 89 53, 83 50
            C 78 56, 68 55, 62 49
            C 55 56, 44 56, 37 50
            C 31 54, 28 61, 30 71
            C 26 70, 23 64, 22 57 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 34 39 C 38 34, 44 35, 44 40" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />
          <path d="M 55 31 C 60 27, 67 29, 66 34" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />
          <path d="M 76 37 C 81 33, 87 35, 86 40" fill="none" stroke="${hc.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />
        </g>
      `;

    case 'hair_half_up_knot':
      return `
        <g class="hair-front hair-half-up-knot">
          ${underFullHat ? '' : `
            <!-- Cute relaxed top-knot bun + tiny cream tie -->
            <g class="chibi-hair-breeze">
              <path d="M 48 25 C 45 15, 52 8, 60 8 C 68 8, 75 15, 72 25 C 68 29, 52 29, 48 25 Z"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
              <path d="M 54 15 C 58 12, 65 13, 66 18" fill="none" stroke="${hc.hi}" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
            </g>
            <rect x="53.5" y="23.5" width="13" height="4.2" rx="2.1" fill="#F5CFA8" stroke="${INK}" stroke-width="1.6" />
          `}
          <path d="M 22 60
            C 20 40, 35 24, 60 24
            C 85 24, 100 40, 98 60
            C 98 67, 95 73, 91 75
            C 92 64, 90 54, 85 48
            C 78 54, 67 54, 60 46
            C 53 54, 42 54, 35 48
            C 30 54, 28 64, 29 75
            C 25 73, 22 67, 22 60 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 35 41 C 42 33, 50 32, 55 35" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.82" />
          <path d="M 65 35 C 71 32, 80 35, 85 41" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_cozy_shag':
      return `
        <g class="hair-front hair-cozy-shag">
          <path d="M 21 60
            C 19 41, 33 23, 60 23
            C 87 23, 101 41, 99 60
            C 99 68, 95 75, 90 77
            C 92 66, 91 55, 85 49
            L 79 56 L 73 48 L 65 55 L 59 47 L 51 56 L 44 48 L 36 55
            C 29 58, 28 66, 30 77
            C 25 75, 21 68, 21 60 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 35 39 C 42 31, 51 30, 57 33" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 33 C 74 31, 82 34, 86 40" fill="none" stroke="${hc.hi}" stroke-width="3.1" stroke-linecap="round" opacity="0.82" />
        </g>
      `;

    case 'hair_boy_curls':
    case 'hair_beach_messy':
    case 'hair_mediterranean_waves':
    case 'hair_nordic_braid':
    case 'hair_winter_fluff':
    case 'hair_seoul_twoblock':
      return `
        <g class="hair-front ${hairId}">
          <path d="M 22 58 C 19 36, 36 21, 60 21 C 84 21, 101 36, 98 58 C 94 64, 90 54, 84 49 C 78 55, 71 54, 66 47 C 60 55, 52 55, 46 47 C 40 54, 34 55, 29 49 C 26 56, 24 63, 22 58 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M 34 38 Q 45 29 56 34 M 66 33 Q 78 29 86 38" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82"/>
        </g>
      `;

    case 'hair_french_wave':
    case 'hair_ribbon_halfup':
    case 'hair_space_buns':
    case 'hair_venice_waves':
    case 'hair_maldives_breeze':
      return `
        <g class="hair-front ${hairId}">
          <path d="M 21 62 C 18 39, 34 21, 60 21 C 86 21, 102 39, 99 62 C 95 69, 91 58, 86 50 C 78 54, 68 50, 60 44 C 52 50, 42 54, 34 50 C 29 58, 25 69, 21 62 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          ${hairId === 'hair_ribbon_halfup' && !underFullHat ? `<path d="M 46 31 L 60 36 L 74 31" fill="none" stroke="#F291A3" stroke-width="4" stroke-linecap="round"/>` : ''}
          <path d="M 36 37 Q 48 30 56 35 M 64 35 Q 74 30 84 37" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        </g>
      `;

    case 'hair_tuscany_updo':
      return `
        <g class="hair-front hair-tuscany-updo">
          <!-- Swept Mediterranean curtain waves framing face -->
          <path d="M 22 61
            C 20 40, 35 23, 60 23
            C 85 23, 100 40, 98 61
            C 97 67, 94 72, 90 74
            C 92 64, 90 54, 85 48
            C 77 54, 67 52, 60 45
            C 53 52, 43 54, 35 48
            C 30 54, 28 64, 30 74
            C 26 72, 23 67, 22 61 Z"
            fill="${hc.fill}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Center part & glossy wave highlights -->
          <path d="M 60 30 Q 60 38 60 45" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.58" />
          <path d="M 35 41 C 42 33, 50 32, 56 35 M 64 35 C 70 32, 78 33, 85 41"
            fill="none" stroke="${hc.hi}" stroke-width="3.0" stroke-linecap="round" opacity="0.82" />
          ${underFullHat ? '' : `
            <!-- Woven olive-sage headband ribbon across braided crown -->
            <path d="M 34 32 Q 60 22 86 32" fill="none" stroke="#88B46E" stroke-width="5.2" stroke-linecap="round" />
            <path d="M 34 32 Q 60 22 86 32" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
            <path d="M 43 28.8 Q 60 24.4 77 28.8" fill="none" stroke="#C5E2AD" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round" />
            <!-- Cute olive ribbon side bow & golden leaf pin -->
            <g transform="translate(76, 26) rotate(16)">
              <path d="M 0 0 C -5 -5, -10 -2, -8 2 C -6 5, -2 3, 0 1 Z" fill="#9BC47F" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
              <path d="M 0 0 C 5 -5, 10 -2, 8 2 C 6 5, 2 3, 0 1 Z" fill="#9BC47F" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
              <circle cx="0" cy="0.5" r="2.6" fill="#FFE27A" stroke="${INK}" stroke-width="1.4" />
            </g>
          `}
        </g>
      `;

    case 'hair_fluffy_crop':
    default:
      return `
        <g class="hair-front hair-fluffy-crop">
          ${underFullHat ? '' : `
            <g class="chibi-hair-breeze">
              <path d="M 57 25 C 57 17, 65 14, 68 20 C 65 20, 62 22, 62 26"
                fill="${hc.fill}" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          `}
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
          <path d="M 35 39 C 42 32, 50 31, 56 33" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <path d="M 66 33 C 74 32, 82 35, 86 40" fill="none" stroke="${hc.hi}" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
          <circle cx="48" cy="39" r="1.7" fill="${hc.hi}" opacity="0.7" />
        </g>
      `;
  }
}

// ---------------------------------------------------------------------------
// 2. Ground Shadow, Legs, Shoes & Cozy Tucked Seated Chibi Feet
// ---------------------------------------------------------------------------

function renderGroundShadow(seated, shadowDx = 0) {
  const dx = Number.isFinite(shadowDx) ? Math.max(-6, Math.min(6, shadowDx)) : 0;
  const cxAttr = Math.abs(dx) < 0.05 ? '60' : (60 + dx).toFixed(1);
  if (seated) {
    return `<ellipse class="chibi-ground-shadow chibi-seat-cushion-shadow" cx="${cxAttr}" cy="133.5" rx="25" ry="5" fill="#5D3F31" opacity="0.2" />`;
  }
  return `<ellipse class="chibi-ground-shadow" cx="${cxAttr}" cy="138.5" rx="26" ry="5.5" fill="#5D3F31" opacity="0.16" />`;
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
    case 'out_cottage_denim':
      return { shoeMain: '#6D4B3B', shoeShade: '#4F3428', sockFill: '#F2E5D2', solePad: '#EAD6BD', cuffColor: '#D6B991' };
    case 'out_forest_flannel':
      return { shoeMain: '#785038', shoeShade: '#5A3A27', sockFill: '#E6DEC8', solePad: '#ECD8BF', cuffColor: '#6E8F6B' };
    case 'out_barista_vest':
      return { shoeMain: '#5A3E32', shoeShade: '#3E2A21', sockFill: '#F4EAE0', solePad: '#E6D4C2', cuffColor: '' };
    case 'out_paris_trench':
    case 'out_paris_stripe':
      return { shoeMain: '#7E4E46', shoeShade: '#5D3630', sockFill: '#FFF9F2', solePad: '#E8C8C0', cuffColor: '#E891A2' };
    case 'out_beach_aloha':
    case 'out_beach_sundress':
      return { shoeMain: '#F2C088', shoeShade: '#D49E62', sockFill: '#FFEBD0', solePad: '#8ADCE8', cuffColor: '#FF9FA8' };
    case 'out_kyoto_yukata':
    case 'out_kyoto_haori':
      return { shoeMain: '#C98A62', shoeShade: '#9E6642', sockFill: '#FFFFFF', solePad: '#F5E4D0', cuffColor: '#EB6C6C' };
    case 'out_alps_parka':
    case 'out_alps_fairisle':
      return { shoeMain: '#8A5E48', shoeShade: '#694432', sockFill: '#FFFFFF', solePad: '#D8ECFA', cuffColor: '#FFFFFF' };
    case 'out_santorini_linen':
      return { shoeMain: '#C89E74', shoeShade: '#A27850', sockFill: '#FFFFFF', solePad: '#DCEBFB', cuffColor: '#3B78C8' };
    case 'out_nordic_star_knit':
      return { shoeMain: '#4F647A', shoeShade: '#394A5C', sockFill: '#E6F9F3', solePad: '#C8EDE2', cuffColor: '#8CE8D0' };
    case 'out_venice_gondola':
      return { shoeMain: '#4A3832', shoeShade: '#2F231F', sockFill: '#FFF9EE', solePad: '#E8C8B8', cuffColor: '#E57474' };
    case 'out_seoul_hanbok':
      return { shoeMain: '#F2B8C6', shoeShade: '#D492A4', sockFill: '#FFFFFF', solePad: '#FFEEDB', cuffColor: '#88C4B4' };
    case 'out_tuscany_linen':
      return { shoeMain: '#C48A5A', shoeShade: '#9B6840', sockFill: '#FFF8EC', solePad: '#F2D898', cuffColor: '#FFD648' };
    case 'out_maldives_sarong':
      return { shoeMain: '#F4C690', shoeShade: '#D4A068', sockFill: '#FFF9EE', solePad: '#7EE8E0', cuffColor: '#7EE8E0' };
    case 'out_santorini_captain':
      return { shoeMain: '#F6FAFF', shoeShade: '#D4E4F7', sockFill: '#DCEBFB', solePad: '#E8CFA8', cuffColor: '#3B78C8' };
    case 'out_aurora_puffer':
      return { shoeMain: '#768EA8', shoeShade: '#546A82', sockFill: '#FFFDF7', solePad: '#D8F5EC', cuffColor: '#FFFDF7' };
    case 'out_venice_velvet':
      return { shoeMain: '#5C3340', shoeShade: '#3E1F2A', sockFill: '#FFF7E8', solePad: '#F2D29B', cuffColor: '#E8BC62' };
    case 'out_seoul_street':
      return { shoeMain: '#FFF9F0', shoeShade: '#E2D4C4', sockFill: '#E3D4FA', solePad: '#FFACC2', cuffColor: '#B59AF0' };
    case 'out_tuscany_apron':
      return { shoeMain: '#B97848', shoeShade: '#8F5932', sockFill: '#FFF8EC', solePad: '#F2D898', cuffColor: '#8EB462' };
    case 'out_maldives_linen':
      return { shoeMain: '#E8BE88', shoeShade: '#C89B64', sockFill: '#FFF9EE', solePad: '#84E8E0', cuffColor: '#FF9E94' };
    default:
      return { shoeMain: '#8D5B43', shoeShade: '#704531', sockFill: '#FFF8EE', solePad: '#EED6BC', cuffColor: '' };
  }
}

function renderSeatedLapContour(style = 'feminine') {
  const hemY = style === 'feminine' ? 123.2 : 121.8;
  return `
    <g class="chibi-seated-lap-fold" aria-hidden="true">
      <!-- Soft curved lap tuck shadow under seated hem -->
      <path d="M 36.5 ${(hemY - 0.8).toFixed(1)} Q 60 ${(hemY + 4.4).toFixed(1)} 83.5 ${(hemY - 0.8).toFixed(1)} Q 60 ${(hemY + 1.4).toFixed(1)} 36.5 ${(hemY - 0.8).toFixed(1)} Z"
        fill="${INK}" opacity="0.16" />
      <!-- Gentle bent-knee lap crease arcs -->
      <path d="M 40.5 ${(hemY - 3.6).toFixed(1)} Q 49.5 ${(hemY - 0.6).toFixed(1)} 57.5 ${(hemY - 2.4).toFixed(1)}"
        fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round" opacity="0.34" />
      <path d="M 62.5 ${(hemY - 2.4).toFixed(1)} Q 70.5 ${(hemY - 0.6).toFixed(1)} 79.5 ${(hemY - 3.6).toFixed(1)}"
        fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round" opacity="0.34" />
    </g>
  `;
}

function renderSeatedShoeSide(side, cx, style, palette) {
  const { shoeMain, shoeShade, sockFill, cuffColor } = palette;
  const isLeft = side === 'left';
  const animCls = isLeft ? 'chibi-toe-anim-l' : 'chibi-toe-anim-r';
  const outerCls = isLeft ? 'chibi-seated-foot-l' : 'chibi-seated-foot-r';
  const tilt = isLeft ? `rotate(6 ${cx} 125)` : `rotate(-6 ${cx} 125)`;
  const cy = 127.5;
  const cuffFill = cuffColor || sockFill;

  // Tucked bent-knee / folded knit sock cuff above dainty shoe
  const sockMarkup = `
    <rect x="${(cx - 5.3).toFixed(1)}" y="119.3" width="10.6" height="6.8" rx="4" fill="${sockFill}" stroke="${INK}" stroke-width="2.1" />
    <rect x="${(cx - 5.9).toFixed(1)}" y="118.8" width="11.8" height="3.5" rx="1.75" fill="${cuffFill}" stroke="${INK}" stroke-width="1.55" />
    <path d="M ${(cx - 2.4).toFixed(1)} 119.5 L ${(cx - 2.4).toFixed(1)} 121.6 M ${cx.toFixed(1)} 119.5 L ${cx.toFixed(1)} 121.6 M ${(cx + 2.4).toFixed(1)} 119.5 L ${(cx + 2.4).toFixed(1)} 121.6"
      stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.38" />
  `;

  let shoeMarkup = '';
  if (style === 'masculine') {
    // Compact rounded seated sneakers with cream sole, rubber toe-cap & cross-laces
    shoeMarkup = `
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="7.8" ry="5.6" fill="${shoeMain}" stroke="${INK}" stroke-width="2.35" />
      <!-- Cream rubber sole band along bottom arc -->
      <path d="M ${(cx - 7.3).toFixed(1)} 128.4 Q ${cx.toFixed(1)} 132.4 ${(cx + 7.3).toFixed(1)} 128.4 C ${(cx + 6.6).toFixed(1)} 132.5, ${(cx - 6.6).toFixed(1)} 132.5, ${(cx - 7.3).toFixed(1)} 128.4 Z"
        fill="#FFF7EB" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round" />
      <!-- Rounded cream rubber toe-cap -->
      <path d="M ${(cx - 4.4).toFixed(1)} 128.6 C ${(cx - 3.6).toFixed(1)} 125.6, ${(cx + 3.6).toFixed(1)} 125.6, ${(cx + 4.4).toFixed(1)} 128.6 Q ${cx.toFixed(1)} 130.6 ${(cx - 4.4).toFixed(1)} 128.6 Z"
        fill="#FFF7EB" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" />
      <!-- Crisp shoelace cross-ticks -->
      <path d="M ${(cx - 2.2).toFixed(1)} 123.6 L ${(cx + 2.2).toFixed(1)} 125.4 M ${(cx + 2.2).toFixed(1)} 123.6 L ${(cx - 2.2).toFixed(1)} 125.4"
        stroke="#FFF8EE" stroke-width="1.35" stroke-linecap="round" />
    `;
  } else if (style === 'cozy') {
    // Plump cottage clogs with warm cork sole & brass side rivet dot
    const rivetX = isLeft ? cx - 4.2 : cx + 4.2;
    shoeMarkup = `
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="7.6" ry="5.5" fill="${shoeMain}" stroke="${INK}" stroke-width="2.35" />
      <!-- Warm cork sole curve -->
      <path d="M ${(cx - 6.8).toFixed(1)} 129.0 Q ${cx.toFixed(1)} 133.2 ${(cx + 6.8).toFixed(1)} 129.0"
        fill="none" stroke="#DFB482" stroke-width="2.4" stroke-linecap="round" />
      <!-- Cozy saddle instep strap & tiny brass buckle dot -->
      <path d="M ${(cx - 5.2).toFixed(1)} 124.8 Q ${cx.toFixed(1)} 126.8 ${(cx + 5.2).toFixed(1)} 124.8"
        fill="none" stroke="${shoeShade}" stroke-width="1.7" stroke-linecap="round" />
      <circle cx="${rivetX.toFixed(1)}" cy="125.2" r="1.25" fill="#F2C85B" stroke="${INK}" stroke-width="0.9" />
      <ellipse cx="${(cx - 1.4).toFixed(1)}" cy="127.8" rx="2.1" ry="1.0" fill="#FFFDF7" opacity="0.45" />
    `;
  } else {
    // Feminine: dainty rounded Mary Janes with instep strap & tiny gold buckle dot
    const buckleX = isLeft ? cx - 3.6 : cx + 3.6;
    shoeMarkup = `
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="7.4" ry="5.4" fill="${shoeMain}" stroke="${INK}" stroke-width="2.35" />
      <!-- Soft sole underside shade -->
      <path d="M ${(cx - 5.2).toFixed(1)} 130.4 Q ${cx.toFixed(1)} 132.4 ${(cx + 5.2).toFixed(1)} 130.4"
        fill="none" stroke="${shoeShade}" stroke-width="1.6" stroke-linecap="round" />
      <!-- Knit sock instep peek & Mary Jane strap -->
      <ellipse cx="${cx.toFixed(1)}" cy="124.0" rx="4.2" ry="1.8" fill="${sockFill}" />
      <path d="M ${(cx - 5.5).toFixed(1)} 125.0 Q ${cx.toFixed(1)} 127.2 ${(cx + 5.5).toFixed(1)} 125.0"
        fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" />
      <circle cx="${buckleX.toFixed(1)}" cy="125.4" r="1.35" fill="#F5CC5F" stroke="${INK}" stroke-width="0.9" />
      <ellipse cx="${(cx - 1.5).toFixed(1)}" cy="128.4" rx="2.1" ry="1.0" fill="#FFFDF7" opacity="0.52" />
    `;
  }

  return `
    <g class="${outerCls}" transform="${tilt}">
      <g class="${animCls}">
        ${sockMarkup}
        ${shoeMarkup}
      </g>
    </g>
  `;
}

function renderLegsAndShoes(outfitId, seated, style = 'feminine') {
  const palette = getFootwearPalette(outfitId);
  const { shoeMain, shoeShade, sockFill, cuffColor } = palette;

  if (seated) {
    return `
      <g class="chibi-legs-seated legs-seated-${escapeXml(style)}">
        ${renderSeatedShoeSide('left', 50.5, style, palette)}
        ${renderSeatedShoeSide('right', 69.5, style, palette)}
      </g>
    `;
  }

  if (style === 'masculine') {
    // Slightly wider sneakers/boots with cream rubber toe-cap, flat sole band & shoelace cross-ticks
    return `
      <g class="chibi-legs-standing legs-masculine">
        <g class="chibi-leg-left">
          <rect x="43" y="120" width="11.5" height="11" rx="3.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
          <path d="M 35.8 134 C 35.8 126.8, 56 126.8, 56 134 L 56 137.4 C 56 138.6, 35.8 138.6, 35.8 137.4 Z"
            fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Flat cream sole band & rubber toe-cap -->
          <path d="M 36.2 135.4 L 55.6 135.4 L 55.6 137.2 Q 46 138 36.2 137.2 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.4" />
          <path d="M 36 134 C 36.4 130.2, 41.2 129.6, 42.6 134.8 L 36 134.8 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
          <!-- Crisp shoelace cross-ticks -->
          <path d="M 45.2 129.6 L 49.8 131.6 M 49.8 129.6 L 45.2 131.6" stroke="#FFF8EE" stroke-width="1.4" stroke-linecap="round" />
        </g>
        <g class="chibi-leg-right">
          <rect x="65.5" y="120" width="11.5" height="11" rx="3.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
          <path d="M 64 134 C 64 126.8, 84.2 126.8, 84.2 134 L 84.2 137.4 C 84.2 138.6, 64 138.6, 64 137.4 Z"
            fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 64.4 135.4 L 83.8 135.4 L 83.8 137.2 Q 74 138 64.4 137.2 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.4" />
          <path d="M 84 134 C 83.6 130.2, 78.8 129.6, 77.4 134.8 L 84 134.8 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
          <path d="M 70.2 129.6 L 74.8 131.6 M 74.8 129.6 L 70.2 131.6" stroke="#FFF8EE" stroke-width="1.4" stroke-linecap="round" />
        </g>
      </g>
    `;
  }

  if (style === 'cozy') {
    // Rounded cottage clogs with cork sole & strap dot
    return `
      <g class="chibi-legs-standing legs-cozy">
        <g class="chibi-leg-left">
          <rect x="42.5" y="120.5" width="11" height="11" rx="4" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
          <path d="M 37 134 C 37 127.2, 55 127.2, 55 134 C 55 138.4, 37 138.4, 37 134 Z"
            fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 38.2 135.3 Q 46 137.8 53.8 135.3" fill="none" stroke="#DFB482" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 41 131.5 Q 46 133 51 131.5" fill="none" stroke="${shoeShade}" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="51.2" cy="131.8" r="1.2" fill="#F2C85B" stroke="${INK}" stroke-width="0.9" />
        </g>
        <g class="chibi-leg-right">
          <rect x="66.5" y="120.5" width="11" height="11" rx="4" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
          <path d="M 65 134 C 65 127.2, 83 127.2, 83 134 C 83 138.4, 65 138.4, 65 134 Z"
            fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 66.2 135.3 Q 74 137.8 81.8 135.3" fill="none" stroke="#DFB482" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 69 131.5 Q 74 133 79 131.5" fill="none" stroke="${shoeShade}" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="68.8" cy="131.8" r="1.2" fill="#F2C85B" stroke="${INK}" stroke-width="0.9" />
        </g>
      </g>
    `;
  }

  // Feminine: dainty Mary Janes with instep strap & tiny gold buckle dot
  const cuffLeft = cuffColor
    ? `<path d="M 42.5 126.2 L 53 126.2" stroke="${cuffColor}" stroke-width="2.6" stroke-linecap="round" />`
    : '';
  const cuffRight = cuffColor
    ? `<path d="M 67 126.2 L 77.5 126.2" stroke="${cuffColor}" stroke-width="2.6" stroke-linecap="round" />`
    : '';

  return `
    <g class="chibi-legs-standing legs-feminine">
      <g class="chibi-leg-left">
        <rect x="42.5" y="121" width="10.5" height="11" rx="4.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
        ${cuffLeft}
        <path d="M 38.4 134 C 38.4 127.6, 53.8 127.6, 53.8 134 C 53.8 138.4, 38.4 138.4, 38.4 134 Z"
          fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 41 135.8 Q 46 137.4 51 135.8" fill="none" stroke="${shoeShade}" stroke-width="1.7" stroke-linecap="round" />
        <!-- Instep Mary Jane strap & gold buckle dot -->
        <path d="M 41.2 130.6 Q 46.2 132.4 51.6 130.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="49.5" cy="130.8" r="1.4" fill="#F5CC5F" stroke="${INK}" stroke-width="0.9" />
        <ellipse cx="43.2" cy="132" rx="2.1" ry="1" fill="#FFFDF7" opacity="0.48" />
      </g>
      <g class="chibi-leg-right">
        <rect x="67" y="121" width="10.5" height="11" rx="4.5" fill="${sockFill}" stroke="${INK}" stroke-width="2.3" />
        ${cuffRight}
        <path d="M 66.2 134 C 66.2 127.6, 81.6 127.6, 81.6 134 C 81.6 138.4, 66.2 138.4, 66.2 134 Z"
          fill="${shoeMain}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 69 135.8 Q 74 137.4 79 135.8" fill="none" stroke="${shoeShade}" stroke-width="1.7" stroke-linecap="round" />
        <path d="M 68.4 130.4 Q 73.8 132.4 78.8 130.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="70.5" cy="130.8" r="1.4" fill="#F5CC5F" stroke="${INK}" stroke-width="0.9" />
        <ellipse cx="71.2" cy="132" rx="2.1" ry="1" fill="#FFFDF7" opacity="0.48" />
      </g>
    </g>
  `;
}

// ---------------------------------------------------------------------------
// 3. Sleeves, Mitten Paws & 11 Cozy Outfits (Adapted for 3 Style Silhouettes)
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
    case 'out_cottage_denim':
      return { fill: '#6F8FAF', shade: '#567391', cuff: '#D9C3A3' };
    case 'out_forest_flannel':
      return { fill: '#6E8F6B', shade: '#537250', cuff: '#F4ECDD' };
    case 'out_barista_vest':
      return { fill: '#FFF6EA', shade: '#EAE0D2', cuff: '#6F4E3E' };
    case 'out_mint_polo': return { fill: '#9ED8C1', shade: '#7EC2A8', cuff: '#FFF8EE' };
    case 'out_peach_sundress': return { fill: '#FFC3A6', shade: '#EAAB8E', cuff: '#FFF6E8' };
    case 'out_teddy_fleece': return { fill: '#D4A97E', shade: '#BC9066', cuff: '#FFF2DC' };
    case 'out_picnic_sweater': return { fill: '#F5B8C4', shade: '#DE9AA8', cuff: '#89BE76' };
    case 'out_paris_trench': return { fill: '#E8CAA0', shade: '#CFAF84', cuff: '#B85B68' };
    case 'out_paris_stripe': return { fill: '#FFFDF7', shade: '#E8E4DA', cuff: '#5D7CA6' };
    case 'out_beach_aloha': return { fill: '#7ED6DF', shade: '#60BAC4', cuff: '#FF9E9E' };
    case 'out_beach_sundress': return { fill: '#9AE0F5', shade: '#7BC6DC', cuff: '#FFE27A' };
    case 'out_kyoto_yukata': return { fill: '#FAD0DC', shade: '#E2B4C2', cuff: '#E86F7A' };
    case 'out_kyoto_haori': return { fill: '#556898', shade: '#40507A', cuff: '#9AD48E' };
    case 'out_alps_parka': return { fill: '#C7E0FA', shade: '#A4C6EA', cuff: '#FFFFFF' };
    case 'out_alps_fairisle': return { fill: '#E88383', shade: '#CC6868', cuff: '#FFF9EE' };
    case 'out_santorini_linen': return { fill: '#F6FAFF', shade: '#DCE8F7', cuff: '#3B78C8' };
    case 'out_nordic_star_knit': return { fill: '#3F5D78', shade: '#2D4459', cuff: '#8CE8D0' };
    case 'out_venice_gondola': return { fill: '#FFF9EE', shade: '#EDE0CE', cuff: '#E26868' };
    case 'out_seoul_hanbok': return { fill: '#FAD4DE', shade: '#E2B6C4', cuff: '#8ED0BA' };
    case 'out_tuscany_linen': return { fill: '#F8EAC8', shade: '#E2D0A4', cuff: '#E8A84E' };
    case 'out_maldives_sarong': return { fill: '#7EE8E0', shade: '#5CCEC8', cuff: '#FFF4DA' };
    case 'out_santorini_captain': return { fill: '#3B6CB8', shade: '#2A5092', cuff: '#FFE07A' };
    case 'out_aurora_puffer': return { fill: '#9BE4D8', shade: '#78C7BA', cuff: '#FFFDF7' };
    case 'out_venice_velvet': return { fill: '#B8526B', shade: '#923B52', cuff: '#FFF5E4' };
    case 'out_seoul_street': return { fill: '#FFF7EB', shade: '#EAE0D0', cuff: '#B59AF0' };
    case 'out_tuscany_apron': return { fill: '#FFF7E4', shade: '#EFE2C4', cuff: '#8EB462' };
    case 'out_maldives_linen': return { fill: '#FFF9EE', shade: '#EFE3CE', cuff: '#FF9E94' };
    case 'out_cream_knit':
    default:
      return { fill: '#FFF3DF', shade: '#EFDBBE', cuff: '#F2DCBC' };
  }
}

function renderArmsAndPaws(outfitId, skin, { hasProp = false, steadyCarry = false, expression = 'normal', hidePaws = false, propMarkup = '', style = 'feminine' } = {}) {
  const sl = getSleevePalette(outfitId);
  const cheerfulLift =
    expression === 'happy' ||
    expression === 'blush' ||
    expression === 'celebrate' ||
    expression === 'face_starstruck';
  const shiftX = style === 'masculine' ? 2.2 : style === 'cozy' ? 1.0 : 0;
  const steadyCls = steadyCarry ? ' arm-carry-steady' : '';

  const leftArmInner = cheerfulLift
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

  const rightArmInner = hasProp
    ? `
      <g class="arm-right arm-holding${steadyCls}">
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

  const leftArm = shiftX
    ? `<g class="arm-offset-l" transform="translate(${(-shiftX).toFixed(1)} 0)">${leftArmInner}</g>`
    : leftArmInner;
  const rightArm = shiftX
    ? `<g class="arm-offset-r" transform="translate(${shiftX.toFixed(1)} 0)">${rightArmInner}</g>`
    : rightArmInner;

  return { leftArm, rightArm };
}

function getPantsPalette(outfitId) {
  switch (outfitId) {
    case 'out_baker_apron':
      return { main: '#5F554D', shade: '#483F38', cuff: '#776C63' };
    case 'out_gingham_overalls':
      return { main: '#E899A2', shade: '#CE7883', cuff: '#F4BAC2' };
    case 'out_matcha_cardigan':
      return { main: '#7B8A68', shade: '#616F50', cuff: '#96A682' };
    case 'out_cloud_pajamas':
      return { main: '#B9CCF0', shade: '#94ABDA', cuff: '#FFF9EE' };
    case 'out_raincoat_duck':
      return { main: '#4A5F7D', shade: '#374860', cuff: '#F59E4C' };
    case 'out_sakura_kimono':
      return { main: '#5C6D63', shade: '#45544B', cuff: '#809488' };
    case 'out_starry_hoodie':
      return { main: '#444E78', shade: '#323A5C', cuff: '#6975A8' };
    case 'out_cottage_denim':
      return { main: '#C8AE8C', shade: '#AC916E', cuff: '#E2CEB0' };
    case 'out_forest_flannel':
      return { main: '#696259', shade: '#514B43', cuff: '#888075' };
    case 'out_barista_vest':
      return { main: '#4F4642', shade: '#3B3330', cuff: '#6E635E' };
    case 'out_mint_polo': return { main: '#D9C8AE', shade: '#BFA98C', cuff: '#EFE3CE' };
    case 'out_peach_sundress': return { main: '#FFC3A6', shade: '#E2A486', cuff: '#FFF6E8' };
    case 'out_teddy_fleece': return { main: '#6E7F9C', shade: '#55647E', cuff: '#92A2BD' };
    case 'out_picnic_sweater': return { main: '#7E8F6B', shade: '#617050', cuff: '#A2B48E' };
    case 'out_paris_trench': return { main: '#5D4E52', shade: '#463A3E', cuff: '#827176' };
    case 'out_paris_stripe': return { main: '#526C92', shade: '#3E5372', cuff: '#7590B8' };
    case 'out_beach_aloha': return { main: '#F2DCAA', shade: '#D4BE8C', cuff: '#FFF2CE' };
    case 'out_beach_sundress': return { main: '#9AE0F5', shade: '#7CC6DC', cuff: '#FFFDF7' };
    case 'out_kyoto_yukata': return { main: '#FAD0DC', shade: '#E0B2C0', cuff: '#E86F7A' };
    case 'out_kyoto_haori': return { main: '#48526E', shade: '#363E54', cuff: '#707B9B' };
    case 'out_alps_parka': return { main: '#5A6D8A', shade: '#44546C', cuff: '#FFFFFF' };
    case 'out_alps_fairisle': return { main: '#5F6678', shade: '#4A505E', cuff: '#FFF6EC' };
    case 'out_santorini_linen': return { main: '#4A82C9', shade: '#3665A4', cuff: '#F6FAFF' };
    case 'out_nordic_star_knit': return { main: '#324861', shade: '#233345', cuff: '#8CE8D0' };
    case 'out_venice_gondola': return { main: '#3F4B66', shade: '#2E374C', cuff: '#E26868' };
    case 'out_seoul_hanbok': return { main: '#8ED0BA', shade: '#6EB49D', cuff: '#FFF9EE' };
    case 'out_tuscany_linen': return { main: '#C49A6C', shade: '#A47C50', cuff: '#F8EAC8' };
    case 'out_maldives_sarong': return { main: '#F4CE90', shade: '#D6AE70', cuff: '#7EE8E0' };
    case 'out_santorini_captain': return { main: '#F8FBFF', shade: '#D8E6F5', cuff: '#3B6CB8' };
    case 'out_aurora_puffer': return { main: '#485A78', shade: '#34435C', cuff: '#9BE4D8' };
    case 'out_venice_velvet': return { main: '#4A3648', shade: '#352434', cuff: '#E8BC62' };
    case 'out_seoul_street': return { main: '#4C536B', shade: '#383E52', cuff: '#FFF7EB' };
    case 'out_tuscany_apron': return { main: '#C77A58', shade: '#A35E40', cuff: '#F6E5C0' };
    case 'out_maldives_linen': return { main: '#84E2DC', shade: '#62C4BE', cuff: '#FFF9EE' };
    case 'out_cream_knit':
    default:
      return { main: '#8A7968', shade: '#6E5F50', cuff: '#B19F8D' };
  }
}

function renderTrouserLegs(outfitId, style = 'masculine', seated = false) {
  const p = getPantsPalette(outfitId);
  if (seated) {
    return `
      <g class="trouser-legs trouser-legs-seated">
        <path d="M 39.5 110 L 80.5 110 C 82.4 115, 81.4 122.2, 76 123.2 L 44 123.2 C 38.6 122.2, 37.6 115, 39.5 110 Z"
          fill="${p.main}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
        <path d="M 42.5 119.4 Q 50.5 122.0 58 119.4 M 62 119.4 Q 69.5 122.0 77.5 119.4"
          fill="none" stroke="${p.cuff}" stroke-width="3.0" stroke-linecap="round" />
        <path d="M 42.5 119.4 Q 50.5 122.0 58 119.4 M 62 119.4 Q 69.5 122.0 77.5 119.4"
          fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />
        <path d="M 60 113.5 L 60 121.8" stroke="${p.shade}" stroke-width="1.8" stroke-linecap="round" opacity="0.6" />
      </g>
    `;
  }

  const lx1 = style === 'masculine' ? 39.5 : 40.5;
  const lx2 = style === 'masculine' ? 58.5 : 58.8;
  const rx1 = style === 'masculine' ? 61.5 : 61.2;
  const rx2 = style === 'masculine' ? 80.5 : 79.5;
  const topY = style === 'masculine' ? 111 : 112;
  const botY = 124.5;

  return `
    <g class="trouser-legs">
      <!-- Waist bridge behind hem -->
      <rect x="${lx1}" y="${topY - 2}" width="${(rx2 - lx1).toFixed(1)}" height="7" fill="${p.main}" stroke="${INK}" stroke-width="2.1" />
      <!-- Left trouser leg -->
      <path d="M ${lx1} ${topY} L ${lx2} ${topY} L ${lx2} ${botY} L ${lx1} ${botY} Z"
        fill="${p.main}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
      <rect x="${lx1}" y="${botY - 3.6}" width="${(lx2 - lx1).toFixed(1)}" height="3.8" rx="1"
        fill="${p.cuff}" stroke="${INK}" stroke-width="1.6" />
      <!-- Right trouser leg -->
      <path d="M ${rx1} ${topY} L ${rx2} ${topY} L ${rx2} ${botY} L ${rx1} ${botY} Z"
        fill="${p.main}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
      <rect x="${rx1}" y="${botY - 3.6}" width="${(rx2 - rx1).toFixed(1)}" height="3.8" rx="1"
        fill="${p.cuff}" stroke="${INK}" stroke-width="1.6" />
      <!-- Subtle outer leg seam shading -->
      <path d="M ${rx2 - 4} ${topY + 1} L ${rx2 - 4} ${botY - 4}" stroke="${p.shade}" stroke-width="2.2" opacity="0.45" />
    </g>
  `;
}

function renderTopSilhouette(style, fill, strokeWidth = 2.5) {
  if (style === 'masculine') {
    return `<path d="M 40 85 L 80 85 L 81.5 112 L 38.5 112 Z" fill="${fill}" stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  }
  if (style === 'cozy') {
    return `<path d="M 41.5 85 C 39.5 96, 39 106, 39.5 113.5 L 80.5 113.5 C 81 106, 80.5 96, 78.5 85 Z" fill="${fill}" stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
  }
  return `<path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z" fill="${fill}" stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" />`;
}

function renderOutfitTorso(outfitId, style = 'feminine', seated = false) {
  const isBoxy = style === 'masculine' || style === 'cozy';
  const pantsMarkup = isBoxy ? renderTrouserLegs(outfitId, style, seated) : '';

  switch (outfitId) {
    case 'out_baker_apron':
      if (isBoxy) {
        // Zero ruffles on masculine/cozy barista apron: crisp flat-hem canvas apron over sage shirt + trousers
        return `
          <g class="outfit-torso out-baker-apron">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#98C379')}
            <!-- Flat-hem crisp cream barista canvas apron -->
            <path d="M 45.5 94.5 L 74.5 94.5 L 76.5 119.5 L 43.5 119.5 Z"
              fill="#F8F0E3" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M 47.5 85.5 L 46.8 96 M 72.5 85.5 L 73.2 96" fill="none" stroke="#8C5D3B" stroke-width="3.6" stroke-linecap="round" />
            <path d="M 47.5 85.5 L 46.8 96 M 72.5 85.5 L 73.2 96" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" />
            <circle cx="46.8" cy="96.5" r="1.8" fill="#E3B353" stroke="${INK}" stroke-width="1" />
            <circle cx="73.2" cy="96.5" r="1.8" fill="#E3B353" stroke="${INK}" stroke-width="1" />
            <!-- Straight apron waist tie & rectangular tool pocket -->
            <line x1="44.2" y1="106.5" x2="75.8" y2="106.5" stroke="#8C5D3B" stroke-width="2.4" stroke-linecap="round" />
            <rect x="51" y="109.5" width="18" height="7" rx="1.6" fill="#EFE2CE" stroke="${INK}" stroke-width="1.6" />
            <line x1="60" y1="109.5" x2="60" y2="116.5" stroke="${INK}" stroke-width="1.2" opacity="0.65" />
            <!-- Clean crew collar -->
            <path d="M 49 85 Q 60 91 71 85" fill="#FFF8EE" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-baker-apron">
          <path d="M 43 85 C 38 97, 34 114, 34 123 C 45 127, 75 127, 86 123 C 86 114, 82 97, 77 85 Z"
            fill="#98C379" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 76 88 C 80 100, 83 113, 83.5 121.5 Q 78 123 73 123.5 C 74 110, 74 96, 72 88 Z"
            fill="#7EA962" opacity="0.45" />
          <path d="M 47.5 86 L 46 104 M 72.5 86 L 74 104" fill="none" stroke="#FFF8EE" stroke-width="4.2" stroke-linecap="round" />
          <path d="M 47.5 86 L 46 104 M 72.5 86 L 74 104" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
          <path d="M 46 95 L 74 95 L 75 104 C 80 107, 82 117, 81 124 Q 75.5 127 70 124.5 Q 65 127.5 60 124.8 Q 55 127.5 50 124.5 Q 44.5 127 39 124 C 38 117, 40 107, 45 104 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 43.5 104.5 Q 60 107.2 76.5 104.5" fill="none" stroke="#E4D2BA" stroke-width="3" stroke-linecap="round" />
          <path d="M 44 104.5 Q 60 107 76 104.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          <path d="M 51 110 L 69 110 L 69 117 C 69 121, 51 121, 51 117 Z"
            fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          ${renderHeart(60, 115.3, 0.62, '#F27D8C', 1.3)}
          <path d="M 45 86 C 46 93, 55 94, 60 89 C 65 94, 74 93, 75 86 Z"
            fill="#FFF8EE" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
        </g>
      `;

    case 'out_gingham_overalls': {
      const clipId = nextUid('gingham_clip');
      if (isBoxy) {
        return `
          <g class="outfit-torso out-gingham-overalls">
            <defs>
              <clipPath id="${clipId}">
                <path d="M 43 96 L 77 96 L 79 112 L 41 112 Z" />
              </clipPath>
            </defs>
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FFF6E8')}
            <path d="M 43 96 L 77 96 L 79 112 L 41 112 Z" fill="#E899A2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
            <g clip-path="url(#${clipId})" opacity="0.4">
              <rect x="40" y="102" width="40" height="4.5" fill="#D27682" />
              <rect x="46" y="95" width="5" height="20" fill="#D27682" />
              <rect x="57.5" y="95" width="5" height="20" fill="#D27682" />
              <rect x="69" y="95" width="5" height="20" fill="#D27682" />
            </g>
            <path d="M 43 96 L 77 96 L 79 112 L 41 112 Z" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
            <path d="M 46 85.5 L 46 98 M 74 85.5 L 74 98" fill="none" stroke="#E899A2" stroke-width="5.2" stroke-linecap="round" />
            <path d="M 43.6 85.5 L 43.6 98 M 48.4 85.5 L 48.4 98 M 71.6 85.5 L 71.6 98 M 76.4 85.5 L 76.4 98"
              fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
            <rect x="52.5" y="101.5" width="15" height="7" rx="1.8" fill="#F1AEB6" stroke="${INK}" stroke-width="1.6" />
            <circle cx="46" cy="98" r="3.1" fill="#F3C257" stroke="${INK}" stroke-width="1.6" />
            <circle cx="74" cy="98" r="3.1" fill="#F3C257" stroke="${INK}" stroke-width="1.6" />
            <path d="M 50 85 Q 60 90 70 85" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-gingham-overalls">
          <defs>
            <clipPath id="${clipId}">
              <path d="M 44 96 L 76 96 C 81 106, 85 116, 85 123 C 73 127, 47 127, 35 123 C 35 116, 39 106, 44 96 Z" />
            </clipPath>
          </defs>
          <path d="M 43 85 C 38 97, 35 113, 35 123 C 47 127, 73 127, 85 123 C 85 113, 82 97, 77 85 Z"
            fill="#FFF6E8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 44 96 L 76 96 C 81 106, 85 116, 85 123 C 73 127, 47 127, 35 123 C 35 116, 39 106, 44 96 Z"
            fill="#E899A2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <g clip-path="url(#${clipId})" opacity="0.42">
            <rect x="35" y="102" width="50" height="5" fill="#D27682" />
            <rect x="35" y="113" width="50" height="5" fill="#D27682" />
            <rect x="44" y="95" width="5.5" height="33" fill="#D27682" />
            <rect x="57.2" y="95" width="5.5" height="33" fill="#D27682" />
            <rect x="70.5" y="95" width="5.5" height="33" fill="#D27682" />
          </g>
          <path d="M 44 96 L 76 96 C 81 106, 85 116, 85 123 C 73 127, 47 127, 35 123 C 35 116, 39 106, 44 96 Z"
            fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 46 86 L 46 98.5 M 74 86 L 74 98.5" fill="none" stroke="#E899A2" stroke-width="5.6" stroke-linecap="round" />
          <path d="M 43.4 86 L 43.4 98.5 M 48.6 86 L 48.6 98.5 M 71.4 86 L 71.4 98.5 M 76.6 86 L 76.6 98.5"
            fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <path d="M 52.5 103 L 67.5 103 L 67.5 110 C 67.5 113.5, 52.5 113.5, 52.5 110 Z"
            fill="#F1AEB6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M 60 116 L 60 125.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          <circle cx="46" cy="98.5" r="3.4" fill="#F3C257" stroke="${INK}" stroke-width="1.8" />
          <circle cx="45" cy="97.5" r="1" fill="#FFF7D1" />
          <circle cx="74" cy="98.5" r="3.4" fill="#F3C257" stroke="${INK}" stroke-width="1.8" />
          <circle cx="73" cy="97.5" r="1" fill="#FFF7D1" />
          <path d="M 49 86 Q 54.5 91.5 60 88.5 Q 65.5 91.5 71 86" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
        </g>
      `;
    }

    case 'out_matcha_cardigan':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-matcha-cardigan">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#E08E6D')}
            <path d="M 39 109.5 L 81 109.5 L 81.2 112.5 L 38.8 112.5 Z" fill="#CA7857" stroke="${INK}" stroke-width="1.6" />
            <path d="M 49 85 L 60 100 L 71 85 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <path d="M 52 86.2 Q 60 90.5 68 86.2" fill="none" stroke="#96BD7B" stroke-width="2.2" stroke-linecap="round" />
            <path d="M 60 100 L 60 112.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" />
            <rect x="42" y="102.5" width="10" height="6" rx="2" fill="#D58261" stroke="${INK}" stroke-width="1.5" />
            <rect x="68" y="102.5" width="10" height="6" rx="2" fill="#D58261" stroke="${INK}" stroke-width="1.5" />
            <rect x="55.5" y="99.5" width="9" height="4" rx="2" fill="#8C582E" stroke="${INK}" stroke-width="1.5" />
            <rect x="55.5" y="105.5" width="9" height="4" rx="2" fill="#8C582E" stroke="${INK}" stroke-width="1.5" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-matcha-cardigan">
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#E08E6D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 34.5 119 Q 60 122.2 85.5 119 L 86 123.5 C 74 127, 46 127, 34 123.5 Z"
            fill="#CA7857" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 49 85 L 60 100 L 71 85 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 52 86.5 Q 60 91 68 86.5" fill="none" stroke="#96BD7B" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 60 100 L 60 125.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
          <rect x="39.5" y="109" width="11" height="8.5" rx="3" fill="#D58261" stroke="${INK}" stroke-width="1.7" />
          <rect x="69.5" y="109" width="11" height="8.5" rx="3" fill="#D58261" stroke="${INK}" stroke-width="1.7" />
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
      if (isBoxy) {
        return `
          <g class="outfit-torso out-cloud-pajamas">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#B9CCF0')}
            <path d="M 39.2 110.2 L 80.8 110.2" fill="none" stroke="#FFF9EE" stroke-width="2.2" stroke-linecap="round" />
            <path d="M 60 90 L 60 112" fill="none" stroke="#FFF9EE" stroke-width="2.8" stroke-linecap="round" />
            <path d="M 60 90 L 60 112" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" />
            <path d="M 45 85.5 C 46 92.5, 55 93.5, 60 89 C 65 93.5, 74 92.5, 75 85.5 Z"
              fill="#D0DEF7" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <circle cx="60" cy="97.5" r="1.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1" />
            <circle cx="60" cy="105" r="1.7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1" />
            <path d="M 72.5 96.5 A 4.4 4.4 0 1 0 73.5 104 A 3.3 3.3 0 1 1 72.5 96.5 Z"
              fill="#FFE680" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
            <circle cx="47.5" cy="100.5" r="1.5" fill="#FFE680" stroke="${INK}" stroke-width="0.9" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-cloud-pajamas">
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#B9CCF0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 75 88 C 79 100, 82 113, 83 122 Q 77 124 72 124.5 C 74 111, 73 98, 71 88 Z"
            fill="#9BB2DF" opacity="0.5" />
          <path d="M 35 120.5 Q 60 123.6 85 120.5" fill="none" stroke="#FFF9EE" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 60 91 L 60 125.3" fill="none" stroke="#FFF9EE" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 60 91 L 60 125.3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
          <path d="M 44 86 C 45 94, 55 95, 60 90 C 65 95, 75 94, 76 86 Z"
            fill="#D0DEF7" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 46 87.5 C 48 92, 55 92.5, 59 89.2 M 74 87.5 C 72 92, 65 92.5, 61 89.2"
            fill="none" stroke="#FFF9EE" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="60" cy="99" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
          <circle cx="60" cy="107.5" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
          <circle cx="60" cy="116" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" />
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
      if (isBoxy) {
        return `
          <g class="outfit-torso out-raincoat-duck">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FFE066')}
            <rect x="56.8" y="90" width="6.4" height="22" rx="2.2" fill="#F9B85A" stroke="${INK}" stroke-width="1.6" />
            <circle cx="60" cy="96.5" r="2.2" fill="#F59E4C" stroke="${INK}" stroke-width="1.3" />
            <circle cx="60" cy="105.5" r="2.2" fill="#F59E4C" stroke="${INK}" stroke-width="1.3" />
            <rect x="41.5" y="101.5" width="11.5" height="6.8" rx="1.6" fill="#F7CF4B" stroke="${INK}" stroke-width="1.5" />
            <rect x="67" y="101.5" width="11.5" height="6.8" rx="1.6" fill="#F7CF4B" stroke="${INK}" stroke-width="1.5" />
            <circle cx="72.5" cy="105" r="1.9" fill="#FFFDF4" stroke="${INK}" stroke-width="1" />
            <path d="M 43 85 C 45 92.5, 55 93.5, 60 89 C 65 93.5, 75 92.5, 77 85 Z"
              fill="#F59E4C" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <line x1="39.5" y1="110.8" x2="80.5" y2="110.8" stroke="#F59E4C" stroke-width="2" stroke-linecap="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-raincoat-duck">
          <path d="M 42 85 C 36 97, 32 114, 32 123.8 C 45 127.4, 75 127.4, 88 123.8 C 88 114, 84 97, 78 85 Z"
            fill="#FFE066" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 76 88 C 80 100, 84 113, 85 122.4 Q 79 124.2 73.5 124.5 C 74.5 111, 74 97, 72 88 Z"
            fill="#EAC144" opacity="0.52" />
          <path d="M 41 97 C 39 104, 38 111, 38 117" fill="none" stroke="#FFFDF4" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
          <rect x="56.5" y="91" width="7" height="34.2" rx="3" fill="#F9B85A" stroke="${INK}" stroke-width="1.8" />
          <circle cx="60" cy="99" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <circle cx="60" cy="108" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <circle cx="60" cy="117" r="2.4" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" />
          <path d="M 38.5 110 L 51.5 110 L 51.5 118.5 C 51.5 120.5, 38.5 120.5, 38.5 118.5 Z"
            fill="#F7CF4B" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 38 110 L 52 110 L 50.5 113.4 L 39.5 113.4 Z" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M 68.5 110 L 81.5 110 L 81.5 118.5 C 81.5 120.5, 68.5 120.5, 68.5 118.5 Z"
            fill="#F7CF4B" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 68 110 L 82 110 L 80.5 113.4 L 69.5 113.4 Z" fill="#F59E4C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          <circle cx="75" cy="116.4" r="2.2" fill="#FFFDF4" stroke="${INK}" stroke-width="1.1" />
          <ellipse cx="77.4" cy="116.6" rx="1.4" ry="0.9" fill="#F59E4C" stroke="${INK}" stroke-width="0.9" />
          <path d="M 42.5 85.5 C 44 93.5, 55 95, 60 90 C 65 95, 76 93.5, 77.5 85.5 Z"
            fill="#F59E4C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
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
      if (isBoxy) {
        return `
          <g class="outfit-torso out-sakura-kimono">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FAD4DC')}
            <path d="M 48 85 L 60 97 L 72 85 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="#FFF8FA" stroke-width="3" stroke-linecap="round" />
            <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" />
            <rect x="39" y="102" width="42" height="8" rx="1.8" fill="#5C6D63" stroke="${INK}" stroke-width="1.9" />
            <line x1="39.5" y1="106" x2="80.5" y2="106" stroke="#FFF7EB" stroke-width="1.8" />
            <circle cx="60" cy="106" r="2.2" fill="#FFE588" stroke="${INK}" stroke-width="1.2" />
            ${miniSakura(47, 96, 0.72)}
            ${miniSakura(73, 96, 0.72)}
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-sakura-kimono">
          <path d="M 43 85 C 38 97, 35 113, 35 124 C 47 127.2, 73 127.2, 85 124 C 85 113, 82 97, 77 85 Z"
            fill="#FAD4DC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 74 92 C 78 103, 81 114, 82.5 122.6 Q 77 124.2 71.5 124.6 C 72.5 112, 72 100, 70 92 Z"
            fill="#E7B3C0" opacity="0.48" />
          <path d="M 48 85 L 60 97 L 72 85 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="#FFF8FA" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 45 86 L 62 103 M 75 86 L 59 99" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
          ${miniSakura(45, 118.5, 0.95)}
          ${miniSakura(73.5, 116.5, 1.05)}
          ${miniSakura(59, 121.5, 0.78)}
          <path d="M 38.5 101.5 Q 60 104.2 81.5 101.5 L 82.8 110.5 Q 60 113.4 37.2 110.5 Z"
            fill="#98C379" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 38.2 106.4 Q 60 109.2 81.8 106.4" fill="none" stroke="#FFF7EB" stroke-width="2.2" stroke-linecap="round" />
          <path d="M 38.2 106.4 Q 60 109.2 81.8 106.4" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.5" />
          <path d="M 58 107.8 L 55.5 116 M 62 107.8 L 64.5 116" fill="none" stroke="#F28594" stroke-width="2.6" stroke-linecap="round" />
          <path d="M 58 107.8 L 55.5 116 M 62 107.8 L 64.5 116" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" />
          <ellipse cx="60" cy="107.2" rx="4.4" ry="3.2" fill="#F28594" stroke="${INK}" stroke-width="1.7" />
          <circle cx="60" cy="107.2" r="1.4" fill="#FFE588" />
        </g>
      `;
    }

    case 'out_starry_hoodie':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-starry-hoodie">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#5B6799')}
            <rect x="38.8" y="109" width="42.4" height="3.6" rx="1.2" fill="#46517D" stroke="${INK}" stroke-width="1.5" />
            <path d="M 43 85 C 45 93, 55 94.5, 60 90 C 65 94.5, 75 93, 77 85 Z"
              fill="#6E7BB0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <path d="M 46.5 103 L 73.5 103 L 75.5 109.2 L 44.5 109.2 Z" fill="#4E5988" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M 63 93.8 A 4.2 4.2 0 1 0 63.8 100.8 A 3.1 3.1 0 1 1 63 93.8 Z" fill="#FFE588" stroke="${INK}" stroke-width="1.2" />
            ${renderSparkle(46.5, 97.5, 3.2, '#FFE588', null, 0)}
            ${renderSparkle(74, 98.5, 2.8, '#FFF3BE', null, 0)}
            <path d="M 55 91.5 L 54.5 101 M 65 91.5 L 65.5 101" stroke="#FFF7E6" stroke-width="2" stroke-linecap="round" />
            <circle cx="54.5" cy="101.5" r="1.5" fill="#FFE588" stroke="${INK}" stroke-width="0.9" />
            <circle cx="65.5" cy="101.5" r="1.5" fill="#FFE588" stroke="${INK}" stroke-width="0.9" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-starry-hoodie">
          <path d="M 42 85 C 36 97, 33 114, 33.5 123.5 C 46 127.2, 74 127.2, 86.5 123.5 C 87 114, 84 97, 78 85 Z"
            fill="#5B6799" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 34 118.8 Q 60 122 86 118.8 L 86.5 123.5 C 74 127.2, 46 127.2, 33.5 123.5 Z"
            fill="#46517D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M 42 85.5 C 44 95, 56 96.5, 60 91 C 64 96.5, 76 95, 78 85.5 Z"
            fill="#6E7BB0" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M 45 109.5 L 75 109.5 L 78 119 C 70 120.8, 50 120.8, 42 119 Z"
            fill="#4E5988" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M 63.2 95.8 A 4.8 4.8 0 1 0 64.2 104 A 3.6 3.6 0 1 1 63.2 95.8 Z"
            fill="#FFE588" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
          ${renderSparkle(46.5, 100.5, 3.6, '#FFE588', null, 0)}
          ${renderSparkle(74, 102.5, 3.2, '#FFF3BE', null, 0)}
          <circle cx="51" cy="105.5" r="1.2" fill="#FFF3BE" />
          <circle cx="69.5" cy="96.5" r="1.1" fill="#FFF3BE" />
          <path d="M 55 92.5 C 54 97.5, 53.5 101.5, 54 105.5 M 65 92.5 C 66 97.5, 66.5 101.5, 66 105.5"
            fill="none" stroke="#FFF7E6" stroke-width="2.2" stroke-linecap="round" />
          <circle cx="54" cy="106" r="1.8" fill="#FFE588" stroke="${INK}" stroke-width="1.1" />
          <circle cx="66" cy="106" r="1.8" fill="#FFE588" stroke="${INK}" stroke-width="1.1" />
        </g>
      `;

    // --- 3 New Outfits ---
    case 'out_cottage_denim':
      if (isBoxy) {
        // Washed indigo denim chore jacket with brass buttons over oat tee + tan chinos
        return `
          <g class="outfit-torso out-cottage-denim">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#6F8FAF')}
            <!-- Inner oat tee -->
            <path d="M 53 85 L 67 85 L 66 111.5 L 54 111.5 Z" fill="#F2E4CE" stroke="${INK}" stroke-width="1.8" />
            <!-- Open jacket lapels & contrast ochre stitching -->
            <path d="M 45 85 L 53.5 92 L 53.5 111.5 M 75 85 L 66.5 92 L 66.5 111.5" fill="none" stroke="#E5B77B" stroke-width="1.3" stroke-dasharray="2.5 2" />
            <path d="M 45 85 L 53 91 L 52 96 L 44 90 Z" fill="#82A0BF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M 75 85 L 67 91 L 68 96 L 76 90 Z" fill="#82A0BF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
            <!-- Utility chore pockets & brass buttons -->
            <rect x="42" y="100.5" width="9.5" height="7.5" rx="1.6" fill="#5D7C9B" stroke="${INK}" stroke-width="1.5" />
            <rect x="68.5" y="100.5" width="9.5" height="7.5" rx="1.6" fill="#5D7C9B" stroke="${INK}" stroke-width="1.5" />
            <circle cx="51.2" cy="98" r="2" fill="#E9BE5B" stroke="${INK}" stroke-width="1" />
            <circle cx="51.2" cy="106" r="2" fill="#E9BE5B" stroke="${INK}" stroke-width="1" />
            <circle cx="68.8" cy="98" r="2" fill="#E9BE5B" stroke="${INK}" stroke-width="1" />
          </g>
        `;
      }
      // Feminine denim skirtall over soft oat blouse
      return `
        <g class="outfit-torso out-cottage-denim">
          <path d="M 43 85 C 38 97, 35 113, 35 123 C 47 127, 73 127, 85 123 C 85 113, 82 97, 77 85 Z"
            fill="#F2E4CE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 45 96 L 75 96 C 80 106, 85 116, 85 123.5 C 73 127, 47 127, 35 123.5 C 35 116, 40 106, 45 96 Z"
            fill="#6F8FAF" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <path d="M 47 86 L 47 98 M 73 86 L 73 98" fill="none" stroke="#6F8FAF" stroke-width="5.2" stroke-linecap="round" />
          <path d="M 44.5 86 L 44.5 98 M 49.5 86 L 49.5 98 M 70.5 86 L 70.5 98 M 75.5 86 L 75.5 98" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="47" cy="98" r="2.8" fill="#E9BE5B" stroke="${INK}" stroke-width="1.4" />
          <circle cx="73" cy="98" r="2.8" fill="#E9BE5B" stroke="${INK}" stroke-width="1.4" />
          <line x1="60" y1="108" x2="60" y2="124.5" stroke="#E5B77B" stroke-width="1.4" stroke-dasharray="3 2.5" />
          <rect x="52" y="102" width="16" height="7" rx="2" fill="#5D7C9B" stroke="${INK}" stroke-width="1.6" />
          <path d="M 49 86 Q 54.5 91.5 60 88.5 Q 65.5 91.5 71 86" fill="#FFFDF8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
        </g>
      `;

    case 'out_forest_flannel': {
      const flClip = nextUid('flannel_clip');
      if (isBoxy) {
        return `
          <g class="outfit-torso out-forest-flannel">
            <defs>
              <clipPath id="${flClip}">
                ${style === 'masculine'
                  ? '<path d="M 40 85 L 80 85 L 81.5 112 L 38.5 112 Z" />'
                  : '<path d="M 41.5 85 C 39.5 96, 39 106, 39.5 113.5 L 80.5 113.5 C 81 106, 80.5 96, 78.5 85 Z" />'}
              </clipPath>
            </defs>
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#6E8F6B')}
            <g clip-path="url(#${flClip})" opacity="0.46">
              <rect x="38" y="92" width="46" height="4" fill="#F2EAD9" />
              <rect x="38" y="103" width="46" height="4" fill="#F2EAD9" />
              <rect x="44" y="84" width="4" height="32" fill="#465E44" />
              <rect x="72" y="84" width="4" height="32" fill="#465E44" />
            </g>
            ${renderTopSilhouette(style, 'none', 2.4)}
            <!-- Cream tee peeking under open overshirt -->
            <path d="M 54 85 L 66 85 L 65 111.8 L 55 111.8 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.8" />
            <rect x="42.5" y="97.5" width="9" height="7" rx="1.4" fill="#5D7E5A" stroke="${INK}" stroke-width="1.4" />
            <rect x="68.5" y="97.5" width="9" height="7" rx="1.4" fill="#5D7E5A" stroke="${INK}" stroke-width="1.4" />
            <path d="M 45 85 L 54 91 L 53 95 L 43.5 89 Z M 75 85 L 66 91 L 67 95 L 76.5 89 Z"
              fill="#5C7C59" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-forest-flannel">
          <defs>
            <clipPath id="${flClip}">
              <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z" />
            </clipPath>
          </defs>
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#6E8F6B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <g clip-path="url(#${flClip})" opacity="0.46">
            <rect x="33" y="95" width="54" height="4.5" fill="#F2EAD9" />
            <rect x="33" y="111" width="54" height="4.5" fill="#F2EAD9" />
            <rect x="44" y="84" width="4.5" height="44" fill="#465E44" />
            <rect x="57.8" y="84" width="4.5" height="44" fill="#465E44" />
            <rect x="71.5" y="84" width="4.5" height="44" fill="#465E44" />
          </g>
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <line x1="60" y1="90" x2="60" y2="125.5" stroke="${INK}" stroke-width="1.8" />
          <rect x="39.5" y="104" width="41" height="4.8" rx="2" fill="#8C5D3B" stroke="${INK}" stroke-width="1.6" />
          <circle cx="60" cy="106.4" r="2.1" fill="#E9BE5B" stroke="${INK}" stroke-width="1.1" />
          <path d="M 45 85.5 C 47 93, 55 94, 60 89 C 65 94, 73 93, 75 85.5 Z"
            fill="#FFF7EB" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        </g>
      `;
    }

    case 'out_barista_vest':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-barista-vest">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#6F4E3E')}
            <!-- Crisp cream dress shirt V-front & mini bow tie -->
            <path d="M 48 85 L 60 99 L 72 85 Z" fill="#FFF7EC" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <path d="M 55 88.5 L 60 91 L 55 93.5 Z M 65 88.5 L 60 91 L 65 93.5 Z" fill="#C9735B" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
            <circle cx="60" cy="91" r="1.9" fill="#E58B72" stroke="${INK}" stroke-width="1" />
            <!-- Tailored vest brass buttons & welt pocket -->
            <line x1="60" y1="99" x2="60" y2="111.8" stroke="${INK}" stroke-width="1.7" />
            <circle cx="57" cy="102.5" r="1.4" fill="#E9BE5B" />
            <circle cx="57" cy="107.8" r="1.4" fill="#E9BE5B" />
            <line x1="66" y1="103" x2="75" y2="103" stroke="#E5C8A3" stroke-width="1.8" stroke-linecap="round" />
            <path d="M 40 111.5 L 54 111.5 L 60 109.5 L 66 111.5 L 80 111.5" fill="none" stroke="${INK}" stroke-width="2" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-barista-vest">
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#6F4E3E" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 48 85 L 60 99 L 72 85 Z" fill="#FFF7EC" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M 55 88.5 L 60 91 L 55 93.5 Z M 65 88.5 L 60 91 L 65 93.5 Z" fill="#C9735B" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
          <circle cx="60" cy="91" r="1.9" fill="#E58B72" stroke="${INK}" stroke-width="1" />
          <path d="M 36.5 107.5 Q 60 110.5 83.5 107.5" fill="none" stroke="#E9C7A1" stroke-width="2.4" stroke-linecap="round" />
          <path d="M 48 111 L 46 124 M 60 110.5 L 60 125.5 M 72 111 L 74 124" stroke="#4D3428" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />
          <circle cx="60" cy="103" r="1.8" fill="#E9BE5B" stroke="${INK}" stroke-width="1" />
        </g>
      `;

    case 'out_mint_polo':
    case 'out_peach_sundress':
    case 'out_teddy_fleece':
    case 'out_picnic_sweater':
    case 'out_paris_trench':
    case 'out_paris_stripe':
    case 'out_beach_aloha':
    case 'out_beach_sundress':
    case 'out_kyoto_yukata':
    case 'out_kyoto_haori':
    case 'out_alps_parka':
    case 'out_alps_fairisle':
    case 'out_santorini_linen':
    case 'out_nordic_star_knit':
    case 'out_venice_gondola':
    case 'out_seoul_hanbok':
    case 'out_tuscany_linen':
    case 'out_maldives_sarong': {
      const palette = {
        out_mint_polo:      ['#9ED8C1', '#FFF8EE', 'collar'],
        out_peach_sundress: ['#FFC3A6', '#FFF6E8', 'dress'],
        out_teddy_fleece:   ['#D4A97E', '#FFF2DC', 'fleece'],
        out_picnic_sweater: ['#F5B8C4', '#89BE76', 'stripe'],
        out_paris_trench:   ['#E8CAA0', '#B85B68', 'trench'],
        out_paris_stripe:   ['#FFFDF7', '#5D7CA6', 'stripe'],
        out_beach_aloha:    ['#7ED6DF', '#FF9E9E', 'dots'],
        out_beach_sundress: ['#9AE0F5', '#FFE27A', 'dress'],
        out_kyoto_yukata:   ['#FAD0DC', '#E86F7A', 'kimono'],
        out_kyoto_haori:    ['#556898', '#9AD48E', 'trench'],
        out_alps_parka:     ['#C7E0FA', '#FFFFFF', 'fleece'],
        out_alps_fairisle:  ['#E88383', '#FFF9EE', 'stripe'],
        out_santorini_linen: ['#F6FAFF', '#3B78C8', 'linen'],
        out_nordic_star_knit: ['#3F5D78', '#8CE8D0', 'nordic'],
        out_venice_gondola: ['#FFF9EE', '#E26868', 'stripe'],
        out_seoul_hanbok: ['#FAD4DE', '#8ED0BA', 'kimono'],
        out_tuscany_linen: ['#F8EAC8', '#E8A84E', 'linen'],
        out_maldives_sarong: ['#7EE8E0', '#FFE478', 'dress'],
      }[outfitId];
      const [mainC, accC, motif] = palette;
      const bodyMarkup = (isBoxy || motif !== 'dress')
        ? `${pantsMarkup}${renderTopSilhouette(style, mainC)}`
        : `<path d="M 43 85 C 37 97, 32 115, 31 124.5 C 46 127.5, 74 127.5, 89 124.5 C 88 115, 83 97, 77 85 Z" fill="${mainC}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />`;
      const motifArt = motif === 'stripe'
        ? `<line x1="${isBoxy ? 39 : 36}" y1="96" x2="${isBoxy ? 81 : 84}" y2="96" stroke="${accC}" stroke-width="4"/><line x1="${isBoxy ? 38 : 34}" y1="106" x2="${isBoxy ? 82 : 86}" y2="106" stroke="${accC}" stroke-width="4"/>`
        : motif === 'trench'
          ? `<rect x="${isBoxy ? 39 : 35}" y="102" width="${isBoxy ? 42 : 50}" height="5" rx="2" fill="${accC}" stroke="${INK}" stroke-width="1.3"/><line x1="60" y1="87" x2="60" y2="${isBoxy ? 112 : 122}" stroke="${INK}" stroke-width="1.5"/>`
          : motif === 'kimono'
            ? `<path d="M 46 86 L 64 102 M 74 86 L 56 102" stroke="${accC}" stroke-width="2.4" stroke-linecap="round"/><rect x="36" y="104" width="48" height="7" rx="2" fill="${accC}" stroke="${INK}" stroke-width="1.5"/>`
            : motif === 'dots'
              ? `<circle cx="48" cy="96" r="3" fill="${accC}"/><circle cx="70" cy="98" r="3.2" fill="#FFE680"/><circle cx="58" cy="106" r="2.6" fill="${accC}"/>`
              : motif === 'fleece'
                ? `<path d="M 42 89 C 46 84, 53 84, 56 89 C 59 84, 66 84, 69 89 C 73 84, 78 85, 78 90 L 42 90 Z" fill="${accC}" stroke="${INK}" stroke-width="1.6"/><circle cx="47" cy="99" r="2.2" fill="${accC}" opacity="0.65"/><circle cx="62" cy="95" r="2.4" fill="${accC}" opacity="0.65"/><circle cx="72" cy="102" r="2.2" fill="${accC}" opacity="0.65"/><rect x="40" y="107" width="40" height="4.5" rx="2" fill="${accC}" stroke="${INK}" stroke-width="1.3"/>`
                : motif === 'linen'
                  ? `<path d="M 47 86 L 60 95 L 73 86" fill="none" stroke="${accC}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="36" y="103" width="48" height="5" rx="2" fill="${accC}" stroke="${INK}" stroke-width="1.3"/><path d="M 40 116 L 80 116" stroke="${accC}" stroke-width="2" stroke-dasharray="4 3" opacity="0.8"/>`
                  : motif === 'nordic'
                    ? `<path d="M 41 96 L 46 91 L 51 96 L 56 91 L 60 96 L 64 91 L 69 96 L 74 91 L 79 96" fill="none" stroke="${accC}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="104" r="2.6" fill="#FFE688" stroke="${INK}" stroke-width="1"/><path d="M 43 87 Q 60 93 77 87" fill="none" stroke="#FFF9EE" stroke-width="3.4" stroke-linecap="round"/>`
                    : `<path d="M 46 86 Q 60 95 74 86" fill="none" stroke="${accC}" stroke-width="4.5" stroke-linecap="round"/>`;
      return `<g class="outfit-torso ${outfitId}">${bodyMarkup}${motifArt}</g>`;
    }

    case 'out_santorini_captain':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-santorini-captain">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#3B6CB8')}
            <!-- Sunlit gold shoulder epaulettes -->
            <rect x="40" y="84.5" width="9" height="3.8" rx="1.6" fill="#FFE07A" stroke="${INK}" stroke-width="1.3" />
            <rect x="71" y="84.5" width="9" height="3.8" rx="1.6" fill="#FFE07A" stroke="${INK}" stroke-width="1.3" />
            <!-- Crisp white sailor tee V-neck & Aegean sky neckerchief -->
            <path d="M 49 85 L 60 97 L 71 85 Z" fill="#F8FBFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 55 91 L 60 96 L 65 91 L 62.5 100 L 57.5 100 Z" fill="#82C4F8" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
            <!-- Double-breasted brass captain buttons -->
            <circle cx="53.5" cy="100" r="1.8" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
            <circle cx="66.5" cy="100" r="1.8" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
            <circle cx="53.5" cy="106.5" r="1.8" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
            <circle cx="66.5" cy="106.5" r="1.8" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
            <line x1="40" y1="110.2" x2="80" y2="110.2" stroke="#FFE07A" stroke-width="2" stroke-linecap="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-santorini-captain">
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#3B6CB8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- White sailor collar with Aegean stripe -->
          <path d="M 43 85.5 L 51 96 L 60 91 L 69 96 L 77 85.5 Z" fill="#F8FBFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 55 91.5 L 60 98 L 65 91.5" fill="none" stroke="#82C4F8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Gold captain buttons & pleated white nautical hem band -->
          <circle cx="54" cy="102.5" r="1.9" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
          <circle cx="66" cy="102.5" r="1.9" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
          <circle cx="54" cy="109.5" r="1.9" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
          <circle cx="66" cy="109.5" r="1.9" fill="#FFE07A" stroke="${INK}" stroke-width="1.1" />
          <path d="M 35 119.5 Q 60 123 85 119.5 L 86 123.5 C 74 127, 46 127, 34 123.5 Z"
            fill="#F8FBFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 36.5 118 Q 60 121.2 83.5 118" fill="none" stroke="#FFE07A" stroke-width="1.8" stroke-linecap="round" />
        </g>
      `;

    case 'out_aurora_puffer':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-aurora-puffer">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#9BE4D8')}
            <!-- Quilted down puffer horizontal baffle seams -->
            <path d="M 40 94.5 Q 60 96.5 80 94.5 M 39.5 102.5 Q 60 104.5 80.5 102.5"
              fill="none" stroke="#64B3A6" stroke-width="1.8" stroke-linecap="round" />
            <!-- Soft lavender center zip placket -->
            <rect x="57.4" y="89" width="5.2" height="22.8" rx="1.8" fill="#CBB8F5" stroke="${INK}" stroke-width="1.5" />
            <!-- Fluffy cream arctic sherpa collar -->
            <path d="M 41 87 C 44 82, 51 82, 55 86.5 C 58 83, 62 83, 65 86.5 C 69 82, 76 82, 79 87 C 76 92, 44 92, 41 87 Z"
              fill="#FFFDF7" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <!-- Glowing aurora star patch & handwarmer pockets -->
            ${renderSparkle(48.5, 98.5, 3.2, '#FFE680', INK, 0.9)}
            <path d="M 42.5 105.5 L 51 108.5 M 77.5 105.5 L 69 108.5" stroke="#538D85" stroke-width="1.8" stroke-linecap="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-aurora-puffer">
          <path d="M 42 85 C 36 97, 33 114, 33.5 123.5 C 46 127.2, 74 127.2, 86.5 123.5 C 87 114, 84 97, 78 85 Z"
            fill="#9BE4D8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Quilted horizontal arctic baffles -->
          <path d="M 38.5 97 Q 60 100 81.5 97 M 36 107.5 Q 60 110.5 84 107.5"
            fill="none" stroke="#64B3A6" stroke-width="1.9" stroke-linecap="round" />
          <rect x="57.4" y="90" width="5.2" height="31" rx="2" fill="#CBB8F5" stroke="${INK}" stroke-width="1.6" />
          <!-- Fluffy snow-cream sherpa collar & hem trim -->
          <path d="M 41 87.5 C 44 82, 51 82, 55 87 C 58 83, 62 83, 65 87 C 69 82, 76 82, 79 87.5 C 76 93, 44 93, 41 87.5 Z"
            fill="#FFFDF7" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 34 119.5 Q 42 123.5 49 121 Q 60 124.5 71 121 Q 78 123.5 86 119.5 L 86.5 123.5 C 74 127.2, 46 127.2, 33.5 123.5 Z"
            fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          ${renderSparkle(48, 102.5, 3.6, '#FFE680', INK, 0.9)}
          ${renderSparkle(72.5, 113, 2.8, '#FFF4C2', null, 0)}
        </g>
      `;

    case 'out_venice_velvet':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-venice-velvet">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#B8526B')}
            <!-- Cream ruffled Venetian jabot collar -->
            <path d="M 49 85 L 60 96 L 71 85 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 55.5 91 Q 60 95.5 64.5 91 Q 60 100 55.5 91 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" />
            <!-- Antique gold brocade frog clasps -->
            <path d="M 51 98 L 69 98 M 50 104 L 70 104" stroke="#F0C665" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="51" cy="98" r="1.6" fill="#FFE696" stroke="${INK}" stroke-width="0.9" />
            <circle cx="69" cy="98" r="1.6" fill="#FFE696" stroke="${INK}" stroke-width="0.9" />
            <circle cx="50" cy="104" r="1.6" fill="#FFE696" stroke="${INK}" stroke-width="0.9" />
            <circle cx="70" cy="104" r="1.6" fill="#FFE696" stroke="${INK}" stroke-width="0.9" />
            <!-- Venetian canal-teal waist sash -->
            <rect x="39" y="107.8" width="42" height="4.4" rx="1.6" fill="#5DB6B0" stroke="${INK}" stroke-width="1.5" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-venice-velvet">
          <path d="M 43 85 C 37 97, 33 114, 33 123.8 C 46 127.4, 74 127.4, 87 123.8 C 87 114, 83 97, 77 85 Z"
            fill="#B8526B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Cream Venetian lace bodice panel with gold lacing -->
          <path d="M 50 85.5 L 70 85.5 L 67 109 L 53 109 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 54 91 L 66 95 M 66 91 L 54 95 M 54.5 98 L 65.5 102 M 65.5 98 L 54.5 102"
            stroke="#E5B24E" stroke-width="1.6" stroke-linecap="round" />
          <!-- Gold-trimmed waist ribbon & scalloped cream petticoat hem -->
          <path d="M 38 106.5 Q 60 110 82 106.5" fill="none" stroke="#5DB6B0" stroke-width="4.2" stroke-linecap="round" />
          <path d="M 38 106.5 Q 60 110 82 106.5" fill="none" stroke="#F2CA6E" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="60" cy="108.5" r="2.6" fill="#FFE27A" stroke="${INK}" stroke-width="1.2" />
          <path d="M 34 120.2 Q 40.5 123.8 47 121.2 Q 53.5 124.2 60 121.4 Q 66.5 124.2 73 121.2 Q 79.5 123.8 86 120.2 L 87 123.8 C 74 127.4, 46 127.4, 33 123.8 Z"
            fill="#FFF7EB" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
        </g>
      `;

    case 'out_seoul_street':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-seoul-street">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#C3AEF5')}
            <!-- Striped Seoul varsity collar & rib-knit hem -->
            <path d="M 46 85 Q 60 91 74 85" fill="#FFF7EB" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
            <rect x="38.8" y="108.5" width="42.4" height="3.8" rx="1.2" fill="#FFF7EB" stroke="${INK}" stroke-width="1.5" />
            <line x1="39.5" y1="110.4" x2="80.5" y2="110.4" stroke="#FF9AB6" stroke-width="1.5" />
            <!-- Varsity snap placket & mint chenille badge -->
            <line x1="60" y1="90.5" x2="60" y2="108.5" stroke="${INK}" stroke-width="1.6" />
            <circle cx="60" cy="95" r="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1" />
            <circle cx="60" cy="101.5" r="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1" />
            <rect x="44" y="94.5" width="9" height="9" rx="2.5" fill="#9EE5C8" stroke="${INK}" stroke-width="1.4" />
            <path d="M 46.8 97.5 Q 48.5 96.2 50.2 97.5 Q 48.5 99 46.8 100.5 Q 48.5 101.8 50.2 100.5"
              fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" />
            <!-- Mini diagonal streetwear cross-body strap -->
            <path d="M 73 85.5 L 47 108.2" fill="none" stroke="#4C536B" stroke-width="3" stroke-linecap="round" opacity="0.82" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-seoul-street">
          <!-- Cropped pastel-lilac Hongdae varsity bomber top -->
          <path d="M 43 85 C 40 93, 38 101, 38 107 L 82 107 C 82 101, 80 93, 77 85 Z"
            fill="#C3AEF5" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <!-- Inner cream tee strip & tiny berry heart -->
          <rect x="53.5" y="85.5" width="13" height="21" fill="#FFF9F0" stroke="${INK}" stroke-width="1.7" />
          ${renderHeart(60, 96.5, 0.56, '#FF8AA8', 1.1)}
          <!-- Pleated charcoal-indigo Seoul street skirt with pastel-pink stripe -->
          <path d="M 38 106.5 L 82 106.5 L 86.5 123.5 C 74 127, 46 127, 33.5 123.5 Z"
            fill="#4C536B" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 48 107.5 L 46 124.2 M 60 107.5 L 60 125.5 M 72 107.5 L 74 124.2"
            stroke="#343A4E" stroke-width="1.7" stroke-linecap="round" />
          <path d="M 35 119.5 Q 60 122.6 85 119.5" fill="none" stroke="#FFACC2" stroke-width="2.2" stroke-linecap="round" />
          <!-- Cream varsity ribbon waist trim -->
          <rect x="38" y="104.5" width="44" height="3.8" rx="1.2" fill="#FFF7EB" stroke="${INK}" stroke-width="1.5" />
        </g>
      `;

    case 'out_tuscany_apron':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-tuscany-apron">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FFF7E4')}
            <!-- Sun-warmed olive-sage vineyard canvas apron -->
            <path d="M 45.5 93.5 L 74.5 93.5 L 76.8 119.2 L 43.2 119.2 Z"
              fill="#8EB462" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M 48 85.5 L 47.2 94.5 M 72 85.5 L 72.8 94.5" fill="none" stroke="#B67242" stroke-width="3.4" stroke-linecap="round" />
            <path d="M 48 85.5 L 47.2 94.5 M 72 85.5 L 72.8 94.5" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" />
            <!-- Terracotta pocket & golden Tuscan sunflower badge -->
            <line x1="44.2" y1="105.5" x2="75.8" y2="105.5" stroke="#B67242" stroke-width="2.2" />
            <rect x="50.5" y="108.5" width="19" height="7.5" rx="2" fill="#D9825E" stroke="${INK}" stroke-width="1.6" />
            <circle cx="60" cy="99.5" r="3.4" fill="#FFD648" stroke="${INK}" stroke-width="1.1" />
            <circle cx="60" cy="99.5" r="1.5" fill="#7A4C2C" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-tuscany-apron">
          <!-- Buttercream peasant blouse under olive-sage pinafore vineyard dress -->
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#FFF7E4" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 45 94.5 L 75 94.5 C 81 105, 85 115, 85.5 123.5 C 74 127, 46 127, 34.5 123.5 C 35 115, 39 105, 45 94.5 Z"
            fill="#8EB462" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
          <path d="M 47.5 85.5 L 47 96 M 72.5 85.5 L 73 96" fill="none" stroke="#8EB462" stroke-width="4.4" stroke-linecap="round" />
          <path d="M 47.5 85.5 L 47 96 M 72.5 85.5 L 73 96" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" />
          <!-- Terracotta waist ribbon & sunny sunflower pocket -->
          <path d="M 39.5 104.5 Q 60 108 80.5 104.5" fill="none" stroke="#D9825E" stroke-width="3.8" stroke-linecap="round" />
          <path d="M 52 110 L 68 110 L 68 117.5 C 68 120.5, 52 120.5, 52 117.5 Z"
            fill="#FFF7E4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <circle cx="60" cy="114.5" r="3.2" fill="#FFD648" stroke="${INK}" stroke-width="1.1" />
          <circle cx="60" cy="114.5" r="1.4" fill="#7A4C2C" />
          <path d="M 48 85.5 Q 54 91.5 60 88.5 Q 66 91.5 72 85.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
        </g>
      `;

    case 'out_maldives_linen':
      if (isBoxy) {
        return `
          <g class="outfit-torso out-maldives-linen">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FFF9EE')}
            <!-- Breezy open resort collar & coral weave stripes -->
            <path d="M 49 85 L 60 95 L 71 85" fill="#84E2DC" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />
            <line x1="46" y1="88" x2="46" y2="110.5" stroke="#FFB8AE" stroke-width="2" opacity="0.65" />
            <line x1="74" y1="88" x2="74" y2="110.5" stroke="#FFB8AE" stroke-width="2" opacity="0.65" />
            <!-- Coconut wood buttons & lagoon chest pocket -->
            <line x1="60" y1="95" x2="60" y2="111.5" stroke="#DEC9AE" stroke-width="1.5" />
            <circle cx="60" cy="99" r="1.6" fill="#A6744C" stroke="${INK}" stroke-width="0.9" />
            <circle cx="60" cy="105.5" r="1.6" fill="#A6744C" stroke="${INK}" stroke-width="0.9" />
            <rect x="66.5" y="96.5" width="9.5" height="7.5" rx="2" fill="#84E2DC" stroke="${INK}" stroke-width="1.4" />
            <path d="M 40 110.2 Q 50 108 60 110.2 Q 70 112.4 80 110.2" fill="none" stroke="#FF9E94" stroke-width="1.8" stroke-linecap="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-maldives-linen">
          <!-- Tiered sea-salt cream & coral-shell resort linen maxi dress -->
          <path d="M 43 85 C 37 97, 32 115, 31 124.5 C 46 127.6, 74 127.6, 89 124.5 C 88 115, 83 97, 77 85 Z"
            fill="#FFF9EE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Coral-blush lower tiered skirt panel -->
          <path d="M 35.5 107.5 Q 60 110.5 84.5 107.5 L 88.5 124.2 C 74 127.5, 46 127.5, 31.5 124.2 Z"
            fill="#FFB8AE" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
          <!-- Woven lagoon-aqua waist cord & dainty shell charm -->
          <path d="M 36.5 106.5 Q 60 110 83.5 106.5" fill="none" stroke="#62D4CC" stroke-width="3.6" stroke-linecap="round" />
          <path d="M 48 86 Q 60 93 72 86" fill="none" stroke="#FF9E94" stroke-width="2.2" stroke-linecap="round" />
          <circle cx="60" cy="92.2" r="2.8" fill="#FFE68C" stroke="${INK}" stroke-width="1.2" />
          <!-- Scalloped seafoam lagoon wave hem -->
          <path d="M 33.5 121.5 Q 40 118.8 46.5 121.5 Q 53 124.2 60 121.5 Q 67 118.8 73.5 121.5 Q 80 124.2 86.5 121.5"
            fill="none" stroke="#84E8E0" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;

    case 'out_cream_knit':
    default:
      if (isBoxy) {
        return `
          <g class="outfit-torso out-cream-knit">
            ${pantsMarkup}
            ${renderTopSilhouette(style, '#FFF3DF')}
            <rect x="${style === 'masculine' ? '38.8' : '39.8'}" y="${style === 'masculine' ? '108.5' : '110'}" width="${style === 'masculine' ? '42.4' : '40.4'}" height="3.5" rx="1" fill="#F2DFC2" stroke="${INK}" stroke-width="1.5" />
            <g fill="none" stroke="#D9A16C" stroke-width="1.7" stroke-linecap="round" opacity="0.82">
              <path d="M 57 93 Q 63 97 57 101 Q 63 105 57 108" />
              <path d="M 63 93 Q 57 97 63 101 Q 57 105 63 108" />
              <path d="M 46.5 94 L 46 107 M 73.5 94 L 74 107" stroke-dasharray="3.2 3.2" />
            </g>
            <path d="M 44 85.5 C 46 92, 74 92, 76 85.5 C 71 88.5, 49 88.5, 44 85.5 Z"
              fill="#F7E6CA" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          </g>
        `;
      }
      return `
        <g class="outfit-torso out-cream-knit">
          <path d="M 43 85 C 37 97, 34 114, 34 123.5 C 46 127, 74 127, 86 123.5 C 86 114, 83 97, 77 85 Z"
            fill="#FFF3DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 34.5 118.5 Q 60 121.8 85.5 118.5 L 86 123.5 C 74 127, 46 127, 34 123.5 Z"
            fill="#F2DFC2" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M 43 120 L 43 124.5 M 51.5 120.8 L 51.5 125.5 M 60 121.2 L 60 125.8 M 68.5 120.8 L 68.5 125.5 M 77 120 L 77 124.5"
            fill="none" stroke="#C99667" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
          <g fill="none" stroke="#D9A16C" stroke-width="1.8" stroke-linecap="round" opacity="0.82">
            <path d="M 57 96 Q 63 100 57 104 Q 63 108 57 112 Q 63 116 57 118" />
            <path d="M 63 96 Q 57 100 63 104 Q 57 108 63 112 Q 57 116 63 118" />
            <path d="M 47 97 L 45.5 116 M 73 97 L 74.5 116" stroke-dasharray="3.5 3.5" />
          </g>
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

    case 'prop_bouquet':
      return `<g class="chibi-prop prop-bouquet"><path d="M 92 108 L 106 108 L 102 122 L 96 122 Z" fill="#F2D8B8" stroke="${INK}" stroke-width="1.8"/><circle cx="94" cy="102" r="5" fill="#F89CB0" stroke="${INK}" stroke-width="1.5"/><circle cx="104" cy="102" r="5" fill="#FFE680" stroke="${INK}" stroke-width="1.5"/><circle cx="99" cy="97" r="5" fill="#B6E69E" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'prop_polaroid_cam':
      return `<g class="chibi-prop prop-polaroid-cam"><rect x="88" y="96" width="22" height="17" rx="4" fill="#FFF9F0" stroke="${INK}" stroke-width="2"/><rect x="88" y="102" width="22" height="4" fill="#F4A4B4"/><circle cx="99" cy="104" r="4.5" fill="#708090" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'prop_strawberry_milk':
      return `<g class="chibi-prop prop-strawberry-milk"><rect x="91" y="95" width="14" height="19" rx="3" fill="#FFD4DF" stroke="${INK}" stroke-width="2"/><path d="M 91 95 L 98 89 L 105 95 Z" fill="#FFF9F0" stroke="${INK}" stroke-width="1.8"/><circle cx="98" cy="105" r="3" fill="#E86F7A"/></g>`;
    case 'prop_donut_box':
      return `<g class="chibi-prop prop-donut-box"><circle cx="99" cy="104" r="9.5" fill="#F2B87A" stroke="${INK}" stroke-width="2"/><circle cx="99" cy="104" r="7.5" fill="none" stroke="#F89CB8" stroke-width="3.5"/><circle cx="99" cy="104" r="3.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.4"/></g>`;
    case 'prop_sparkler':
      return `<g class="chibi-prop prop-sparkler"><line x1="94" y1="116" x2="103" y2="92" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M 103 82 L 105.5 89.5 L 113 92 L 105.5 94.5 L 103 102 L 100.5 94.5 L 93 92 L 100.5 89.5 Z" fill="#FFE675" stroke="${INK}" stroke-width="1.4"/></g>`;
    case 'prop_plush_bear':
      return `<g class="chibi-prop prop-plush-bear"><circle cx="93" cy="95" r="3.5" fill="#C99262" stroke="${INK}" stroke-width="1.6"/><circle cx="105" cy="95" r="3.5" fill="#C99262" stroke="${INK}" stroke-width="1.6"/><circle cx="99" cy="102" r="8" fill="#D9A474" stroke="${INK}" stroke-width="2"/><ellipse cx="99" cy="104" rx="3.4" ry="2.4" fill="#FFF2DE"/><circle cx="96" cy="100" r="1.2" fill="${INK}"/><circle cx="102" cy="100" r="1.2" fill="${INK}"/></g>`;
    case 'prop_paris_baguette':
      return `<g class="chibi-prop prop-paris-baguette"><path d="M 92 98 L 106 98 L 104 118 L 94 118 Z" fill="#F0D0A8" stroke="${INK}" stroke-width="1.9"/><rect x="94" y="84" width="10" height="22" rx="5" transform="rotate(-14 99 95)" fill="#E39E52" stroke="${INK}" stroke-width="1.9"/><line x1="95" y1="90" x2="101" y2="92" stroke="${INK}" stroke-width="1.3"/></g>`;
    case 'prop_beach_coconut':
      return `<g class="chibi-prop prop-beach-coconut"><circle cx="99" cy="106" r="9.5" fill="#9E6E46" stroke="${INK}" stroke-width="2"/><ellipse cx="99" cy="99" rx="7" ry="2.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/><line x1="101" y1="99" x2="106" y2="87" stroke="#FF8C94" stroke-width="2.6" stroke-linecap="round"/></g>`;
    case 'prop_kyoto_dango':
      return `<g class="chibi-prop prop-kyoto-dango"><line x1="94" y1="118" x2="104" y2="86" stroke="#B68052" stroke-width="2.2" stroke-linecap="round"/><circle cx="103" cy="90" r="4.6" fill="#F9B8C8" stroke="${INK}" stroke-width="1.5"/><circle cx="100.5" cy="98" r="4.6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/><circle cx="98" cy="106" r="4.6" fill="#A6D990" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'prop_alps_cocoa':
      return `<g class="chibi-prop prop-alps-cocoa"><rect x="90" y="96" width="18" height="16" rx="4" fill="#E87A88" stroke="${INK}" stroke-width="2"/><path d="M 108 100 Q 114 104 108 108" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="95" cy="96" r="3" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/><circle cx="102" cy="95" r="3" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/></g>`;
    case 'prop_lemon_gelato':
      return `<g class="chibi-prop prop-lemon-gelato"><path d="M 94 104 L 104 104 L 99 120 Z" fill="#E9B97E" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><circle cx="99" cy="99" r="7.2" fill="#FFF08A" stroke="${INK}" stroke-width="1.9"/><circle cx="97" cy="96.5" r="2.2" fill="#FFFDF4" opacity="0.8"/><path d="M 101 92 Q 106 87 108 92 Q 104 94 101 92 Z" fill="#8CC46A" stroke="${INK}" stroke-width="1.3"/></g>`;
    case 'prop_star_lantern':
      return `<g class="chibi-prop prop-star-lantern"><path d="M 94 94 Q 99 86 104 94" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><rect x="91" y="94" width="16" height="20" rx="5" fill="#B8F0DF" stroke="${INK}" stroke-width="1.9"/><rect x="89" y="93" width="20" height="3.5" rx="1.5" fill="#465C7C" stroke="${INK}" stroke-width="1.5"/><rect x="89" y="112" width="20" height="3.5" rx="1.5" fill="#465C7C" stroke="${INK}" stroke-width="1.5"/>${renderSparkle(99, 104, 4.6, '#FFF7B8', INK, 1.0)}</g>`;
    case 'prop_venice_tiramisu':
      return `<g class="chibi-prop prop-venice-tiramisu"><rect x="89" y="102" width="20" height="12" rx="3" fill="#FFF7EC" stroke="${INK}" stroke-width="1.8"/><rect x="91" y="96" width="16" height="8" rx="2" fill="#8C583C" stroke="${INK}" stroke-width="1.6"/><rect x="91" y="99" width="16" height="3" fill="#FFF5DF"/><circle cx="96" cy="95" r="2.2" fill="#F29AA6" stroke="${INK}" stroke-width="1.1"/></g>`;
    case 'prop_seoul_corndog':
      return `<g class="chibi-prop prop-seoul-corndog"><line x1="94" y1="120" x2="103" y2="96" stroke="#C89458" stroke-width="2.4" stroke-linecap="round"/><rect x="94" y="88" width="11" height="20" rx="5.5" transform="rotate(14 99.5 98)" fill="#E6A654" stroke="${INK}" stroke-width="1.9"/><path d="M 96 92 L 103 95 M 95 98 L 102 101 M 94 103 L 101 106" stroke="#FFE068" stroke-width="1.8" stroke-linecap="round"/></g>`;
    case 'prop_tuscany_focaccia':
      return `<g class="chibi-prop prop-tuscany-focaccia"><ellipse cx="99" cy="105" rx="11" ry="8" fill="#E8BE76" stroke="${INK}" stroke-width="1.9"/><circle cx="95" cy="103" r="1.4" fill="#6F9A58"/><circle cx="101" cy="101" r="1.4" fill="#E06C62"/><circle cx="103" cy="106" r="1.4" fill="#6F9A58"/><circle cx="97" cy="108" r="1.2" fill="#E06C62"/></g>`;
    case 'prop_maldives_float':
      return `<g class="chibi-prop prop-maldives-float"><ellipse cx="99" cy="105" rx="10" ry="8" fill="#FF96A4" stroke="${INK}" stroke-width="1.9"/><ellipse cx="99" cy="105" rx="4.2" ry="3.2" fill="#FFF8EE" stroke="${INK}" stroke-width="1.5"/><path d="M 91 101 L 95 104 M 104 107 L 108 110 M 106 99 L 102 103" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/></g>`;

    case 'prop_none':
    default:
      return '';
  }
}

// ---------------------------------------------------------------------------
// 5. Plush Mochi Head (3 Style Silhouettes) & 12 Selectable/Funny Faces
// ---------------------------------------------------------------------------

function renderMochiHead(skin, style = 'feminine') {
  if (style === 'masculine') {
    // Slightly squarer-tapered jaw & flatter chin plane (x: 24.5..95.5), ears cy="64"
    return `
      <g class="chibi-head-base head-masculine">
        <ellipse cx="24.5" cy="64" rx="5.3" ry="6.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
        <path d="M 22.8 63 Q 24.8 64 23.2 66" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
        <ellipse cx="95.5" cy="64" rx="5.3" ry="6.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
        <path d="M 97.2 63 Q 95.2 64 96.8 66" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
        <path d="M 60 28
          C 38 28, 25.5 43, 24.5 62
          C 24.2 74, 33 84.5, 49.5 86.2
          Q 60 87 70.5 86.2
          C 87 84.5, 95.8 74, 95.5 62
          C 94.5 43, 82 28, 60 28 Z"
          fill="${skin.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 29.5 73.5
          C 35 82.2, 46 84.8, 60 84.8
          C 74 84.8, 85 82.2, 90.5 73.5
          C 84 79.4, 73 82, 60 82
          C 47 82, 36 79.4, 29.5 73.5 Z"
          fill="${skin.shade}" opacity="0.48" />
      </g>
    `;
  }

  if (style === 'cozy') {
    // Balanced soft contour (x: 24..96)
    return `
      <g class="chibi-head-base head-cozy">
        <ellipse cx="24.5" cy="65" rx="5.1" ry="6.3" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
        <path d="M 22.8 64 Q 24.8 65 23.2 67" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
        <ellipse cx="95.5" cy="65" rx="5.1" ry="6.3" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
        <path d="M 97.2 64 Q 95.2 65 96.8 67" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
        <path d="M 60 28
          C 37.5 28, 25 43.5, 24 62.5
          C 23.4 76.5, 34.5 86.2, 60 86.8
          C 85.5 86.2, 96.6 76.5, 96 62.5
          C 95 43.5, 82.5 28, 60 28 Z"
          fill="${skin.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M 28.5 73
          C 33.5 82.2, 45 85.2, 60 85.2
          C 75 85.2, 86.5 82.2, 91.5 73
          C 85 79.4, 74 82.1, 60 82.1
          C 46 82.1, 35 79.4, 28.5 73 Z"
          fill="${skin.shade}" opacity="0.5" />
      </g>
    `;
  }

  // Feminine: plush bottom-heavy rounded mochi cheeks (x: 23..97), ears cy="65.5"
  return `
    <g class="chibi-head-base head-feminine">
      <ellipse cx="24.2" cy="65.5" rx="5.0" ry="6.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
      <path d="M 22.6 64.5 Q 24.6 65.5 23 67.5" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
      <ellipse cx="95.8" cy="65.5" rx="5.0" ry="6.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.4" />
      <path d="M 97.4 64.5 Q 95.4 65.5 97 67.5" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round" />
      <path d="M 60 28
        C 36.5 28, 24.5 44, 23 63
        C 22.2 78.5, 36 87.2, 60 87.2
        C 84 87.2, 97.8 78.5, 97 63
        C 95.5 44, 83.5 28, 60 28 Z"
        fill="${skin.fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 27.5 72.5
        C 32.5 82.2, 44.5 85.4, 60 85.4
        C 75.5 85.4, 87.5 82.2, 92.5 72.5
        C 86 79.5, 74.5 82.2, 60 82.2
        C 45.5 82.2, 34 79.5, 27.5 72.5 Z"
        fill="${skin.shade}" opacity="0.54" />
    </g>
  `;
}

function getStyleCheeks(style, extraOpacity = 0) {
  if (style === 'masculine') {
    const op = Math.min(0.68, 0.32 + extraOpacity).toFixed(2);
    return `
      <ellipse cx="34.5" cy="72.6" rx="5.6" ry="2.8" fill="#EFA07F" opacity="${op}" />
      <ellipse cx="85.5" cy="72.6" rx="5.6" ry="2.8" fill="#EFA07F" opacity="${op}" />
    `;
  }
  if (style === 'cozy') {
    const op = Math.min(0.75, 0.50 + extraOpacity).toFixed(2);
    return `
      <ellipse cx="34.5" cy="72.5" rx="6.2" ry="3.3" fill="#FF98AA" opacity="${op}" />
      <ellipse cx="85.5" cy="72.5" rx="6.2" ry="3.3" fill="#FF98AA" opacity="${op}" />
    `;
  }
  const op = Math.min(0.84, 0.64 + extraOpacity).toFixed(2);
  return `
    <ellipse cx="34.2" cy="72.5" rx="6.6" ry="3.6" fill="#FF8FA3" opacity="${op}" />
    <circle cx="31.5" cy="71.2" r="1.25" fill="#FFFDF7" opacity="0.82" />
    <ellipse cx="85.8" cy="72.5" rx="6.6" ry="3.6" fill="#FF8FA3" opacity="${op}" />
    <circle cx="88.5" cy="71.2" r="1.25" fill="#FFFDF7" opacity="0.82" />
  `;
}

function renderStyleBrows(style, hc, lift = 0) {
  const browColor = hc?.fill || INK;
  if (style === 'masculine') {
    const y = (57.8 + lift).toFixed(1);
    return `
      <g fill="none" stroke="${browColor}" stroke-width="2.7" stroke-linecap="round">
        <path d="M 37.8 ${y} L 48.6 ${(58.1 + lift).toFixed(1)}" />
        <path d="M 71.4 ${(58.1 + lift).toFixed(1)} L 82.2 ${y}" />
      </g>
    `;
  }
  if (style === 'cozy') {
    const y = (57.8 + lift).toFixed(1);
    return `
      <g fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" opacity="0.88">
        <path d="M 38.4 ${y} Q 43.4 ${(56.2 + lift).toFixed(1)} 48.2 ${y}" />
        <path d="M 71.8 ${y} Q 76.6 ${(56.2 + lift).toFixed(1)} 81.6 ${y}" />
      </g>
    `;
  }
  const y = (57.2 + lift).toFixed(1);
  return `
    <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.85">
      <path d="M 38.4 ${y} Q 43.5 ${(54.4 + lift).toFixed(1)} 48.2 ${(56.8 + lift).toFixed(1)}" />
      <path d="M 71.8 ${(56.8 + lift).toFixed(1)} Q 76.5 ${(54.4 + lift).toFixed(1)} 81.6 ${y}" />
    </g>
  `;
}

function renderStyleLashes(style) {
  if (style !== 'feminine') return '';
  return `
    <g fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round">
      <path d="M 39.6 62.6 Q 37.2 61.5 36.2 59.8" />
      <path d="M 80.4 62.6 Q 82.8 61.5 83.8 59.8" />
    </g>
  `;
}

function renderGhibliIrisEye(cx, cy, rx = 4.5, ry = 5.3, opts = {}) {
  const { sparkleMain = false, pinFill = '#FFF8E8' } = opts;
  const xL = (cx - rx * 0.72).toFixed(1);
  const xR = (cx + rx * 0.72).toFixed(1);
  const yArc = (cy + ry * 0.34).toFixed(1);
  const yBot = (cy + ry * 0.94).toFixed(1);
  const yMid = (cy + ry * 0.64).toFixed(1);
  const hiX = (cx - rx * 0.36).toFixed(1);
  const hiY = (cy - ry * 0.4).toFixed(1);
  const pinX = (cx + rx * 0.45).toFixed(1);
  const pinY = (cy + ry * 0.44).toFixed(1);

  const mainCatchlight = sparkleMain
    ? `${renderSparkle(Number(hiX), Number(hiY), 2.95, '#FFFDF8', null, 0)}`
    : `<ellipse cx="${hiX}" cy="${hiY}" rx="1.85" ry="1.65" transform="rotate(-18 ${hiX} ${hiY})" fill="#FFFDF8" />`;

  return `
    <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${INK}" />
    <path d="M ${xL} ${yArc} Q ${cx.toFixed(1)} ${yBot} ${xR} ${yArc} Q ${cx.toFixed(1)} ${yMid} ${xL} ${yArc} Z" fill="#A46F56" opacity="0.9" />
    <ellipse cx="${cx.toFixed(1)}" cy="${(cy + ry * 0.48).toFixed(1)}" rx="${(rx * 0.56).toFixed(1)}" ry="${(ry * 0.25).toFixed(1)}" fill="#A46F56" opacity="0.46" />
    ${mainCatchlight}
    <circle cx="${pinX}" cy="${pinY}" r="${sparkleMain ? '1.08' : '0.92'}" fill="${pinFill}" />
    <circle cx="${(cx + rx * 0.28).toFixed(1)}" cy="${(cy - ry * 0.56).toFixed(1)}" r="0.48" fill="#FFFDF8" opacity="0.72" />
  `;
}

function renderFace(expression = 'normal', look = null) {
  const resolved = normalizeLook(look, look && look.who ? look.who : 'you');
  const style = resolved.style || 'feminine';
  const hc = getHairColor(resolved.hairColor);
  const raw = String(expression || '').trim();
  const faceKey =
    VALID_FACE_IDS.has(raw)
      ? raw
      : raw === 'happy' || raw === 'blush' || raw === 'celebrate' || raw === 'sleepy' || raw === 'curious'
        ? raw
        : resolved.face || 'face_cozy_smile';
  const blinkStyle = 'transform-box:fill-box;transform-origin:50% 55%;';

  // --- Existing Live Reaction Aliases ---
  if (faceKey === 'celebrate') {
    return `
      <g class="face-celebrate">
        ${getStyleCheeks(style, 0.16)}
        <g class="eyes-celebrate">
          <path d="M 37.8 66.8 Q 43.5 59.5 49.2 66.8" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round" />
          <path d="M 70.8 66.8 Q 76.5 59.5 82.2 66.8" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round" />
          ${renderSparkle(49.5, 59.5, 2.8, '#FFE688', INK, 0.9)}
          ${renderSparkle(70.5, 59.5, 2.6, '#FFF3B0', INK, 0.9)}
        </g>
        <path d="M 54 71.2 Q 60 72.6 66 71.2 Q 65.4 78.2 60 78.2 Q 54.6 78.2 54 71.2 Z"
          fill="#E57A86" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <path d="M 57 75.8 Q 60 73.8 63 75.8 Q 60 77.6 57 75.8 Z" fill="#FFAEBC" />
        ${renderSparkle(98, 43, 5.6, '#FFE688', INK, 1.3)}
        ${renderSparkle(24, 46, 4.2, '#FFCFD8', INK, 1.1)}
      </g>
    `;
  }

  if (faceKey === 'sleepy') {
    return `
      <g class="face-sleepy">
        ${getStyleCheeks(style, -0.04)}
        <g class="eyes-sleepy">
          <path d="M 38.6 63.2 Q 43.5 64.5 48.4 63.2" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.32" />
          <path d="M 71.6 63.2 Q 76.5 64.5 81.4 63.2" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.32" />
          <path d="M 38.2 65.4 Q 43.5 69.2 48.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 71.2 65.4 Q 76.5 69.2 81.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
        </g>
        <ellipse cx="60" cy="73.8" rx="2.6" ry="3.1" fill="#E88B97" stroke="${INK}" stroke-width="1.8" />
        <ellipse cx="59.4" cy="72.9" rx="0.9" ry="0.7" fill="#FFCFD8" opacity="0.85" />
        <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.62">
          <path d="M 92.5 43 L 97.5 43 L 92.5 48 L 97.5 48" />
          <path d="M 99.5 35 L 103.5 35 L 99.5 39 L 103.5 39" />
        </g>
      </g>
    `;
  }

  if (faceKey === 'curious') {
    return `
      <g class="face-curious">
        ${getStyleCheeks(style, -0.04)}
        <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.5' : '1.9'}" stroke-linecap="round">
          <path d="M 38.2 58.2 Q 43.2 55.6 48.2 57.6" />
          <path d="M 72.2 57.8 Q 77.2 57.2 81.8 59.0" />
        </g>
        <g class="eye-blink" style="${blinkStyle}">
          ${renderStyleLashes(style)}
          ${renderGhibliIrisEye(43.5, 65.2, 4.8, 5.8)}
          ${renderGhibliIrisEye(76.5, 65.2, 4.8, 5.8)}
        </g>
        <ellipse cx="60" cy="73.6" rx="2.5" ry="2.8" fill="#E88B97" stroke="${INK}" stroke-width="1.8" />
        <ellipse cx="59.4" cy="72.8" rx="0.85" ry="0.65" fill="#FFCFD8" opacity="0.85" />
      </g>
    `;
  }

  if (faceKey === 'happy') {
    return `
      <g class="face-happy">
        ${getStyleCheeks(style, 0.12)}
        <g class="eyes-happy">
          <path d="M 39.2 67.6 Q 43.5 63.0 47.8 67.6" fill="none" stroke="#A46F56" stroke-width="1.7" stroke-linecap="round" opacity="0.46" />
          <path d="M 72.2 67.6 Q 76.5 63.0 80.8 67.6" fill="none" stroke="#A46F56" stroke-width="1.7" stroke-linecap="round" opacity="0.46" />
          <path d="M 38.2 67.2 Q 43.5 60.5 48.8 67.2" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
          <path d="M 71.2 67.2 Q 76.5 60.5 81.8 67.2" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="40.8" cy="63.4" r="1.15" fill="#FFFDF8" />
          <circle cx="46.2" cy="66.2" r="0.7" fill="#FFF6D2" />
          <circle cx="73.8" cy="63.4" r="1.15" fill="#FFFDF8" />
          <circle cx="79.2" cy="66.2" r="0.7" fill="#FFF6D2" />
        </g>
        <path d="M 55.2 71.4 Q 60 72.4 64.8 71.4 Q 64.4 77.2 60 77.2 Q 55.6 77.2 55.2 71.4 Z"
          fill="#E57A86" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
        <path d="M 57.5 75.2 Q 60 73.6 62.5 75.2 Q 60 76.8 57.5 75.2 Z" fill="#FFAEBC" />
        ${renderSparkle(98, 46, 5.2, '#FFF3B0', INK, 1.3)}
      </g>
    `;
  }

  if (faceKey === 'blush') {
    return `
      <g class="face-blush">
        <ellipse cx="34.2" cy="72.5" rx="7.5" ry="4.1" fill="#FF8FA3" opacity="0.82" />
        <ellipse cx="85.8" cy="72.5" rx="7.5" ry="4.1" fill="#FF8FA3" opacity="0.82" />
        <g stroke="#EC647D" stroke-width="1.35" stroke-linecap="round" opacity="0.9">
          <line x1="30.5" y1="74.2" x2="32.5" y2="71" />
          <line x1="34" y1="74.5" x2="36" y2="71.2" />
          <line x1="83.5" y1="74.5" x2="85.5" y2="71.2" />
          <line x1="87" y1="74.2" x2="89" y2="71" />
        </g>
        <g class="eye-blink" style="${blinkStyle}">
          ${renderStyleLashes(style)}
          ${renderGhibliIrisEye(43.5, 65.6, 4.7, 5.5, { sparkleMain: true, pinFill: '#FFF7F0' })}
          ${renderGhibliIrisEye(76.5, 65.6, 4.7, 5.5, { sparkleMain: true, pinFill: '#FFF7F0' })}
        </g>
        <path d="M 53.8 72.5 Q 56.9 76.4 60 72.8 Q 63.1 76.4 66.2 72.5"
          fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
        <g class="floating-heart">
          ${renderHeart(98.5, 42, 1.15, '#F68295', 1.7)}
        </g>
      </g>
    `;
  }

  // --- 12 Selectable Resting / Live-Override Faces ---
  switch (faceKey) {
    case 'face_sparkle_eyes':
      return `
        <g class="face-sparkle-eyes">
          ${getStyleCheeks(style, 0.08)}
          ${renderStyleBrows(style, hc, -0.5)}
          <g class="eye-blink" style="${blinkStyle}">
            ${renderStyleLashes(style)}
            ${renderGhibliIrisEye(43.5, 65.6, 4.9, 5.8, { sparkleMain: true, pinFill: '#FFF6C4' })}
            ${renderGhibliIrisEye(76.5, 65.6, 4.9, 5.8, { sparkleMain: true, pinFill: '#FFF6C4' })}
          </g>
          <path d="M 55.2 72.5 Q 60 76.8 64.8 72.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        </g>
      `;

    case 'face_cool_smirk':
      return `
        <g class="face-cool-smirk">
          ${getStyleCheeks(style, -0.04)}
          <!-- Asymmetric raised cocky brow -->
          <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.7' : '1.9'}" stroke-linecap="round">
            <path d="M 37.8 59.2 L 48.6 58.6" />
            <path d="M 71.4 58.2 Q 76.5 54.4 82.6 56.6" />
          </g>
          <g class="eye-blink" style="${blinkStyle}">
            ${renderStyleLashes(style)}
            <!-- Relaxed half-lidded eyes -->
            <path d="M 39.1 65.2 A 4.4 4.8 0 0 0 47.9 65.2 Z" fill="#3B261E" />
            <path d="M 37.8 64.8 L 49.2 64.8" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="42.1" cy="66.6" r="1.15" fill="#FFFDF7" />
            <path d="M 72.1 65.2 A 4.4 4.8 0 0 0 80.9 65.2 Z" fill="#3B261E" />
            <path d="M 70.8 64.8 L 82.2 64.8" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="75.1" cy="66.6" r="1.15" fill="#FFFDF7" />
          </g>
          <!-- Lopsided confident smirk -->
          <path d="M 55.2 74.2 Q 61.5 74.8 66.2 71.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;

    case 'face_cheeky_cat':
      return `
        <g class="face-cheeky-cat">
          ${getStyleCheeks(style, 0.08)}
          ${renderStyleBrows(style, hc, -0.4)}
          <g class="eye-blink" style="${blinkStyle}">
            ${renderStyleLashes(style)}
            ${renderGhibliIrisEye(43.5, 65.6, 4.5, 5.3)}
            ${renderGhibliIrisEye(76.5, 65.6, 4.5, 5.3)}
          </g>
          <!-- Cute :3 cat mouth -->
          <path d="M 53.6 72.4 Q 56.8 76.6 60 72.6 Q 63.2 76.6 66.4 72.4"
            fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;

    case 'face_derpy_blep':
      return `
        <g class="face-derpy-blep">
          ${getStyleCheeks(style, 0.05)}
          <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.5' : '1.9'}" stroke-linecap="round">
            <path d="M 38.4 56.2 Q 43.2 54.4 47.8 56.8" />
            <path d="M 72.4 58.6 Q 77.2 56.8 81.8 58.4" />
          </g>
          <!-- Wide white-sclera circle eyes with mismatched off-kilter dot pupils -->
          <circle cx="43.5" cy="65.2" r="6.2" fill="#FFFDF8" stroke="${INK}" stroke-width="2.2" />
          <circle cx="45.4" cy="63.6" r="2.1" fill="#3B261E" />
          <circle cx="44.8" cy="63" r="0.7" fill="#FFFDF7" />
          <circle cx="76.5" cy="65.8" r="5.6" fill="#FFFDF8" stroke="${INK}" stroke-width="2.2" />
          <circle cx="74.4" cy="67.4" r="2.6" fill="#3B261E" />
          <circle cx="73.7" cy="66.6" r="0.8" fill="#FFFDF7" />
          <!-- Silly pink rounded tongue blep sticking out -->
          <path d="M 55.2 72.8 Q 60 73.6 64.8 72.8" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
          <path d="M 58.8 73.2 L 58.8 77.8 C 58.8 81.4, 65.2 81.4, 65.2 77.8 L 65.2 73.2 Z"
            fill="#FF94A8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M 62 74 L 62 77.2" fill="none" stroke="#E0677F" stroke-width="1.3" stroke-linecap="round" />
        </g>
      `;

    case 'face_grumpy_pout':
      return `
        <g class="face-grumpy-pout">
          <!-- Puffed squirrel cheeks with rosy arcs -->
          <ellipse cx="33.8" cy="72.4" rx="7.6" ry="4.4" fill="#FF92A5" opacity="0.74" />
          <ellipse cx="86.2" cy="72.4" rx="7.6" ry="4.4" fill="#FF92A5" opacity="0.74" />
          <path d="M 38.2 70.6 Q 34.4 72.6 38.4 75.4 M 81.8 70.6 Q 85.6 72.6 81.6 75.4"
            fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" opacity="0.75" />
          <!-- Sharp angled V brows -->
          <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.8' : '2.2'}" stroke-linecap="round">
            <path d="M 37.5 57.6 L 49.6 62.6" />
            <path d="M 82.5 57.6 L 70.4 62.6" />
          </g>
          <g class="eyes-grumpy">
            <ellipse cx="43.5" cy="66.2" rx="4.2" ry="4.4" fill="#3B261E" />
            <circle cx="42.1" cy="64.6" r="1.4" fill="#FFFDF7" />
            <ellipse cx="76.5" cy="66.2" rx="4.2" ry="4.4" fill="#3B261E" />
            <circle cx="75.1" cy="64.6" r="1.4" fill="#FFFDF7" />
          </g>
          <!-- Inverted grumpy pout -->
          <path d="M 55.2 75.8 Q 60 71.2 64.8 75.8" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
        </g>
      `;

    case 'face_sleepy_drool':
      return `
        <g class="face-sleepy-drool">
          ${getStyleCheeks(style, 0.04)}
          <!-- Soft relaxed droopy brows -->
          <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.4' : '1.7'}" stroke-linecap="round" opacity="0.72">
            <path d="M 38.6 59.8 L 48 58.6" />
            <path d="M 72 58.6 L 81.4 59.8" />
          </g>
          <!-- Heavy closed curved lids -->
          <path d="M 37.8 65.8 Q 43.5 70.2 49.2 65.8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" />
          <path d="M 70.8 65.8 Q 76.5 70.2 82.2 65.8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" />
          <!-- Tiny drowsy open mouth + glossy sky-blue drool droplet -->
          <ellipse cx="60" cy="73.8" rx="3.1" ry="3.2" fill="#E88B97" stroke="${INK}" stroke-width="1.8" />
          <path d="M 62.6 74.6 C 64.6 77.6, 65.8 81.6, 63 83 C 60.4 81.6, 61.2 77.6, 62.6 74.6 Z"
            fill="#9BD6FF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" />
          <circle cx="62.4" cy="79.5" r="0.9" fill="#FFFDF9" />
          <!-- Floating comic zZz -->
          <g fill="none" stroke="#5B78A8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 88 50 L 93 50 L 88 55 L 93 55" />
            <path d="M 94.5 41 L 100.5 41 L 94.5 47 L 100.5 47" />
          </g>
        </g>
      `;

    case 'face_smug_gremlin':
      return `
        <g class="face-smug-gremlin">
          ${getStyleCheeks(style, 0.04)}
          <!-- Scheming angled brows -->
          <g fill="none" stroke="${style === 'masculine' ? hc.fill : INK}" stroke-width="${style === 'masculine' ? '2.6' : '2.0'}" stroke-linecap="round">
            <path d="M 37.8 56.8 Q 44.5 60.4 49.4 61.2" />
            <path d="M 82.2 56.8 Q 75.5 60.4 70.6 61.2" />
          </g>
          <!-- Half-moon hooded gremlin eyes -->
          <path d="M 38.4 64.8 A 5.2 4.8 0 0 0 48.6 64.8 Z" fill="#3B261E" stroke="${INK}" stroke-width="1.5" />
          <line x1="37.2" y1="64.6" x2="49.8" y2="64.6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <circle cx="44.8" cy="66.5" r="1.2" fill="#FFFDF7" />
          <path d="M 71.4 64.8 A 5.2 4.8 0 0 0 81.6 64.8 Z" fill="#3B261E" stroke="${INK}" stroke-width="1.5" />
          <line x1="70.2" y1="64.6" x2="82.8" y2="64.6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
          <circle cx="75.2" cy="66.5" r="1.2" fill="#FFFDF7" />
          <!-- Wide mischievous w grin + sharp white snaggletooth fang -->
          <path d="M 50.8 72.2 Q 55.4 78.2 60 73.2 Q 64.6 78.2 69.2 72.2"
            fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <polygon points="65.2,74.2 67.6,77.6 68.4,73.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
        </g>
      `;

    case 'face_starstruck':
      return `
        <g class="face-starstruck">
          ${getStyleCheeks(style, 0.14)}
          ${renderStyleBrows(style, hc, -1.6)}
          <!-- Giant golden 4-point star pupils -->
          <g class="eyes-starstruck">
            <ellipse cx="43.5" cy="65.4" rx="5.5" ry="6.2" fill="#3B261E" />
            ${renderSparkle(43.5, 65.4, 5.2, '#FFD94A', '#FFF8D2', 0.9)}
            <ellipse cx="76.5" cy="65.4" rx="5.5" ry="6.2" fill="#3B261E" />
            ${renderSparkle(76.5, 65.4, 5.2, '#FFD94A', '#FFF8D2', 0.9)}
          </g>
          <path d="M 54.4 72.4 Q 60 73.4 65.6 72.4 Q 65 78.6 60 78.6 Q 55 78.6 54.4 72.4 Z"
            fill="#E57A86" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <path d="M 57.2 76.2 Q 60 74.4 62.8 76.2 Q 60 77.8 57.2 76.2 Z" fill="#FFAEBC" />
          ${renderSparkle(30, 68, 2.8, '#FFE688', INK, 0.8)}
          ${renderSparkle(90, 68, 2.8, '#FFE688', INK, 0.8)}
        </g>
      `;

    case 'face_dramatic_shock':
      return `
        <g class="face-dramatic-shock">
          <!-- Vertical manga gloom lines across forehead -->
          <g stroke="#5D6B8E" stroke-width="1.6" stroke-linecap="round" opacity="0.62">
            <line x1="34" y1="45" x2="34" y2="55" />
            <line x1="42" y1="43" x2="42" y2="54" />
            <line x1="51" y1="42" x2="51" y2="52" />
            <line x1="69" y1="42" x2="69" y2="52" />
            <line x1="78" y1="43" x2="78" y2="54" />
            <line x1="86" y1="45" x2="86" y2="55" />
          </g>
          <!-- Hollow ring O_O eyes with tiny pinprick pupils -->
          <circle cx="43.5" cy="65.2" r="5.9" fill="#FFFDF8" stroke="${INK}" stroke-width="2.3" />
          <circle cx="43.5" cy="65.2" r="1.4" fill="${INK}" />
          <circle cx="76.5" cy="65.2" r="5.9" fill="#FFFDF8" stroke="${INK}" stroke-width="2.3" />
          <circle cx="76.5" cy="65.2" r="1.4" fill="${INK}" />
          <!-- Tall gasped O mouth -->
          <ellipse cx="60" cy="75.8" rx="4.2" ry="6.2" fill="#E47A86" stroke="${INK}" stroke-width="2.1" />
          <ellipse cx="60" cy="78.8" rx="2.6" ry="2.2" fill="#FFAEBC" />
        </g>
      `;

    case 'face_shy_swirl':
      return `
        <g class="face-shy-swirl">
          <!-- Continuous pink blush band + diagonal /// ticks -->
          <rect x="27.5" y="68.5" width="65" height="7.6" rx="3.8" fill="#FF98AC" opacity="0.58" />
          <g stroke="#EC647D" stroke-width="1.4" stroke-linecap="round" opacity="0.9">
            <line x1="30.5" y1="74.6" x2="32.8" y2="70.2" />
            <line x1="34.5" y1="74.6" x2="36.8" y2="70.2" />
            <line x1="83.2" y1="74.6" x2="85.5" y2="70.2" />
            <line x1="87.2" y1="74.6" x2="89.5" y2="70.2" />
          </g>
          <!-- Dizzy spiral swirl eyes -->
          <path d="M 43.5 64.5 A 1.3 1.3 0 1 1 42.3 65.8 A 2.6 2.6 0 1 1 45.6 64.4 A 4.0 4.0 0 1 1 41.2 66.8"
            fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
          <path d="M 76.5 64.5 A 1.3 1.3 0 1 1 75.3 65.8 A 2.6 2.6 0 1 1 78.6 64.4 A 4.0 4.0 0 1 1 74.2 66.8"
            fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
          <!-- Wobbly flustered squiggle mouth -->
          <path d="M 53.5 74.6 Q 55.6 72.2 57.8 74.6 T 62.2 74.6 T 66.5 74.6"
            fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;

    case 'face_cool_shades':
      return `
        <g class="face-cool-shades">
          ${getStyleCheeks(style, -0.02)}
          <!-- Peeking winking brow/eye hint over tilted shades -->
          <path d="M 73.2 57.6 Q 77.6 55.6 81.8 57.8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" />
          <circle cx="77.2" cy="60.8" r="1.4" fill="${INK}" opacity="0.7" />
          <!-- Retro espresso rounded-square sunglasses tilted jauntily -->
          <g transform="rotate(-4.5 60 65)">
            <line x1="25" y1="63.5" x2="34" y2="63.5" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
            <line x1="86" y1="63.5" x2="95" y2="63.5" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" />
            <rect x="33" y="59" width="23" height="12.5" rx="4.2" fill="#3B2B25" stroke="${INK}" stroke-width="2.3" />
            <rect x="64" y="59" width="23" height="12.5" rx="4.2" fill="#3B2B25" stroke="${INK}" stroke-width="2.3" />
            <path d="M 56 62.5 Q 60 60.8 64 62.5" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" />
            <!-- Diagonal gloss shine slashes -->
            <path d="M 38 69 L 44.5 61 M 44 69 L 47.5 64.5" stroke="#FFFDF8" stroke-width="2.1" stroke-linecap="round" opacity="0.82" />
            <path d="M 69 69 L 75.5 61 M 75 69 L 78.5 64.5" stroke="#FFFDF8" stroke-width="2.1" stroke-linecap="round" opacity="0.82" />
          </g>
          <!-- Confident grin -->
          <path d="M 54 74.6 Q 60.8 77.6 67 72.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;

    case 'face_kissy_blush':
      return `
        <g class="face-kissy-blush">
          ${getStyleCheeks(style, 0.25)}
          <path d="M 38 64 Q 43.5 59 49 64 M 71 64 Q 76.5 59 82 64" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 58 72.5 Q 61.5 74 58.5 76 Q 61.5 77.5 58 79" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <path d="M 85 56 C 82 53.5 79.5 51.5 79.5 49.2 C 79.5 47.6 80.8 46.6 82.2 46.6 C 83.2 46.6 84 47.2 84.5 48 C 85 47.2 85.8 46.6 86.8 46.6 C 88.2 46.6 89.5 47.6 89.5 49.2 C 89.5 51.5 87 53.5 84.5 56 Z" fill="#F2859B" stroke="${INK}" stroke-width="1.4"/>
        </g>
      `;

    case 'face_heart_eyes':
      return `
        <g class="face-heart-eyes">
          ${getStyleCheeks(style, 0.22)}
          <path d="${heartPath(43.5, 65, 1.05)}" fill="#EC6F88" stroke="${INK}" stroke-width="1.8"/>
          <path d="${heartPath(76.5, 65, 1.05)}" fill="#EC6F88" stroke="${INK}" stroke-width="1.8"/>
          <path d="M 55 73 Q 60 79 65 73" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      `;

    case 'face_tiny_uwu':
      return `
        <g class="face-tiny-uwu">
          ${getStyleCheeks(style, 0.18)}
          <path d="M 38 66 Q 43.5 70 49 66 M 71 66 Q 76.5 70 82 66" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 55 73 Q 57.5 76.5 60 73 Q 62.5 76.5 65 73" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        </g>
      `;

    case 'face_sun_grin':
      return `
        <g class="face-sun-grin">
          ${getStyleCheeks(style, 0.16)}
          <rect x="33" y="59" width="22" height="12" rx="5" fill="#46B8C8" stroke="${INK}" stroke-width="2"/>
          <rect x="65" y="59" width="22" height="12" rx="5" fill="#46B8C8" stroke="${INK}" stroke-width="2"/>
          <line x1="55" y1="64" x2="65" y2="64" stroke="${INK}" stroke-width="2.2"/>
          <path d="M 52 73 Q 60 80 68 73" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        </g>
      `;

    case 'face_freckle_grin':
      return `
        <g class="face-freckle-grin">
          ${getStyleCheeks(style, 0.22)}
          <circle cx="38" cy="70" r="1.2" fill="#B87A56"/>
          <circle cx="42" cy="72" r="1.1" fill="#B87A56"/>
          <circle cx="45" cy="69.5" r="1.1" fill="#B87A56"/>
          <circle cx="75" cy="69.5" r="1.1" fill="#B87A56"/>
          <circle cx="78" cy="72" r="1.1" fill="#B87A56"/>
          <circle cx="82" cy="70" r="1.2" fill="#B87A56"/>
          <g class="eye-blink" style="${blinkStyle}">
            ${renderStyleLashes(style)}
            ${renderGhibliIrisEye(43.5, 64.5, 4.4, 5.2)}
            ${renderGhibliIrisEye(76.5, 64.5, 4.4, 5.2)}
          </g>
          <path d="M 52 72.5 Q 60 81.5 68 72.5 Z" fill="#F294A0" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M 54 73.2 L 66 73.2" stroke="#FFFDF8" stroke-width="1.9" stroke-linecap="round"/>
        </g>
      `;

    case 'face_cozy_smile':
    default:
      return `
        <g class="face-cozy-smile">
          ${getStyleCheeks(style, 0)}
          ${renderStyleBrows(style, hc, 0)}
          <g class="eye-blink" style="${blinkStyle}">
            ${renderStyleLashes(style)}
            ${renderGhibliIrisEye(43.5, 65.5, 4.5, 5.3)}
            ${renderGhibliIrisEye(76.5, 65.5, 4.5, 5.3)}
          </g>
          <path d="M 55.8 72.5 Q 60 76.2 64.2 72.5"
            fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
        </g>
      `;
  }
}

export function renderAvatarFaceInner(look, expression = 'normal') {
  const resolved = normalizeLook(look, look && look.who ? look.who : 'you');
  return renderFace(expression, resolved);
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

    case 'hat_corduroy_cap':
      return `
        <g class="chibi-hat hat-corduroy-cap">
          <!-- Tiny button pip at top of 6-panel corduroy crown -->
          <ellipse cx="60" cy="17.5" rx="3.8" ry="2.4" fill="#A06B43" stroke="${INK}" stroke-width="1.8" />
          <!-- Warm caramel-oak 6-panel dad cap crown -->
          <path d="M 25 41
            C 25 22, 40 16, 60 16
            C 80 16, 95 22, 95 41 Z"
            fill="#C78A56" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Subtle corduroy vertical panel seams & ribbed grain -->
          <path d="M 42 19 C 38 26, 37 33, 37 40 M 60 16.5 L 60 39 M 78 19 C 82 26, 83 33, 83 40"
            fill="none" stroke="#9D6538" stroke-width="1.6" stroke-linecap="round" opacity="0.72" />
          <path d="M 32 32 C 33 27, 37 23, 42 21" fill="none" stroke="#E5B282" stroke-width="2.4" stroke-linecap="round" opacity="0.65" />
          <!-- Tiny embroidered espresso coffee-bean emblem on front panel -->
          <g transform="rotate(-18 60 29)">
            <ellipse cx="60" cy="29" rx="4.4" ry="5.6" fill="#5A3A29" stroke="${INK}" stroke-width="1.4" />
            <path d="M 60 24.4 Q 58 29 60.4 33.4" fill="none" stroke="#F4E2C6" stroke-width="1.3" stroke-linecap="round" />
          </g>
          <!-- Curved corduroy brim / visor -->
          <path d="M 22 41
            C 28 34, 92 34, 98 41
            C 98 46.5, 81 48.5, 60 48.5
            C 39 48.5, 22 46.5, 22 41 Z"
            fill="#B07443" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 28 43.2 Q 60 46.2 92 43.2" fill="none" stroke="#E5B282" stroke-width="1.5" stroke-dasharray="3.5 2.5" stroke-linecap="round" opacity="0.78" />
        </g>
      `;

    case 'hat_straw_boater':
      return `<g class="chibi-hat hat-straw-boater"><ellipse cx="60" cy="37" rx="44" ry="10" fill="#F2CC74" stroke="${INK}" stroke-width="2.4"/><rect x="32" y="18" width="56" height="20" rx="8" fill="#F8DA8B" stroke="${INK}" stroke-width="2.4"/><rect x="32" y="29" width="56" height="6" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/></g>`;
    case 'hat_bunny_hood':
      return `<g class="chibi-hat hat-bunny-hood"><ellipse cx="32" cy="20" rx="8.5" ry="15" transform="rotate(-18 32 20)" fill="#FFF9F0" stroke="${INK}" stroke-width="2.4"/><ellipse cx="88" cy="20" rx="8.5" ry="15" transform="rotate(18 88 20)" fill="#FFF9F0" stroke="${INK}" stroke-width="2.4"/><ellipse cx="32" cy="21" rx="4.2" ry="9.5" transform="rotate(-18 32 21)" fill="#F9B8C8"/><ellipse cx="88" cy="21" rx="4.2" ry="9.5" transform="rotate(18 88 21)" fill="#F9B8C8"/><path d="M 24 41 C 24 22, 42 15, 60 15 C 78 15, 96 22, 96 41 Z" fill="#FFF9F0" stroke="${INK}" stroke-width="2.4"/></g>`;
    case 'hat_bucket_sage':
      return `<g class="chibi-hat hat-bucket-sage"><path d="M 20 42 C 26 32, 94 32, 100 42 C 94 48, 26 48, 20 42 Z" fill="#8FB88A" stroke="${INK}" stroke-width="2.4"/><path d="M 30 39 L 36 18 Q 60 13 84 18 L 90 39 Z" fill="#A6CB9E" stroke="${INK}" stroke-width="2.4"/></g>`;
    case 'hat_heart_headband':
      return `<g class="chibi-hat hat-heart-headband"><path d="M 24 38 Q 60 22 96 38" fill="none" stroke="#E87A88" stroke-width="5" stroke-linecap="round"/><path d="${heartPath(44, 21, 0.9)}" fill="#F48A9E" stroke="${INK}" stroke-width="1.6"/><path d="${heartPath(76, 21, 0.9)}" fill="#F48A9E" stroke="${INK}" stroke-width="1.6"/></g>`;
    case 'hat_sailor_cap':
      return `<g class="chibi-hat hat-sailor-cap"><path d="M 28 38 C 26 20, 42 14, 60 14 C 78 14, 94 20, 92 38 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.4"/><rect x="27" y="34" width="66" height="8" rx="4" fill="#6DAAD6" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="24" r="3.5" fill="#FFE680" stroke="${INK}" stroke-width="1.4"/></g>`;
    case 'hat_toast_clip':
      return `<g class="chibi-hat hat-toast-clip" transform="translate(80, 26) rotate(16)"><rect x="-12" y="-9" width="24" height="18" rx="5" fill="#E6A868" stroke="${INK}" stroke-width="2"/><rect x="-8" y="-6" width="16" height="12" rx="3" fill="#FFF3D4"/><rect x="-3" y="-3" width="6" height="5" rx="1" fill="#FFE27A" stroke="${INK}" stroke-width="1.2"/></g>`;
    case 'hat_paris_beret':
      return `<g class="chibi-hat hat-paris-beret"><ellipse cx="60" cy="26" rx="35" ry="15" transform="rotate(-7 60 26)" fill="#E67A90" stroke="${INK}" stroke-width="2.5"/><path d="M 32 37 Q 60 44 88 34" fill="none" stroke="#BA5268" stroke-width="3.2" stroke-linecap="round"/><rect x="57" y="7" width="6" height="7" rx="2.5" fill="#BA5268" stroke="${INK}" stroke-width="1.8"/></g>`;
    case 'hat_beach_sunhat':
      return `<g class="chibi-hat hat-beach-sunhat"><ellipse cx="60" cy="39" rx="48" ry="11" fill="#F8DC8E" stroke="${INK}" stroke-width="2.4"/><path d="M 30 35 C 30 16, 44 12, 60 12 C 76 12, 90 16, 90 35 Z" fill="#FFE8A8" stroke="${INK}" stroke-width="2.4"/><rect x="30" y="29" width="60" height="6" fill="#7AD4E6" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'hat_kyoto_kitsune':
      return `<g class="chibi-hat hat-kyoto-kitsune" transform="translate(80, 28) rotate(14)"><path d="M -14 10 L -16 -10 L -5 0 L 5 0 L 16 -10 L 14 10 Q 0 18 -14 10 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/><path d="M -12 -6 L -7 0 M 12 -6 L 7 0" stroke="#EB6C6C" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="6" r="2.2" fill="#EB6C6C"/></g>`;
    case 'hat_alps_earmuffs':
      return `<g class="chibi-hat hat-alps-earmuffs"><path d="M 21 56 C 20 18, 100 18, 99 56" fill="none" stroke="#7BA6D6" stroke-width="5.5" stroke-linecap="round"/><circle cx="21" cy="58" r="12" fill="#FFFDF7" stroke="${INK}" stroke-width="2.4"/><circle cx="99" cy="58" r="12" fill="#FFFDF7" stroke="${INK}" stroke-width="2.4"/></g>`;
    case 'hat_laurel_wreath':
      return `<g class="chibi-hat hat-laurel-wreath"><path d="M 26 42 Q 60 22 94 42" fill="none" stroke="#B68B2E" stroke-width="4" stroke-linecap="round"/><ellipse cx="34" cy="34" rx="5.5" ry="2.8" transform="rotate(-38 34 34)" fill="#F2CA52" stroke="${INK}" stroke-width="1.5"/><ellipse cx="45" cy="27" rx="5.5" ry="2.8" transform="rotate(-24 45 27)" fill="#FFE076" stroke="${INK}" stroke-width="1.5"/><ellipse cx="60" cy="24" rx="5.8" ry="2.8" fill="#F2CA52" stroke="${INK}" stroke-width="1.5"/><ellipse cx="75" cy="27" rx="5.5" ry="2.8" transform="rotate(24 75 27)" fill="#FFE076" stroke="${INK}" stroke-width="1.5"/><ellipse cx="86" cy="34" rx="5.5" ry="2.8" transform="rotate(38 86 34)" fill="#F2CA52" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'hat_aurora_fur_hood':
      return `<g class="chibi-hat hat-aurora-fur-hood"><path d="M 22 44 C 21 18, 40 12, 60 12 C 80 12, 99 18, 98 44 Z" fill="#466580" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M 20 42 C 20 34, 29 31, 37 34 C 45 30, 54 31, 60 34 C 66 31, 75 30, 83 34 C 91 31, 100 34, 100 42 C 100 48, 84 44, 60 44 C 36 44, 20 48, 20 42 Z" fill="#F5FBFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="60" cy="22" r="2.6" fill="#8CE8D0" stroke="${INK}" stroke-width="1.2"/></g>`;
    case 'hat_venice_boater':
      return `<g class="chibi-hat hat-venice-boater"><ellipse cx="60" cy="39" rx="45" ry="9.5" fill="#F4DC9A" stroke="${INK}" stroke-width="2.3"/><rect x="33" y="20" width="54" height="19" rx="6" fill="#FAE6AE" stroke="${INK}" stroke-width="2.3"/><rect x="33" y="31" width="54" height="6" fill="#E46C6C" stroke="${INK}" stroke-width="1.5"/></g>`;
    case 'hat_seoul_bear_beanie':
      return `<g class="chibi-hat hat-seoul-bear-beanie"><circle cx="34" cy="20" r="8.5" fill="#C99870" stroke="${INK}" stroke-width="2.2"/><circle cx="86" cy="20" r="8.5" fill="#C99870" stroke="${INK}" stroke-width="2.2"/><path d="M 24 44 C 24 21, 40 16, 60 16 C 80 16, 96 21, 96 44 Z" fill="#C99870" stroke="${INK}" stroke-width="2.4"/><rect x="23" y="35" width="74" height="10" rx="5" fill="#DFB288" stroke="${INK}" stroke-width="2"/></g>`;
    case 'hat_tuscany_sunhat':
      return `<g class="chibi-hat hat-tuscany-sunhat"><ellipse cx="60" cy="40" rx="50" ry="11" fill="#F6DC8C" stroke="${INK}" stroke-width="2.4"/><path d="M 32 36 C 32 18, 45 14, 60 14 C 75 14, 88 18, 88 36 Z" fill="#FCE8A4" stroke="${INK}" stroke-width="2.3"/><rect x="32" y="30" width="56" height="5.5" fill="#E8A44E" stroke="${INK}" stroke-width="1.4"/><circle cx="82" cy="33" r="6" fill="#FFD648" stroke="${INK}" stroke-width="1.4"/><circle cx="82" cy="33" r="2.6" fill="#7D4C2D"/></g>`;
    case 'hat_maldives_plumeria':
      return `<g class="chibi-hat hat-maldives-plumeria" transform="translate(82, 29) rotate(12)"><circle cx="0" cy="-6" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><circle cx="6" cy="-1.5" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><circle cx="3.8" cy="5.5" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><circle cx="-3.8" cy="5.5" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><circle cx="-6" cy="-1.5" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/><circle cx="0" cy="0" r="3.4" fill="#FFD84A"/></g>`;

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
  if (VALID_FACE_IDS.has(expr)) return expr;
  if (
    expr === 'happy' ||
    expr === 'blush' ||
    expr === 'celebrate' ||
    expr === 'sleepy' ||
    expr === 'curious' ||
    expr === 'normal' ||
    expr === 'idle'
  ) {
    return expr === 'idle' ? 'normal' : expr;
  }
  return 'normal';
}

function clampNum(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function mixHexAv(hexA, hexB, t) {
  const parse = (h) => {
    const clean = String(h || '#FFFFFF').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 243, 220];
  };
  const a = parse(hexA);
  const b = parse(hexB);
  const k = clampNum(t, 0, 1);
  const ch = (i) => Math.round(a[i] + (b[i] - a[i]) * k).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

const AVATAR_BLANKET_SWATCHES = {
  cream: '#FFF3DC',
  rose: '#F9B4C6',
  blush: '#F6B8C8',
  sage: '#B5DBAA',
  butter: '#FCE082',
  lavender: '#D4C2F7',
  sky: '#A8D4F4',
  peach: '#FFC3A6',
};

function resolveBlanketPalette(blanketColor, who = 'you') {
  const raw = String(blanketColor || '').trim();
  const key = raw.toLowerCase();
  const main = AVATAR_BLANKET_SWATCHES[key]
    ? AVATAR_BLANKET_SWATCHES[key]
    : /^#[0-9a-fA-F]{3,6}$/.test(raw)
      ? raw
      : who === 'her'
        ? AVATAR_BLANKET_SWATCHES.rose
        : AVATAR_BLANKET_SWATCHES.cream;
  return {
    main,
    hi: mixHexAv(main, '#FFFDF9', 0.48),
    shade: mixHexAv(main, '#5C3D2E', 0.2),
    stitch: mixHexAv(main, '#3B2820', 0.34),
  };
}

function normalizeCarriedDrink(carriedDrink) {
  if (!carriedDrink) return null;
  if (typeof carriedDrink === 'string') {
    const kind = carriedDrink.trim();
    return kind ? { kind, label: kind } : null;
  }
  if (typeof carriedDrink === 'object') {
    const kind = String(carriedDrink.kind || carriedDrink.id || '').trim();
    const label = String(carriedDrink.label || kind || 'Cozy Mug').trim();
    if (!kind && !carriedDrink.label) return null;
    return { kind: kind || 'honey_latte', label };
  }
  return null;
}

function renderCarriedDrinkProp(drinkInfo, cx = 97, cy = 104) {
  if (!drinkInfo) return '';
  const k = String(drinkInfo.kind || '').toLowerCase();
  const pal =
    k === 'matcha_cloud' || k.includes('matcha')
      ? { cup: '#F6FBF2', band: '#A8D896', drink: '#86C270', art: '#FFFDF7' }
      : k === 'rose_cocoa' || k.includes('rose') || k.includes('cocoa')
        ? { cup: '#FFEBEF', band: '#F4A2B8', drink: '#C96E84', art: '#FFFDF7' }
        : k === 'peach_tea' || k.includes('peach') || k.includes('tea')
          ? { cup: '#FFF1E6', band: '#F7B086', drink: '#E8925C', art: '#FFF8EC' }
          : { cup: '#FFF5E2', band: '#F4C96B', drink: '#DC9B4E', art: '#FFFDF7' };
  const labelAttr = escapeXml(drinkInfo.label || drinkInfo.kind || 'Cozy Drink');
  return `
    <g class="chibi-carried-drink" data-drink-kind="${escapeXml(drinkInfo.kind)}" data-drink-label="${labelAttr}">
      <!-- Curling warm steam puff (inner path has zero inline transform) -->
      <path class="steam-wisp" d="M ${(cx - 2.2).toFixed(1)} ${(cy - 10.5).toFixed(1)} C ${(cx - 5.4).toFixed(1)} ${(cy - 15.2).toFixed(1)}, ${(cx + 2.4).toFixed(1)} ${(cy - 18.4).toFixed(1)}, ${(cx - 0.8).toFixed(1)} ${(cy - 23.0).toFixed(1)}"
        fill="none" stroke="#FFFDF7" stroke-width="2.1" stroke-linecap="round" opacity="0.88" />
      <path class="steam-wisp" d="M ${(cx + 3.0).toFixed(1)} ${(cy - 9.8).toFixed(1)} C ${(cx + 5.8).toFixed(1)} ${(cy - 13.6).toFixed(1)}, ${(cx + 1.0).toFixed(1)} ${(cy - 16.5).toFixed(1)}, ${(cx + 3.6).toFixed(1)} ${(cy - 20.2).toFixed(1)}"
        fill="none" stroke="#FFF9EE" stroke-width="1.6" stroke-linecap="round" opacity="0.72" />
      <!-- Ceramic mug ear handle & body -->
      <path d="M ${(cx + 6.5).toFixed(1)} ${(cy - 4.2).toFixed(1)} C ${(cx + 11.4).toFixed(1)} ${(cy - 4.2).toFixed(1)}, ${(cx + 11.4).toFixed(1)} ${(cy + 3.6).toFixed(1)}, ${(cx + 6.2).toFixed(1)} ${(cy + 3.6).toFixed(1)}"
        fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
      <path d="M ${(cx - 7.0).toFixed(1)} ${(cy - 6.5).toFixed(1)} L ${(cx + 7.0).toFixed(1)} ${(cy - 6.5).toFixed(1)} L ${(cx + 6.0).toFixed(1)} ${(cy + 5.4).toFixed(1)} C ${(cx + 5.6).toFixed(1)} ${(cy + 8.0).toFixed(1)}, ${(cx - 5.6).toFixed(1)} ${(cy + 8.0).toFixed(1)}, ${(cx - 6.0).toFixed(1)} ${(cy + 5.4).toFixed(1)} Z"
        fill="${pal.cup}" stroke="${INK}" stroke-width="2.0" stroke-linejoin="round" />
      <!-- Cozy pastel ceramic glaze band -->
      <rect x="${(cx - 6.3).toFixed(1)}" y="${(cy - 1.4).toFixed(1)}" width="12.6" height="4.2" rx="1.2" fill="${pal.band}" stroke="${INK}" stroke-width="1.2" />
      <!-- Steaming drink rim & tiny foam dot -->
      <ellipse cx="${cx.toFixed(1)}" cy="${(cy - 6.5).toFixed(1)}" rx="6.8" ry="2.5" fill="${pal.drink}" stroke="${INK}" stroke-width="1.7" />
      <ellipse cx="${(cx - 0.6).toFixed(1)}" cy="${(cy - 6.6).toFixed(1)}" rx="2.4" ry="0.95" fill="${pal.art}" opacity="0.9" />
    </g>
  `;
}

function renderRimLightOverlay(localLightDirX, rimColor, rimOpacity, poseMode = 'default') {
  const op = clampNum(Number.isFinite(Number(rimOpacity)) ? Number(rimOpacity) : 0, 0, 0.85);
  if (!(op > 0)) return '';
  const col = rimColor && String(rimColor).trim() ? escapeXml(String(rimColor).trim()) : '#FFE8B0';
  let paths = '';
  if (poseMode === 'sleep_tucked') {
    paths = `
      <path d="M 18 64 Q 36 44 62 56 M 54 78 Q 80 72 104 84" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" opacity="0.46" />
      <path d="M 18 64 Q 36 44 62 56 M 54 78 Q 80 72 104 84" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" opacity="0.94" />
    `;
  } else if (poseMode === 'watch_tv') {
    const d = localLightDirX < -0.08
      ? 'M 64 33 C 81 34, 88 47, 87 63 M 81 79 C 86 84, 88 94, 86 106'
      : 'M 56 33 C 39 34, 32 47, 33 63 M 39 79 C 34 84, 32 94, 34 106';
    paths = `
      <path d="${d}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" opacity="0.44" />
      <path d="${d}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" opacity="0.92" />
    `;
  } else if (localLightDirX > 0.08) {
    // Light source on -x (casting shadow toward +x): crisp rim crescent along left crown, cheek & shoulder
    const d = 'M 55 24 C 34 25, 22.5 41, 23.2 61 C 23.8 72, 29.5 80.5, 37 84.5 M 38.5 87.5 C 30.5 92, 26.8 100, 28.5 108.5';
    paths = `
      <path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" opacity="0.44" />
      <path d="${d}" fill="none" stroke="${col}" stroke-width="1.75" stroke-linecap="round" opacity="0.94" />
    `;
  } else if (localLightDirX < -0.08) {
    // Light source on +x (casting shadow toward -x): crisp rim crescent along right crown, cheek & shoulder
    const d = 'M 65 24 C 86 25, 97.5 41, 96.8 61 C 96.2 72, 90.5 80.5, 83 84.5 M 81.5 87.5 C 89.5 92, 93.2 100, 91.5 108.5';
    paths = `
      <path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" opacity="0.44" />
      <path d="${d}" fill="none" stroke="${col}" stroke-width="1.75" stroke-linecap="round" opacity="0.94" />
    `;
  } else {
    // Overhead / centered rim crescent
    const d = 'M 33 39 C 42 23.5, 78 23.5, 87 39';
    paths = `
      <path d="${d}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" opacity="0.44" />
      <path d="${d}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" opacity="0.94" />
    `;
  }
  return `<g class="chibi-rim-light" data-rim-color="${col}" opacity="${op.toFixed(2)}" pointer-events="none">${paths}</g>`;
}

function renderSpaHeadband(who = 'you') {
  const isHer = who === 'her';
  const bandFill = isHer ? '#FFD6E4' : '#D2F0F7';
  const bandHi = '#FFFDF9';
  const bowFill = isHer ? '#FF9EB5' : '#8AD2E6';
  const earInner = isHer ? '#FFB3C6' : '#A6E1F0';
  return `
    <g class="chibi-spa-headband">
      <!-- Plush spa bunny/cloud ears -->
      <ellipse cx="38" cy="21" rx="6.2" ry="11.5" transform="rotate(-18 38 21)" fill="${bandFill}" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="38" cy="21.5" rx="3.0" ry="7.0" transform="rotate(-18 38 21.5)" fill="${earInner}" />
      <ellipse cx="82" cy="21" rx="6.2" ry="11.5" transform="rotate(18 82 21)" fill="${bandFill}" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="82" cy="21.5" rx="3.0" ry="7.0" transform="rotate(18 82 21.5)" fill="${earInner}" />
      <!-- Fluffy scalloped terry-cloth spa band hugging hairline -->
      <path d="M 22.5 44 C 21 35, 31 28, 43 29 C 50 25.5, 70 25.5, 77 29 C 89 28, 99 35, 97.5 44 C 95 49, 82 43.5, 60 43.5 C 38 43.5, 25 49, 22.5 44 Z"
        fill="${bandFill}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" />
      <path d="M 30 37 Q 60 31 90 37" fill="none" stroke="${bandHi}" stroke-width="2.2" stroke-linecap="round" opacity="0.75" />
      <!-- Puffy center spa bow -->
      <path d="M 60 30 C 52 23, 44 27, 47 34 C 50 38, 56 35, 60 32 Z" fill="${bowFill}" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
      <path d="M 60 30 C 68 23, 76 27, 73 34 C 70 38, 64 35, 60 32 Z" fill="${bowFill}" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
      <circle cx="60" cy="31.2" r="3.6" fill="${bandHi}" stroke="${INK}" stroke-width="1.8" />
    </g>
  `;
}

function renderVanityBrushMouthFoam() {
  return `
    <g class="chibi-tooth-foam" pointer-events="none">
      <circle cx="56.2" cy="74.2" r="3.1" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2" />
      <circle cx="61.0" cy="75.0" r="3.6" fill="#E6FCF7" stroke="${INK}" stroke-width="1.2" />
      <circle cx="65.6" cy="73.8" r="2.8" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2" />
      <circle cx="68.8" cy="70.8" r="1.9" fill="#D5F8EF" stroke="${INK}" stroke-width="1.0" />
      <circle cx="60.2" cy="73.8" r="1.0" fill="#FFFFFF" />
    </g>
  `;
}

function renderVanityBrushArm(skin, sl, who = 'you') {
  const brushCol = who === 'her' ? '#FF9EB5' : '#6FD4C8';
  return `
    <g class="chibi-vanity-brush-arm">
      <g class="chibi-brush-motion">
        <!-- Raised brushing sleeve & paw -->
        <path d="M 79 90 C 90 88, 95 81, 89 75 C 85 71, 79 75, 77 82 L 76 96 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
        <ellipse cx="83.5" cy="77.2" rx="5.2" ry="4.8" fill="${skin.fill}" stroke="${INK}" stroke-width="2.2" />
        <!-- Cute pastel toothbrush & bristles reaching mouth -->
        <line x1="88.5" y1="78.5" x2="63.5" y2="73.6" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" />
        <line x1="88.5" y1="78.5" x2="63.5" y2="73.6" stroke="${brushCol}" stroke-width="2.5" stroke-linecap="round" />
        <rect x="61.5" y="69.8" width="6.8" height="3.6" rx="1.4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3" />
      </g>
    </g>
  `;
}

function renderVanityMaskOverlay() {
  const cucumber = (cx, cy) => `
    <g class="chibi-cucumber-slice">
      <circle cx="${cx}" cy="${cy}" r="7.5" fill="#4E9E54" stroke="${INK}" stroke-width="1.9" />
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="#CCF2B8" stroke="#78BE72" stroke-width="0.9" />
      <circle cx="${cx}" cy="${cy}" r="2.9" fill="#E8FCD8" />
      <ellipse cx="${cx}" cy="${(cy - 2.2).toFixed(1)}" rx="0.8" ry="1.3" fill="#7AC074" />
      <ellipse cx="${cx}" cy="${(cy + 2.2).toFixed(1)}" rx="0.8" ry="1.3" fill="#7AC074" />
      <ellipse cx="${(cx - 2.2).toFixed(1)}" cy="${cy}" rx="1.3" ry="0.8" fill="#7AC074" />
      <ellipse cx="${(cx + 2.2).toFixed(1)}" cy="${cy}" rx="1.3" ry="0.8" fill="#7AC074" />
      <circle cx="${(cx - 2.3).toFixed(1)}" cy="${(cy - 2.4).toFixed(1)}" r="1.0" fill="#FFFFFF" opacity="0.88" />
    </g>
  `;
  return `
    <g class="chibi-vanity-mask">
      <!-- Soothing pastel botanical sheet mask fitted inside mochi cheeks -->
      <path d="M 60 44 C 41 44, 29.5 53, 29.5 65.5 C 29.5 77.5, 41.5 84, 60 84 C 78.5 84, 90.5 77.5, 90.5 65.5 C 90.5 53, 79 44, 60 44 Z"
        fill="#EFFBF5" stroke="#8AC7B0" stroke-width="1.8" stroke-linejoin="round" />
      <!-- Tiny sheet-mask fit slits & dewy sheen -->
      <line x1="60" y1="80.5" x2="60" y2="83.6" stroke="#8AC7B0" stroke-width="1.3" stroke-linecap="round" />
      <line x1="30.2" y1="66" x2="33.2" y2="66" stroke="#8AC7B0" stroke-width="1.3" stroke-linecap="round" />
      <line x1="86.8" y1="66" x2="89.8" y2="66" stroke="#8AC7B0" stroke-width="1.3" stroke-linecap="round" />
      <path d="M 42 49 Q 51 46.5 58 48" fill="none" stroke="#FFFFFF" stroke-width="2.0" stroke-linecap="round" opacity="0.85" />
      <!-- Cute sheet-mask mouth cutout & serene spa smile -->
      <ellipse cx="60" cy="74.2" rx="6.4" ry="3.6" fill="#FFE6D4" stroke="#8AC7B0" stroke-width="1.3" />
      <path d="M 56.6 73.6 Q 60 76.4 63.4 73.6" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" />
      <!-- Two crisp green cucumber eye rounds -->
      ${cucumber(43.5, 65.2)}
      ${cucumber(76.5, 65.2)}
      ${renderSparkle(95, 52, 3.8, '#FFF3B0', INK, 1.0)}
    </g>
  `;
}

function renderSofaBlanketWrap(blanketPal, skin) {
  return `
    <g class="chibi-sofa-blanket" data-blanket-fill="${escapeXml(blanketPal.main)}">
      <!-- Cozy knit throw draped around seated shoulders & lap -->
      <path d="M 37 84.5 C 25.5 89, 23 103, 26.5 118 C 34 125.5, 86 125.5, 93.5 118 C 97 103, 94.5 89, 83 84.5 Q 60 92.5 37 84.5 Z"
        fill="${blanketPal.main}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
      <!-- Soft folded collar roll -->
      <path d="M 35.5 86 C 35 94, 48 97.5, 60 97.5 C 72 97.5, 85 94, 84.5 86 Q 60 92.5 35.5 86 Z"
        fill="${blanketPal.hi}" stroke="${INK}" stroke-width="2.0" stroke-linejoin="round" />
      <!-- Cable-knit rib stitches & warm fold shading -->
      <path d="M 39 102 L 37 119 M 49 103 L 48 121 M 60 103.5 L 60 122 M 71 103 L 72 121 M 81 102 L 83 119"
        fill="none" stroke="${blanketPal.stitch}" stroke-width="1.5" stroke-linecap="round" opacity="0.45" />
      <path d="M 31 118.5 Q 60 124.2 89 118.5" fill="none" stroke="${blanketPal.shade}" stroke-width="2.4" stroke-linecap="round" opacity="0.65" />
      <!-- Tiny cream yarn fringe ticks along bottom edge -->
      <path d="M 34 122.5 L 33 125.8 M 44 124 L 43.5 127.2 M 55 124.8 L 55 128 M 65 124.8 L 65 128 M 76 124 L 76.5 127.2 M 86 122.5 L 87 125.8"
        fill="none" stroke="#FFF9EE" stroke-width="2.0" stroke-linecap="round" />
      <!-- Cozy peeking mitten paws -->
      <ellipse cx="52.5" cy="107.5" rx="4.8" ry="4.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.1" />
      <ellipse cx="67.5" cy="107.5" rx="4.8" ry="4.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.1" />
    </g>
  `;
}

function renderPopcornTossRig(skin, sl) {
  return {
    leftArm: `
      <g class="arm-left chibi-popcorn-bucket-arm">
        <path d="M 41 90 C 31 93, 25 101, 28 109 C 30 113, 36 112, 39 107 L 43 99 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
        <!-- Mini cinema striped popcorn tub + golden kernels -->
        <circle cx="25.5" cy="99" r="3.4" fill="#FFE27A" stroke="${INK}" stroke-width="1.4" />
        <circle cx="30.5" cy="97.8" r="3.6" fill="#FFF3B8" stroke="${INK}" stroke-width="1.4" />
        <circle cx="35.2" cy="99.2" r="3.2" fill="#FFD460" stroke="${INK}" stroke-width="1.4" />
        <path d="M 22 100.5 L 38.5 100.5 L 36.2 115.5 L 24.3 115.5 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" />
        <path d="M 25.5 101 L 26.8 115 M 30.3 101 L 30.3 115 M 35.0 101 L 33.7 115" stroke="#E86A78" stroke-width="2.1" stroke-linecap="round" />
        <ellipse cx="30.2" cy="109.5" rx="4.8" ry="4.2" fill="${skin.fill}" stroke="${INK}" stroke-width="2.1" />
      </g>
    `,
    rightArm: `
      <g class="chibi-popcorn-toss-right">
        <g class="chibi-popcorn-arm">
          <path d="M 78 90 C 87 84, 94 74, 91 66 C 88 61, 82 64, 80 71 L 76 86 Z"
            fill="${sl.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
          <ellipse cx="87.5" cy="65.5" rx="5.1" ry="4.7" fill="${skin.fill}" stroke="${INK}" stroke-width="2.2" />
        </g>
        <!-- Tiny flying buttered popcorn puff above raised hand -->
        <g transform="translate(85 45)">
          <g class="chibi-popcorn-puff">
            <circle cx="-2.4" cy="0.8" r="3.3" fill="#FFE074" stroke="${INK}" stroke-width="1.5" />
            <circle cx="2.3" cy="0.6" r="3.1" fill="#FFF5C0" stroke="${INK}" stroke-width="1.5" />
            <circle cx="0" cy="-2.4" r="3.4" fill="#FFF8D6" stroke="${INK}" stroke-width="1.5" />
            <circle cx="-0.6" cy="-2.8" r="1.1" fill="#FFFFFF" />
          </g>
        </g>
        <path d="M 86 58 Q 88 53 86 49" fill="none" stroke="#F2B857" stroke-width="1.5" stroke-dasharray="2.5 2.5" stroke-linecap="round" />
      </g>
    `,
  };
}

function renderKitchenCookArm(skin, sl) {
  return `
    <g class="chibi-kitchen-cook-arm">
      <g class="chibi-cook-spoon">
        <!-- Front stirring sleeve & paw -->
        <path d="M 79 90 C 88 94, 89 104, 82 109 C 77 112, 73 108, 75 102 L 76 95 Z"
          fill="${sl.fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
        <!-- Honey-oak wooden cooking spoon held in front -->
        <line x1="82.5" y1="112.5" x2="64.5" y2="95.5" stroke="${INK}" stroke-width="5.0" stroke-linecap="round" />
        <line x1="82.5" y1="112.5" x2="64.5" y2="95.5" stroke="#C98A52" stroke-width="2.9" stroke-linecap="round" />
        <ellipse cx="62.2" cy="93.2" rx="6.2" ry="4.4" transform="rotate(-42 62.2 93.2)" fill="#D89B62" stroke="${INK}" stroke-width="2.0" />
        <ellipse cx="62.4" cy="93.4" rx="3.8" ry="2.4" transform="rotate(-42 62.4 93.4)" fill="#F2A85C" />
        <ellipse cx="78.5" cy="107.2" rx="5.1" ry="4.6" fill="${skin.fill}" stroke="${INK}" stroke-width="2.2" />
        <path class="steam-wisp" d="M 61 86 C 58.5 81.5, 63.5 78.5, 61 74" fill="none" stroke="#FFFDF7" stroke-width="1.8" stroke-linecap="round" opacity="0.82" />
      </g>
    </g>
  `;
}

function renderSleepTuckedRig(resolved, skin, hc, blanketPal, avGradId, rimMarkup) {
  const sleepySmileFace = `
    <g class="face-sleep-tucked">
      ${getStyleCheeks(resolved.style, 0.14)}
      <path d="M 38.2 65.4 Q 43.5 69.2 48.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
      <path d="M 71.2 65.4 Q 76.5 69.2 81.8 65.4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" />
      <path d="M 55.4 72.6 Q 60 76.2 64.6 72.6" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" />
    </g>
  `;
  return `
    <g class="chibi-sleep-tucked-rig">
      <g class="chibi-breathe-wrap">
        <!-- Fluffy scalloped cream pillow -->
        <g transform="translate(36 86) rotate(-14)">
          <rect x="-26" y="-20" width="52" height="38" rx="13" fill="#FFFDF8" stroke="${INK}" stroke-width="2.3" />
          <rect x="-21" y="-15" width="42" height="28" rx="9" fill="none" stroke="#EADBC6" stroke-width="1.5" stroke-dasharray="4 3" />
        </g>
        <!-- Reclined horizontal/pillowed chibi head -->
        <g transform="translate(42 84) rotate(-64) translate(-60 -60)">
          ${renderHairBack(resolved.hair, hc, resolved.hat)}
          ${renderMochiHead(skin, resolved.style)}
          <ellipse cx="60" cy="60" rx="28" ry="26" fill="url(#${avGradId}_sheen)" pointer-events="none"/>
          <ellipse cx="38" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
          <ellipse cx="82" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
          <g class="chibi-face">${sleepySmileFace}</g>
          ${renderHairFront(resolved.hair, hc, resolved.hat)}
          ${renderHat(resolved.hat)}
        </g>
        <!-- Puffy quilted duvet tucked snugly over horizontal shoulders & body -->
        <path d="M 48 76 C 64 70, 96 74, 108 88 C 113 98, 110 114, 98 119 C 80 124, 54 122, 45 112 C 40 104, 41 84, 48 76 Z"
          fill="${blanketPal.main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
        <!-- Folded cream sheet turn-down collar -->
        <path d="M 48 76 C 55 73, 63 75, 65 82 C 67 91, 63 106, 54 114 C 46 113, 41 103, 43 90 C 44 83, 45 78, 48 76 Z"
          fill="${blanketPal.hi}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" />
        <!-- Cozy quilt stitching & resting mitten paw -->
        <path d="M 73 78 Q 76 96 71 116 M 90 81 Q 93 98 88 117" fill="none" stroke="${blanketPal.stitch}" stroke-width="1.5" stroke-linecap="round" opacity="0.42" />
        <ellipse cx="57" cy="98" rx="5.2" ry="4.6" fill="${skin.fill}" stroke="${INK}" stroke-width="2.1" />
        ${rimMarkup}
      </g>
      <!-- Tiny floating pastel Zzz -->
      <g transform="translate(64 46)" pointer-events="none">
        <g class="chibi-zzz-float">
          <path d="M 0 6 L 6 6 L 0 12 L 6 12" fill="none" stroke="#8FAEE8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 10 -3 L 18 -3 L 10 5 L 18 5" fill="none" stroke="#B99EF0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 22 -14 L 32 -14 L 22 -4 L 32 -4" fill="none" stroke="#F0C466" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      </g>
    </g>
  `;
}

export function renderChibiAvatar(look, options = {}) {
  ensureAvatarMotionStyles();

  const {
    who = 'you',
    expression = 'normal',
    seated = false,
    activityPose = null,
    pose = '',
    blanketColor = '',
    carriedDrink = null,
    lightDirX = 0,
    rimColor = '',
    rimOpacity = 0,
    flipX = false,
    standalone = true,
    speechText = '',
    moving = false,
  } = options;
  const rawActivity = activityPose || pose || '';
  const normActivity = rawActivity ? String(rawActivity).trim() : '';
  const activityCls = normActivity ? ` is-activity-${escapeXml(normActivity)}` : '';

  const isSleepTucked = normActivity === 'sleep_tucked';
  const isVanityBrush = normActivity === 'vanity_brush';
  const isVanityMask = normActivity === 'vanity_mask';
  const isSofaBlanket = normActivity === 'sofa_blanket';
  const isPopcornToss = normActivity === 'popcorn_toss';
  const isKitchenCook = normActivity === 'kitchen_cook';
  const effSeated = Boolean(seated || isSofaBlanket);

  const numLightDirX = Number.isFinite(Number(lightDirX)) ? Number(lightDirX) : 0;
  const worldShadowDx = clampNum(numLightDirX * 6, -6, 6);
  const localShadowDx = flipX ? -worldShadowDx : worldShadowDx;
  const localLightDirX = flipX ? -numLightDirX : numLightDirX;

  const baseExpr = isPopcornToss && (expression === 'normal' || expression === 'idle')
    ? 'happy'
    : isVanityBrush && (expression === 'normal' || expression === 'idle')
      ? 'happy'
      : expression;
  const cleanExpr = normalizeExpression(baseExpr);
  const resolved = normalizeLook(look, who);
  const skin = getSkin(resolved.skin);
  const hc = getHairColor(resolved.hairColor);
  const sl = getSleevePalette(resolved.outfit);
  const blanketPal = resolveBlanketPalette(blanketColor, who);
  const drinkInfo = normalizeCarriedDrink(carriedDrink);
  const drinkPropMarkup = drinkInfo ? renderCarriedDrinkProp(drinkInfo) : '';

  const hasClosetProp = resolved.prop && resolved.prop !== 'prop_none';
  const useDrinkInHand = Boolean(drinkInfo && !isVanityBrush && !isPopcornToss && !isKitchenCook && !isSleepTucked);
  const hasProp = useDrinkInHand || Boolean(hasClosetProp && !isVanityBrush && !isPopcornToss && !isKitchenCook && !isSofaBlanket);
  const propMarkup = useDrinkInHand ? drinkPropMarkup : (hasProp ? renderProp(resolved.prop) : '');
  const avGradId = nextUid(`av_${who}`);
  const painterlyDefs = `<defs>
    <radialGradient id="${avGradId}_sheen" cx="42%" cy="28%" r="65%">
      <stop offset="0%" stop-color="#FFFDF7" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#FFF8E8" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#3B2820" stop-opacity="0.09"/>
    </radialGradient>
    <radialGradient id="${avGradId}_blush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF9EB2" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#FF9EB2" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  const baseArms = renderArmsAndPaws(resolved.outfit, skin, {
    hasProp,
    steadyCarry: useDrinkInHand,
    expression: cleanExpr === 'normal' ? resolved.face : cleanExpr,
    propMarkup,
    style: resolved.style,
  });
  const popcornArms = isPopcornToss ? renderPopcornTossRig(skin, sl) : null;
  const arms = {
    leftArm: popcornArms
      ? popcornArms.leftArm
      : (isKitchenCook && drinkInfo ? `${baseArms.leftArm}${renderCarriedDrinkProp(drinkInfo, 24, 106)}` : baseArms.leftArm),
    rightArm: isVanityBrush
      ? renderVanityBrushArm(skin, sl, who)
      : popcornArms
        ? popcornArms.rightArm
        : isKitchenCook
          ? renderKitchenCookArm(skin, sl)
          : baseArms.rightArm,
  };
  const walkCls = moving && !effSeated && !isSleepTucked ? ' is-walking' : '';

  const cuddleHeartsMarkup = effSeated
    ? `
      <g class="chibi-cuddle-hearts" aria-hidden="true">
        <g class="chibi-cuddle-heart-1">
          <path d="${heartPath(92, 22, 0.92)}" fill="#F7B7C4" stroke="#3B2820" stroke-width="1.5" stroke-linejoin="round" />
          <ellipse cx="90.1" cy="20.0" rx="1.0" ry="0.65" transform="rotate(-25 90.1 20.0)" fill="#FFF8F9" opacity="0.88" />
        </g>
        <g class="chibi-cuddle-heart-2">
          <path d="${heartPath(101, 33, 0.68)}" fill="#F7B7C4" stroke="#3B2820" stroke-width="1.5" stroke-linejoin="round" />
          <ellipse cx="99.6" cy="31.5" rx="0.75" ry="0.48" transform="rotate(-25 99.6 31.5)" fill="#FFF8F9" opacity="0.88" />
        </g>
      </g>
    `
    : '';

  const bathFoamOverlay = normActivity === 'bath_soak'
    ? `
      <g class="chibi-bath-soak-water" aria-hidden="true" pointer-events="none">
        <path d="M22 92 Q42 86 60 91 Q78 96 98 90 L100 132 L20 132 Z" fill="#BCECF6" fill-opacity="0.88" stroke="#3B2820" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="34" cy="91" r="6" fill="#FFFFFF" stroke="#3B2820" stroke-width="1.2" opacity="0.92"/>
        <circle cx="48" cy="89" r="4.5" fill="#FFFFFF" stroke="#3B2820" stroke-width="1.1" opacity="0.9"/>
        <circle cx="72" cy="92" r="5.5" fill="#FFFFFF" stroke="#3B2820" stroke-width="1.2" opacity="0.92"/>
        <circle cx="86" cy="89" r="4.2" fill="#FFFFFF" stroke="#3B2820" stroke-width="1.1" opacity="0.9"/>
      </g>
    `
    : '';

  const isWatchTvRear =
    normActivity === 'watch_tv' ||
    normActivity === 'watch_tv_arm' ||
    normActivity === 'watch_tv_lean' ||
    normActivity === 'watch_tv_kiss';
  const tvGlowOverlay = isWatchTvRear
    ? `<ellipse cx="60" cy="40" rx="28" ry="12" fill="#C9E6FF" fill-opacity="0.28" pointer-events="none"/>`
    : '';

  const outfitMeta = CLOSET_CATALOG?.outfits?.find((o) => o.id === resolved.outfit);
  const outfitBackFill = escapeXml(
    outfitMeta?.color || (who === 'her' ? '#F6B8C8' : '#8EBAA6')
  );
  const hairBackFill = escapeXml(hc.fill || '#5C4033');
  const hairHiFill = escapeXml(hc.hi || '#FFF8E8');
  const skinMainFill = escapeXml(skin.fill || '#FFE8D6');

  const rimDefault = renderRimLightOverlay(localLightDirX, rimColor, rimOpacity, 'default');
  const rimWatchTv = renderRimLightOverlay(localLightDirX, rimColor, rimOpacity, 'watch_tv');
  const rimSleep = renderRimLightOverlay(localLightDirX, rimColor, rimOpacity, 'sleep_tucked');

  const headWearMarkup = isVanityBrush || isVanityMask ? renderSpaHeadband(who) : renderHat(resolved.hat);
  const effectiveHatForHair = isVanityBrush || isVanityMask ? 'hat_none' : resolved.hat;
  const faceInnerMarkup = isVanityMask
    ? renderVanityMaskOverlay()
    : `${renderAvatarFaceInner(resolved, cleanExpr)}${isVanityBrush ? renderVanityBrushMouthFoam() : ''}`;
  const sofaBlanketOverlay = isSofaBlanket
    ? `${renderSofaBlanketWrap(blanketPal, skin)}${drinkInfo ? renderCarriedDrinkProp(drinkInfo, 76, 106) : ''}`
    : '';

  // Local +x ALWAYS points toward partner on the sofa (slot 0 facing:1 unflipped; slot 1 facing:-1 flipped around center).
  const rearArmAroundMarkup = normActivity === 'watch_tv_arm' || normActivity === 'watch_tv_kiss'
    ? `
      <g class="chibi-rear-arm-around">
        <!--Cozy arm draped behind partner's shoulders-->
        <path d="M74 82 Q100 71 124 81 Q127 87 120 92 Q99 85 75 93 Z" fill="${outfitBackFill}" stroke="#3B2820" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="122" cy="86" r="6.8" fill="${skinMainFill}" stroke="#3B2820" stroke-width="2.1"/>
        <path d="M88 79 Q104 75 117 81" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
      </g>
    `
    : '';
  const rearHeadTransform =
    normActivity === 'watch_tv_kiss'
      ? ' transform="translate(15 1) rotate(18 60 86)"'
      : normActivity === 'watch_tv_lean'
        ? ' transform="translate(8 2) rotate(14 60 86)"'
        : '';
  const rearKissPopMarkup =
    normActivity === 'watch_tv_kiss'
      ? `
        <g transform="translate(101 44)" pointer-events="none">
          <g class="chibi-tv-kiss-pop">
            <path d="${heartPath(0, 0, 1.05)}" fill="#FF6E92" stroke="#3B2820" stroke-width="1.6" stroke-linejoin="round"/>
            <ellipse cx="-2.2" cy="-2" rx="1.1" ry="0.7" transform="rotate(-25 -2.2 -2)" fill="#FFF8F9" opacity="0.9"/>
          </g>
        </g>
        <g transform="translate(112 31)" pointer-events="none">
          <path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" fill="#FFE27A" stroke="#3B2820" stroke-width="1.1"/>
        </g>
      `
      : normActivity === 'watch_tv_lean' || normActivity === 'watch_tv_arm'
        ? `
          <g transform="translate(96 34)" pointer-events="none">
            <g class="chibi-cuddle-heart-1">
              <path d="${heartPath(0, 0, 0.72)}" fill="#F48AA4" stroke="#3B2820" stroke-width="1.4" stroke-linejoin="round"/>
            </g>
          </g>
        `
        : '';

  // True rear-facing cozy back-of-head pose when watching the Living Room Plasma TV
  const watchTvRearMarkup = `
    <g class="chibi-seated-offset" transform="translate(0 5)">
      <g class="chibi-activity-anim is-activity-${normActivity}">
        <g class="chibi-breathe-wrap">
          ${rearArmAroundMarkup}
          <!--Cozy rounded shoulders & back of outfit facing UP toward the Plasma TV-->
          <rect x="34" y="76" width="52" height="52" rx="16" fill="${outfitBackFill}" stroke="#3B2820" stroke-width="2.6"/>
          <path d="M40 86 Q60 94 80 86" fill="none" stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
          <circle cx="34" cy="96" r="8" fill="${skinMainFill}" stroke="#3B2820" stroke-width="2.2"/>
          ${normActivity === 'watch_tv_arm' || normActivity === 'watch_tv_kiss' ? '' : `<circle cx="86" cy="96" r="8" fill="${skinMainFill}" stroke="#3B2820" stroke-width="2.2"/>`}
          ${drinkInfo ? renderCarriedDrinkProp(drinkInfo, 94, 96) : ''}
          <!--Cozy back-of-head silhouette with hair shine & rim glow from the big TV-->
          <g class="chibi-rear-head-lean"${rearHeadTransform}>
            <ellipse cx="32" cy="60" rx="5.5" ry="6.5" fill="${skinMainFill}" stroke="#3B2820" stroke-width="2.1"/>
            <ellipse cx="88" cy="60" rx="5.5" ry="6.5" fill="${skinMainFill}" stroke="#3B2820" stroke-width="2.1"/>
            <path d="M32 60 C32 32 88 32 88 60 C88 80 76 90 60 90 C44 90 32 80 32 60 Z" fill="${hairBackFill}" stroke="#3B2820" stroke-width="2.8" stroke-linejoin="round"/>
            ${renderHairBack(resolved.hair, hc, resolved.hat)}
            <!--Re-draw solid crown so hair reads cleanly from behind-->
            <path d="M33 58 C33 33 87 33 87 58 C87 78 75 87 60 87 C45 87 33 78 33 58 Z" fill="${hairBackFill}" stroke="#3B2820" stroke-width="2.4"/>
            <path d="M44 48 Q60 40 76 48" fill="none" stroke="${hairHiFill}" stroke-width="3.6" stroke-linecap="round" opacity="0.62"/>
            ${tvGlowOverlay}
            ${renderHat(resolved.hat)}
          </g>
          ${rimWatchTv}
        </g>
      </g>
      ${rearKissPopMarkup}
      ${cuddleHeartsMarkup}
    </g>
  `;

  const bodyRigMarkup = isSleepTucked
    ? renderSleepTuckedRig(resolved, skin, hc, blanketPal, avGradId, rimSleep)
    : isWatchTvRear && effSeated
    ? watchTvRearMarkup
    : effSeated
    ? `
      <g class="chibi-seated-offset" transform="translate(0 5)">
        <g class="chibi-activity-anim${activityCls}">
          <g class="chibi-walk-rig">
            <g class="chibi-breathe-wrap">
              ${renderHairBack(resolved.hair, hc, effectiveHatForHair)}
              ${isSofaBlanket ? '' : arms.leftArm}
              ${renderOutfitTorso(resolved.outfit, resolved.style, true)}
              ${normActivity === 'bath_soak' ? '' : renderSeatedLapContour(resolved.style)}
              ${normActivity === 'bath_soak' ? '' : renderLegsAndShoes(resolved.outfit, true, resolved.style)}
              ${isSofaBlanket ? sofaBlanketOverlay : arms.rightArm}
              ${renderMochiHead(skin, resolved.style)}
              <ellipse cx="60" cy="60" rx="28" ry="26" fill="url(#${avGradId}_sheen)" pointer-events="none"/>
              <ellipse cx="38" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
              <ellipse cx="82" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
              <g class="chibi-face">${faceInnerMarkup}</g>
              ${renderHairFront(resolved.hair, hc, effectiveHatForHair)}
              ${headWearMarkup}
              ${bathFoamOverlay}
              ${rimDefault}
            </g>
          </g>
        </g>
        ${cuddleHeartsMarkup}
      </g>
    `
    : `
      <g class="chibi-walk-rig${walkCls}">
        <g class="chibi-activity-anim${activityCls}">
          <g class="chibi-breathe-wrap">
            ${renderHairBack(resolved.hair, hc, effectiveHatForHair)}
            ${renderLegsAndShoes(resolved.outfit, false, resolved.style)}
            ${arms.leftArm}
            ${renderOutfitTorso(resolved.outfit, resolved.style, false)}
            ${arms.rightArm}
            ${renderMochiHead(skin, resolved.style)}
            <ellipse cx="60" cy="60" rx="28" ry="26" fill="url(#${avGradId}_sheen)" pointer-events="none"/>
            <ellipse cx="38" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
            <ellipse cx="82" cy="70" rx="9.5" ry="5.5" fill="url(#${avGradId}_blush)" pointer-events="none"/>
            <g class="chibi-face">${faceInnerMarkup}</g>
            ${renderHairFront(resolved.hair, hc, effectiveHatForHair)}
            ${headWearMarkup}
            ${rimDefault}
          </g>
        </g>
      </g>
    `;

  const shadowMarkup = isWatchTvRear
    ? ''
    : isSleepTucked
      ? `<ellipse class="chibi-ground-shadow chibi-bed-tuck-shadow" cx="${Math.abs(localShadowDx) < 0.05 ? '64' : (64 + localShadowDx).toFixed(1)}" cy="123.5" rx="42" ry="7.5" fill="#5D3F31" opacity="0.16" />`
      : renderGroundShadow(effSeated, localShadowDx);

  const characterLayers = `
    ${painterlyDefs}
    <g class="chibi-body-layers"${flipX ? ' transform="translate(120 0) scale(-1 1)"' : ''}>
      ${shadowMarkup}
      ${bodyRigMarkup}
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
    if (
      c &&
      typeof c === 'object' &&
      ('skin' in c || 'hair' in c || 'outfit' in c || 'hat' in c || 'style' in c || 'face' in c)
    ) {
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
      faces: 'face',
      face: 'face',
      outfits: 'outfit',
      outfit: 'outfit',
      hats: 'hat',
      hat: 'hat',
      props: 'prop',
      prop: 'prop',
      skin: 'skin',
      style: 'style',
      styles: 'style',
      hairColor: 'hairColor',
    };
    const field = fieldMap[prev.category];
    if (field) {
      return normalizeLook({ ...base, [field]: prev.itemId }, who);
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

function buildDuoStageData(state, stageOpts = {}) {
  ensureAvatarMotionStyles();
  const safeOpts = stageOpts && typeof stageOpts === 'object' ? stageOpts : {};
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
      ? Boolean(freeWalk.you.seatId) || youRawPose === 'sit' || youRawPose === 'seated'
      : layout.seated;
  const herSeated = activeDuet
    ? false
    : freeWalk?.her
      ? Boolean(freeWalk.her.seatId) || herRawPose === 'sit' || herRawPose === 'seated'
      : layout.seated;

  const youMoving = Boolean(freeWalk?.you && (freeWalk.you.moving || freeWalk.you.isWalking || freeWalk.you.walking)) && !youSeated && !activeDuet;
  const herMoving = Boolean(freeWalk?.her && (freeWalk.her.moving || freeWalk.her.isWalking || freeWalk.her.walking)) && !herSeated && !activeDuet;

  const youFacing = youDuetCfg.forceFacing || normalizeFacing(freeWalk?.you?.facing, 'right');
  const herFacing = herDuetCfg.forceFacing || normalizeFacing(freeWalk?.her?.facing, 'left');

  const youScale = freeWalk?.you
    ? (Number.isFinite(freeWalk.you.seatScale) ? Number(freeWalk.you.seatScale) : computeFreeWalkScale(youY))
    : layout.scale;
  const herScale = freeWalk?.her
    ? (Number.isFinite(freeWalk.her.seatScale) ? Number(freeWalk.her.seatScale) : computeFreeWalkScale(herY))
    : layout.scale;

  const youDepthY = Number.isFinite(freeWalk?.you?.seatDepthY) ? Number(freeWalk.you.seatDepthY) : youY;
  const herDepthY = Number.isFinite(freeWalk?.her?.seatDepthY) ? Number(freeWalk.her.seatDepthY) : herY;

  const youActivityPose = freeWalk?.you?.activityPose || null;
  const herActivityPose = freeWalk?.her?.activityPose || null;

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
      depthY: youDepthY,
      scale: youScale,
      tilt: youTilt,
      facing: youFacing,
      seated: youSeated,
      activityPose: youActivityPose,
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
      depthY: herDepthY,
      scale: herScale,
      tilt: herTilt,
      facing: herFacing,
      seated: herSeated,
      activityPose: herActivityPose,
      moving: herMoving,
      pose: activeDuet || herRawPose,
      expression: herExpr,
      speechText: herSpeech,
      animClass: `${herAnimClass}${herDuetCfg.extraClass}`,
    },
  ];

  // Y-depth sorting so closer actor (larger depthY) always paints in front
  actors.sort((a, b) => a.depthY - b.depthY);

  const actorByWho = { you: '', her: '' };
  const sharedBlanketColor = safeOpts.blanketColor || safeState?.house?.living?.blanketColor || '';
  const sharedLighting = { ...(safeState?.ui?.avatarLighting || {}), ...safeOpts };
  const resolveStageCarriedDrink = (who, posObj) => {
    if (posObj && posObj.carriedDrink) return posObj.carriedDrink;
    const cd = safeState?.livingHome?.bakery?.carriedDrink?.[who];
    if (!cd || typeof cd !== 'object') return null;
    if (typeof cd.expiresAt === 'number' && cd.expiresAt > 0 && cd.expiresAt < Date.now()) return null;
    return cd;
  };
  const actorMarkup = actors
    .map((actor) => {
      const dir = actor.facing === 'left' ? -1 : 1;
      const posObj = freeWalk?.[actor.who] || null;
      const worldLightDir = Number.isFinite(Number(posObj?.lightDirX))
        ? Number(posObj.lightDirX)
        : Number.isFinite(Number(sharedLighting.lightDirX))
          ? Number(sharedLighting.lightDirX)
          : 0;
      const chibiGroup = renderChibiAvatar(actor.look, {
        who: actor.who,
        expression: actor.expression,
        seated: actor.seated,
        activityPose: actor.activityPose || ( actor.pose && !['idle', 'sit', 'seated', 'walk'].includes(actor.pose) ? actor.pose : null ),
        blanketColor: posObj?.blanketColor || sharedBlanketColor,
        carriedDrink: resolveStageCarriedDrink(actor.who, posObj),
        lightDirX: worldLightDir * dir,
        rimColor: posObj?.rimColor ?? sharedLighting.rimColor ?? '',
        rimOpacity: posObj?.rimOpacity ?? sharedLighting.rimOpacity ?? 0,
        flipX: false,
        standalone: false,
        speechText: '',
        moving: false,
      });

      const walkClass = actor.moving ? ' is-walking' : '';
      const seatedClass = actor.seated ? ' is-seated' : '';
      const flipAttr = ` transform="scale(${dir}, 1)"`;
      const poseRigTransform =
        actor.tilt !== 0
          ? `scale(${actor.scale}) rotate(${actor.tilt} 0 -26)`
          : `scale(${actor.scale})`;

      const markup = `
      <g id="${actor.id}"
         class="duo-avatar-hit duo-avatar-${actor.who} coop-actor${walkClass}${seatedClass}${actor.animClass}"
         data-avatar-actor="${actor.who}"
         data-depth-y="${Math.round(actor.depthY)}"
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
            <g class="coop-actor-flip-box" data-flip-layer="true" data-avatar-flip="${escapeXml(actor.facing)}"${flipAttr}>
              <g transform="translate(-60 -138)">
                ${chibiGroup}
              </g>
            </g>
            ${actor.speechText ? renderSpeechSticker(actor.speechText, 0, -148, false) : ''}
          </g>
        </g>
        <rect x="-20" y="-70" width="40" height="72" rx="14" fill="transparent" />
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

export function renderDuoActorMarkupList(state, options = {}) {
  const { actorByWho } = buildDuoStageData(state, options);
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
  } = buildDuoStageData(state, options);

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
  if (c === 'face' || c === 'faces') return 'faces';
  if (c === 'outfit' || c === 'outfits') return 'outfits';
  if (c === 'hat' || c === 'hats') return 'hats';
  if (c === 'prop' || c === 'props') return 'props';
  return c;
}

function renderStickerBackdrop(category) {
  const tints = {
    hairs: { bg: '#FFF5E8', ring: '#F3DEC5' },
    faces: { bg: '#FFF4F7', ring: '#F4CFD9' },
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
  const look = normalizeLook(activeLook, activeLook && activeLook.who ? activeLook.who : 'you');
  const skin = getSkin(look.skin);
  const hc = getHairColor(look.hairColor);

  let content = '';

  if (cat === 'hairs') {
    // Zoomed mini mochi head preview in avatar's current skin, style & hairColor
    content = `
      <g transform="translate(44 47) scale(0.73) translate(-60 -55)">
        ${renderHairBack(itemId, hc)}
        ${renderMochiHead(skin, look.style)}
        <ellipse cx="35" cy="72.5" rx="${look.style === 'masculine' ? '5.4' : '6'}" ry="3.1" fill="#FF8FA3" opacity="${look.style === 'masculine' ? '0.32' : '0.58'}" />
        <ellipse cx="85" cy="72.5" rx="${look.style === 'masculine' ? '5.4' : '6'}" ry="3.1" fill="#FF8FA3" opacity="${look.style === 'masculine' ? '0.32' : '0.58'}" />
        <path d="M 39.5 66 Q 43.5 63.2 47.5 66" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
        <path d="M 72.5 66 Q 76.5 63.2 80.5 66" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" />
        <path d="M 56.5 72.6 Q 60 75.6 63.5 72.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
        ${renderHairFront(itemId, hc, 'hat_none')}
      </g>
    `;
  } else if (cat === 'faces') {
    // Zoomed crisp head + live face preview matching user's skin, style & brow color
    const previewLook = { ...look, face: itemId };
    content = `
      <g transform="translate(44 44) scale(0.86) translate(-60 -62)">
        ${renderMochiHead(skin, look.style)}
        <g class="chibi-face">${renderFace(itemId, previewLook)}</g>
      </g>
    `;
  } else if (cat === 'outfits') {
    // Boutique wooden hanger + exact outfit torso & matching sleeves respecting look.style
    const arms = renderArmsAndPaws(itemId, skin, { hasProp: false, expression: 'normal', hidePaws: true, style: look.style });
    content = `
      <g transform="translate(44 47) scale(1.02) translate(-60 -100)">
        <path d="M 59.5 74 C 59.5 69, 64.5 67.5, 64.5 64.5 C 64.5 61.5, 59 61, 57.5 64"
          fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 40 87 L 60 74 L 80 87" fill="none" stroke="#C98F5B" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 40 87 L 60 74 L 80 87" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${arms.leftArm}
        ${arms.rightArm}
        ${renderOutfitTorso(itemId, look.style)}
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
    } else if (itemId === 'hat_corduroy_cap') {
      content = `
        <g transform="translate(44 47) scale(0.92) translate(-60 -32)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_flower_crown') {
      content = `
        <g transform="translate(44 47) scale(0.92) translate(-60 -35)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_alps_earmuffs') {
      content = `
        <g transform="translate(44 47) scale(0.76) translate(-60 -44)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_beach_sunhat') {
      content = `
        <g transform="translate(44 47) scale(0.76) translate(-60 -30)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_straw_boater') {
      content = `
        <g transform="translate(44 47) scale(0.8) translate(-60 -31)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_bunny_hood') {
      content = `
        <g transform="translate(44 50) scale(0.82) translate(-60 -25)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_toast_clip') {
      content = `
        <g transform="translate(44 44) scale(1.85) translate(-80 -26)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_kyoto_kitsune') {
      content = `
        <g transform="translate(44 45) scale(1.62) translate(-80 -28)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_laurel_wreath') {
      content = `
        <g transform="translate(44 48) scale(0.92) translate(-60 -32)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_maldives_plumeria') {
      content = `
        <g transform="translate(44 46) scale(1.85) translate(-82 -29)">
          ${renderHat(itemId)}
        </g>
      `;
    } else if (itemId === 'hat_aurora_fur_hood') {
      content = `
        <g transform="translate(44 49) scale(0.84) translate(-60 -29)">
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
    } else if (itemId === 'prop_bouquet') {
      content = `
        <g transform="translate(44 45) scale(1.75) translate(-99 -107)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_sparkler') {
      content = `
        <g transform="translate(44 46) scale(1.48) translate(-101 -99)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_alps_cocoa') {
      content = `
        <g transform="translate(44 46) scale(1.8) translate(-101 -103)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_lemon_gelato') {
      content = `
        <g transform="translate(44 46) scale(1.7) translate(-99 -104)">
          ${renderProp(itemId)}
        </g>
      `;
    } else if (itemId === 'prop_star_lantern') {
      content = `
        <g transform="translate(44 46) scale(1.62) translate(-99 -102)">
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
    case 'dest_paris':
      return `
        <g class="polaroid-bg bg-dest-paris">
          <rect x="0" y="0" width="220" height="175" fill="#F8C8D4" />
          <path d="M 0 112 Q 110 88 220 112 L 220 175 L 0 175 Z" fill="#C9D8B8" stroke="${INK}" stroke-width="2" />
          <path d="M 110 22 L 104 66 L 88 124 L 98 124 L 110 92 L 122 124 L 132 124 L 116 66 Z" fill="#9E8278" stroke="${INK}" stroke-width="2" stroke-linejoin="round" />
          <line x1="94" y1="84" x2="126" y2="84" stroke="${INK}" stroke-width="2" />
          <rect x="0" y="132" width="220" height="46" fill="#E8D8CA" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_beach':
      return `
        <g class="polaroid-bg bg-dest-beach">
          <rect x="0" y="0" width="220" height="106" fill="#9DE4FA" />
          <circle cx="176" cy="40" r="18" fill="#FFE680" stroke="${INK}" stroke-width="2" />
          <rect x="0" y="96" width="220" height="36" fill="#6ECBE6" stroke="${INK}" stroke-width="2" />
          <path d="M 0 128 Q 55 120 110 128 T 220 128 L 220 175 L 0 175 Z" fill="#FCE5B0" stroke="${INK}" stroke-width="2.2" />
          <circle cx="38" cy="146" r="16" fill="#FF9CA6" stroke="${INK}" stroke-width="1.8" opacity="0.8" />
        </g>
      `;
    case 'dest_kyoto':
      return `
        <g class="polaroid-bg bg-dest-kyoto">
          <rect x="0" y="0" width="220" height="132" fill="#FBE6EE" />
          <path d="M 0 92 Q 110 74 220 92 L 220 132 L 0 132 Z" fill="#B6D6A6" stroke="${INK}" stroke-width="1.8" />
          <rect x="66" y="42" width="8" height="90" fill="#D95656" stroke="${INK}" stroke-width="1.8" />
          <rect x="146" y="42" width="8" height="90" fill="#D95656" stroke="${INK}" stroke-width="1.8" />
          <path d="M 52 46 Q 110 38 168 46 L 164 56 Q 110 49 56 56 Z" fill="#E36262" stroke="${INK}" stroke-width="1.8" />
          <circle cx="32" cy="54" r="22" fill="#F9B8CE" stroke="${INK}" stroke-width="1.8" />
          <circle cx="192" cy="52" r="20" fill="#F9B8CE" stroke="${INK}" stroke-width="1.8" />
          <rect x="0" y="132" width="220" height="46" fill="#E8D7C5" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_alps':
      return `
        <g class="polaroid-bg bg-dest-alps">
          <rect x="0" y="0" width="220" height="136" fill="#8CC0F0" />
          <polygon points="0,126 60,42 126,126" fill="#D6E6F4" stroke="${INK}" stroke-width="2" />
          <polygon points="94,126 158,34 220,126" fill="#E8F2FA" stroke="${INK}" stroke-width="2" />
          <polygon points="60,42 40,70 60,64 80,70" fill="#FFFFFF" />
          <polygon points="158,34 138,62 158,56 178,62" fill="#FFFFFF" />
          <rect x="0" y="128" width="220" height="50" fill="#B88E68" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_santorini':
      return `
        <g class="polaroid-bg bg-dest-santorini">
          <rect x="0" y="0" width="220" height="96" fill="#FFB8A6" />
          <circle cx="110" cy="78" r="24" fill="#FFE68C" opacity="0.85" />
          <rect x="0" y="88" width="220" height="44" fill="#5A9BE2" stroke="${INK}" stroke-width="2" />
          <rect x="18" y="66" width="54" height="66" fill="#FFFFFF" stroke="${INK}" stroke-width="2" />
          <path d="M 20 66 A 25 22 0 0 1 70 66 Z" fill="#3B78C8" stroke="${INK}" stroke-width="2" />
          <rect x="150" y="72" width="52" height="60" fill="#FFFFFF" stroke="${INK}" stroke-width="2" />
          <path d="M 152 72 A 24 20 0 0 1 200 72 Z" fill="#4686DA" stroke="${INK}" stroke-width="2" />
          <rect x="0" y="132" width="220" height="46" fill="#F2F7FC" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_aurora':
      return `
        <g class="polaroid-bg bg-dest-aurora">
          <rect x="0" y="0" width="220" height="136" fill="#2A3E6D" />
          <path d="M 0 58 Q 55 18 110 48 T 220 34 L 220 72 Q 150 90 100 62 T 0 78 Z" fill="#7BF2C8" opacity="0.52" />
          <path d="M 0 42 Q 70 70 140 28 T 220 50 L 220 66 Q 140 44 70 80 T 0 58 Z" fill="#B699FA" opacity="0.4" />
          ${renderSparkle(44, 24, 4, '#FFF6C8', null, 0)}
          ${renderSparkle(178, 22, 4.4, '#FFF6C8', null, 0)}
          <path d="M 0 120 Q 110 106 220 120 L 220 175 L 0 175 Z" fill="#E6F2FA" stroke="${INK}" stroke-width="2" />
          <rect x="0" y="134" width="220" height="44" fill="#9AAEC0" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_venice':
      return `
        <g class="polaroid-bg bg-dest-venice">
          <rect x="0" y="0" width="220" height="92" fill="#F8D2BA" />
          <rect x="0" y="88" width="220" height="44" fill="#52ABA4" stroke="${INK}" stroke-width="2" />
          <rect x="10" y="42" width="54" height="52" fill="#E89D82" stroke="${INK}" stroke-width="1.8" />
          <rect x="158" y="34" width="52" height="60" fill="#F0BC86" stroke="${INK}" stroke-width="1.8" />
          <path d="M 56 96 Q 110 66 164 96 L 164 106 Q 110 82 56 106 Z" fill="#F6EBDC" stroke="${INK}" stroke-width="1.8" />
          <rect x="0" y="132" width="220" height="46" fill="#D89674" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_seoul':
      return `
        <g class="polaroid-bg bg-dest-seoul">
          <rect x="0" y="0" width="220" height="132" fill="#323F6E" />
          <path d="M 0 88 L 62 56 L 124 88 L 124 132 L 0 132 Z" fill="#E6CFA8" stroke="${INK}" stroke-width="1.8" />
          <path d="M -8 62 L 62 44 L 132 62 Z" fill="#464E68" stroke="${INK}" stroke-width="1.8" />
          <circle cx="152" cy="40" r="10" fill="#FFE088" stroke="${INK}" stroke-width="1.5" />
          <circle cx="188" cy="44" r="10" fill="#FF9FA8" stroke="${INK}" stroke-width="1.5" />
          <rect x="0" y="132" width="220" height="46" fill="#6F7484" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_tuscany':
      return `
        <g class="polaroid-bg bg-dest-tuscany">
          <rect x="0" y="0" width="220" height="94" fill="#9BD2F2" />
          <path d="M 0 92 Q 60 58 130 88 Q 180 62 220 84 L 220 132 L 0 132 Z" fill="#92B862" stroke="${INK}" stroke-width="1.8" />
          <path d="M 40 94 L 44 46 L 48 94 Z M 176 92 L 180 42 L 184 92 Z" fill="#3B6244" />
          <circle cx="76" cy="116" r="9" fill="#FFD648" stroke="${INK}" stroke-width="1.6" />
          <circle cx="144" cy="118" r="9" fill="#FFD648" stroke="${INK}" stroke-width="1.6" />
          <rect x="0" y="132" width="220" height="46" fill="#DF956B" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
    case 'dest_maldives':
      return `
        <g class="polaroid-bg bg-dest-maldives">
          <rect x="0" y="0" width="220" height="78" fill="#82DCF2" />
          <rect x="0" y="76" width="220" height="58" fill="#3AC4C8" stroke="${INK}" stroke-width="2" />
          <path d="M 122 80 L 146 46 L 194 46 L 214 80 Z" fill="#D8B686" stroke="${INK}" stroke-width="1.8" />
          <rect x="136" y="80" width="66" height="28" fill="#F6E6CE" stroke="${INK}" stroke-width="1.8" />
          <rect x="0" y="132" width="220" height="46" fill="#DEC09A" stroke="${INK}" stroke-width="2.2" />
        </g>
      `;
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
    meta.roomId && meta.roomId.startsWith('dest_')
      ? meta.roomId
      : meta.roomId === 'garden'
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
        <rect x="1.2" y="1.2" width="217.6" height="172.6" rx="4" fill="none" stroke="#3B2820" stroke-opacity="0.18" stroke-width="2.4" />
      </g>
    </svg>
  `;
}

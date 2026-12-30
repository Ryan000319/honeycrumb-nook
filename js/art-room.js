// Honeycrumb Nook: Hand-Inked Storybook Gouache Room Diorama & Furniture Art
// Aesthetic: Usagi Shima x Boba Story x Animal Crossing
// Strict Rule: ZERO raw Unicode emojis anywhere. Warm espresso #4A352A outlines.

import { ROOM_SPOTS, WALLPAPERS, FLOORINGS, SKY_VIEWS, isDestinationId } from './catalog.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import { renderTravelDioramaBody } from './art-travel.js';
import {
  WORLD_BLEED,
  renderSkyViewScene,
  renderWallSurface,
  renderFloorSurface,
  renderOverscanFloorSurface,
  renderBackgroundSwatchSVG,
  renderGardenDioramaBody,
  renderLoftDioramaBody,
  renderExtraSpotThumbnail,
  renderQuestionJarProp,
  renderWallCalendarProp,
  buildSortedDepthStage,
  extractDepthActors,
  getCachedRoomShell,
} from './art-room-scenes.js';
import {
  renderHouseRoomDiorama,
  renderHouseSpotThumbnail,
  renderLivingBouquetSvg,
  ensureHouseRoomStyles,
} from './art-house-rooms.js';

const BLEED_H = WORLD_BLEED.botY - WORLD_BLEED.topY;

export { renderBackgroundSwatchSVG };

const INK = '#4A352A';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(74,53,42,0.14)';

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

function getActiveTier(state, spotId) {
  if (!state) return 0;
  const entry =
    state.room?.[spotId] ??
    state.spots?.[spotId] ??
    state.roomSpots?.[spotId] ??
    state.furniture?.[spotId] ??
    state.activeTiers?.[spotId];
  if (typeof entry === 'number') return clampTier(entry);
  if (entry && typeof entry === 'object') {
    return clampTier(entry.activeTier ?? entry.tier ?? entry.equippedTier ?? entry.level ?? 0);
  }
  return 0;
}

const VALID_HOUSE_ROOMS = new Set(['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath']);

const ROOM_STYLE_DEFAULTS = {
  bakery: { wall: 'wall_honey_plaster', floor: 'floor_warm_oak', sky: 'sky_meadow' },
  living: { wall: 'wall_cottage_brick', floor: 'floor_warm_oak', sky: 'sky_meadow' },
  kitchen: { wall: 'wall_butter_gingham', floor: 'floor_terracotta_check', sky: 'sky_meadow' },
  office: { wall: 'wall_sage_botanical', floor: 'floor_white_birch', sky: 'sky_rainy' },
  garden: { wall: 'wall_sage_botanical', floor: 'floor_mossy_cobble', sky: 'sky_sakura' },
  loft: { wall: 'wall_starry_midnight', floor: 'floor_white_birch', sky: 'sky_rainy' },
  bath: { wall: 'wall_honey_plaster', floor: 'floor_white_birch', sky: 'sky_sakura' },
};

function resolveActiveRoomId(state) {
  const id = state?.activeRoomId || state?.roomId || 'bakery';
  if (VALID_HOUSE_ROOMS.has(id)) return id;
  return 'bakery';
}

function resolveRoomStyle(state, activeRoomId) {
  const defs = ROOM_STYLE_DEFAULTS[activeRoomId] || ROOM_STYLE_DEFAULTS.bakery;
  const defaultWall = defs.wall || WALLPAPERS[0]?.id || 'wall_honey_plaster';
  const defaultFloor = defs.floor || FLOORINGS[0]?.id || 'floor_warm_oak';
  const defaultSky = defs.sky || SKY_VIEWS[0]?.id || 'sky_meadow';

  const styleSrc = state?.roomStyle || state?.roomStyles?.[activeRoomId] || null;
  return {
    wallId: styleSrc?.wallId || state?.wallId || defaultWall,
    floorId: styleSrc?.floorId || state?.floorId || defaultFloor,
    skyId: styleSrc?.skyId || state?.skyId || defaultSky,
  };
}

// ============================================================================
// EXTERIOR SKY & WEATHER (Clipped inside Bay Window Nook)
// ============================================================================

function renderExteriorSky(lighting, uid, windowTier, skyId = 'sky_meadow') {
  const skyGradId = `${uid}-sky`;
  const skyArt = renderSkyViewScene(skyId || 'sky_meadow', lighting, {
    x: 148,
    y: 32,
    w: 136,
    h: 148,
  });

  return `
    <g clip-path="url(#${uid}-win-clip)">
      <rect x="148" y="32" width="136" height="148" fill="url(#${skyGradId})"/>
      ${skyArt}
      <!-- Subtle gouache window-glass specular reflection streaks -->
      <path d="M168 68 L188 48 M174 82 L204 52 M242 128 L266 104" stroke="${CREAM_HI}" stroke-width="3.5" stroke-linecap="round" opacity="0.28"/>
    </g>
  `;
}

// ============================================================================
// SPOT 1: BAY WINDOW NOOK (spot_window) - Tiers 0..3
// ============================================================================

function renderSpotWindowArt(tier, lighting, uid, skyId = 'sky_meadow') {
  const skyMarkup = renderExteriorSky(lighting, uid, tier, skyId);

  if (tier === 0) {
    // win_0: Pine Window Bench - simple pine bench bathed in warm cottage sunlight
    return `
      <!-- Exterior sky inside classic 4-pane window -->
      ${skyMarkup}
      <!-- Pine cottage window outer frame & mullions -->
      <rect x="158" y="54" width="112" height="118" rx="6" fill="none" stroke="#D9A36F" stroke-width="7.5"/>
      <rect x="154" y="50" width="120" height="126" rx="8" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <rect x="161" y="57" width="106" height="112" rx="4" fill="none" stroke="${INK}" stroke-width="2.1"/>
      <!-- Cross mullions -->
      <line x1="214" y1="57" x2="214" y2="169" stroke="#D9A36F" stroke-width="5"/>
      <line x1="214" y1="57" x2="214" y2="169" stroke="${INK}" stroke-width="2.1"/>
      <line x1="161" y1="113" x2="267" y2="113" stroke="#D9A36F" stroke-width="5"/>
      <line x1="161" y1="113" x2="267" y2="113" stroke="${INK}" stroke-width="2.1"/>
      <!-- Simple pine curtain rod & light cream side drapes -->
      <line x1="149" y1="47" x2="279" y2="47" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="149" cy="47" r="3.4" fill="#D9A36F" stroke="${INK}" stroke-width="2"/>
      <circle cx="279" cy="47" r="3.4" fill="#D9A36F" stroke="${INK}" stroke-width="2"/>
      <path d="M154 49 L174 49 C170 78 164 108 167 148 L153 148 C151 114 152 78 154 49 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M274 49 L254 49 C258 78 264 108 261 148 L275 148 C277 114 276 78 274 49 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Pine window sill -->
      <rect x="148" y="168" width="132" height="11" rx="4" fill="#E3B381" stroke="${INK}" stroke-width="2.5"/>
      <line x1="156" y1="172" x2="194" y2="172" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
      <!-- Tiny potted succulent on left sill -->
      <path d="M167 168 L164 155 L180 155 L177 168 Z" fill="#F08A62" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M172 155 C166 151 164 144 169 144 C170 140 174 140 175 144 C180 144 178 151 172 155 Z" fill="#65C262" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Grounding shadow under pine bench -->
      <ellipse cx="214" cy="234" rx="64" ry="8" fill="${SHADOW}"/>
      <!-- Simple handcrafted pine window bench -->
      <path d="M166 202 L162 232 M176 202 L174 226 M262 202 L266 232 M252 202 L254 226" stroke="#C8915E" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M166 202 L162 232 M176 202 L174 226 M262 202 L266 232 M252 202 L254 226" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="163" y="198" width="102" height="10" rx="3" fill="#D59D69" stroke="${INK}" stroke-width="2.4"/>
      <rect x="155" y="187" width="118" height="14" rx="5.5" fill="#E6B885" stroke="${INK}" stroke-width="2.6"/>
      <path d="M166 192 L202 192" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.52"/>
      <path d="M214 195 Q232 193 248 195 M178 197 L194 197" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }

  if (tier === 1) {
    // win_1: Sunlit Window Daybed - deep cream cushion, gingham pillows, knit throw
    return `
      ${skyMarkup}
      <!-- Warm honey-oak bay window casing -->
      <rect x="158" y="54" width="112" height="118" rx="6" fill="none" stroke="#C98F59" stroke-width="8"/>
      <rect x="153" y="49" width="122" height="127" rx="8" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <rect x="162" y="58" width="104" height="110" rx="4" fill="none" stroke="${INK}" stroke-width="2.1"/>
      <line x1="214" y1="58" x2="214" y2="168" stroke="#C98F59" stroke-width="5"/>
      <line x1="214" y1="58" x2="214" y2="168" stroke="${INK}" stroke-width="2.1"/>
      <line x1="162" y1="112" x2="266" y2="112" stroke="#C98F59" stroke-width="5"/>
      <line x1="162" y1="112" x2="266" y2="112" stroke="${INK}" stroke-width="2.1"/>
      <!-- Soft linen café curtains tied with berry ribbons -->
      <line x1="146" y1="46" x2="282" y2="46" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="146" cy="46" r="4" fill="#D9A16C" stroke="${INK}" stroke-width="2"/>
      <circle cx="282" cy="46" r="4" fill="#D9A16C" stroke="${INK}" stroke-width="2"/>
      <path d="M152 48 L184 48 C178 78 168 102 159 116 C168 130 172 152 170 170 L150 170 C148 130 150 86 152 48 Z" fill="#FFF5E4" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M276 48 L244 48 C250 78 260 102 269 116 C260 130 256 152 258 170 L278 170 C280 130 278 86 276 48 Z" fill="#FFF5E4" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Berry ribbon tie-backs -->
      <rect x="148" y="112" width="15" height="6" rx="3" fill="#FF8CA8" stroke="${INK}" stroke-width="1.8"/>
      <rect x="265" y="112" width="15" height="6" rx="3" fill="#FF8CA8" stroke="${INK}" stroke-width="1.8"/>
      <!-- Grounding shadow under daybed -->
      <ellipse cx="214" cy="235" rx="70" ry="9" fill="${SHADOW}"/>
      <!-- Built-in paneled cream daybed base with woven baskets -->
      <rect x="150" y="194" width="128" height="39" rx="5" fill="#F3E2C7" stroke="${INK}" stroke-width="2.6"/>
      <rect x="160" y="203" width="48" height="23" rx="4" fill="#DFB07E" stroke="${INK}" stroke-width="2"/>
      <rect x="220" y="203" width="48" height="23" rx="4" fill="#DFB07E" stroke="${INK}" stroke-width="2"/>
      <!-- Woven basket texture & handles -->
      <path d="M166 211 L202 211 M166 218 L202 218 M226 211 L262 211 M226 218 L262 218" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M178 207 Q184 203 190 207 M238 207 Q244 203 250 207" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Deep plush cream mattress cushion -->
      <rect x="146" y="177" width="136" height="21" rx="9.5" fill="#FFF7E8" stroke="${INK}" stroke-width="2.6"/>
      <path d="M158 183 L206 183" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <path d="M178 189 L184 189 M214 189 L220 189 M248 189 L254 189" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Rose-gingham pillow (left) -->
      <g transform="rotate(-12 169 170)">
        <rect x="154" y="156" width="30" height="26" rx="7" fill="#F6C3C9" stroke="${INK}" stroke-width="2.3"/>
        <path d="M164 157 L164 181 M174 157 L174 181 M155 166 L183 166 M155 174 L183 174" stroke="#E58B96" stroke-width="2.2" opacity="0.55"/>
        <rect x="154" y="156" width="30" height="26" rx="7" fill="none" stroke="${INK}" stroke-width="2.3"/>
      </g>
      <!-- Sage round bolster pillow (left-center) -->
      <ellipse cx="195" cy="173" rx="14" ry="11" fill="#B5D3A8" stroke="${INK}" stroke-width="2.3"/>
      <circle cx="195" cy="173" r="2.2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.5"/>
      <!-- Buttercream heart-accent pillow (right) -->
      <g transform="rotate(11 258 169)">
        <rect x="243" y="156" width="30" height="26" rx="7" fill="#FFEAA5" stroke="${INK}" stroke-width="2.3"/>
        <path d="M258 174 C255 171 252 169 252 166.5 C252 164.8 253.5 163.8 255.2 164 C256.4 164.2 257.4 165 258 166 C258.6 165 259.6 164.2 260.8 164 C262.5 163.8 264 164.8 264 166.5 C264 169 261 171 258 174 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <!-- Chunky terracotta knit throw blanket draped over right-center edge -->
      <path d="M214 177 C226 175 244 176 252 183 C256 192 253 207 248 216 C239 218 225 218 218 213 C221 201 217 187 214 177 Z" fill="#E49678" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M225 184 C228 194 227 204 225 212 M235 184 C238 194 237 205 235 213 M244 186 C246 195 245 205 243 212" fill="none" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M222 215 L221 221 M231 217 L231 223 M240 217 L241 223 M247 215 L248 221" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    `;
  }

  if (tier === 2) {
    // win_2: Flower-Box Pastry Sill - blooming strawberry flower box, scalloped café awning, cooling pie & bluebird
    return `
      ${skyMarkup}
      <!-- Window wood frame -->
      <rect x="158" y="54" width="112" height="118" rx="6" fill="none" stroke="#C98F59" stroke-width="8"/>
      <rect x="153" y="49" width="122" height="127" rx="8" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <line x1="214" y1="68" x2="214" y2="168" stroke="#C98F59" stroke-width="5"/>
      <line x1="214" y1="68" x2="214" y2="168" stroke="${INK}" stroke-width="2.1"/>
      <line x1="162" y1="114" x2="266" y2="114" stroke="#C98F59" stroke-width="5"/>
      <line x1="162" y1="114" x2="266" y2="114" stroke="${INK}" stroke-width="2.1"/>
      <!-- Exterior strawberry flower box visible along lower panes -->
      <rect x="163" y="150" width="102" height="18" rx="3" fill="#C98C59" stroke="${INK}" stroke-width="2.2"/>
      <line x1="166" y1="159" x2="262" y2="159" stroke="${GRAIN}" stroke-width="1.3"/>
      <!-- Lush green foliage, white blossoms & plump red strawberries -->
      <path d="M164 152 C164 139 178 136 184 144 C190 134 205 135 210 144 C216 135 231 135 236 144 C244 136 258 138 264 152 Z" fill="#89B96D" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M174 148 C178 140 192 140 196 149 M222 148 C227 140 242 140 248 149" fill="#A6D189" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="176" cy="144" r="3.2" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="176" cy="144" r="1.1" fill="#F5C451"/>
      <circle cx="215" cy="142" r="3.2" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="215" cy="142" r="1.1" fill="#F5C451"/>
      <circle cx="250" cy="144" r="3.2" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="250" cy="144" r="1.1" fill="#F5C451"/>
      <circle cx="192" cy="149" r="3.4" fill="#E86F7A" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="232" cy="148" r="3.4" fill="#E86F7A" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="204" cy="147" r="2.8" fill="#E86F7A" stroke="${INK}" stroke-width="1.3"/>
      <!-- Scalloped sage-and-cream striped café awning across top -->
      <path d="M148 44 L280 44 L285 68 L143 68 Z" fill="#FFF7E8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Sage green awning stripes -->
      <path d="M166 44 L163 68 L182 68 L184 44 Z" fill="#98C379"/>
      <path d="M204 44 L203 68 L223 68 L223 44 Z" fill="#98C379"/>
      <path d="M244 44 L245 68 L264 68 L261 44 Z" fill="#98C379"/>
      <path d="M148 44 L280 44 L285 68 L143 68 Z" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Scalloped fringe edge -->
      <path d="M143 68 Q153 79 163 68 Q173 79 183 68 Q193 79 203 68 Q213 79 223 68 Q233 79 243 68 Q253 79 263 68 Q274 79 285 68" fill="#98C379" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M143 68 Q153 78 163 68 M183 68 Q193 78 203 68 M223 68 Q233 78 243 68 M263 68 Q274 78 285 68" fill="#FFF7E8" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <line x1="156" y1="49" x2="200" y2="49" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      <!-- Deep interior pastry sill ledge -->
      <rect x="145" y="167" width="138" height="12" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
      <!-- Cooling lattice berry pie on sill -->
      <path d="M174 167 L170 158 L206 158 L202 167 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M168 158 C170 150 206 150 208 158 Z" fill="#E6A358" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M176 154 L184 157 M184 152 L194 157 M194 153 L200 157 M196 153 L188 157 M186 153 L178 157" stroke="#C95968" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M182 146 C180 142 184 139 182 135 M193 145 C191 141 195 138 193 134" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" class="hcr-steam"/>
      <!-- Cheerful little bluebird perched on right sill -->
      <g transform="translate(244, 157)">
        <ellipse cx="0" cy="4" rx="9" ry="6.8" fill="#89B9E0" stroke="${INK}" stroke-width="2"/>
        <path d="M-4 6 Q0 10 5 6" fill="#FFF6E8"/>
        <circle cx="-6" cy="-1" r="5" fill="#89B9E0" stroke="${INK}" stroke-width="2"/>
        <path d="M6 2 L14 -1 L11 6 Z" fill="#6F9FC8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M-11 -1 L-15 0.5 L-11 2 Z" fill="#F2B352" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="-7.5" cy="-1.6" r="1.2" fill="${INK}"/>
      </g>
      <!-- Grounding shadow & cozy paneled bay seat below -->
      <ellipse cx="214" cy="235" rx="70" ry="9" fill="${SHADOW}"/>
      <rect x="148" y="195" width="132" height="38" rx="5" fill="#E8C69B" stroke="${INK}" stroke-width="2.6"/>
      <path d="M168 197 L168 231 M192 197 L192 231 M214 197 L214 231 M236 197 L236 231 M260 197 L260 231" stroke="${GRAIN}" stroke-width="1.4"/>
      <rect x="146" y="179" width="136" height="19" rx="8.5" fill="#FFF7E8" stroke="${INK}" stroke-width="2.5"/>
      <!-- Striped strawberry & sage accent cushions -->
      <ellipse cx="168" cy="186" rx="14" ry="8.5" fill="#F29EA8" stroke="${INK}" stroke-width="2.1"/>
      <ellipse cx="260" cy="186" rx="14" ry="8.5" fill="#A5CA8C" stroke="${INK}" stroke-width="2.1"/>
    `;
  }

  // tier === 3: win_3 - Stargazer Glass Alcove: curved conservatory glass, trailing ivy, brass lanterns, quilt
  const glowOpacity = lighting === 'dusk' ? '0.65' : lighting === 'golden' ? '0.35' : '0.16';
  return `
    <!-- Expansive arched conservatory sky -->
    ${skyMarkup}
    <!-- Curved conservatory arch brass-and-sage mullion lattice -->
    <path d="M151 174 L151 96 C151 54 178 36 214 36 C250 36 277 54 277 96 L277 174 Z" fill="none" stroke="#89A886" stroke-width="8"/>
    <path d="M148 175 L148 96 C148 51 176 32 214 32 C252 32 280 51 280 96 L280 175 Z" fill="none" stroke="${INK}" stroke-width="2.7"/>
    <path d="M155 171 L155 97 C155 57 180 40 214 40 C248 40 273 57 273 97 L273 171 Z" fill="none" stroke="${INK}" stroke-width="2"/>
    <!-- Radial arched conservatory mullions -->
    <path d="M214 40 L214 171 M155 98 L273 98 M155 136 L273 136" stroke="#C9A258" stroke-width="3.6"/>
    <path d="M214 40 L214 171 M155 98 L273 98 M155 136 L273 136" stroke="${INK}" stroke-width="1.6"/>
    <path d="M180 49 Q184 96 184 171 M248 49 Q244 96 244 171" fill="none" stroke="#C9A258" stroke-width="3"/>
    <path d="M180 49 Q184 96 184 171 M248 49 Q244 96 244 171" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <!-- Cascading botanical ivy vines framing the glass arch -->
    <path d="M156 76 C148 94 152 122 146 152 M272 76 C280 94 276 122 282 152 M162 56 Q214 34 266 56" fill="none" stroke="#5A8752" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Left ivy leaves -->
    <path d="M152 68 C144 65 142 74 151 77 Z M158 84 C166 82 167 90 158 92 Z M148 98 C140 97 140 106 149 107 Z M156 116 C164 115 164 124 155 124 Z M147 132 C139 131 140 140 149 140 Z" fill="#82B46B" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Right ivy leaves -->
    <path d="M276 68 C284 65 286 74 277 77 Z M270 84 C262 82 261 90 270 92 Z M280 98 C288 97 288 106 279 107 Z M272 116 C264 115 264 124 273 124 Z M281 132 C289 131 288 140 279 140 Z" fill="#82B46B" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Top ivy buds -->
    <path d="M186 44 C182 36 192 34 194 42 Z M214 38 C210 30 220 30 218 38 Z M242 44 C246 36 236 34 234 42 Z" fill="#98C379" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Three hanging antique brass lanterns with warm glow -->
    <line x1="178" y1="54" x2="178" y2="86" stroke="${INK}" stroke-width="1.6"/>
    <line x1="214" y1="40" x2="214" y2="72" stroke="${INK}" stroke-width="1.6"/>
    <line x1="250" y1="54" x2="250" y2="86" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="178" cy="96" r="15" fill="#FFE494" fill-opacity="${glowOpacity}"/>
    <circle cx="214" cy="82" r="17" fill="#FFE494" fill-opacity="${glowOpacity}"/>
    <circle cx="250" cy="96" r="15" fill="#FFE494" fill-opacity="${glowOpacity}"/>
    ${[
      { x: 178, y: 86 },
      { x: 214, y: 72 },
      { x: 250, y: 86 },
    ]
      .map(
        ({ x, y }) => `
        <path d="M${x - 5} ${y + 3} L${x} ${y - 2} L${x + 5} ${y + 3} Z" fill="#D9A34E" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="${x - 5}" y="${y + 3}" width="10" height="12" rx="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="${x}" cy="${y + 9}" rx="2.2" ry="3.2" fill="#FFCE63"/>
        <line x1="${x - 6}" y1="${y + 15}" x2="${x + 6}" y2="${y + 15}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      `
      )
      .join('')}
    <!-- Grounding shadow under alcove bench -->
    <ellipse cx="214" cy="236" rx="74" ry="9.5" fill="${SHADOW}"/>
    <!-- Curved conservatory alcove base with brass trim -->
    <path d="M144 195 L284 195 L280 233 Q214 240 148 233 Z" fill="#F2E2C9" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M158 205 Q214 211 270 205 M158 221 Q214 227 270 221" fill="none" stroke="#C9A258" stroke-width="2" stroke-linecap="round"/>
    <!-- Ultra-plush velvet-cream cushion -->
    <path d="M142 184 Q214 192 286 184 C288 193 284 200 274 201 Q214 208 154 201 C144 200 140 193 142 184 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="2.6"/>
    <!-- Star-embroidered twilight & honey pillows -->
    <g transform="rotate(-14 166 172)">
      <rect x="150" y="158" width="30" height="26" rx="8" fill="#7D72A6" stroke="${INK}" stroke-width="2.3"/>
      <path d="M165 166 L166.5 169.8 L170.3 171 L166.5 172.2 L165 176 L163.5 172.2 L159.7 171 L163.5 169.8 Z" fill="#FFE68C"/>
    </g>
    <g transform="rotate(13 262 172)">
      <rect x="247" y="158" width="30" height="26" rx="8" fill="#F4C77B" stroke="${INK}" stroke-width="2.3"/>
      <path d="M262 166 L263.4 169.6 L267 170.8 L263.4 172 L262 175.6 L260.6 172 L257 170.8 L260.6 169.6 Z" fill="${CREAM_HI}"/>
    </g>
    <!-- Starlight patchwork quilt draped over center -->
    <path d="M192 186 Q214 188 238 186 L244 224 Q214 230 186 224 Z" fill="#E89FA6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M204 188 L202 225 M226 188 L228 225 M190 202 L240 202 M188 214 L242 214" stroke="${INK}" stroke-width="1.3" opacity="0.55"/>
    <rect x="204" y="202" width="22" height="12" fill="#FFF2C2" opacity="0.78"/>
    <rect x="190" y="202" width="13" height="12" fill="#A5C894" opacity="0.72"/>
    <rect x="227" y="188" width="12" height="14" fill="#A5C894" opacity="0.72"/>
  `;
}

// ============================================================================
// SPOT 2: MEMORY WALL & EAVES (spot_wall) - Tiers 0..3
// ============================================================================

function renderSpotWallArt(tier, lighting) {
  if (tier === 0) {
    // wal_0: Twine Photo Line - jute string with wooden clothespins holding Polaroid memories
    return `
      <!-- Brass wall tacks & gently sagging jute twine -->
      <path d="M24 88 Q82 114 140 86" fill="none" stroke="#A67C52" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M24 88 Q82 114 140 86" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="4 2" opacity="0.5"/>
      <circle cx="24" cy="88" r="3.5" fill="#E5B25D" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="140" cy="86" r="3.5" fill="#E5B25D" stroke="${INK}" stroke-width="1.9"/>
      <!-- Left Polaroid (tilted, coffee & croissant memory) -->
      <g transform="translate(46, 114) rotate(-8)">
        <rect x="-14" y="-17" width="30" height="36" rx="2.5" fill="${SHADOW}" transform="translate(2, 3)"/>
        <rect x="-15" y="-18" width="30" height="36" rx="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-11" y="-14" width="22" height="20" rx="1.5" fill="#FBE5C8" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="-3" cy="-2" r="4.5" fill="#FFF6E8" stroke="${INK}" stroke-width="1.3"/>
        <path d="M3 -1 Q7 -6 10 -1" fill="#E5A257" stroke="${INK}" stroke-width="1.3"/>
        <!-- Clothespin -->
        <rect x="-2.5" y="-24" width="5" height="10" rx="1.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.6"/>
      </g>
      <!-- Center Polaroid (two smiling silhouettes & berry heart) -->
      <g transform="translate(82, 122) rotate(3)">
        <rect x="-15" y="-18" width="32" height="38" rx="2.5" fill="${SHADOW}" transform="translate(2, 3)"/>
        <rect x="-16" y="-19" width="32" height="38" rx="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-12" y="-15" width="24" height="21" rx="1.5" fill="#D8ECFA" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="-5" cy="-1" r="4.2" fill="#F8D2B4" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="5" cy="-1" r="4.2" fill="#E4B188" stroke="${INK}" stroke-width="1.3"/>
        <path d="M0 -8 C-1.5 -9.5 -3.5 -8.5 -3 -6.8 C-2.5 -5.4 0 -4 0 -4 C0 -4 2.5 -5.4 3 -6.8 C3.5 -8.5 1.5 -9.5 0 -8 Z" fill="#E87A88"/>
        <rect x="-2.5" y="-25" width="5" height="10" rx="1.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.6"/>
      </g>
      <!-- Right Polaroid (sunny sprout) -->
      <g transform="translate(118, 112) rotate(8)">
        <rect x="-14" y="-17" width="30" height="36" rx="2.5" fill="${SHADOW}" transform="translate(2, 3)"/>
        <rect x="-15" y="-18" width="30" height="36" rx="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-11" y="-14" width="22" height="20" rx="1.5" fill="#E6F2D9" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="5" cy="-9" r="3" fill="#FFD466"/>
        <path d="M-2 5 L-2 -3 M-2 -2 C-7 -5 -7 -9 -2 -6 M-2 -2 C3 -5 3 -9 -2 -6" fill="#98C379" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="-2.5" y="-24" width="5" height="10" rx="1.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.6"/>
      </g>
    `;
  }

  if (tier === 1) {
    // wal_1: Fairy-Light Zakka Shelf - honey-oak shelf, trailing pothos vine, tea jars, warm bulbs
    const bulbGlow = lighting === 'dusk' ? '0.68' : lighting === 'golden' ? '0.38' : '0.18';
    return `
      <!-- Subtle Polaroid pair tucked neatly above the shelf -->
      <g transform="translate(46, 76) rotate(-6)">
        <rect x="-11" y="-13" width="22" height="26" rx="2" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2"/>
        <rect x="-8" y="-10" width="16" height="14" fill="#FBE5C8" stroke="${INK}" stroke-width="1.1"/>
        <rect x="-5" y="-16" width="10" height="4.5" rx="1" fill="#F29EA8" opacity="0.85"/>
      </g>
      <g transform="translate(118, 74) rotate(7)">
        <rect x="-11" y="-13" width="22" height="26" rx="2" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2"/>
        <rect x="-8" y="-10" width="16" height="14" fill="#DCEEF9" stroke="${INK}" stroke-width="1.1"/>
        <rect x="-5" y="-16" width="10" height="4.5" rx="1" fill="#A9CF8E" opacity="0.85"/>
      </g>
      <!-- Shelf contact shadow -->
      <rect x="24" y="128" width="118" height="8" rx="4" fill="${SHADOW}"/>
      <!-- Scalloped wooden brackets -->
      <path d="M36 125 L36 142 C42 138 46 132 48 125 Z" fill="#C48B57" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M128 125 L128 142 C122 138 118 132 116 125 Z" fill="#C48B57" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Honey-oak floating shelf plank -->
      <rect x="20" y="114" width="124" height="12" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.6"/>
      <line x1="28" y1="118" x2="72" y2="118" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
      <!-- Cream pot & trailing heart-leaf pothos vine -->
      <path d="M32 114 L29 97 L47 97 L44 114 Z" fill="#FFF4E2" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M38 97 C32 88 26 92 26 106 C26 122 22 140 28 158" fill="none" stroke="#629356" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M38 97 C44 86 52 91 49 101" fill="none" stroke="#629356" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="32" cy="91" rx="5.5" ry="4" transform="rotate(-24 32 91)" fill="#8FC070" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="45" cy="91" rx="5.5" ry="4" transform="rotate(20 45 91)" fill="#A3CF86" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="24" cy="112" rx="5" ry="3.8" transform="rotate(-30 24 112)" fill="#8FC070" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="27" cy="129" rx="5.2" ry="3.8" transform="rotate(24 27 129)" fill="#7EB061" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="23" cy="145" rx="4.8" ry="3.5" transform="rotate(-22 23 145)" fill="#98C379" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="29" cy="158" rx="4.2" ry="3.2" transform="rotate(15 29 158)" fill="#A3CF86" stroke="${INK}" stroke-width="1.5"/>
      <!-- Apothecary tea jars (Matcha & Berry) -->
      <rect x="58" y="92" width="18" height="22" rx="5" fill="#E9F4E2" stroke="${INK}" stroke-width="2.1"/>
      <rect x="60" y="100" width="14" height="12" rx="3" fill="#98C379"/>
      <rect x="61" y="87" width="12" height="5.5" rx="1.8" fill="#C9905C" stroke="${INK}" stroke-width="1.8"/>
      <rect x="82" y="96" width="16" height="18" rx="4.5" fill="#FCEAEF" stroke="${INK}" stroke-width="2.1"/>
      <rect x="84" y="103" width="12" height="9" rx="2.5" fill="#E87A88"/>
      <rect x="85" y="91" width="10" height="5" rx="1.6" fill="#C9905C" stroke="${INK}" stroke-width="1.8"/>
      <!-- Stacked recipe books on right -->
      <rect x="104" y="105" width="32" height="9" rx="2.2" fill="#E89D7A" stroke="${INK}" stroke-width="2"/>
      <rect x="108" y="96" width="26" height="9" rx="2.2" fill="#99B9C9" stroke="${INK}" stroke-width="2"/>
      <line x1="112" y1="100.5" x2="128" y2="100.5" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round"/>
      <!-- Draped fairy light wire & 6 warm glowing bulbs -->
      <path d="M24 126 Q52 146 82 134 Q112 146 140 126" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      ${[
        [37, 136],
        [55, 140],
        [74, 136],
        [93, 137],
        [112, 140],
        [128, 134],
      ]
        .map(
          ([bx, by]) => `
          <circle cx="${bx}" cy="${by + 3}" r="9" fill="#FFE494" fill-opacity="${bulbGlow}"/>
          <circle cx="${bx}" cy="${by + 3}" r="3.4" fill="#FFF3B0" stroke="${INK}" stroke-width="1.5"/>
        `
        )
        .join('')}
    `;
  }

  if (tier === 2) {
    // wal_2: Heart Cuckoo & Botanicals - carved wooden heart cuckoo clock and pressed wildflower frames
    return `
      <!-- Left pressed wildflower botanical frame (Chamomile) -->
      <g transform="translate(36, 98)">
        <rect x="-15" y="-21" width="30" height="42" rx="14" fill="${SHADOW}" transform="translate(2, 3)"/>
        <rect x="-15" y="-21" width="30" height="42" rx="14" fill="#D9A16C" stroke="${INK}" stroke-width="2.3"/>
        <rect x="-10.5" y="-16" width="21" height="32" rx="10" fill="#FFF9EE" stroke="${INK}" stroke-width="1.5"/>
        <path d="M0 11 Q-2 0 1 -8 M0 4 C-5 2 -6 -2 -2 -1 M0 2 C5 0 6 -4 2 -3" fill="none" stroke="#75A662" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="1" cy="-9" r="4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="1" cy="-9" r="1.7" fill="#F5C451"/>
      </g>
      <!-- Right pressed wildflower botanical frame (Strawberry Blossom) -->
      <g transform="translate(128, 102)">
        <rect x="-14" y="-19" width="28" height="38" rx="6" fill="${SHADOW}" transform="translate(2, 3)"/>
        <rect x="-14" y="-19" width="28" height="38" rx="6" fill="#C98F59" stroke="${INK}" stroke-width="2.3"/>
        <rect x="-10" y="-15" width="20" height="30" rx="3.5" fill="#FFF9EE" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-2 10 Q1 1 3 -7" fill="none" stroke="#75A662" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="3" cy="-7" r="3.4" fill="#F295A1" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="-3" cy="1" r="2.6" fill="#E86F7A" stroke="${INK}" stroke-width="1.1"/>
        <ellipse cx="4" cy="3" rx="3.5" ry="2.2" transform="rotate(-20 4 3)" fill="#98C379"/>
      </g>
      <!-- Centerpiece: Carved Wooden Heart Cuckoo Clock -->
      <g transform="translate(82, 98)">
        <!-- Hanging chains, brass pinecones & heart pendulum -->
        <line x1="-10" y1="24" x2="-10" y2="54" stroke="${INK}" stroke-width="1.6" stroke-dasharray="2.5 2"/>
        <line x1="10" y1="24" x2="10" y2="50" stroke="${INK}" stroke-width="1.6" stroke-dasharray="2.5 2"/>
        <line x1="0" y1="24" x2="0" y2="47" stroke="${INK}" stroke-width="1.8"/>
        <!-- Brass pinecone weights -->
        <ellipse cx="-10" cy="57" rx="4.2" ry="6.2" fill="#D5984C" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="10" cy="53" rx="4.2" ry="6.2" fill="#D5984C" stroke="${INK}" stroke-width="1.8"/>
        <!-- Swinging berry heart pendulum -->
        <path d="M0 55 C-4 51 -7 49 -7 46.2 C-7 44 -5.2 42.8 -3.3 43.2 C-1.8 43.5 -0.8 44.5 0 45.6 C0.8 44.5 1.8 43.5 3.3 43.2 C5.2 42.8 7 44 7 46.2 C7 49 4 51 0 55 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Clock chalet body shadow & wood house -->
        <path d="M-21 -14 L21 -14 L21 26 L-21 26 Z" fill="${SHADOW}" transform="translate(2.5, 3)"/>
        <path d="M-22 -14 L0 -32 L22 -14 L20 26 L-20 26 Z" fill="#D9A16C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Carved scalloped eaves roof -->
        <path d="M-28 -11 L0 -36 L28 -11 L23 -6 L0 -26 L-23 -6 Z" fill="#B87A4B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Carved berry-rose heart pediment at top -->
        <path d="M0 -31 C-3 -34 -6.5 -35.5 -6.5 -38.5 C-6.5 -40.8 -4.5 -42 -2.6 -41.5 C-1.2 -41.2 -0.4 -40.3 0 -39.3 C0.4 -40.3 1.2 -41.2 2.6 -41.5 C4.5 -42 6.5 -40.8 6.5 -38.5 C6.5 -35.5 3 -34 0 -31 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.8"/>
        <!-- Tiny arched cuckoo door & peeking cream bird -->
        <path d="M-6 -12 C-6 -19 6 -19 6 -12 L6 -6 L-6 -6 Z" fill="#5C4033" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="0" cy="-11" r="3.4" fill="#FFE6A3" stroke="${INK}" stroke-width="1.3"/>
        <path d="M3 -11 L6.2 -10 L3 -9 Z" fill="#E88D4F"/>
        <!-- Clock dial & espresso hands -->
        <circle cx="0" cy="9" r="12.5" fill="#FFF7E8" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="0" cy="9" r="9.4" fill="none" stroke="#E2C7A4" stroke-width="1" stroke-dasharray="1.5 3.4"/>
        <path d="M0 9 L0 2.5 M0 9 L5.2 11.2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="0" cy="9" r="1.8" fill="#E87A88"/>
      </g>
    `;
  }

  // tier === 3: wal_3 - Sunburst Stained-Glass Wall: honey-rose stained glass roundel casting warm rays over album
  const rayOpacity = lighting === 'dusk' ? '0.26' : lighting === 'golden' ? '0.32' : '0.22';
  return `
    <!-- Warm translucent prism rays cast onto the plaster wall -->
    <g opacity="${rayOpacity}">
      <polygon points="82,92 18,162 46,170" fill="#FFE28F"/>
      <polygon points="82,92 64,172 100,172" fill="#F8B4BA"/>
      <polygon points="82,92 118,170 146,160" fill="#FFE28F"/>
    </g>
    <!-- Honey-Rose Stained-Glass Sunburst Roundel -->
    <g transform="translate(82, 92)">
      <circle cx="0" cy="0" r="39" fill="${SHADOW}" transform="translate(2, 3)"/>
      <circle cx="0" cy="0" r="39" fill="#C98F59" stroke="${INK}" stroke-width="2.7"/>
      <circle cx="0" cy="0" r="33.5" fill="#FFF3C4" stroke="${INK}" stroke-width="2.1"/>
      <!-- Leaded honey, rose, peach & sage stained-glass petals -->
      <path d="M0 0 L-12 -31 A33.5 33.5 0 0 1 12 -31 Z" fill="#FFD573" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L12 -31 A33.5 33.5 0 0 1 31 -12 Z" fill="#F6AEB6" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L31 -12 A33.5 33.5 0 0 1 31 12 Z" fill="#F9BE7C" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L31 12 A33.5 33.5 0 0 1 12 31 Z" fill="#BFD9A6" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L12 31 A33.5 33.5 0 0 1 -12 31 Z" fill="#FFD573" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L-12 31 A33.5 33.5 0 0 1 -31 12 Z" fill="#F6AEB6" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L-31 12 A33.5 33.5 0 0 1 -31 -12 Z" fill="#F9BE7C" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 0 L-31 -12 A33.5 33.5 0 0 1 -12 -31 Z" fill="#BFD9A6" stroke="${INK}" stroke-width="1.6"/>
      <!-- Inner sunburst medallion & heart core -->
      <circle cx="0" cy="0" r="15" fill="#FFF6D6" stroke="${INK}" stroke-width="2"/>
      <path d="M0 6.8 C-4.2 3.2 -7.4 0.8 -7.4 -2.2 C-7.4 -4.8 -5.4 -6.4 -3.2 -6 C-1.7 -5.7 -0.6 -4.6 0 -3.4 C0.6 -4.6 1.7 -5.7 3.2 -6 C5.4 -6.4 7.4 -4.8 7.4 -2.2 C7.4 0.8 4.2 3.2 0 6.8 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Glass glint arc -->
      <path d="M-20 -18 A26 26 0 0 1 -6 -25" fill="none" stroke="${CREAM_HI}" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
    </g>
    <!-- Dried floral sprig garlands framing the roundel -->
    <path d="M38 112 C44 128 56 135 66 136 M126 112 C120 128 108 135 98 136" fill="none" stroke="#7BA666" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="44" cy="122" r="3" fill="#F6AEB6" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="120" cy="122" r="3" fill="#F6AEB6" stroke="${INK}" stroke-width="1.3"/>
    <!-- Gilded keepsake ledge & open Couple's Scrapbook Album -->
    <rect x="26" y="156" width="112" height="10" rx="4" fill="#D9A16C" stroke="${INK}" stroke-width="2.4"/>
    <rect x="30" y="160" width="104" height="3" fill="#F4C76E" opacity="0.65"/>
    <!-- Open linen album -->
    <path d="M54 156 L58 139 Q70 135 82 141 Q94 135 106 139 L110 156 Q94 152 82 157 Q70 152 54 156 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    <line x1="82" y1="141" x2="82" y2="157" stroke="${INK}" stroke-width="1.6"/>
    <rect x="63" y="143" width="12" height="9" rx="1" fill="#F6C3C9" stroke="${INK}" stroke-width="1.1"/>
    <path d="M89 145 L101 145 M89 149 L99 149" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round"/>
    <!-- Brass taper candle holder on right of ledge -->
    <rect x="119" y="143" width="6" height="13" rx="1.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M122 142 C119 138 121 134 122 132 C123 134 125 138 122 142 Z" fill="#FFD35B" stroke="${INK}" stroke-width="1.2"/>
    <path d="M116 156 L128 156" stroke="#D9A14C" stroke-width="3" stroke-linecap="round"/>
  `;
}

// ============================================================================
// SPOT 3: BAKING HEARTH (spot_hearth) - Tiers 0..3
// ============================================================================

function renderSpotHearthArt(tier, lighting) {
  const glowOp = lighting === 'dusk' ? '0.68' : lighting === 'golden' ? '0.42' : '0.22';

  if (tier === 0) {
    // hrt_0: Cast-Iron Skillet Stove - compact cream two-burner stove with seasoned pancake skillet
    return `
      <!-- Wall peg rail with wooden spoon & berry potholder -->
      <rect x="298" y="142" width="76" height="8" rx="3" fill="#D59D69" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="316" cy="146" r="2.2" fill="${INK}"/>
      <circle cx="354" cy="146" r="2.2" fill="${INK}"/>
      <!-- Hanging wooden spoon -->
      <line x1="316" y1="147" x2="316" y2="167" stroke="#C98F59" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="316" y1="147" x2="316" y2="167" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="316" cy="171" rx="4.5" ry="6" fill="#D9A16C" stroke="${INK}" stroke-width="1.8"/>
      <!-- Hanging quilted strawberry-pink potholder -->
      <rect x="344" y="151" width="20" height="20" rx="4" fill="#FF9CB5" stroke="${INK}" stroke-width="2"/>
      <path d="M347 156 L361 166 M361 156 L347 166" stroke="${CREAM_HI}" stroke-width="1.3" opacity="0.72"/>
      <!-- Grounding drop-oval -->
      <ellipse cx="338" cy="264" rx="46" ry="8" fill="${SHADOW}"/>
      <!-- Stubby stove legs -->
      <path d="M306 254 L304 263 M370 254 L372 263" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <!-- Compact cream enamel stove body -->
      <rect x="296" y="190" width="84" height="66" rx="8" fill="#FFF9EE" stroke="${INK}" stroke-width="2.7"/>
      <rect x="366" y="193" width="12" height="60" rx="4" fill="#F5E4C8"/>
      <rect x="296" y="190" width="84" height="66" rx="8" fill="none" stroke="${INK}" stroke-width="2.7"/>
      <!-- Top highlight -->
      <line x1="305" y1="196" x2="342" y2="196" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <!-- Control strip & two chunky rotary knobs -->
      <line x1="298" y1="208" x2="378" y2="208" stroke="${INK}" stroke-width="2"/>
      <circle cx="315" cy="200" r="4.2" fill="#F0B97A" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="331" cy="200" r="4.2" fill="#F0B97A" stroke="${INK}" stroke-width="1.8"/>
      <rect x="349" y="196.5" width="18" height="7" rx="3.5" fill="#7AD682" stroke="${INK}" stroke-width="1.6"/>
      <!-- Oven door & glass window -->
      <rect x="306" y="214" width="64" height="34" rx="5" fill="#FFF2DC" stroke="${INK}" stroke-width="2.2"/>
      <line x1="322" y1="219" x2="354" y2="219" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <rect x="315" y="224" width="46" height="18" rx="3.5" fill="#6F5648" stroke="${INK}" stroke-width="1.9"/>
      <rect x="319" y="228" width="38" height="10" rx="2" fill="#FFD15C" fill-opacity="${glowOp}"/>
      <!-- Iron burner grates -->
      <line x1="304" y1="189" x2="338" y2="189" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="346" y1="189" x2="372" y2="189" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Seasoned cast-iron skillet with golden pancake -->
      <path d="M300 183 L336 183 L333 189 L303 189 Z" fill="#59463E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <line x1="291" y1="182" x2="301" y2="184" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="318" cy="182" rx="12" ry="3.2" fill="#FFBE63" stroke="${INK}" stroke-width="1.6"/>
      <rect x="315" y="178.5" width="6" height="3.2" rx="0.8" fill="#FFD95A" stroke="${INK}" stroke-width="1.2"/>
      <path d="M313 175 C311 171 315 168 313 164 M322 174 C320 170 324 167 322 163" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" class="hcr-steam"/>
      <!-- Vibrant mint-teal enamel kettle on back-right burner -->
      <path d="M349 188 C348 178 352 174 360 174 C368 174 372 178 371 188 Z" fill="#5ECBBF" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M352 174 C353 166 367 166 368 174" fill="none" stroke="${INK}" stroke-width="2"/>
      <path d="M370 180 L377 176" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }

  if (tier === 1) {
    // hrt_1: Cottage Brick Bread Oven - rounded whitewashed brick oven glowing with amber warmth
    return `
      <!-- Grounding drop-oval -->
      <ellipse cx="338" cy="266" rx="49" ry="8.5" fill="${SHADOW}"/>
      <!-- Chimney flue rising to eaves with hanging rosemary -->
      <rect x="325" y="98" width="26" height="44" rx="4" fill="#F5E8D5" stroke="${INK}" stroke-width="2.5"/>
      <line x1="327" y1="112" x2="342" y2="112" stroke="#DEC9AE" stroke-width="2"/>
      <line x1="334" y1="124" x2="349" y2="124" stroke="#DEC9AE" stroke-width="2"/>
      <!-- Whitewashed brick dome oven silhouette -->
      <path d="M294 260 L294 188 C294 146 312 128 338 128 C364 128 382 146 382 188 L382 260 Z" fill="#FAF0E0" stroke="${INK}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Scattered hand-inked brick courses -->
      <rect x="303" y="156" width="13" height="6" rx="1.5" fill="#E8D4BC" stroke="${GRAIN}" stroke-width="1"/>
      <rect x="357" y="150" width="13" height="6" rx="1.5" fill="#E8D4BC" stroke="${GRAIN}" stroke-width="1"/>
      <rect x="361" y="176" width="14" height="6" rx="1.5" fill="#E8D4BC" stroke="${GRAIN}" stroke-width="1"/>
      <rect x="300" y="218" width="12" height="6" rx="1.5" fill="#E8D4BC" stroke="${GRAIN}" stroke-width="1"/>
      <!-- Terracotta brick arch around firebox -->
      <path d="M308 206 C308 174 368 174 368 206 L368 214 L308 214 Z" fill="#D58665" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Glowing amber hearth mouth -->
      <path d="M315 212 L315 204 C315 182 361 182 361 204 L361 212 Z" fill="#633A29" stroke="${INK}" stroke-width="2.1"/>
      <ellipse cx="338" cy="204" rx="22" ry="14" fill="#FFCE6B" fill-opacity="${glowOp}"/>
      <!-- Glowing embers & freshly baked scored sourdough loaf -->
      <path d="M321 210 Q328 204 338 209 Q348 204 355 210 Z" fill="#F2944B"/>
      <path d="M325 211 C325 198 351 198 351 211 Z" fill="#DFA059" stroke="${INK}" stroke-width="1.9"/>
      <path d="M333 203 L343 207 M343 203 L333 207" stroke="#FFF1C9" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Hearth stone ledge -->
      <rect x="290" y="210" width="96" height="10" rx="4" fill="#D9B796" stroke="${INK}" stroke-width="2.5"/>
      <!-- Lower firewood storage arch -->
      <path d="M312 260 L312 242 C312 226 364 226 364 242 L364 260 Z" fill="#5A4034" stroke="${INK}" stroke-width="2.3"/>
      <!-- Stacked oak firewood logs -->
      <circle cx="326" cy="253" r="6" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="338" cy="253" r="6" fill="#F2D1A5" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="350" cy="253" r="6" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="332" cy="243" r="5.5" fill="#F2D1A5" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="344" cy="243" r="5.5" fill="#D59A64" stroke="${INK}" stroke-width="1.8"/>
      <!-- Wooden baker's peel leaning on left side -->
      <line x1="296" y1="262" x2="290" y2="196" stroke="#C98F59" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="296" y1="262" x2="290" y2="196" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="290" cy="190" rx="7" ry="9" transform="rotate(-5 290 190)" fill="#E3B381" stroke="${INK}" stroke-width="2"/>
    `;
  }

  if (tier === 2) {
    // hrt_2: Mint Country Baker Range - pastel sage-mint vintage range, copper pots, simmering jam
    return `
      <!-- Cream diamond tile backsplash -->
      <rect x="294" y="138" width="88" height="48" rx="4" fill="#FFF8EC" stroke="${INK}" stroke-width="2.2"/>
      <path d="M294 154 L382 154 M294 170 L382 170 M316 138 L316 186 M338 138 L338 186 M360 138 L360 186" stroke="#E5D6BE" stroke-width="1.3"/>
      <!-- Overhead gleaming copper pot rack -->
      <path d="M292 120 L384 120" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="292" cy="120" r="3" fill="#E09468" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="384" cy="120" r="3" fill="#E09468" stroke="${INK}" stroke-width="1.6"/>
      <!-- Hanging copper pots & whisk -->
      <line x1="312" y1="120" x2="312" y2="132" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="312" cy="144" r="11" fill="#E08E65" stroke="${INK}" stroke-width="2.1"/>
      <circle cx="312" cy="144" r="6.5" fill="#F0B18B" opacity="0.6"/>
      <line x1="340" y1="120" x2="340" y2="135" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="340" cy="145" r="9" fill="#E59A72" stroke="${INK}" stroke-width="2.1"/>
      <path d="M336 141 A5 5 0 0 1 341 139" fill="none" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
      <line x1="365" y1="120" x2="365" y2="136" stroke="${INK}" stroke-width="1.8"/>
      <path d="M365 136 C360 143 361 151 365 153 C369 151 370 143 365 136 Z" fill="none" stroke="#D9A34E" stroke-width="2"/>
      <!-- Grounding shadow -->
      <ellipse cx="338" cy="266" rx="48" ry="8.5" fill="${SHADOW}"/>
      <!-- Rounded vintage range legs -->
      <path d="M302 254 L300 264 M374 254 L376 264" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <!-- Pastel sage-mint vintage baker range body -->
      <rect x="292" y="186" width="92" height="70" rx="8" fill="#B5D3B3" stroke="${INK}" stroke-width="2.7"/>
      <path d="M300 192 L344 192" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
      <!-- Brass front towel bar & oven dials -->
      <rect x="296" y="194" width="84" height="12" rx="4" fill="#FFF7E8" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="309" cy="200" r="3.4" fill="#E5B25D" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="322" cy="200" r="3.4" fill="#E5B25D" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="354" cy="200" r="3.4" fill="#E5B25D" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="367" cy="200" r="3.4" fill="#E5B25D" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="338" cy="200" r="4.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
      <!-- Double cream vintage oven doors -->
      <rect x="299" y="212" width="44" height="36" rx="5" fill="#FFF7E8" stroke="${INK}" stroke-width="2.2"/>
      <rect x="305" y="221" width="32" height="18" rx="3.5" fill="#6F5445" stroke="${INK}" stroke-width="1.8"/>
      <rect x="308" y="224" width="26" height="12" rx="2" fill="#FFCA66" fill-opacity="${glowOp}"/>
      <line x1="308" y1="217" x2="334" y2="217" stroke="#D9A34E" stroke-width="3" stroke-linecap="round"/>
      <rect x="348" y="212" width="30" height="36" rx="5" fill="#FFF7E8" stroke="${INK}" stroke-width="2.2"/>
      <line x1="355" y1="217" x2="371" y2="217" stroke="#D9A34E" stroke-width="3" stroke-linecap="round"/>
      <rect x="354" y="224" width="18" height="16" rx="3" fill="#E6F0DF" stroke="${INK}" stroke-width="1.5"/>
      <!-- Copper pot of simmering ruby strawberry jam on left burner -->
      <path d="M300 186 L302 170 L332 170 L334 186 Z" fill="#E08B62" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="317" cy="170" rx="15" ry="4" fill="#DC5D6F" stroke="${INK}" stroke-width="2"/>
      <circle cx="313" cy="169" r="2.2" fill="#F8A8B3"/>
      <circle cx="322" cy="170" r="1.7" fill="#F8A8B3"/>
      <path d="M312 162 C309 157 315 153 312 148 M322 161 C319 156 325 152 322 147" fill="none" stroke="#F8C2C8" stroke-width="2" stroke-linecap="round" class="hcr-steam"/>
      <!-- Cooling tray of golden brioche buns on right burner -->
      <rect x="344" y="182" width="34" height="4.5" rx="2" fill="#C98F59" stroke="${INK}" stroke-width="1.7"/>
      <path d="M348 182 C348 175 359 175 359 182 Z" fill="#E9A85B" stroke="${INK}" stroke-width="1.7"/>
      <path d="M361 182 C361 175 372 175 372 182 Z" fill="#E9A85B" stroke="${INK}" stroke-width="1.7"/>
    `;
  }

  // tier === 3: hrt_3 - Honey-Tile Jam Hearth: hand-painted honeybee tile arch & ribbon-tied berry jam pantry
  return `
    <!-- Grounding drop-oval -->
    <ellipse cx="338" cy="268" rx="52" ry="9" fill="${SHADOW}"/>
    <!-- Grand scalloped plaster & honey-oak hearth arch -->
    <path d="M288 264 L288 144 C288 106 310 92 338 92 C366 92 388 106 388 144 L388 264 Z" fill="#FFF4E0" stroke="${INK}" stroke-width="2.7" stroke-linejoin="round"/>
    <!-- Hand-painted honey-gold hexagonal tile band inside upper arch -->
    <path d="M296 196 L296 144 C296 114 314 100 338 100 C362 100 380 114 380 144 L380 196 Z" fill="#FBE197" stroke="${INK}" stroke-width="2.1"/>
    <!-- Hand-painted honey tiles & delicate honeybee motif -->
    <path d="M300 132 L376 132 M297 154 L379 154 M318 105 L318 154 M338 100 L338 154 M358 105 L358 154" stroke="#DDA34B" stroke-width="1.3"/>
    <!-- Center painted honeybee medallion -->
    <circle cx="338" cy="117" r="9.5" fill="#FFF9E6" stroke="${INK}" stroke-width="1.7"/>
    <ellipse cx="338" cy="118" rx="4.8" ry="3.4" fill="#F5C451" stroke="${INK}" stroke-width="1.4"/>
    <line x1="337" y1="115" x2="337" y2="121" stroke="${INK}" stroke-width="1.3"/>
    <line x1="340" y1="115" x2="340" y2="121" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="336" cy="113.5" rx="2.5" ry="1.6" fill="#DCEFF7" stroke="${INK}" stroke-width="1"/>
    <!-- Recessed jam pantry shelf across arch -->
    <rect x="294" y="152" width="88" height="7" rx="3" fill="#D59A64" stroke="${INK}" stroke-width="2.1"/>
    <!-- 4 ribbon-tied berry & honey jam jars -->
    ${[
      { x: 303, fill: '#E26A78', lid: '#FFF4E2' },
      { x: 322, fill: '#F4BC54', lid: '#F6C3C9' },
      { x: 342, fill: '#D5647F', lid: '#CBE0BA' },
      { x: 361, fill: '#E88B63', lid: '#FFF4E2' },
    ]
      .map(
        ({ x, fill, lid }) => `
        <rect x="${x}" y="137" width="13" height="15" rx="3.5" fill="${fill}" stroke="${INK}" stroke-width="1.7"/>
        <path d="M${x - 1} 138 Q${x + 6.5} 133 ${x + 14} 138 Z" fill="${lid}" stroke="${INK}" stroke-width="1.5"/>
        <line x1="${x}" y1="139" x2="${x + 13}" y2="139" stroke="#E87A88" stroke-width="1.8"/>
      `
      )
      .join('')}
    <!-- Warm arched brass-framed bakery hearth oven -->
    <rect x="292" y="196" width="92" height="68" rx="6" fill="#F3DEC0" stroke="${INK}" stroke-width="2.5"/>
    <path d="M304 244 L304 218 C304 192 372 192 372 218 L372 244 Z" fill="#683E2B" stroke="#D9A34E" stroke-width="4.5"/>
    <path d="M304 244 L304 218 C304 192 372 192 372 218 L372 244 Z" fill="none" stroke="${INK}" stroke-width="2.2"/>
    <!-- Warm amber baking hearth glow -->
    <ellipse cx="338" cy="224" rx="28" ry="18" fill="#FFE082" fill-opacity="${glowOp}"/>
    <!-- Baking golden brioche & croissants inside -->
    <path d="M314 238 C314 226 334 226 334 238 Z" fill="#E6A156" stroke="${INK}" stroke-width="1.8"/>
    <path d="M339 238 C339 229 360 229 360 238 Z" fill="#EFB86C" stroke="${INK}" stroke-width="1.8"/>
    <!-- Hearth sill with honey pot & copper ladle -->
    <rect x="286" y="188" width="104" height="9.5" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="305" cy="182" rx="7" ry="6.5" fill="#F5C451" stroke="${INK}" stroke-width="1.9"/>
    <line x1="308" y1="176" x2="314" y2="169" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <!-- Fairy bulbs along arch top -->
    <circle cx="312" cy="108" r="2.8" fill="#FFF3B0" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="364" cy="108" r="2.8" fill="#FFF3B0" stroke="${INK}" stroke-width="1.2"/>
    <!-- Lower warming drawer -->
    <rect x="306" y="250" width="64" height="10" rx="3" fill="#E4C197" stroke="${INK}" stroke-width="1.9"/>
    <line x1="330" y1="255" x2="346" y2="255" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  `;
}

// ============================================================================
// SPOT 4: LIVING RUG & LOUNGE (spot_lounge) - Tiers 0..3
// ============================================================================

function renderSpotLoungeArt(tier, lighting) {
  if (tier === 0) {
    // lng_0: Braided Rug & Poufs - woven oval rag rug with plump floor cushions for two
    return `
      <!-- Subtle floor rug shadow -->
      <ellipse cx="258" cy="364" rx="98" ry="44" fill="${SHADOW}"/>
      <!-- Concentric hand-braided oval pastel rag rug -->
      <ellipse cx="258" cy="360" rx="95" ry="42" fill="#FFB282" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="258" cy="360" rx="78" ry="34" fill="#FFF6DC" stroke="${GRAIN}" stroke-width="1.8" stroke-dasharray="7 4"/>
      <ellipse cx="258" cy="360" rx="60" ry="26" fill="#9EE0A8" stroke="${GRAIN}" stroke-width="1.7" stroke-dasharray="6 4"/>
      <ellipse cx="258" cy="360" rx="41" ry="18" fill="#FF9CB5" stroke="${GRAIN}" stroke-width="1.6" stroke-dasharray="5 4"/>
      <ellipse cx="258" cy="360" rx="22" ry="9.5" fill="#FFFDF4" stroke="${GRAIN}" stroke-width="1.5"/>
      <!-- Left floor pouf cushion (strawberry-pink gingham donut pouf with button) -->
      <ellipse cx="212" cy="356" rx="28" ry="13" fill="${SHADOW}"/>
      <path d="M185 349 C185 332 237 332 237 349 C237 360 185 360 185 349 Z" fill="#FFE6EE" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="211" cy="342" rx="25" ry="11" fill="#FF9CB5" stroke="${INK}" stroke-width="2.2"/>
      <path d="M198 334 L198 350 M211 331 L211 353 M224 334 L224 350 M189 342 L233 342" stroke="#FFFDF8" stroke-width="1.8" opacity="0.58"/>
      <circle cx="211" cy="342" r="3.4" fill="#FFD95A" stroke="${INK}" stroke-width="1.6"/>
      <!-- Right floor pouf cushion (warm peach-apricot knit pouf) -->
      <ellipse cx="300" cy="358" rx="28" ry="13" fill="${SHADOW}"/>
      <path d="M273 351 C273 334 325 334 325 351 C325 362 273 362 273 351 Z" fill="#F7A26E" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="299" cy="344" rx="25" ry="11" fill="#FFBC8A" stroke="${INK}" stroke-width="2.2"/>
      <path d="M284 342 Q299 348 314 342" fill="none" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="299" cy="344" r="3.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <!-- Tiny wooden floor tea tray between poufs -->
      <ellipse cx="256" cy="378" rx="18" ry="8" fill="#D59A64" stroke="${INK}" stroke-width="2.1"/>
      <circle cx="249" cy="377" r="3.5" fill="#FFF6E8" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="262" cy="378" r="3.5" fill="#FFF6E8" stroke="${INK}" stroke-width="1.4"/>
    `;
  }

  if (tier === 1) {
    // lng_1: Cloud-Plush Loveseat - overstuffed bouclé loveseat draped with patchwork heart quilt
    return `
      <!-- Soft oval woven rug underneath -->
      <ellipse cx="258" cy="368" rx="102" ry="40" fill="${SHADOW}"/>
      <ellipse cx="258" cy="365" rx="98" ry="38" fill="#F5DFC6" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="258" cy="365" rx="82" ry="30" fill="#FFF5E6" stroke="#DFA49B" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Loveseat grounding shadow & honey-oak bun feet -->
      <ellipse cx="258" cy="365" rx="76" ry="14" fill="${SHADOW}"/>
      <circle cx="195" cy="362" r="5.5" fill="#C98F59" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="321" cy="362" r="5.5" fill="#C98F59" stroke="${INK}" stroke-width="2.2"/>
      <!-- Cloud-plush bouclé scalloped backrest -->
      <path d="M186 322 C182 296 202 282 224 287 C238 278 278 278 292 287 C314 282 334 296 330 322 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M202 296 Q214 290 226 296 M284 295 Q298 290 310 296" fill="none" stroke="${CREAM_HI}" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      <!-- Plush double seat cushions -->
      <rect x="190" y="320" width="68" height="32" rx="14" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
      <rect x="258" y="320" width="68" height="32" rx="14" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
      <!-- Lower base frame -->
      <rect x="184" y="343" width="148" height="18" rx="8" fill="#EFE0CB" stroke="${INK}" stroke-width="2.5"/>
      <!-- Plump rolled bouclé armrests -->
      <path d="M174 326 C174 309 194 309 196 324 L196 356 C196 361 174 361 174 352 Z" fill="#FFF3E0" stroke="${INK}" stroke-width="2.6"/>
      <path d="M342 326 C342 309 322 309 320 324 L320 356 C320 361 342 361 342 352 Z" fill="#FFF3E0" stroke="${INK}" stroke-width="2.6"/>
      <!-- Cozy throw pillow (sage) -->
      <rect x="198" y="302" width="26" height="24" rx="7" transform="rotate(-10 211 314)" fill="#A8CC91" stroke="${INK}" stroke-width="2.2"/>
      <!-- Handmade patchwork heart quilt draped across right arm & cushion -->
      <path d="M280 308 C294 304 324 307 336 318 C341 332 338 352 330 364 C314 368 294 366 284 360 C288 342 284 324 280 308 Z" fill="#F4C5A6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Patchwork squares -->
      <rect x="292" y="314" width="15" height="15" fill="#A9CD92" stroke="${INK}" stroke-width="1.3"/>
      <rect x="307" y="314" width="15" height="15" fill="#FFF2BE" stroke="${INK}" stroke-width="1.3"/>
      <rect x="292" y="329" width="15" height="15" fill="#FFF2BE" stroke="${INK}" stroke-width="1.3"/>
      <rect x="307" y="329" width="15" height="15" fill="#F4A5AE" stroke="${INK}" stroke-width="1.3"/>
      <!-- Stitched berry heart at quilt center -->
      <path d="M307 335 C304 332 301 330 301 327.8 C301 326 302.5 325 304.2 325.3 C305.4 325.5 306.4 326.3 307 327.3 C307.6 326.3 308.6 325.5 309.8 325.3 C311.5 325 313 326 313 327.8 C313 330 310 332 307 335 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.4"/>
    `;
  }

  if (tier === 2) {
    // lng_2: Velvet Vinyl Reading Nest - scalloped berry rug, cozy settee, spinning wooden record player
    return `
      <!-- Scalloped dusty berry-rose & cream medallion rug -->
      <ellipse cx="256" cy="368" rx="108" ry="43" fill="${SHADOW}"/>
      <ellipse cx="256" cy="365" rx="104" ry="41" fill="#E296A0" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="256" cy="365" rx="90" ry="34" fill="#F7E5D0" stroke="#C96F7B" stroke-width="2.2" stroke-dasharray="9 4"/>
      <ellipse cx="256" cy="365" rx="68" ry="25" fill="#EBAAB2" stroke="${INK}" stroke-width="1.5" opacity="0.7"/>
      <ellipse cx="256" cy="365" rx="34" ry="13" fill="#FFF7E8" stroke="#C96F7B" stroke-width="1.5"/>
      <!-- Curved honey-oak & velvet-apricot settee (left-center) -->
      <ellipse cx="242" cy="362" rx="68" ry="12" fill="${SHADOW}"/>
      <path d="M188 352 L183 366 M296 352 L301 366" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Curved wood frame backrest -->
      <path d="M178 328 C178 290 212 282 242 282 C272 282 306 290 306 328 Z" fill="#E9A374" stroke="${INK}" stroke-width="2.6"/>
      <path d="M174 328 C174 286 210 278 242 278 C274 278 310 286 310 328" fill="none" stroke="#C48955" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M174 328 C174 286 210 278 242 278 C274 278 310 286 310 328" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Tufted velvet channels -->
      <path d="M206 292 L206 326 M242 288 L242 326 M278 292 L278 326" stroke="#C87A4F" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Velvet seat cushion & wood rail -->
      <rect x="174" y="324" width="136" height="22" rx="10" fill="#F0B184" stroke="${INK}" stroke-width="2.5"/>
      <rect x="178" y="344" width="128" height="9" rx="3.5" fill="#C98F59" stroke="${INK}" stroke-width="2.3"/>
      <!-- Cream knit bolster pillow -->
      <ellipse cx="196" cy="321" rx="15" ry="9.5" fill="#FFF6E6" stroke="${INK}" stroke-width="2.1"/>
      <path d="M190 315 L190 327 M196 313 L196 329 M202 315 L202 327" stroke="${GRAIN}" stroke-width="1.2"/>
      <!-- Mid-century honey-oak vinyl turntable cabinet (right) -->
      <ellipse cx="342" cy="370" rx="29" ry="7" fill="${SHADOW}"/>
      <path d="M322 356 L318 370 M362 356 L366 370" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="316" y="318" width="52" height="40" rx="5" fill="#D59A64" stroke="${INK}" stroke-width="2.5"/>
      <!-- Stacked pastel vinyl record sleeves in cubby -->
      <rect x="321" y="330" width="42" height="23" rx="2.5" fill="#7D563B" stroke="${INK}" stroke-width="1.8"/>
      <rect x="324" y="332" width="6" height="20" rx="1" fill="#F29EA8" stroke="${INK}" stroke-width="1.1"/>
      <rect x="331" y="332" width="6" height="20" rx="1" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
      <rect x="338" y="332" width="6" height="20" rx="1" fill="#A5CC8F" stroke="${INK}" stroke-width="1.1"/>
      <rect x="345" y="332" width="6" height="20" rx="1" fill="#B5D4EC" stroke="${INK}" stroke-width="1.1"/>
      <!-- Turntable plinth & spinning vinyl disc -->
      <rect x="314" y="311" width="56" height="9" rx="3" fill="#E6B885" stroke="${INK}" stroke-width="2.3"/>
      <g class="hcr-vinyl">
        <ellipse cx="338" cy="310" rx="18" ry="6.2" fill="#3E3235" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="338" cy="310" rx="6" ry="2.2" fill="#E87A88"/>
        <circle cx="338" cy="310" r="1.2" fill="#FFFDF7"/>
      </g>
      <!-- Brass tonearm -->
      <path d="M361 304 L350 310" stroke="#E5B25D" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="362" cy="304" r="2.6" fill="#E5B25D" stroke="${INK}" stroke-width="1.4"/>
      <!-- Floating whimsical music notes -->
      <g class="hcr-music-a" fill="${INK}">
        <path d="M332 296 L332 284 L341 281 L341 293" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="330" cy="296" r="2.4"/>
        <circle cx="339" cy="293" r="2.4"/>
      </g>
      <g class="hcr-music-b" fill="#E87A88">
        <path d="M354 291 L354 281 L360 279" fill="none" stroke="#E87A88" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="352" cy="291" r="2.3"/>
      </g>
    `;
  }

  // tier === 3: lng_3 - Starlight Pillow-Fort Canopy: linen canopy tent strung with warm bulbs & croissant cushions
  const bulbOp = lighting === 'dusk' ? '0.72' : lighting === 'golden' ? '0.42' : '0.2';
  return `
    <!-- Plush scalloped ivory cloud rug -->
    <ellipse cx="260" cy="374" rx="112" ry="43" fill="${SHADOW}"/>
    <ellipse cx="260" cy="370" rx="108" ry="40" fill="#FFF6E6" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="260" cy="370" rx="92" ry="32" fill="#FCEAD8" stroke="#E2B48D" stroke-width="1.8" stroke-dasharray="8 4"/>
    <!-- Interior cozy nest twilight backdrop inside tent -->
    <path d="M174 366 L260 252 L346 366 Z" fill="#F2DFD3" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- Quilted floor mattress inside the pillow-fort -->
    <ellipse cx="260" cy="364" rx="76" ry="23" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
    <path d="M210 364 Q260 374 310 364 M232 350 L232 378 M260 347 L260 381 M288 350 L288 378" stroke="#E4C8AE" stroke-width="1.5" fill="none"/>
    <!-- Left oversized butter-croissant plush cushion -->
    <g transform="translate(216, 353) rotate(-10)">
      <path d="M-19 5 C-21 -5 -12 -12 0 -12 C12 -12 21 -5 19 5 C17 11 10 11 6 7 C2 4 -2 4 -6 7 C-10 11 -17 11 -19 5 Z" fill="#E6A358" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-7 -11 Q-9 -2 -6 6 M7 -11 Q9 -2 6 6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M-4 -7 Q0 -9 4 -7" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    </g>
    <!-- Right oversized butter-croissant plush cushion -->
    <g transform="translate(302, 354) rotate(12)">
      <path d="M-18 5 C-20 -5 -11 -11 0 -11 C11 -11 20 -5 18 5 C16 10 10 10 6 7 C2 4 -2 4 -6 7 C-10 10 -16 10 -18 5 Z" fill="#EFB56E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-6 -10 Q-8 -2 -5 6 M6 -10 Q8 -2 5 6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    </g>
    <!-- Smiling star plush pillow at center back -->
    <g transform="translate(260, 344)">
      <path d="M0 -15 L4.5 -5 L15 -3.5 L7.2 3.8 L9.2 14.5 L0 9.4 L-9.2 14.5 L-7.2 3.8 L-15 -3.5 L-4.5 -5 Z" fill="#FFE27D" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="-3.5" cy="0" r="1.1" fill="${INK}"/>
      <circle cx="3.5" cy="0" r="1.1" fill="${INK}"/>
      <path d="M-1.5 2.5 Q0 4.2 1.5 2.5" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <!-- Parted ivory-linen canopy curtains framing open front entrance -->
    <path d="M260 250 C222 268 186 306 168 368 L194 374 C202 332 222 296 260 272 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M260 250 C298 268 334 306 352 368 L326 374 C318 332 298 296 260 272 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- Blush-rose interior fold shading on drapes -->
    <path d="M180 368 C192 326 214 290 254 268" fill="none" stroke="#ECC6C9" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    <path d="M340 368 C328 326 306 290 266 268" fill="none" stroke="#ECC6C9" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    <!-- Wooden canopy crown ring & finial -->
    <ellipse cx="260" cy="252" rx="14" ry="5" fill="#D9A16C" stroke="${INK}" stroke-width="2.3"/>
    <circle cx="260" cy="246" r="4.5" fill="#FFE27D" stroke="${INK}" stroke-width="2"/>
    <!-- Warm glowing Edison string lights draped along the tent opening -->
    <path d="M192 346 Q216 300 260 272 Q304 300 328 346" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    ${[
      [204, 326],
      [220, 302],
      [239, 285],
      [260, 275],
      [281, 285],
      [300, 302],
      [316, 326],
    ]
      .map(
        ([lx, ly]) => `
        <circle cx="${lx}" cy="${ly}" r="10" fill="#FFE494" fill-opacity="${bulbOp}"/>
        <circle cx="${lx}" cy="${ly}" r="3.4" fill="#FFF3B2" stroke="${INK}" stroke-width="1.5"/>
      `
      )
      .join('')}
  `;
}

// ============================================================================
// COUNTER INTERACTIVE ELEMENTS: PARTNER TRACE TREAT & BUTTER STICKY NOTE
// ============================================================================

function renderPartnerTreatMarkup(treatId) {
  let dish = '';

  if (treatId === 'honey_pancakes') {
    dish = `
      <ellipse cx="96" cy="247" rx="17" ry="5.5" fill="#FFF7EB" stroke="${INK}" stroke-width="2.1"/>
      <rect x="83" y="238" width="26" height="7" rx="3.5" fill="#E29E54" stroke="${INK}" stroke-width="2"/>
      <rect x="84.5" y="232" width="23" height="6.8" rx="3.4" fill="#ECAE65" stroke="${INK}" stroke-width="2"/>
      <rect x="86" y="226" width="20" height="6.5" rx="3.2" fill="#F5C47D" stroke="${INK}" stroke-width="2"/>
      <!-- Glossy honey drip & melting butter pat -->
      <path d="M89 227 C91 231 92 237 94 237 C96 237 96.5 232 98.5 232 C100.5 232 101 239 103 239 C104.5 239 105 231 105 228" fill="#D98332" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="92" y="221.5" width="8.5" height="4.8" rx="1.4" fill="#FFE785" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="104" cy="224" r="3" fill="#E86F7A" stroke="${INK}" stroke-width="1.4"/>
    `;
  } else if (treatId === 'shortcake_slice') {
    dish = `
      <ellipse cx="96" cy="247" rx="17" ry="5.5" fill="#FFF7EB" stroke="${INK}" stroke-width="2.1"/>
      <path d="M82 233 L110 233 L110 245 L82 245 Z" fill="#FCE2AC" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <line x1="83" y1="239" x2="109" y2="239" stroke="#E87A88" stroke-width="3"/>
      <path d="M82 233 L99 224 C104 224 110 228 110 233 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M82 233 Q86.5 237 91 233 Q96 237 101 233 Q105.5 237 110 233" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.7"/>
      <path d="M97 227 C93 226.5 91.5 223 93 219.8 C94.2 217.5 96.8 217 98.5 218 C100.5 219.2 101.5 222.5 100.2 225 C99.5 226.5 98.2 227.2 97 227 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.8"/>
      <path d="M97 217.5 L100 215.5" stroke="#89B96D" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (treatId === 'butter_croissant') {
    dish = `
      <ellipse cx="96" cy="246" rx="17.5" ry="6" fill="#DFAA74" stroke="${INK}" stroke-width="2.1"/>
      <path d="M81 241 C79 233 85 226 96 226 C107 226 113 233 111 241 C109.5 245 104 245.5 101 243 C97.5 240.5 94.5 240.5 91 243 C88 245.5 82.5 245 81 241 Z" fill="#E6A358" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M91 226.5 Q89.5 234 91.5 242 M101 226.5 Q102.5 234 100.5 242" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M93 230 Q96 228.5 99 230" fill="none" stroke="${CREAM_HI}" stroke-width="1.7" stroke-linecap="round" opacity="0.65"/>
    `;
  } else {
    // Default: warm_matcha
    dish = `
      <ellipse cx="95" cy="247" rx="14" ry="4.5" fill="#E6C39A" stroke="${INK}" stroke-width="1.9"/>
      <path d="M105 233 C110.5 233 112.5 235.8 112.5 239.2 C112.5 242.5 110 244.5 104.5 244.5" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 230 L106 230 L104.8 243 C104.5 246.5 101 248 95 248 C89 248 85.5 246.5 85.2 243 Z" fill="#FFF7EA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <ellipse cx="95" cy="230" rx="11" ry="4" fill="#95C175" stroke="${INK}" stroke-width="2"/>
      <!-- Cream latte heart on top -->
      <path d="M95 232.2 C93.5 230.9 92.2 230 92.6 229.1 C93 228.4 94.3 228.5 95 229.4 C95.7 228.5 97 228.4 97.4 229.1 C97.8 230 96.5 230.9 95 232.2 Z" fill="${CREAM_HI}"/>
      <path d="M88.5 236 L88.5 242" stroke="${CREAM_HI}" stroke-width="1.7" stroke-linecap="round" opacity="0.7"/>
    `;
  }

  return `
    <g class="counter-treat" data-action="open-note" style="cursor:pointer">
      <!-- Generous >= 44x44 accessible tap hitbox (keeps barista faces above y=218 clear) -->
      <rect x="72" y="218" width="48" height="44" fill="transparent"/>
      <!-- Rising hand-drawn SVG steam curls -->
      <path d="M91 219 C88 214 94 210 91 205" fill="none" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" class="hcr-steam"/>
      <path d="M99 217 C96 212 102 208 99 203" fill="none" stroke="${CREAM_HI}" stroke-width="1.9" stroke-linecap="round" class="hcr-steam-b"/>
      <path d="M91 219 C88 214 94 210 91 205" fill="none" stroke="${GRAIN}" stroke-width="1.1" stroke-linecap="round" opacity="0.38" class="hcr-steam"/>
      <path d="M99 217 C96 212 102 208 99 203" fill="none" stroke="${GRAIN}" stroke-width="1.1" stroke-linecap="round" opacity="0.35" class="hcr-steam-b"/>
      ${dish}
    </g>
  `;
}

function renderStickyNoteMarkup(isUnread) {
  return `
    <g class="counter-note${isUnread ? ' is-unread' : ''}" data-action="open-note" style="cursor:pointer">
      <!-- Generous tap area (tightened so floor clicks nearby stay walkable) -->
      <rect x="122" y="226" width="36" height="34" fill="transparent"/>
      <g transform="translate(138, 241) rotate(-8)">
        <g class="hcr-note-pad">
          <!-- Paper pad shadow & underside sheets -->
          <rect x="-12" y="-12" width="26" height="26" rx="2.5" fill="${SHADOW}" transform="translate(2, 3)"/>
          <rect x="-12" y="-10" width="26" height="25" rx="2" fill="#EAD075" stroke="${INK}" stroke-width="2"/>
          <!-- Top butter-yellow sticky note with curled corner -->
          <path d="M-13 -13 L13 -13 L13 6 L6 13 L-13 13 Z" fill="#FFF1A8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M6 13 L6 6 L13 6 Z" fill="#EBD071" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Sage washi tape tab -->
          <rect x="-6" y="-16" width="12" height="5" rx="1.2" fill="#A6CE8C" stroke="${INK}" stroke-width="1.4" opacity="0.92"/>
          <!-- Tiny handwritten ink lines -->
          <path d="M-8 -5 L7 -5 M-8 0 L6 0 M-8 5 L2 5" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>
      ${
        isUnread
          ? `
        <!-- Floating berry heart unread badge -->
        <g transform="translate(152, 224)">
          <g class="hcr-unread-badge">
            <circle cx="0" cy="0" r="11" fill="#E87A88" fill-opacity="0.25"/>
            <path d="M0 7.2 C-4.4 3.8 -8.2 1.2 -8.2 -2.2 C-8.2 -5 -6 -6.8 -3.6 -6.4 C-1.9 -6.1 -0.7 -5 0 -3.6 C0.7 -5 1.9 -6.1 3.6 -6.4 C6 -6.8 8.2 -5 8.2 -2.2 C8.2 1.2 4.4 3.8 0 7.2 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M-4.6 -2.4 C-4.6 -3.8 -3.6 -4.5 -2.4 -4.5" fill="none" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
          </g>
        </g>
      `
          : ''
      }
    </g>
  `;
}

// ============================================================================
// SPOT 5: CAFE & TEA COUNTER (spot_counter) - Tiers 0..3
// ============================================================================

function renderSpotCounterArt(tier, options = {}) {
  const { includeInteractive = true, treatId = 'warm_matcha', isUnread = false } = options;

  let baseMarkup = '';

  if (tier === 0) {
    // cnt_0: Gingham Tea Cart - upcycled wooden crate counter, whistling kettle, lace & gingham trim
    baseMarkup = `
      <!-- Grounding drop-oval -->
      <ellipse cx="90" cy="319" rx="74" ry="10" fill="${SHADOW}"/>
      <!-- Rolling caster wheels -->
      <circle cx="34" cy="316" r="6.5" fill="#6E5041" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="34" cy="316" r="2.2" fill="#E5C092"/>
      <circle cx="146" cy="316" r="6.5" fill="#6E5041" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="146" cy="316" r="2.2" fill="#E5C092"/>
      <!-- Upcycled honey-wood crate body -->
      <rect x="20" y="252" width="140" height="60" rx="5" fill="#F0BE82" stroke="${INK}" stroke-width="2.7"/>
      <!-- Recessed lower crate shelf with stacked teacups & honey tin -->
      <rect x="30" y="274" width="120" height="29" rx="3.5" fill="#B57D4E" stroke="${INK}" stroke-width="2.1"/>
      <line x1="20" y1="266" x2="160" y2="266" stroke="${GRAIN}" stroke-width="1.6"/>
      <rect x="40" y="286" width="18" height="16" rx="2.5" fill="#7AD682" stroke="${INK}" stroke-width="1.7"/>
      <rect x="42" y="283" width="14" height="3.5" rx="1" fill="#FFD95A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M74 291 L88 291 L87 302 L75 302 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <path d="M96 291 L110 291 L109 302 L97 302 Z" fill="#FFC2D2" stroke="${INK}" stroke-width="1.6"/>
      <path d="M120 288 L138 288 L136 302 L122 302 Z" fill="#FFD95A" stroke="${INK}" stroke-width="1.7"/>
      <!-- Sunlit wooden countertop slab -->
      <rect x="14" y="240" width="152" height="16" rx="5.5" fill="#F7D09B" stroke="${INK}" stroke-width="2.6"/>
      <line x1="24" y1="244.5" x2="72" y2="244.5" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
      <!-- Strawberry-pink gingham cloth overhang & hand-stitched scalloped cream lace trim -->
      <rect x="18" y="252" width="144" height="11" fill="#FF9CB5" stroke="${INK}" stroke-width="2"/>
      <path d="M30 252 L30 263 M44 252 L44 263 M58 252 L58 263 M72 252 L72 263 M86 252 L86 263 M100 252 L100 263 M114 252 L114 263 M128 252 L128 263 M142 252 L142 263" stroke="#FFFDF8" stroke-width="4.5" opacity="0.62"/>
      <path d="M18 263 Q26 271 34 263 Q42 271 50 263 Q58 271 66 263 Q74 271 82 263 Q90 271 98 263 Q106 271 114 263 Q122 271 130 263 Q138 271 146 263 Q154 271 162 263" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Whistling vibrant mint-teal enamel kettle (left of counter) -->
      <path d="M30 243 C28 227 35 220 48 220 C61 220 68 227 66 243 Z" fill="#5ECBBF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M36 220 C38 208 58 208 60 220" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="48" cy="220" rx="8" ry="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
      <circle cx="48" cy="216.5" r="2.6" fill="#FFD95A" stroke="${INK}" stroke-width="1.5"/>
      <path d="M64 231 L73 224 L74 227 L65 236 Z" fill="#5ECBBF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M38 226 C36 230 36 235 37 238" fill="none" stroke="${CREAM_HI}" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>
      <path d="M75 220 C76 216 80 215 79 211" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" class="hcr-steam"/>
    `;
  } else if (tier === 1) {
    // cnt_1: Honey-Oak Pastry Case - rounded oak bakery counter, glass pastry dome with macarons, chalkboard
    baseMarkup = `
      <!-- Grounding drop-oval -->
      <ellipse cx="90" cy="320" rx="76" ry="10.5" fill="${SHADOW}"/>
      <!-- Rounded slatted honey-oak bakery counter -->
      <rect x="18" y="250" width="144" height="68" rx="10" fill="#D9A16C" stroke="${INK}" stroke-width="2.7"/>
      <!-- Tambour wood slats on rounded left & right edges -->
      <path d="M27 254 L27 314 M35 254 L35 314 M145 254 L145 314 M153 254 L153 314" stroke="${GRAIN}" stroke-width="1.5"/>
      <!-- Cute framed chalkboard menu mounted on front -->
      <rect x="44" y="264" width="92" height="44" rx="5" fill="#C28652" stroke="${INK}" stroke-width="2.3"/>
      <rect x="50" y="270" width="80" height="32" rx="3" fill="#46524B" stroke="${INK}" stroke-width="1.8"/>
      <!-- Chalk doodles: mini heart, croissant curve & menu lines -->
      <path d="M62 288 C59 285 57 283 57 281 C57 279.5 58.3 278.7 59.8 279 C60.8 279.2 61.5 279.9 62 280.8 C62.5 279.9 63.2 279.2 64.2 279 C65.7 278.7 67 279.5 67 281 C67 283 65 285 62 288 Z" fill="none" stroke="#FFF8E2" stroke-width="1.5"/>
      <path d="M74 281 L118 281 M74 289 L110 289 M74 296 L98 296" stroke="#FFF8E2" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>
      <!-- Cream butcher-block countertop -->
      <rect x="14" y="238" width="152" height="17" rx="7" fill="#FFF5E4" stroke="${INK}" stroke-width="2.6"/>
      <line x1="24" y1="242.5" x2="76" y2="242.5" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <!-- Glass pastry cloche dome displaying pastel macarons (left) -->
      <ellipse cx="47" cy="242" rx="24" ry="6" fill="#E3B381" stroke="${INK}" stroke-width="2.2"/>
      <!-- Pastel rose, pistachio & lemon macarons stacked inside -->
      <rect x="33" y="234" width="12" height="6.5" rx="3" fill="#F29EA8" stroke="${INK}" stroke-width="1.5"/>
      <rect x="49" y="234" width="12" height="6.5" rx="3" fill="#A5CC8F" stroke="${INK}" stroke-width="1.5"/>
      <rect x="41" y="227" width="12" height="6.5" rx="3" fill="#FFE285" stroke="${INK}" stroke-width="1.5"/>
      <!-- Translucent glass dome & specular highlight -->
      <path d="M25 241 C25 212 69 212 69 241 Z" fill="#E3F4FA" fill-opacity="0.5" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M33 231 C34 222 40 218 46 218" fill="none" stroke="${CREAM_HI}" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="47" cy="213" r="4" fill="#D9A16C" stroke="${INK}" stroke-width="2"/>
    `;
  } else if (tier === 2) {
    // cnt_2: Copper Matcha & Espresso Bar - copper espresso brewer, bamboo whisk tray, sage & walnut bar
    baseMarkup = `
      <!-- Grounding drop-oval -->
      <ellipse cx="90" cy="320" rx="76" ry="10.5" fill="${SHADOW}"/>
      <!-- Vintage sage-green paneled espresso bar cabinet -->
      <rect x="18" y="250" width="144" height="68" rx="8" fill="#89A886" stroke="${INK}" stroke-width="2.7"/>
      <rect x="27" y="261" width="54" height="47" rx="5" fill="#7B9B78" stroke="${INK}" stroke-width="2"/>
      <rect x="89" y="261" width="64" height="47" rx="5" fill="#7B9B78" stroke="${INK}" stroke-width="2"/>
      <!-- Recessed bamboo matcha whisk tray display in right panel -->
      <rect x="96" y="274" width="50" height="24" rx="4" fill="#637E61" stroke="${INK}" stroke-width="1.8"/>
      <rect x="102" y="292" width="38" height="4" rx="1.5" fill="#DFAA74" stroke="${INK}" stroke-width="1.3"/>
      <!-- Ceramic matcha bowl & bamboo chasen whisk -->
      <path d="M107 283 L121 283 L119 292 L109 292 Z" fill="#FFF4E2" stroke="${INK}" stroke-width="1.6"/>
      <path d="M128 292 L127 280 L135 280 L134 292 Z" fill="#F2D29B" stroke="${INK}" stroke-width="1.5"/>
      <line x1="130" y1="281" x2="130" y2="288" stroke="${GRAIN}" stroke-width="1"/>
      <line x1="132.5" y1="281" x2="132.5" y2="288" stroke="${GRAIN}" stroke-width="1"/>
      <!-- Brass café rail along front -->
      <line x1="28" y1="256" x2="152" y2="256" stroke="#E5B25D" stroke-width="3" stroke-linecap="round"/>
      <!-- Rich walnut countertop slab -->
      <rect x="14" y="238" width="152" height="16" rx="6" fill="#BA8054" stroke="${INK}" stroke-width="2.6"/>
      <line x1="24" y1="242.5" x2="82" y2="242.5" stroke="#E4B387" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
      <!-- Gleaming miniature copper espresso brewer (left) -->
      <rect x="23" y="235" width="46" height="8" rx="2.5" fill="#6E5245" stroke="${INK}" stroke-width="2"/>
      <rect x="26" y="205" width="40" height="31" rx="6" fill="#E08B62" stroke="${INK}" stroke-width="2.5"/>
      <path d="M31 205 C31 197 61 197 61 205 Z" fill="#F0AA82" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="46" cy="197" r="3" fill="#E5B25D" stroke="${INK}" stroke-width="1.7"/>
      <!-- Pressure gauge dial & gleaming highlight -->
      <circle cx="38" cy="216" r="5" fill="#FFF7E8" stroke="${INK}" stroke-width="1.6"/>
      <line x1="38" y1="216" x2="40.5" y2="213.5" stroke="#D95D69" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M31 210 L31 229" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      <!-- Portafilter & tiny espresso demitasse cup -->
      <rect x="46" y="220" width="12" height="5" rx="1.5" fill="#4A352A"/>
      <line x1="56" y1="222.5" x2="67" y2="225" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="47" y="228" width="9" height="8" rx="2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.6"/>
    `;
  } else {
    // tier === 3: cnt_3 - Grand Patisserie Bar: cream marble counter, tiered shortcake stand & fresh peonies
    baseMarkup = `
      <!-- Grounding drop-oval -->
      <ellipse cx="90" cy="321" rx="78" ry="10.5" fill="${SHADOW}"/>
      <!-- Fluted cream-and-blush Parisian patisserie bar base -->
      <rect x="16" y="250" width="148" height="69" rx="10" fill="#FFF4E6" stroke="${INK}" stroke-width="2.7"/>
      <rect x="24" y="261" width="132" height="49" rx="7" fill="#F8D8DC" stroke="${INK}" stroke-width="2.1"/>
      <!-- Fluted panel arches & brass trim -->
      <path d="M46 263 L46 308 M68 263 L68 308 M90 263 L90 308 M112 263 L112 308 M134 263 L134 308" stroke="#E7B3BA" stroke-width="2"/>
      <!-- Brass scalloped garland swag -->
      <path d="M24 266 Q57 279 90 266 Q123 279 156 266" fill="none" stroke="#DFA94C" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="57" cy="274" r="3" fill="#FFE285" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="90" cy="268" r="3.4" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="123" cy="274" r="3" fill="#FFE285" stroke="${INK}" stroke-width="1.3"/>
      <!-- Cream marble countertop with delicate warm veining -->
      <rect x="13" y="237" width="154" height="17" rx="7.5" fill="#FFFDF9" stroke="${INK}" stroke-width="2.6"/>
      <path d="M28 244 Q42 241 56 247 M102 242 Q118 246 134 242" fill="none" stroke="#E4D8CC" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="16" y="251" width="148" height="3.5" fill="#E5B25D" opacity="0.72"/>
      <!-- Cream pitcher overflowing with fresh ruffled pink peonies (far left) -->
      <path d="M20 242 C18 232 21 226 27 226 C33 226 36 232 34 242 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="19" cy="221" rx="6" ry="3.5" transform="rotate(-35 19 221)" fill="#89B96D" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="35" cy="221" rx="6" ry="3.5" transform="rotate(30 35 221)" fill="#98C379" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="23" cy="218" r="6.5" fill="#F295A3" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="31" cy="219" r="6" fill="#F9BFC8" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="27" cy="212" r="6.2" fill="#FFD5DC" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="27" cy="212" r="2.2" fill="#FFE27D"/>
      <!-- Two-tier gold-rimmed porcelain pastry stand with shortcakes & cream puffs -->
      <line x1="56" y1="201" x2="56" y2="241" stroke="#DFA94C" stroke-width="3.2"/>
      <line x1="56" y1="201" x2="56" y2="241" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="56" cy="242" rx="11" ry="3.2" fill="#DFA94C" stroke="${INK}" stroke-width="1.7"/>
      <!-- Bottom porcelain tier -->
      <ellipse cx="56" cy="229" rx="18" ry="4.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2"/>
      <rect x="43" y="220" width="11" height="8" rx="2" fill="#FCE2AC" stroke="${INK}" stroke-width="1.5"/>
      <path d="M43 220 L54 220" stroke="${CREAM_HI}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="48.5" cy="218" r="2.4" fill="#E86F7A" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="64" cy="224" r="5" fill="#F2B872" stroke="${INK}" stroke-width="1.5"/>
      <path d="M60 223 Q64 219 68 223" fill="${CREAM_HI}"/>
      <!-- Upper porcelain tier -->
      <ellipse cx="56" cy="212" rx="13.5" ry="3.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.9"/>
      <path d="M49 211 C49 203 63 203 63 211 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="56" cy="203" r="3" fill="#E86F7A" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="56" cy="197" r="2.8" fill="#FFE285" stroke="${INK}" stroke-width="1.5"/>
    `;
  }

  const interactiveMarkup = includeInteractive
    ? `
      ${renderPartnerTreatMarkup(treatId)}
      ${renderStickyNoteMarkup(isUnread)}
    `
    : `
      <!-- Thumbnail-only decorative teacup & cookie (no interactive triggers) -->
      <path d="M90 232 L106 232 L105 242 C104.5 244.5 102 245.5 98 245.5 C94 245.5 91.5 244.5 91 242 Z" fill="#FFF7EA" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="98" cy="232" rx="8" ry="2.8" fill="#95C175" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="128" cy="240" r="7" fill="#E6A358" stroke="${INK}" stroke-width="2"/>
      <circle cx="126" cy="238" r="1.2" fill="${INK}"/>
      <circle cx="131" cy="241" r="1.2" fill="${INK}"/>
    `;

  return `${baseMarkup}${interactiveMarkup}`;
}

// ============================================================================
// ROOM ARCHITECTURAL SHELL (Dynamic Wallpaper, Wainscoting & Flooring)
// ============================================================================

const WAINSCOT_PALETTES = {
  wall_honey_plaster:     { fill: '#CBEAD0', groove: '#9DCBA4', rail: '#FFFDF8', beam: '#E6AE6E', base: '#DDA264' },
  wall_cream_plaster:     { fill: '#CBEAD0', groove: '#9DCBA4', rail: '#FFFDF8', beam: '#E6AE6E', base: '#DDA264' },
  wall_butter_gingham:    { fill: '#FFF0C2', groove: '#E6CF88', rail: '#FFFDF8', beam: '#E8B674', base: '#DFA666' },
  wall_sage_botanical:    { fill: '#CBEAD0', groove: '#9DCBA4', rail: '#FFFDF8', beam: '#C99866', base: '#BF8D5B' },
  wall_strawberry_cream:  { fill: '#FFDCE6', groove: '#F0B2C5', rail: '#FFFDF8', beam: '#E6A486', base: '#DA9578' },
  wall_cottage_brick:     { fill: '#F7DEC8', groove: '#DFBA9C', rail: '#FFFDF8', beam: '#C48458', base: '#B7784D' },
  wall_matcha_stripe:     { fill: '#D4EFBE', groove: '#A5D188', rail: '#FFFDF8', beam: '#C99864', base: '#BC8C58' },
  wall_peach_shoji:       { fill: '#FFE4CE', groove: '#E8BC9A', rail: '#FFFDF8', beam: '#DC9262', base: '#CF8658' },
  wall_starry_midnight:   { fill: '#5F5596', groove: '#483F7A', rail: '#FFF4DC', beam: '#C88D56', base: '#B57B48' },
  wall_lavender_toile:    { fill: '#E7DAF8', groove: '#C5AEDF', rail: '#FFFDF8', beam: '#B79ACA', base: '#9B82BA' },
  wall_sunflower_tile:    { fill: '#FCEAA8', groove: '#E2C46B', rail: '#FFFDF8', beam: '#D9A15C', base: '#C8924C' },
  wall_paris_bistro:      { fill: '#F7D0DA', groove: '#DC9EAE', rail: '#FFF9FA', beam: '#D89AA8', base: '#C78A93' },
  wall_coastal_beadboard: { fill: '#D4F0F4', groove: '#9ACDD6', rail: '#FFFDF9', beam: '#D2B48E', base: '#C2A076' },
  wall_kyoto_shoji:       { fill: '#FDE0E9', groove: '#E2AEC0', rail: '#FFF8FA', beam: '#C88A74', base: '#BA7860' },
  wall_chalet_timber:     { fill: '#E2B892', groove: '#B8845C', rail: '#FFF6E8', beam: '#A66F48', base: '#8F5B3A' },
  wall_santorini_lime:    { fill: '#C8E0F8', groove: '#84B0E2', rail: '#FFFFFF', beam: '#558ED4', base: '#3B78C8' },
  wall_nordic_spruce:     { fill: '#496385', groove: '#334866', rail: '#D8F2E8', beam: '#3B506B', base: '#293550' },
};

function renderRoomShell(uid, roomStyle) {
  const wallId = roomStyle?.wallId || WALLPAPERS[0]?.id || 'wall_honey_plaster';
  const floorId = roomStyle?.floorId || FLOORINGS[0]?.id || 'floor_warm_oak';

  return getCachedRoomShell(`bakery-shell|${uid}|${wallId}|${floorId}`, () => {
    const wallCfg = WALLPAPERS.find((w) => w.id === wallId);
    const isDefaultWall = wallId === 'wall_honey_plaster' || wallId === 'wall_cream_plaster';
    const wingInk = '#3B2820';

    const pal = WAINSCOT_PALETTES[wallId] || {
      fill: wallCfg?.secondary || '#CBEAD0',
      groove: '#9DCBA4',
      rail: '#FFFDF8',
      beam: wallCfg?.trim || '#E6AE6E',
      base: wallCfg?.trim || '#DDA264',
    };

    const beadLines = [];
    for (let gx = WORLD_BLEED.x; gx <= WORLD_BLEED.x + WORLD_BLEED.w; gx += 20) {
      if (gx >= 158 && gx <= 276) continue;
      beadLines.push(`<line x1="${gx}" y1="176" x2="${gx}" y2="230"/>`);
    }

    return `
    <defs>
      <radialGradient id="${uid}-win-glow" cx="214" cy="116" r="196" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFDF8" stop-opacity="0.54"/>
        <stop offset="52%" stop-color="#FFF7D8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#FFF2D8" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}-hutch-oak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F7D09B"/>
        <stop offset="48%" stop-color="#E6AD6B"/>
        <stop offset="100%" stop-color="#C8884A"/>
      </linearGradient>
      <linearGradient id="${uid}-hutch-trim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FBE0B6"/>
        <stop offset="100%" stop-color="#D89858"/>
      </linearGradient>
      <linearGradient id="${uid}-hutch-recess" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#764B34"/>
        <stop offset="55%" stop-color="#8F5D40"/>
        <stop offset="100%" stop-color="#A6704E"/>
      </linearGradient>
      <linearGradient id="${uid}-honey-glow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF7A8"/>
        <stop offset="55%" stop-color="#FFD95A"/>
        <stop offset="100%" stop-color="#F0A830"/>
      </linearGradient>
      <linearGradient id="${uid}-jam-glow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFB2C6"/>
        <stop offset="55%" stop-color="#FF7496"/>
        <stop offset="100%" stop-color="#D84A6E"/>
      </linearGradient>
      <linearGradient id="${uid}-meadow-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5DC6FF"/>
        <stop offset="58%" stop-color="#BCEEFF"/>
        <stop offset="100%" stop-color="#FFF9DC"/>
      </linearGradient>
      <linearGradient id="${uid}-meadow-hill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#88D970"/>
        <stop offset="55%" stop-color="#65C262"/>
        <stop offset="100%" stop-color="#4AA44E"/>
      </linearGradient>
      <linearGradient id="${uid}-terra-pot" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFB088"/>
        <stop offset="48%" stop-color="#F08A62"/>
        <stop offset="100%" stop-color="#CC6844"/>
      </linearGradient>
      <linearGradient id="${uid}-monstera-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8FDB7B"/>
        <stop offset="52%" stop-color="#65C262"/>
        <stop offset="100%" stop-color="#449D4A"/>
      </linearGradient>
      <linearGradient id="${uid}-brass-shine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFF0A0"/>
        <stop offset="50%" stop-color="#F0BD4F"/>
        <stop offset="100%" stop-color="#C48B2E"/>
      </linearGradient>
      <linearGradient id="${uid}-linen-shade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFDF6"/>
        <stop offset="55%" stop-color="#FFF1CE"/>
        <stop offset="100%" stop-color="#F2D79E"/>
      </linearGradient>
    </defs>

    <!-- 1. Crystal-clear full-opacity sunlit wall surface -->
    ${
      isDefaultWall
        ? `
          <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${WORLD_BLEED.horizonY - WORLD_BLEED.topY}" fill="url(#${uid}-wall)"/>
          <!-- Clean luminous daylight glow halo behind the bay window -->
          <rect x="${WORLD_BLEED.x}" y="10" width="${WORLD_BLEED.w}" height="162" fill="url(#${uid}-win-glow)" style="pointer-events:none"/>
          <!-- Subtle crisp corner depth pilasters flanking the main room bay -->
          <rect x="${WORLD_BLEED.x}" y="10" width="${0 - WORLD_BLEED.x}" height="162" fill="#F2C894" fill-opacity="0.14" style="pointer-events:none"/>
          <rect x="400" y="10" width="${WORLD_BLEED.x + WORLD_BLEED.w - 400}" height="162" fill="#F2C894" fill-opacity="0.14" style="pointer-events:none"/>
        `
        : renderWallSurface(wallId, {
            x: WORLD_BLEED.x,
            y: WORLD_BLEED.topY,
            w: WORLD_BLEED.w,
            h: WORLD_BLEED.horizonY - WORLD_BLEED.topY,
          })
    }

    <!-- 2. Crystal-clear full-opacity perspective floor surface (true 3D depth) -->
    ${renderOverscanFloorSurface(floorId)}

    <!-- Subtle crisp architectural shadow bands beneath ceiling beam & above chair rail -->
    <rect x="${WORLD_BLEED.x}" y="10" width="${WORLD_BLEED.w}" height="18" fill="url(#${uid}-ao-beam)" style="pointer-events:none"/>
    <rect x="${WORLD_BLEED.x}" y="156" width="${WORLD_BLEED.w}" height="15" fill="url(#${uid}-ao-up)" style="pointer-events:none"/>
    <!-- Upper overscan cozy ceiling pendants, fairy-string arcs & eucalyptus for tall viewports -->
    <g class="bakery-upper-overscan" pointer-events="none">
      <path d="M-240 -52 Q-20 -18 200 -56 Q420 -18 640 -52" fill="none" stroke="${INK}" stroke-width="1.35" opacity="0.5"/>
      <circle cx="-120" cy="-35" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="0" cy="-37" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="104" cy="-42" r="3.2" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="296" cy="-42" r="3.2" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="400" cy="-37" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="520" cy="-35" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <line x1="78" y1="-220" x2="78" y2="-48" stroke="${INK}" stroke-width="1.6" opacity="0.65"/>
      <path d="M62 -36 C62 -49 94 -49 94 -36 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="78" cy="-34" r="4.5" fill="#FFE680"/>
      <line x1="330" y1="-220" x2="330" y2="-56" stroke="${INK}" stroke-width="1.6" opacity="0.65"/>
      <path d="M316 -44 C316 -57 344 -57 344 -44 Z" fill="#FFB896" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="330" cy="-42" r="4.2" fill="#FFE680"/>
      <path d="M214 -140 Q208 -90 216 -44" fill="none" stroke="#53A854" stroke-width="1.8" opacity="0.8"/>
      <ellipse cx="206" cy="-102" rx="7" ry="4" transform="rotate(-24 206 -102)" fill="#7AD678" stroke="#478C48" stroke-width="1.1"/>
      <ellipse cx="221" cy="-84" rx="7" ry="4" transform="rotate(24 221 -84)" fill="#65C262" stroke="#478C48" stroke-width="1.1"/>
      <ellipse cx="209" cy="-64" rx="6.5" ry="3.8" transform="rotate(-20 209 -64)" fill="#8FDB7B" stroke="#478C48" stroke-width="1.1"/>
    </g>
    <!-- Full-bleed cozy honey-timber ceiling collar beam -->
    <rect x="${WORLD_BLEED.x}" y="-6" width="${WORLD_BLEED.w}" height="16" fill="${pal.beam}"/>
    <line x1="${WORLD_BLEED.x}" y1="-3" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="-3" stroke="#FFF4DC" stroke-width="1.6" opacity="0.52"/>
    <line x1="${WORLD_BLEED.x}" y1="-6" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="-6" stroke="${INK}" stroke-width="2" opacity="0.68"/>
    <line x1="${WORLD_BLEED.x}" y1="10" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="10" stroke="${INK}" stroke-width="2.3" opacity="0.88"/>
    <path d="M-260 2 L-160 2 M24 2 L96 2 M174 3 L248 3 M316 1 L378 1 M520 3 L620 3" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round" opacity="0.38"/>
    <!-- Fresh vibrant pastel mint-sage beadboard wainscoting at full 1.0 crisp opacity -->
    <rect x="${WORLD_BLEED.x}" y="176" width="${WORLD_BLEED.w}" height="54" fill="${pal.fill}"/>
    <g stroke="${pal.groove}" stroke-width="1.45" opacity="0.88">
      ${beadLines.join('')}
    </g>
    <!-- Crisp subtle shadow band beneath chair rail onto beadboard -->
    <rect x="${WORLD_BLEED.x}" y="178.5" width="${WORLD_BLEED.w}" height="11" fill="url(#${uid}-ao-rail)" style="pointer-events:none"/>
    <!-- Bright cream chair rail molding -->
    <rect x="${WORLD_BLEED.x}" y="171" width="${WORLD_BLEED.w}" height="7.5" fill="${pal.rail}"/>
    <line x1="${WORLD_BLEED.x}" y1="173" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="173" stroke="#FFFFFF" stroke-width="1.4" opacity="0.85"/>
    <line x1="${WORLD_BLEED.x}" y1="171" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="171" stroke="${INK}" stroke-width="1.9" opacity="0.78"/>
    <line x1="${WORLD_BLEED.x}" y1="178.5" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="178.5" stroke="${INK}" stroke-width="1.6" opacity="0.7"/>
    <!-- Crisp honey-oak baseboard trim -->
    <rect x="${WORLD_BLEED.x}" y="228" width="${WORLD_BLEED.w}" height="10" fill="${pal.base}"/>
    <line x1="${WORLD_BLEED.x}" y1="230.5" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="230.5" stroke="#FFF4DC" stroke-width="1.4" opacity="0.5"/>
    <line x1="${WORLD_BLEED.x}" y1="228" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="228" stroke="${INK}" stroke-width="1.9" opacity="0.78"/>
    <line x1="${WORLD_BLEED.x}" y1="238" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="238" stroke="${INK}" stroke-width="2.2" opacity="0.88"/>
    <!-- Clean soft baseboard drop shadow onto oak planks (y=238..258) for authentic 3D room depth -->
    <rect x="${WORLD_BLEED.x}" y="238" width="${WORLD_BLEED.w}" height="20" fill="url(#${uid}-ao-down)" style="pointer-events:none"/>

    <!-- Studio Ghibli Storybook Illustrated Side Wings (Wide-Screen Bakery Decor) -->
    <g class="bakery-side-wings" pointer-events="none">
      <!-- LEFT WING (x=-140..-24): Carved Arched-Top Oak Apothecary Bookshelf & Pantry Hutch -->
      <g class="ghibli-bakery-hutch">
        <!-- Floor contact shadow & turned oak bun feet -->
        <ellipse cx="-82" cy="268" rx="60" ry="9" fill="${SHADOW}"/>
        <ellipse cx="-122" cy="264" rx="7.5" ry="5" fill="#C48248" stroke="${wingInk}" stroke-width="1.7"/>
        <ellipse cx="-42" cy="264" rx="7.5" ry="5" fill="#C48248" stroke="${wingInk}" stroke-width="1.7"/>
        <!-- Carved arched-top oak cabinet body -->
        <path d="M-136 262 L-136 108 C-136 72 -114 58 -82 58 C-50 58 -28 72 -28 108 L-28 262 Z"
              fill="url(#${uid}-hutch-oak)" stroke="${wingInk}" stroke-width="2.3" stroke-linejoin="round"/>
        <!-- Arched crown molding & carved floral keystone scroll -->
        <path d="M-140 108 C-140 66 -116 52 -82 52 C-48 52 -24 66 -24 108 L-30 110 C-30 74 -51 61 -82 61 C-113 61 -134 74 -134 110 Z"
              fill="url(#${uid}-hutch-trim)" stroke="${wingInk}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-92 61 Q-82 53 -72 61 Q-82 67 -92 61 Z" fill="#FFF0C8" stroke="${wingInk}" stroke-width="1.4"/>
        <circle cx="-82" cy="60.5" r="2.2" fill="#FFD95A" stroke="${wingInk}" stroke-width="1"/>
        <!-- Subtle woodgrain highlights along stiles -->
        <path d="M-131 124 L-131 248 M-33 124 L-33 248" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round" opacity="0.38"/>

        <!-- Top Arched Shadowed Recessed Shelf (Lively Pastel Cookbooks) -->
        <path d="M-126 144 L-126 108 C-126 82 -108 71 -82 71 C-56 71 -38 82 -38 108 L-38 144 Z"
              fill="url(#${uid}-hutch-recess)" stroke="${wingInk}" stroke-width="1.8"/>
        <!-- Scalloped wooden shelf valance -->
        <path d="M-126 112 Q-115 119 -104 112 Q-93 119 -82 112 Q-71 119 -60 112 Q-49 119 -38 112"
              fill="none" stroke="#F0BE82" stroke-width="2.2" stroke-linecap="round" opacity="0.82"/>
        <!-- Upright & angled cloth-bound pastel cookbooks with gold spine bands & silk ribbons -->
        <rect x="-121" y="109" width="11" height="33" rx="2" fill="#FF7F9A" stroke="${wingInk}" stroke-width="1.5"/>
        <line x1="-120" y1="117" x2="-111" y2="117" stroke="#FFF29C" stroke-width="1.5"/>
        <line x1="-120" y1="134" x2="-111" y2="134" stroke="#FFF29C" stroke-width="1.5"/>
        <rect x="-110" y="113" width="10" height="29" rx="2" fill="#6FD68A" stroke="${wingInk}" stroke-width="1.5"/>
        <line x1="-109" y1="121" x2="-101" y2="121" stroke="#FFF29C" stroke-width="1.4"/>
        <rect x="-100" y="107" width="11" height="35" rx="2" fill="#6CC0FA" stroke="${wingInk}" stroke-width="1.5"/>
        <line x1="-99" y1="115" x2="-90" y2="115" stroke="#FFF29C" stroke-width="1.5"/>
        <line x1="-99" y1="133" x2="-90" y2="133" stroke="#FFF29C" stroke-width="1.5"/>
        <!-- Leaning butter-gold cookbook -->
        <g transform="translate(-80, 126) rotate(14)">
          <rect x="-5" y="-16" width="10" height="31" rx="2" fill="#FFD95A" stroke="${wingInk}" stroke-width="1.5"/>
          <line x1="-4" y1="-8" x2="4" y2="-8" stroke="#FFFDF6" stroke-width="1.4"/>
        </g>
        <!-- Stacked horizontal pastel cookbooks on right side of top shelf -->
        <rect x="-69" y="133" width="27" height="9" rx="2" fill="#C4A0F7" stroke="${wingInk}" stroke-width="1.4"/>
        <rect x="-67" y="124" width="24" height="9" rx="2" fill="#FFF8E8" stroke="${wingInk}" stroke-width="1.4"/>
        <!-- Dangling silk bookmark ribbons curling over shelf ledge -->
        <path d="M-95 142 C-96 149 -99 152 -96 157" fill="none" stroke="#FF7F9A" stroke-width="2" stroke-linecap="round"/>
        <path d="M-56 142 C-54 148 -51 151 -54 156" fill="none" stroke="#FFD95A" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Shelf plank -->
        <rect x="-130" y="142" width="96" height="6.5" rx="2" fill="#F2C48D" stroke="${wingInk}" stroke-width="1.7"/>

        <!-- Middle Shadowed Recessed Shelf (Glowing Honey & Berry Jars + Mint-Teal Ceramic Teapot) -->
        <rect x="-126" y="150" width="88" height="44" rx="4" fill="url(#${uid}-hutch-recess)" stroke="${wingInk}" stroke-width="1.8"/>
        <!-- Jar 1: Sunny Butter Honey Apothecary Jar -->
        <circle cx="-112" cy="179" r="14" fill="#FFE87A" fill-opacity="0.28"/>
        <path d="M-119 172 C-121 177 -121 187 -118 191 L-106 191 C-103 187 -103 177 -105 172 Z"
              fill="url(#${uid}-honey-glow)" stroke="${wingInk}" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="-116" y="166" width="8" height="5.5" rx="1.8" fill="#E09E62" stroke="${wingInk}" stroke-width="1.3"/>
        <rect x="-116.5" y="177" width="9" height="7" rx="1.5" fill="#FFFDF5" stroke="${wingInk}" stroke-width="1"/>
        <path d="M-117 175 L-117 185" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
        <!-- Jar 2: Strawberry Jam Jar with pink gingham lid -->
        <path d="M-100 176 C-101.5 180 -101.5 188 -99 191 L-89 191 C-86.5 188 -86.5 180 -88 176 Z"
              fill="url(#${uid}-jam-glow)" stroke="${wingInk}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-101 175 Q-94 169 -87 175 L-88 178 Q-94 176 -100 178 Z" fill="#FFE2EC" stroke="${wingInk}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M-98 180 L-98 187" stroke="${CREAM_HI}" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
        <!-- Jar 3: Dried Lavender Apothecary Bottle -->
        <rect x="-83" y="170" width="12" height="21" rx="4" fill="#EFE8FC" fill-opacity="0.94" stroke="${wingInk}" stroke-width="1.5"/>
        <path d="M-79 188 L-78 175 M-75 188 L-76 176" stroke="#65C262" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="-78" cy="175" r="2.1" fill="#B28BF5"/>
        <circle cx="-76" cy="178" r="2" fill="#CAAAF9"/>
        <circle cx="-79" cy="180" r="1.9" fill="#B28BF5"/>
        <rect x="-80" y="165" width="6" height="5" rx="1.4" fill="#E09E62" stroke="${wingInk}" stroke-width="1.3"/>
        <!-- Glazed Ceramic Teapot with vibrant mint-teal lid -->
        <g transform="translate(-54, 181)">
          <ellipse cx="0" cy="1" rx="11" ry="9" fill="#FFFDF5" stroke="${wingInk}" stroke-width="1.6"/>
          <path d="M-10 0 C-15 -1 -16 -5 -12 -6" fill="none" stroke="${wingInk}" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M10 -3 C15 -3 15 4 10 4" fill="none" stroke="${wingInk}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M-7 -6 Q0 -11 7 -6 Z" fill="#5ECBBF" stroke="${wingInk}" stroke-width="1.4"/>
          <circle cx="0" cy="-10" r="2.2" fill="#FF8AA6" stroke="${wingInk}" stroke-width="1.2"/>
          <path d="M-6 2 Q0 5 6 2" fill="none" stroke="#5ECBBF" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M-5 -2 A5 4 0 0 1 -1 -5" fill="none" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round" opacity="0.88"/>
        </g>
        <!-- Middle shelf plank -->
        <rect x="-130" y="191" width="96" height="6.5" rx="2" fill="#F2C48D" stroke="${wingInk}" stroke-width="1.7"/>

        <!-- Lower Arched-Panel Cupboard Doors with Brass Teardrop Pulls -->
        <rect x="-126" y="202" width="41" height="52" rx="4.5" fill="#F5CB96" stroke="${wingInk}" stroke-width="1.7"/>
        <path d="M-120 248 L-120 218 C-120 209 -91 209 -91 218 L-91 248 Z" fill="#E8B275" stroke="${wingInk}" stroke-width="1.3"/>
        <rect x="-79" y="202" width="41" height="52" rx="4.5" fill="#F5CB96" stroke="${wingInk}" stroke-width="1.7"/>
        <path d="M-73 248 L-73 218 C-73 209 -44 209 -44 218 L-44 248 Z" fill="#E8B275" stroke="${wingInk}" stroke-width="1.3"/>
        <ellipse cx="-90" cy="228" rx="2.3" ry="3.8" fill="url(#${uid}-brass-shine)" stroke="${wingInk}" stroke-width="1.1"/>
        <ellipse cx="-74" cy="228" rx="2.3" ry="3.8" fill="url(#${uid}-brass-shine)" stroke="${wingInk}" stroke-width="1.1"/>

        <!-- Hanging Tied Dried Chamomile & Herb Bundles on Right Frame Cheek -->
        <g transform="translate(-26, 152)">
          <line x1="-2" y1="0" x2="2" y2="0" stroke="${wingInk}" stroke-width="2" stroke-linecap="round"/>
          <path d="M2 0 C-2 9 -4 20 -2 29 M2 0 C4 10 6 20 5 28 M2 0 C1 11 1 22 2 31" fill="none" stroke="#65C262" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="-1" y="5" width="6" height="3.2" rx="1.2" fill="#FF9CB5" stroke="${wingInk}" stroke-width="1"/>
          <circle cx="-2" cy="28" r="2.6" fill="#FFFDF5" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="-2" cy="28" r="1.1" fill="#FFD95A"/>
          <circle cx="5" cy="26" r="2.5" fill="#FFFDF5" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="5" cy="26" r="1" fill="#FFD95A"/>
          <circle cx="2" cy="31" r="2.4" fill="#CDB5F7" stroke="${wingInk}" stroke-width="0.9"/>
        </g>

        <!-- Cascading Vivid Emerald Pothos Vine Tumbling Down the Oak Arch -->
        <g class="hutch-pothos-vine">
          <path d="M-116 64 C-128 74 -138 96 -136 126 C-134 152 -140 174 -134 196" fill="none" stroke="#479C4A" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-48 64 C-34 74 -26 96 -28 122 C-30 136 -25 148 -28 158" fill="none" stroke="#479C4A" stroke-width="2" stroke-linecap="round"/>
          <path d="M-124 72 C-133 69 -136 79 -126 84 C-122 80 -121 75 -124 72 Z" fill="#65C262" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-135 90 C-145 88 -146 98 -135 103 C-131 99 -131 94 -135 90 Z" fill="#8FDB7B" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-130 110 C-121 107 -119 116 -129 122 C-133 118 -133 113 -130 110 Z" fill="#52B055" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-137 132 C-147 131 -147 141 -136 146 C-132 141 -133 136 -137 132 Z" fill="#7AD06D" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-134 156 C-144 156 -144 166 -133 170 C-129 165 -130 160 -134 156 Z" fill="#9AE285" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-136 180 C-144 182 -143 192 -133 195 C-130 190 -132 184 -136 180 Z" fill="#65C262" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-39 72 C-30 68 -26 78 -36 83 C-41 80 -42 75 -39 72 Z" fill="#7ED470" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-29 94 C-19 92 -19 102 -29 106 C-33 102 -33 97 -29 94 Z" fill="#5CB85B" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-30 118 C-21 117 -21 126 -30 130 C-34 126 -34 121 -30 118 Z" fill="#8FDB7B" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-104 59 C-108 51 -98 48 -93 56 Z M-60 59 C-56 51 -66 48 -71 56 Z" fill="#7AD06D" stroke="${wingInk}" stroke-width="1.3"/>
        </g>
      </g>

      <!-- RIGHT WING (x=422..546): Ornate Ghibli Sunlit Meadow Painting, Potted Monstera & Fern, Arched Brass Lamp -->
      <g class="ghibli-bakery-right-wing">
        <!-- 1. Ornate Carved Wood-Framed Ghibli Sunlit Meadow Landscape Painting -->
        <g class="ghibli-meadow-painting" transform="translate(426, 62)">
          <!-- Hanging picture wire & brass pin -->
          <path d="M18 2 L36 -10 L54 2" fill="none" stroke="${wingInk}" stroke-width="1.4" opacity="0.72"/>
          <circle cx="36" cy="-10" r="2.2" fill="#FFD95A" stroke="${wingInk}" stroke-width="1.1"/>
          <!-- Wall drop shadow -->
          <rect x="3" y="4" width="72" height="84" rx="8" fill="${SHADOW}"/>
          <!-- Carved honey-oak beveled outer frame with gilt inner bead -->
          <rect x="0" y="0" width="72" height="84" rx="7" fill="url(#${uid}-hutch-oak)" stroke="${wingInk}" stroke-width="2.2"/>
          <rect x="6" y="6" width="60" height="72" rx="3.5" fill="#FFFDF6" stroke="#F0BD4F" stroke-width="1.8"/>
          <!-- Inner painted Ghibli landscape -->
          <rect x="10" y="10" width="52" height="64" rx="2" fill="url(#${uid}-meadow-sky)" stroke="${wingInk}" stroke-width="1.3"/>
          <!-- Crisp billowing white cumulus clouds with soft sky-blue undersides -->
          <path d="M14 31 C12 27 17 23 22 25 C25 19 35 19 38 25 C43 24 46 28 43 32 Z" fill="#FFFFFF" stroke="#85CAEE" stroke-width="0.9"/>
          <path d="M15 30 Q28 32 42 30" fill="none" stroke="#D4EFFF" stroke-width="2" stroke-linecap="round"/>
          <path d="M40 24 C42 20 48 19 52 22 C56 20 60 23 59 27 L42 27 Z" fill="#FFFFFF" opacity="0.96"/>
          <!-- Far periwinkle hill & lively spring-emerald meadow hills -->
          <path d="M10 49 Q26 38 44 46 Q54 42 62 47 L62 74 L10 74 Z" fill="#B6CDF5"/>
          <path d="M10 54 Q26 42 44 50 Q54 46 62 51 L62 74 L10 74 Z" fill="#88D970"/>
          <path d="M10 59 Q30 49 50 57 Q57 55 62 58 L62 74 L10 74 Z" fill="url(#${uid}-meadow-hill)"/>
          <!-- Winding cream path & cheerful meadow flowers -->
          <path d="M35 74 Q39 64 46 57" fill="none" stroke="#FFF4CE" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="20" cy="66" r="1.4" fill="#FF9CB5"/>
          <circle cx="28" cy="69" r="1.3" fill="#FFE26B"/>
          <circle cx="54" cy="67" r="1.4" fill="#FFFFFF"/>
          <!-- Tiny red-roofed Ghibli hillside cottage with curling chimney smoke -->
          <g transform="translate(44, 49)">
            <path d="M3 -8 C2 -12 5 -14 4 -17" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.9"/>
            <rect x="2" y="-7" width="3" height="5" fill="#E6C9A8" stroke="${wingInk}" stroke-width="0.8"/>
            <rect x="-6" y="-2" width="12" height="8" rx="0.8" fill="#FFFDF5" stroke="${wingInk}" stroke-width="1.1"/>
            <path d="M-8 -1 L0 -8 L8 -1 Z" fill="#F2635A" stroke="${wingInk}" stroke-width="1.1" stroke-linejoin="round"/>
            <rect x="-2" y="1" width="3.5" height="4" rx="0.5" fill="#FFE46E" stroke="${wingInk}" stroke-width="0.8"/>
          </g>
          <!-- Corner frame rosettes -->
          <circle cx="4.5" cy="4.5" r="2.1" fill="#FFD95A" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="67.5" cy="4.5" r="2.1" fill="#FFD95A" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="4.5" cy="79.5" r="2.1" fill="#FFD95A" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="67.5" cy="79.5" r="2.1" fill="#FFD95A" stroke="${wingInk}" stroke-width="0.9"/>
        </g>

        <!-- 2. Lush Multi-Frond Potted Peach-Terracotta Monstera & Arching Fern -->
        <g class="ghibli-potted-monstera" transform="translate(466, 266)">
          <ellipse cx="0" cy="4" rx="28" ry="7.5" fill="${SHADOW}"/>
          <!-- Feathery arching fern fronds behind -->
          <path d="M-4 -38 C-24 -52 -36 -66 -38 -82" fill="none" stroke="#479C4A" stroke-width="2" stroke-linecap="round"/>
          <path d="M-16 -48 L-24 -46 M-22 -55 L-30 -54 M-28 -63 L-35 -63 M-33 -71 L-40 -72 M-18 -51 L-16 -59 M-25 -59 L-23 -67 M-31 -67 L-29 -75" stroke="#65C262" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M6 -38 C24 -54 34 -70 36 -86" fill="none" stroke="#479C4A" stroke-width="2" stroke-linecap="round"/>
          <path d="M16 -48 L24 -47 M22 -56 L30 -56 M28 -65 L35 -66 M32 -74 L39 -76 M19 -52 L17 -60 M25 -60 L24 -68" stroke="#8FDB7B" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Layered split Monstera stems & shaded veined leaves -->
          <path d="M-6 -34 C-14 -48 -20 -58 -24 -68 M0 -36 C-2 -56 2 -72 6 -86 M8 -34 C18 -46 24 -56 28 -66" fill="none" stroke="#3F8E44" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Left monstera frond -->
          <g transform="translate(-24, -68) rotate(-26)">
            <path d="M0 12 C-14 10 -19 -2 -14 -12 L-7 -9 L-11 -16 C-6 -20 6 -20 11 -16 L7 -9 L14 -12 C19 -2 14 10 0 12 Z"
                  fill="url(#${uid}-monstera-leaf)" stroke="${wingInk}" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M0 10 L0 -15 M0 2 L-8 -2 M0 -4 L-7 -8 M0 2 L8 -2 M0 -4 L7 -8" stroke="#C8F2A8" stroke-width="1.2" stroke-linecap="round" opacity="0.88"/>
          </g>
          <!-- Center-top tall monstera frond -->
          <g transform="translate(6, -86) rotate(8)">
            <path d="M0 14 C-15 11 -21 -2 -15 -14 L-8 -10 L-12 -18 C-6 -22 6 -22 12 -18 L8 -10 L15 -14 C21 -2 15 11 0 14 Z"
                  fill="url(#${uid}-monstera-leaf)" stroke="${wingInk}" stroke-width="1.7" stroke-linejoin="round"/>
            <path d="M0 12 L0 -17 M0 3 L-9 -2 M0 -5 L-8 -9 M0 3 L9 -2 M0 -5 L8 -9" stroke="#C5E69C" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
          </g>
          <!-- Right monstera frond -->
          <g transform="translate(26, -64) rotate(28)">
            <path d="M0 11 C-12 9 -16 -2 -12 -11 L-6 -8 L-9 -14 C-5 -18 5 -18 9 -14 L6 -8 L12 -11 C16 -2 12 9 0 11 Z"
                  fill="url(#${uid}-monstera-leaf)" stroke="${wingInk}" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M0 9 L0 -13 M0 1 L-7 -3 M0 1 L7 -3" stroke="#B7DC8E" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
          </g>
          <!-- Ribbed artisanal terracotta planter & saucer -->
          <ellipse cx="0" cy="1" rx="22" ry="5.5" fill="#B86240" stroke="${wingInk}" stroke-width="1.8"/>
          <path d="M-21 -34 L-16 0 C-15 3 15 3 16 0 L21 -34 Z" fill="url(#${uid}-terra-pot)" stroke="${wingInk}" stroke-width="2" stroke-linejoin="round"/>
          <!-- Decorative pot ribs & warm specular highlight -->
          <path d="M-19 -22 Q0 -18 19 -22 M-18 -11 Q0 -7 18 -11" fill="none" stroke="#8C4429" stroke-width="1.4" opacity="0.55"/>
          <path d="M-14 -30 L-11 -6" stroke="#F8C2A2" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <rect x="-24" y="-40" width="48" height="8" rx="4" fill="url(#${uid}-terra-pot)" stroke="${wingInk}" stroke-width="2"/>
          <line x1="-18" y1="-37" x2="-2" y2="-37" stroke="#FCE0C8" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        </g>

        <!-- 3. Graceful Arched Pleated-Linen Brass Floor Reading Lamp -->
        <g class="ghibli-reading-lamp">
          <!-- Warm radial glow halo bathing the right alcove -->
          <circle cx="514" cy="144" r="46" fill="url(#${uid}-lamp-halo)" opacity="0.68"/>
          <!-- Floor contact shadow & weighted turned brass base -->
          <ellipse cx="534" cy="274" rx="20" ry="6" fill="${SHADOW}"/>
          <path d="M518 272 C518 264 550 264 550 272 Z" fill="url(#${uid}-brass-shine)" stroke="${wingInk}" stroke-width="1.8" stroke-linejoin="round"/>
          <ellipse cx="534" cy="272" rx="16" ry="4.2" fill="url(#${uid}-brass-shine)" stroke="${wingInk}" stroke-width="1.7"/>
          <!-- Graceful arched swan-neck antique brass stem -->
          <path d="M534 268 L534 128 C534 102 512 96 508 118" fill="none" stroke="${wingInk}" stroke-width="5.6" stroke-linecap="round"/>
          <path d="M534 268 L534 128 C534 102 512 96 508 118" fill="none" stroke="url(#${uid}-brass-shine)" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Warm inner shade bounce light & pull-chain tassel -->
          <ellipse cx="508" cy="146" rx="19" ry="5.5" fill="#FFE699" stroke="${wingInk}" stroke-width="1.5"/>
          <line x1="514" y1="146" x2="514" y2="160" stroke="#C88E3B" stroke-width="1.3"/>
          <circle cx="514" cy="162" r="2.2" fill="#E87A88" stroke="${wingInk}" stroke-width="1"/>
          <!-- Scalloped pleated cream-linen bell shade -->
          <path d="M487 146 L496 118 Q508 114 520 118 L529 146 Q518 151 508 148 Q498 151 487 146 Z"
                fill="url(#${uid}-linen-shade)" stroke="${wingInk}" stroke-width="2" stroke-linejoin="round"/>
          <!-- Delicate vertical shade pleats & brass finial -->
          <path d="M498 120 L494 146 M504 118 L502 147 M512 118 L514 147 M518 120 L522 146"
                stroke="#B8915C" stroke-width="1.2" opacity="0.62"/>
          <circle cx="508" cy="115" r="3" fill="url(#${uid}-brass-shine)" stroke="${wingInk}" stroke-width="1.3"/>
        </g>
      </g>
    </g>
  `;
  });
}

// ============================================================================
// BAKERY FLOOR-STANDING VINTAGE JUKEBOX & INTERACTIVE WALL/CORNER PROPS
// ============================================================================

function renderBakeryJukeboxProp(activeTrackId, uid = 'hcr') {
  const isPlaying = Boolean(activeTrackId && activeTrackId !== 'track_none');
  const neonOpacity = isPlaying ? '0.92' : '0.32';
  const glowRadius = isPlaying ? '28' : '22';

  return `
    <g id="bakery-jukebox-prop"
       class="room-jukebox-prop ${isPlaying ? 'is-playing' : 'is-standby'}"
       data-action="tap-jukebox"
       transform="translate(58, 392)"
       role="button"
       tabindex="0"
       aria-label="${isPlaying ? 'Vintage Jukebox playing music' : 'Tap Vintage Jukebox to play music'}"
       style="cursor:pointer">
      <!-- Generous tap area -->
      <rect x="-28" y="-82" width="56" height="90" fill="transparent"/>
      <!-- Grounded floor contact shadow -->
      <ellipse cx="0" cy="4" rx="28" ry="8" fill="${SHADOW}"/>
      <!-- Subtle pulsing floor glow halo when playing -->
      <circle cx="0" cy="-38" r="${glowRadius}" fill="url(#${uid}-lamp-halo)" opacity="${isPlaying ? '0.78' : '0.28'}" style="pointer-events:none"/>
      <!-- Turned brass feet -->
      <rect x="-20" y="-2" width="8" height="6" rx="2" fill="#C9964B" stroke="${INK}" stroke-width="1.6"/>
      <rect x="12" y="-2" width="8" height="6" rx="2" fill="#C9964B" stroke="${INK}" stroke-width="1.6"/>
      <!-- Vintage mahogany cathedral cabinet -->
      <path d="M-23 0 L-23 -48 C-23 -76 23 -76 23 -48 L23 0 Z"
            fill="url(#${uid}-juke-wood)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Inner warm glowing neon arch tubes -->
      <path class="${isPlaying ? 'hcr-juke-glow' : ''}"
            d="M-19 -2 L-19 -47 C-19 -70 19 -70 19 -47 L19 -2"
            fill="none" stroke="url(#${uid}-juke-neon)" stroke-width="5.2" stroke-linecap="round" opacity="${neonOpacity}"/>
      <path d="M-16 -2 L-16 -46 C-16 -66 16 -66 16 -46 L16 -2 Z"
            fill="#FFF3D8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Record showcase arch window with spinning 45rpm vinyl -->
      <path d="M-13 -38 L-13 -48 C-13 -61 13 -61 13 -48 L13 -38 Z"
            fill="#2E262E" stroke="${INK}" stroke-width="1.5"/>
      <g class="${isPlaying ? 'hcr-vinyl-spin' : ''}" style="transform-origin:0px -48px; transform-box:view-box;">
        <circle cx="0" cy="-48" r="8.8" fill="#1F1B22" stroke="#D9A34E" stroke-width="1.2"/>
        <circle cx="0" cy="-48" r="6.2" fill="none" stroke="#4D4350" stroke-width="0.9"/>
        <circle cx="0" cy="-48" r="3.4" fill="${isPlaying ? '#F28594' : '#E5B25D'}"/>
        <circle cx="0" cy="-48" r="1.1" fill="#FFFDF7"/>
      </g>
      <!-- Tonearm resting or on vinyl -->
      <path d="M11 -54 L${isPlaying ? '5 -47' : '11 -42'}" stroke="#E5B25D" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Selector buttons & backlit title strip -->
      <rect x="-13" y="-35" width="26" height="8" rx="2" fill="#FFE79E" stroke="${INK}" stroke-width="1.2"/>
      <line x1="-10" y1="-32" x2="10" y2="-32" stroke="#C97E4B" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="-8" cy="-29" r="1.2" fill="#E87A88"/>
      <circle cx="-3" cy="-29" r="1.2" fill="#98C379"/>
      <circle cx="3" cy="-29" r="1.2" fill="#9BB9D6"/>
      <circle cx="8" cy="-29" r="1.2" fill="#E5B25D"/>
      <!-- Brass cathedral speaker grille -->
      <rect x="-13" y="-23" width="26" height="19" rx="4" fill="#8C593D" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-9 -21 L-9 -6 M-4.5 -22 L-4.5 -6 M0 -22.5 L0 -6 M4.5 -22 L4.5 -6 M9 -21 L9 -6"
            stroke="#E9BD6A" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M-13 -13.5 L13 -13.5" stroke="#FFF4D8" stroke-width="1.2" opacity="0.65"/>
      <!-- Gloss highlight on cabinet shoulder -->
      <path d="M-19 -54 C-17 -62 -10 -67 -4 -68" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>
      <!-- Rising musical notes when playing -->
      ${
        isPlaying
          ? `<g transform="translate(-8, -82)" pointer-events="none">
               <g class="hcr-music-a">
                 <path d="M0 9 L0 -2 L8 -4 L8 7" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                 <ellipse cx="-2" cy="9.5" rx="2.6" ry="1.9" transform="rotate(-18 -2 9.5)" fill="#FFE27A" stroke="${INK}" stroke-width="1.2"/>
                 <ellipse cx="6" cy="7.5" rx="2.6" ry="1.9" transform="rotate(-18 6 7.5)" fill="#FFE27A" stroke="${INK}" stroke-width="1.2"/>
               </g>
             </g>
             <g transform="translate(10, -76)" pointer-events="none">
               <g class="hcr-music-b">
                 <path d="M0 8 L0 -2 Q5 -1 6 3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
                 <ellipse cx="-1.8" cy="8.4" rx="2.3" ry="1.7" transform="rotate(-18 -1.8 8.4)" fill="#F295A3" stroke="${INK}" stroke-width="1.2"/>
               </g>
             </g>`
          : ''
      }
    </g>
  `;
}

function renderBakeryDecorProps() {
  return `
    <!-- Hanging trailing pothos basket (top-left, interactive sway) -->
    <g class="room-prop bakery-hanging-plant" data-action="room-prop" data-prop-id="bakery_plant" transform="translate(26, 26)" role="button" tabindex="0" aria-label="Rustle Hanging Plant" style="cursor:pointer">
      <g class="hcr-prop-sway">
        <line x1="0" y1="-26" x2="0" y2="8" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-12 8 L12 8 L9 22 C8 25 -8 25 -9 22 Z" fill="#F08A62" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <ellipse cx="-10" cy="10" rx="6" ry="3.5" transform="rotate(-28 -10 10)" fill="#65C262" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="10" cy="11" rx="6" ry="3.5" transform="rotate(24 10 11)" fill="#8FDB7B" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="-4" cy="6" rx="5.5" ry="3.2" fill="#77CE6C" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="5" cy="7" rx="5.5" ry="3.2" fill="#9CE588" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-8 14 C-14 26 -10 38 -15 48 M6 14 C12 24 8 34 12 42" fill="none" stroke="#4DA64F" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="-13" cy="28" rx="4.5" ry="2.8" transform="rotate(-30 -13 28)" fill="#65C262" stroke="${INK}" stroke-width="1.1"/>
        <ellipse cx="-14" cy="44" rx="4" ry="2.5" transform="rotate(-15 -14 44)" fill="#8FDB7B" stroke="${INK}" stroke-width="1.1"/>
        <ellipse cx="10" cy="31" rx="4.2" ry="2.6" transform="rotate(25 10 31)" fill="#77CE6C" stroke="${INK}" stroke-width="1.1"/>
      </g>
    </g>

    <!-- Vintage brass pendulum wall clock (interactive chime) -->
    <g class="room-prop bakery-wall-clock" data-action="room-prop" data-prop-id="bakery_clock" transform="translate(132, 52)" role="button" tabindex="0" aria-label="Chime Wall Clock" style="cursor:pointer">
      <rect x="-18" y="-18" width="36" height="48" fill="transparent"/>
      <!-- Swinging brass pendulum -->
      <g class="hcr-pendulum" style="transform-origin:0px 10px; transform-box:view-box;">
        <line x1="0" y1="10" x2="0" y2="23" stroke="#C9964B" stroke-width="2"/>
        <circle cx="0" cy="24" r="4.2" fill="#F2C864" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <!-- Clock case -->
      <circle cx="0" cy="0" r="13.5" fill="#C98F59" stroke="${INK}" stroke-width="2"/>
      <circle cx="0" cy="0" r="10" fill="#FFF9EE" stroke="${INK}" stroke-width="1.4"/>
      <line x1="0" y1="0" x2="0" y2="-6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="4.2" y2="2" stroke="#E87A88" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="1.5" fill="${INK}"/>
      <circle cx="0" cy="-16" r="2.2" fill="#E5B25D" stroke="${INK}" stroke-width="1.2"/>
    </g>
  `;
}

function renderBakeryServiceBell() {
  return `
    <g class="room-prop bakery-service-bell" data-action="room-prop" data-prop-id="bakery_bell" transform="translate(24, 232)" role="button" tabindex="0" aria-label="Ring Counter Bell" style="cursor:pointer">
      <rect x="-13" y="-14" width="26" height="20" fill="transparent"/>
      <ellipse cx="0" cy="2" rx="9" ry="3" fill="#4A352A" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-7.5 1.5 C-7.5 -7 7.5 -7 7.5 1.5 Z" fill="#F4C75C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-3.8 -2.8 A4 3 0 0 1 1 -4.6" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
      <circle cx="0" cy="-5.8" r="1.8" fill="#E5A242" stroke="${INK}" stroke-width="1.1"/>
    </g>
  `;
}

function renderBakeryFloorFig() {
  return `
    <g class="room-prop bakery-floor-fig" data-action="room-prop" data-prop-id="bakery_fig" transform="translate(388, 286)" role="button" tabindex="0" aria-label="Rustle Potted Plant" style="cursor:pointer">
      <ellipse cx="0" cy="2" rx="16" ry="5" fill="${SHADOW}"/>
      <!-- Warm peach-terracotta planter -->
      <path d="M-12 -22 L-10 0 C-10 3 10 3 10 0 L12 -22 Z" fill="#F08A62" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-11 -14 L11 -14 M-10.5 -7 L10.5 -7" stroke="#C76744" stroke-width="1.2"/>
      <!-- Fiddle-leaf fig stem & vivid emerald painted leaves -->
      <g class="hcr-prop-sway" style="transform-origin:0px -22px; transform-box:view-box;">
        <path d="M0 -22 L0 -54" stroke="#6E5041" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="-10" cy="-34" rx="9" ry="5.2" transform="rotate(-28 -10 -34)" fill="#65C262" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="10" cy="-40" rx="9.5" ry="5.4" transform="rotate(24 10 -40)" fill="#8FDB7B" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="-8" cy="-50" rx="8.5" ry="5" transform="rotate(-20 -8 -50)" fill="#77CE6C" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="5" cy="-56" rx="8" ry="4.8" transform="rotate(14 5 -56)" fill="#9CE588" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>
  `;
}

function renderCounterGiftLayer(counterGift) {
  if (!counterGift || counterGift.opened || !(counterGift.wrapped || counterGift.itemId || counterGift.kind)) {
    return '';
  }
  const rawSvg = renderCounterGiftParcelSVG(counterGift, { compact: true });
  const sizedSvg = rawSvg.replace('<svg ', '<svg width="120" height="112" ');
  return `
    <g class="room-counter-gift" data-action="tap-counter-gift" transform="translate(52, 200) scale(0.46)" style="cursor:pointer">
      ${sizedSvg}
    </g>
  `;
}

// ============================================================================
// ATMOSPHERIC LIGHTING OVERLAY (Sunbeams, Dust Motes, Dusk Lamp Halos)
// ============================================================================

function renderLightingAtmosphere(lighting, tiers, uid) {
  if (lighting === 'dusk') {
    const wallHasLights = tiers.spot_wall >= 1;
    const windowHasLanterns = tiers.spot_window === 3;
    const loungeHasCanopy = tiers.spot_lounge === 3;

    return `
      <g class="room-lighting-overlay" pointer-events="none">
        <!-- Cozy twilight indigo wash (full-bleed overscan) -->
        <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#2A2146" fill-opacity="0.22"/>
        <!-- Warm radial #FFE494 lamp halos -->
        <circle cx="338" cy="212" r="76" fill="url(#${uid}-lamp-halo)" opacity="0.88"/>
        <circle cx="96" cy="236" r="64" fill="url(#${uid}-lamp-halo)" opacity="0.65"/>
        ${
          wallHasLights
            ? `<circle cx="82" cy="122" r="68" fill="url(#${uid}-lamp-halo)" opacity="0.8"/>`
            : ''
        }
        ${
          windowHasLanterns
            ? `<circle cx="214" cy="96" r="78" fill="url(#${uid}-lamp-halo)" opacity="0.86"/>`
            : `<circle cx="214" cy="144" r="54" fill="#9BB4E8" fill-opacity="0.1"/>`
        }
        ${
          loungeHasCanopy
            ? `<circle cx="260" cy="312" r="88" fill="url(#${uid}-lamp-halo)" opacity="0.82"/>`
            : ''
        }
        <!-- Subtle drifting warm twilight sparkles inside room -->
        <circle cx="192" cy="176" r="1.8" fill="#FFF3B2" class="hcr-mote-a"/>
        <circle cx="242" cy="204" r="1.5" fill="#FFE494" class="hcr-mote-b"/>
        <circle cx="318" cy="174" r="1.6" fill="#FFE494" class="hcr-mote-c"/>
      </g>
    `;
  }

  const isGolden = lighting === 'golden';
  const beamId = isGolden ? `${uid}-beam-golden` : `${uid}-beam-day`;
  const moteFill = isGolden ? '#FFF0A8' : '#FFFDF2';

  return `
    <g class="room-lighting-overlay" pointer-events="none">
      ${isGolden ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#F29B56" fill-opacity="0.11"/>` : ''}
      <!-- Crisp clean golden diagonal window sunbeams -->
      <polygon points="164,58 268,58 192,436 42,436" fill="url(#${beamId})"/>
      <polygon points="198,64 264,64 282,420 176,420" fill="url(#${beamId})" opacity="0.54"/>
      <!-- Delicate golden four-point sparkles inside the sunbeam -->
      <g fill="#FFF7C4" opacity="0.86">
        <path d="M188 122 L189.4 125.6 L193 127 L189.4 128.4 L188 132 L186.6 128.4 L183 127 L186.6 125.6 Z" class="hcr-mote-a"/>
        <path d="M228 164 L229.1 166.9 L232 168 L229.1 169.1 L228 172 L226.9 169.1 L224 168 L226.9 166.9 Z" class="hcr-mote-b"/>
        <path d="M164 226 L165.3 229.3 L168.6 230.6 L165.3 231.9 L164 235.2 L162.7 231.9 L159.4 230.6 L162.7 229.3 Z" class="hcr-mote-c"/>
        <path d="M214 274 L215 276.6 L217.6 277.6 L215 278.6 L214 281.2 L213 278.6 L210.4 277.6 L213 276.6 Z" class="hcr-mote-a"/>
      </g>
      <!-- Soft golden hearth warmth during golden hour -->
      ${isGolden ? `<circle cx="338" cy="212" r="64" fill="url(#${uid}-lamp-halo)" opacity="0.45"/>` : ''}
      <!-- Gently drifting luminous dust motes inside the sunbeam -->
      <circle cx="186" cy="128" r="2.1" fill="${moteFill}" opacity="0.78" class="hcr-mote-a"/>
      <circle cx="222" cy="156" r="1.6" fill="${moteFill}" opacity="0.65" class="hcr-mote-b"/>
      <circle cx="168" cy="212" r="2.2" fill="${moteFill}" opacity="0.72" class="hcr-mote-c"/>
      <circle cx="204" cy="248" r="1.7" fill="${moteFill}" opacity="0.62" class="hcr-mote-a"/>
      <circle cx="144" cy="296" r="2" fill="${moteFill}" opacity="0.58" class="hcr-mote-b"/>
      <circle cx="236" cy="286" r="1.5" fill="${moteFill}" opacity="0.6" class="hcr-mote-c"/>
      <circle cx="182" cy="342" r="1.8" fill="${moteFill}" opacity="0.52" class="hcr-mote-a"/>
    </g>
  `;
}

// ============================================================================
// EXTRA ROOM LIGHTING OVERLAY (Garden Patio & Starlight Loft)
// ============================================================================

function renderExtraRoomLighting(lighting, roomId, uid) {
  if (lighting === 'dusk') {
    const halos =
      roomId === 'garden'
        ? `
          <circle cx="204" cy="76" r="76" fill="url(#${uid}-lamp-halo)" opacity="0.82"/>
          <circle cx="114" cy="194" r="64" fill="url(#${uid}-lamp-halo)" opacity="0.72"/>
          <circle cx="318" cy="264" r="58" fill="url(#${uid}-lamp-halo)" opacity="0.68"/>
          <circle cx="152" cy="248" r="2.2" fill="#FFF3B2" class="hcr-firefly-a"/>
          <circle cx="272" cy="222" r="2" fill="#FFE494" class="hcr-firefly-b"/>
          <circle cx="218" cy="312" r="1.8" fill="#FFF3B2" class="hcr-firefly-c"/>
        `
        : `
          <circle cx="200" cy="112" r="76" fill="url(#${uid}-lamp-halo)" opacity="0.74"/>
          <circle cx="334" cy="212" r="72" fill="url(#${uid}-lamp-halo)" opacity="0.82"/>
          <circle cx="70" cy="188" r="60" fill="url(#${uid}-lamp-halo)" opacity="0.68"/>
          <circle cx="244" cy="328" r="82" fill="url(#${uid}-lamp-halo)" opacity="0.76"/>
          <circle cx="166" cy="176" r="1.8" fill="#FFF3B2" class="hcr-mote-a"/>
          <circle cx="248" cy="210" r="1.6" fill="#FFE494" class="hcr-mote-b"/>
          <circle cx="306" cy="168" r="1.7" fill="#FFE494" class="hcr-mote-c"/>
        `;

    return `
      <g class="room-lighting-overlay" pointer-events="none">
        <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#2A2146" fill-opacity="0.22"/>
        ${halos}
      </g>
    `;
  }

  const isGolden = lighting === 'golden';
  const beamId = isGolden ? `${uid}-beam-golden` : `${uid}-beam-day`;
  const moteFill = isGolden ? '#FFF0A8' : '#FFFDF2';

  return `
    <g class="room-lighting-overlay" pointer-events="none">
      ${isGolden ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#F29B56" fill-opacity="0.12"/>` : ''}
      <polygon points="144,44 268,44 214,436 52,436" fill="url(#${beamId})" opacity="0.72"/>
      <circle cx="176" cy="138" r="2" fill="${moteFill}" opacity="0.74" class="hcr-mote-a"/>
      <circle cx="232" cy="184" r="1.7" fill="${moteFill}" opacity="0.62" class="hcr-mote-b"/>
      <circle cx="154" cy="272" r="1.9" fill="${moteFill}" opacity="0.58" class="hcr-mote-c"/>
      <circle cx="256" cy="316" r="1.6" fill="${moteFill}" opacity="0.54" class="hcr-mote-a"/>
    </g>
  `;
}

// ============================================================================
// UPGRADE CELEBRATION SPARKLES & CHALK DECOR ANCHOR BADGES
// ============================================================================

function renderUpgradeSparkles(spotId, roomId = 'bakery') {
  const spot = ROOM_SPOTS.find((s) => s.id === spotId && (s.roomId || 'bakery') === roomId);
  if (!spot) return '';
  const { x, y } = spot.anchor;
  return `
    <g class="hcr-upgrade-burst" pointer-events="none" transform="translate(${x}, ${y})">
      <path d="M-38 -26 C-37 -21 -34 -18 -29 -17 C-34 -16 -37 -13 -38 -8 C-39 -13 -42 -16 -47 -17 C-42 -18 -39 -21 -38 -26 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M36 -30 C37 -26 39 -24 43 -23 C39 -22 37 -20 36 -16 C35 -20 33 -22 29 -23 C33 -24 35 -26 36 -30 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <path d="M24 22 C24.8 25.2 26.8 27.2 30 28 C26.8 28.8 24.8 30.8 24 34 C23.2 30.8 21.2 28.8 18 28 C21.2 27.2 23.2 25.2 24 22 Z" fill="#F6AEB6" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

function renderChalkAnchors(decorFilter, roomId = 'bakery') {
  const spots = ROOM_SPOTS.filter((s) => (s.roomId || 'bakery') === roomId);
  return `
    <g class="room-chalk-anchors">
      ${spots.map((spot) => {
        const isActive = decorFilter === spot.id;
        const pillW = Math.max(54, Math.min(78, Math.round(spot.shortLabel.length * 6.2 + 12)));
        const halfW = pillW / 2;
        return `
          <g class="chalk-anchor ${isActive ? 'is-active' : ''}" data-action="select-spot" data-spot-id="${spot.id}" transform="translate(${spot.anchor.x}, ${spot.anchor.y})" style="cursor:pointer">
            <circle cx="0" cy="0" r="27" fill="transparent"/>
            <circle class="hcr-chalk-ring" cx="0" cy="0" r="${isActive ? 23 : 20}" fill="${isActive ? '#FFE494' : CREAM_HI}" fill-opacity="${isActive ? '0.36' : '0.2'}" stroke="${isActive ? '#FFE494' : CREAM_HI}" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="${isActive ? 15.5 : 13.5}" fill="${isActive ? '#FFF3C4' : '#FFFDF7'}" fill-opacity="0.92" stroke="${INK}" stroke-width="2" stroke-dasharray="${isActive ? 'none' : '4 3'}" stroke-linecap="round"/>
            <path d="M0 -6.2 C0.9 -2 2 -0.9 6.2 0 C2 0.9 0.9 2 0 6.2 C-0.9 2 -2 0.9 -6.2 0 C-2 -0.9 -0.9 -2 0 -6.2 Z" fill="${isActive ? '#E87A88' : '#F5C451'}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
            <g transform="translate(0, 24)">
              <rect x="${-halfW}" y="-8.5" width="${pillW}" height="17" rx="8.5" fill="${isActive ? INK : '#FFF9EE'}" stroke="${INK}" stroke-width="1.8"/>
              <text x="0" y="3.4" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${isActive ? '#FFF9EE' : INK}">${spot.shortLabel}</text>
            </g>
          </g>
        `;
      }).join('')}
    </g>
  `;
}

// ============================================================================
// SHARED DEFS BUILDER (Unique prefix per SVG instance prevents ID collisions)
// ============================================================================

function buildSkyGradientStops(lighting) {
  if (lighting === 'dusk') {
    return `
      <stop offset="0%" stop-color="#2F3B88"/>
      <stop offset="52%" stop-color="#6458B0"/>
      <stop offset="100%" stop-color="#D986BC"/>
    `;
  }
  if (lighting === 'golden') {
    return `
      <stop offset="0%" stop-color="#F28C74"/>
      <stop offset="52%" stop-color="#FFC278"/>
      <stop offset="100%" stop-color="#FFF2B4"/>
    `;
  }
  return `
    <stop offset="0%" stop-color="#5DC6FF"/>
    <stop offset="56%" stop-color="#BCEEFF"/>
    <stop offset="100%" stop-color="#FFF9DC"/>
  `;
}

function buildWindowClipPath(windowTier) {
  if (windowTier === 3) {
    return `<path d="M153 173 L153 96 C153 55 179 38 214 38 C249 38 275 55 275 96 L275 173 Z"/>`;
  }
  return `<rect x="160" y="56" width="108" height="114" rx="5"/>`;
}

const DIORAMA_STYLE_CSS = `
    .room-diorama-svg .hcr-cloud-a { animation: hcr-cloud 16s ease-in-out infinite alternate; }
    .room-diorama-svg .hcr-cloud-b { animation: hcr-cloud 22s ease-in-out infinite alternate-reverse; }
    .room-diorama-svg .hcr-mote-a  { animation: hcr-mote 7s ease-in-out infinite; }
    .room-diorama-svg .hcr-mote-b  { animation: hcr-mote 9s ease-in-out 1.4s infinite; }
    .room-diorama-svg .hcr-mote-c  { animation: hcr-mote 8s ease-in-out 2.8s infinite; }
    .room-diorama-svg .hcr-star-a  { animation: hcr-twinkle 3.2s ease-in-out infinite; }
    .room-diorama-svg .hcr-star-b  { animation: hcr-twinkle 4.1s ease-in-out 1s infinite; }
    .room-diorama-svg .hcr-star-c  { animation: hcr-twinkle 3.6s ease-in-out 2s infinite; }
    .room-diorama-svg .hcr-firefly-a { animation: hcr-firefly 4.4s ease-in-out infinite; }
    .room-diorama-svg .hcr-firefly-b { animation: hcr-firefly 5.2s ease-in-out 1.2s infinite; }
    .room-diorama-svg .hcr-firefly-c { animation: hcr-firefly 4.8s ease-in-out 2.3s infinite; }
    .room-diorama-svg .hcr-steam   { animation: hcr-steam 3.2s ease-in-out infinite; }
    .room-diorama-svg .hcr-steam-b { animation: hcr-steam 3.2s ease-in-out 1.5s infinite; }
    .room-diorama-svg .hcr-music-a { animation: hcr-mote 4.5s ease-in-out infinite; }
    .room-diorama-svg .hcr-music-b { animation: hcr-mote 5.2s ease-in-out 1.6s infinite; }
    .room-diorama-svg .hcr-pendulum { animation: hcr-pendulum 2.4s ease-in-out infinite; }
    .room-diorama-svg .hcr-vinyl-spin { animation: hcr-spin 3.8s linear infinite; }
    .room-diorama-svg .hcr-juke-glow { animation: hcr-twinkle 2.2s ease-in-out infinite; }
    .room-diorama-svg .hcr-prop-sway { transform-box: fill-box; transform-origin: center top; animation: hcr-sway 5.2s ease-in-out infinite; }
    .room-diorama-svg .is-prop-bounced { transform-box: fill-box; transform-origin: center; animation: hcr-upgrade-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
    @keyframes hcr-pendulum {
      0%, 100% { transform: rotate(-11deg); }
      50%      { transform: rotate(11deg); }
    }
    @keyframes hcr-spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    @keyframes hcr-sway {
      0%, 100% { transform: rotate(-1.5deg); }
      50%      { transform: rotate(1.8deg); }
    }
    .room-diorama-svg .counter-note.is-unread .hcr-note-pad {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-wiggle 2.4s ease-in-out infinite;
    }
    .room-diorama-svg .counter-note.is-unread .hcr-unread-badge,
    .room-diorama-svg .question-jar-prop.is-unread .hcr-unread-badge {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-badge-bob 1.8s ease-in-out infinite;
    }
    .room-diorama-svg .chalk-anchor .hcr-chalk-ring {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-chalk-pulse 2.2s ease-in-out infinite;
    }
    .room-diorama-svg .room-spot.just-upgraded {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hcr-upgrade-pop 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }
    @keyframes hcr-cloud {
      from { transform: translateX(-6px); }
      to   { transform: translateX(8px); }
    }
    @keyframes hcr-mote {
      0%, 100% { transform: translate(0, 0); opacity: 0.35; }
      50%      { transform: translate(4px, -7px); opacity: 0.9; }
    }
    @keyframes hcr-twinkle {
      0%, 100% { opacity: 0.45; }
      50%      { opacity: 1; }
    }
    @keyframes hcr-firefly {
      0%, 100% { transform: translate(0, 0); opacity: 0.4; }
      50%      { transform: translate(5px, -6px); opacity: 1; }
    }
    @keyframes hcr-steam {
      0%   { transform: translateY(3px); opacity: 0; }
      35%  { opacity: 0.85; }
      100% { transform: translateY(-7px); opacity: 0; }
    }
    @keyframes hcr-wiggle {
      0%, 64%, 100% { transform: rotate(0deg); }
      72%           { transform: rotate(-6deg); }
      80%           { transform: rotate(6deg); }
      88%           { transform: rotate(-3deg); }
    }
    @keyframes hcr-badge-bob {
      0%, 100% { transform: translateY(0) scale(1); }
      50%      { transform: translateY(-4px) scale(1.1); }
    }
    @keyframes hcr-chalk-pulse {
      0%, 100% { transform: scale(0.95); opacity: 0.72; }
      50%      { transform: scale(1.08); opacity: 1; }
    }
    @keyframes hcr-upgrade-pop {
      0%   { transform: scale(0.92); }
      55%  { transform: scale(1.045); }
      100% { transform: scale(1); }
    }
    .room-diorama-svg .ghibli-mote-1    { animation: ghibli-drift-a 9.5s ease-in-out infinite; }
    .room-diorama-svg .ghibli-mote-2    { animation: ghibli-drift-b 11.2s ease-in-out 1.8s infinite; }
    .room-diorama-svg .ghibli-mote-3    { animation: ghibli-drift-a 10.4s ease-in-out 3.6s infinite; }
    .room-diorama-svg .ghibli-steam-1   { animation: ghibli-steam-rise 4.4s ease-in-out infinite; }
    .room-diorama-svg .ghibli-steam-2   { animation: ghibli-steam-rise 5.0s ease-in-out 1.9s infinite; }
    .room-diorama-svg .ghibli-petal-1   { animation: ghibli-petal-fall 11s ease-in-out infinite; }
    .room-diorama-svg .ghibli-petal-2   { animation: ghibli-petal-fall 13s ease-in-out 3.4s infinite; }
    .room-diorama-svg .ghibli-petal-3   { animation: ghibli-petal-fall 12s ease-in-out 6.2s infinite; }
    .room-diorama-svg .ghibli-firefly-1 { animation: ghibli-firefly-glow 5.2s ease-in-out infinite; }
    .room-diorama-svg .ghibli-firefly-2 { animation: ghibli-firefly-glow 6.4s ease-in-out 2.1s infinite; }
    .room-diorama-svg .ghibli-star-1    { animation: ghibli-star-pulse 3.8s ease-in-out infinite; }
    .room-diorama-svg .ghibli-star-2    { animation: ghibli-star-pulse 4.6s ease-in-out 1.5s infinite; }
    @keyframes ghibli-drift-a {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.92); opacity: 0.28; }
      50%      { transform: translate3d(10px, -14px, 0) scale(1.12); opacity: 0.88; }
    }
    @keyframes ghibli-drift-b {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.9); opacity: 0.24; }
      50%      { transform: translate3d(-9px, -15px, 0) scale(1.1); opacity: 0.82; }
    }
    @keyframes ghibli-steam-rise {
      0%   { transform: translate3d(0px, 5px, 0) scale(0.88); opacity: 0; }
      30%  { opacity: 0.62; }
      75%  { opacity: 0.34; }
      100% { transform: translate3d(3px, -18px, 0) scale(1.08); opacity: 0; }
    }
    @keyframes ghibli-petal-fall {
      0%   { transform: translate3d(-14px, -16px, 0) rotate(-18deg); opacity: 0; }
      16%  { opacity: 0.86; }
      52%  { transform: translate3d(10px, 14px, 0) rotate(22deg); opacity: 0.8; }
      84%  { opacity: 0.66; }
      100% { transform: translate3d(-4px, 40px, 0) rotate(52deg); opacity: 0; }
    }
    @keyframes ghibli-firefly-glow {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.76); opacity: 0.22; }
      45%      { transform: translate3d(8px, -10px, 0) scale(1.18); opacity: 0.96; }
      75%      { transform: translate3d(-4px, -14px, 0) scale(0.95); opacity: 0.64; }
    }
    @keyframes ghibli-star-pulse {
      0%, 100% { transform: scale(0.82); opacity: 0.34; }
      50%      { transform: scale(1.18); opacity: 0.94; }
    }
    @media (prefers-reduced-motion: reduce) {
      .room-diorama-svg * { animation: none !important; }
    }
`;

export function ensureDioramaStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-diorama-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-diorama-styles';
  style.textContent = DIORAMA_STYLE_CSS;
  document.head.appendChild(style);
}

ensureDioramaStyles();

function renderBakeryAtmosphereFx(lighting) {
  const isDusk = lighting === 'dusk';
  const moteCore = isDusk ? '#FFE8A0' : lighting === 'golden' ? '#FFF1AD' : '#FFFBE0';
  const moteHalo = isDusk ? '#FFD670' : '#FFE79A';
  const motes = [
    [138, 128, 2.2, 'ghibli-mote-1'],
    [206, 110, 1.9, 'ghibli-mote-2'],
    [252, 162, 2.3, 'ghibli-mote-3'],
    [172, 206, 2.0, 'ghibli-mote-1'],
    [296, 232, 1.8, 'ghibli-mote-2'],
    [118, 294, 2.1, 'ghibli-mote-3'],
    [234, 316, 1.9, 'ghibli-mote-1'],
    [486, 174, 2.0, 'ghibli-mote-2'],
  ];
  return `
    <g class="room-atmosphere-fx bakery-atmosphere-fx" pointer-events="none">
      <!-- Gentle drifting golden dust motes -->
      ${motes
        .map(
          ([mx, my, r, cls]) => `
          <g transform="translate(${mx}, ${my})">
            <g class="${cls}">
              <circle cx="0" cy="0" r="${(r * 2.4).toFixed(1)}" fill="${moteHalo}" fill-opacity="0.22"/>
              <circle cx="0" cy="0" r="${r}" fill="${moteCore}"/>
            </g>
          </g>`
        )
        .join('')}
      <!-- Rising subtle counter tea & hearth kettle steam curls -->
      <g transform="translate(114, 224)">
        <g class="ghibli-steam-1">
          <path d="M0 10 C-4 4 4 -2 0 -9" fill="none" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.68"/>
        </g>
      </g>
      <g transform="translate(123, 228)">
        <g class="ghibli-steam-2">
          <path d="M0 9 C3 3 -3 -3 1 -9" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.58"/>
        </g>
      </g>
      <g transform="translate(346, 166)">
        <g class="ghibli-steam-1">
          <path d="M0 10 C-4 3 4 -3 0 -10" fill="none" stroke="${CREAM_HI}" stroke-width="2" stroke-linecap="round" opacity="0.64"/>
        </g>
      </g>
      <g transform="translate(355, 170)">
        <g class="ghibli-steam-2">
          <path d="M0 8 C3 2 -3 -3 1 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.52"/>
        </g>
      </g>
    </g>
  `;
}

// ============================================================================
// EXPORT 1: renderRoomDiorama(state, avatarStageMarkup = '', petStageMarkup = '')
// ============================================================================

export function renderRoomDiorama(state, avatarStageMarkup = '', petStageMarkup = '') {
  ensureDioramaStyles();
  ensureHouseRoomStyles();
  const lighting = state?.lighting || 'day';
  const uid = 'hcr';
  const activeRoomId = resolveActiveRoomId(state);
  const roomStyle = resolveRoomStyle(state, activeRoomId);

  const activeDrawer = state?.ui?.activeDrawer || null;
  const decorSubTab = state?.ui?.decorSubTab || 'spots';
  const showChalkAnchors = activeDrawer === 'decor' && decorSubTab === 'spots';
  const decorFilter = state?.ui?.decorFilter || null;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;

  const activeDestId = state?.travel?.activeDestId && isDestinationId(state.travel.activeDestId)
    ? state.travel.activeDestId
    : null;
  if (activeDestId) {
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-room="${activeDestId}">
      ${renderTravelDioramaBody({
        destId: activeDestId,
        state,
        lighting,
        uid,
        avatarStageMarkup,
        petStageMarkup,
      })}
    </svg>`;
  }

  const spotGroup = (spotId, inner, extraAttrs = '') => {
    const upgradedCls = justUpgradedSpot === spotId ? ' just-upgraded' : '';
    const previewCls = state?.spots?.[spotId]?.isPreview ? ' is-previewing' : '';
    const attrStr = extraAttrs ? ` ${extraAttrs.trim()}` : '';
    return `<g class="room-spot spot-${spotId}${upgradedCls}${previewCls}" data-action="tap-spot" data-spot-id="${spotId}"${attrStr} style="cursor:pointer">${inner}</g>`;
  };

  const lightingDefs = `
      <linearGradient id="${uid}-beam-day" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFF5B8" stop-opacity="0.26"/>
        <stop offset="62%" stop-color="#FFF5B8" stop-opacity="0.11"/>
        <stop offset="100%" stop-color="#FFF5B8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-beam-golden" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFE08C" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="#FFBC6B" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#FFBC6B" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}-lamp-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFE68C" stop-opacity="0.52"/>
        <stop offset="55%" stop-color="#FFE68C" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#FFE68C" stop-opacity="0"/>
      </radialGradient>
  `;

  if (
    activeRoomId === 'living' ||
    activeRoomId === 'kitchen' ||
    activeRoomId === 'office' ||
    activeRoomId === 'bath'
  ) {
    return renderHouseRoomDiorama(state, {
      roomId: activeRoomId,
      lighting,
      uid,
      roomStyle,
      avatarStageMarkup,
      petStageMarkup,
      showChalkAnchors,
      decorFilter,
      justUpgradedSpot,
      spotGroup,
      lightingDefs,
    });
  }

  if (activeRoomId === 'garden') {
    const gardenChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'garden') : '';
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-room="garden">
      <defs>${lightingDefs}</defs>
      ${renderGardenDioramaBody({
        state,
        lighting,
        uid,
        roomStyle,
        avatarStageMarkup,
        petStageMarkup,
        chalkAnchorsMarkup: gardenChalk,
        spotGroup,
      })}
      ${renderExtraRoomLighting(lighting, 'garden', uid)}
      ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'garden') : ''}
    </svg>`;
  }

  if (activeRoomId === 'loft') {
    const loftChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'loft') : '';
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-room="loft">
      <defs>${lightingDefs}</defs>
      ${renderLoftDioramaBody({
        state,
        lighting,
        uid,
        roomStyle,
        avatarStageMarkup,
        petStageMarkup,
        chalkAnchorsMarkup: loftChalk,
        spotGroup,
      })}
      ${renderExtraRoomLighting(lighting, 'loft', uid)}
      ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'loft') : ''}
    </svg>`;
  }

  const sharedDefs = `
      <linearGradient id="${uid}-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFDF5"/>
        <stop offset="54%" stop-color="#FFF2D8"/>
        <stop offset="100%" stop-color="#FDE5C0"/>
      </linearGradient>
      <linearGradient id="${uid}-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F5C88B"/>
        <stop offset="48%" stop-color="#EDB672"/>
        <stop offset="100%" stop-color="#E4A65E"/>
      </linearGradient>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        ${buildSkyGradientStops(lighting)}
      </linearGradient>
      ${lightingDefs}
      <linearGradient id="${uid}-ao-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-ao-rail" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-ao-down" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-ao-up" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-juke-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#BA6D4A"/>
        <stop offset="32%" stop-color="#E69262"/>
        <stop offset="68%" stop-color="#D47E52"/>
        <stop offset="100%" stop-color="#9A5438"/>
      </linearGradient>
      <linearGradient id="${uid}-juke-neon" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE982"/>
        <stop offset="50%" stop-color="#FFA07A"/>
        <stop offset="100%" stop-color="#FF7FA3"/>
      </linearGradient>
  `;

  const tiers = {
    spot_window: getActiveTier(state, 'spot_window'),
    spot_wall: getActiveTier(state, 'spot_wall'),
    spot_hearth: getActiveTier(state, 'spot_hearth'),
    spot_lounge: getActiveTier(state, 'spot_lounge'),
    spot_counter: getActiveTier(state, 'spot_counter'),
  };

  const treatId = state?.partnerTrace?.treatId || 'warm_matcha';
  const isUnread = Boolean(state?.partnerTrace?.unread);
  const activeTrackId = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const bakeryChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'bakery') : '';

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const counterAndGift = `${renderSpotCounterArt(tiers.spot_counter, {
    includeInteractive: true,
    treatId,
    isUnread,
  })}${renderCounterGiftLayer(state?.counterGift)}`;

  const showInteractiveOverlays = activeDrawer !== 'decor';

  return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-room="bakery">
    <defs>
      ${sharedDefs}
      <clipPath id="${uid}-win-clip">
        ${buildWindowClipPath(tiers.spot_window)}
      </clipPath>
    </defs>

    <!-- 1. Cozy cottage room architecture with dynamic wallpaper, painterly backdrop & flooring -->
    ${renderRoomShell(uid, roomStyle)}

    <!-- 2. Back-wall furniture & decorative wall props -->
    ${spotGroup('spot_wall', renderSpotWallArt(tiers.spot_wall, lighting))}
    ${spotGroup('spot_window', renderSpotWindowArt(tiers.spot_window, lighting, uid, roomStyle.skyId))}
    ${spotGroup('spot_hearth', renderSpotHearthArt(tiers.spot_hearth, lighting))}
    ${renderWallCalendarProp(state, 318, 52, { scale: 0.96 })}
    ${renderQuestionJarProp(state, 366, 56, { shelf: true, scale: 0.94 })}
    ${renderBakeryDecorProps()}

    <!-- 2a. Interactive Bakery back-wall props, window seat & furniture mini-games (active outside Decor mode) -->
    ${showInteractiveOverlays ? `
      <g class="room-interactive-zones">
        <rect x="44" y="68" width="76" height="72" rx="12" fill="transparent" data-action="room-prop" data-prop-id="bakery_wall" role="button" tabindex="0" aria-label="Sway Memory Wall Photos" style="cursor:pointer"/>
        <rect x="156" y="46" width="116" height="122" rx="12" fill="transparent" data-action="room-prop" data-prop-id="bakery_window" role="button" tabindex="0" aria-label="Breeze Window Curtains" style="cursor:pointer"/>
        <rect x="148" y="176" width="132" height="58" rx="14" fill="transparent" data-action="sit-seat" data-seat-id="seat_bakery_window" role="button" tabindex="0" aria-label="Sit on Window Bench" style="cursor:pointer"/>
        <rect x="292" y="150" width="90" height="114" rx="14" fill="transparent" data-action="furniture-game" data-game-id="kayaToast" data-prop-id="bakery_stove" role="button" tabindex="0" aria-label="Cook on Stove: Kaya Toast Flip" style="cursor:pointer"/>
        <g transform="translate(368, 162)" pointer-events="none">
          <circle cx="0" cy="0" r="8" fill="#FFE27A" stroke="${INK}" stroke-width="1.5"/>
          <path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" fill="#FFFDF7"/>
        </g>
        <!-- Wall Mini Pantry Jar Rack (bakery_pantry -> pantry) -->
        <g class="room-game-prop bakery-pantry-prop" transform="translate(118, 186)" data-action="furniture-game" data-game-id="pantry" data-prop-id="bakery_pantry" role="button" tabindex="0" aria-label="Jam Pantry Rack: Play Pantry Shelf Sort" style="cursor:pointer">
          <rect x="-22" y="-18" width="44" height="34" fill="transparent"/>
          <rect x="-19" y="5" width="38" height="6" rx="2.5" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
          <path d="M-14 11 L-14 15 L-9 11 Z M14 11 L14 15 L9 11 Z" fill="#C48A56" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
          <!-- Three cozy jam & tea jars -->
          <rect x="-15" y="-8" width="9" height="13" rx="2.8" fill="#F28594" stroke="${INK}" stroke-width="1.5"/>
          <rect x="-14" y="-11" width="7" height="3.2" rx="1.2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.2"/>
          <rect x="-4.5" y="-10" width="9" height="15" rx="2.8" fill="#FFE072" stroke="${INK}" stroke-width="1.5"/>
          <rect x="-3.5" y="-13" width="7" height="3.2" rx="1.2" fill="#F8C2CA" stroke="${INK}" stroke-width="1.2"/>
          <rect x="6" y="-8" width="9" height="13" rx="2.8" fill="#98C97E" stroke="${INK}" stroke-width="1.5"/>
          <rect x="7" y="-11" width="7" height="3.2" rx="1.2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.2"/>
          <g transform="translate(18, -11)" pointer-events="none">
            <circle cx="0" cy="0" r="6.5" fill="#C9E3B6" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3 L0.8 -0.8 L3 0 L0.8 0.8 L0 3 L-0.8 0.8 L-3 0 L-0.8 -0.8 Z" fill="#FFFDF7"/>
          </g>
        </g>
      </g>
    ` : ''}

    ${petStageShell}

    <!-- 3. Flat floor decals, rugs & hotspots strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      <!--Cozy Bakery pennant bunting, chalkboard specials & espresso shelf detail-->
      <g class="bakery-cozy-details" pointer-events="none">
        <path d="M18 32 Q120 48 220 34 Q306 46 382 32" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.5"/>
        <polygon points="44,36 56,38 49,49" fill="#FAD2DC" stroke="${INK}" stroke-width="1.2"/>
        <polygon points="84,41 96,42 89,53" fill="#FFE69A" stroke="${INK}" stroke-width="1.2"/>
        <polygon points="304,41 316,40 310,51" fill="#B8DFB0" stroke="${INK}" stroke-width="1.2"/>
        <polygon points="344,37 356,36 350,47" fill="#A8D8FF" stroke="${INK}" stroke-width="1.2"/>
      </g>
      <!--Chalkboard Daily Specials Menu (bakery_chalkboard)-->
      ${showInteractiveOverlays ? `
        <g class="room-prop bakery-chalkboard-prop" transform="translate(24, 152)" data-action="room-prop" data-prop-id="bakery_chalkboard" role="button" tabindex="0" aria-label="Daily Specials Chalkboard" style="cursor:pointer">
          <rect x="-18" y="-22" width="36" height="44" rx="4" fill="#3F4B43" stroke="#D59A62" stroke-width="3.2"/>
          <rect x="-18" y="-22" width="36" height="44" rx="4" fill="none" stroke="${INK}" stroke-width="1.6"/>
          <line x1="-10" y1="-10" x2="10" y2="-10" stroke="#FFE285" stroke-width="2" stroke-linecap="round"/>
          <line x1="-10" y1="-2" x2="8" y2="-2" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="-10" y1="6" x2="11" y2="6" stroke="#FAD2DC" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      ` : ''}
      ${renderBakeryFloorFig()}
      ${showInteractiveOverlays ? `
        <!-- Tropical Fruit Basket lower-left (bakery_durian -> durian) -->
        <g class="room-game-prop bakery-durian-prop" transform="translate(202, 396)" data-action="furniture-game" data-game-id="durian" data-prop-id="bakery_durian" role="button" tabindex="0" aria-label="Fruit Basket: Play Tropical Durian Drop" style="cursor:pointer">
          <ellipse cx="0" cy="8" rx="18" ry="5" fill="${SHADOW}"/>
          <rect x="-15" y="-4" width="30" height="12" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="-5" cy="-5" r="4.5" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="5" cy="-6" r="5" fill="#BCC855" stroke="${INK}" stroke-width="1.2"/>
          <g transform="translate(12, -10)" pointer-events="none">
            <circle cx="0" cy="0" r="6" fill="#FFE27A" stroke="${INK}" stroke-width="1.3"/>
            <path d="M0 -2.8 L0.7 -0.7 L2.8 0 L0.7 0.7 L0 2.8 L-0.7 0.7 L-2.8 0 L-0.7 -0.7 Z" fill="#FFFDF7"/>
          </g>
        </g>
        <!-- Honey-Oak 3-Tile Cafe Tray (bakery_tiles -> tiles) -->
        <g class="room-game-prop bakery-tiles-prop" transform="translate(128, 396)" data-action="furniture-game" data-game-id="tiles" data-prop-id="bakery_tiles" role="button" tabindex="0" aria-label="Cafe Tile Tray: Play Bakery 3-Tile Tray" style="cursor:pointer">
          <rect x="-24" y="-18" width="48" height="34" fill="transparent"/>
          <ellipse cx="0" cy="9" rx="22" ry="6.5" fill="${SHADOW}"/>
          <rect x="-20" y="-8" width="40" height="18" rx="5" fill="#DFAA74" stroke="${INK}" stroke-width="1.9"/>
          <rect x="-16" y="-5" width="9.5" height="11" rx="2.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="-11.2" cy="0.5" r="2.6" fill="#F28B9A"/>
          <rect x="-4.7" y="-5" width="9.5" height="11" rx="2.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="0" cy="0.5" r="2.6" fill="#98C97E"/>
          <rect x="6.5" y="-5" width="9.5" height="11" rx="2.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="11.2" cy="0.5" r="2.6" fill="#F4B65A"/>
          <g transform="translate(18, -10)" pointer-events="none">
            <circle cx="0" cy="0" r="6.8" fill="#F8B4BA" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
        <!-- Pastel Travel Postcards Fan (bakery_postcards -> memoryPair) -->
        <g class="room-game-prop bakery-postcards-prop" transform="translate(288, 422)" data-action="furniture-game" data-game-id="memoryPair" data-prop-id="bakery_postcards" role="button" tabindex="0" aria-label="Travel Postcard Box: Play Postcard Memory Pair" style="cursor:pointer">
          <rect x="-24" y="-18" width="48" height="34" fill="transparent"/>
          <ellipse cx="0" cy="9" rx="20" ry="6" fill="${SHADOW}"/>
          <g transform="rotate(-10)">
            <rect x="-15" y="-8" width="22" height="15" rx="2.5" fill="#FFF9EE" stroke="${INK}" stroke-width="1.6"/>
            <rect x="-12" y="-5" width="9" height="8" rx="1" fill="#A8DCF4" stroke="${INK}" stroke-width="1"/>
          </g>
          <g transform="translate(5, -2) rotate(8)">
            <rect x="-12" y="-7" width="22" height="15" rx="2.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
            <rect x="-9" y="-4" width="10" height="8" rx="1" fill="#FAD2DC" stroke="${INK}" stroke-width="1"/>
            <circle cx="6" cy="2" r="2.6" fill="#E87282" stroke="${INK}" stroke-width="1"/>
          </g>
          <g transform="translate(17, -11)" pointer-events="none">
            <circle cx="0" cy="0" r="6.8" fill="#B6DDF7" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
        <!-- Biscuit Mouse Muffin Tin Nook (bakery_mouse -> mouseBoop) -->
        <g class="room-game-prop bakery-mouse-prop" transform="translate(368, 392)" data-action="furniture-game" data-game-id="mouseBoop" data-prop-id="bakery_mouse" role="button" tabindex="0" aria-label="Biscuit Tin Mouse: Play Biscuit Mouse Boop" style="cursor:pointer">
          <rect x="-22" y="-20" width="44" height="36" fill="transparent"/>
          <ellipse cx="0" cy="10" rx="18" ry="5.5" fill="${SHADOW}"/>
          <path d="M-15 0 L-12 10 L12 10 L15 0 Z" fill="#D59A62" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
          <ellipse cx="0" cy="0" rx="15" ry="5.2" fill="#F2C88E" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="-6" cy="-8" r="4.2" fill="#E8B986" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="-6" cy="-8" r="2" fill="#F9B4C0"/>
          <circle cx="6" cy="-8" r="4.2" fill="#E8B986" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="6" cy="-8" r="2" fill="#F9B4C0"/>
          <path d="M-8 0 C-8 -8 8 -8 8 0 Z" fill="#F4CFA2" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
          <circle cx="-3" cy="-3.5" r="1.1" fill="${INK}"/>
          <circle cx="3" cy="-3.5" r="1.1" fill="${INK}"/>
          <circle cx="0" cy="-1.6" r="1.3" fill="#F07A8A"/>
          <g transform="translate(13, -14)" pointer-events="none">
            <circle cx="0" cy="0" r="6.8" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
      ` : ''}
      <!-- Cozy lower foreground grounding props -->
      <g class="bakery-lower-fg" transform="translate(0, 12)">
        <g pointer-events="none">
          <ellipse cx="200" cy="450" rx="76" ry="18" fill="#F8E2C8" stroke="${INK}" stroke-width="2.1"/>
          <ellipse cx="200" cy="450" rx="60" ry="12" fill="none" stroke="#E88A98" stroke-width="2" stroke-dasharray="6 4"/>
          <path d="M196 452 C191 448 187 444 187 439.5 C187 437 189 435.5 191.5 435.5 C193.2 435.5 194.8 436.6 196 438.2 C197.2 436.6 198.8 435.5 200.5 435.5 C203 435.5 205 437 205 439.5 C205 444 201 448 196 452 Z" fill="#F295A4" stroke="${INK}" stroke-width="1.3" transform="translate(4, 2) scale(0.92)"/>
        </g>
        <g transform="translate(62, 444)" data-action="room-prop" data-prop-id="bakery_bowls" role="button" tabindex="0" aria-label="Pet Snack and Water Bowls" style="cursor:pointer">
          <ellipse cx="0" cy="8" rx="34" ry="8" fill="${SHADOW}"/>
          <path d="M-28 4 L-24 -6 L-6 -6 L-2 4 Z" fill="#F7C2CC" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <ellipse cx="-15" cy="-6" rx="9" ry="3.2" fill="#D49A62" stroke="${INK}" stroke-width="1.4"/>
          <path d="M4 4 L8 -6 L26 -6 L30 4 Z" fill="#A8D8EE" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <ellipse cx="17" cy="-6" rx="9" ry="3.2" fill="#DDF4FA" stroke="${INK}" stroke-width="1.4"/>
        </g>
        <g transform="translate(334, 442)" pointer-events="none">
          <ellipse cx="0" cy="10" rx="30" ry="7" fill="${SHADOW}"/>
          <ellipse cx="-6" cy="2" rx="22" ry="11" fill="#C9E3B6" stroke="${INK}" stroke-width="2"/>
          <circle cx="-6" cy="2" r="3" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
          <path d="M18 8 L21 -8 L35 -8 L38 8 Z" fill="#E6A078" stroke="${INK}" stroke-width="1.8"/>
          <path d="M28 -8 C22 -16 18 -18 20 -24 C25 -22 28 -16 28 -8 Z" fill="#82C96E" stroke="${INK}" stroke-width="1.4"/>
          <path d="M28 -8 C34 -16 38 -18 36 -24 C31 -22 28 -16 28 -8 Z" fill="#9EE088" stroke="${INK}" stroke-width="1.4"/>
        </g>
      </g>
    </g>

    <!-- 3a. Chalk anchor badges (Decor mode only, above furniture and below avatars) -->
    ${bakeryChalk}

    <!-- 4. Y-SORTED DEPTH STAGE: Avatars smoothly walk behind & in front of Bakery counter, lounge, jukebox & chess table! -->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 312,
        markup: `<g class="depth-furniture-prop" data-depth-y="312">
          ${spotGroup('spot_counter', counterAndGift)}
          <!--Glass Pastry Showcase Dome (bakery_display -> blockBake)-->
          <g class="room-game-prop bakery-display-prop" transform="translate(144, 246)" ${showInteractiveOverlays ? 'data-action="furniture-game" data-game-id="blockBake" data-prop-id="bakery_display" role="button" tabindex="0" aria-label="Pastry Display Case: Play Block Bake" style="cursor:pointer"' : 'pointer-events="none"'}>
            <ellipse cx="0" cy="3" rx="11" ry="3.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
            <path d="M-9 2 Q0 -15 9 2" fill="#E8F6FF" fill-opacity="0.65" stroke="${INK}" stroke-width="1.3"/>
            <circle cx="0" cy="-2" r="3.5" fill="#FFB2C6"/>
          </g>
          <!--Brass Espresso Machine (bakery_espresso)-->
          ${showInteractiveOverlays ? `<g class="room-prop bakery-espresso-prop" transform="translate(86, 240)" data-action="room-prop" data-prop-id="bakery_espresso" role="button" tabindex="0" aria-label="Brass Espresso Machine" style="cursor:pointer">
            <rect x="-10" y="-12" width="20" height="16" rx="3" fill="#E5B25D" stroke="${INK}" stroke-width="1.6"/>
            <rect x="-6" y="-8" width="12" height="5" rx="1" fill="#5C4033"/>
          </g>` : ''}
          ${renderLivingBouquetSvg(state?.house?.garden?.bouquets?.bakery, 158, 246, { roomId: 'bakery', interactive: showInteractiveOverlays })}
          ${showInteractiveOverlays ? `
            <g class="bakery-counter-hotspots">
              ${renderBakeryServiceBell()}
              <rect x="34" y="214" width="54" height="52" rx="12" fill="transparent" data-action="furniture-game" data-game-id="matchaPour" data-prop-id="bakery_kettle" role="button" tabindex="0" aria-label="Brew Tea Kettle: Matcha Pour" style="cursor:pointer"/>
              <rect x="118" y="262" width="44" height="40" rx="10" fill="transparent" data-action="furniture-game" data-game-id="pancake" data-prop-id="bakery_pancake" role="button" tabindex="0" aria-label="Pastry Counter: Pancake Stack" style="cursor:pointer"/>
              <g transform="translate(40, 218)" pointer-events="none">
                <circle cx="0" cy="0" r="7.5" fill="#C9E3B6" stroke="${INK}" stroke-width="1.5"/>
                <path d="M0 -3.5 L1 -1 L3.5 0 L1 1 L0 3.5 L-1 1 L-3.5 0 L-1 -1 Z" fill="#FFFDF7"/>
              </g>
            </g>
          ` : ''}
        </g>`,
      },
      {
        depthY: 356,
        markup: `<g class="depth-furniture-prop" data-depth-y="356">${spotGroup('spot_lounge', renderSpotLoungeArt(tiers.spot_lounge, lighting))}${showInteractiveOverlays ? `<ellipse cx="258" cy="358" rx="88" ry="38" fill="transparent" data-action="sit-seat" data-seat-id="seat_bakery_lounge" role="button" tabindex="0" aria-label="Sit Together in Lounge" style="cursor:pointer"/>` : ''}</g>`,
      },
      {
        depthY: 386,
        markup: `<g class="depth-furniture-prop" data-depth-y="386">${renderBakeryJukeboxProp(activeTrackId, uid)}</g>`,
      },
      {
        depthY: 392,
        markup: `<g class="depth-furniture-prop room-game-prop bakery-chess-prop" data-depth-y="392" transform="translate(342, 342)" ${showInteractiveOverlays ? 'data-action="furniture-game" data-game-id="cozyChess" data-prop-id="bakery_chess_table" role="button" tabindex="0" aria-label="Bistro Chess Table: Play Pastry Chess" style="cursor:pointer"' : 'pointer-events="none"'}>
          <ellipse cx="0" cy="14" rx="22" ry="5.5" fill="${SHADOW}"/>
          <rect x="-3.5" y="-2" width="7" height="16" rx="2" fill="#9A6842" stroke="${INK}" stroke-width="1.6"/>
          <ellipse cx="0" cy="-4" rx="20" ry="8.5" fill="#FFF6E6" stroke="${INK}" stroke-width="1.9"/>
          <rect x="-10" y="-8" width="20" height="8" rx="1.5" fill="#F2E4CC" stroke="${INK}" stroke-width="1.1"/>
          <rect x="-10" y="-8" width="5" height="4" fill="#8C5B3E"/><rect x="0" y="-8" width="5" height="4" fill="#8C5B3E"/>
          <rect x="-5" y="-4" width="5" height="4" fill="#8C5B3E"/><rect x="5" y="-4" width="5" height="4" fill="#8C5B3E"/>
          ${showInteractiveOverlays ? `<g transform="translate(15, -12)" pointer-events="none"><circle cx="0" cy="0" r="6.5" fill="#C9E3B6" stroke="${INK}" stroke-width="1.4"/><path d="M0 -3 L0.8 -0.8 L3 0 L0.8 0.8 L0 3 L-0.8 0.8 L-3 0 L-0.8 -0.8 Z" fill="#FFFDF7"/></g>` : ''}
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- 5. GPU-composited Studio Ghibli living atmosphere layer -->
    ${renderBakeryAtmosphereFx(lighting)}

    <!-- 6. Atmospheric lighting overlay (sunbeams / golden wash / dusk lamp halos) -->
    ${renderLightingAtmosphere(lighting, tiers, uid)}

    <!-- 7. Celebratory sparkles when a spot was just upgraded -->
    ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'bakery') : ''}
  </svg>`;
}

// ============================================================================
// EXPORT 2: renderSpotThumbnail(spotId, tier)
// Standalone 110x86 illustrated sticker preview for every Decor card
// ============================================================================

const THUMB_FRAMING = {
  spot_window: [
    { cx: 214, cy: 144, scale: 0.36 },
    { cx: 214, cy: 144, scale: 0.36 },
    { cx: 214, cy: 142, scale: 0.36 },
    { cx: 214, cy: 136, scale: 0.34 },
  ],
  spot_wall: [
    { cx: 82, cy: 112, scale: 0.56 },
    { cx: 82, cy: 110, scale: 0.54 },
    { cx: 82, cy: 108, scale: 0.55 },
    { cx: 82, cy: 112, scale: 0.52 },
  ],
  spot_hearth: [
    { cx: 336, cy: 204, scale: 0.48 },
    { cx: 336, cy: 184, scale: 0.41 },
    { cx: 338, cy: 192, scale: 0.43 },
    { cx: 338, cy: 182, scale: 0.39 },
  ],
  spot_lounge: [
    { cx: 258, cy: 356, scale: 0.44 },
    { cx: 258, cy: 336, scale: 0.43 },
    { cx: 266, cy: 340, scale: 0.41 },
    { cx: 260, cy: 326, scale: 0.4 },
  ],
  spot_counter: [
    { cx: 90, cy: 264, scale: 0.52 },
    { cx: 90, cy: 264, scale: 0.51 },
    { cx: 90, cy: 260, scale: 0.51 },
    { cx: 90, cy: 260, scale: 0.5 },
  ],
};

export function renderSpotThumbnail(spotId, tier) {
  const safeTier = clampTier(tier);
  if (typeof spotId === 'string' && (spotId.startsWith('patio_') || spotId.startsWith('loft_'))) {
    return renderExtraSpotThumbnail(spotId, safeTier);
  }
  if (
    typeof spotId === 'string' &&
    (spotId.startsWith('living_') ||
      spotId.startsWith('kitchen_') ||
      spotId.startsWith('office_') ||
      spotId.startsWith('bath_'))
  ) {
    return renderHouseSpotThumbnail(spotId, safeTier);
  }
  const uid = `hct-${spotId}-${safeTier}`;
  const frames = THUMB_FRAMING[spotId] || THUMB_FRAMING.spot_window;
  const { cx, cy, scale } = frames[safeTier] || frames[0];

  const tx = (55 - cx * scale).toFixed(2);
  const ty = (43 - cy * scale).toFixed(2);

  let art = '';
  let extraDefs = '';

  if (spotId === 'spot_window') {
    extraDefs = `
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        ${buildSkyGradientStops('day')}
      </linearGradient>
      <clipPath id="${uid}-win-clip">
        ${buildWindowClipPath(safeTier)}
      </clipPath>
    `;
    art = renderSpotWindowArt(safeTier, 'day', uid, 'sky_meadow');
  } else if (spotId === 'spot_wall') {
    art = renderSpotWallArt(safeTier, 'day');
  } else if (spotId === 'spot_hearth') {
    art = renderSpotHearthArt(safeTier, 'day');
  } else if (spotId === 'spot_lounge') {
    art = renderSpotLoungeArt(safeTier, 'day');
  } else if (spotId === 'spot_counter') {
    art = renderSpotCounterArt(safeTier, { includeInteractive: false });
  }

  const tierSparkles =
    safeTier === 3
      ? `
        <path d="M96 14 C96.7 17 98 18.3 101 19 C98 19.7 96.7 21 96 24 C95.3 21 94 19.7 91 19 C94 18.3 95.3 17 96 14 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="15" cy="18" r="2.2" fill="#F6AEB6" stroke="${INK}" stroke-width="1"/>
      `
      : '';

  return `<svg class="spot-thumb-svg" viewBox="0 0 110 86" fill="none" aria-hidden="true">
    ${extraDefs ? `<defs>${extraDefs}</defs>` : ''}
    <!-- Soft storybook cream card vignette & grounding drop-oval -->
    <rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE"/>
    <ellipse cx="55" cy="73" rx="36" ry="6.5" fill="${SHADOW}"/>
    <g transform="translate(${tx}, ${ty}) scale(${scale})">
      ${art}
    </g>
    ${tierSparkles}
  </svg>`;
}

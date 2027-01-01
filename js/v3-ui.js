// Second Home v3: Anti-Rectangle UI Components, Move-In Creator, Miso Tour & Expression Fan
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import {
  SKIN_TONES,
  HAIR_COLORS,
  CLOSET_CATALOG,
  EMOTES,
  COOP_ACTIONS,
  ROOMS_CATALOG,
} from './catalog.js';
import { renderIcon } from './icons.js';
import { renderChibiAvatar, renderClosetThumbnail } from './art-avatars.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let dreamJarClipSeq = 0;

/* ---------- Die-Cut Glass Dream Jar SVG Medallion (liquid physically fills belly!) ---------- */
export function renderGlassDreamJarSvg(jar) {
  const cap = Math.max(1, Number(jar.coinCost || 60));
  const cur = Math.min(cap, Math.max(0, Number(jar.totalCoins || 0)));
  const ratio = jar.isAllMaxed ? 1 : jar.isReadyToBuild ? 1 : cur / cap;
  const fillH = Math.round(ratio * 24);
  const fillY = 38 - fillH;
  const label = jar.isAllMaxed ? 'Full' : jar.isReadyToBuild ? 'Go!' : `${cur}/${cap}`;
  dreamJarClipSeq = (dreamJarClipSeq + 1) % 1000000;
  const clipId = `sh-jar-belly-clip-${dreamJarClipSeq}`;
  const fillColor = jar.isReadyToBuild || jar.isAllMaxed ? '#F6CE65' : '#F4BF62';
  const foamColor = jar.isReadyToBuild || jar.isAllMaxed ? '#FEF5D8' : '#FCE4AE';

  return `
    <svg width="56" height="48" viewBox="0 0 58 50" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <path d="M12 16 C8 19 8 24 8 30 C8 38 14 42 28 42 C42 42 48 38 48 30 C48 24 48 19 44 16 Z"/>
        </clipPath>
      </defs>
      <!-- Crisp comic ink offset silhouette (zero CSS filter cost) -->
      <g transform="translate(2.2, 3)" fill="#3B2820" aria-hidden="true">
        <rect x="17" y="4" width="22" height="8" rx="3.5"/>
        <path d="M12 16 C8 19 8 24 8 30 C8 38 14 42 28 42 C42 42 48 38 48 30 C48 24 48 19 44 16 Z"/>
      </g>
      <!-- Cork lid & twine collar -->
      <rect x="17" y="4" width="22" height="8" rx="3.5" fill="#E8A962" stroke="#3B2820" stroke-width="2.2"/>
      <path d="M15 12 L41 12 L43 16 L13 16 Z" fill="#FFF9EE" stroke="#3B2820" stroke-width="2"/>
      <!-- Glass belly -->
      <path d="M12 16 C8 19 8 24 8 30 C8 38 14 42 28 42 C42 42 48 38 48 30 C48 24 48 19 44 16 Z"
        fill="#F5FAF8" stroke="#3B2820" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Liquid level inside belly -->
      <g clip-path="url(#${clipId})">
        <rect x="6" y="${fillY}" width="44" height="${fillH + 8}" fill="${fillColor}"/>
        ${fillH > 2 ? `<ellipse cx="28" cy="${fillY}" rx="20" ry="3.2" fill="${foamColor}"/>` : ''}
      </g>
      <!-- Curved cream paper label -->
      <rect x="12" y="24" width="32" height="12" rx="5.5" fill="#FFF9EE" stroke="#3B2820" stroke-width="1.8"/>
      <text x="28" y="32.8" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="8.6" font-weight="700" fill="#3B2820">${esc(label)}</text>
      <!-- Glass shine -->
      <path d="M13 21 C12 24 12 27 12.5 31" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.78"/>
      ${jar.isReadyToBuild ? '<circle cx="47" cy="9" r="5.5" fill="#F7B7C4" stroke="#3B2820" stroke-width="1.8"/>' : ''}
    </svg>
  `;
}

/* ---------- Hanging Swallowtail Wooden Room Pennants + 2-Story House Map Button ---------- */
export function renderRoomPennantsHtml(state, isRoomUnlocked) {
  const t = state?.travel;
  const activeDestId = t?.activeDestId && !(Number(t?.expiresAt) > 0 && Number(t.expiresAt) <= Date.now()) ? t.activeDestId : null;
  const mapBtn = `
    <button
      type="button"
      class="room-map-btn"
      data-action="open-house-map"
      aria-label="Open 2-Story House Map"
      title="2-Story House Map (7 Rooms)"
    >
      ${renderIcon('houseMap', 15)}
      <span>House Map</span>
    </button>
  `;
  const tabsHtml = ROOMS_CATALOG.map((room) => {
    const unlocked = isRoomUnlocked(state, room.id);
    const active = !activeDestId && state.activeRoomId === room.id;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        class="room-pennant ${active ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}"
        data-action="tap-room-tab"
        data-room-id="${room.id}"
        title="${esc(room.name)}"
      >
        ${renderIcon(unlocked ? room.icon : 'lock', 15)}
        <span>${esc(room.shortLabel)}</span>
      </button>
    `;
  }).join('');
  return `<div class="room-nav-strip" style="display:flex; align-items:center; gap:6px; min-width:0; flex:1 1 auto;">${mapBtn}<div class="room-pennants" role="tablist" aria-label="Connected House Rooms">${tabsHtml}</div></div>`;
}

/* ---------- Curved Expression Sticker Fan (Emotes | Funny Faces | Duets) ---------- */
export function renderExpressionFanHtml(state, activeLook, activeTab = 'emotes', opts = {}) {
  const safeTab = ['emotes', 'faces', 'duets'].includes(activeTab) ? activeTab : 'emotes';
  const holding = Boolean(opts?.holdingHands);
  const tabsHtml = [
    { id: 'emotes', label: 'Emotes' },
    { id: 'faces',  label: 'Funny Faces' },
    { id: 'duets',  label: 'Duets' },
  ].map((t) => `
    <button
      type="button"
      role="tab"
      aria-selected="${safeTab === t.id}"
      class="fan-tab ${safeTab === t.id ? 'is-active' : ''}"
      data-action="set-expression-fan-tab"
      data-fan-tab="${t.id}"
    >${esc(t.label)}</button>
  `).join('');

  let bodyHtml = '';
  if (safeTab === 'emotes') {
    bodyHtml = `
      <div class="fan-sticker-arc">
        ${EMOTES.map((em) => `
          <button
            type="button"
            class="fan-sticker sticker-cutout"
            data-action="trigger-emote"
            data-emote-id="${em.id}"
            title="${esc(em.label)} (Key ${em.key})"
          >
            ${renderIcon(em.icon, 22)}
            <span>${esc(em.label)}</span>
          </button>
        `).join('')}
      </div>
    `;
  } else if (safeTab === 'faces') {
    const faces = CLOSET_CATALOG.faces || [];
    bodyHtml = `
      <div class="fan-sticker-arc">
        ${faces.map((f) => {
          const shortName = f.name.replace('Classic ', '').replace('Soft ', '').replace('Cool ', '').split(' ')[0];
          return `
            <button
              type="button"
              class="fan-sticker fan-sticker--face sticker-cutout"
              data-action="trigger-funny-face"
              data-face-id="${f.id}"
              title="${esc(f.name)}"
            >
              ${renderClosetThumbnail('faces', f.id, activeLook)}
              <span>${esc(shortName)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="fan-duet-row">
        ${COOP_ACTIONS.map((act) => {
          const isHold = act.id === 'hold_hands';
          const label = isHold && holding ? 'Let Go' : act.label;
          return `
          <button
            type="button"
            class="fan-duet-petal ${isHold && holding ? 'is-active' : ''}"
            data-action="trigger-duet"
            data-duet-id="${act.id}"
          >
            ${renderIcon(act.icon, 16)}
            <span>${esc(label)}</span>
          </button>
        `;
        }).join('')}
      </div>
    `;
  }

  return `
    <div class="expression-fan__tabs" style="align-items:center;">
      <div role="tablist" aria-label="Expression categories" style="display:flex; gap:4px; flex:1; min-width:0; flex-wrap:wrap;">
        ${tabsHtml}
      </div>
      <button
        type="button"
        class="fan-tab"
        data-action="close-expression-fan"
        aria-label="Close expressions"
      >${renderIcon('close', 13)}</button>
    </div>
    ${bodyHtml}
  `;
}

/* ---------- Soft Proximity Duet Cloud Ribbon ---------- */
export function renderProximityDuetCloudHtml(expanded = false, opts = {}) {
  const holding = Boolean(opts?.holdingHands);
  if (!expanded) {
    return `
      <button type="button" class="duet-cloud-trigger" data-action="toggle-duet-arc">
        ${renderIcon('heart', 14)}
        <span>Hug &amp; Duets +5</span>
      </button>
    `;
  }
  return `
    <div class="duet-petal-arc">
      ${COOP_ACTIONS.map((act) => {
        const isHold = act.id === 'hold_hands';
        const label = isHold && holding ? 'Let Go' : act.label;
        return `
        <button type="button" class="fan-duet-petal ${isHold && holding ? 'is-active' : ''}" data-action="trigger-duet" data-duet-id="${act.id}">
          ${renderIcon(act.icon, 15)}
          <span>${esc(label)}</span>
        </button>
      `;
      }).join('')}
      <button type="button" class="fan-duet-petal fan-duet-petal--close" data-action="toggle-duet-arc" aria-label="Hide duets">
        ${renderIcon('close', 13)}
      </button>
    </div>
  `;
}

/* ---------- First-Time 3-Step Move-In Creator Postcard ---------- */
export function renderWelcomeOverlayHtml(state, draft = {}) {
  const step = Math.max(1, Math.min(3, Number(draft.step || state.ui?.welcomeStep || 1)));
  const subTab = draft.subTab === 'faces' ? 'faces' : 'hairs';
  const myLook = draft.look || state.avatars.you;
  const partnerLook = state.avatars.her;
  const playerName = draft.playerName ?? state.playerName ?? '';
  const partnerName = draft.partnerName ?? (state.partnerName === 'Maya' ? '' : state.partnerName) ?? '';
  const joinCode = draft.roomCode ?? '';
  const invitedRoom = draft.invitedRoom || '';

  const dotsHtml = [1, 2, 3].map((n) => `
    <span class="welcome-paw-dot ${n === step ? 'is-active' : n < step ? 'is-done' : ''}" aria-hidden="true"></span>
  `).join('');

  const cancelBtn = draft.editing
    ? `<button type="button" class="pebble-tool-btn welcome-cancel-btn" data-action="welcome-cancel-edit" aria-label="Close profile editor" title="Close">${renderIcon('close', 16)}</button>`
    : '';

  if (step === 1) {
    return `
      <div class="welcome-postcard">
        ${cancelBtn}
        <div class="welcome-progress">${dotsHtml}</div>
        <div style="display:flex; justify-content:center;">
          <img src="./assets/icons/apple-touch-icon-180.png" alt="Second Home emblem" width="66" height="66" style="border-radius:18px; border:2.5px solid #3B2820; box-shadow:3px 4px 0 #3B2820;">
        </div>
        <h2 class="welcome-title">Welcome to Second Home</h2>
        <p class="welcome-subtitle">Our sunlit little place for two</p>
        ${invitedRoom ? `
          <div class="howto-coop-tip" style="background:var(--matcha-soft); color:var(--matcha-deep);">
            ${renderIcon('check', 14)}
            <span>Joining Room ${esc(invitedRoom)}! Add your name and pick your look.</span>
          </div>
        ` : ''}
        <form id="welcome-step1-form" style="display:flex; flex-direction:column; gap:10px;">
        <div class="welcome-field">
          <label class="welcome-label" for="onboard-player-name">What should we call you?</label>
          <input
            id="onboard-player-name"
            class="welcome-input"
            type="text"
            maxlength="18"
            placeholder="Your name (e.g. Ryan)"
            value="${esc(playerName)}"
            autocomplete="given-name"
          >
        </div>
        <div class="welcome-field">
          <label class="welcome-label" for="onboard-partner-name">Partner's name (optional)</label>
          <input
            id="onboard-partner-name"
            class="welcome-input"
            type="text"
            maxlength="18"
            placeholder="Default: Maya"
            value="${esc(partnerName)}"
          >
        </div>
        ${!invitedRoom ? `
          <div class="welcome-field">
            <label class="welcome-label" for="onboard-room-code">Have a 6-letter Room Code? (optional)</label>
            <input
              id="onboard-room-code"
              class="welcome-input"
              type="text"
              maxlength="8"
              placeholder="Leave blank to start your own"
              value="${esc(joinCode)}"
              style="text-transform:uppercase; letter-spacing:0.08em;"
            >
          </div>
        ` : ''}
        <div class="welcome-footer" style="flex-direction:column; gap:8px;">
          <button type="submit" class="cozy-btn cozy-btn--terracotta" style="width:100%;">
            <span>Next: Create Your Look</span>
            ${renderIcon('chevronRight', 16)}
          </button>
          ${!(typeof window !== 'undefined' && (window.SecondHomeNative?.isNative || window.location?.protocol === 'secondhome-app:')) ? `
            <button type="button" class="welcome-ios-link" data-action="open-homescreen-coach">
              ${renderIcon('shareIos', 15)}
              <span>Playing on iPhone? Add to Home Screen</span>
            </button>
          ` : ''}
        </div>
        </form>
      </div>
    `;
  }

  if (step === 2) {
    const styleDefs = [
      { id: 'masculine', label: 'Boy',      icon: 'styleBoy' },
      { id: 'feminine',  label: 'Girl',     icon: 'styleGirl' },
      { id: 'cozy',      label: 'Cozy Mix', icon: 'styleCozy' },
    ];
    const freeHairs = (CLOSET_CATALOG.hairs || []).filter((h) => h.coins === 0);
    const orderedHairs = [
      ...freeHairs.filter((h) => h.styleTag === myLook.style),
      ...freeHairs.filter((h) => h.styleTag !== myLook.style),
    ];
    const freeFaces = (CLOSET_CATALOG.faces || []).filter((f) => f.coins === 0);

    const gridHtml = subTab === 'hairs'
      ? orderedHairs.map((h) => `
          <button
            type="button"
            class="welcome-item-btn sticker-cutout ${myLook.hair === h.id ? 'is-active' : ''}"
            data-action="welcome-pick-hair"
            data-item-id="${h.id}"
          >
            ${renderClosetThumbnail('hairs', h.id, myLook)}
            <span>${esc(h.name.split(' ')[0])}</span>
          </button>
        `).join('')
      : freeFaces.map((f) => `
          <button
            type="button"
            class="welcome-item-btn sticker-cutout ${myLook.face === f.id ? 'is-active' : ''}"
            data-action="welcome-pick-face"
            data-item-id="${f.id}"
          >
            ${renderClosetThumbnail('faces', f.id, myLook)}
            <span>${esc(f.name.replace('Classic ', '').replace('Soft ', '').replace('Cool ', '').split(' ')[0])}</span>
          </button>
        `).join('');

    return `
      <div class="welcome-postcard">
        ${cancelBtn}
        <div class="welcome-progress">${dotsHtml}</div>
        <h2 class="welcome-title">Make Yourself Cozy</h2>
        <div class="welcome-preview-arch">
          ${renderChibiAvatar(myLook, { who: 'you', expression: myLook.face || 'face_cozy_smile', standalone: true })}
          <div style="opacity:0.75; transform:scale(0.84);">
            ${renderChibiAvatar(partnerLook, { who: 'her', expression: partnerLook.face || 'face_sparkle_eyes', standalone: true })}
          </div>
          <button type="button" class="welcome-shuffle-btn" data-action="welcome-shuffle-look" title="Shuffle fun look" aria-label="Shuffle fun look">
            ${renderIcon('dice', 17)}
          </button>
        </div>
        <div class="style-picker-row" role="group" aria-label="Character style">
          ${styleDefs.map((s) => `
            <button
              type="button"
              class="style-pill-card ${myLook.style === s.id ? 'is-active' : ''}"
              data-action="welcome-pick-style"
              data-style-id="${s.id}"
            >
              ${renderIcon(s.icon, 20)}
              <span>${esc(s.label)}</span>
            </button>
          `).join('')}
        </div>
        <div class="swatch-strip" style="justify-content:center;">
          <div class="swatch-group" role="group" aria-label="Skin tone">
            <span class="swatch-label">Skin</span>
            ${SKIN_TONES.map((t) => `
              <button type="button" class="swatch-dot ${myLook.skin === t.id ? 'is-active' : ''}" style="background:${t.fill};" data-action="welcome-pick-skin" data-skin="${t.id}" aria-label="${esc(t.label)}"></button>
            `).join('')}
          </div>
          <div class="swatch-group" role="group" aria-label="Hair color">
            <span class="swatch-label">Hair</span>
            ${HAIR_COLORS.map((c) => `
              <button type="button" class="swatch-dot ${myLook.hairColor === c.id ? 'is-active' : ''}" style="background:${c.fill};" data-action="welcome-pick-haircolor" data-hair-color="${c.id}" aria-label="${esc(c.label)}"></button>
            `).join('')}
          </div>
        </div>
        <div class="welcome-mini-tabs">
          <button type="button" class="fan-tab ${subTab === 'hairs' ? 'is-active' : ''}" data-action="welcome-subtab" data-subtab="hairs">Hairstyle</button>
          <button type="button" class="fan-tab ${subTab === 'faces' ? 'is-active' : ''}" data-action="welcome-subtab" data-subtab="faces">Default Face</button>
        </div>
        <div class="welcome-item-grid">${gridHtml}</div>
        <div class="welcome-footer">
          <button type="button" class="cozy-btn cozy-btn--oat welcome-back-btn" data-action="welcome-prev-step">
            ${renderIcon('chevronLeft', 16)}
            <span>Back</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--terracotta" data-action="welcome-next-step">
            <span>Next: Outfit</span>
            ${renderIcon('chevronRight', 16)}
          </button>
        </div>
      </div>
    `;
  }

  // Step 3: Pick Move-In Outfit, Hat & Treat
  const starterOutfits = ['out_cream_knit', 'out_cottage_denim', 'out_baker_apron', 'out_forest_flannel']
    .map((id) => (CLOSET_CATALOG.outfits || []).find((o) => o.id === id))
    .filter(Boolean);
  const starterHats = ['hat_none', 'hat_corduroy_cap', 'hat_strawberry_clip']
    .map((id) => (CLOSET_CATALOG.hats || []).find((h) => h.id === id))
    .filter(Boolean);
  const starterProps = ['prop_warm_matcha', 'prop_none']
    .map((id) => (CLOSET_CATALOG.props || []).find((p) => p.id === id))
    .filter(Boolean);

  return `
    <div class="welcome-postcard">
      ${cancelBtn}
      <div class="welcome-progress">${dotsHtml}</div>
      <h2 class="welcome-title">Pick Your Move-In Fit!</h2>
      <div class="welcome-preview-arch">
        ${renderChibiAvatar(myLook, { who: 'you', expression: myLook.face || 'face_cozy_smile', standalone: true })}
      </div>
      <div class="welcome-item-grid" style="grid-template-columns:repeat(4, minmax(0, 1fr));">
        ${starterOutfits.map((o) => `
          <button
            type="button"
            class="welcome-item-btn sticker-cutout ${myLook.outfit === o.id ? 'is-active' : ''}"
            data-action="welcome-pick-outfit"
            data-item-id="${o.id}"
          >
            ${renderClosetThumbnail('outfits', o.id, myLook)}
            <span>${esc(o.name.split(' ')[0])}</span>
          </button>
        `).join('')}
      </div>
      <div class="welcome-chip-group">
        <div class="welcome-chip-row">
          <span class="welcome-chip-label">Hat</span>
          <div class="welcome-chip-list">
            ${starterHats.map((h) => `
              <button type="button" class="style-chip ${myLook.hat === h.id ? 'is-active' : ''}" data-action="welcome-pick-hat" data-item-id="${h.id}">
                ${esc(h.name)}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="welcome-chip-row">
          <span class="welcome-chip-label">In Hand</span>
          <div class="welcome-chip-list">
            ${starterProps.map((p) => `
              <button type="button" class="style-chip ${myLook.prop === p.id ? 'is-active' : ''}" data-action="welcome-pick-prop" data-item-id="${p.id}">
                ${esc(p.name)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="welcome-footer">
        <button type="button" class="cozy-btn cozy-btn--oat welcome-back-btn" data-action="welcome-prev-step">
          ${renderIcon('chevronLeft', 16)}
          <span>Back</span>
        </button>
        <button type="button" class="cozy-btn cozy-btn--matcha" data-action="welcome-finish">
          ${renderIcon('keybowl', 17)}
          <span>Step Into Second Home!</span>
        </button>
      </div>
    </div>
  `;
}

/* ---------- 4-Step Interactive Room Tour Hosted by Miso ---------- */
const TOUR_STEPS = [
  {
    title: 'Explore All 7 Cozy House Rooms',
    body: 'Tap House Map or the top tabs to roam your Bakery, Cinema Living Room, Kitchen, Dual-Desk Office, Garden Nursery, Loft, and Hinoki Spa Bath!',
  },
  {
    title: 'Watch, Cook, Grow & Play 27 Games',
    body: 'Tap the Cinema TV, Stove, Flower Plots, Desks, or Spa Tub to hang out together, or tap furniture to jump right into 27 cozy mini-games!',
  },
  {
    title: '10 Painted Getaways & Souvenirs',
    body: 'Save coins for boarding passes to 10 painted destinations from Paris and Kyoto to Santorini, Venice, Seoul, Tuscany, and the Maldives!',
  },
  {
    title: 'Funny Faces, Room Voice & Guide',
    body: 'Tap the pink Smile Stamp for Emotes & Funny Faces, use Room Voice to chat live, or open Settings -> Guidebook anytime for tips!',
  },
];

export function renderTourOverlayHtml(step, opts = {}) {
  const idx = Math.max(0, Math.min(TOUR_STEPS.length - 1, Number(step || 1) - 1));
  const cur = TOUR_STEPS[idx];
  const isLast = idx === TOUR_STEPS.length - 1;
  const rewardClaimed = Boolean(opts?.rewardClaimed);

  return `
    <div class="tour-card">
      <div class="tour-card__head">
        <img class="tour-card__miso" src="./assets/pets/pet-cat.webp" alt="Miso the calico cat" width="44" height="44">
        <div style="flex:1; min-width:0;">
          <div class="tour-card__title">${esc(cur.title)}</div>
          <span style="font-size:10.5px; font-weight:800; color:var(--ink-muted);">Miso's Guide ${idx + 1}/4</span>
        </div>
        <button type="button" class="style-chip" data-action="tour-skip">Skip</button>
      </div>
      <p class="tour-card__body">${esc(cur.body)}</p>
      <div class="tour-card__foot">
        <div class="welcome-progress" style="gap:6px;">
          ${TOUR_STEPS.map((_, i) => `<span class="welcome-paw-dot ${i === idx ? 'is-active' : i < idx ? 'is-done' : ''}" style="width:9px; height:9px;"></span>`).join('')}
        </div>
        <button type="button" class="cozy-btn cozy-btn--sm ${isLast ? 'cozy-btn--matcha' : 'cozy-btn--terracotta'}" data-action="${isLast ? 'tour-finish' : 'tour-next'}">
          <span>${isLast ? (rewardClaimed ? 'Got It!' : 'Claim +25 Coins!') : 'Next'}</span>
        </button>
      </div>
    </div>
  `;
}

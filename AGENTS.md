# Second Home (Project Rules for Agents)

## Overview
- **Product:** Second Home (live 2-player web home for couples), currently on **v28 / 5.15.0** (pure-vector 5-layer dynamic rooms with 25 upgradeable 4-tier decor spots, wide-bleed framing, and interactive open/close props driven by single-source-of-truth `js/room-layout.js`, Home Office Studio Photo Booth with live 2-device split-screen camera streaming, 3 strip layouts (`duo`, `alternating`, `together`), center-seam alignment guides, Avatar Booth Stage, and peel-off die-cut stickers, whole-game handcrafted tactile UI system and natural human copy, true standalone compiled Electron x86_64 Steam Deck app with full controller/virtual-cursor/back-grip support and Deck Ultra GPU particle FX, living home features including mail slot, espresso bar, pet bowls, pinned Polaroids, loft sleep/bed-making, shared easel, plated meals, twin vanity routine, and brick pizza oven, collision-proof sub-stepped movement & A* pathfinding across all 7 rooms, true rear-facing Living Room sofa with Arm Around / Lean In / Cheek Kiss poses, sleek single-portal 2-column Watch-Together Cinema TV, fixed 2-way hardware-WebRTC Room Voice chat, bulletproof Host/Partner identity with 4-digit PIN & multi-device tokens, 10 painted travel destinations, 27 co-op mini-games including Discord-style Cozy Chess with Staunton SVG pieces and 4 couple brain games, 10 Jukebox vinyl tracks, 10 watercolor pets, Couple Cozy Rank, City Set Crests).
- **Repository:** `https://github.com/Ryan000319/honeycrumb-nook` (`main` branch).
- **Live URL:** `https://honeycrumb-nook.honeycrumb.workers.dev` (Cloudflare Workers + Durable Objects SQLite persistence).
- **Local Preview:** Run `python3 -u scripts/dev-server.py` (serves `http://127.0.0.1:8766` with `Cache-Control: no-store, must-revalidate`).

## Hard Copy & Character Rules
- **ZERO em-dashes** (Unicode `U+2014` or the HTML em-dash entity) anywhere in code, comments, UI copy, docs, or replies.
- **ZERO en-dashes** (Unicode `U+2013` or the HTML en-dash entity) anywhere in code, comments, UI copy, docs, or replies.
- **ZERO raw Unicode emojis** anywhere. Use hand-inked inline SVG icons from `js/icons.js`.
- Keep copy warm, human, and concise. Avoid generic AI phrasing.

## Visual & Art Direction Rules
- **Crystal-clear vibrant cozy pastel cel-art** across all 7 house rooms (`bakery`, `living`, `kitchen`, `office`, `garden`, `loft`, `bath`) with clean architectural gradients, layered depth, and bright sunlit lighting.
- **NO smudgy raster overlays:** Do NOT re-add `*-backdrop.webp`, `assets/skies/*` full-bleed `<image>` layers, `.paper-grain-overlay` speckles, or muddy `sepia` / dimming viewport filters.
- **Cute Cozy Comic UI:** Preserve `#3B2820` warm espresso comic outlines (`2px` buttons/pills, `2.5px` cards/drawers/modals), crisp solid offset ink shadows (`2px 3px 0 #3B2820`, `4px 5px 0 #3B2820`), lightweight CSS Ben-Day halftone accents, tilted sticker badges, tactile `:active` press squish, manga headers, comic speech bubbles, and comic pop-word bursts.
- Keep `sw.js` `CACHE_NAME` and `?v=N` query params in `sw.js`, `index.html`, and `ios-download.html` in sync (currently `second-home-v28` / `?v=28`). Store bare `./js/...` paths (no `?v=N`) for ES module sub-imports in `sw.js` so cache keys match browser imports.

## Z-Order & Animation Invariants
- **Y-sorted foreground depth occlusion (v20):** In `js/art-room.js` (Bakery), `js/art-room-scenes.js` (Garden, Loft), `js/art-house-rooms.js` (Living, Kitchen, Office, Bath), and `js/art-travel.js` (10 travel destinations), ALWAYS render `#room-furniture-stage` (flat rugs, shadows, mats, back-wall items) immediately **before** `#room-depth-stage`.
- `#room-depth-stage` (`buildSortedDepthStage([...actors, ...depthFurniture])`) dynamically Y-sorts living actors (`you`, `her`, active `pets`) together with freestanding 3D `.depth-furniture-prop` elements carrying `data-depth-y="..."` so avatars naturally walk behind and in front of furniture. Specifically, `living_sofa_back` sits at `data-depth-y="366"` in front of seated rear-view `seat_living_sofa` avatars (`depthY: 356`), and `bath_tub_front` sits at `data-depth-y="362"` in front of soaking `seat_bath_tub` avatars (`depthY: 352`).
- **Cute tucked seated pose:** Keep seated avatars in the lowered tucked pose (bent knees, side-by-side inward-turned shoes, alternating happy toe-wiggles, cuddle-lean with rising pastel comic hearts). Keep seat pairs widened (`56px` to `88px`) and use `resolveOccupiedSeatSlot` in `js/coop.js` so partners take opposite slots even after POV switches.
- **ZERO SVG vs CSS transform conflicts:** Never attach a CSS `animation` that modifies `transform` to an SVG `<g>` element that already has an inline `transform="..."` attribute. Wrap animated limbs, hair, tails, ears, and breathing bodies in isolated inner `<g>` elements.

## Performance & Zero-Leak Invariants
- **100% GPU-composited `@keyframes`:** Animate only `transform`, `opacity`, and `scale`. Do NOT animate `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`, or `filter`.
- **No heavy blurs or animated drop-shadows:** ZERO `backdrop-filter: blur` and ZERO `filter: drop-shadow` on moving or hovered elements. Keep `contain: layout style` (not `paint`) on drawers, cards, and overlays so comic shadows and badges never clip.
- **iOS Thermal & Power Governor (`js/ios-bridge.js`):** Caps 120Hz ProMotion displays at 60fps (`15.5ms`), drops to 30fps on Low Power Mode or `fair` heat, 20fps Cool Mode on `serious`/`critical` heat, scales canvas DPR (`2 -> 1.5 -> 1.25`), and pauses ambient animations when occluded or backgrounded.
- **Co-op engine (`js/coop.js`):** Preserve `projectionCache`, `modalDomCache`, visible `#diorama-viewport` clamping for speech bubbles/typing/emotes, in-place `syncStateActorsMirror()`, idle gating, rAF-coalesced resize, `setPaused()`, `visibilitychange` RAF stop/restart, and full listener/timer cleanup in `destroy()`.
- **Multi-pet loop (`js/art-pets.js`):** Preserve the unified demand-driven `ensureMotionLoop()` (halts when all pets are idle/napping, critical heat, or `document.hidden`), `actorElCache`, `cachedRoomSvg`, capped `managedFxTimers`, and `visibilitychange` cleanup.
- **Mini-games (`js/minigames.js`, `js/minigames-extra.js`, `js/minigames-new.js`, `js/minigames-arcade.js`, `js/minigames-arcade-b.js`, `js/minigames-chess.js`, `js/minigames-brain.js`):** Keep dynamic canvas DPR via `powerGovernor.getCanvasDpr()` (max `2`), `canvas.width = 0; canvas.height = 0;` release on `destroy()`/`cleanup()`, ProMotion/thermal frame pacing, and `document.hidden` pause guards across all 27 loops.
- **App & audio (`js/app.js`, `js/audio.js`, `js/net.js`, `js/house-features.js`):** Keep shared `stepCoinFlights` RAF loop, capped FX node pools, `clearWheelTimers()`, debounced `persist()` with `pagehide`/`beforeunload`/`visibilitychange` flush, Web Audio voice limiter (`MAX_CONCURRENT_SFX_VOICES = 16`) with 15s idle `AudioContext.suspend()` and hidden suspend, media ducking for Cinema TV, Core Haptics bridge calls, paused ping/BC timers when hidden, and bounded `_lastRemoteTs` / `_lastRemoteSeq` maps.

## Responsive & QA Matrix
Verify zero horizontal overflow, zero header/nav overlaps, and zero UI bounding-box clipping (including comic shadows and wrapped drawer tablists) across all 13 viewports:
- `375x667` (iPhone SE)
- `393x852` (iPhone 15 Portrait)
- `852x393` (iPhone 15 Landscape)
- `834x1194` (iPad Pro 11 Portrait)
- `1194x834` (iPad Pro 11 Landscape)
- `1024x1366` (iPad Pro 13 Portrait)
- `1366x1024` (iPad Pro 13 Landscape)
- `1440x900` (MacBook Air 13)
- `1280x800` (MacBook Air 13 Compact)
- `1710x1112` (MacBook Air 15)
- `1920x1080` (Desktop)
- `2560x1080` (Ultrawide)
- `900x700` (Split)

## Key File Map
- `index.html`, `ios-download.html`, `styles.css`, `sw.js`, `manifest.webmanifest`: shell, `/ios` download page, handcrafted tactile UI system, responsive layout, v28 service worker.
- `js/photobooth.js`, `js/deck-fx.js`, `js/steamdeck.js`, `steamdeck/`: realistic 2-player 4-shot Photo Booth, Deck Ultra Canvas2D FX engine, Steam Deck gamepad/bridge integration, and native Steam Deck launcher & artwork.
- `js/app.js`: main app state wiring, 7-room navigation, Host/Partner identity integration, drawers, modals, 22-game receipt & scoring pipeline, celebrations, debounced persistence.
- `js/house-features.js`: Comic Role Picker, Room Identity Card, YouTube Watch-Together Cinema, Dual-Desk Designer, Co-Op Focus Timer, Garden Nursery, Kitchen Stove/Fridge, Spa Bath, and 2-Story House Map.
- `js/ios-bridge.js`: native iOS WKWebView bridge, thermal/battery/frame-rate governor, download dialog & install pill UI.
- `js/art-room.js`, `js/art-room-scenes.js`, `js/art-house-rooms.js`, `js/art-travel.js`: 7 house rooms + 10 travel destination SVG scenes, furniture stage, atmosphere FX.
- `js/art-avatars.js`, `js/art-pets.js`: chibi avatars, tucked seated pose, funny faces, 10 pets, demand-driven RAF loop.
- `js/coop.js`: 60fps walking, sitting slots across 7 rooms + 10 destinations, duets, companion bot, Join Partner chip, speech bubbles, viewport clamping.
- `js/minigames.js`, `js/minigames-extra.js`, `js/minigames-new.js`, `js/minigames-arcade.js`, `js/minigames-arcade-b.js`, `js/minigames-chess.js`, `js/minigames-brain.js`, `js/minigames-juice.js`: 27 canvas mini-games (including Discord-style Cozy Chess and 4 couple brain games).
- `js/audio.js`, `js/net.js`, `js/voice.js`, `js/state.js`, `js/catalog.js`, `js/rewards.js`, `js/couple-qol.js`, `js/v3-ui.js`, `js/icons.js`.
- `ios/`: XcodeGen native Swift/SwiftUI iOS 17+ app (`5.15.0`), `SecondHomeWidgets` (Dynamic Island + widgets), Core Haptics, App Intents, ThermalPowerManager.
- `worker.js`, `wrangler.jsonc`, `.assetsignore`: Cloudflare Worker + `CoupleRoomDO` SQLite Durable Object (Host/Partner auth, 7-room sync, 6 house WS events) + iOS AASA/AltStore/APNs endpoints.

## Checks Before Pushing or Deploying
1. Syntax check all JS files: `for f in js/*.js worker.js sw.js; do node --check "$f" || agy-node --check "$f" || exit 1; done`
2. Scan for forbidden characters: zero literal Unicode `U+2014`/`U+2013`, zero HTML em-dash or en-dash entities, and zero raw Unicode emojis.
3. Cloudflare Workers deploy (`honeycrumb-nook`, account `2d6d3f3e20d65bb56776dc40beb79b39`): preserve the `COUPLE_ROOMS` Durable Object binding (`CoupleRoomDO`), `ASSETS` binding, `run_worker_first` routes (`/api/*`, AASA, `/ios/altstore.json`, `/ios`), and `not_found_handling: "single-page-application"`.
4. Run `scripts/verify-v26.mjs` (when present) and smoke-test `/`, `/ios`, `/sw.js`, `/api/health`, `/api/ios/release`, `/.well-known/apple-app-site-association`, `/ios/altstore.json`, and `/api/room/TEST/state` after deploy (expect `HTTP 200` and matching `CACHE_NAME` / `?v=N`).
